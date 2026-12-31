#!/usr/bin/env python3
"""
Reproducible, zero-dependency extractor for MoSPI NIC-2008 (nic_2008_17apr09.pdf).

Reads the official MoSPI / CSO National Industrial Classification 2008 PDF,
walks the PDF /Catalog -> /Pages -> /Kids page tree in exact page order,
decodes both WinAnsi literal strings and CID-keyed Type0 hex strings via
each font's embedded /ToUnicode CMap, extracts every 5-digit sub-class row
from Part II (Detailed Structure), records exact SHA-256 provenance,
duplicate checks, and source PDF hierarchy anomalies, and writes
src/data/nic2008.json.

Usage:
  python scripts/extract-nic2008.py <path-to-nic_2008_17apr09.pdf> [output-json]
"""

from __future__ import annotations

import datetime as dt
import hashlib
import json
import pathlib
import re
import sys
import zlib
from typing import Dict, List, Optional, Tuple


SOURCE_URL = (
    "https://www.mospi.gov.in/sites/default/files/main_menu/"
    "national_industrial_classification/nic_2008_17apr09.pdf"
)


def parse_pdf_objects(raw: bytes) -> Dict[int, bytes]:
    objs: Dict[int, bytes] = {}
    for m in re.finditer(rb"(\d+)\s+0\s+obj\b(.*?)endobj", raw, re.S):
        objs[int(m.group(1))] = m.group(2)
    return objs


def decompress_obj_stream(body: bytes) -> bytes:
    m_stream = re.search(rb"stream\r?\n(.*?)\r?\nendstream", body, re.S)
    if not m_stream:
        return b""
    data = m_stream.group(1)
    try:
        return zlib.decompress(data)
    except Exception:
        return data


def parse_tounicode_cmap(cmap_bytes: bytes) -> Dict[int, str]:
    text = cmap_bytes.decode("latin1", errors="ignore")
    mapping: Dict[int, str] = {}

    for block in re.findall(r"beginbfchar(.*?)endbfchar", text, re.S):
        for src_hex, dst_hex in re.findall(r"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>", block):
            src = int(src_hex, 16)
            dst_bytes = bytes.fromhex(dst_hex)
            mapping[src] = dst_bytes.decode("utf-16-be", errors="replace")

    for block in re.findall(r"beginbfrange(.*?)endbfrange", text, re.S):
        # Form 1: <start> <end> <dstStart>
        for s_hex, e_hex, d_hex in re.findall(
            r"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>", block
        ):
            start, end, dst_start = int(s_hex, 16), int(e_hex, 16), int(d_hex, 16)
            for offset in range(end - start + 1):
                code = dst_start + offset
                mapping[start + offset] = chr(code)
        # Form 2: <start> <end> [<d1> <d2> ...]
        for s_hex, e_hex, arr in re.findall(
            r"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*\[(.*?)\]", block, re.S
        ):
            start = int(s_hex, 16)
            dsts = re.findall(r"<([0-9A-Fa-f]+)>", arr)
            for offset, d_hex in enumerate(dsts):
                mapping[start + offset] = bytes.fromhex(d_hex).decode("utf-16-be", errors="replace")

    return mapping


def get_page_font_cmaps(
    objs: Dict[int, bytes], page_id: int, cmap_cache: Dict[int, Dict[int, str]]
) -> Dict[str, Dict[int, str]]:
    body = objs[page_id]
    res_body = body
    m_res_ref = re.search(rb"/Resources\s+(\d+)\s+0\s+R", body)
    if m_res_ref:
        res_body = objs.get(int(m_res_ref.group(1)), b"")

    font_dict = res_body
    m_font_ref = re.search(rb"/Font\s+(\d+)\s+0\s+R", res_body)
    if m_font_ref:
        font_dict = objs.get(int(m_font_ref.group(1)), b"")
    else:
        m_font_inline = re.search(rb"/Font\s*<<(.*?)>>", res_body, re.S)
        if m_font_inline:
            font_dict = m_font_inline.group(1)

    font_cmaps: Dict[str, Dict[int, str]] = {}
    for fname_b, fref_b in re.findall(rb"/([A-Za-z0-9_]+)\s+(\d+)\s+0\s+R", font_dict):
        fname = fname_b.decode("ascii")
        fobj_id = int(fref_b)
        if fobj_id not in cmap_cache:
            fbody = objs.get(fobj_id, b"")
            m_tu = re.search(rb"/ToUnicode\s+(\d+)\s+0\s+R", fbody)
            if m_tu:
                tu_stream = decompress_obj_stream(objs.get(int(m_tu.group(1)), b""))
                cmap_cache[fobj_id] = parse_tounicode_cmap(tu_stream)
            else:
                cmap_cache[fobj_id] = {}
        font_cmaps[fname] = cmap_cache[fobj_id]
    return font_cmaps


def collect_ordered_pages(objs: Dict[int, bytes]) -> List[int]:
    catalog_id: Optional[int] = None
    for oid, body in objs.items():
        if re.search(rb"/Type\s*/Catalog\b", body):
            catalog_id = oid
            break
    if catalog_id is None:
        raise RuntimeError("PDF /Catalog object not found.")

    m_pages = re.search(rb"/Pages\s+(\d+)\s+0\s+R", objs[catalog_id])
    if not m_pages:
        raise RuntimeError("Root /Pages reference not found in /Catalog.")
    root_pages = int(m_pages.group(1))

    ordered: List[int] = []

    def walk(node_id: int) -> None:
        body = objs.get(node_id, b"")
        if re.search(rb"/Type\s*/Page\b(?!s)", body):
            ordered.append(node_id)
            return
        m_kids = re.search(rb"/Kids\s*\[(.*?)\]", body, re.S)
        if not m_kids:
            return
        for ref in re.findall(rb"(\d+)\s+0\s+R", m_kids.group(1)):
            walk(int(ref))

    walk(root_pages)
    return ordered


def decode_page_streams(objs: Dict[int, bytes], page_id: int) -> str:
    body = objs[page_id]
    content_ids: List[int] = []
    m_arr = re.search(rb"/Contents\s*\[(.*?)\]", body, re.S)
    if m_arr:
        content_ids = [int(r) for r in re.findall(rb"(\d+)\s+0\s+R", m_arr.group(1))]
    else:
        m_single = re.search(rb"/Contents\s+(\d+)\s+0\s+R", body)
        if m_single:
            content_ids = [int(m_single.group(1))]

    chunks: List[str] = []
    for cid in content_ids:
        data = decompress_obj_stream(objs.get(cid, b""))
        if data:
            chunks.append(data.decode("cp1252", errors="replace"))
    return "\n".join(chunks)


def unescape_pdf_string(s: str) -> str:
    out: List[str] = []
    i = 0
    n = len(s)
    while i < n:
        ch = s[i]
        if ch == "\\" and i + 1 < n:
            nxt = s[i + 1]
            if nxt in "()\\":
                out.append(nxt)
                i += 2
            elif nxt == "n":
                out.append("\n")
                i += 2
            elif nxt == "r":
                out.append("\r")
                i += 2
            elif nxt == "t":
                out.append("\t")
                i += 2
            elif nxt in "01234567":
                oct_digits = s[i + 1 : i + 4]
                m_oct = re.match(r"[0-7]{1,3}", oct_digits)
                if m_oct:
                    code = int(m_oct.group(0), 8)
                    out.append(bytes([code & 0xFF]).decode("cp1252", errors="replace"))
                    i += 1 + len(m_oct.group(0))
                else:
                    i += 2
            elif nxt == "\r" or nxt == "\n":
                i += 2
            else:
                out.append(nxt)
                i += 2
        else:
            out.append(ch)
            i += 1
    return "".join(out)


def decode_hex_string(hex_str: str, cmap: Dict[int, str]) -> str:
    clean = re.sub(r"\s+", "", hex_str)
    if len(clean) % 2 == 1:
        clean += "0"
    if not cmap:
        return bytes.fromhex(clean).decode("cp1252", errors="replace")
    # 2-byte CID glyphs (Type0 Identity-H)
    out: List[str] = []
    if len(clean) >= 4 and len(clean) % 4 == 0:
        for i in range(0, len(clean), 4):
            gid = int(clean[i : i + 4], 16)
            out.append(cmap.get(gid, ""))
    else:
        for i in range(0, len(clean), 2):
            gid = int(clean[i : i + 2], 16)
            out.append(cmap.get(gid, ""))
    return "".join(out)


def extract_positioned_items(
    stream_text: str, font_cmaps: Dict[str, Dict[int, str]]
) -> List[Tuple[float, float, str]]:
    items: List[Tuple[float, float, str]] = []
    token_re = re.compile(
        r"/([A-Za-z0-9_]+)\s+-?\d+(?:\.\d+)?\s+Tf"
        r"|\[((?:[^\]\\]|\\.|(?:\((?:[^()\\]|\\.)*\)))*)\]\s*TJ"
        r"|\(((?:[^()\\]|\\.)*)\)\s*Tj"
        r"|<([0-9A-Fa-f\s]+)>\s*Tj"
        r"|(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+Tm"
        r"|(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(Td|TD)"
        r"|(-?\d+(?:\.\d+)?)\s+TL"
        r"|\bT\*",
        re.S,
    )

    for bt_match in re.finditer(r"\bBT\b(.*?)\bET\b", stream_text, re.S):
        block = bt_match.group(1)
        x = 0.0
        y = 0.0
        scale_x = 1.0
        scale_y = 1.0
        leading = 0.0
        active_font = ""

        for m in token_re.finditer(block):
            if m.group(1) is not None:
                active_font = m.group(1)
            elif m.group(2) is not None:
                arr = m.group(2)
                cmap = font_cmaps.get(active_font, {})
                parts: List[str] = []
                for sub in re.finditer(
                    r"\(((?:[^()\\]|\\.)*)\)|<([0-9A-Fa-f\s]+)>|(-?\d+(?:\.\d+)?)", arr
                ):
                    if sub.group(1) is not None:
                        parts.append(unescape_pdf_string(sub.group(1)))
                    elif sub.group(2) is not None:
                        parts.append(decode_hex_string(sub.group(2), cmap))
                    elif sub.group(3) is not None:
                        kern = float(sub.group(3))
                        if kern < -180:
                            parts.append(" ")
                text = "".join(parts)
                if text:
                    items.append((x, y, text))
            elif m.group(3) is not None:
                text = unescape_pdf_string(m.group(3))
                if text:
                    items.append((x, y, text))
            elif m.group(4) is not None:
                cmap = font_cmaps.get(active_font, {})
                text = decode_hex_string(m.group(4), cmap)
                if text:
                    items.append((x, y, text))
            elif m.group(5) is not None:
                scale_x = float(m.group(5))
                scale_y = float(m.group(8))
                x = float(m.group(9))
                y = float(m.group(10))
            elif m.group(11) is not None:
                tx = float(m.group(11))
                ty = float(m.group(12))
                op = m.group(13)
                x += tx * scale_x
                y += ty * scale_y
                if op == "TD":
                    leading = -ty
            elif m.group(14) is not None:
                leading = float(m.group(14))
            else:
                y -= leading * scale_y
    return items


def clean_text(text: str) -> str:
    text = (
        text.replace("\u2019", "'")
        .replace("\u2018", "'")
        .replace("\u201c", '"')
        .replace("\u201d", '"')
        .replace("\u2013", "-")
        .replace("\u2014", "-")
        .replace("\u00ad", "-")
        .replace("\ufb01", "fi")
        .replace("\ufb02", "fl")
    )
    text = re.sub(r"\s+", " ", text).strip()
    return text


def join_row_cells(cells: List[Tuple[float, str]]) -> str:
    """Concatenate pieces that share identical X without introducing artificial spaces."""
    if not cells:
        return ""
    merged: List[Tuple[float, str]] = []
    for x, txt in cells:
        if merged and abs(merged[-1][0] - x) < 0.5:
            merged[-1] = (merged[-1][0], merged[-1][1] + txt)
        else:
            merged.append((x, txt))
    return clean_text(" ".join(t for _, t in merged))


def group_rows(items: List[Tuple[float, float, str]]) -> List[Tuple[float, List[Tuple[float, str]]]]:
    indexed = [(idx, x, y, text) for idx, (x, y, text) in enumerate(items) if y >= 35]
    indexed.sort(key=lambda it: (-round(it[2], 1), it[1], it[0]))
    rows: List[Tuple[float, List[Tuple[float, str]]]] = []
    for _, x, y, text in indexed:
        if rows and abs(rows[-1][0] - y) <= 2.5:
            rows[-1][1].append((x, text))
        else:
            rows.append((y, [(x, text)]))
    return rows


def extract_nic2008(pdf_path: pathlib.Path) -> dict:
    raw = pdf_path.read_bytes()
    sha256 = hashlib.sha256(raw).hexdigest()
    objs = parse_pdf_objects(raw)
    ordered_pages = collect_ordered_pages(objs)
    cmap_cache: Dict[int, Dict[int, str]] = {}

    entries: Dict[str, dict] = {}
    anomalies: List[dict] = []
    duplicate_codes = 0

    in_detailed = False
    current_section: Optional[str] = None
    current_division: Optional[str] = None
    current_class: Optional[str] = None
    active_subclass: Optional[str] = None

    for page_idx, page_id in enumerate(ordered_pages, start=1):
        font_cmaps = get_page_font_cmaps(objs, page_id, cmap_cache)
        stream_text = decode_page_streams(objs, page_id)
        items = extract_positioned_items(stream_text, font_cmaps)
        rows = group_rows(items)

        page_full_text = " ".join(clean_text(t) for _, _, t in items)
        if not in_detailed:
            if "Detailed Structure" in page_full_text and page_idx >= 30:
                in_detailed = True
            else:
                continue

        if (
            "Concordance" in page_full_text
            or "Part-III" in page_full_text
            or "Part - III" in page_full_text
        ):
            break

        for _, cells in rows:
            row_text = join_row_cells(cells)
            if not row_text:
                continue
            if (
                row_text.startswith("Detailed Structure")
                or row_text.startswith("Group Class Sub")
                or row_text in {"class", "Description", "Sub-class"}
            ):
                continue

            m_sec = re.match(r"^SECTION\s+([A-U])\s*[:\-]?\s*(.*)$", row_text, re.I)
            if m_sec:
                current_section = m_sec.group(1).upper()
                active_subclass = None
                continue

            m_div = re.match(r"^(?:DIVISION|Division)\s+(\d{2})\s*:", row_text)
            if m_div:
                current_division = m_div.group(1)
                active_subclass = None
                continue

            grp_col = join_row_cells([(x, t) for x, t in cells if x < 108])
            cls_col = join_row_cells([(x, t) for x, t in cells if 108 <= x < 150])
            sub_col = join_row_cells([(x, t) for x, t in cells if 150 <= x < 188])
            desc_col = join_row_cells([(x, t) for x, t in cells if x >= 188])

            # MoSPI occasionally prints a 4-digit class code in the Group column (e.g. 6202 at x=81.6)
            # or a 5-digit sub-class code in the Class column (e.g. 01420, 30120, 47640, 81100).
            left_code = sub_col or cls_col or grp_col

            if re.fullmatch(r"\d{3}", left_code) and not cls_col and not sub_col:
                active_subclass = None
                continue

            if re.fullmatch(r"\d{4}", left_code) and not sub_col:
                current_class = left_code
                active_subclass = None
                continue

            if re.fullmatch(r"\d{5}", left_code):
                code = left_code
                if not current_section or not current_division:
                    anomalies.append(
                        {
                            "pdfCode": code,
                            "expectedClass": current_class or "",
                            "pageNumber": page_idx,
                            "note": "Missing active section/division context.",
                        }
                    )
                    continue

                if current_class and not code.startswith(current_class):
                    anomalies.append(
                        {
                            "pdfCode": code,
                            "expectedClass": current_class,
                            "pageNumber": page_idx,
                            "note": (
                                f"Source PDF printing mismatch: code {code} appears under "
                                f"Class {current_class} (Division {current_division}, Section {current_section})."
                            ),
                        }
                    )

                if code in entries:
                    duplicate_codes += 1
                    anomalies.append(
                        {
                            "pdfCode": code,
                            "expectedClass": current_class or "",
                            "pageNumber": page_idx,
                            "note": f"Duplicate 5-digit code {code} encountered on PDF page {page_idx}.",
                        }
                    )
                    active_subclass = None
                    continue

                entries[code] = {
                    "code": code,
                    "section": current_section,
                    "division": current_division,
                    "description": desc_col,
                }
                active_subclass = code
                continue

            if active_subclass and not grp_col and not cls_col and not sub_col and desc_col:
                if (
                    desc_col.startswith("This class includes")
                    or desc_col.startswith("This class excludes")
                    or desc_col.startswith("This class also includes")
                ):
                    active_subclass = None
                    continue
                prev = entries[active_subclass]["description"]
                if not prev:
                    entries[active_subclass]["description"] = desc_col
                elif prev.endswith("-") and not prev.endswith(" -"):
                    entries[active_subclass]["description"] = clean_text(prev[:-1] + desc_col)
                else:
                    entries[active_subclass]["description"] = clean_text(prev + " " + desc_col)

    sorted_entries = {k: entries[k] for k in sorted(entries.keys())}

    return {
        "meta": {
            "sourceName": "MoSPI / CSO National Industrial Classification (All Economic Activities) 2008",
            "sourceUrl": SOURCE_URL,
            "sourceVersion": "NIC-2008 (September 2008)",
            "sourceFileName": pdf_path.name,
            "sourceFileSha256": sha256,
            "extractionMethod": "scripts/extract-nic2008.py (zero-dependency Python stdlib PDF page-tree, ToUnicode CMap & column-coordinate parser)",
            "sourceReportedSubclassCount": 1304,
            "extractedSubclassCount": len(sorted_entries),
            "duplicateCodesFound": duplicate_codes,
            "hierarchyAnomalies": anomalies,
            "extractedAtIso": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        },
        "entries": sorted_entries,
    }


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python scripts/extract-nic2008.py <path-to-nic_2008.pdf> [output.json]", file=sys.stderr)
        return 1
    pdf_path = pathlib.Path(sys.argv[1])
    out_path = pathlib.Path(sys.argv[2]) if len(sys.argv) >= 3 else pathlib.Path("src/data/nic2008.json")
    dataset = extract_nic2008(pdf_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(dataset, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    meta = dataset["meta"]
    print(f"Source SHA-256: {meta['sourceFileSha256']}")
    print(f"Extracted subclasses: {meta['extractedSubclassCount']} (source reported: {meta['sourceReportedSubclassCount']})")
    print(f"Duplicates: {meta['duplicateCodesFound']}")
    print(f"Hierarchy anomalies: {len(meta['hierarchyAnomalies'])}")
    for anom in meta["hierarchyAnomalies"]:
        print("  ANOMALY:", anom)
    empty_descs = [k for k, v in dataset["entries"].items() if not v["description"]]
    print(f"Empty descriptions: {len(empty_descs)}", empty_descs[:10])
    for sample in ["01111", "27101", "52101", "62011", "85101"]:
        print(f"  SAMPLE {sample}:", dataset["entries"].get(sample))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

# FileSure CIN & LLPIN Checker — Validation & Normalization Policy

> **Phase:** Phase 2 — Authoritative Validation Specification (Pre-Implementation, Revised Post-Audit)  
> **Date:** 31 December 2026  
> **Supersedes / Reconciles:** Incorporates all **8 audit corrections** from `docs/phase-1-research-audit.md`, all **5 approved Phase 1 product decisions**, and the approved Phase 2 audit corrections from `docs/phase-2-audit.md`. Where `docs/cin-format-research.md` conflicts with the Phase 1 audit or this policy, **the Phase 1 audit and this policy govern**.

---

## 1. Policy Authority & Reconciliation with Phase 1 Research

This document translates Phase 1 research into exact, deterministic rules for Phase 3 implementation. Key reconciliations from `docs/phase-1-research-audit.md`:

- **`PN` (ROC Pune, Maharashtra) and `TZ` (ROC Coimbatore, Tamil Nadu)** are **confirmed multi-ROC jurisdiction codes**, not unresolved blog claims. Positions 7–8 are labeled **State / ROC Jurisdiction Code**.
- **`TG`, `OR`, `UR`, `LH`, `JK`, and `UP`** are corroborated by real named entities documented in `docs/phase-1-research-audit.md` (and `UR` additionally by `org-id.guide`). **`TS`, `OD`, `UT`, `UK`, and `LA`** returned zero verified real named company CINs and remain in the **unverified/transitional warning tier**.
- **Company type codes** are split into **8 real-entity-corroborated codes** (`PTC`, `PLC`, `OPC`, `GOI`, `SGC`, `NPL`, `FTC`, `GAT`) and a **separate secondary-documented unverified list** (`FLC`, `ULT`, `ULL`, `GAP`) per Approved Decision 4.
- **CBDT JSON schemas (`ITR-5`/`ITR-6`)** prove only downstream outer length/charset constraints (`[A-Z0-9]{21}`, `[A-Z0-9-]{8}`), not MCA's internal positional LLPIN rules.
- **NIC changes** *can* occur post-incorporation via MoA amendment (e.g., Paradeep Phosphates); **state/UT bifurcations** retroactively updated pre-2014 (`TG`) and pre-2019 (`LH`) entities.
- **Rule 2A (2021)** carves out certain debt-only listed private/public companies from Section 2(52) "listed company" status (w.e.f. 1 April 2021).
- **Incorporation year `0000`** is a **Hard Error** (`CIN_INVALID_YEAR_ZERO`), while **`0001–1849`** is a **Warning** (`CIN_PRE_1850_YEAR`) because no statutory 1850 floor exists in `Definitions_Article.pdf` Sec. 2(67).
- **`OPC` with year `< 2014`** is a **Warning** (possible conversion from pre-2014 private company or anomaly), **not** "historically impossible."

---

## 2. Syntactic Validation vs. MCA Registry Verification

**Mandatory Policy Statement:** This tool performs **offline syntactic format validation and reference-code decoding only**.

- Neither CIN nor LLPIN contains a checksum/check digit.
- A single-digit typo or fabricated serial number (e.g., altering one digit in the 6-digit ROC sequence or 4-digit LLPIN counter) **cannot** be detected offline.
- Therefore, the tool **cannot** confirm:
  1. Whether the identifier was actually issued by the MCA.
  2. Whether the entity is `Active`, `Strike Off`, `Amalgamated`, or `Under Liquidation`.
  3. The entity's legal name, directors/designated partners, registered address, or capital.
  4. Whether a syntactically valid CIN has been **superseded** by a newer CIN (conversion, `INC-22` shift, MoA NIC change, listing change, or bifurcation).
- **Required UI & Export Copy (`AUD-M02`):**
  - Compact status pills in dense table/card rows may display **`Format Valid`**, **`Format Valid · Warnings`**, or **`Invalid`** so long as they never imply live MCA verification (never `"Valid Company"` or `"MCA Verified"`).
  - The persistent top `DisclaimerBanner`, status-pill accessible tooltips, `DecodedDetailDrawer` header, and CSV/JSON export status columns MUST display the complete wording:
    - `valid`: **"Syntactically Valid — Format Verified (Not MCA Registry-Verified)"**
    - `valid_with_warnings`: **"Syntactically Valid with Warnings (Not MCA Registry-Verified)"**
    - `invalid`: **"Invalid Format (Not MCA Registry-Verified)"**
  - Every result payload carries the literal `registryVerificationStatus: 'not_verified_offline'`.
  - Users are directed to the official MCA Master Data portal (`mca.gov.in`) for authoritative verification.

---

## 3. Severity, Classification & Status Policy

### 3.1 Separation of Classification Concepts (`AUD-C03`)

Every single-entry validation result MUST cleanly separate four distinct concepts:

| Concept | Field | Allowed Values & Meaning |
| :--- | :--- | :--- |
| **Candidate Type** | `candidateType` | `'CIN' \| 'LLPIN' \| 'OUT_OF_SCOPE' \| 'UNKNOWN'` — best structural candidate inferred from strong structural evidence for diagnostic routing (e.g., `'CIN'` for a 21-char `U...` token with a bad year segment). |
| **Final Identifier Type** | `identifierType` | `'CIN' \| 'LLPIN' \| 'OUT_OF_SCOPE' \| 'UNKNOWN'` — `'CIN'` **only** when canonical 21-char CIN syntax passes; `'LLPIN'` **only** when canonical 8-char LLPIN syntax passes; `'OUT_OF_SCOPE'` when an out-of-scope heuristic matches; `'UNKNOWN'` for all malformed or unrecognized inputs. |
| **Validation Result Status** | `status` | `'valid' \| 'valid_with_warnings' \| 'invalid'` — deterministic 3-state outcome. |
| **Diagnostic Issue Codes** | `errors`, `warnings`, `infos` | Typed `ValidationIssue[]` using the exhaustive `ValidationIssueCode` union (defined identically in `docs/architecture.md` §5.2). |

### 3.2 Issue Severity Definitions

| Category | Code Level | Meaning | Effect on Status |
| :--- | :--- | :--- | :--- |
| **A. Hard Error** | `error` | Identifier cannot satisfy the documented structural format, contains disallowed content characters or CSV quotes, has year `0000` or a future incorporation year, exceeds token limits, or matches an unsupported out-of-scope format. | Forces overall status **`invalid`**. |
| **B. Warning** | `warning` | Structurally plausible (or safely normalized), but metadata is unverified, disputed, unusual, secondary-only, suspicious (`00000`, `000000`, `0000`), or auto-normalized (e.g., missing LLPIN hyphen, Unicode dash, BOM/NBSP). | Produces **`valid_with_warnings`** (unless any `error` is also present). |
| **C. Informational Notice** | `info` | Valid identifier accompanied by useful historical, taxonomy, or batch context (e.g., legacy pre-1956 year, `99999` NIC, NIC absent from NIC-2008, NIC-2008 legacy-version caveat, multi-ROC/jurisdiction context, batch duplicate, outer ASCII trim, lowercase folding). | Keeps status **`valid`** (does **not** downgrade to warning or invalid). |
| **D. Excluded / Unsupported** | *Not implemented* | Rules lacking sufficient official/real-entity evidence (listed explicitly in §3.4). | Must **not** be implemented in Phase 3. |

### 3.3 Overall Status Precedence (Deterministic)

1. If `errors.length > 0` → **`invalid`**
2. Else if `warnings.length > 0` → **`valid_with_warnings`**
3. Else → **`valid`**

*(A result may simultaneously contain `infos` in any status, and `warnings` alongside `errors` so the user sees every diagnostic in one pass.)*

### 3.4 Rules Explicitly Excluded as Category D (Unsupported)

The following rules are **forbidden** in Phase 3:
- Decoding State, ROC jurisdiction, incorporation year, NIC/industry, or legal class from an **LLPIN**.
- Hard-rejecting a CIN because its 5-digit NIC code is absent from **NIC-2008**.
- Presenting a NIC-2008 lookup match as proof of a legacy company's original historical NIC classification or current MoA activity.
- Hard-rejecting or warning against NIC **`99999`** as a "dummy/fake" code.
- Hard-rejecting incorporation years **`0001–1849`**.
- Hard-rejecting **`OPC` with year `< 2014`** or describing it as "historically impossible."
- Hard-rejecting **`L` + `PTC`** or **`L` + `OPC`** purely as a syntax error.
- Hard-rejecting unknown `[A-Z]{2}` state codes or unknown `[A-Z]{3}` company type codes.
- Hard-rejecting transitional/disputed codes (`TS`, `OD`, `UT`, `LA`, `UK`, `CG`, `ME`, `MI`, `BH`, `DC`, `MR`, `WR`, `UW`, `AD`) OR presenting them as officially confirmed.
- Treating **`FLC`, `ULT`, `ULL`, `GAP`** as officially verified MCA codes.
- Hard-rejecting **`00000`** NIC or **`000000` / `0000`** serials as officially impossible.
- Using **CBDT ITR-5/ITR-6 business codes** to decode CIN NIC digits.
- Inferring domestic vs. foreign ownership from `PTC` vs. `FTC`.
- Silently stripping surrounding CSV quotes or internal CIN separators to turn malformed input into a valid identifier.

---

## 4. Deterministic Normalization & Validation Pipeline (`AUD-C02`, `AUD-C04`)

All documents (`docs/architecture.md`, `docs/validation-policy.md`, and `docs/test-case-matrix.md`) enforce this **single deterministic pipeline order**. Normalization is reversible (`rawInput` is always preserved untouched) and transparent (every modification records a `NormalizationAction` and matching issue code; `wasNormalized` is derived strictly as `normalizationActions.length > 0`).

### 4.1 Batch Pre-Split Guard (Step 0)

- **Step 0 — Raw UTF-8 Byte Guard (`AUD-C04`):** Measure raw input size in **UTF-8 bytes** via `new TextEncoder().encode(rawBatchText).length` (never JS UTF-16 `.length`).
  - Exact maximum threshold: **`262,144` bytes (`256 KiB`)**.
  - Executes **before** delimiter splitting, token allocation, normalization, or regex execution.
  - If `actualBytes > 262144`: **reject the complete batch immediately** with typed `inputGuardError: { code: 'RAW_INPUT_TOO_LARGE', maxBytes: 262144, actualBytes, message }` and `entries: []`.
  - **Never** truncate raw text or slice in the middle of a token, and **never** partially validate an oversized batch.
  - This guard is strictly separate from the post-split **`2,000`-entry** batch cap (`maxEntries`) and the per-token **`256`-character** guard (`maxTokenLength`).

### 4.2 Per-Token Deterministic 8-Step Pipeline (`AUD-C02`)

Executed independently on each non-empty parsed slot (`rawInput`):

1. **Raw Token Length Guard:** If `rawInput.length > 256` (`maxTokenLength`, measured in JS UTF-16 code units before any normalization or regex), immediately stop and return `status: 'invalid'`, `candidateType: 'UNKNOWN'`, `identifierType: 'UNKNOWN'`, `errors: ['INPUT_TOKEN_TOO_LONG']`, `normalizedInput: ''`, and `displayInput` truncated safely for UI display.
2. **Outer ASCII Whitespace, BOM & NBSP Handling (Boundary Stabilization Loop — Deduplicated):** Repeatedly trim outer boundaries until stable (handling interleaved boundary sequences such as `" \uFEFF \u00A0AAA-1234\u00A0 "`):
   - Trim leading and trailing ASCII whitespace (` ` space `0x20`, `\t` tab `0x09`, `\r` CR `0x0D`, `\n` LF `0x0A`).
   - Strip leading/outer UTF-8 Byte Order Mark (`\uFEFF`). *(Internal `\uFEFF` embedded inside a token is NOT stripped; it is rejected in Step 5.)*
   - Strip leading/outer non-breaking spaces (`\u00A0`). *(Internal `\u00A0` is NOT stripped globally; it is handled only in Step 4 if the token matches the strict LLPIN separator pattern, and otherwise rejected in Step 5.)*
   - **Boundary Deduplication & Canonical Order:** Even if multiple boundary-loop passes occur, each action and corresponding issue code is recorded **at most once per token**, emitted strictly in this canonical order:
     1. `trimmed_outer_whitespace` → `INPUT_TRIMMED` (`info`)
     2. `stripped_leading_bom` → `INPUT_BOM_STRIPPED` (`warning`)
     3. `replaced_nbsp` → `INPUT_NBSP_NORMALIZED` (`warning`)
3. **ASCII Lowercase-to-Uppercase Normalization:** Fold strictly ASCII lowercase letters `a–z` (`0x61–0x7A`) to `A–Z` (`0x41–0x5A`) — never locale-sensitive case folding on non-ASCII characters. If any letter changed, record `uppercased` and emit `INPUT_UPPERCASED` (`info`).
4. **LLPIN-Specific Separator, Whitespace & Allowlisted Unicode Dash Normalization:**
   Test the token against the anchored LLPIN normalization pattern:
   ```text
   ^([A-Z]{3})([ \t\u00A0]*)([-–—−‐‑]?)([ \t\u00A0]*)([0-9]{4})$
   ```
   **Explicit Allowlisted Dash Characters:** ASCII hyphen-minus `-` (`\u002D`) plus exactly **5** allowlisted Unicode dashes: Unicode hyphen `‐` (`\u2010`), non-breaking hyphen `‑` (`\u2011`), en-dash `–` (`\u2013`), em-dash `—` (`\u2014`), and mathematical minus `−` (`\u2212`). No other Unicode punctuation is accepted.
   - If matched AND the token is **not** already canonical `AAA-NNNN` (i.e., `g2 !== '' || g3 !== '-' || g4 !== ''`), rewrite to canonical `${g1}-${g5}` and emit every applicable distinct warning (each at most once per token) strictly in this **deterministic canonical order**:
     1. **Internal NBSP at LLPIN separator** (`g2 + g4` contains `\u00A0`, e.g., `AAA\u00A01234`, `AAA\u00A0-\u00A01234`): record `replaced_nbsp` and emit **`INPUT_NBSP_NORMALIZED`** (`warning`) — **deduplicated** (omitted if already recorded in Step 2 from outer NBSP).
     2. **Allowlisted Unicode dash replacement** (`g3` in `[\u2010\u2011\u2013\u2014\u2212]`, including spaced dashes like `AAA – 1234`): record `replaced_unicode_dash` and emit **`LLPIN_NORMALIZED_UNICODE_DASH`** (`warning`).
     3. **LLPIN separator whitespace collapse** (`g2 + g4` non-empty `[ \t\u00A0]`, e.g., `AAA - 1234`, `AAA 1234`, `AAA – 1234`, `AAA\u00A01234`): record `normalized_separator_whitespace` and emit **`LLPIN_NORMALIZED_WHITESPACE`** (`warning`).
     4. **Missing LLPIN hyphen insertion** (`g3 === ''`, Approved Decision 1, e.g., `AAA1234`, `AAA 1234`, `AAA\u00A01234`): record `inserted_llpin_hyphen` and emit **`LLPIN_NORMALIZED_HYPHEN_INSERTED`** (`warning`).
   - Thus `AAA 1234` always emits `['LLPIN_NORMALIZED_WHITESPACE', 'LLPIN_NORMALIZED_HYPHEN_INSERTED']`; `AAA – 1234` always emits `['LLPIN_NORMALIZED_UNICODE_DASH', 'LLPIN_NORMALIZED_WHITESPACE']`; `AAA\u00A01234` always emits `['INPUT_NBSP_NORMALIZED', 'LLPIN_NORMALIZED_WHITESPACE', 'LLPIN_NORMALIZED_HYPHEN_INSERTED']`; and `"\u00A0AAA\u00A01234\u00A0"` emits `INPUT_NBSP_NORMALIZED` once followed by `LLPIN_NORMALIZED_WHITESPACE` and `LLPIN_NORMALIZED_HYPHEN_INSERTED`.
   - If the token does **not** match this anchored 3-letter + 4-digit LLPIN shape, **no** internal characters, dashes, spaces, or NBSPs are modified (protecting CINs from silent separator stripping and blocking unsafe rewrites on malformed tokens).
5. **Remaining Non-ASCII, Control & Zero-Width Character Rejection:** Check the post-Step-4 string for any character outside printable 7-bit ASCII `0x20–0x7E` (`/[^\x20-\x7E]/`, catching Devanagari/Arabic/fullwidth digits, Cyrillic homoglyphs, emoji, unmapped Unicode dashes/punctuation, internal `\u00A0` outside LLPIN separators, control chars `0x00–0x1F`/`0x7F`, zero-width space `\u200B`, internal `\uFEFF`, soft hyphen `\u00AD`, bidi overrides). If any disallowed character remains, immediately stop and return `status: 'invalid'`, `candidateType: 'UNKNOWN'`, `identifierType: 'UNKNOWN'`, `errors: ['INPUT_NON_ASCII_OR_CONTROL_CHAR']`.
6. **Canonical CIN & LLPIN Validation (+ Semantic / Reference Checks):**
   - **CIN Check:** Test `^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$` (exact length 21). If matched → `candidateType: 'CIN'`, `identifierType: 'CIN'`, run §5 semantic checks and reference lookups, then compute status via §3.3.
   - **LLPIN Check:** Else test `^[A-Z]{3}-[0-9]{4}$` (exact length 8). If matched → `candidateType: 'LLPIN'`, `identifierType: 'LLPIN'`, run §6 semantic checks (`0000` warning) and emit opaque `LlpinDecodedResult`, then compute status via §3.3.
7. **Out-of-Scope Identifier Detection (ONLY after Step 6 fails):**
   Run `detectOutOfScope` heuristics (§7: `PAN`, `GSTIN`, `DIN_DPIN`, `FCRN`). If matched → `candidateType: 'OUT_OF_SCOPE'`, `identifierType: 'OUT_OF_SCOPE'`, `status: 'invalid'`, with the matching `OUT_OF_SCOPE_*` error.
8. **Conservative Malformed-Input Diagnostics (§8):**
   Executed ONLY when Steps 5, 6, and 7 did not match. Uses conservative, high-evidence candidate routing (Rules `8.1`–`8.7`) so arbitrary strings never receive spurious CIN or LLPIN classifications.

### 4.3 Normalization Action & Diagnostic Reference Table

| Input Condition | CIN Behavior | LLPIN Behavior | NormalizationAction | Issue Code & Severity |
| :--- | :--- | :--- | :--- | :--- |
| Outer ASCII whitespace (` `, `\t`, `\r`, `\n`) | Trim outer (Step 2) | Trim outer (Step 2) | `trimmed_outer_whitespace` | `INPUT_TRIMMED` (`info`) |
| Leading / outer UTF-8 BOM (`\uFEFF`) | Strip outer (Step 2) | Strip outer (Step 2) | `stripped_leading_bom` | `INPUT_BOM_STRIPPED` (`warning`) |
| Outer `\u00A0` (or internal `\u00A0` at LLPIN sep.) | Outer only; internal rejected (Step 5) | Outer (Step 2) + LLPIN sep. (Step 4) | `replaced_nbsp` | `INPUT_NBSP_NORMALIZED` (`warning`) |
| Lowercase ASCII (`a–z`) | Fold to `A–Z` (Step 3) | Fold to `A–Z` (Step 3) | `uppercased` | `INPUT_UPPERCASED` (`info`) |
| Missing LLPIN hyphen (`AAA1234`, `AAA 1234`) *(Approved Decision 1)* | N/A | Insert `-` → `AAA-1234` (Step 4) | `inserted_llpin_hyphen` | `LLPIN_NORMALIZED_HYPHEN_INSERTED` (`warning`) |
| Allowlisted Unicode dash at LLPIN sep. (`‐`, `‑`, `–`, `—`, `−`) | Rejected (Step 5) | Replace with ASCII `-` `\u002D` (Step 4) | `replaced_unicode_dash` | `LLPIN_NORMALIZED_UNICODE_DASH` (`warning`) |
| Whitespace/NBSP around LLPIN sep. (`AAA - 1234`, `AAA 1234`, `AAA – 1234`) | Rejected (Step 8) | Collapse to `AAA-1234` (Step 4) | `normalized_separator_whitespace` | `LLPIN_NORMALIZED_WHITESPACE` (`warning`) |
| Surrounding CSV double quotes (`"U62011..."`, `"AAA-1234"`) | **Do NOT strip.** Reject (Rule 8.1) | **Do NOT strip.** Reject (Rule 8.1) | *(none)* | `INPUT_QUOTED_CSV_VALUE` (`error`) |
| Internal spaces/hyphens inside CIN (`U 62011 DL ...`, `U-62011-...`) | **Do NOT strip.** Reject (Rule 8.2) | N/A | *(none)* | `CIN_UNEXPECTED_SEPARATOR` (`error`) |
| Multiple/misplaced LLPIN hyphens (`AA-B1234`, `AAA--1234`) | N/A | **Do NOT auto-fix.** Reject (Rule 8.5) | *(none)* | `LLPIN_INVALID_SEPARATOR_POSITION` (`error`) |
| Remaining non-ASCII, control, zero-width (`\u200B`, internal `\uFEFF`) | Reject (Step 5) | Reject (Step 5) | *(none)* | `INPUT_NON_ASCII_OR_CONTROL_CHAR` (`error`) |
| Raw token length `> 256` chars | Reject (Step 1) | Reject (Step 1) | *(none)* | `INPUT_TOKEN_TOO_LONG` (`error`) |

**Approved Decision 1 Transparency Guarantee:** Whenever an LLPIN is normalized (especially `AAA1234` → `AAA-1234`), the UI MUST:
1. Emit a non-blocking **Warning** stating the input was normalized.
2. Clearly display the **normalized canonical identifier** (`AAA-1234`).
3. Preserve and display the **original raw input** (`AAA1234`).
4. Explicitly state that normalization does **not** establish MCA registry validity.

---

## 5. CIN Validation Policy

### 5.1 Structural Grammar (Hard Errors — Category A)

Canonical pattern (length **21**, no separators):

```text
^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$
```

When a token fails Step 6 and is routed as a strong malformed CIN candidate by §8 (Rules 8.2–8.4), report **specific** segment-level diagnostics:
- Misplaced internal separators (`CIN_UNEXPECTED_SEPARATOR`).
- Wrong length on a strong 15-char CIN prefix (`CIN_INVALID_LENGTH`: report expected 21 vs. actual).
- Position 1 not `L`/`U` (`CIN_INVALID_LISTING_STATUS`, `positionRange: [1, 1]`).
- Positions 2–6 contain non-digits (`CIN_INVALID_NIC_FORMAT`, `positionRange: [2, 6]`).
- Positions 7–8 contain non-letters (`CIN_INVALID_JURISDICTION_FORMAT`, `positionRange: [7, 8]`).
- Positions 9–12 contain non-digits (`CIN_INVALID_YEAR_FORMAT`, `positionRange: [9, 12]`).
- Positions 13–15 contain non-letters (`CIN_INVALID_COMPANY_TYPE_FORMAT`, `positionRange: [13, 15]`).
- Positions 16–21 contain non-digits (`CIN_INVALID_SERIAL_FORMAT`, `positionRange: [16, 21]`).

### 5.2 Position 1 — Listing Status (`L` / `U`)

- **`L`:** Listed Company (per Section 2(52), Companies Act, 2013 — note **Rule 2A (2021)** excludes certain debt-only listed private/public companies).
- **`U`:** Unlisted Company.
- Cross-field check: **`L` combined with `PTC` or `OPC`** → **Warning** (`CIN_UNUSUAL_LISTING_CLASS`), explaining equity listing normally applies to public companies while noting historical/debt-listing nuances under Section 2(52) and Rule 2A.
- Mark `isPotentiallyStale: true` (listing status can change post-incorporation).

### 5.3 Positions 2–6 — 5-Digit NIC Code *(Approved Decision 2 & `AUD-C01`, `AUD-I05`)*

- **Bundled Reference Provenance:** Static bundled MoSPI **NIC-2008** table (`src/data/nic2008.json`), extracted reproducibly during Phase 3 from official MoSPI / CSO publication *National Industrial Classification (All Economic Activities) 2008* (`nic_2008_17apr09.pdf`, September 2008; MoSPI Part I reports 21 Sections `A–U`, 88 Divisions, 238 Groups, 403 Classes, and 1,304 5-digit Sub-classes). *(Status in Phase 2: extraction has not yet been performed and the exact extracted entry count is unverified — `REQUIRES SOURCE VERIFICATION` during Phase 3 extraction per `AUD-I05`.)*
- **Critical Historical Collision Fact (Directly Verified in MoSPI `nic_2008_17apr09.pdf`, pp. 15–23):** NIC-2008 reassigned multiple 2-digit divisions compared to NIC-1998/2004 (e.g., Division `22` Publishing → Rubber/plastics; `27` Basic metals → Electrical equipment; `41` Water supply → Construction; `52` Retail trade → Warehousing; `72` Computer activities → Scientific R&D; `85` Health & social work → Education). Because MCA does not bulk-rewrite legacy CINs when MoSPI revises NIC, a 5-digit code on an older CIN can match an unrelated NIC-2008 entry!
- **Official Publication vs. Unverified MCA Rollout Limitation:** MoSPI published NIC-2008 in **September 2008** (directly verified). However, **no official MCA circular confirming the exact date MCA21 transitioned from NIC-2004 to NIC-2008 was retrieved in Phase 1** (`REQUIRES SOURCE VERIFICATION`). Do **not** present `2010` (or any post-2008 date) as an officially verified MCA rollout date.
- **Validation & Labeling Policy:**
  - **Every NIC-2008 match** sets `verificationStatus: 'reference_catalog_match'` (**never** unqualified `'official_direct'`, which would falsely imply the company's original or current MCA activity is officially verified), sets `isPotentiallyStale: true`, carries explicit `sourceAttribution: 'MoSPI NIC-2008 (nic_2008_17apr09.pdf, Sept 2008)'`, and NEVER claims to prove the entity's original historical NIC version or current MoA objects.
  - **Legacy-Version Caveat Rule (`CIN_NIC_LEGACY_VERSION_CAVEAT` — Provisional Pending `ADR-013` Approval):**
    - **Explicit Year-Zero Exclusion:** If `incorporationYear === 0` (`0000`), `CIN_INVALID_YEAR_ZERO` (`error`) is emitted and **`CIN_NIC_LEGACY_VERSION_CAVEAT` MUST NOT be emitted** (an invalid year `0000` must never trigger a historical NIC-version caveat).
    - **Provisional Engineering Recommendation (`1 <= incorporationYear <= 2008`, `REQUIRES USER DECISION` in `ADR-013`):** Grounded in MoSPI's verified September 2008 NIC-2008 publication date (**not** an officially verified MCA21 cutover date; `<= 2010` was a previously suggested engineering buffer and is not an official date; an unconditional caveat is an alternative under `ADR-013`):
      - Emit **`CIN_NIC_LEGACY_VERSION_CAVEAT`** (`info`) explaining that the company's incorporation year predates or coincides with MoSPI's September 2008 release of NIC-2008, that legacy CINs often retain NIC-1998/2004 codes whose numeric divisions carried different meanings, and that the displayed NIC-2008 description is a reference lookup only.
      - Set `nicCode.classificationVersion: 'NIC-2008_LEGACY_CAVEAT'` and `matchQualifier: 'NIC-2008 Reference Match — Historical Classification May Differ'`.
      - UI MUST display **`NIC-2008 Reference Match — Historical Classification May Differ`** alongside the NIC-2008 description (never an unqualified "Official Match" badge).
    - For **`incorporationYear > 2008`** (or `incorporationYear === 0`, where the year is already hard-rejected) matching `nic2008.json`:
      - Set `nicCode.classificationVersion: 'NIC-2008'` and `matchQualifier: 'NIC-2008 Reference Match'`.
      - Note in the detail drawer provenance footnote that the exact MCA21 NIC-2004 → NIC-2008 transition date is unverified (so early post-2008 incorporations or amended MoAs should still be verified against MCA Master Data).
  - **`99999`:** **Informational Notice** (`CIN_NIC_LEGACY_PLACEHOLDER`) — *"Common legacy/general placeholder code confirmed on active listed and PSU companies."* Do **not** warn or reject.
  - **`00000`:** **Warning** (`CIN_NIC_ZERO_CODE`) — *"Unusual zero NIC code; not a valid NIC-2008 sub-class. Verify against MCA."*
  - **Any other 5-digit code absent from NIC-2008:** **Informational Notice** (`CIN_NIC_NOT_IN_2008`) — *"Not found in bundled NIC-2008 reference. Older companies may legitimately carry NIC-1998 or NIC-2004 classifications, as MCA does not bulk-rewrite legacy CINs."* Structural validity remains **unaffected**.
  - **NIC-2025 Note:** MoSPI's 6-digit NIC-2025 (released 18 Nov 2025) does not fit CIN positions 2–6; reference notes explain that CIN remains 5-digit pending any MCA announcement.

### 5.4 Positions 7–8 — State / ROC Jurisdiction Code *(Approved Decision 3 & `AUD-I01`)*

Label this field **"State / ROC Jurisdiction Code"** (never strictly "State Code") because multi-ROC codes `PN` and `TZ` coexist with `MH` and `TN`.

> **Audit Verification Note (`AUD-I01`):** Re-checking `docs/cin-format-research.md` and `docs/phase-1-research-audit.md` confirmed real named-entity corroboration for **`UP`** (`U72900UP2021OPC145273` in `docs/phase-1-research-audit.md` §2), which is promoted to Tier 1 below. Conversely, **`TN`, `WB`, and `HR`** have **no** corroborated real named company CIN recorded in the Phase 1 research or audit documents (and `HR` was explicitly listed as unverified in `docs/phase-1-research-audit.md` §4 item 5). Those three codes therefore remain in **Tier 2 (`baseline_secondary`)** and are marked **`REQUIRES SOURCE VERIFICATION`** against live `data.gov.in` MCA Company Master Data CSVs before promotion to Tier 1. *(Similarly, `BR` carries a partial prefix citation `U80200BR...` from Phase 1 Table 4A and is flagged for full named-entity confirmation alongside Tier 2.)*

| Reference Tier | Exact Count | Disjoint Codes | Verification Status | Rule Severity |
| :--- | :---: | :--- | :--- | :--- |
| **Tier 1 — Official / Institutional / Real-Entity Corroborated** | **16** | `DL` *(official `metadata.pdf`)*, `UR` *(institutional `org-id.guide` + real PSUs)*, `BR`, `CT`, `JK`, `KA`, `KL`, `LH` *(Ladakh)*, `MH`, `ML`, `OR`, `PN` *(ROC Pune)*, `PY`, `TG`, `TZ` *(ROC Coimbatore)*, `UP` *(real entity `phase-1-research-audit.md` §2)* | `official_direct` (`DL`) / `corroborated_real_entity` (15 others) | Pass (+ **`CIN_JURISDICTION_CONTEXT`** `info` on `PN`, `TZ`, `LH`, `JK`, `TG`, `OR`, `UR` providing regional/historical context) |
| **Tier 2 — Baseline Secondary** *(Awaiting live `data.gov.in` CSV corroboration — `REQUIRES SOURCE VERIFICATION`)* | **23** | `AN`, `AP`, `AR`, `AS`, `CH`, `DD`, `DN`, `GA`, `GJ`, `HP`, `HR`, `JH`, `LD`, `MN`, `MP`, `MZ`, `NL`, `PB`, `RJ`, `SK`, `TN`, `TR`, `WB` | `baseline_secondary` | Pass (+ subtle provenance badge indicating secondary baseline pending live MCA CSV verification; `DD`/`DN` emit **`CIN_JURISDICTION_CONTEXT`** `info` noting 2020 UT merger) |
| **Tier 3 — Transitional, Disputed, or Post-S.O. 4850(E) Claims** | **14** | `AD`, `BH`, `CG`, `DC`, `LA`, `ME` *(collision: Meghalaya vs. claimed Nagpur ROC)*, `MI`, `MR`, `OD`, `TS`, `UK`, `UT`, `UW`, `WR` | `disputed` | **Warning** (`CIN_JURISDICTION_UNVERIFIED_OR_DISPUTED`) — structurally valid, code unverified in official MCA CIN specification |
| **Tier 4 — Unlisted `[A-Z]{2}`** | *(all others)* | Any other 2 uppercase ASCII letters (e.g., `ZZ`) | `unknown` | **Warning** (`CIN_JURISDICTION_UNKNOWN`) — structurally valid 2-letter segment, unrecognized in reference dataset |

*Disjointness & Totals Check:* `16 (Tier 1) + 23 (Tier 2) = 39` recognized baseline jurisdiction codes; `+ 14 (Tier 3) = 53` explicitly catalogued codes; **zero** overlap across Tiers 1, 2, and 3. All jurisdiction decoded fields set `isPotentiallyStale: true` (inter-state `INC-22` transfer or bifurcation updates).

### 5.5 Positions 9–12 — Year of Incorporation (`AUD-I04`)

Use an **injectable clock** evaluated in **Indian Standard Time (`IST / UTC+05:30`)** to determine `currentIstYear`.

| Incorporation Year Range | Severity | Issue Code | Rationale |
| :--- | :--- | :--- | :--- |
| **`year === 0`** (`0000`) | **Hard Error** | `CIN_INVALID_YEAR_ZERO` | Year `0000` does not exist in the Gregorian calendar (`positionRange: [9, 12]`). **Must suppress** both `CIN_NIC_LEGACY_VERSION_CAVEAT` and `CIN_OPC_PRE_2014_YEAR`. |
| **`year > currentIstYear`** | **Hard Error** | `CIN_FUTURE_INCORPORATION_YEAR` | Incorporation year cannot be in the future relative to IST (`UTC+05:30`) calendar year. |
| **`1 <= year <= 1849`** | **Warning** | `CIN_PRE_1850_YEAR` | Unusually early incorporation year; verify against MCA (not a Hard Error because `Definitions_Article.pdf` Sec. 2(67) specifies no statutory 1850 floor). |
| **`1850 <= year <= 1955`** | **Info** | `CIN_LEGACY_PRE_1956_YEAR` | Valid incorporation under previous company laws recognized by Section 2(67), Companies Act, 2013. |
| **`1956 <= year <= currentIstYear`** | Pass | *(none for year alone)* | Standard modern incorporation window. |
| **`OPC` + `year < 2014`** *(when `year >= 1`)* | **Warning** | `CIN_OPC_PRE_2014_YEAR` | *"OPC framework commenced April 2014. A pre-2014 private company converted to an OPC retains its original incorporation year; verify conversion status on MCA."* *(If `year === 0000`, `CIN_INVALID_YEAR_ZERO` already fails the year; do not emit `CIN_OPC_PRE_2014_YEAR` for `0000`.)* |

### 5.6 Positions 13–15 — Company Type / Classification *(Approved Decisions 3 & 4)*

Company types are stored in **distinct exported lists** — never merged together:

| List / Tier | Exact Count | Codes | Verification Status | Severity & UI Labeling |
| :--- | :---: | :--- | :--- | :--- |
| **Confirmed / Corroborated** | **8** | `PTC` *(note: foreign subsidiaries also use `PTC`)*, `PLC`, `OPC`, `GOI`, `SGC`, `NPL`, `FTC`, `GAT` | `official_direct` (`PTC`, `OPC` in `metadata.pdf`) / `corroborated_real_entity` (other 6) | Pass; display full legal description & Companies Act, 2013 section. |
| **Secondary-Documented Unverified** *(Approved Decision 4)* | **4** | `FLC` (Financial Lease Co. — Public), `ULT` (Private Unlimited), `ULL` (Public Unlimited), `GAP` (Guarantee & Association — Public) | `secondary_unverified` | **Warning** (`CIN_COMPANY_TYPE_SECONDARY_UNVERIFIED`) — display label tagged *"Secondary-source documented — not officially verified"* with source attribution (`cspratik.com` / `taxguru.in` / `incorpx.io`). Never hard-reject. |
| **Informal Blog Aliases** | **2** | `NPO` *(alias for `NPL`)*, `ULC` *(umbrella alias for `ULT`/`ULL`)* | `disputed` | **Warning** (`CIN_COMPANY_TYPE_INFORMAL_ALIAS`) — note likely intended official code. |
| **Unlisted `[A-Z]{3}`** *(Approved Decision 3)* | *(all others)* | Any other 3 uppercase ASCII letters | `unknown` | **Warning** (`CIN_COMPANY_TYPE_UNKNOWN`) — structurally valid 3-letter segment, not in reference dataset. |

*All company type decoded fields set `isPotentiallyStale: true` (class conversions issue updated CINs).*

### 5.7 Positions 16–21 — 6-Digit ROC Registration Serial

- Must be 6 ASCII digits (`000000`–`999999`).
- Leading zeroes are significant (e.g., `000002` is preserved verbatim).
- **`000000`** → **Warning** (`CIN_ZERO_SERIAL`) — suspicious placeholder; verify on MCA.
- Sequence number is scoped per ROC jurisdiction (not globally unique).

---

## 6. LLPIN Validation Policy

- **Canonical Format (8 characters):** `^[A-Z]{3}-[0-9]{4}$` (3 uppercase ASCII letters, ASCII hyphen `-`, 4 ASCII digits).
- **Normalization:** Apply §4.2 (Steps 1–4, Approved Decision 1) before Step 6 canonical matching.
- **Zero Sequence (`0000`):** **Warning** (`LLPIN_ZERO_SERIAL`) — MCA sequential numbering started at `AAA-0001` (2 April 2009); `0000` is likely a placeholder or anomaly.
- **Malformed LLPIN Diagnostics (Step 8 — §8):**
  - Double/misplaced hyphen on a 3-letter + 4-digit LLPIN candidate (`AAA--1234`, `AA-B1234`) → `LLPIN_INVALID_SEPARATOR_POSITION`.
  - Malformed prefix on a strong single-hyphen LLPIN candidate (`A1A-1234`, `AA-1234`, `AAAA-1234`) → `LLPIN_INVALID_PREFIX` (message notes expected 3 uppercase letters and canonical 8-char `AAA-NNNN` length).
  - Malformed serial on a strong single-hyphen LLPIN candidate (`AAA-12A4`, `AAA-123`, `AAA-12345`) → `LLPIN_INVALID_SERIAL` (message notes expected 4 digits and canonical 8-char `AAA-NNNN` length).
  - *(Design rationale: Broad length-based `LLPIN_INVALID_LENGTH` heuristics were intentionally excluded so arbitrary short/hyphenated strings like `FY-20` or `AB-12` are classified conservatively as `UNKNOWN_IDENTIFIER_FORMAT` rather than falsely labeled LLPINs.)*
- **Opacity Guarantee:** Display `prefix` and `sequenceNumber` only, accompanied by an explicit notice: *"An LLPIN is a sequential identifier only. It does NOT encode state, ROC jurisdiction, incorporation year, industry, or legal status. Look up on MCA21 for entity metadata."*

---

## 7. Out-of-Scope Identifier Handling Policy *(Approved Decision 5)*

Executed in **Step 7 — strictly AFTER canonical CIN and LLPIN validation in Step 6 fails** — so users receive actionable guidance instead of generic malformed errors:

| Detected Format | Heuristic Pattern | Candidate & Identifier Type | Status | Issue Code | Message Shown |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **PAN** (Permanent Account Number) | `^[A-Z]{5}[0-9]{4}[A-Z]$` (10 chars) | `OUT_OF_SCOPE` | `invalid` | `OUT_OF_SCOPE_PAN` | *"Looks like an Indian PAN (10 characters). This tool validates CIN and LLPIN formats only."* |
| **GSTIN** (GST Identification Number) | `^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$` (15 chars) | `OUT_OF_SCOPE` | `invalid` | `OUT_OF_SCOPE_GSTIN` | *"Looks like an Indian GSTIN (15 characters). This tool validates CIN and LLPIN formats only."* |
| **DIN / DPIN** (Director / Designated Partner ID) | `^[0-9]{8}$` (8 digits) | `OUT_OF_SCOPE` | `invalid` | `OUT_OF_SCOPE_DIN_DPIN` | *"Looks like an 8-digit DIN/DPIN. This tool validates company CINs and LLPINs only."* |
| **FCRN** (Foreign Company Registration Number) | `^F[0-9]{5,6}$` (6–7 chars; length unresolved in Phase 1) | `OUT_OF_SCOPE` | `invalid` | `OUT_OF_SCOPE_FCRN` | *"Resembles a Foreign Company Registration Number (FCRN). This tool currently supports domestic company CINs and LLPINs only."* |

- **Critical Constraint:** Diagnostic detection **does not** validate checksums or confirm authenticity of PAN, GSTIN, DIN, or FCRN.
- **FLLPIN Note:** Because Phase 1 could not confirm whether FLLPIN uses `F`-prefix or `AAA-NNNN`, do **not** emit a speculative FLLPIN warning on valid `AAA-NNNN` LLPINs.

---

## 8. Conservative Malformed Identifier Classification Policy (`AUD-C03`)

Executed in **Step 8** ONLY when a token passed Step 5 (printable ASCII), failed Step 6 (canonical CIN/LLPIN), and failed Step 7 (out-of-scope heuristics). Every branch returns `identifierType: 'UNKNOWN'` and `status: 'invalid'`, while assigning `candidateType` **only when strong structural evidence exists**. Rules are evaluated strictly top-to-bottom (**first matching rule wins**):

| Precedence | Rule Name | Exact Structural Evidence Condition | `candidateType` | Emitted Error Code(s) |
| :-: | :--- | :--- | :---: | :--- |
| **8.1** | **CSV-Quoted Identifier (`AUD-I07`)** | Token starts and ends with `"` (length ≥ 2) and passes the **Candidate-Only Probe** below: `inner = postStep3Token.slice(1, -1)` matches canonical CIN (`^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$`), canonical LLPIN (`^[A-Z]{3}-[0-9]{4}$`), or missing-hyphen LLPIN (`^[A-Z]{3}[0-9]{4}$`). | `'CIN'` or `'LLPIN'` (from probe) | `INPUT_QUOTED_CSV_VALUE` *(quotes are NOT stripped from `rawInput` or `normalizedInput`)* |
| **8.2** | **CIN with Internal Separators** | Token contains internal spaces or hyphens (`[ \t-]+`), contains only `[A-Z0-9 \t-]`, and removing `[ \t-]+` yields a valid canonical 21-char CIN (`^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$`). | `'CIN'` | `CIN_UNEXPECTED_SEPARATOR` |
| **8.3a** | **21-Char CIN Candidate (`L`/`U` prefix)** | Matches `^[LU][A-Z0-9]{20}$` (exact 21 alphanumeric chars starting with `L` or `U`). | `'CIN'` | Run all 5 segment checks left-to-right (`2–6`, `7–8`, `9–12`, `13–15`, `16–21`) and emit **every** failing `CIN_INVALID_*` error with exact 1-based `positionRange`. |
| **8.3b** | **21-Char CIN Candidate (Invalid Pos. 1 Only)** | Matches `^[A-Z0-9][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$` (exact 21 alphanumeric chars where all 5 remaining CIN segments match verbatim, only position 1 is not `L`/`U`, e.g., `X62011DL2020PTC123456`). | `'CIN'` | `CIN_INVALID_LISTING_STATUS` (`positionRange: [1, 1]`) |
| **8.4** | **Strong CIN Prefix with Wrong Serial Length** | Matches `^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{1,10}$` with `length !== 21` (all 5 leading CIN segments intact, trailing serial digits too short/long, e.g., 20-char or 22-char CIN). | `'CIN'` | `CIN_INVALID_LENGTH` (reports expected 21 vs. actual length) |
| **8.5** | **LLPIN with Malformed Hyphen Placement** | Matches `^[A-Z0-9-]+$` containing `-`, and stripping all `-` yields a 7-char string matching `^[A-Z]{3}[0-9]{4}$` (e.g., `AAA--1234`, `AA-B1234`, `AAA-12-34`, `-AAA1234`). | `'LLPIN'` | `LLPIN_INVALID_SEPARATOR_POSITION` |
| **8.6a** | **LLPIN Bad Serial Characters** | Matches `^[A-Z]{3}-[A-Z0-9]{4}$` (exact 3-letter prefix + 4-char alphanumeric serial containing ≥1 letter, e.g., `AAA-12A4`). | `'LLPIN'` | `LLPIN_INVALID_SERIAL` (`positionRange: [5, 8]`) |
| **8.6b** | **LLPIN Bad Prefix Characters** | Matches `^[A-Z0-9]{3}-[0-9]{4}$` (3-char alphanumeric prefix containing ≥1 digit + exact 4-digit serial, e.g., `A1A-1234`). | `'LLPIN'` | `LLPIN_INVALID_PREFIX` (`positionRange: [1, 3]`) |
| **8.6c** | **LLPIN Off-by-One Prefix Length** | Matches `^[A-Z]{2}-[0-9]{4}$` or `^[A-Z]{4}-[0-9]{4}$` (exact 4-digit serial with 2- or 4-letter prefix, e.g., `AA-1234`, `AAAA-1234`). | `'LLPIN'` | `LLPIN_INVALID_PREFIX` (notes expected 3 letters and canonical 8-char length) |
| **8.6d** | **LLPIN Off-by-One Serial Length** | Matches `^[A-Z]{3}-[0-9]{3}$` or `^[A-Z]{3}-[0-9]{5}$` (exact 3-letter prefix with 3- or 5-digit serial, e.g., `AAA-123`, `AAA-12345`). | `'LLPIN'` | `LLPIN_INVALID_SERIAL` (notes expected 4 digits and canonical 8-char length) |
| **8.7** | **Generic Unknown Format Fallback** | Any remaining printable ASCII token without strong CIN/LLPIN structural evidence (e.g., `HELLO`, `123456789012`, `ABCDEFGHIJKLMNOPQRSTU`, `<script>alert(1)</script>`, `ORDER-2026-01`, `12345ABCDE`, `"hello"`). | `'UNKNOWN'` | `UNKNOWN_IDENTIFIER_FORMAT` |

#### Exact Regular Expressions for Rules 8.6c & 8.6d (Unescaped Alternation)

```text
Rule 8.6c (2- or 4-letter prefix + 4-digit serial): ^([A-Z]{2}|[A-Z]{4})-[0-9]{4}$
Rule 8.6d (3-letter prefix + 3- or 5-digit serial): ^[A-Z]{3}-([0-9]{3}|[0-9]{5})$
```

#### Rule 8.1 — Deterministic Candidate-Only Probe for Quoted CSV Values

- **Non-Mutating Guarantee:** `rawInput` retains its exact original quoted text, and `normalizedInput` retains its surrounding quotes (quotes are **never** removed from `normalizedInput`, so the inner string is never exposed as an accepted normalized identifier and is never deduplicated against an unquoted valid CIN/LLPIN).
- **Exact Probe Scope:** Because Step 3 (ASCII uppercase) already ran before Step 8, `postStep3Token` has already uppercased ASCII `a–z` → `A–Z` (recording `INPUT_UPPERCASED` `info` if changed). The read-only probe extracts `inner = postStep3Token.slice(1, -1)` strictly in memory (discarded immediately after determining `candidateType`) and checks **only** three narrow patterns:
  1. Canonical CIN: `^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$` → `candidateType = 'CIN'`
  2. Canonical LLPIN: `^[A-Z]{3}-[0-9]{4}$` → `candidateType = 'LLPIN'`
  3. Missing-hyphen LLPIN: `^[A-Z]{3}[0-9]{4}$` → `candidateType = 'LLPIN'`
- **Narrow Boundary:** The probe does **not** strip inner whitespace, does **not** map Unicode dashes inside quotes, and does **not** match arbitrary quoted text (e.g., `"hello"` fails Rule 8.1 and routes to Rule 8.7 `UNKNOWN_IDENTIFIER_FORMAT`).
- **Outcome:** Always returns `identifierType: 'UNKNOWN'`, `status: 'invalid'`, `errors: ['INPUT_QUOTED_CSV_VALUE']`, `decoded: { kind: 'NONE' }`.

**Anti-False-Positive Guarantee:** Arbitrary strings are **never** classified as `CIN` or `LLPIN` merely because they contain several digits or fall inside a broad length window (such as 18–24 or 5–11 characters).

---

## 9. Batch Delimiter, Empty-Slot & Duplicate Policy (`AUD-I07`)

### 9.1 Delimiters & Empty-Entry Counting

- **Supported Delimiters:** Newlines (`\r\n`, `\n`, `\r`), commas (`,`), and semicolons (`;`). Internal spaces inside a token are **not** split delimiters.
- **Single Final Line-Ending Rule (Excel Compatibility):**
  - If the raw input is empty (`""`): `totalParsedSlots = 0`, `processedCount = 0`, `emptyEntryCount = 0`.
  - If the raw input is non-empty and ends with a **single** line ending (`\r\n`, `\n`, or `\r`) immediately preceded by a non-newline character (e.g., `"U62011DL2020PTC123456\r\n"` pasted from Excel), strip **that single final line ending** before splitting so normal Excel column copies do not create a spurious empty entry (`emptyEntryCount = 0`).
  - **Multiple trailing newlines** (e.g., `"U62011DL2020PTC123456\n\n"`): stripping the one final `\n` leaves one trailing `\n`, which splits into `["U62011DL2020PTC123456", ""]` → `emptyEntryCount = 1`.
  - **Interior blank lines & consecutive/trailing commas or semicolons** (e.g., `"U62011DL2020PTC123456,,\n;AAA-1234\n"` → strip single final `\n` → 5 slots: 2 non-empty + 3 empty → `emptyEntryCount = 3`) are always preserved and counted transparently.
  - **Whitespace-only lines** (e.g., `"   \n\t\r\n  "` → 3 slots, all whitespace-only → `totalParsedSlots = 3`, `processedCount = 0`, `emptyEntryCount = 3`) are counted accurately without generating blank result rows.

### 9.2 Duplicate Grouping Policy

- Row order and original `rowIndex` / `sourcePosition` references are always preserved.
- **Safe Deduplication Key Selection (No Empty/Truncated Collisions):**
  - **Normalized-key grouping (`dedupeBasis: 'normalized'`):** Used for every processed entry whose `normalizedInput.length > 0 && normalizedInput.length <= maxTokenLength` AND which did **not** fail with `INPUT_TOKEN_TOO_LONG` or `INPUT_NON_ASCII_OR_CONTROL_CHAR`. Thus `aaa1234`, `AAA-1234`, and `AAA–1234` share canonical key `'AAA-1234'`, and `u62011dl2020ptc123456` groups with `U62011DL2020PTC123456`.
  - **Exact-raw grouping (`dedupeBasis: 'exact_raw'`):** Used for tokens that failed with `INPUT_TOKEN_TOO_LONG` or `INPUT_NON_ASCII_OR_CONTROL_CHAR` (where `normalizedInput` may be empty or unnormalized). Such malformed tokens are grouped **only** when their exact `rawInput` strings are identical — two distinct oversized or distinct non-ASCII tokens are **never** falsely merged under an empty or truncated key.
- Every occurrence in a duplicate group (`occurrenceCount >= 2`) receives `duplicateMeta` (`isDuplicate: true`, `canonicalKey`, `dedupeBasis`, `firstRowIndex`, `occurrenceIndices`, `occurrenceCount`) and an **Informational Notice** (`DUPLICATE_IDENTIFIER`), which never downgrades `valid` to `warning` or `invalid`.

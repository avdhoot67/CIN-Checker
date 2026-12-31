# Indian CIN & LLPIN Format Research — Technical Specification (Phase 1)

> **Project:** FileSure CIN & LLPIN Checker  
> **Phase:** Phase 1 — Research & Specification (Pre-Implementation)  
> **Research Date:** 30 December 2026  
> **Purpose:** Establish a defensible, source-backed technical specification for validating and decoding Indian Corporate Identification Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs) before writing any application code.

---

## Verification Legend Used Throughout This Document

Every rule and mapping in this specification is tagged with its evidence level so that downstream engineering decisions do not treat blog conventions as official law:

| Tag | Meaning |
| :--- | :--- |
| **Directly Inspected — Official** | Verified directly in a downloaded government PDF, JSON Schema, or portal HTML inspected during this research session (e.g., `mcacdm.nic.in`, `mospi.gov.in`, `incometax.gov.in`). |
| **Directly Inspected — Institutional** | Verified directly in an inspected open-data registry specification (`org-id.guide`). |
| **Secondary / Cross-Checked** | Consistent across statutory/compliance/corporate-registry sources or real company filings surfaced via web search, but no single exhaustive official MCA enum document was directly retrieved. |
| **Disputed / Unresolved** | Sources disagree or no authoritative official document confirming the rule/code was directly retrievable. Must not be hardcoded as fact without explicit product policy. |

---

## 1. Executive Summary

This document specifies the official structure, decoding rules, normalization behavior, known exceptions, and validation boundaries for two Indian corporate registry identifiers administered by the **Ministry of Corporate Affairs (MCA)**, Government of India:

1. **CIN (Corporate Identification Number)** — issued to companies registered under the Companies Act, 2013 (and retroactively assigned under MCA21 to companies incorporated under previous company laws).
   - **Verified format:** Exactly **21 uppercase ASCII alphanumeric characters** with no separators:
     `[L|U][5-digit NIC][2-letter State][4-digit Year][3-letter Company Type][6-digit Registration Number]`
   - **Primary evidence:** Directly inspected MCA CDM `metadata.pdf` (Page 1, Row 1) explicitly defines the 6 segments and 21-character length; directly inspected CBDT AY 2026-27 ITR-6 JSON Schema (`CINissuedByMCA`) enforces `"pattern": "[A-Z0-9]{21}"`.
   - **Key nuance:** Although `metadata.pdf` labels CIN a "permanent code," MCA practice updates CIN on listing/delisting, inter-state registered office shifts, and company class conversions (and `metadata.pdf` itself notes State Code is updated via `INC-22`).

2. **LLPIN (Limited Liability Partnership Identification Number)** — issued to Limited Liability Partnerships (LLPs) registered under the Limited Liability Partnership Act, 2008 and LLP Rules, 2009 (Certificate of Incorporation in Form 16).
   - **Verified canonical format:** **7 alphanumeric characters + 1 hyphen = 8 total characters**: `AAA-NNNN` (3 uppercase letters, ASCII hyphen `-`, 4 digits).
   - **Primary evidence:** Directly inspected CBDT AY 2026-27 ITR-5 JSON Schema enforces `"pattern": "[A-Z0-9-]{8}"` on both `LLPINissuedByMCA` and `LLPIdentificationNo`. Sequential numbering started at `AAA-0001` on 2 April 2009.
   - **Critical correction to secondary sources:** Many compliance blogs erroneously describe LLPIN as a "7-character code" while showing 8-character examples (`AAA-1234`), or claim its prefix encodes state/entity type. **An LLPIN encodes no state, year, industry, or legal-class metadata** — only an approximate global sequential issuance order.

3. **Core Architectural Boundary (Syntax ≠ Existence):**
   - Neither CIN nor LLPIN contains a check digit.
   - Client-side validation can confirm **syntactic structure** and check against **documented code tables**, but cannot prove that an entity exists, is currently `Active`, holds its stated listing/state/class today, or has not had its CIN superseded. Those checks require **live MCA21 Master Data verification**.

4. **Unresolved Points Requiring Product Decisions Before Phase 2:**
   - Handling of **transitional, alternate, and disputed state codes** (`TG`/`TS`, `OR`/`OD`, `UR`/`UT`/`UK`, Ladakh `JK`/`LA`/`LH`, and post-**S.O. 4850(E)** split-ROC codes `DC`, `MR`, `ME`, `WR`, `UW`, `TZ`, `PN`, `AD`).
   - Strict rejection vs. warning for **undocumented 3-letter company type codes** (and informal blog aliases `NPO`/`ULC`).
   - Scope of **5-digit NIC validation** given the coexistence of NIC-2004, NIC-2008, legacy `99999` placeholders, and MoSPI's newly released **6-digit NIC-2025**.
   - **LLPIN hyphen normalization policy** (strict canonical `AAA-NNNN` vs. normalize-and-warn for unhyphenated `AAANNNN`).
   - Handling/detection of **non-CIN/non-LLPIN MCA identifiers** (`FCRN`, `FLLPIN`) and other Indian tax IDs (`PAN`, `GSTIN`, `DIN`).

---

## 2. CIN Structure

### 2.1 Statutory & Administrative Basis

- **Issuing Authority:** Registrar of Companies (ROC) / Central Registration Centre (CRC) via the MCA21 system, Ministry of Corporate Affairs, Government of India.
- **Certificate of Incorporation:** Issued in **Form INC-11** under Section 7 of the Companies Act, 2013 read with **Rule 18 of the Companies (Incorporation) Rules, 2014** (*Secondary / Cross-Checked*).
- **Mandatory Disclosure:** Under **Section 12(3)(c) of the Companies Act, 2013**, every company must print its CIN (along with name, registered office address, phone/fax, email, and website if any) on all business letters, billheads, letter papers, notices, and other official publications (*Secondary / Cross-Checked*).
- **Legacy Coverage:** Under **Section 2(67) of the Companies Act, 2013** (*Directly Inspected — Official*, `Definitions_Article.pdf`, p. 8), "previous company law" explicitly includes:
  - Acts relating to companies in force before the Indian Companies Act, 1866
  - Indian Companies Act, 1866 (10 of 1866)
  - Indian Companies Act, 1882 (6 of 1882)
  - Indian Companies Act, 1913 (7 of 1913)
  - Registration of Transferred Companies Ordinance, 1942 (Ord. 54 of 1942)
  - Companies Act, 1956 (1 of 1956)
  - Corresponding Part B State / Jammu & Kashmir laws
  - Portuguese Commercial Code (*sociedades anónimas*)
  - Registration of Companies (Sikkim) Act, 1961 (Sikkim Act 8 of 1961)
  Companies incorporated under these legacy laws were retroactively assigned 21-character CINs during MCA21 computerization.

### 2.2 Exact Length, Character Set & Formatting

- **Exact Length:** **21 characters** (*Directly Inspected — Official*: `metadata.pdf` p. 1; CBDT ITR-6 JSON Schema `CINissuedByMCA`).
- **Allowed Characters (Canonical):** Uppercase ASCII letters (`A–Z`) and ASCII digits (`0–9`) only.
- **Separators:** **None.** Hyphens, spaces, slashes, underscores, or periods are **not** part of a CIN.
- **CBDT Official Schema Constraint** (*Directly Inspected — Official*, `ITR-6_2026_Main_V1.0.json`, line 394–400):
  ```json
  "CINissuedByMCA": {
    "pattern": "[A-Z0-9]{21}",
    "allOf": [{ "$ref": "#/definitions/nonEmptyString" }]
  }
  ```
- **MCA XBRL Identifier Scheme:** Referenced in XBRL filings under `http://www.mca.gov.in/CIN` (*Secondary / Cross-Checked*).
- **Official Example (`metadata.pdf`, p. 1):** `U74140DL2020PTC123456` (printed wrapped across two lines in the PDF cell as `U74140DL2020PTC12` / `3456`).

### 2.3 Visual Six-Segment Layout

```text
Position:   1  │ 2 3 4 5 6 │ 7 8 │ 9 10 11 12 │ 13 14 15 │ 16 17 18 19 20 21
Segment:    L/U│ N N N N N │ S S │ Y  Y  Y  Y │ T  T  T  │ R  R  R  R  R  R
Example:    U  │ 7 4 1 4 0 │ D L │ 2  0  2  0 │ P  T  C  │ 1  2  3  4  5  6
Length:     1  │     5     │  2  │      4     │     3    │         6
Meaning:   List│ NIC Code  │State│ Incorp. Yr │ Co. Type │ ROC Reg. Number
```

### 2.4 Lifecycle Mutability Nuance

`mcacdm.nic.in/docs/metadata.pdf` (Page 1, Row 1) states `"21-character permanent code"`. However, Row 5 of the very same page states that `State Code` is `"Updated via INC-22"`. Under MCA compliance practice (*Secondary / Cross-Checked*):

| Corporate Event | Does CIN Change? | Segment Affected |
| :--- | :--- | :--- |
| Company name change (RUN / MGT-14 / INC-24) | **No** | None — CIN stays identical |
| Registered office shift within the same state/ROC | **No** | None |
| Inter-state registered office shift (INC-23 / INC-28 / INC-22) | **Yes** | State code (Positions 7–8), and typically ROC sequence (16–21) |
| Conversion of company class (e.g., `PTC` ↔ `PLC`, `OPC` ↔ `PTC`) | **Yes** | Company type code (Positions 13–15) |
| Change in stock exchange listing status (`U` ↔ `L`) | **Yes** (subject to MCA update filing) | Listing status (Position 1) |

Consequently, historical invoices, filings, or spreadsheets may legitimately display a **former CIN** that still passes syntactic validation even though MCA has issued a newer CIN to the same legal entity.

---

## 3. CIN Position-by-Position Explanation

### 3.1 Summary Table

| Positions (1-based) | Length | Allowed Chars | Segment Name | Evidence Level |
| :--- | :---: | :--- | :--- | :--- |
| **1** | 1 | `L` or `U` | Listing Status | **Directly Inspected — Official** (`metadata.pdf`, p. 1) |
| **2–6** | 5 | `0–9` | Industry / NIC Code | **Directly Inspected — Official** (`metadata.pdf`, p. 1–2; `nic_2008_17apr09.pdf`) |
| **7–8** | 2 | `A–Z` | State / UT Registration Code | Segment: **Directly Inspected — Official** (`metadata.pdf`, p. 1); Enum: **Secondary / Disputed** (see §4) |
| **9–12** | 4 | `0–9` | Year of Incorporation | **Directly Inspected — Official** (`metadata.pdf`, p. 1) |
| **13–15** | 3 | `A–Z` | Company Type / Class Code | Segment & `Private, Public, OPC` note: **Directly Inspected — Official** (`metadata.pdf`, p. 1–2); Full Enum: **Secondary / Partially Unresolved** (see §5) |
| **16–21** | 6 | `0–9` | ROC Registration Serial Number | **Directly Inspected — Official** (`metadata.pdf`, p. 1) |

### 3.2 Position 1 — Listing Status (`L` / `U`)

- **`L` = Listed Company:** Per **Section 2(52) of the Companies Act, 2013** (*Directly Inspected — Official*, `Definitions_Article.pdf`, p. 1), *"listed company means a company which has any of its securities listed on any recognized stock exchange."*
- **`U` = Unlisted Company:** Not listed on a recognized stock exchange (at the time the CIN was generated/last updated).
- **Cross-field advisory note (not a hard syntax error):** One Person Companies (`OPC`) and standard Private Limited Companies (`PTC`) do not publicly list equity shares. However, because Section 2(52) encompasses *"any of its securities"* (including listed debt prior to Rule 2A carve-outs), unusual combinations like `L` + `PTC` should raise an **advisory warning** rather than a hard syntactic rejection unless confirmed against MCA.

### 3.3 Positions 2–6 — Five-Digit Industry / NIC Code (`NNNNN`)

`metadata.pdf` (p. 2, Row 3) explicitly states: *"Characters 2 to 6 of the CIN represent the NIC code, which indicates the industrial activity carried out by the company."*

#### National Industrial Classification (NIC) Version Drift

Directly inspected official MoSPI documentation (`nic_2008_17apr09.pdf`, Central Statistical Organisation, September 2008, pp. 6–11) confirms the evolution of India's NIC standards:

| NIC Version | International Alignment | Structure | Sections | Divisions (2d) | Groups (3d) | Classes (4d) | Sub-classes | Relevance to 5-Digit CIN |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **NIC-1998** | ISIC Rev. 3 | 5-digit | 17 (`A`–`Q`) | 60 | 159 | 292 | 1,021 (5-digit) | Legacy pre-2004 incorporations |
| **NIC-2004** | ISIC Rev. 3.1 | 5-digit (incl. shadow classes) | 17 (`A`–`Q`) | — | — | — | 5-digit | Legacy pre-NIC-2008 incorporations (e.g., IT under Div. `72`) |
| **NIC-2008** | ISIC Rev. 4 | 5-digit (`2+1+1+1` hierarchy) | 21 (`A`–`U`) | 88 | 238 | 403 | 1,304 (5-digit) | Modern MCA incorporations (SPICe+, MGT-7/AOC-4) |
| **NIC-2025** *(released 18 Nov 2025)* | ISIC Rev. 5 | **6-digit** | 22 (`A`–`V`) | 87 | 257 | 463 | 1,887 (6-digit) | New national standard; **does not fit** 5-digit CIN slots without MCA format change (*Unresolved*) |

#### Critical Implementation Implications

1. **MCA does not retroactively rewrite CINs** when MoSPI updates NIC. Consequently, real active companies carry NIC-1998, NIC-2004, or NIC-2008 codes (e.g., Reliance Industries `L17110MH1973PLC019786` retains legacy textile code `17110`; IT companies incorporated before NIC-2008 carry Division `72` rather than `62`/`63`).
2. **Legacy Placeholder `99999` is Real and Active:** Multiple prominent, active, listed and PSU Indian companies hold `99999` in positions 2–6 (*Secondary / Cross-Checked*):
   - `L99999MH1863PLC000002` — The Bombay Burmah Trading Corporation Limited (est. 1863)
   - `L99999KL1960GOI082753` — Hindustan Organic Chemicals Limited (PSU)
   - `U99999MH1970SGC014574` — CIDCO (Government of Maharashtra enterprise)
   - `L99999MH1960PLC011879` — Gee Limited (listed)
   - `U99999MH1985PTC036010` — A.N. Corp. Limited
   Therefore, **blacklisting `99999` or strictly requiring membership in NIC-2008 will falsely reject legitimate active companies.**
3. **Placeholder `00000`:** No legitimate NIC-2008 sub-class is `00000`; flag `00000` as suspicious (warning/error per policy).
4. **NIC-2008 Hierarchy** (*Directly Inspected — Official*, `nic_2008_17apr09.pdf`, p. 10):
   - Example: Section `C` (Manufacturing) → Division `13` → Group `131` → Class `1311` → Sub-class `13111` (*Preparation and spinning of cotton fibre including blended cotton*).
   - Note: `ITR-5` / `ITR-6` CBDT business codes (e.g., `01001`, `00002` in `ITR-5_2026_Main_V1.1.json`) are **tax return business codes**, **not** MoSPI NIC codes and must **not** be used to decode CIN positions 2–6.

### 3.4 Positions 7–8 — State / UT Jurisdiction Code (`SS`)

Two uppercase ASCII letters representing the Indian State or Union Territory jurisdiction where the company was registered (or transferred via `INC-22`). Confirmed structurally in `metadata.pdf` (p. 1, example `DL`). Full mapping, historical aliases, and post-S.O. 4850(E) ambiguities are documented in **Section 4**.

### 3.5 Positions 9–12 — Year of Incorporation (`YYYY`)

Four ASCII digits representing the calendar year of incorporation. Confirmed in `metadata.pdf` (p. 1, example `2020`).

- **Do NOT hardcode `1956` as the minimum year.** Under Section 2(67) of the Companies Act, 2013 (`Definitions_Article.pdf`, p. 8), companies formed under pre-1866 laws, the 1866/1882/1913 Acts, etc. remain valid companies. Real active examples include:
  - `L99999MH1863PLC000002` (Bombay Burmah Trading Corporation Ltd, incorporated **1863**)
  - `L27100MH1907PLC000260` (Tata Steel Ltd, incorporated **1907**)
- **Recommended year checks:**
  - **Hard error:** Year > current calendar year, or year < `1850` (predating India's Joint Stock Companies Act, 1850).
  - **Informational/Legacy note:** Years `1850–1955` (valid legacy incorporation under previous company law).
  - **Cross-field warning:** `OPC` with year `< 2014` (the One Person Company concept commenced under the Companies Act, 2013 in April 2014; earlier years with `OPC` are either erroneous or require manual MCA verification — e.g., an example circulated on blogs, `U72200KA2013OPC097389`, raises this exact anomaly).
  - **Data-quality warning:** `1800` or `1899` sometimes appear as migration placeholders in bulk datasets (*Secondary / Cross-Checked*).

### 3.6 Positions 13–15 — Company Type / Classification Code (`TTT`)

Three uppercase ASCII letters representing the company's legal classification / ownership category. `metadata.pdf` (p. 1) labels positions 13–15 `Company type`; `metadata.pdf` (p. 2, Row 1) links this to `Company Class` (`Private, Public, OPC`). Full mapping and disputed aliases are documented in **Section 5**.

### 3.7 Positions 16–21 — Six-Digit ROC Registration Number (`RRRRRR`)

Six ASCII digits representing the zero-padded sequential registration number assigned by the jurisdictional ROC. Confirmed in `metadata.pdf` (p. 1, example `123456`).

- Legacy low numbers are left-padded with zeros to maintain exact 6-digit width (e.g., `000002` in `L99999MH1863PLC000002`).
- **`000000`:** Likely a placeholder/dummy or invalid value; flag as a warning or error (unverified whether any legacy data anomaly in MCA master data ever holds `000000`).
- **Scope:** Sequence numbers are **not** globally unique across India — they are issued per ROC jurisdiction and must be read together with State/ROC code (and full CIN).

---

## 4. State Code Mapping

> **Important Transparency Note:** Neither `mcacdm.nic.in/docs/metadata.pdf` nor any directly fetched official MCA PDF publishes an exhaustive machine-readable enum of 2-letter CIN state codes. The tables below synthesize `metadata.pdf` (`DL`), `org-id.guide` (`UR`), verified real company CINs surfaced via search, and cross-checked compliance/data.gov.in conventions. Codes that are **transitional, disputed, or unverified** are explicitly separated in **Table 4B**.

### 4.1 Table 4A — Baseline MCA CIN State & Union Territory Codes (36 Jurisdictions / 37 Codes)

There are 28 States and 8 Union Territories in India (37 codes appear in Table 4A because `DD` and `DN` remain separate historical/regional codes even after the 2020 merger of Dadra & Nagar Haveli and Daman & Diu).

| Code | State / Union Territory | Primary Evidence / Notes | Evidence Level |
| :--- | :--- | :--- | :--- |
| `AN` | Andaman and Nicobar Islands | Mapped under ROC Chennai / regional UT administration | Secondary / Cross-Checked |
| `AP` | Andhra Pradesh | Historical pre-2014 records include undivided Telangana | Secondary / Cross-Checked |
| `AR` | Arunachal Pradesh | ROC Shillong jurisdiction | Secondary / Cross-Checked |
| `AS` | Assam | ROC Shillong jurisdiction | Secondary / Cross-Checked |
| `BR` | Bihar | Real CIN pattern `U80200BR...`; **do not confuse with RTO code `BH`** | Secondary / Cross-Checked |
| `CH` | Chandigarh | Joint ROC Chandigarh | Secondary / Cross-Checked |
| `CT` | Chhattisgarh | Real CIN `U17299CT2020PTC010517`; **do not confuse with vehicle/general code `CG`** | Secondary / Cross-Checked |
| `DD` | Daman and Diu | Retained on records despite 2020 UT merger with `DN` | Secondary / Cross-Checked |
| `DL` | Delhi (NCT of Delhi) | Example in `metadata.pdf` p. 1 (`U74140DL2020PTC123456`) | **Directly Inspected — Official** |
| `DN` | Dadra and Nagar Haveli | Retained on records despite 2020 UT merger with `DD` | Secondary / Cross-Checked |
| `GA` | Goa | ROC Goa | Secondary / Cross-Checked |
| `GJ` | Gujarat | ROC Ahmedabad | Secondary / Cross-Checked |
| `HP` | Himachal Pradesh | ROC Chandigarh / Shimla jurisdiction | Secondary / Cross-Checked |
| `HR` | Haryana | Historically under ROC Delhi & Haryana; independent ROC Haryana notified under S.O. 4850(E) | Secondary / Cross-Checked |
| `JH` | Jharkhand | ROC Ranchi | Secondary / Cross-Checked |
| `JK` | Jammu and Kashmir | ROC Jammu (also historically covers Ladakh; see Table 4B) | Secondary / Cross-Checked |
| `KA` | Karnataka | ROC Bangalore | Secondary / Cross-Checked |
| `KL` | Kerala | Real CIN `L99999KL1960GOI082753` (Hindustan Organic Chemicals Ltd) | Secondary / Cross-Checked |
| `LD` | Lakshadweep | Mapped under ROC Ernakulam (Kerala) | Secondary / Cross-Checked |
| `MH` | Maharashtra | Real CINs `L27100MH1907PLC000260` (Tata Steel), `L17110MH1973PLC019786` (Reliance) | Secondary / Cross-Checked |
| `ML` | Meghalaya | Real CIN `U27105ML2001PTC006516`; **do not confuse with GST/blog alias `ME`** | Secondary / Cross-Checked |
| `MN` | Manipur | ROC Shillong jurisdiction | Secondary / Cross-Checked |
| `MP` | Madhya Pradesh | ROC Gwalior | Secondary / Cross-Checked |
| `MZ` | Mizoram | ROC Shillong jurisdiction; **do not confuse with GST/blog alias `MI`** | Secondary / Cross-Checked |
| `NL` | Nagaland | ROC Shillong jurisdiction | Secondary / Cross-Checked |
| `OR` | Odisha *(Legacy / Primary)* | ROC Cuttack (see `OD` in Table 4B) | Secondary / Cross-Checked |
| `PB` | Punjab | ROC Chandigarh | Secondary / Cross-Checked |
| `PY` | Puducherry | Real CIN `U15511PY1971SGC000113`, `U85500PY2026PTC009751` | Secondary / Cross-Checked |
| `RJ` | Rajasthan | ROC Jaipur | Secondary / Cross-Checked |
| `SK` | Sikkim | Also covers companies under Registration of Companies (Sikkim) Act, 1961 | Secondary / Cross-Checked |
| `TG` | Telangana | Appears in MCA records; **see transition direction conflict with `TS` in Table 4B** | Secondary / Disputed |
| `TN` | Tamil Nadu | ROC Chennai / ROC Coimbatore | Secondary / Cross-Checked |
| `TR` | Tripura | ROC Shillong jurisdiction | Secondary / Cross-Checked |
| `UP` | Uttar Pradesh | ROC Kanpur (see S.O. 4850(E) split in Table 4B) | Secondary / Cross-Checked |
| `UR` | Uttarakhand *(Verified Legacy/Primary)* | Real CINs in `org-id.guide`: `L24111UR1986PLC015895`, `U01111UR1995PLC017979` (see `UT`/`UK` in Table 4B) | **Directly Inspected — Institutional** |
| `WB` | West Bengal | ROC Kolkata (see S.O. 4850(E) split in Table 4B) | Secondary / Cross-Checked |

### 4.2 Table 4B — Transitional, Alternate, Conflicting & Post-S.O. 4850(E) Codes

These codes appear in secondary sources or newer administrative discussions and **must not** be merged silently into Table 4A as unambiguously verified official MCA codes:

| Code | Claimed State / Jurisdiction | Nature of Disagreement / Issue | Status |
| :--- | :--- | :--- | :--- |
| `TS` | Telangana | **Direct source conflict on transition direction:** Some compliance blogs (`falconebiz.com`, `complykart.com`) state MCA moved `TG` → `TS`; others (`thenewsminute.com`, `thinkbizfilings.com`) report Telangana replaced `TS` → `TG` starting 2024 (after state abbreviation change). Both `TS` and `TG` appear in discussions of Telangana CINs. | **Disputed / Unresolved** |
| `OD` | Odisha | Widely cited by secondary sources as the updated code replacing legacy `OR` for newer incorporations; no official MCA PDF retrieved directly confirming `OD` cutoff date. | **Unresolved (Official confirmation pending)** |
| `UT` | Uttarakhand | Widely cited by secondary sources as replacing `UR` (which *is* verified in `org-id.guide` real examples). No official MCA cutoff notification directly inspected. | **Unresolved (Official confirmation pending)** |
| `UK` | Uttarakhand | Appears occasionally in informal blog lists (confusion with Uttarakhand RTO/general abbreviation `UK`); no verified real CIN found in this research. | **Disputed / Likely Informal** |
| `LA` / `LH` | Ladakh | Created as a separate UT in 2019; companies remain under **ROC Jammu**. Secondary sources disagree between `JK`, `LA`, and `LH` in CIN positions 7–8. No official MCA CIN-code notification directly inspected. | **Disputed / Unresolved** |
| `CG` | Chhattisgarh | Listed by some blogs due to confusion with general/vehicle code `CG`; real MCA examples confirm `CT` (`U17299CT2020PTC010517`). | **Disputed / Likely Error** |
| `ME` | Meghalaya *(or)* Nagpur ROC | **Direct collision:** Some tax/GST tables list `ME` for Meghalaya (real MCA CIN uses `ML`), while post-S.O. 4850(E) blogs claim `ME` for Nagpur (Maharashtra)! | **Disputed / Collision** |
| `MI` | Mizoram | Listed by some GST/TIN tables (`15-MI`); MCA CIN convention is `MZ`. | **Disputed / Likely Error** |
| `BH` | Bihar | Listed by some RTO/TIN tables (`ddvat.gov.in`); MCA CIN convention is `BR`. | **Disputed / Likely Error** |
| `DC` | Delhi-II *(claimed)* | Post-**S.O. 4850(E)** claim (23 Oct 2025; effective date deferred to **16 Feb 2026** via **S.O. 6112(E)** dated 30 Dec 2025). Official Gazette notification establishes split ROC jurisdictions, **not** whether MCA21 V3 emits `DC` in CIN positions 7–8. | **Unresolved** |
| `MR` | Mumbai-II *(claimed)* | Post-S.O. 4850(E) claim (no directly inspected MCA CIN confirmation). | **Unresolved** |
| `WR` | Kolkata-II *(claimed)* | Post-S.O. 4850(E) claim (no directly inspected MCA CIN confirmation). | **Unresolved** |
| `UW` | Uttar Pradesh-II / Noida *(claimed)* | Post-S.O. 4850(E) claim (no directly inspected MCA CIN confirmation). | **Unresolved** |
| `TZ` | Coimbatore / Tamil Nadu *(claimed)* | Secondary blog claim; not verified in directly inspected MCA docs. | **Unresolved** |
| `PN` | Pune / Maharashtra *(claimed)* | Secondary blog claim (historically some references mention ROC Pune internal codes vs. `MH` in CIN). | **Unresolved** |
| `AD` | Andhra Pradesh *(claimed)* | Claimed by a few secondary sites (`complykart.com`) for newer Andhra Pradesh registrations; not verified in directly inspected MCA docs. | **Unresolved** |

> **S.O. 4850(E) Context:** MCA Notification **S.O. 4850(E)** (dated 23 October 2025, Gazette 24 October 2025) issued under Sections 396(1)–(2) of the Companies Act, 2013 reorganized ROC territorial jurisdictions in Delhi (Delhi-I / Delhi-II), Uttar Pradesh (Kanpur / Noida), Maharashtra (Mumbai-I / Mumbai-II / Nagpur), West Bengal (Kolkata-I / Kolkata-II), and Haryana (separate ROC Haryana). Amending Notification **S.O. 6112(E)** (30 December 2025) deferred its effective date from 1 January 2026 to **16 February 2026**. Because the exact CIN 2-letter codes assigned by MCA21 V3 post-split were **not** publicly verifiable via directly inspected official docs, Phase 2 must treat those codes as unresolved until validated against live MCA V3 certificates/master data.

---

## 5. Company Type Mapping

Positions **13–15** of a CIN encode the 3-letter company type / classification code (`metadata.pdf`, p. 1–2). **No single public, exhaustive MCA enum document was directly retrievable.** The tables below distinguish verified codes from secondary-documented codes and informal blog aliases.

### 5.1 Table 5A — Documented 3-Letter Company Type Codes (12 Codes)

| Code | Meaning / Legal Classification | Companies Act, 2013 Basis | Evidence Level |
| :--- | :--- | :--- | :--- |
| `PTC` | **Private Limited Company** (limited by shares) | Section 2(68) | **Directly Inspected — Official** (`metadata.pdf` p. 1 example `U74140DL2020PTC123456` & p. 2 `Private`) |
| `PLC` | **Public Limited Company** (limited by shares) | Section 2(71) | **Directly Inspected — Institutional** (`org-id.guide` examples) & verified real CINs (`L27100MH1907PLC000260`, `L17110MH1973PLC019786`) |
| `OPC` | **One Person Company** | Section 2(62) | **Directly Inspected — Official** (`metadata.pdf` p. 2 lists `Private, Public, OPC` tied to positions 13–15) |
| `GOI` | **Government of India Company** (Central Government enterprise, ≥51% govt-held) | Section 2(45) | Secondary / Cross-Checked (verified real PSU CINs: `L99999KL1960GOI082753`, `L23201MH1959GOI011388`) |
| `SGC` | **State Government Company** (State Government enterprise, ≥51% govt-held) | Section 2(45) | Secondary / Cross-Checked (verified real CINs: `U15511PY1971SGC000113`, `U99999MH1970SGC014574`) |
| `NPL` | **Not-for-Profit License Company** (Section 8 company; formerly Section 25, 1956 Act) | Section 8 | Secondary / Cross-Checked (verified real CINs e.g. `U85300DL2019NPL350067`) |
| `FTC` | **Subsidiary of a Foreign Company** (incorporated in India as a private company subsidiary of a foreign body corporate; *distinct* from foreign branch/liaison offices which get an FCRN) | Section 2(87) / Companies Act | Secondary / Cross-Checked (consistent across CA/compliance sources) |
| `FLC` | **Financial Lease Company** (public limited company) | Companies Act classification | Secondary / Cross-Checked (not in `metadata.pdf`; no live company CIN inspected directly) |
| `ULT` | **Private Company with Unlimited Liability** | Section 2(92) | Secondary / Cross-Checked |
| `ULL` | **Public Company with Unlimited Liability** | Section 2(92) | Secondary / Cross-Checked |
| `GAT` | **Guarantee and Association Company — Private** | Limited by guarantee | Secondary / Cross-Checked |
| `GAP` | **Guarantee and Association Company — Public** | Limited by guarantee | Secondary / Cross-Checked |

### 5.2 Table 5B — Informal / Disputed Aliases Appearing in Secondary Sources

| Term | Commonly Claimed Meaning | Assessment | Status |
| :--- | :--- | :--- | :--- |
| `NPO` | Not-for-Profit Organization / Section 8 | Frequently confused in blogs with official **`NPL`**. Do not treat as a verified canonical code without live MCA master-data evidence. | **Disputed / Likely Informal Alias** |
| `ULC` | Unlimited Liability Company | Frequently used in blogs as an umbrella label instead of **`ULT`** (private) / **`ULL`** (public). | **Disputed / Likely Informal Alias** |

### 5.3 Handling Unknown 3-Letter Codes

Because MCA does not publish a complete public machine-readable enum for positions 13–15, rare legacy or special statutory codes could theoretically exist in MCA21 master data. Any `[A-Z]{3}` code outside Table 5A should **not** silently be assigned a guessed meaning; instead, it should be clearly surfaced as **"Unrecognized / Undocumented Company Type Code"** (either a warning in permissive mode or a rejection in strict mode, per Phase 2 policy).

---

## 6. LLPIN Structure

### 6.1 Statutory & Administrative Basis

- **Governing Law:** Limited Liability Partnership Act, 2008 and Limited Liability Partnership Rules, 2009.
- **Allotment:** Generated centrally by MCA upon approval of incorporation filing (**Form FiLLiP**, Rule 11(1)) and issued on the **Certificate of Incorporation in Form 16** under **Section 12(1)** of the LLP Act, 2008 read with **Rule 11(3)** of the LLP Rules, 2009 (*Secondary / Cross-Checked*).
- **Mandatory Disclosure:** Under **Section 21 of the LLP Act, 2008**, every LLP must ensure its invoices, official correspondence, and publications bear its name, registered office address, registration number (LLPIN), and a statement that it is registered with limited liability. Non-compliance carries a statutory penalty of **₹10,000** (as amended by the LLP (Amendment) Act, 2021, effective 1 April 2022) (*Secondary / Cross-Checked*).
- **First Registered LLP (Sequential Baseline):** `AAA-0001` — *Handoo & Handoo Legal Consultants LLP* (incorporated **2 April 2009**, ROC Delhi, immediately after the LLP Act, 2008 took effect on 1 April 2009) (*Secondary / Cross-Checked*).

### 6.2 Exact Length, Character Set & Canonical Structure

- **Total Canonical Length:** **8 characters** = **3 uppercase ASCII letters + 1 ASCII hyphen + 4 ASCII digits**.
- **Authoritative Official Evidence:** Directly inspected CBDT AY 2026-27 **ITR-5 JSON Schema** (`ITR-5_2026_Main_V1.1.json`, lines 453–459 & 2400–2406) enforces length `8` including the hyphen on both LLPIN fields:
  ```json
  "LLPINissuedByMCA": {
    "pattern": "[A-Z0-9-]{8}",
    "allOf": [{ "$ref": "#/definitions/nonEmptyString" }]
  }
  ```
  and:
  ```json
  "LLPIdentificationNo": {
    "pattern": "[A-Z0-9-]{8}",
    "allOf": [{ "$ref": "#/definitions/nonEmptyString" }]
  }
  ```
  *(Note: CBDT's regex `[A-Z0-9-]{8}` is deliberately permissive on character class per position; the true MCA positional grammar is `^[A-Z]{3}-[0-9]{4}$`.)*

```text
Position:   1 2 3 │ 4 │ 5 6 7 8
Segment:    A A A │ - │ N N N N
Example:    A A C │ - │ 6 2 4 2
Length:       3   │ 1 │    4       (Total = 8 chars incl. hyphen; 7 alphanumeric)
Meaning:   Prefix │Sep│ Sequence
```

| Positions (1-based) | Length | Allowed Chars | Meaning | Evidence Level |
| :--- | :---: | :--- | :--- | :--- |
| **1–3** | 3 | `A–Z` | Global sequential alphabetic prefix (`AAA`, `AAB`, `AAC`, ..., `AAZ`, `ABA`, `ACA`, ...) | Secondary / Cross-Checked via real SEBI/MCA filings (`AAC-6242`, `AAZ-4348`, `ABA-2030`) |
| **4** | 1 | `-` (`U+002D`) | Mandatory ASCII hyphen-minus separator in canonical representation | **Directly Inspected — Official** (CBDT ITR-5 length `{8}` with `-` allowed) |
| **5–8** | 4 | `0–9` | Zero-padded sequential number (`0001`–`9999` per 3-letter prefix block) | Secondary / Cross-Checked |

### 6.3 Hyphen: Part of the Identifier vs. Presentation Separator

- **Canonical Identifier Form:** On MCA Form 16 Certificates of Incorporation, MCA Master Data, MCA V3 e-forms, SEBI filings, and the CBDT ITR-5 JSON Schema (`{8}`), **the hyphen is part of the canonical 8-character representation** (`AAA-NNNN`).
- **Source of Widespread Confusion:** Numerous Indian compliance blogs write *"LLPIN is a 7-character alphanumeric code"* (counting only the 3 letters + 4 digits) while printing 8-character examples (`AAB-1234`), and some even publish broken JSON schemas combining `"pattern": "^[A-Z]{3}-[0-9]{4}$"` with `"maxLength": 7` (which rejects *every* valid LLPIN).
- **Practical User Input:** Spreadsheets, emails, and invoices frequently omit the hyphen (`AAA1234`), insert spaces around it (`AAA - 1234`), or substitute Unicode dashes (`AAA–1234`). See **Section 7** for normalization policy.

### 6.4 Case Sensitivity

- **Canonical Case:** Uppercase ASCII (`A–Z`). Lowercase letters are rejected by CBDT's `[A-Z0-9-]{8}` pattern and are non-canonical in official MCA outputs.
- **User Input Handling:** Treat lowercase as a **normalizable formatting variance** (convert to uppercase and record the normalization event), unless a strict-compliance mode is explicitly requested.

### 6.5 Encoded Information vs. MCA Database Lookup

**Do not decode state, year, industry, or type from an LLPIN.** Certain secondary sites (e.g., `quicko.com`, `taxcaller.com`) falsely claim that LLPIN prefix letters denote state or entity classification. Real registered LLPs refute this directly — e.g., `AAC-5143` (Karnataka), `AAC-6242` (New Delhi), and `AAC-8208` (Gujarat) share prefix `AAC` despite being in three different states (*Secondary / Cross-Checked*).

| Attribute | Encoded in LLPIN? | Source Required |
| :--- | :---: | :--- |
| Approximate global sequential issuance order (starting `AAA-0001`, Apr 2009) | **Weakly / Partially** *(not an exact date; gaps/volume changes possible)* | Prefix + 4-digit counter (informational only) |
| State / Union Territory of registration | **No** | MCA21 Master Data lookup |
| ROC jurisdiction | **No** | MCA21 Master Data lookup |
| Incorporation year or exact date | **No** | MCA21 Master Data lookup |
| Primary business / NIC activity | **No** | MCA21 Master Data lookup |
| Legal status (Active / Strike Off / Defunct / Under Liquidation) | **No** | MCA21 Master Data lookup |
| Total obligation of contribution / capital | **No** | MCA21 Master Data lookup |
| Designated partners / partners | **No** | MCA21 Master Data lookup |
| Domestic vs. converted-from-company/firm origin | **No** | MCA21 Master Data lookup |

---

## 7. LLPIN Normalization Rules

For a browser-based bulk checker handling pasted spreadsheets, emails, and PDFs, normalization should be **deterministic, lossless (preserving the raw input), and transparent (reporting every transformation applied)**.

| Step | Input Pattern | Normalized Output | Recommended Severity |
| :--- | :--- | :--- | :--- |
| 1. Trim outer whitespace | `"  AAB-1234\r\n"` (incl. tabs, NBSP `\u00A0`) | `"AAB-1234"` | Informational / silent trim |
| 2. Case folding | `"aab-1234"` | `"AAB-1234"` | Formatting Notice (`normalized_case`) |
| 3. Unicode dash replacement | En-dash `–` (`\u2013`), em-dash `—` (`\u2014`), minus `−` (`\u2212`), hyphen `‐` (`\u2010`), non-breaking hyphen `‑` (`\u2011`) | ASCII hyphen-minus `-` (`\u002D`) | Formatting Notice (`normalized_dash`) |
| 4. Internal whitespace around separator | `"AAB - 1234"` or `"AAB 1234"` | `"AAB-1234"` | Formatting Notice (`normalized_whitespace` / `inserted_hyphen`) |
| 5. Missing hyphen (7 alphanumeric chars) | `"AAB1234"` (`^[A-Z]{3}[0-9]{4}$`) | `"AAB-1234"` | **Configurable Policy:** Normalize-and-warn (`inserted_hyphen`) *recommended for bulk UX*, OR reject in strict canonical mode |
| 6. Wrong separator position or multiple hyphens | `"AA-B1234"`, `"AAB--1234"` | *Do not auto-fix blindly* | Validation Error (malformed LLPIN) |

**Audit & Deduplication Rule:** Always retain both `rawInput` and `normalizedValue`. Perform duplicate detection on `normalizedValue` so that `"aaa1234"`, `"AAA-1234"`, and `" aaa–1234 "` are correctly flagged as duplicates of the same canonical LLPIN (`AAA-1234`).

---

## 8. Validation Rules

Validation should follow a **three-layer specification** (no implementation code is written in Phase 1). Separating syntactic validity from formatting notices and semantic warnings prevents both false positives and false negatives.

### 8.1 Layer 1 — Input Parsing, Cleaning & Classification

| Scenario | Specification Rule |
| :--- | :--- |
| **Leading & trailing whitespace** | Strip leading/trailing spaces, tabs, CR/LF, and NBSP (`\u00A0`). Record if trimmed. |
| **Empty / blank lines** | Ignore blank lines in bulk input; report count separately if helpful. |
| **Lowercase input** | Normalize `a–z` → `A–Z` for both CIN and LLPIN; flag as `normalized_case` (in strict mode, reject lowercase). |
| **Internal whitespace / separators (CIN)** | Canonical CINs contain **no** spaces or hyphens. Reject in strict mode; in permissive bulk mode, optionally strip spaces/hyphens only if the stripped result is exactly 21 valid CIN chars, and flag loudly as `removed_separators` — never do so silently. |
| **Internal whitespace / separators (LLPIN)** | Follow Section 7 rules. |
| **Duplicate identifiers** | Detect duplicates **after** canonical normalization (trimmed, uppercased, canonical LLPIN hyphen). Preserve every original input line/row index and mark subsequent occurrences (or all occurrences in a duplicate group) with count and row references. |
| **Non-ASCII / control characters** | Reject non-ASCII letters/digits (except mapped Unicode dashes in LLPIN normalization) and zero-width characters (`\u200B`, `\uFEFF` BOM — BOM at file start may be stripped with notice). |
| **Other Indian IDs pasted by mistake** | Provide diagnostic hints without misclassifying them as CIN/LLPIN: e.g., **PAN** (`^[A-Z]{5}[0-9]{4}[A-Z]$`, 10 chars), **GSTIN** (15 chars), **DIN/DPIN** (8 digits), **FCRN** (starts with `F` + digits; see §9.1). |
| **Malformed input** | Wrong length (not 21 for CIN, not 7/8 for LLPIN), wrong character classes per position, punctuation, or random text → **Syntactic Error** with position-specific reason. |

### 8.2 Layer 2 — Structural (Syntactic) Patterns

- **CIN (Canonical, length 21):** `^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$`
- **LLPIN (Canonical, length 8):** `^[A-Z]{3}-[0-9]{4}$`
- **LLPIN (Unhyphenated pre-normalization, length 7):** `^[A-Z]{3}[0-9]{4}$` *(only if missing-hyphen normalization is enabled)*

> **Note:** A pattern like `^[A-Z0-9]{21}$` (as used by CBDT ITR-6) checks only outer length/alphabet and is **insufficient** for decoding or segment-level validation.

### 8.3 Layer 3 — Semantic & Domain Validation (Errors vs. Warnings)

| Segment | Check | Recommended Severity | Rationale |
| :--- | :--- | :--- | :--- |
| CIN Pos. 1 | Must be `L` or `U` | **Hard Error** | Explicitly mandated by `metadata.pdf` |
| CIN Pos. 2–6 | Must be 5 ASCII digits | **Hard Error** | Structural requirement |
| CIN Pos. 2–6 | Value is `00000` | **Warning** (or Error in strict mode) | Not a valid NIC sub-class; likely dummy/placeholder |
| CIN Pos. 2–6 | Value is `99999` | **Warning / Info** *(NOT Hard Error)* | Confirmed on real active listed & PSU companies (e.g., `L99999MH1863PLC000002`, `L99999KL1960GOI082753`) |
| CIN Pos. 2–6 | Not found in NIC-2008 lookup table | **Info / Warning** *(NOT Hard Error)* | Legacy companies retain NIC-1998 / NIC-2004 codes |
| CIN Pos. 7–8 | In Table 4A (37 baseline codes) | **Pass (Verified/Baseline)** | Recognized state/UT code |
| CIN Pos. 7–8 | In Table 4B (transitional / disputed / S.O. 4850(E)) | **Warning (`unverified_or_transitional_state_code`)** | Must not silently reject potentially real newer registrations or misrepresent disputed codes as official |
| CIN Pos. 7–8 | Not in Table 4A or 4B | **Hard Error** *(or Warning in permissive mode)* | Likely typo or unknown/future code |
| CIN Pos. 9–12 | Year `> currentYear` or `< 1850` | **Hard Error** | Future year or predates Joint Stock Companies Act, 1850 |
| CIN Pos. 9–12 | Year `1850–1955` | **Info (`legacy_pre_1956_company`)** | Valid under Companies Act, 2013 Section 2(67) |
| CIN Pos. 9–12 | Year `< 2014` with Company Type `OPC` | **Warning (`implausible_opc_year`)** | OPC framework commenced under Companies Act, 2013 (April 2014) |
| CIN Pos. 13–15 | In Table 5A (12 documented codes) | **Pass** | Decoded legal class |
| CIN Pos. 13–15 | `NPO` or `ULC` | **Warning (`possible_informal_alias`)** | Blog aliases often confused with `NPL` / `ULT` / `ULL` |
| CIN Pos. 13–15 | Any other `[A-Z]{3}` | **Warning (`unknown_company_type`)** *(or Error in strict mode)* | No exhaustive official MCA enum retrieved |
| CIN Pos. 16–21 | Value is `000000` | **Warning (`suspicious_serial_zero`)** | Likely placeholder/dummy |
| CIN Pos. 1 + 13–15 | `L` combined with `OPC` or `PTC` | **Warning (`unusual_listing_class_combination`)** | Equity listing normally applies to `PLC`/`GOI`/`SGC`; debt-listing nuances exist under Sec. 2(52) |
| LLPIN Pos. 5–8 | Value is `0000` | **Warning (`suspicious_serial_zero`)** | MCA sequencing began at `AAA-0001` |

### 8.4 Representative Ambiguous Cases

| Input | Classification / Ambiguity | Recommended Handling |
| :--- | :--- | :--- |
| `L99999MH1863PLC000002` | Real active listed company (Bombay Burmah) with `99999` NIC and 1863 year | **Valid (Syntactic)** + info notes (legacy pre-1956, placeholder NIC `99999`) |
| `U72200KA2013OPC097389` | Syntactically valid CIN; `OPC` with year `2013` (pre-April 2014 commencement) | **Valid with Warning** (`implausible_opc_year` — verify on MCA) |
| `AAA1234` | Unhyphenated 7-char LLPIN vs. missing-hyphen malformed input | Normalize to `AAA-1234` with notice (bulk UX) **or** reject (strict mode) |
| `F01234` | Foreign Company Registration Number (FCRN), not CIN or LLPIN | Report **"Detected possible FCRN (Foreign Company) — out of CIN/LLPIN scope"** |
| `U74999ME2024PTC123456` | `ME` claimed as Meghalaya (disputed) vs. Nagpur ROC (unverified S.O. 4850(E)) | **Valid with Warning** (`disputed_state_code_collision`) |
| `U74999TS2024PTC123456` / `TG` | Telangana dual-code ambiguity | **Valid with Warning** noting `TS`/`TG` transition ambiguity |
| `U74999DL2020NPO123456` | `NPO` is informal alias for `NPL` | **Valid with Warning** (`possible_informal_alias` — verify whether `NPL` was intended) |

---

## 9. Known Exceptions and Limitations

1. **Foreign Company Registration Number (FCRN):** Foreign companies establishing a place of business in India (via Form FC-1) are issued an FCRN rather than a 21-character CIN. Secondary sources consistently show prefix `F` followed by zero-padded digits (e.g., `F01234`), though **sources disagree on total length** (6 characters `F` + 5 digits vs. 7 characters `F0` + 5 digits). Marked **Unresolved**; out of core CIN/LLPIN scope.
2. **Foreign LLP Identification Number (FLLPIN):** Foreign LLPs registering under Section 59 of the LLP Act, 2008 (Form 27 / Certificate in Form 30) receive an FLLPIN. Secondary sources **contradict each other** on whether FLLPIN uses an `F`-prefixed sequence or the `AAA-NNNN` format; no official public MCA specification document was directly retrieved. Marked **Unresolved**.
3. **Pre-1956 & Pre-Independence Legacy Companies:** Companies formed under previous company laws (Section 2(67), Companies Act, 2013) hold genuine 19th- and early-20th-century incorporation years and zero-padded serials (e.g., `000002`), and often carry legacy NIC codes including `99999`.
4. **Multi-Version NIC Drift (NIC-1998 / NIC-2004 / NIC-2008 / NIC-2025):** Static 5-digit CINs cannot encode MoSPI's new **6-digit NIC-2025** standard (released 18 November 2025). Any change in how MCA embeds NIC-2025 in future CINs is **Unresolved** as of December 2026.
5. **Stale / Superseded CINs:** Companies that converted (`PTC` ↔ `PLC`, `OPC` ↔ `PTC`), shifted states (`INC-22`), or changed listing status receive a new CIN, yet old PDFs, websites, and invoices frequently keep quoting the previous CIN.
6. **Absence of a Check Digit:** Unlike GSTIN (mod-36 check character) or Aadhaar (Verhoeff), **neither CIN nor LLPIN includes a checksum digit**. Single-character typos or digit transpositions in the NIC code, year, or serial number pass syntactic validation silently.
7. **Administrative State/UT/ROC Reorganizations:** State bifurcations (Andhra Pradesh / Telangana 2014; J&K / Ladakh 2019), UT mergers (Daman & Diu + Dadra & Nagar Haveli 2020), state renamings (Orissa → Odisha; Uttaranchal → Uttarakhand; Telangana `TS`/`TG`), and MCA's **S.O. 4850(E) / S.O. 6112(E)** ROC splits (effective 16 February 2026) mean a static state-code table inevitably lags live registry changes unless maintained against official MCA releases.
8. **Legacy Bulk Dataset Anomalies:** Public bulk extracts (e.g., `data.gov.in` snapshots) have been reported by secondary data-quality sources to contain occasional legacy entry issues such as placeholder values (`00000`, `99999`, `1800`) or Excel-truncated leading zeros (*Secondary / Cross-Checked*).

---

## 10. Syntactic Validation versus MCA Registry Verification

A browser-only format checker provides **structural verification only**. It must never imply that a syntactically valid string represents a real or active legal entity.

| Capability | Syntactic / Format Validation (Client-Side) | MCA Registry Verification (Live Lookup) |
| :--- | :---: | :---: |
| Exact length & character set | **Yes** | Yes |
| Segment grammar (`L/U`, digits, letters, hyphen) | **Yes** | Yes |
| Plausible incorporation year & known code table lookup | **Yes** | Yes |
| Decoding fields *encoded in the string* (CIN only) | **Yes** (reflects issuance/last-updated CIN) | Yes (authoritative current values) |
| Proving the CIN/LLPIN was actually allotted by MCA | **No** | **Yes** |
| Catching single-digit typos / fabricated serial numbers | **No** (no check digit) | **Yes** |
| Confirming company/LLP legal name | **No** | **Yes** |
| Checking entity status (`Active`, `Strike Off`, `Amalgamated`, `Under Liquidation`, etc.) | **No** | **Yes** |
| Detecting superseded / former CINs | **No** | **Yes** |
| Retrieving LLP state, ROC, incorporation date, partners, contribution | **No** | **Yes** |
| Retrieving current registered address, capital, directors, charges | **No** | **Yes** |

**Access Constraint for Live MCA Lookup:** The official MCA Master Data / Find CIN service (`https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html`) is protected by CAPTCHA (confirmed in `org-id.guide`) and blocks automated CLI/HTTP requests (HTTP `403`). Periodic bulk snapshots are published on `https://data.gov.in/search` (filtered by Ministry of Corporate Affairs → Company Master Data).

**Recommended UI Labeling (for Phase 2):**
- Passing identifier: **"Syntactically Valid — Format Verified (Not MCA Registry-Verified)"**
- Passing with Tier-2 warnings (e.g., transitional state code, `99999` NIC, undocumented company type, normalized missing hyphen): **"Syntactically Valid with Warnings (Not MCA Registry-Verified)"**
- Never label an offline-checked identifier merely `"Valid Company"` or `"Verified"`.

---

## 11. Source Comparison and Unresolved Questions

| Topic | Source A | Source B | More Authoritative / Resolution | Status |
| :--- | :--- | :--- | :--- | :--- |
| **LLPIN length & hyphen** | Secondary blogs (`kanakkupillai.com`, `fundraksha.com`, `indiafilings.com`) call LLPIN "7 characters" while giving 8-char examples `AAB-1234` (some JSON snippets wrongly set `maxLength: 7`). | Directly inspected CBDT AY 2026-27 `ITR-5_2026_Main_V1.1.json` enforces `"pattern": "[A-Z0-9-]{8}"` on both `LLPINissuedByMCA` and `LLPIdentificationNo`. | **CBDT JSON Schema** (official machine-enforced government schema). Canonical LLPIN is **8 characters** (7 alphanumeric + 1 hyphen). | **Resolved** |
| **Does LLPIN encode state/type?** | `quicko.com`, `taxcaller.com` claim LLPIN prefix letters indicate state/type classification. | Real MCA/SEBI filings show `AAC-5143` (KA), `AAC-6242` (DL), `AAC-8208` (GJ); `AAA-0001` (2 Apr 2009) began global sequential numbering; `refogo.com`, `fundraksha.com`, `ujjivansfb.bank.in` state LLPIN is opaque/sequential. | **Real registry data & statutory context.** LLPIN is a sequential opaque counter; it does **not** encode state, type, or exact year. | **Resolved** |
| **CIN immutability** | `mcacdm.nic.in/docs/metadata.pdf` (p. 1, Row 1) calls CIN a *"21-character permanent code."* | Same `metadata.pdf` (p. 1, Row 5) notes `State Code` is *"Updated via INC-22"*; statutory filing practice confirms CIN changes on inter-state transfer, listing/delisting, and class conversion (but not name change). | Statutory filing mechanics override loose wording in `metadata.pdf`. Display decoded CIN attributes as *subject to MCA update*. | **Resolved (with UX caveat)** |
| **Telangana code: `TG` vs. `TS`** | `falconebiz.com`, `complykart.com`, `legaljini.com` state `TG` → `TS` (current = `TS`). | `thenewsminute.com`, `thinkbizfilings.com` report Telangana officially switched `TS` → `TG` (2024 onwards = `TG`). | Neither transition direction was directly verifiable in an official MCA notification. | **Unresolved** |
| **Odisha (`OR` vs. `OD`) & Uttarakhand (`UR` vs. `UT` vs. `UK`)** | `org-id.guide` shows real CINs with `UR`; older datasets use `OR`. | Secondary compliance sites (`falconebiz.com`, `legaljini.com`, `salarybox.in`) cite `OD` and `UT` as current; occasional blogs list `UK`. | No official MCA cutoff notification directly inspected. Treat `OR`/`UR` as verified baseline and `OD`/`UT`/`UK` as transitional/unverified. | **Unresolved** |
| **Ladakh code: `JK` vs. `LA` vs. `LH`** | ROC Jammu serves J&K and Ladakh (`JK`). | Secondary sites split between `LA` and `LH` for Ladakh companies; no official MCA notification retrieved confirming CIN positions 7–8. | Official MCA V3 confirmation needed. | **Unresolved** |
| **Informal state-code confusions (`CG`, `ME`, `MI`, `BH`)** | Some GST/TIN/RTO tables & blogs list `CG`, `ME`, `MI`, `BH`. | Real MCA CINs confirm `CT` (`U17299CT2020PTC010517`), `ML` (`U27105ML2001PTC006516`), `BR` (`U80200BR...`), and MCA convention `MZ`. | **Real MCA CINs** override GST/RTO table conflation. | **Resolved (flag aliases as disputed)** |
| **Post-S.O. 4850(E) split-ROC codes (`DC`, `MR`, `ME`, `WR`, `UW`, `TZ`, `PN`, `AD`)** | Official notifications **S.O. 4850(E)** (23 Oct 2025) and **S.O. 6112(E)** (30 Dec 2025, effective 16 Feb 2026) split ROC jurisdictions. | Secondary sites (`falconebiz.com`, `legaljini.com`, `companysregistration.com`) claim 2-letter sub-ROC codes appear in CIN positions 7–8 (with `ME` colliding with Meghalaya!). | Gazette notification confirms ROC splits, **not** CIN 2-letter codes. | **Unresolved** |
| **Exhaustive 3-letter company type enum (`NPL`/`NPO`, `ULT`/`ULL`/`ULC`, `FLC`, `GAP`, `GAT`)** | `metadata.pdf` confirms only `Private, Public, OPC` and example `PTC`; real CINs verify `PLC`, `GOI`, `SGC`, `NPL`. | Secondary compliance sites list `FTC`, `FLC`, `ULT`, `ULL`, `GAP`, `GAT`, and sometimes `NPO`/`ULC`. | No complete official MCA enum PDF retrieved; `NPO` & `ULC` appear to be blog aliases for `NPL` & `ULT`/`ULL`. | **Partially Unresolved** |
| **FCRN & FLLPIN exact formats** | Secondary sites vary between 6-char (`F` + 5 digits) and 7-char (`F0` + 5 digits) for FCRN; for FLLPIN, sources disagree between `F`-prefixed and `AAA-NNNN`. | No official MCA PDF specifying FCRN/FLLPIN regex was directly retrievable. | Do not promise FCRN/FLLPIN decoding until verified against official certificates/MCA docs. | **Unresolved** |
| **NIC-2025 (6 digits) impact on 21-char CIN** | MoSPI released 6-digit NIC-2025 on 18 Nov 2025. | No MCA notification exists (as of Dec 2026) altering the 21-character CIN structure or explaining NIC-2025 truncation/mapping. | Keep CIN strictly 21 characters / 5-digit NIC segment until MCA announces any change. | **Unresolved (future watch item)** |

---

## 12. Complete References with URLs

### 12.1 Official Government Sources — Directly Inspected

1. **Ministry of Corporate Affairs — Corporate Data Management (CDM) Portal, Metadata Specification (3-page scanned/image PDF)**  
   URL: https://mcacdm.nic.in/docs/metadata.pdf  
   *Inspection note:* Downloaded and visually inspected all 3 pages. Note that `https://www.mcacdm.nic.in/docs/metadata.pdf` failed TLS certificate hostname verification (`SEC_E_WRONG_PRINCIPAL`); the valid TLS hostname is `mcacdm.nic.in`.

2. **Ministry of Corporate Affairs — CDM Portal, "Some Important Terms and Definitions" (9-page PDF)**  
   URL: https://mcacdm.nic.in/docs/Definitions_Article.pdf  
   *Inspection note:* Extracted and inspected text of all 9 pages (statutory definitions from Companies Act, 2013 including Sections 2(20), 2(42), 2(45), 2(52), 2(62), 2(67), 2(68), 2(71), 2(87), 2(92)).

3. **Ministry of Corporate Affairs — CDM Portal Homepage & FAQ**  
   URLs: https://mcacdm.nic.in/ and https://mcacdm.nic.in/faq  
   *Inspection note:* Downloaded HTML and checked linked documents/metadata definitions.

4. **Ministry of Statistics and Programme Implementation (MoSPI), Central Statistical Organisation — National Industrial Classification (All Economic Activities) 2008 (`nic_2008_17apr09.pdf`, 193 pages)**  
   URL: https://www.mospi.gov.in/sites/default/files/main_menu/national_industrial_classification/nic_2008_17apr09.pdf  
   *Inspection note:* Downloaded and inspected Preface, Contents, Introduction, NIC-1998/2004/2008 structural summary (21 sections, 88 divisions, 238 groups, 403 classes, 1,304 5-digit sub-classes), and Broad Structure.

5. **Central Board of Direct Taxes (CBDT), Income Tax Department — e-Filing Downloads Portal**  
   URL: https://www.incometax.gov.in/iec/foportal/downloads  
   *Inspection note:* Downloaded HTML to locate official AY 2026-27 ITR-5 and ITR-6 schemas and validation rules.

6. **CBDT — ITR-5 AY 2026-27 JSON Schema (V1.1, August 2026)**  
   URL: https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-08/ITR-5_2026_Main_V1.1.json  
   *Inspection note:* Downloaded and inspected `LLPINissuedByMCA` (line 453) and `LLPIdentificationNo` (line 2400) — both enforcing `"pattern": "[A-Z0-9-]{8}"`.

7. **CBDT — ITR-6 AY 2026-27 JSON Schema (V1.0, August 2026)**  
   URL: https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-08/ITR-6_2026_Main_V1.0.json  
   *Inspection note:* Downloaded and inspected `CINissuedByMCA` (line 394) — enforcing `"pattern": "[A-Z0-9]{21}"`.

8. **CBDT — ITR-5 Validation Rules for AY 2026-27 (V1.0, 7 July 2026, 77 pages)**  
   URL: https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-07/CBDT_e-Filing_ITR-5_Validation%20Rules_V1.0_AY%2026-27.pdf  
   *Inspection note:* Downloaded and inspected pages 1–15 (scope, Category A/B/D defect definitions, Part A General rules).

9. **CBDT — ITR-6 Validation Rules for AY 2026-27 (V1.0, 4 August 2026, 75 pages)**  
   URL: https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-08/CBDT__e-Filing_ITR-6_Validation%20Rules_Version%201.0_AY%202026-27.pdf  
   *Inspection note:* Downloaded and inspected pages 1–15 (scope, Category A/B/D defect definitions, Part A General rules).

### 12.2 Official Government Portals & Statutory Instruments — Referenced / Access Restricted

10. **Ministry of Corporate Affairs (MCA) Official Portal**  
    URL: https://www.mca.gov.in/  
    *Access limitation:* Returned HTTP `403` to automated CLI HTTP requests.

11. **MCA Find CIN / LLPIN Service**  
    URL: https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html  
    *Access limitation:* Returned HTTP `403` to automated CLI HTTP requests; URL and CAPTCHA requirement confirmed via `org-id.guide`.

12. **MCA V3 Login Portal (Company & LLP e-Filing)**  
    URL: https://www.mca.gov.in/content/mca/global/en/foportal/fologin.html  
    *Referenced via search.*

13. **Open Government Data (OGD) Platform India — MCA Company Master Data Search**  
    URL: https://data.gov.in/search  
    *Referenced via `org-id.guide` and search.*

14. **Statutory Acts, Rules & Gazette Notifications** *(referenced via search summaries; full PDFs not directly downloaded)*:
    - Companies Act, 2013 — Sections 2, 7, 12(3)(c), 396 (`indiacode.nic.in`)
    - Companies (Incorporation) Rules, 2014 — Rule 18 / Form INC-11
    - Limited Liability Partnership Act, 2008 — Sections 12, 21 (as amended by LLP (Amendment) Act, 2021), 59 (`indiacode.nic.in`)
    - Limited Liability Partnership Rules, 2009 — Rule 11(3) / Form 16, Rule 34 / Form 27 & Form 30
    - MCA Notification **S.O. 4850(E)** (23 October 2025; Gazette 24 October 2025) — ROC territorial reorganization (`egazette.gov.in`)
    - MCA Amending Notification **S.O. 6112(E)** (30 December 2025) — deferring S.O. 4850(E) effective date to **16 February 2026**
    - Press Information Bureau (PIB) / MoSPI release on **NIC-2025** (18 November 2025) (`pib.gov.in`, `mospi.gov.in`)

### 12.3 Reliable Open-Data / Institutional Standards — Directly Inspected

15. **org-id.guide — `IN-MCA` (Government of India, Ministry of Corporate Affairs)**  
    URL: https://org-id.guide/list/IN-MCA  
    *Inspection note:* Downloaded and read full HTML; confirmed `IN-MCA` scheme covers both CIN and LLPIN, real examples `L24111UR1986PLC015895` and `U01111UR1995PLC017979` (`UR`, `PLC`), MCA CAPTCHA search requirement, and `data.gov.in` CSV column `CORPORATE_IDENTIFICATION_NUMBER`.

### 12.4 Secondary Compliance, Legal & Corporate-Registry Sources (Cross-Checked for Discrepancies)

Used *only* where official government documentation lacks exhaustive enumerations or to surface real-world identifier examples and blog disagreements (search-result URLs were resolved through web-search redirects; root domains listed below):

- **ICSI / XBRL / Exchange & Regulator Filings:** `icsi.edu` (Companies Act Sec. 12(3) text), `xbrl.org` (MCA XBRL CIN context), `bseindia.com`, `nseindia.com`, `sebi.gov.in` (real LLPIN/CIN appearances in filings)
- **Legal / Tax / Insolvency Portals:** `ibclaw.in` (LLP Act Sec. 21 text; S.O. 4850(E)), `taxguru.in`, `ca2013.com`, `sbrcllp.com` (S.O. 4850(E) & S.O. 6112(E) dates), `ddvat.gov.in` (TIN/GST state codes for comparison)
- **Corporate Data & Compliance References (Cross-Checked; Contains Noted Conflicts):** `zaubacorp.com`, `tofler.in`, `instafinancials.com`, `falconebiz.com`, `cspratik.com`, `complykart.com`, `incorpx.io`, `indiafilings.com`, `legaljini.com`, `kanakkupillai.com`, `fundraksha.com`, `refogo.com`, `quicko.com` *(flagged for incorrect LLPIN claim)*, `taxcaller.com` *(flagged for incorrect LLPIN claim)*, `thenewsminute.com` *(Telangana `TS`→`TG` reporting)*, `thinkbizfilings.com`, `salarybox.in`, `companysregistration.com`, `myhq.in`

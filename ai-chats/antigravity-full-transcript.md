# Antigravity Conversation Transcript — FileSure CIN & LLPIN Checker

- **Source:** Local Antigravity session log (`transcript_full.jsonl`, conversation `be64be86-fd74-4dc1-8025-629653d92751`)
- **Extraction Policy:** Complete, unedited verbatim user prompts and visible assistant responses exported programmatically in chronological order. Internal tool-call JSON payloads, system notifications, and private reasoning blocks are omitted.
- **Note:** One accidental paste of raw JSONL log text during export preparation was omitted to avoid recursive log embedding.

---

## Prompt 1 — User (2026-12-30T19:46:30Z)

# PHASE 1 — CIN & LLPIN FORMAT RESEARCH

You are working on the FileSure CIN & LLPIN Checker internship assignment.

Act as a senior software architect and Indian corporate-registry data researcher.

## Project context

We are building a browser-based application that accepts multiple Indian Company Identification Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs), validates their formats and decodes the information encoded in them.

The project must prioritize technical correctness. Incorrect validation rules or fabricated mappings are unacceptable.

## Your task

Complete Phase 1: Research and document the official CIN and LLPIN specifications.

### 1. Research sources

Prioritize:
- Ministry of Corporate Affairs (MCA).
- Official Indian government documentation.
- MCA metadata documentation: https://www.mcacdm.nic.in/docs/metadata.pdf
- Reliable institutional sources only where official documentation is insufficient.

Use current sources and provide direct URLs.

### 2. CIN research

Investigate:
- Exact identifier length and structure.
- Meaning of every character position.
- Listing status codes.
- Five-digit industry/NIC codes.
- State codes and their complete mapping.
- Incorporation year.
- Company type codes and complete documented mappings.
- Six-digit ROC registration number.
- Allowed characters and formatting rules.
- Any exceptions or historical variations.

Do not assume that a code is valid simply because it matches a regular expression.

### 3. LLPIN research

Investigate:
- Exact LLPIN length and structure.
- Meaning of each character and position.
- Whether hyphens are part of the identifier or presentation separators.
- Allowed letters and digits.
- Case sensitivity.
- Normalization rules.
- Whether state, incorporation year or other metadata can be decoded.

Explicitly distinguish information encoded in an LLPIN from information that requires an MCA database lookup.

### 4. Validation considerations

Identify:
- Syntactically valid versus registry-verified identifiers.
- Unknown or unsupported codes.
- Lowercase input.
- Leading and trailing whitespace.
- Internal whitespace and separators.
- Duplicate identifiers.
- Malformed input.
- Historical formats or exceptions.
- Ambiguous cases.

### 5. Source comparison

Compare sources whenever possible.

If sources disagree:
- Identify the disagreement.
- Explain which source is more authoritative.
- Do not silently select a convenient interpretation.
- Mark unresolved rules clearly.

Do not invent missing mappings or undocumented exceptions.

### 6. Deliverables

Create:

`docs/cin-format-research.md`

Organize it into:

1. Executive summary.
2. CIN structure.
3. CIN position-by-position explanation.
4. State code mapping.
5. Company type mapping.
6. LLPIN structure.
7. LLPIN normalization rules.
8. Validation rules.
9. Known exceptions and limitations.
10. Syntactic validation versus MCA registry verification.
11. Source comparison and unresolved questions.
12. Complete references with URLs.

### 7. Strict execution constraints

- Do not generate the React application.
- Do not install dependencies.
- Do not create validation functions.
- Do not modify project configuration.
- Do not create sample application components.
- Do not proceed to Phase 2.
- Do not invent research findings.
- Do not claim a source confirms something unless you have actually inspected it.

You may create the `docs` directory and the research Markdown file.

### 8. Final report

After completing the research, report:

1. What you investigated.
2. What rules you could verify.
3. What remains uncertain.
4. Which sources you used.
5. What implementation decisions depend on the unresolved points.
6. The exact file you created.
7. Any limitations in your research process.

Wait for my review before proceeding.

**Success criterion:** We should have a defensible, source-backed technical specification before writing a single line of application code.

---

### Assistant Response (Step 180, 2026-12-30T19:57:22Z)

Phase 1 research is complete. Only `docs/cin-format-research.md` was created in the workspace (no application code, dependencies, validation functions, or configuration changes were made).

### 1. What Was Investigated
- **CIN specification:** Exact length, character set, all 6 segment positions (listing status, 5-digit NIC code across NIC-1998/2004/2008/2025, 2-letter state/UT code, incorporation year, 3-letter company type code, 6-digit ROC serial number), lifecycle mutability, legacy pre-1956 laws, and `99999`/`00000` edge cases.
- **LLPIN specification:** Statutory basis (LLP Act, 2008 / LLP Rules, 2009 / Form 16), exact length and hyphen status, sequential prefixing from `AAA-0001`, case sensitivity, normalization rules, and whether any metadata is encoded.
- **Validation & registry boundaries:** Normalization, duplicate detection, malformed/ambiguous inputs, FCRN/FLLPIN exceptions, absence of check digits, and syntactic validation vs. live MCA21 registry verification.
- **Cross-source conflicts:** Direct comparison of official PDFs/schemas against secondary compliance sources, including MCA ROC reorganization notifications **S.O. 4850(E)** / **S.O. 6112(E)**.

### 2. Rules Verified Directly from Primary / Official Sources
- **CIN structure & length:** Exactly **21 uppercase alphanumeric characters**, no separators — `[1: L/U][2–6: NIC][7–8: State][9–12: Year][13–15: Company Type][16–21: Reg. No.]` (directly inspected `mcacdm.nic.in/docs/metadata.pdf`, p. 1–2; CBDT AY 2026-27 `ITR-6_2026_Main_V1.0.json` enforces `"pattern": "[A-Z0-9]{21}"`).
- **CIN statutory definitions & legacy coverage:** Listed company (Sec. 2(52)), One Person Company (Sec. 2(62)), Private/Public/Unlimited/Government definitions, and "previous company law" (Sec. 2(67), covering pre-1866 Acts onward — so `1956` must not be hardcoded as a minimum year) (directly inspected `mcacdm.nic.in/docs/Definitions_Article.pdf`).
- **NIC hierarchy & version drift:** NIC-2008 has 21 sections (`A–U`), 88 divisions, 238 groups, 403 classes, and **1,304 5-digit sub-classes** (ISIC Rev. 4), replacing NIC-2004/1998 (17 sections `A–Q`) (directly inspected MoSPI `nic_2008_17apr09.pdf`). Legacy `99999` NIC codes occur on real active listed/PSU companies.
- **LLPIN canonical format & length:** **8 total characters** (`AAA-NNNN`: 7 alphanumeric + 1 hyphen) — directly inspected CBDT AY 2026-27 `ITR-5_2026_Main_V1.1.json` enforces `"pattern": "[A-Z0-9-]{8}"` on both `LLPINissuedByMCA` and `LLPIdentificationNo`. Secondary blogs writing "7 characters" with `maxLength: 7` are inaccurate.
- **LLPIN opacity:** Verified via real multi-state filings and sequential numbering from `AAA-0001` (2 Apr 2009) that LLPIN does **not** encode state, type, industry, or exact year.
- **Partially verified mappings:** `DL` (`metadata.pdf`), `UR` (`org-id.guide` real examples), `PTC`/`OPC` (`metadata.pdf`), and `PLC` (`org-id.guide`).

### 3. What Remains Uncertain / Unresolved
- **Transitional & disputed state codes:** Direction of Telangana's `TG` vs. `TS` transition (sources conflict); official MCA cutoff confirmation for `OD` (vs. `OR`) and `UT`/`UK` (vs. `UR`); Ladakh's `LA`/`LH` vs. `JK`.
- **Post-S.O. 4850(E) split-ROC codes:** Notifications S.O. 4850(E) (23 Oct 2025) and S.O. 6112(E) (30 Dec 2025, effective 16 Feb 2026) confirm split ROC offices, but whether MCA21 V3 emits `DC`, `MR`, `ME` *(collides with informal Meghalaya code)*, `WR`, `UW`, `TZ`, `PN`, or `AD` in CIN positions 7–8 is **unverified**.
- **Exhaustive 3-letter company type enum:** No public official MCA enum PDF was retrievable. `FTC`, `FLC`, `ULT`, `ULL`, `GAP`, `GAT` are secondary-documented; `NPO` and `ULC` appear to be informal blog aliases for `NPL` and `ULT`/`ULL`.
- **FCRN & FLLPIN exact formats:** Secondary sources disagree on FCRN length (6 vs. 7 chars) and FLLPIN pattern (`F`-prefix vs. `AAA-NNNN`).
- **NIC-2025 (6 digits) impact on 5-digit CIN slots:** No MCA announcement exists as of Dec 2026 changing the 21-character CIN format.

### 4. Sources Used
- **Directly inspected official:** `https://mcacdm.nic.in/docs/metadata.pdf`, `https://mcacdm.nic.in/docs/Definitions_Article.pdf`, `https://mcacdm.nic.in/` & `/faq`, MoSPI `nic_2008_17apr09.pdf`, CBDT `ITR-5_2026_Main_V1.1.json`, `ITR-6_2026_Main_V1.0.json`, and AY 2026-27 ITR-5 / ITR-6 Validation Rules PDFs.
- **Directly inspected institutional:** `https://org-id.guide/list/IN-MCA`.
- **Secondary / search-referenced (labeled accordingly):** Statutory references (`indiacode.nic.in`, `egazette.gov.in`, `pib.gov.in`, `data.gov.in`), `icsi.edu`, `xbrl.org`, `bseindia.com`, `nseindia.com`, `sebi.gov.in`, `ibclaw.in`, `sbrcllp.com`, `taxguru.in`, `zaubacorp.com`, `falconebiz.com`, `cspratik.com`, `indiafilings.com`, `incorpx.io`, `complykart.com`, etc. Full list with URLs and access notes is in Section 12 of the deliverable.

### 5. Implementation Decisions Dependent on Unresolved Points (for Phase 2)
1. **State code validation mode:** Accept transitional/disputed codes (`TS`, `OD`, `UT`, `LA`, `LH`, `DC`, `MR`, `ME`, `WR`, `UW`, `TZ`, `PN`, `AD`) with a **Warning**, or reject them in a strict mode.
2. **Company type validation mode:** Warn vs. hard-reject unknown 3-letter codes and informal aliases (`NPO`, `ULC`).
3. **NIC validation depth:** Format-only (`\d{5}` + warn on `00000` / info on `99999`) vs. shipping a NIC-2008 lookup table for advisory decoding (without hard-rejecting legacy NIC-2004 codes).
4. **LLPIN hyphen normalization:** Auto-normalize unhyphenated `AAANNNN` → `AAA-NNNN` with a formatting notice (recommended for bulk UX) vs. strict canonical rejection.
5. **Out-of-scope IDs:** Whether to add diagnostic detection hints for `FCRN`, `FLLPIN`, `PAN`, `GSTIN`, and `DIN`.

### 6. Exact File Created
- [docs/cin-format-research.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/cin-format-research.md) (586 lines, 12 required sections verified present; confirmed only file in workspace outside `.git`).

### 7. Research Process Limitations
- `https://www.mca.gov.in/` and `findCinFinalSingleCom.html` returned HTTP `403` to automated CLI requests (and the live portal uses CAPTCHA).
- `https://www.mcacdm.nic.in/docs/metadata.pdf` failed TLS hostname verification (`SEC_E_WRONG_PRINCIPAL`); fetched via valid certificate hostname `https://mcacdm.nic.in/docs/metadata.pdf` instead.
- `metadata.pdf` is a 3-page image-based PDF containing high-level field definitions rather than exhaustive state-code, company-type, or LLPIN tables.
- Neither MCA nor `data.gov.in` exposes a single static, machine-readable official enum for CIN state codes (post-S.O. 4850(E)) or 3-letter company type codes.

Ready for your review before proceeding to Phase 2.

---

## Prompt 2 — User (2026-12-30T20:16:50Z)

PHASE 1 — INDEPENDENT RESEARCH AUDIT AND TECHNICAL DECISION REVIEW

We have completed the initial CIN and LLPIN research document:

`docs/cin-format-research.md`

Do not begin application implementation yet.

Your task is to critically audit your own research and identify any incorrect, unsupported, contradictory or overly confident conclusions.

1. Re-examine important claims

Independently verify:

- CIN length and segment positions.
- CIN listing-status interpretation.
- NIC code structure and legacy classifications.
- Complete state and Union Territory mappings.
- Company type mappings.
- Historical incorporation years.
- ROC jurisdiction changes and their effect, if any, on CIN encoding.
- LLPIN canonical format and normalization.
- Whether LLPIN letters encode any geographic or temporal metadata.
- The distinction between syntactic validation and actual MCA registration verification.

2. Evidence requirements

For each important claim:

- Provide the source URL.
- Identify the exact document or section supporting it.
- State whether it is official, institutional or secondary evidence.
- Distinguish direct verification from inference.
- Identify contradictions between sources.
- Never invent an official mapping.
- Do not treat a JSON field pattern as proof of every business rule.

Pay particular attention to the unresolved issues already identified in the research document.

3. Review proposed validation rules

Evaluate whether each proposed rule should be:

A. Hard error — identifier cannot satisfy the documented format.

B. Warning — structurally plausible, but some metadata is unknown, disputed or unusual.

C. Informational notice — valid format with historical or explanatory context.

D. Unsupported — insufficient evidence to implement the rule.

Specifically review:
- Unknown NIC codes.
- NIC 99999.
- NIC 00000.
- Unknown company type codes.
- Transitional state codes.
- Historical state codes.
- Future incorporation years.
- Pre-1956 incorporation years.
- OPC incorporation-year anomalies.
- Zero registration numbers.
- Missing LLPIN hyphens.
- Duplicate identifiers.
- Non-ASCII characters.

Do not convert every unusual combination into a hard error.

4. Product decisions

Prepare a decision table containing:

| Question | Available choices | Recommended decision | Reason | Evidence |

Identify decisions that can safely be made now and decisions that require further evidence.

Do not make assumptions merely to complete the table.

5. Deliverables

Create a separate document:

`docs/phase-1-research-audit.md`

Include:

1. Executive audit summary.
2. Confirmed findings.
3. Corrections to the original research.
4. Unsupported claims.
5. Unresolved questions.
6. Recommended validation severity for each rule.
7. Final recommended product decisions.
8. Source references.

Preserve the original `docs/cin-format-research.md`. Do not silently overwrite it.

6. Execution restrictions

- Do not create React components.
- Do not initialize Vite.
- Do not install packages.
- Do not write application validation code.
- Do not modify the original research document.
- Do not proceed to Phase 2.
- Do not fabricate research or test results.

7. Final report

Explain:

- What you corrected.
- What you confirmed.
- What you could not verify.
- Which decisions are safe for implementation.
- What still needs human review.

Wait for my approval before starting Phase 2.

The goal is a technically defensible specification, not a document that merely looks comprehensive.

---

### Assistant Response (Step 223, 2026-12-30T20:21:10Z)

The independent Phase 1 research audit is complete. [docs/phase-1-research-audit.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/phase-1-research-audit.md) has been created (217 lines, 8 required sections verified), and [docs/cin-format-research.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/cin-format-research.md) was preserved untouched (`LastWriteTime: 31-12-2026 01:29:03`). No application code, Vite setup, or dependencies were created.

### 1. What Was Corrected
1. **`PN` and `TZ` misclassified as "Unresolved":** Both are real, decades-old multi-ROC jurisdiction codes on major listed companies — `PN` (ROC Pune: Bajaj Auto, Bharat Forge, Thermax) and `TZ` (ROC Coimbatore: LMW, Elgi Equipments, Prime Urban Development). Positions 7–8 must be labeled **State / ROC Jurisdiction Code**, not strictly 1-to-1 state code.
2. **CBDT JSON regex overclaims:** `ITR-5_2026_Main_V1.1.json` (`[A-Z0-9-]{8}`) and `ITR-6_2026_Main_V1.0.json` (`[A-Z0-9]{21}`) are unanchored, paired with a permissive `nonEmptyString` (leading empty alternative `|...`), and do **not** enforce LLPIN's hyphen at position 4 or per-position character classes. Downgraded to *downstream outer length/charset evidence only*.
3. **CIN NIC & bifurcation mutability:** Paradeep Phosphates (`L24129OR1981PLC001020` → `L20122OR1981PLC001020`) proves NIC digits (pos. 2–6) can change upon MoA amendment; real pre-2014 Hyderabad (`TG`) and pre-2019 Ladakh (`LH`) entities show state/UT bifurcations also retroactively updated CINs.
4. **Telangana `TG` & Ladakh `LH`/`JK` evidence split:** Real named companies corroborate `TG` (1984–2018+ entities), `OR`, `UR`, `LH`, and `JK`; **zero** real named companies were verified for `TS`, `OD`, `UT`, `UK`, or `LA`.
5. **Company type verification split & `FTC` nuance:** Separated **8 real-entity-corroborated codes** (`PTC`, `PLC`, `OPC`, `GOI`, `SGC`, `NPL`, `FTC`, `GAT`) from **4 secondary-only codes** (`FLC`, `ULT`, `ULL`, `GAP`). Major foreign subsidiaries (Google, Microsoft, Apple India) carry **`PTC`**, not `FTC`.
6. **Year floor `< 1850` & `OPC < 2014`:** Downgraded `< 1850` from Hard Error to **Warning** (no statutory 1850 floor in `Definitions_Article.pdf` Sec. 2(67)). Corrected `OPC < 2014` rationale: converted pre-2014 private companies retain their original incorporation year, so it is a **Warning**, not "impossible."
7. **Rule 2A (2021) nuance & header date typo:** Added Rule 2A carve-out (debt-only listed private/public companies excluded from Sec. 2(52) "listed company" status w.e.f. 1 April 2021), and noted `docs/cin-format-research.md` line 5 reads `30 December 2026` instead of `31 December 2026`.

### 2. What Was Confirmed
- **Directly inspected official:** 21-char 6-segment CIN structure (`mcacdm.nic.in/docs/metadata.pdf`), Companies Act 2013 definitions & Sec. 2(67) legacy laws (`Definitions_Article.pdf`), NIC-1998/2004/2008 hierarchy & 1,304 5-digit sub-classes (`nic_2008_17apr09.pdf`), and CBDT ITR-5/ITR-6 outer field constraints.
- **Directly inspected institutional:** `org-id.guide/list/IN-MCA` (scheme scope, CAPTCHA requirement, `data.gov.in` CSV column, `UR`/`PLC` examples).
- **Search-corroborated real entities:** `PN`, `TZ`, `TG`, `OR`, `UR`, `LH`, `JK`, `PTC`, `PLC`, `OPC`, `GOI`, `SGC`, `NPL`, `FTC`, `GAT`, NIC `99999` (Bombay Burmah, HOCL, CIDCO), pre-1956 years (1863, 1907), and LLPIN sequential opacity (`AAA-0001` in Apr 2009; shared `AAC-` prefix across KA/DL/GJ).

### 3. What Could Not Be Verified
- Post-**S.O. 4850(E)** / **S.O. 6112(E)** 2-letter CIN codes (`DC`, `MR`, `ME`, `WR`, `UW`, `AD`) — Gazette notifications prove ROC splits (effective 16 Feb 2026), not CIN encoding.
- Zero verified real named company CINs found for `TS`, `OD`, `UT`, `UK`, `LA`, or company types `FLC`, `ULT`, `ULL`, `GAP`, `NPO`, `ULC`.
- 20 smaller States/UTs in the original baseline list were not individually checked against a live named company CIN in these sessions.
- Exact FCRN (6 vs. 7 chars) and FLLPIN (`F`-prefix vs. `AAA-NNNN`) grammars, plus whether MCA will map MoSPI's 6-digit **NIC-2025** into the 5-digit CIN slot.
- Prevalence of `00000` NIC, `000000` CIN serial, `0000` LLPIN serial, or pre-1850 years in live MCA data.

### 4. Decisions Safe for Implementation Now
- Segment-level CIN regex (`^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$`) and canonical opaque LLPIN regex (`^[A-Z]{3}-[0-9]{4}$`, never decoding state/year/type).
- Labeling positions 7–8 as **State / ROC Jurisdiction Code** and recognizing `PN`, `TZ`, `LH`, `JK`, `TG`, `OR`, and `UR`.
- 3-state outcome taxonomy (**Valid (Syntactic)** / **Valid with Warnings** / **Invalid**) + **Informational Notices** + explicit **"Not MCA Registry-Verified"** disclaimer.
- Incorporation year: `> currentISTYear` = Hard Error; `< 1850` = Warning; `1850–1955` = Info; `OPC < 2014` = Warning (noting conversion).
- NIC `99999` = Info; `00000` & zero serials (`000000`, `0000`) = Warning; unknown NIC (not in NIC-2008) = Info; batch duplicates = Info; non-ASCII letters/digits = Hard Error (Unicode dashes/NBSP/BOM normalized with Warning).

### 5. What Still Needs Human Review / Approval Before Phase 2
1. **LLPIN missing-hyphen default (`AAB1234`):** Confirm normalize-and-warn (recommended, with optional strict toggle) vs. strict hard error.
2. **NIC lookup scope:** Format-only (`\d{5}`) vs. bundling MoSPI NIC-2008 (advisory only) vs. NIC-2004 + NIC-2008.
3. **Unverified transitional/post-S.O. 4850(E) state codes & secondary-only company types (`FLC`, `ULT`, `ULL`, `GAP`):** Decide whether to ship them under **Warning** / *"secondary-documented"* labels now, or first extract distinct values from a live `data.gov.in` MCA Company Master Data CSV.
4. **Out-of-scope ID hints (`FCRN`, `FLLPIN`, `PAN`, `GSTIN`, `DIN`):** Confirm whether to show diagnostic hints rather than generic invalid messages.

Waiting for your review and sign-off before starting Phase 2.

---

## Prompt 3 — User (2026-12-30T20:30:48Z)

# PHASE 2 — SYSTEM ARCHITECTURE AND TECHNICAL DESIGN

## 1. Your role

Act as a senior software architect, TypeScript engineer and product architect.

We are developing FileSure CIN & LLPIN Checker, an internship assignment intended to be evaluated by FileSure.

The application should be designed as a professional product that could realistically be deployed on filesure.in and used by:

- Chartered Accountants (CAs).
- Corporate lawyers.
- Business owners.
- Company compliance professionals.

The assessment criteria are:

- AI steering: 35 points.
- System architecture: 20 points.
- Functionality: 20 points.
- Presentation: 15 points.
- Design: 10 points.

Architecture decisions must prioritize correctness, maintainability, usability and demonstrable engineering quality.

## 2. Mandatory prerequisite: inspect existing research

Before making architectural decisions, inspect these existing documents:

- `docs/cin-format-research.md`
- `docs/phase-1-research-audit.md`

Also inspect the existing project directory and Git status.

Do not assume the documents contain complete or authoritative mappings.

Use the research audit to distinguish:

1. Confirmed technical facts.
2. Secondary-source-supported information.
3. Unverified or disputed information.
4. Historical exceptions.
5. Product decisions approved by the user.

Do not silently change any approved Phase 1 decision.

If you identify a contradiction, document it and request clarification rather than making an unsupported assumption.

## 3. Approved Phase 1 product decisions

These decisions are finalized and must be preserved.

### Decision 1: LLPIN normalization

If the user enters an LLPIN without its expected hyphen, such as `AAA1234`:

- Normalize it automatically when the structure supports normalization.
- Show a warning that the input was normalized.
- Display the normalized identifier clearly.
- Preserve the original input for transparency.
- Do not imply that normalization establishes registry validity.

### Decision 2: NIC classification

- Bundle NIC-2008 reference data.
- Clearly communicate that older identifiers may reflect legacy NIC classifications.
- Do not reject an identifier merely because its NIC code is absent from the bundled reference dataset.
- Distinguish an unknown NIC classification from an invalid CIN structure.
- Keep reference data separate from validation logic.

### Decision 3: Unverified state and company-type codes

- Accept structurally plausible identifiers containing unverified codes.
- Show an appropriate uncertainty warning.
- Do not present unverified codes as officially confirmed.
- Keep structural validation separate from reference-data verification.

### Decision 4: Secondary-documented company types

Include FLC, ULT, ULL and GAP in a separately labelled unverified reference list.

Requirements:

- Clearly identify these codes as secondary-source-documented and not officially verified.
- Do not mix them with confirmed company-type mappings.
- Preserve source attribution.
- Ensure they do not become unconditional hard-validation rules.

### Decision 5: Other identifier formats

When users enter identifiers resembling PAN, GSTIN, DIN or FCRN:

- Recognize likely out-of-scope formats where practical.
- Display helpful messages explaining that the current tool supports CIN and LLPIN.
- Avoid presenting these identifiers as generic malformed CINs or LLPINs when a more helpful explanation is possible.

## 4. Proposed technology stack

Evaluate and finalize the following proposed stack:

### Frontend
- React.
- TypeScript.
- Vite.
- Modern CSS with a consistent design-token system.

### Testing
- Vitest for unit testing.
- React Testing Library for UI testing where appropriate.

### Development quality
- ESLint.
- TypeScript strict mode.
- Appropriate formatting conventions.

Evaluate whether any additional libraries are genuinely necessary.

Do not introduce unnecessary dependencies, backend services, databases or complicated state-management solutions.

Explain why each selected technology is appropriate.

## 5. Architecture requirements

Design a modular architecture with clear separation between:

1. User interface.
2. Input handling and normalization.
3. CIN validation.
4. LLPIN validation.
5. Reference datasets.
6. Decoding and interpretation.
7. Validation result formatting.
8. Error and warning classification.
9. Batch processing.
10. Testing.

Consider a structure similar to:

`src/`
- `components/`
- `features/`
- `validators/`
- `services/`
- `data/`
- `types/`
- `utils/`
- `styles/`
- `tests/`

This is a proposal, not a mandatory structure. Improve it if a better modular architecture is justified.

Explain module responsibilities and dependency direction.

Avoid circular dependencies and unnecessary abstraction.

## 6. Validation architecture

Design a common validation result model that can represent:

- Valid.
- Valid with warnings.
- Invalid.

Support additional informational notices without confusing them with errors.

The result should be able to represent:

- Original input.
- Normalized input.
- Identifier type.
- Overall validation status.
- Structural validation results.
- Decoded fields.
- Errors.
- Warnings.
- Informational notices.
- Reference-data confidence or verification status.

Propose appropriate TypeScript interfaces and discriminated unions.

Do not implement the actual validation functions yet.

### Important distinctions

Structural validity does not mean MCA registration verification.

Decoding information from CIN does not establish that the decoded information is current.

An unrecognized reference code does not necessarily mean the identifier is malformed.

An LLPIN must not be presented as containing state or incorporation-year information unless authoritative evidence establishes that.

Design these distinctions into the data model and application architecture.

## 7. Batch processing architecture

The application should support multiple identifiers in one input.

Design how the system should handle:

- Newline-separated identifiers.
- Comma-separated identifiers.
- Semicolon-separated identifiers.
- Empty entries.
- Duplicate identifiers.
- Very large input.
- Mixed CIN and LLPIN input.
- Out-of-scope identifiers.
- Individual normalization and validation results.

Consider a configurable batch-size limit.

Recommend a reasonable limit and justify it based on usability and browser performance.

Do not silently discard entries.

Ensure one malformed identifier cannot prevent other valid entries from being processed.

## 8. User experience and interface architecture

The interface must be designed for real professional users rather than looking like a generic AI-generated dashboard.

Plan a professional, modern SaaS experience.

Consider:

- Clear page hierarchy.
- Strong typography.
- Restrained colour palette.
- Accessible contrast.
- Intuitive input area.
- Clear primary action.
- Useful empty state.
- Loading state.
- Invalid input state.
- Mixed batch results.
- Long-input handling.
- Results summary.
- Detailed decoding information.
- Mobile-friendly results presentation.
- Copy and export functionality.

The first-time user should understand what the tool does without instructions.

Design specifically for laptop and mobile screens.

Do not implement the UI yet.

Produce a proposed component hierarchy and describe how the components interact.

## 9. Security and privacy considerations

The application should avoid unnecessary collection or transmission of company identifiers.

Evaluate:

- Client-side validation.
- Input handling.
- XSS risks.
- Safe rendering of user input.
- Clipboard access.
- File export.
- Dependency security.
- Environment-variable handling.

Do not claim the application performs live MCA verification unless an actual supported integration exists.

Do not introduce an unnecessary backend merely to make the architecture appear sophisticated.

## 10. Testing strategy

Prepare a comprehensive testing architecture covering:

- CIN structural validation.
- LLPIN structural validation.
- Normalization.
- Known and unknown reference codes.
- Historical identifiers.
- Empty inputs.
- Whitespace.
- Invalid characters.
- Very long inputs.
- Duplicate entries.
- Mixed identifier batches.
- Out-of-scope identifiers.
- Error and warning classification.
- Result formatting.

Include examples of test cases and expected outcomes.

Ensure that disputed or unverified research findings are not turned into unjustified hard-failure tests.

## 11. Required documentation deliverables

Create the following documents:

### `docs/architecture.md`

Include:

- Architectural overview.
- Technology stack and rationale.
- Module responsibilities.
- Dependency direction.
- Application data flow.
- Component hierarchy.
- Batch-processing design.
- Security and privacy considerations.
- Deployment considerations.
- Architecture trade-offs.

Include a Mermaid architecture diagram and a data-flow diagram.

### `docs/validation-policy.md`

Include:

- CIN validation policy.
- LLPIN validation policy.
- Normalization policy.
- Error, warning and informational severity definitions.
- Confirmed versus unverified reference data.
- NIC-2008 limitations.
- Legacy identifier considerations.
- Out-of-scope input handling.
- Explicit distinction between syntactic validation and MCA verification.

### `docs/test-case-matrix.md`

Include:

- Test categories.
- Representative test inputs.
- Expected results.
- Edge cases.
- Historical cases.
- Unverified-reference cases.
- Batch-processing cases.

Do not invent real registered company identifiers.

Clearly label hypothetical test fixtures.

### `docs/architecture-decisions.md`

Record important architectural decisions using:

- Decision ID.
- Context.
- Alternatives considered.
- Selected approach.
- Reasoning.
- Trade-offs.
- Status.
- Whether the decision requires user approval.

## 12. Execution restrictions

This is an architecture-only phase.

You MUST NOT:

- Initialize Vite.
- Install npm packages.
- Generate React components.
- Create application source code.
- Implement validators.
- Create a working application.
- Modify the original Phase 1 research documents.
- Start Phase 3.
- Commit or push changes automatically.

You MAY:

- Inspect existing project files.
- Create the `docs` directory if necessary.
- Create and update the four Phase 2 documentation deliverables.
- Add architecture diagrams inside the Markdown documents.

Do not overwrite unrelated files.

## 13. Architecture quality review

Before reporting completion, review your own architecture against these criteria:

1. Is every module's responsibility clear?
2. Are validation and decoding independent of UI?
3. Can reference datasets be updated without rewriting validation logic?
4. Can unknown codes be handled without false rejection?
5. Can the system be tested without rendering React components?
6. Can batch processing handle mixed and malformed inputs?
7. Is the architecture appropriate for a frontend-focused internship project?
8. Are all approved Phase 1 decisions preserved?
9. Are research uncertainties explicitly represented?
10. Is the proposed design unnecessarily complicated anywhere?

If you identify shortcomings, correct the architecture documents before reporting completion.

## 14. Final report and approval gate

When finished, provide:

1. Documents created.
2. Final proposed directory structure.
3. Technology stack recommendation.
4. Architecture diagram explanation.
5. Important design decisions.
6. Trade-offs and alternatives.
7. Research limitations carried forward.
8. Outstanding questions requiring human approval.
9. Git changes and actual verification performed.

Do not claim tests were executed when only test plans were written.

Do not proceed to implementation.

STOP after Phase 2 and wait for explicit user approval.

The goal is to produce an architecture that is technically sound, simple enough to maintain, easy to test and suitable for a real professional-facing product.

---

### Assistant Response (Step 241, 2026-12-30T20:35:03Z)

Phase 2 system architecture and technical design are complete. Only the four required documentation files were created in `docs/`. No Vite setup, npm installs, React components, validation code, commits, or pushes were performed, and both Phase 1 research files remain untouched.

### 1. Documents Created
- [docs/architecture.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture.md) — System overview, stack rationale, directory layout, acyclic dependency rules, Mermaid architecture & data-flow diagrams, conceptual TypeScript discriminated-union result model, component hierarchy & UX direction, batch-processing design, security/privacy, deployment, trade-offs, and 10-point quality self-review.
- [docs/validation-policy.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/validation-policy.md) — Authoritative rulebook reconciling `docs/phase-1-research-audit.md` and all 5 approved Phase 1 product decisions (CIN/LLPIN grammar, normalization, severity definitions, excluded Category D rules, tiered jurisdictions & company types, NIC-2008 policy, out-of-scope handling, and duplicate policy).
- [docs/test-case-matrix.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/test-case-matrix.md) — Two-layer Vitest + RTL test architecture and 14-category test matrix using exclusively **hypothetical/synthetic fixtures** (zero invented real companies; disputed/unverified items asserted as warnings/info, never hard errors).
- [docs/architecture-decisions.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture-decisions.md) — 12 Architecture Decision Records (`ADR-001` through `ADR-012`) documenting context, alternatives, trade-offs, status, and approval gates.

### 2. Final Proposed Directory Structure
```text
src/
├── types/        # reference.ts, decoded.ts, validation.ts (zero runtime deps)
├── data/         # jurisdictions.ts, companyTypes.ts, nic2008.json, nicLookup.ts
├── utils/        # date.ts (IST clock), normalize.ts, parseBatchInput.ts, csvExport.ts
├── validators/   # detectOutOfScope.ts, validateCin.ts, validateLlpin.ts, classifySeverity.ts
├── services/     # checkIdentifier.ts, checkBatch.ts, formatResults.ts
├── components/   # Badge.tsx, DisclaimerBanner.tsx, CopyButton.tsx, EmptyState.tsx
├── features/     # input/, summary/, results/ (table, mobile cards, detail drawer, pagination)
├── styles/       # tokens.css, global.css, layout.css
├── tests/        # unit/ (Node Vitest) and ui/ (jsdom React Testing Library)
├── App.tsx
└── main.tsx
```

### 3. Technology Stack Recommendation
- **Core:** React + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) + Vite + Modern CSS (design-token custom properties + CSS Modules).
- **Testing & Quality:** Vitest + React Testing Library (`user-event`, `jest-dom`), ESLint (flat config with `@typescript-eslint`, `react-hooks`, `jsx-a11y`), Prettier.
- **Explicitly Rejected:** Redux/Zustand (local state suffices), Zod/Yup (poor fit for multi-tier provenance and segment warnings), PapaParse/SheetJS (replaced by ~30-line RFC-4180 + formula-safe CSV serializer), Tailwind (tokens + CSS Modules fit better), and any backend/database/MCA scraper.

### 4. Architecture Diagram Explanation
[docs/architecture.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture.md) contains two Mermaid diagrams:
- **Architecture Diagram (`flowchart TD`, §4.1):** Enforces strict acyclic top-down dependencies (`UI → components/services → validators → data/utils → types`). No React or DOM imports exist below `components/`/`features/`, letting Vitest run the entire validation core in pure Node.
- **Data-Flow Diagram (`flowchart LR`, §5.1):** Traces raw input → delimiter split (`\r\n`, `\n`, `,`, `;`) → size/limit guards (`250 KB`, `2,000` entries, `256` char/token) → normalization → out-of-scope detection (`PAN`, `GSTIN`, `DIN/DPIN`, `FCRN`) → structural & reference validation → severity classification → post-normalization deduplication → summary/pagination (`50`/page) → desktop table / mobile cards / detail drawer / copy & safe CSV/JSON export.

### 5. Important Design Decisions
- **Compile-time honesty (`ADR-004`):** `registryVerificationStatus` is typed as the literal `'not_verified_offline'`, and `LlpinDecodedResult` structurally forbids state/year/industry fields.
- **All 5 approved Phase 1 decisions preserved (`ADR-005`–`ADR-008`):** Automatic LLPIN hyphen normalization with warning & raw preservation; bundled NIC-2008 with non-blocking `info` for unmatched/legacy/`99999` codes; uncertainty warnings for unverified codes; separate `SECONDARY_UNVERIFIED_COMPANY_TYPES` list (`FLC`, `ULT`, `ULL`, `GAP`) with source attribution; heuristic out-of-scope detection (`PAN`, `GSTIN`, `DIN_DPIN`, `FCRN`).
- **Audit corrections applied:** `PN` (Pune) and `TZ` (Coimbatore) promoted to confirmed multi-ROC codes; positions 7–8 labeled **State / ROC Jurisdiction Code**; `TG`, `OR`, `UR`, `LH`, `JK` separated from unverified `TS`, `OD`, `UT`, `LA`; `< 1850` downgraded to Warning; `OPC < 2014` explains conversion; Rule 2A (2021) noted on `L` + `PTC`/`OPC`.
- **Reliability & safety (`ADR-009`–`ADR-011`):** Per-row fault isolation, non-silent truncation over `2,000` entries, injectable IST (`UTC+05:30`) clock, and Excel formula-injection neutralization on CSV exports.

### 6. Trade-Offs and Alternatives
- **Client-only vs. MCA proxy:** Cannot verify live active status or single-digit typos (no check digit exists), but guarantees privacy (`connect-src 'none'`), zero server cost, and avoids CAPTCHA bypass.
- **Pagination (50/page) vs. virtualization:** Cleaner keyboard accessibility, print friendliness, and lower complexity.
- **Static `nic2008.json` (~25–35 KB gzipped) vs. lazy fetch:** Slightly larger initial bundle, but instant offline decoding with zero network calls.
- **Main-thread chunking (>500 rows) vs. Web Worker:** Simpler Vite build while keeping the UI responsive for up to 2,000 entries.

### 7. Research Limitations Carried Forward
- No check digit exists in CIN or LLPIN (offline validation ≠ registry verification).
- Post-**S.O. 4850(E)** / **S.O. 6112(E)** 2-letter codes (`DC`, `MR`, `ME`, `WR`, `UW`, `AD`) and transitional codes (`TS`, `OD`, `UT`, `LA`, `UK`) lack verified real named company CINs.
- Secondary-only company types (`FLC`, `ULT`, `ULL`, `GAP`) remain unverified against a live MCA master-data extract.
- 20 smaller States/UTs in the baseline list await individual live `data.gov.in` CSV verification.
- FCRN (6 vs. 7 chars) and FLLPIN exact formats remain unresolved; MoSPI's 6-digit **NIC-2025** mapping to 5-digit CINs has no MCA guidance yet.

### 8. Outstanding Questions Requiring Human Approval
1. **`ADR-002`:** Confirm final technology stack before initializing Vite / `package.json` in Phase 3.
2. **`ADR-009`:** Confirm default batch limits (`2,000` non-empty entries, `250 KB` raw input, `500`-entry chunk threshold, `50` rows/page).
3. **`ADR-012`:** Confirm icon strategy (inline SVGs with zero extra dependency vs. `lucide-react`) and whether to omit the optional "Strict Mode" LLPIN hyphen toggle in v1.
4. **Optional pre-launch data check:** Decide whether to keep unverified codes under transparent Warning/secondary badges for Phase 3, or also run a `data.gov.in` MCA Company Master Data CSV distinct-value audit later.

### 9. Git Changes & Actual Verification Performed
- **Git status (`git status --short`):** `?? docs/` (no commits or pushes executed; repository still has zero commits).
- **Phase 1 files untouched:**
  - `docs/cin-format-research.md` (`59,556` bytes, `31-12-2026 01:29:03`)
  - `docs/phase-1-research-audit.md` (`37,819` bytes, `31-12-2026 01:50:58`)
- **Phase 2 files created:** `architecture.md` (`33,559` bytes), `validation-policy.md` (`19,258` bytes), `test-case-matrix.md` (`18,698` bytes), `architecture-decisions.md` (`15,145` bytes).
- **Verified structurally:** Directory listing confirms zero `src/`, `package.json`, or `vite.config.*` files; both Mermaid diagrams (`flowchart TD`, `flowchart LR`), all 14 test categories, and all 12 ADRs verified via PowerShell regex scan.
- **No tests were executed** — Phase 2 produced design specifications and test plans only.

Stopping here for your explicit review and approval before starting Phase 3.

---

## Prompt 4 — User (2026-12-30T20:57:19Z)

# PHASE 2 — ARCHITECTURE, VALIDATION & TEST STRATEGY AUDIT

Act as a senior software architect, security reviewer, QA engineer, and product reviewer.

Your task is to independently audit the FileSure CIN & LLPIN Checker project before implementation begins.

## STEP 1 — READ EXISTING DOCUMENTATION

Read these files completely:

1. docs/architecture.md
2. docs/architecture-decisions.md
3. docs/validation-policy.md
4. docs/test-case-matrix.md

Also inspect the Phase 1 research documents if available.

Do not assume existing decisions are correct simply because they are documented. Independently challenge technical assumptions and identify contradictions, unsupported claims, missing requirements, and edge cases.

## STEP 2 — CONDUCT THE AUDIT

### A. Architecture
- Evaluate the React + TypeScript + Vite client-side architecture.
- Review module boundaries and dependency direction.
- Identify missing interfaces, types, or responsibilities.
- Identify unnecessary abstractions and complexity.
- Assess maintainability and suitability for a production-quality application.

### B. CIN and LLPIN validation
- Verify the proposed identifier structures and regular expressions.
- Audit normalization rules and their ordering.
- Identify potential false positives and false negatives.
- Check whether any decoding assumptions are unsupported.
- Verify the distinction between syntactic validation and MCA registry verification.
- Ensure no result implies that an identifier genuinely exists or is currently active merely because its format is valid.

### C. Reference data
- Review state and ROC code classifications.
- Review company-type classifications and their evidence tiers.
- Audit NIC-2008 handling and legacy limitations.
- Identify unsupported, disputed, or ambiguous reference-data claims.
- Recommend clear provenance and uncertainty handling.

### D. Batch processing
- Review delimiter parsing, empty entries, duplicate handling, and row ordering.
- Review fault isolation and malformed-input handling.
- Evaluate the proposed 2,000-entry and 250 KB limits.
- Audit Unicode, oversized-token, and boundary cases.
- Verify whether chunking and pagination are justified.

### E. Security and privacy
- Audit XSS prevention and rendering of user-controlled content.
- Review CSV formula-injection protection.
- Review clipboard and export handling.
- Verify the technical feasibility of the zero-backend/no-network privacy claims.
- Identify risks involving dependencies and browser APIs.

### F. Testing
- Audit every category in docs/test-case-matrix.md.
- Identify missing positive, negative, boundary, regression, and integration tests.
- Identify contradictory test expectations.
- Verify that test cases match docs/validation-policy.md.
- Recommend additional cases where they provide meaningful coverage.

### G. Product and UX
- Review validation result states and warning messages.
- Ensure users can clearly distinguish format validation from registry verification.
- Review accessibility and responsive behaviour.
- Evaluate empty states, error messages, and result presentation.
- Identify misleading labels or interactions that could create false confidence.

## STEP 3 — CLASSIFY FINDINGS

Use these severity levels:

CRITICAL:
Incorrect validation, misleading legal/compliance conclusions, serious security/privacy issues, or fundamental architectural problems.

IMPORTANT:
Meaningful correctness, maintainability, testing, or usability issues that should be resolved before implementation.

MINOR:
Useful improvements that do not block implementation.

For every finding, provide:

- Unique finding ID
- Severity
- Relevant document and section
- Description of the issue
- Why it matters
- Recommended correction
- Whether it requires changing an existing approved decision

Do not invent issues to make the report longer. Explicitly state when an area is sound.

## STEP 4 — CREATE THE AUDIT REPORT

Create exactly one file:

docs/phase-2-audit.md

Include:

1. Audit scope and methodology
2. Executive summary
3. Critical findings
4. Important findings
5. Minor findings
6. Test coverage gaps and contradictions
7. Cross-document inconsistencies
8. Recommended corrections ordered by priority
9. Decisions that should remain unchanged
10. Final implementation-readiness assessment

Clearly distinguish verified technical facts from assumptions and recommendations.

For external technical claims, provide reliable sources and references. Do not fabricate citations.

## STEP 5 — STRICT EXECUTION BOUNDARIES

- Do not modify existing documentation.
- Do not modify or create source code.
- Do not install dependencies.
- Do not create any other files.
- Do not commit or push to GitHub.
- Do not silently change previously approved decisions.
- Do not begin Phase 3 implementation.

Your only file-writing task is docs/phase-2-audit.md.

After completing the audit:
1. Summarize the most important findings.
2. Confirm the audit report was created.
3. List any decisions requiring my approval.
4. STOP and wait for my review.

Do not implement any recommendations until I explicitly approve them.

---

### Assistant Response (Step 263, 2026-12-30T21:01:56Z)

I have completed the independent Phase 2 audit of the architecture, validation policy, ADRs, and test strategy.

### 1. Summary of Most Important Findings

**Critical findings (4 — block implementation until resolved):**
- **`AUD-C01` — NIC-2008 code-collision misdecoding on pre-2009 CINs:** Direct inspection of the official MoSPI NIC-2008 document confirms that multiple two-digit divisions changed meaning between NIC-2004 and NIC-2008 (e.g., `22`, `27`, `41`, `52`, `72`, `85`). Returning an unqualified `official_direct` NIC-2008 label for a pre-2009 CIN could present the wrong industry to CAs or lawyers. Recommend adding a `CIN_NIC_LEGACY_VERSION_CAVEAT` (`info`) notice and qualifying the label for legacy incorporation years.
- **`AUD-C02` — Normalization and pipeline ordering contradictions:** [docs/architecture.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture.md) runs `detectOutOfScope` *before* CIN/LLPIN validation, whereas [docs/validation-policy.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/validation-policy.md) runs it *after*. In addition, missing explicit step ordering in normalization causes valid inputs with spaced Unicode dashes (`"AAA – 1234"`), NBSP (`"AAA\u00A01234"`), or leading space before BOM (`" \uFEFFAAA-1234"`) to fail falsely as non-ASCII.
- **`AUD-C03` — Undefined malformed-input routing and ambiguous type classification:** [docs/test-case-matrix.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/test-case-matrix.md) expects `CIN_*` or `LLPIN_*` errors alongside `identifierType: 'UNKNOWN'` (and uses slash-separated codes like `LLPIN_INVALID_LENGTH / LLPIN_INVALID_PREFIX`), without a defined routing algorithm or a fallback `UNKNOWN_IDENTIFIER_FORMAT` code.
- **`AUD-C04` — Unspecified raw-size guard behavior and mid-token truncation risk:** The spec mixes `256 * 1024` (256 KiB) with `"250 KB"`, does not specify UTF-8 bytes vs. JS `.length`, omits an error field for oversized raw input (`LIM-05`), and risks slicing a valid CIN in half if truncation were applied to raw text. Recommend a clean reject-without-slicing guard measured via `TextEncoder().encode(raw).length`.

**Key Important findings (8 — resolve before Phase 3):**
- **`AUD-I01`:** [docs/validation-policy.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/validation-policy.md) lists 24 codes under *"Tier 2 — Baseline Secondary (20 Smaller States/UTs)"*, misclassifying real-entity-corroborated `UP`, `TN`, `WB`, and `HR` (should be 19 Tier 1 + 20 Tier 2 = 39 codes).
- **`AUD-I02`:** CSP feasibility gaps — `frame-ancestors 'none'` is ignored in `<meta>`, `connect-src 'none'` breaks Vite dev HMR if placed in `index.html`, external fonts would violate `font-src 'self'` and zero-network privacy, and `style-src 'self'` disallows inline React `style={{...}}`.
- **`AUD-I03`:** CSV export needs `\n` in its OWASP formula-injection guard, a leading UTF-8 BOM (`\uFEFF`) for Windows Excel, `""` instead of `"-"` for absent LLPIN metadata columns, and capping of oversized `rawInput` cells.
- **`AUD-I04`:** CIN incorporation year `0000` currently falls under `year < 1850` (**Warning**) instead of a Hard Error (`CIN_INVALID_YEAR_ZERO`).
- **`AUD-I05`:** Missing auditable extraction specification for `src/data/nic2008.json` from MoSPI's official PDF and missing reference-data integrity tests.
- **`AUD-I06`:** Async chunked `checkBatch` (>500 rows) lacks `AbortSignal` cancellation and `onProgress` reporting (race condition risk), and `architecture.md` has a code mismatch (`LLPIN_NORMALIZED_HYPHEN` vs. `LLPIN_NORMALIZED_HYPHEN_INSERTED`).
- **`AUD-I07`:** Batch edge cases — trailing `\r\n` from Excel copies inflating `emptyEntryCount`, malformed-token dedupe key safety, and CSV-quoted pasted tokens (`"U62011DL2020PTC123456"`).
- **`AUD-I08`:** Non-deterministic/contradictory expectations in [docs/test-case-matrix.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/test-case-matrix.md), including `CHR-03` (`<script>alert(1)</script>` is pure printable ASCII yet expects `INPUT_NON_ASCII_OR_CONTROL_CHAR`) and `CIN-02` (*"may include"*).

**Sound areas:** The core React + TypeScript + Vite pure-domain architecture, unidirectional dependency graph, strict preservation of all 5 approved Phase 1 decisions, separation of structural validation from reference-data verification, and zero-backend privacy posture are fundamentally sound. None of the recommended fixes require reversing any approved Phase 1 decision.

---

### 2. Deliverable Confirmation

- Created: [docs/phase-2-audit.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/phase-2-audit.md) (all 10 required sections, 18 findings across Critical/Important/Minor, test-coverage audit, cross-document inconsistencies, prioritized P0/P1/P2 remediation plan, and implementation-readiness verdict).
- Verified via workspace check and `git status`: all 6 existing Phase 1 and Phase 2 documents remain completely untouched; no source code, packages, or other files were created or modified, and no Git commits or pushes were made.

---

### 3. Decisions Requiring Your Approval

Before revising the Phase 2 specs or starting Phase 3 implementation, please confirm your preference on:

1. **Apply P0 & P1 audit corrections to Phase 2 docs first?** (Recommended: update [docs/architecture.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture.md), [docs/validation-policy.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/validation-policy.md), [docs/test-case-matrix.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/test-case-matrix.md), and [docs/architecture-decisions.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture-decisions.md) to resolve `AUD-C01`–`AUD-C04` and `AUD-I01`–`AUD-I08` before writing code.)
2. **Legacy NIC-2008 caveat cutoff year (`AUD-C01`):** Trigger `CIN_NIC_LEGACY_VERSION_CAVEAT` for `incorporationYear <= 2010` (recommended, covering the 2008–2010 transition window) vs. `<= 2008`.
3. **CIN year `0000` severity (`AUD-I04`):** Upgrade `0000` to Hard Error (`CIN_INVALID_YEAR_ZERO`) while keeping `0001–1849` as Warning?
4. **CSV-quoted pasted tokens (`AUD-I07`):** For tokens like `"U62011DL2020PTC123456"`, strip matching outer double quotes with a normalization warning (recommended) vs. reject with a diagnostic hint?
5. **Exact raw-input byte limit (`AUD-C04` / `ADR-009`):** Standardize on `262,144` UTF-8 bytes (256 KiB) or `250,000` UTF-8 bytes (250 KB), paired with the 2,000-entry batch cap?
6. **Prior Phase 2 ADR gates still awaiting sign-off ([docs/architecture-decisions.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture-decisions.md)):**
   - `ADR-002`: React + TypeScript + Vite + CSS design tokens + Vitest + React Testing Library.
   - `ADR-012`: Inline SVGs (zero extra runtime UI/icon libraries) vs. `lucide-react`, and omitting an optional strict-mode LLPIN hyphen toggle in v1.

---

### 4. Next Step

I am stopping here as instructed. Please review [docs/phase-2-audit.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/phase-2-audit.md) and let me know which recommendations and decisions you approve before I make any changes or proceed further.

---

## Prompt 5 — User (2026-12-30T21:08:40Z)

# FileSure CIN & LLPIN Checker — Phase 2 Specification Corrections

## Role

Act as a senior software architect, validation-engineering specialist, security reviewer, and technical documentation maintainer.

We have completed Phase 1 research and Phase 2 architecture/specification drafting. An independent audit has been completed and its findings are documented in:

`docs/phase-2-audit.md`

Your task is to resolve the approved Phase 2 audit findings by updating the existing specification documents consistently.

**This is a documentation-only task. Phase 3 implementation has NOT been approved and must NOT begin.**

---

# 1. Mandatory first step: inspect the existing project

Before modifying anything, read the complete contents of:

1. `docs/architecture.md`
2. `docs/architecture-decisions.md`
3. `docs/validation-policy.md`
4. `docs/test-case-matrix.md`
5. `docs/phase-2-audit.md`

Also inspect relevant Phase 1 research documents and source references already present in the repository, particularly those supporting NIC-2008 data and jurisdiction-code classifications.

Do not assume the audit is automatically correct in every recommendation. Check its findings against the existing specifications and available evidence.

Preserve previously approved Phase 1 product decisions and architectural boundaries.

## Existing approved product decisions — do not reverse

- Missing LLPIN hyphen: automatically normalize and show a warning.
- Bundle NIC-2008 only, with clear legacy-version limitations.
- Structurally valid but unverified state/company-type codes must not be rejected merely because they are unknown.
- FLC, ULT, ULL and GAP remain separately labelled secondary/unverified company-type references.
- PAN, GSTIN, DIN, DPIN and FCRN remain helpful out-of-scope identifier hints.
- No fake MCA verification, scraping, or claims that offline validation confirms a company's existence or current status.
- The application remains client-side and privacy-first.
- The three-state validation result remains:
  `valid | valid_with_warnings | invalid`
- Do not introduce a backend, database, analytics, or unnecessary dependencies.

---

# 2. Files you are allowed to modify

Modify only these existing files:

- `docs/architecture.md`
- `docs/architecture-decisions.md`
- `docs/validation-policy.md`
- `docs/test-case-matrix.md`

Do not modify:

- `docs/phase-2-audit.md`
- Any source code
- Package files or dependencies
- Configuration files
- Other documentation files
- AI conversation exports

Do not create any new files or folders.

The audit report must remain an unchanged historical record of the findings.

---

# 3. Resolve the four critical findings

## AUD-C01 — NIC-2008 legacy classification caveat

Problem:
The existing policy can display a NIC-2008 description as though it were directly applicable to an older CIN, even though NIC classifications changed between revisions.

Required correction:

1. Preserve the bundled NIC-2008 reference data.
2. Make the version limitation visible in the validation policy and architecture.
3. Do not imply that a NIC-2008 match proves the original historical NIC classification.
4. Add an informational issue code such as:
   `CIN_NIC_LEGACY_VERSION_CAVEAT`
5. Use appropriately qualified result wording, for example:
   `NIC-2008 Reference Match — Historical Classification May Differ`
6. Preserve the source/version provenance of the bundled classification data.

Important caution:
The audit proposes an incorporation-year cutoff of `<=2010`, but this is an engineering recommendation, not a verified MCA rollout date.

Do NOT present 2010 as an authoritative or officially confirmed transition date.

Investigate available Phase 1 evidence. If a defensible cutoff is not established, do not invent one. Use conservative wording that makes the historical uncertainty explicit and document the limitation.

If a year-based cutoff is genuinely required but cannot be supported, record it as a decision requiring further evidence rather than silently adopting it.

Update relevant tests so they test the qualified wording and do not falsely claim historical classification certainty.

## AUD-C02 — Deterministic normalization and validation pipeline

The existing architecture and validation policy do not define one consistent processing order.

Define one deterministic pipeline and use the same order throughout the documents.

The pipeline must address:

1. Raw token length guard.
2. Outer ASCII whitespace handling.
3. BOM handling.
4. Outer and internal NBSP handling.
5. ASCII uppercase normalization.
6. LLPIN-specific normalization.
7. Unicode dash handling.
8. Remaining non-ASCII/control/zero-width character rejection.
9. CIN and LLPIN canonical structural validation.
10. Out-of-scope identifier detection only after CIN/LLPIN validation fails.
11. Final malformed/unknown identifier diagnostics.

For LLPIN normalization, consider the audit's proposed pattern:

`^([A-Z]{3})[ \t\u00A0]*[-–—−‐‑]?[ \t\u00A0]*([0-9]{4})$`

Use it only if it correctly represents the intended normalization policy.

Requirements:

- Canonical LLPIN format remains `AAA-1234`.
- Missing hyphen normalization must generate a warning.
- Unicode dash replacement must generate a warning.
- Whitespace/NBSP around the LLPIN separator must be handled deterministically and produce an appropriate warning.
- Do not silently normalize arbitrary internal characters.
- CIN internal spaces and hyphens remain errors.
- Preserve distinct diagnostic information for BOM, NBSP, whitespace and Unicode dash handling where appropriate.
- Reject remaining unsupported Unicode, control and zero-width characters.
- Do not allow normalization to turn an otherwise unsafe or malformed token into a silently accepted identifier.

Make sure the architecture, validation policy, and test matrix describe the same processing order.

## AUD-C03 — Malformed identifier classification

The current documents do not define sufficiently deterministic rules for routing malformed inputs.

Create a conservative candidate-classification and diagnostic policy.

Important:

Do not blindly implement the audit's suggested broad length heuristics. They could classify arbitrary strings as CIN or LLPIN incorrectly.

Separate these concepts:

- Candidate type: CIN, LLPIN, out-of-scope identifier, or unknown.
- Final identifier type.
- Validation result.
- Diagnostic issue codes.

Use strong structural evidence to identify malformed CIN and LLPIN candidates.

Requirements:

1. An exact 21-character alphanumeric candidate beginning with L or U should receive CIN-specific structural diagnostics when its segments are malformed.
2. A candidate that clearly resembles a CIN but has misplaced separators should receive an appropriate separator diagnostic.
3. A candidate that clearly resembles an LLPIN but has malformed hyphen placement should receive LLPIN-specific diagnostics.
4. Out-of-scope identifiers must be detected only after canonical CIN/LLPIN validation fails.
5. Arbitrary strings must not be assigned a CIN or LLPIN type simply because they happen to contain several digits or fall within a broad length range.
6. Use a generic unknown-format diagnostic when there is insufficient evidence for a more specific candidate classification.
7. Define deterministic precedence when multiple diagnostics could apply.

Review all ambiguous slash-separated test cases in the current test matrix and replace ambiguous expectations with explicit input strings and exact expected outcomes.

Do not invent a new validation rule without documenting its rationale.

## AUD-C04 — Raw input size guard

Resolve the ambiguity between `250 KB` and `256 * 1024` bytes.

Use the exact maximum:

`262144 bytes (256 KiB)`

Measure raw input size in UTF-8 bytes, not JavaScript character count.

Document:

- The byte-counting method.
- The exact threshold.
- The point in the processing pipeline where the guard executes.
- The behaviour when the limit is exceeded.
- The relationship between the raw byte limit and the 2,000-entry limit.

Required behaviour:

- Reject the complete batch before delimiter splitting when the raw input exceeds 262144 UTF-8 bytes.
- Never truncate raw input or slice it in the middle of a token.
- Return a deterministic typed guard error.
- Do not partially validate an oversized batch.
- Keep the 2,000-entry limit separate from the raw byte limit.
- Preserve the existing 256-character per-token limit.

Document an appropriate typed error structure, such as:

`RAW_INPUT_TOO_LARGE`

with maximum and actual byte counts.

Ensure the architecture, policy and tests agree.

---

# 4. Resolve the eight important findings

## AUD-I01 — Jurisdiction reference tiers

Audit finding:
UP, TN, WB and HR appear to have stronger supporting evidence than their current Tier 2 placement.

Review the original Phase 1 evidence before changing classifications.

If the evidence supports the audit:

- Move UP, TN, WB and HR to Tier 1.
- Keep Tier 1 and Tier 2 disjoint.
- Correct the counts and totals everywhere.
- Preserve source provenance.

Do not promote codes solely because the audit recommends it. If evidence is insufficient, document the unresolved classification rather than fabricating corroboration.

## AUD-I02 — CSP and zero-network privacy

Correct the security documentation.

Requirements:

- Explain that `frame-ancestors` must be configured through an HTTP response header and is not effective when placed only in a meta CSP tag.
- Explain that development tooling such as Vite HMR needs an appropriate development configuration.
- Production CSP must not weaken the privacy/security guarantees.
- Avoid inline React style attributes if the selected production CSP blocks them.
- Do not load Google Fonts or other third-party resources.
- Prefer system fonts or locally bundled/self-hosted fonts.
- Preserve the zero-third-party-network application requirement.

Do not add a backend merely to implement CSP. Document the appropriate static-hosting response-header configuration and its deployment requirement.

## AUD-I03 — CSV export safety and encoding

Update the export policy and tests.

Requirements:

1. Formula injection protection must account for leading whitespace and newline characters before dangerous formula prefixes.
2. Include `=`, `+`, `-`, and `@` in the dangerous-prefix handling.
3. Use a UTF-8 BOM for exported CSV to improve compatibility with Windows Excel.
4. Explain that Excel behaviour can vary and avoid claiming universal native UTF-8 handling.
5. Use an empty string for absent LLPIN metadata instead of a placeholder that could be transformed into an unintended formula-safe value.
6. Limit exported raw input values to 512 characters and document the truncation indicator.
7. Preserve valid RFC4180 quoting and escaping.
8. Ensure formula neutralization occurs before CSV field serialization.
9. Test leading tabs, spaces, CR, LF and combinations before formula prefixes.

Keep the export implementation zero-dependency.

## AUD-I04 — CIN year zero

Add a hard validation error for incorporation year `0000`.

Use an explicit issue code such as:

`CIN_INVALID_YEAR_ZERO`

Expected policy:

- `0000`: error.
- `0001–1849`: warning.
- `1850–1955`: informational historical caution.
- Future year: error, based on the injected IST clock.

Update the test matrix with boundary cases.

## AUD-I05 — NIC reference-data extraction and integrity

Improve documentation for reproducible NIC-2008 data extraction.

Requirements:

- Identify the official source document and its version/provenance.
- Define a reproducible extraction and review process.
- Do not manually invent or LLM-generate the 1,304 NIC codes.
- Do not claim that extraction is complete or verified unless the actual data has been checked.
- Document integrity checks for code format, duplicates, expected counts and hierarchy consistency.
- Document how extraction anomalies and count differences are investigated.
- Add planned integrity tests to the test matrix.
- Keep the NIC data bundled locally at runtime.

Do not install dependencies or write extraction scripts during this task.

## AUD-I06 — Batch processing contracts

Clarify the architecture contracts for asynchronous/chunked batch validation.

Add a proposed options contract that supports:

- Optional limit overrides.
- Injected current time.
- AbortSignal/cancellation.
- Progress callbacks.

A possible interface:

`BatchRunOptions { limits?: Partial<BatchLimitConfig>; nowMs?: number; signal?: AbortSignal; onProgress?: (processed: number, total: number) => void }`

Review and refine this interface if necessary.

Requirements:

- Clear/new-run actions must not allow stale results from an older run to overwrite current results.
- Cancellation must be deterministic.
- Progress reporting must be defined.
- Keep pure validation logic separate from browser UI concerns.
- Document the IST year used for a run and the raw input byte count in the batch result contract.
- Define an exhaustive `ValidationIssueCode` union.
- Standardize the LLPIN normalization warning code as:
  `LLPIN_NORMALIZED_HYPHEN_INSERTED`
- Ensure every documented issue code is consistently named across the policy and tests.

This is a documentation-level contract only. Do not implement it.

## AUD-I07 — Batch delimiters, duplicate grouping and quoted tokens

Clarify delimiter and duplicate behaviour.

Requirements:

- Preserve newline, comma and semicolon delimiter support.
- Preserve meaningful interior empty slots and count them consistently.
- For a single final line ending, define deterministic handling so a normal pasted Excel column does not unexpectedly create an extra empty entry.
- Do not group malformed tokens under empty or truncated normalization keys.
- Only group duplicates when a meaningful normalized value exists and is within the token limit, or when exact raw equality is explicitly used.
- Preserve row order and original input references.

Quoted CSV-style pasted tokens:

For this phase, keep surrounding CSV quotes invalid rather than silently stripping them.

Provide a clear diagnostic or user-facing hint explaining that the checker accepts raw identifiers, not CSV-quoted fields. Do not silently reinterpret the input.

Update the test matrix for:

- One trailing newline.
- Multiple trailing newlines.
- Interior empty entries.
- Quoted CIN and LLPIN values.
- Duplicate malformed values.
- Duplicate valid normalized values.

## AUD-I08 — Test matrix contradictions

Resolve all contradictions between the test matrix and validation policy.

Specifically:

- Replace vague expectations such as "may include info" with exact deterministic expected outcomes.
- Replace slash-separated expected issue codes with explicit cases and exact issue-code lists.
- Correct the `<script>alert(1)</script>` test: its characters are printable ASCII, so it must not be expected to fail specifically because of non-ASCII/control characters.
- Test that such input is rejected through structural/unknown-format validation and rendered as inert text in the UI.
- Define exact empty-entry counts for empty-input cases.
- Make severity precedence tests deterministic.
- Ensure every test has a unique ID, exact input, expected identifier/candidate classification where applicable, exact validation status, and exact issue codes.

Do not remove useful existing test coverage merely to simplify the matrix.

---

# 5. Minor findings — document where appropriate

Address the following without expanding scope:

### AUD-M01 — CSV separation

Document the separation between:

- Pure CSV serialization.
- Browser download adapter.

### AUD-M02 — UI status wording

Compact table status labels may use wording such as "Format Valid", but the complete MCA verification disclaimer must remain visible in an appropriate banner, detail view and export context.

Do not allow compact labels to imply registry verification.

### AUD-M03 — Accessibility contracts

Document expected accessibility behaviour:

- Appropriate `aria-live` announcements.
- Dialog semantics and modal behaviour.
- Escape key closes the detail dialog.
- Focus restoration after closing.
- Accessible filter pressed states.
- Proper table header scope.
- Keyboard accessibility.

### AUD-M04 — Sample data

Clearly label sample batches and sample identifiers as hypothetical fixtures.

### AUD-M05 — Normalization metadata

Document a derived `wasNormalized` indicator so the UI can distinguish unchanged input from normalized input.

Do not create redundant stored state if it can be derived reliably.

### AUD-M06 — Approval gates

Centralize unresolved architectural decisions and approval gates in the ADR summary.

Clearly distinguish:

- Approved decisions.
- Proposed decisions.
- Deferred decisions.
- Decisions requiring user approval.

Do not mark a proposal as approved simply because it appears in this prompt.

---

# 6. Consistency requirements

After applying corrections, cross-check all four documents.

The following must match everywhere:

- CIN and LLPIN canonical formats.
- Normalization pipeline order.
- Issue-code spelling.
- Severity mapping.
- Identifier/candidate classification.
- NIC classification and historical caveats.
- Jurisdiction tier counts.
- Company-type tiers.
- Batch entry limit.
- Raw UTF-8 byte limit.
- Per-token character limit.
- Duplicate grouping.
- Empty-entry counting.
- Export behaviour.
- Batch processing contracts.
- IST date/year behaviour.
- Privacy and CSP requirements.
- Approved versus proposed decisions.

Do not leave outdated contradictory statements in earlier sections, summaries, examples or tables.

Where a finding cannot be resolved from available evidence, explicitly mark it as:

`REQUIRES USER DECISION`

or

`REQUIRES SOURCE VERIFICATION`

Explain precisely what is missing and do not invent a fact.

---

# 7. Preserve the project architecture and scope

Do not introduce:

- Backend APIs.
- Databases.
- Authentication.
- User accounts.
- Analytics or telemetry.
- MCA scraping or automated registry verification.
- Unnecessary state-management libraries.
- Unnecessary validation libraries.
- Unnecessary CSV/export libraries.
- Additional application features not already approved.

Keep the proposed stack and architecture aligned with the existing ADRs.

Do not start Phase 3.

Do not generate React components, TypeScript files, tests, CSS, configuration or package files.

---

# 8. Final verification before reporting

After editing:

1. Re-read all four modified documents completely.
2. Compare each critical and important audit finding against the updated specifications.
3. Check all cross-document references and issue-code names.
4. Check that no existing approved decision has been unintentionally reversed.
5. Check that no unsupported factual claims have been introduced.
6. Check that no new files or folders were created.
7. Confirm that `docs/phase-2-audit.md` remains unchanged.
8. Confirm that no source code or dependencies were modified.

If you cannot confidently resolve a finding, leave it clearly documented as unresolved rather than guessing.

## Final response format

When finished, provide a concise but detailed report containing:

### A. Files modified
List each modified file and summarize its changes.

### B. Audit findings
Provide a table with:

- Finding ID
- Status: Resolved / Partially Resolved / Requires User Decision / Requires Source Verification
- What changed
- Remaining concern, if any

Cover all C01–C04, I01–I08 and M01–M06.

### C. Decisions requiring my approval
List only genuine unresolved decisions. Explain their implications briefly.

### D. Consistency verification
Confirm whether all four documents now agree on the shared contracts and limits.

### E. Scope verification
Explicitly confirm:
- No source code was written or modified.
- No dependencies were installed.
- No new files or folders were created.
- The audit report was not modified.
- Phase 3 implementation has not started.

### F. Recommended next step
Recommend the next documentation/review step. Do not begin it automatically.

**Important: Do not report a finding as resolved merely because you edited its wording. It must be supported by consistent specifications and test expectations.**

---

### Assistant Response (Step 321, 2026-12-30T21:18:18Z)

I have updated the four Phase 2 specification documents to resolve the Phase 2 audit findings while preserving all five approved Phase 1 product decisions and keeping `docs/phase-2-audit.md` and all Phase 1 documents unchanged.

---

### A. Files Modified

1. [docs/validation-policy.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/validation-policy.md) — Defined the single deterministic Step 0 + 11-step normalization/validation pipeline (`AUD-C02`, `AUD-C04`), added the conservative ordered malformed-input classification table (`AUD-C03`), added `CIN_NIC_LEGACY_VERSION_CAVEAT` and qualified wording (`AUD-C01`), added `CIN_INVALID_YEAR_ZERO` (`AUD-I04`), reconciled jurisdiction tiers against Phase 1 evidence (`16` Tier 1, `23` Tier 2, `14` Tier 3 — `AUD-I01`), documented Excel trailing-newline, CSV-quote (`INPUT_QUOTED_CSV_VALUE`), and safe exact-raw dedupe rules (`AUD-I07`), and documented compact-pill vs. full-disclaimer copy (`AUD-M02`).
2. [docs/architecture.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture.md) — Aligned the Mermaid data-flow diagram and module boundaries with the 11-step pipeline (`AUD-C02`), split pure `src/utils/csvSerialize.ts` from DOM `src/utils/browserDownload.ts` (`AUD-M01`), added the exhaustive 46-code `ValidationIssueCode` union, separate `CandidateType`/`IdentifierType`, `InputGuardError` (`RAW_INPUT_TOO_LARGE` at `262,144` UTF-8 bytes), `BatchRunOptions` (`signal`, `onProgress`, `nowMs`), `evaluatedIstYear`, `rawInputBytes`, and derived `wasNormalized()` (`AUD-C03`, `AUD-C04`, `AUD-I06`, `AUD-M05`), documented static-host HTTP CSP headers and zero-third-party-font/no-inline-style rules (`AUD-I02`), updated zero-dependency CSV export safety (`\n` formula trigger, UTF-8 BOM, `""` for absent LLPIN metadata, 512-char raw cap — `AUD-I03`), added the MoSPI `nic2008.json` reproducible extraction & anomaly protocol (`AUD-I05`), and added ARIA/keyboard and hypothetical-sample notice contracts (`AUD-M03`, `AUD-M04`).
3. [docs/architecture-decisions.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture-decisions.md) — Reconciled `ADR-001` through `ADR-012` with all audit corrections, added `ADR-013` for the NIC-2008 legacy caveat cutoff (`AUD-C01`), added a **Deferred Decisions** table (`DEF-01`–`DEF-05`), and centralized status taxonomy (**Approved**, **Proposed**, **Proposed — Requires User Approval**, **Deferred**) without prematurely marking proposals as approved (`AUD-M06`).
4. [docs/test-case-matrix.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/test-case-matrix.md) — Removed every non-deterministic expectation (`"may include"`, slash-separated codes, `<script>` mis-mapped to non-ASCII) (`AUD-I08`), verified NIC fixtures (`62011`, `27101`, `52101`, `85101`, and absent `27100`) directly against MoSPI `nic_2008_17apr09.pdf`, and added deterministic test cases covering all 46 `ValidationIssueCode` values, legacy NIC caveats, year `0000` & boundaries, `262,144`/`262,145` multi-byte UTF-8 byte guards, `AbortSignal` cancellation, Excel trailing newlines, CSV-quoted tokens, malformed duplicate isolation, CSV `\n`/BOM/512-char export safety, `referenceData.test.ts`, and ARIA/keyboard flows.

---

### B. Audit Findings

| Finding ID | Status | What Changed | Remaining Concern, If Any |
| :--- | :--- | :--- | :--- |
| `AUD-C01` | **Requires User Decision** *(+ Requires Source Verification)* | Added `CIN_NIC_LEGACY_VERSION_CAVEAT` (`info`), `classificationVersion: 'NIC-2008_LEGACY_CAVEAT'`, qualified copy **`NIC-2008 Reference Match — Historical Classification May Differ`**, universal provenance footnotes, and directly verified MoSPI collision fixtures (`52101`, `85101`). Provisional baseline uses `incorporationYear <= 2008` (grounded directly in MoSPI's Sept 2008 publication date) and avoids claiming `2010` as an official MCA date. | Exact MCA21 NIC-2004 → NIC-2008 rollout date is unverified (`REQUIRES SOURCE VERIFICATION`). Cutoff choice (`<= 2008` vs. `<= 2010` buffer vs. unconditional) awaits user approval under `ADR-013`. |
| `AUD-C02` | **Resolved** | Unified one deterministic Step 0 + 11-step pipeline across all four docs (256-char guard → outer trim → outer BOM → outer NBSP → ASCII uppercase → anchored LLPIN sep & allowlisted Unicode dash → remaining non-ASCII rejection → canonical CIN/LLPIN → Step 10 out-of-scope → Step 11 malformed diagnostics). Added tests `NRM-10`–`NRM-13`. | None. |
| `AUD-C03` | **Resolved** | Separated `candidateType`, `identifierType`, `status`, and typed `errors/warnings/infos`. Defined conservative, high-evidence ordered Rules `11.1`–`11.7` (excluding broad length-range heuristics so arbitrary strings route cleanly to `UNKNOWN_IDENTIFIER_FORMAT`). Removed all `/` ambiguous test cases. | None. |
| `AUD-C04` | **Resolved** *(numeric cap pending `ADR-009` sign-off)* | Standardized exact `262,144` bytes (`256 KiB`) measured in UTF-8 via `TextEncoder().encode()`, executing at Step 0 before splitting; complete-batch rejection via `InputGuardError` (`RAW_INPUT_TOO_LARGE`, `entries: []`), zero mid-token slicing, separated from `2,000`-entry and `256`-char limits. | User sign-off on numeric limits remains open in `ADR-009`. |
| `AUD-I01` | **Partially Resolved** *(Requires Source Verification)* | Re-checked Phase 1 evidence: promoted **`UP`** to Tier 1 (`U72900UP2021OPC145273` confirmed in `phase-1-research-audit.md` §2). Did **not** promote `TN`, `WB`, or `HR` because the CINs cited for them in `phase-2-audit.md` do not exist in the Phase 1 research/audit records (and `HR` was explicitly listed as unverified in `phase-1-research-audit.md` §4 item 5). Corrected all counts to **16 Tier 1 + 23 Tier 2 = 39 baseline (+ 14 Tier 3 disputed = 53 catalogued)**, strictly disjoint. | Promoting `TN`, `WB`, `HR` and the other 20 Tier 2 codes (plus full named-entity verification for `BR`) `REQUIRES SOURCE VERIFICATION` against live `data.gov.in` MCA Company Master Data CSVs. |
| `AUD-I02` | **Resolved** | Specified production CSP strictly as static-host HTTP response headers (not `<meta>`), noted Vite dev HMR separation, banned inline React `style={{...}}` attributes, and banned Google Fonts / third-party CDNs in favor of system or self-hosted fonts. | Deployment host (e.g. Cloudflare Pages / Vercel / Nginx) must apply the documented response headers when deploying to `filesure.in`. |
| `AUD-I03` | **Resolved** | Updated `csvSerialize.ts` contract: 512-char `rawInput` cap (`... [truncated]`), formula neutralization `/^[ \t\r\n]*[=+\-@\t\r\n]/` before RFC-4180 escaping, `""` for absent LLPIN metadata, and leading UTF-8 BOM (`\uFEFF`) with honest Excel platform-variance caveat. Added `EXP-01`–`EXP-05`. | None. |
| `AUD-I04` | **Resolved** | Added Hard Error `CIN_INVALID_YEAR_ZERO` for `year === 0` (`0000`), keeping `0001–1849` Warning, `1850–1955` Info, and `> currentIstYear` Error. Added exact boundary tests `HIS-00` through `HIS-05b`. | None. |
| `AUD-I05` | **Partially Resolved** *(Requires Source Verification)* | Specified reproducible offline Phase 3 extraction of `src/data/nic2008.json` from MoSPI `nic_2008_17apr09.pdf`, provenance metadata, anomaly-investigation protocol (noting directly observed PDF typos `20203`, `88230`, `95494`), and mandatory `referenceData.test.ts` integrity checks (`REF-28`). | Actual PDF extraction and count/hierarchy verification will occur in Phase 3 (`REQUIRES SOURCE VERIFICATION` during build). |
| `AUD-I06` | **Resolved** | Added `BatchRunOptions` (`limits`, `nowMs`, `signal`, `onProgress`), `AbortError` cancellation + `App.tsx` `AbortController`/`runId` stale-result protection, `evaluatedIstYear`, `rawInputBytes`, and exhaustive 46-code `ValidationIssueCode` union standardized on `LLPIN_NORMALIZED_HYPHEN_INSERTED`. | None. |
| `AUD-I07` | **Resolved** *(CSV-quote policy pending `ADR-009` sign-off)* | Specified single trailing line-ending stripping (Excel CRLF → `emptyEntryCount: 0`), multiple trailing newline & interior empty-slot counting, safe `normalized` vs. `exact_raw` duplicate grouping, and `INPUT_QUOTED_CSV_VALUE` rejection for CSV-quoted tokens. Added `EMP-04`, `EMP-05`, `NRM-14`, `NRM-15`, `DUP-04`, `DUP-05`. | Final confirmation of CSV-quote rejection policy tracked in `ADR-009`. |
| `AUD-I08` | **Resolved** | Rewrote `CIN-02`, `LLP-03`–`LLP-06`, `CHR-03` (`<script>alert(1)</script>` → `UNKNOWN_IDENTIFIER_FORMAT`), `EMP-02`, `EMP-03`, and `SEV-01`–`SEV-03` with exact deterministic expectations and verified MoSPI NIC fixtures. | None. |
| `AUD-M01` | **Resolved** | Split pure `src/utils/csvSerialize.ts` (zero DOM) from UI-only `src/utils/browserDownload.ts`, making the pure domain layer 100% DOM-free. | None. |
| `AUD-M02` | **Resolved** | Compact table/card pills (`Format Valid`, `Format Valid · Warnings`, `Invalid`) paired with full `(Not MCA Registry-Verified)` wording in `DisclaimerBanner`, tooltips, `DecodedDetailDrawer`, and CSV/JSON exports. | None. |
| `AUD-M03` | **Resolved** | Documented `aria-live="polite"`, `role="dialog"` / `aria-modal="true"` / `Escape` close / focus restoration on `DecodedDetailDrawer`, `aria-pressed` filter buttons, `<th scope="col">`, and keyboard accessibility (`UI-07`). | None. |
| `AUD-M04` | **Resolved** | Renamed trigger to **"Load Hypothetical Sample"** and added a dismissible `SampleActiveNotice` banner whenever sample fixtures are active (`UI-02`). | None. |
| `AUD-M05` | **Resolved** | Documented derived `wasNormalized(result)` helper (`normalizationActions.length > 0`) without duplicating stored state. | None. |
| `AUD-M06` | **Requires User Decision** | Centralized all ADRs, approval gates, verification flags, and Deferred Decisions (`DEF-01`–`DEF-05`) in `docs/architecture-decisions.md` Summary Index. | Four open ADR gates (`ADR-002`, `ADR-009`, `ADR-012`, `ADR-013`) await explicit user approval. |

---

### C. Decisions Requiring Your Approval

Only genuine open decisions remain before Phase 3 can begin (all four are tracked in [docs/architecture-decisions.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture-decisions.md)):

1. **`ADR-002` — Core Technology Stack:** Confirm React + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) + Vite + CSS Custom Properties / CSS Modules + Vitest / React Testing Library + ESLint / Prettier (and rejecting Redux/Zustand, Zod, Tailwind, PapaParse). *Implication:* Locks `package.json` dependencies and project scaffolding for Phase 3.
2. **`ADR-009` — Batch Limits & CSV-Quoted Token Policy:** Confirm `262,144` UTF-8 bytes (`256 KiB`) complete-batch guard, `2,000`-entry token-boundary cap, `256`-character per-token guard, and rejecting CSV-quoted tokens (`"U62011..."`, `"AAA-1234"`) with `INPUT_QUOTED_CSV_VALUE` rather than silently stripping quotes. *Implication:* Determines user-facing paste limits and error behavior on raw CSV snippets.
3. **`ADR-012` — Icon Strategy & Strict-Mode Toggle:** Confirm inline SVGs (zero extra runtime dependencies) vs. `lucide-react`, and confirm omitting an optional strict-mode LLPIN hyphen toggle in v1 (keeping Approved Decision 1 normalize-and-warn as the sole mode). *Implication:* Controls UI surface complexity and runtime dependency count.
4. **`ADR-013` — NIC-2008 Legacy-Version Caveat Cutoff (`AUD-C01`):** Choose between:
   - **(a) `incorporationYear <= 2008`** *(provisional recommendation — directly grounded in MoSPI's September 2008 NIC-2008 publication date without inventing an unverified MCA transition date)*,
   - **(b) `incorporationYear <= 2010`** *(conservative transition buffer, explicitly labeled as an engineering heuristic rather than an official MCA date)*, or
   - **(c) Unconditional caveat on all NIC-2008 matches**.  
   *Implication:* Controls whether 2009–2010 CINs receive the prominent `CIN_NIC_LEGACY_VERSION_CAVEAT` info code or only the standard `NIC-2008 Reference Match` provenance footnote.

*(Separate source-verification items — not blocking Phase 3 architecture, but required before claiming empirical completion: live `data.gov.in` CSV check to corroborate Tier 2 jurisdiction codes including `TN`/`WB`/`HR` (`AUD-I01`), and deterministic extraction/audit of `src/data/nic2008.json` from MoSPI `nic_2008_17apr09.pdf` during Phase 3 (`AUD-I05`).)*

---

### D. Consistency Verification

Re-read all four modified files completely and ran an automated cross-document verification check:
- **Issue codes:** All **46** `ValidationIssueCode` members defined in `docs/architecture.md` match verbatim in `docs/validation-policy.md` and `docs/test-case-matrix.md` (46/46 exercised in the test matrix; 0 undefined codes; `LLPIN_NORMALIZED_HYPHEN` typo eliminated).
- **Pipeline, limits & semantics:** All four documents agree on canonical CIN (21) / LLPIN (8) formats, the Step 0 + 11-step normalization/validation order, Step 10 out-of-scope post-canonical placement, conservative Step 11 malformed routing, `262,144` UTF-8 bytes (`256 KiB`) / `2,000` entries / `256`-char limits, `16` Tier 1 / `23` Tier 2 / `14` Tier 3 jurisdictions, `8` / `4` / `2` company-type tiers, IST clock + year `0000` hard error, CSV BOM + `\n` neutralization + 512-char cap, static-host HTTP CSP, and approved vs. proposed ADR statuses.

---

### E. Scope Verification

Confirmed via directory listing and `git status`:
- **No source code** was written or modified.
- **No dependencies** were installed and no package or configuration files were created or edited.
- **No new files or folders** were created.
- **`docs/phase-2-audit.md` was NOT modified** (`43,799` bytes, timestamp unchanged), and all Phase 1 documents (`docs/cin-format-research.md`, `docs/phase-1-research-audit.md`) remain untouched.
- **Phase 3 implementation has NOT started.**

---

### F. Recommended Next Step

Review the four open ADR gates (`ADR-002`, `ADR-009`, `ADR-012`, `ADR-013`) in [docs/architecture-decisions.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture-decisions.md) and confirm your decisions (plus whether you want a live `data.gov.in` CSV check for Tier 2 jurisdictions before or during Phase 3). Once you approve those gates and authorize Phase 3, I can record the final ADR approvals and proceed to Phase 3 implementation.

---

## Prompt 6 — User (2026-12-30T21:21:37Z)

# FileSure — Phase 2 Audit Corrections (Documentation Only)

You are acting as a senior software architect, validation engineer, security reviewer and technical documentation maintainer.

We have completed Phase 1 research and Phase 2 specification drafting. The independent audit is available at:

`docs/phase-2-audit.md`

Your task is to carefully resolve the audit findings and bring the existing Phase 2 specifications into consistency.

**This is strictly a documentation correction task. Do not start Phase 3 or implement application functionality.**

## 1. Read the existing project documentation first

Read the complete contents of:

- `docs/architecture.md`
- `docs/architecture-decisions.md`
- `docs/validation-policy.md`
- `docs/test-case-matrix.md`
- `docs/phase-2-audit.md`
- `docs/cin-format-research.md`
- `docs/phase-1-research-audit.md`

Also inspect relevant existing project files and research references where necessary to verify factual claims.

Do not rely exclusively on the audit's recommendations. Distinguish verified facts from engineering assumptions and recommendations.

## 2. Scope restrictions

You may modify only these four existing files:

1. `docs/architecture.md`
2. `docs/architecture-decisions.md`
3. `docs/validation-policy.md`
4. `docs/test-case-matrix.md`

Do not modify `docs/phase-2-audit.md`.

Do not create any new files or directories.

Do not modify source code, package files, dependencies, configuration or any other project files.

Do not create NIC extraction scripts, React components, TypeScript files, CSS, automated tests or application functionality.

The audit document must remain unchanged as a historical record.

## 3. Preserve approved decisions

Do not reverse these existing decisions:

- Missing LLPIN hyphen is automatically normalized with a visible warning.
- NIC-2008 remains the bundled NIC reference classification.
- Unknown NIC codes must not cause an otherwise structurally valid CIN to be rejected.
- Unverified state and company-type codes must not be rejected solely because they are unknown.
- FLC, ULT, ULL and GAP remain separately labelled secondary/unverified company-type references.
- PAN, GSTIN, DIN, DPIN and FCRN remain out-of-scope identifier hints.
- The application remains client-side, privacy-first and zero-backend.
- No MCA scraping or fabricated registry verification.
- Validation remains limited to syntactic and offline reference checks.
- The three validation states remain `valid`, `valid_with_warnings` and `invalid`.
- The literal offline registry status remains `not_verified_offline`.
- LLPIN results must not contain fabricated state, year or NIC metadata.

Preserve the existing proposed technology stack and layered architecture unless an audit finding directly requires clarification.

## 4. Critical findings

### C01 — Historical NIC-2008 ambiguity

Correct the NIC classification policy so a NIC-2008 reference match is not presented as proof of the historical classification originally assigned to a company.

Requirements:

- Keep NIC-2008 bundled.
- Preserve the source and version provenance.
- Add `CIN_NIC_LEGACY_VERSION_CAVEAT` as an informational issue where the policy can defensibly identify historical uncertainty.
- Qualify the NIC-2008 display label so users understand that it is a reference match.
- Never imply that the NIC-2008 description necessarily represents the original historical classification.

**Important: Do not automatically adopt the audit's proposed `incorporationYear <= 2010` cutoff.** The audit explicitly acknowledges that the MCA rollout cutoff is unverified.

Investigate the existing Phase 1 sources. If they establish a reliable cutoff, document its evidence and limitations.

If no reliable cutoff can be established, do not invent one. Instead:

- Define the general NIC-2008 reference-match limitation.
- Avoid asserting an unsupported historical cutoff.
- Clearly record the year-based caveat as requiring source verification or user approval.
- Do not use `official_direct` in a way that implies historical certainty.

Update the corresponding tests to reflect the actual policy.

### C02 — Deterministic normalization pipeline

Define one processing order consistently across architecture, validation policy and tests.

Use this sequence:

1. Raw token length guard.
2. Outer ASCII whitespace, BOM and NBSP handling.
3. ASCII lowercase-to-uppercase normalization.
4. LLPIN-specific separator and whitespace normalization.
5. Remaining non-ASCII, control and zero-width character rejection.
6. Canonical CIN and LLPIN validation.
7. Out-of-scope identifier detection only after canonical CIN/LLPIN validation fails.
8. Conservative malformed-input diagnostics.

Clarify:

- Which whitespace characters are trimmed.
- How outer BOM and NBSP are handled.
- How internal NBSP is handled in LLPIN candidates.
- Which Unicode dash characters are accepted.
- How spaced Unicode dashes are normalized.
- Which normalization actions produce warnings.
- Which malformed internal characters remain errors.

Canonical LLPIN remains `AAA-1234`.

Use an explicit allowlist of supported dash characters. Do not silently accept arbitrary Unicode punctuation.

CIN internal spaces and hyphens remain errors.

The same input must produce the same normalized result, warnings and validation outcome regardless of which document describes the process.

### C03 — Malformed-input classification

Define conservative malformed candidate classification.

Do not blindly implement broad length-based heuristics from the audit.

Separate:

- Candidate classification.
- Final identifier type.
- Validation status.
- Issue codes.

Requirements:

- Exact 21-character alphanumeric candidates beginning with L or U can receive CIN-specific segment diagnostics.
- Clearly recognizable CIN candidates containing misplaced separators can receive a CIN separator diagnostic.
- Clearly recognizable LLPIN candidates can receive LLPIN-specific diagnostics.
- Out-of-scope detection happens after canonical CIN/LLPIN validation fails.
- Arbitrary strings must not be labelled CIN or LLPIN simply because of their length or digit count.
- Unknown strings receive a deterministic `UNKNOWN_IDENTIFIER_FORMAT` diagnostic.
- Multiple issue codes must have a defined ordering and severity.

Review every ambiguous slash-separated expected issue code in the test matrix. Replace it with exact individual test cases and deterministic expectations.

### C04 — Raw input size guard

Standardize the raw input maximum at:

`262144 bytes (256 KiB)`

Measure using UTF-8 byte length, not JavaScript string length.

Document:

- The exact threshold.
- The byte-measurement approach.
- When the guard executes.
- The typed guard error.
- The behaviour when exceeded.

Required behaviour:

- Reject the complete oversized input before delimiter splitting.
- Return a typed error such as `RAW_INPUT_TOO_LARGE`.
- Include maximum and actual byte counts.
- Return no partially validated entries.
- Never truncate raw input or cut through a token.
- Keep the 2,000-entry cap separate.
- Preserve the 256-character per-token limit.

Update `BatchValidationResult` documentation and tests accordingly.

## 5. Important findings

### I01 — Jurisdiction tiers

Review the Phase 1 evidence for UP, TN, WB and HR.

If the evidence supports the audit's classification, promote them to Tier 1 and update the totals consistently:

- Tier 1: 19 codes.
- Tier 2: 20 codes.
- Total recognized: 39 codes.

Ensure all jurisdiction tiers are disjoint.

Do not promote a code without supporting evidence.

### I02 — CSP and zero-network privacy

Clarify that:

- Production CSP must be delivered through HTTP response headers.
- `frame-ancestors` must not be treated as effective when delivered only through a meta tag.
- Development HMR may require a development-specific configuration.
- Production styles must comply with the selected CSP.
- Avoid inline React style attributes where blocked by the production policy.
- Fonts must use system stacks or self-hosted assets.
- No third-party font services or unnecessary external requests are permitted.

Do not introduce a backend to solve static-hosting CSP configuration.

### I03 — CSV export

Update the export specification:

- Neutralize dangerous formula prefixes, including `=`, `+`, `-`, `@`, tab, carriage return and newline.
- Account for leading whitespace before formula prefixes.
- Prefix CSV downloads with a UTF-8 BOM for Windows Excel compatibility.
- Do not claim that plain UTF-8 CSV is universally decoded correctly by Excel.
- Use empty strings for absent LLPIN metadata.
- Cap exported raw input at 512 characters and append a clear truncation indicator.
- Preserve RFC4180-compatible quoting and escaping.
- Perform formula neutralization before CSV field serialization.
- Keep export functionality zero-dependency.

Update ADR-011 and the relevant tests.

### I04 — CIN year zero

Add `CIN_INVALID_YEAR_ZERO` as a hard error.

Expected policy:

- `0000`: error.
- `0001–1849`: warning.
- `1850–1955`: informational historical caution.
- `1956` onward: no historical-year warning unless another rule applies.
- Future year: error using the injected IST clock.

Preserve the existing OPC historical rule and document its exact boundary.

### I05 — NIC data integrity

Document a reproducible, deterministic NIC-2008 extraction and verification process.

Requirements:

- Identify the official MoSPI source and version.
- Preserve source provenance.
- Do not manually invent or LLM-generate the NIC code dataset.
- Do not claim an exact count until verified against the source.
- Define checks for five-digit key format, duplicates, hierarchy integrity and expected count.
- Document how extraction discrepancies are investigated.
- Add planned reference-data integrity tests to the test matrix.

No extraction scripts or dependencies should be created during this task.

### I06 — Batch processing contracts

Document an appropriate batch execution options interface supporting:

- Optional limit overrides.
- Injected time.
- Cancellation through `AbortSignal`.
- Progress callbacks.

Use the audit's proposed interface as a starting point:

`BatchRunOptions { limits?: Partial<BatchLimitConfig>; nowMs?: number; signal?: AbortSignal; onProgress?: (processed: number, total: number) => void }`

Add the appropriate batch result metadata:

- `evaluatedIstYear`
- `rawInputBytes`

Define cancellation and stale-run behaviour so an older run cannot overwrite the results of a newer run.

Define a consistent exhaustive `ValidationIssueCode` union in the architecture contract.

Standardize the LLPIN missing-hyphen warning as:

`LLPIN_NORMALIZED_HYPHEN_INSERTED`

Do not implement any of this in source code.

### I07 — Batch delimiters and duplicate grouping

Clarify:

- Newline, comma and semicolon delimiters.
- Interior empty-entry counting.
- Handling of a single final trailing line ending.
- Handling of multiple trailing line endings.
- Duplicate grouping after normalization.
- Malformed and oversized token deduplication.

For a single final `\n` or `\r\n`, exclude the terminal line ending from empty-entry counting. Preserve meaningful interior empty entries and consecutive delimiters.

Do not group malformed tokens using empty or truncated normalized keys.

Only group duplicates when a meaningful normalized value exists within the token limit, or when exact raw equality is deliberately used.

Keep CSV-quoted identifiers invalid in this phase. Do not silently remove surrounding quotes.

Provide a helpful diagnostic explaining that raw identifiers are expected rather than CSV-quoted fields.

Do not introduce `INPUT_QUOTES_STRIPPED` because quotes are not being stripped.

### I08 — Test matrix corrections

Resolve all existing contradictory assertions.

Specifically:

- Remove vague wording such as "may include info".
- Replace slash-separated issue codes with exact expectations.
- Correct the `<script>alert(1)</script>` case: it contains printable ASCII and must not receive a non-ASCII/control error merely because it resembles HTML.
- Test structural rejection and inert UI rendering separately.
- Specify exact empty-entry counts.
- Define deterministic severity precedence.
- Add boundary tests for year zero, raw byte limits and token limits.
- Add tests for all supported Unicode LLPIN dash characters.
- Add tests for internal NBSP and space-before-BOM.
- Add tests for jurisdiction and company-type tier integrity.
- Add CSV formula-injection and UTF-8 BOM tests.
- Add asynchronous cancellation and stale-result tests.
- Add accessibility and mobile UI test requirements.

Every test must contain an explicit input, expected classification, exact status, exact issue-code list and relevant expected metadata.

Do not delete existing meaningful test coverage.

## 6. Minor findings

Document these as Phase 3 requirements where relevant:

- Separate pure CSV serialization from browser download handling.
- Use compact table status labels while retaining the complete offline disclaimer in the appropriate persistent banner, detail view and exports.
- Document ARIA live regions, dialog semantics, Escape-to-close, focus restoration, filter pressed states and table header scope.
- Clearly label hypothetical sample batch data.
- Define `wasNormalized` as a derived value based on normalization actions.
- Centralize approval gates in the ADR summary.

Do not create source files for these requirements.

## 7. Architecture and decision-record consistency

Review the ADR summary and update it to distinguish:

- Approved decisions.
- Proposed decisions.
- Deferred decisions.
- Decisions requiring user approval.
- Decisions requiring external source verification.

Do not silently mark existing proposals as approved.

Keep the audit's historical findings intact.

## 8. Cross-document verification

After editing, re-read all four modified documents.

Verify that the following agree everywhere:

- Normalization order.
- CIN and LLPIN formats.
- Candidate classification.
- Issue-code names.
- Severity precedence.
- NIC reference behaviour and caveats.
- Jurisdiction tier counts.
- Company-type tiers.
- Year rules.
- Batch limits.
- UTF-8 byte counting.
- Duplicate grouping.
- Empty-entry counting.
- Cancellation and progress contracts.
- CSV export rules.
- CSP and privacy requirements.
- Approval status.

Search for outdated wording and contradictory examples, including in summaries, tables, diagrams and ADRs.

Do not leave a contradiction merely because it appears in a different section of the same document.

Where evidence is insufficient, use:

`REQUIRES SOURCE VERIFICATION`

Where an actual product or architecture choice is still needed, use:

`REQUIRES USER DECISION`

Do not invent facts or claim that a finding has been resolved without supporting specifications and tests.

## 9. Final report

After completing the documentation pass, provide:

### A. Modified files
List the four permitted files and summarize the changes.

### B. Audit finding status
Provide a table covering every finding C01–C04, I01–I08 and M01–M06.

For each, report:

- Resolved
- Partially resolved
- Requires user decision
- Requires source verification

Include a brief explanation.

### C. Remaining decisions
List only genuine unresolved questions requiring my input.

### D. Consistency verification
State whether all four documents now agree.

### E. Scope verification
Explicitly confirm:

- No source code modified or created.
- No dependencies installed.
- No new files or folders created.
- `docs/phase-2-audit.md` unchanged.
- Phase 3 not started.

### F. Next step
Recommend the next review step without automatically executing it.

**Do not begin Phase 3. Do not create additional documentation files. Do not report unsupported assumptions as verified facts.**

---

### Assistant Response (Step 336, 2026-12-30T21:24:14Z)

I have completed the Phase 2 documentation correction pass across the four permitted specification files, aligning the pipeline sequence, NIC-2008 provenance status, jurisdiction tiers, batch/export contracts, ADRs, and test matrix while keeping `docs/phase-2-audit.md` and all Phase 1 documents unchanged.

---

### A. Modified Files

1. [docs/validation-policy.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/validation-policy.md) — Standardized on **Step 0 (Raw UTF-8 Byte Guard: `262,144` bytes / `256 KiB`) + the exact 8-step per-token pipeline** (Steps 1–8, with conservative malformed routing Rules `8.1`–`8.7`), changed matched NIC-2008 fields to `verificationStatus: 'reference_catalog_match'` (never unqualified `'official_direct'`) with `CIN_NIC_LEGACY_VERSION_CAVEAT` (`info`) and qualified copy, added `CIN_INVALID_YEAR_ZERO` (`error`), reconciled jurisdiction tiers against Phase 1 evidence (`16` Tier 1 including `UP`, `23` Tier 2 including `TN`/`WB`/`HR` pending source verification, `14` Tier 3 disputed), documented single trailing newline handling, `INPUT_QUOTED_CSV_VALUE` (quotes not stripped), safe `normalized` vs. `exact_raw` dedupe keys, and compact-pill vs. full-disclaimer wording.
2. [docs/architecture.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture.md) — Updated the module layout (`src/utils/csvSerialize.ts` pure vs. `src/utils/browserDownload.ts` UI-only DOM adapter; `src/validators/classifyMalformed.ts` owning Step 8), Mermaid data-flow diagram (Step 0 + Steps 1–8), `ReferenceVerificationStatus` (adding `'reference_catalog_match'`), exhaustive 46-code `ValidationIssueCode` union (standardized on `LLPIN_NORMALIZED_HYPHEN_INSERTED`), separate `CandidateType` / `IdentifierType`, derived `wasNormalized()`, `InputGuardError` (`RAW_INPUT_TOO_LARGE`), `BatchRunOptions` (`limits`, `nowMs`, `signal`, `onProgress`), `evaluatedIstYear`, `rawInputBytes`, static-host HTTP CSP headers & system/self-hosted typography, zero-dependency CSV export safety (`=`, `+`, `-`, `@`, `\t`, `\r`, `\n` with leading whitespace, UTF-8 BOM, 512-char raw cap, `""` for absent LLPIN metadata), reproducible MoSPI NIC-2008 extraction protocol (without claiming a verified bundled count yet), and ARIA/keyboard/mobile UI contracts.
3. [docs/architecture-decisions.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture-decisions.md) — Aligned `ADR-001`–`ADR-012` with the exact 8-step pipeline and audit corrections, added `ADR-013` for the NIC-2008 legacy-version caveat cutoff (`REQUIRES USER DECISION` & `REQUIRES SOURCE VERIFICATION`), added **Deferred Decisions** (`DEF-01`–`DEF-05`), and centralized approval & source-verification gates without marking proposals as approved.
4. [docs/test-case-matrix.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/test-case-matrix.md) — Aligned all step/rule references to Steps 0–8 / Rules `8.1`–`8.7`, removed every non-deterministic assertion (`"may include"`, slash-separated codes, `<script>` mis-mapped to non-ASCII), verified NIC fixtures directly against MoSPI `nic_2008_17apr09.pdf`, asserted `nicCode.verificationStatus === 'reference_catalog_match'`, and added boundary/security/concurrency/integrity/accessibility/mobile tests (`UI-10`, `EXP-01`–`EXP-06`, `LIM-01a`–`LIM-06`, `NRM-10`–`NRM-15`, `REF-23`–`REF-28`, `HIS-00`–`HIS-05b`, `EMP-04`–`EMP-05`, `DUP-04`–`DUP-05`, `CHR-06`–`CHR-07`).

---

### B. Audit Finding Status

| Finding ID | Status | Explanation |
| :--- | :--- | :--- |
| `C01` | **Requires user decision** *(+ Requires source verification)* | Replaced unqualified `'official_direct'` on matched NIC codes with `'reference_catalog_match'`, added `CIN_NIC_LEGACY_VERSION_CAVEAT` (`info`) and qualified copy (`NIC-2008 Reference Match — Historical Classification May Differ`), avoided adopting an unverified `2010` MCA cutoff, and kept the provisional `<= 2008` (MoSPI Sept 2008 publication baseline) vs. wider/unconditional cutoff open in `ADR-013` because MCA21's exact rollout date `REQUIRES SOURCE VERIFICATION`. |
| `C02` | **Resolved** | Unified one deterministic pipeline (**Step 0 + Steps 1–8**) across `validation-policy.md`, `architecture.md`, `architecture-decisions.md`, and `test-case-matrix.md`, with explicit outer whitespace/BOM/NBSP stabilization, explicit 5-character Unicode dash allowlist, internal LLPIN NBSP/spaced-dash normalization, CIN separator preservation as errors, and Step 7 out-of-scope running strictly after Step 6 fails. |
| `C03` | **Resolved** | Separated `candidateType`, `identifierType`, `status`, and exhaustive `ValidationIssueCode[]`; defined conservative ordered Step 8 Rules `8.1`–`8.7` without broad length heuristics; mapped arbitrary strings to `UNKNOWN_IDENTIFIER_FORMAT`; eliminated all slash-separated test expectations. |
| `C04` | **Resolved** *(numeric limits pending `ADR-009` sign-off)* | Standardized exact `262,144` bytes (`256 KiB`) measured in UTF-8 via `TextEncoder().encode()` at Step 0 before splitting; complete-batch rejection via `InputGuardError` (`RAW_INPUT_TOO_LARGE`, `entries: []`, zero mid-token slicing), separate from `2,000`-entry and `256`-char limits. |
| `I01` | **Partially resolved** *(Requires source verification)* | Re-examined Phase 1 evidence: promoted **`UP`** to Tier 1 (`U72900UP2021OPC145273` confirmed in `phase-1-research-audit.md` §2). **Did NOT promote `TN`, `WB`, or `HR`** because the CINs cited for them in `phase-2-audit.md` do not exist in Phase 1 research/audit records (and `HR` is explicitly listed as unverified in `phase-1-research-audit.md` §4 item 5). Corrected all counts to disjoint **16 Tier 1 + 23 Tier 2 = 39 recognized baseline (+ 14 Tier 3 disputed = 53 catalogued)**. Promoting `TN`, `WB`, `HR` and remaining Tier 2 codes `REQUIRES SOURCE VERIFICATION` via `data.gov.in` CSV. |
| `I02` | **Resolved** | Documented production CSP strictly via static-host HTTP response headers (not `<meta>` for `frame-ancestors`), Vite dev HMR separation, zero inline React `style={{...}}` attributes, and system or self-hosted fonts only (no Google Fonts / third-party CDNs, no backend). |
| `I03` | **Resolved** | Updated `csvSerialize.ts` spec, `ADR-011`, and `EXP-01`–`EXP-05`: zero-dependency RFC-4180 CSV with 512-char `rawInput` cap (`... [truncated]`), formula neutralization for `=`, `+`, `-`, `@`, `\t`, `\r`, `\n` (including leading whitespace/CR/LF combinations) before serialization, `""` for absent LLPIN metadata, and leading UTF-8 BOM (`\uFEFF`) with honest Excel platform-variance note. |
| `I04` | **Resolved** | Added Hard Error `CIN_INVALID_YEAR_ZERO` for `0000`, preserving `0001–1849` Warning, `1850–1955` Info, `1956+` pass, future IST year Error, and `OPC` `< 2014` Warning (boundary tests `HIS-00`–`HIS-05b`). |
| `I05` | **Partially resolved** *(Requires source verification)* | Documented reproducible offline MoSPI NIC-2008 extraction (`nic_2008_17apr09.pdf`), provenance header, PDF errata investigation protocol (noting observed typos `20203`, `88230`, `95494`), and `referenceData.test.ts` integrity suite (`REF-28`) without claiming an unverified bundled count. Actual extraction & verification occur in Phase 3 (`REQUIRES SOURCE VERIFICATION`). |
| `I06` | **Resolved** | Added `BatchRunOptions` (`limits`, `nowMs`, `signal`, `onProgress`), `AbortError` cancellation + `App.tsx` `AbortController`/`runId` stale-run protection, `evaluatedIstYear`, `rawInputBytes`, and exhaustive 46-code `ValidationIssueCode` union standardized on `LLPIN_NORMALIZED_HYPHEN_INSERTED`. |
| `I07` | **Resolved** *(CSV-quote policy pending `ADR-009` sign-off)* | Specified single trailing `\n`/`\r\n` exclusion from `emptyEntryCount`, multiple trailing newline & interior empty-slot counting, safe `normalized` vs. `exact_raw` dedupe grouping, and keeping CSV-quoted values invalid via `INPUT_QUOTED_CSV_VALUE` (never stripping quotes; `INPUT_QUOTES_STRIPPED` not introduced). |
| `I08` | **Resolved** | Fixed all contradictory test assertions (`CIN-02`, `LLP-03`–`LLP-06`, `CHR-03`, `EMP-02`/`EMP-03`, `SEV-01`–`SEV-03`) and added boundary, Unicode dash, internal NBSP, space-before-BOM, reference-data integrity, CSV injection/BOM, cancellation, accessibility, and mobile UI (`UI-10`) tests. |
| `M01` | **Resolved** | Split pure `src/utils/csvSerialize.ts` from UI-only `src/utils/browserDownload.ts`. |
| `M02` | **Resolved** | Documented compact table/card labels (`Format Valid`, `Format Valid · Warnings`, `Invalid`) paired with full offline disclaimers in `DisclaimerBanner`, tooltips, `DecodedDetailDrawer`, and exports. |
| `M03` | **Resolved** | Documented `aria-live="polite"`, `role="dialog"` / `aria-modal="true"` / `Escape` close / focus restoration, `aria-pressed` filter cards, `<th scope="col">`, keyboard navigation, and mobile `<768px` sheet (`UI-07`, `UI-10`). |
| `M04` | **Resolved** | Labeled sample trigger **"Load Hypothetical Sample"** with dismissible active-sample fixture notice (`UI-02`). |
| `M05` | **Resolved** | Defined `wasNormalized(result)` as a pure derived helper (`normalizationActions.length > 0`) with no redundant stored state. |
| `M06` | **Requires user decision** | Centralized Approved, Proposed, Deferred, Requires User Approval, and Requires Source Verification statuses in `docs/architecture-decisions.md` Summary Index without marking open proposals as approved. |

---

### C. Remaining Decisions

1. **`ADR-002` (Core Stack):** Approve React + strict TypeScript + Vite + CSS Custom Properties / CSS Modules + Vitest / React Testing Library + ESLint / Prettier before Phase 3 initialization.
2. **`ADR-009` (Batch Limits & CSV Quotes):** Approve `262,144` UTF-8 byte complete-batch guard, `2,000`-entry token-boundary cap, `256`-char per-token guard, and rejecting CSV-quoted tokens via `INPUT_QUOTED_CSV_VALUE`.
3. **`ADR-012` (Icons & Strict Toggle):** Choose inline SVGs vs. `lucide-react`, and confirm omitting an optional strict-mode LLPIN hyphen toggle in v1.
4. **`ADR-013` (NIC-2008 Legacy Caveat Cutoff):** Choose between **(a)** provisional `incorporationYear <= 2008` (MoSPI Sept 2008 publication baseline), **(b)** wider `<= 2010` heuristic transition buffer, or **(c)** unconditional caveat on all NIC-2008 matches (noting MCA21's exact NIC-2004 → NIC-2008 cutover date `REQUIRES SOURCE VERIFICATION`).

*(External verification items not requiring an immediate product choice: live `data.gov.in` CSV corroboration of Tier 2 jurisdiction codes including `TN`/`WB`/`HR` (`I01`), and Phase 3 reproducible extraction/audit of `src/data/nic2008.json` from MoSPI `nic_2008_17apr09.pdf` (`I05`).)*

---

### D. Consistency Verification

**Yes — all four documents now agree across every shared contract.** Verified via complete re-read and automated cross-checks:
- Exact Step 0 + Steps 1–8 pipeline and Rules `8.1`–`8.7` match verbatim across all four files (zero leftover `Step 9`/`10`/`11`, `Rule 11.*`, `INPUT_QUOTES_STRIPPED`, `LLPIN_NORMALIZED_HYPHEN` typos, or `250 KB` conflicts).
- All **46** `ValidationIssueCode` members in `docs/architecture.md` match verbatim in `docs/validation-policy.md` and `docs/test-case-matrix.md` (46/46 exercised; 0 undefined codes).
- Jurisdiction counts (`16` Tier 1 + `23` Tier 2 = `39` baseline; `14` Tier 3 disputed), company-type tiers (`8` / `4` / `2`), `reference_catalog_match` for NIC-2008, year `0000` error, limits (`262,144` UTF-8 B / `2,000` entries / `256` chars), `BatchRunOptions` cancellation/progress contracts, CSV export rules, static-host HTTP CSP, and ADR approval statuses match everywhere.

---

### E. Scope Verification

Confirmed via workspace file inspection and `git status`:
- **No source code** was modified or created.
- **No dependencies** were installed and no package or configuration files were touched.
- **No new files or folders** were created.
- **`docs/phase-2-audit.md` is completely unchanged** (`43,799` bytes, original timestamp preserved), as are `docs/cin-format-research.md` and `docs/phase-1-research-audit.md`.
- **Phase 3 implementation has NOT started.**

---

### F. Next Step

Review and decide the four open approval gates (`ADR-002`, `ADR-009`, `ADR-012`, `ADR-013`) in [docs/architecture-decisions.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture-decisions.md) and confirm whether you would like to run the `data.gov.in` Tier 2 jurisdiction check before or during Phase 3. Once you approve the remaining gates and explicitly authorize Phase 3, we can lock those ADR statuses and begin implementation.

---

## Prompt 7 — User (2026-12-30T21:32:07Z)

# FileSure — Final Phase 2 Specification Reconciliation & Pre-Implementation Audit

## Context

We are developing FileSure CIN & LLPIN Checker (`filesure.in`).

Phase 1 research and product decisions are complete. Phase 2 architecture, validation policy, architecture decision records, and test-case matrix have been revised following an independent audit.

The following four documents are now the primary specifications:

1. `docs/architecture.md`
2. `docs/architecture-decisions.md`
3. `docs/validation-policy.md`
4. `docs/test-case-matrix.md`

Supporting authorities:

- `docs/cin-format-research.md`
- `docs/phase-1-research-audit.md`
- `docs/phase-2-audit.md`
- Official MoSPI NIC-2008 source PDF and any already documented source evidence.

Your task is to perform a **final cross-document consistency audit and make only necessary documentation corrections**.

This is still Phase 2. Phase 3 implementation has NOT been authorized.

---

## 1. Non-negotiable constraints

1. Do not create application source code.
2. Do not initialize `package.json`, install dependencies, or create a Vite/React application.
3. Do not begin Phase 3.
4. Do not reverse any of the five approved Phase 1 product decisions.
5. Do not silently approve decisions that are explicitly marked as requiring user approval.
6. Do not invent official MCA/MoSPI facts, source citations, reference codes, transition dates, or extraction results.
7. Preserve the privacy-first, client-side-only architecture.
8. Preserve the distinction between syntactic validation and live MCA registry verification.
9. Keep the architecture appropriately lightweight. Do not introduce unnecessary frameworks, services, or abstractions.
10. Do not rewrite entire documents unnecessarily. Prefer targeted corrections while preserving existing useful content.

The output must remain a documentation-only Phase 2 deliverable.

---

## 2. Inspect all four documents together

Do not audit each document independently.

Check whether the architecture, validation policy, ADRs and test matrix describe exactly the same behavior.

Pay particular attention to:

- TypeScript contracts and issue-code unions.
- Normalization ordering and normalization actions.
- Candidate classification versus final identifier classification.
- Malformed CIN/LLPIN routing.
- NIC classification and historical caveats.
- Jurisdiction and company-type provenance.
- Batch parsing and empty-slot counting.
- Batch size limits and truncation.
- Duplicate detection.
- Cancellation and progress reporting.
- CSV/JSON serialization.
- Accessibility and keyboard behavior.
- Privacy and CSP.
- User approval gates.

Create a findings table with:

`Finding ID | Severity | Documents Affected | Problem | Required Correction | Resolution Status`

Do not mark an item resolved merely because it has been discussed. Verify that the actual documents agree.

---

## 3. Specific issues requiring verification and correction

### A. LLPIN malformed-routing regexes

Inspect validation-policy.md §8.6 and every corresponding test.

The current regex alternatives appear to contain `\|` where the actual alternation operator `|` is required.

Correct the regular expressions and verify that the following cases route correctly:

- Two-letter prefix with four-digit serial.
- Four-letter prefix with four-digit serial.
- Three-letter prefix with three-digit serial.
- Three-letter prefix with five-digit serial.

Ensure policy, architecture and test expectations use identical behavior.

Do not introduce additional broad heuristics.

### B. Year 0000 and NIC legacy caveat

The current policy hard-rejects incorporation year `0000`.

However, the NIC legacy caveat uses a cutoff of `incorporationYear <= 2008`.

This can accidentally apply the NIC caveat to an invalid year-zero record.

Correct this explicitly:

- Year `0000` must produce `CIN_INVALID_YEAR_ZERO`.
- It must not produce `CIN_NIC_LEGACY_VERSION_CAVEAT`.
- Years `0001–2008` can follow the provisional legacy-caveat rule if ADR-013 is ultimately approved.
- Ensure OPC pre-2014 warnings also remain suppressed for year `0000`.

Update the test matrix accordingly.

### C. ADR-013 must remain an approval gate

ADR-013 currently recommends `incorporationYear <= 2008`.

The cutoff is based on the verified September 2008 MoSPI publication date, NOT a verified MCA implementation date.

Do not describe this as an official MCA transition date.

Keep the following distinction explicit:

- MoSPI NIC-2008 publication: September 2008.
- Exact MCA21 adoption/cutover date: not verified.
- `<= 2008`: provisional engineering recommendation.
- `<= 2010`: previously suggested engineering buffer, not an official date.
- Unconditional caveat: alternative policy.

The test matrix must not present the provisional cutoff as an already user-approved product decision.

If tests describe the provisional behavior, label those cases as conditional on ADR-013 approval.

Do not choose or approve the policy on the user's behalf.

### D. Quoted CSV candidate detection

Inspect validation-policy.md §8.1 and NRM-14/NRM-15.

The current policy says quoted canonical values receive `INPUT_QUOTED_CSV_VALUE`, but it does not fully define how the inner value is inspected for candidate classification.

Define a deterministic candidate-only probe.

Requirements:

- Preserve the original quoted raw input.
- Do not silently remove quotes or accept the value.
- Do not expose the inner value as a normalized accepted identifier.
- Recognize a canonical-looking quoted CIN or LLPIN as the corresponding `candidateType`.
- Keep final `identifierType` as `UNKNOWN`.
- Return `invalid` with `INPUT_QUOTED_CSV_VALUE`.
- Define whether the candidate-only probe performs ASCII uppercase or missing-hyphen recognition.
- Keep all behavior consistent with NRM-14 and NRM-15.

Do not broaden the probe beyond what is necessary.

### E. Normalization ordering

Compare validation-policy.md §4 with the normalization test cases.

Resolve the mismatch in NRM-06:

`AAA 1234`

The policy currently emits missing-hyphen and whitespace normalization diagnostics in a different order from the test matrix.

Choose one deterministic ordering and apply it everywhere.

Also clarify the ordering for:

- Outer ASCII whitespace.
- Leading BOM.
- Outer NBSP.
- Internal NBSP at the LLPIN separator.
- Unicode dash replacement.
- Separator whitespace.
- Missing hyphen insertion.

Specify whether repeated boundary-normalization actions are deduplic

---

### Assistant Response (Step 355, 2026-12-30T21:34:27Z)

I have completed the final cross-document reconciliation audit and applied targeted corrections to the four primary Phase 2 specification documents.

> **Note on your prompt:** Your message appeared to truncate mid-word at `Specify whether repeated boundary-normalization actions are deduplic` (end of Section 3E). I resolved Sections 2 and 3A–3E (including boundary-normalization deduplication) plus an additional contract clarity issue discovered during the full cross-document sweep. If there were additional items (`3F+`) below that cutoff, please share them and I will audit those as well.

---

### 1. Cross-Document Reconciliation Findings Table

| Finding ID | Severity | Documents Affected | Problem | Required Correction | Resolution Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `REC-01` *(3A)* | **Important** | [docs/validation-policy.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/validation-policy.md) (§8), [docs/test-case-matrix.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/test-case-matrix.md) (`LLP-03`–`LLP-06`) | Rules `8.6c` and `8.6d` escaped the alternation pipe as `\|` inside Markdown table cells (`^([A-Z]{2}\|[A-Z]{4})-[0-9]{4}$`, `^[A-Z]{3}-([0-9]{3}\|[0-9]{5})$`), which would match a literal `|` if copied verbatim into regex code. | Rewrote the table cells as explicit separate patterns (`^[A-Z]{2}-[0-9]{4}$` or `^[A-Z]{4}-[0-9]{4}$`; `^[A-Z]{3}-[0-9]{3}$` or `^[A-Z]{3}-[0-9]{5}$`) and added a fenced code block immediately beneath §8 showing the exact unescaped alternation regexes `^([A-Z]{2}|[A-Z]{4})-[0-9]{4}$` and `^[A-Z]{3}-([0-9]{3}|[0-9]{5})$`. Verified `LLP-03`–`LLP-06` match identically with no broader heuristics. | **Resolved** |
| `REC-02` *(3B)* | **Critical** | [docs/validation-policy.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/validation-policy.md) (§5.3, §5.5), [docs/architecture-decisions.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture-decisions.md) (`ADR-013`), [docs/test-case-matrix.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/test-case-matrix.md) (`HIS-00`, `HIS-00b`) | The provisional NIC legacy-caveat guard `incorporationYear <= 2008` inadvertently matched invalid year `0000`, contradicting `HIS-00`/`HIS-00b` which expect only `CIN_INVALID_YEAR_ZERO`. | Tightened the provisional guard everywhere to **`1 <= incorporationYear <= 2008`** and explicitly stated in §5.3, §5.5, `ADR-013`, `HIS-00`, and `HIS-00b` that year `0000` emits `CIN_INVALID_YEAR_ZERO` and **must suppress** both `CIN_NIC_LEGACY_VERSION_CAVEAT` and `CIN_OPC_PRE_2014_YEAR`. | **Resolved** |
| `REC-03` *(3C)* | **Important** | [docs/test-case-matrix.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/test-case-matrix.md) (`REF-25`–`REF-27`, `HIS-01`–`HIS-02d`, `UI-05`), [docs/architecture.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture.md) (§5.3, §10.2), [docs/validation-policy.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/validation-policy.md) (§5.3), [docs/architecture-decisions.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture-decisions.md) (`ADR-013`) | Cutoff-dependent tests asserted `CIN_NIC_LEGACY_VERSION_CAVEAT` for `1–2008` without marking those assertions conditional on `ADR-013` approval. | Marked every cutoff-dependent assertion in `test-case-matrix.md` and `architecture.md` explicitly as **`[Conditional on ADR-013]`**, separating unconditional rules (`verificationStatus === 'reference_catalog_match'`, never `'official_direct'`, `isPotentiallyStale === true`, year `0000` excluded) from the pending `ADR-013` choice. Kept all 5 distinctions explicit in `ADR-013` and `validation-policy.md` §5.3 (MoSPI Sept 2008 publication, unverified MCA21 cutover, `1–2008` provisional engineering recommendation, `<= 2010` previously suggested buffer, unconditional alternative). | **Resolved** *(policy choice remains open in `ADR-013`)* |
| `REC-04` *(3D)* | **Important** | [docs/validation-policy.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/validation-policy.md) (§8 Rule `8.1`), [docs/architecture.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture.md) (§5.2, §7), [docs/test-case-matrix.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/test-case-matrix.md) (`NRM-14`–`NRM-16`, `CHR-07`) | Rule `8.1` loosely referenced running "Steps 2–4" on the inner quoted value without defining exact probe boundaries or confirming that `normalizedInput` keeps its surrounding quotes. | Defined a deterministic, read-only **Candidate-Only Probe** on `inner = postStep3Token.slice(1, -1)` (after Step 3 ASCII uppercasing only): matches solely canonical CIN, canonical LLPIN, or 7-char missing-hyphen LLPIN (`^[A-Z]{3}[0-9]{4}$`) to set `candidateType`, does **not** strip inner whitespace/dashes or match arbitrary quoted text (`"hello"` → Rule `8.7` `UNKNOWN_IDENTIFIER_FORMAT`), preserves surrounding quotes in both `rawInput` and `normalizedInput`, and returns `identifierType: 'UNKNOWN'`, `status: 'invalid'`, `errors: ['INPUT_QUOTED_CSV_VALUE']`, `decoded: { kind: 'NONE' }`. Updated `NRM-14`/`NRM-15`, added `NRM-16` (`"\"aaa1234\""`), and added `"\"hello\""` to `CHR-07`. | **Resolved** |
| `REC-05` *(3E)* | **Important** | [docs/validation-policy.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/validation-policy.md) (§4.2), [docs/architecture.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture.md) (§5.2), [docs/test-case-matrix.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/test-case-matrix.md) (`NRM-06`, `NRM-11`–`NRM-13`, `NRM-17`) | `validation-policy.md` §4.2 Step 4 listed `LLPIN_NORMALIZED_HYPHEN_INSERTED` before `LLPIN_NORMALIZED_WHITESPACE`, contradicting `NRM-06` (`AAA 1234`); Step 2 also did not explicitly specify deduplication of repeated boundary-loop passes. | Established one deterministic canonical emission order with explicit per-token deduplication across Steps 2–4: (1) outer ASCII whitespace (`INPUT_TRIMMED`), (2) leading/outer BOM (`INPUT_BOM_STRIPPED`), (3) outer NBSP (`INPUT_NBSP_NORMALIZED`), (4) ASCII uppercase (`INPUT_UPPERCASED`), (5) internal LLPIN NBSP (`INPUT_NBSP_NORMALIZED`, deduplicated if emitted at #3), (6) Unicode dash (`LLPIN_NORMALIZED_UNICODE_DASH`), (7) separator whitespace (`LLPIN_NORMALIZED_WHITESPACE`), (8) missing hyphen (`LLPIN_NORMALIZED_HYPHEN_INSERTED`). Verified `NRM-06`, `NRM-11`, `NRM-12`, `NRM-13`, and added `NRM-17` (`" \uFEFF\u00A0AAA\u00A01234\u00A0 "`) testing combined boundary & NBSP deduplication. | **Resolved** |
| `REC-06` *(Audit Sweep)* | **Minor** | [docs/architecture.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture.md) (§5.2 `ValidationResult.normalizedInput`) | Comment for `ValidationResult.normalizedInput` described only canonical values and Step 1 `''`, omitting its exact contract on Step 5 (non-ASCII failure) and Rule `8.1` (quoted CSV failure). | Clarified `normalizedInput` across all exit paths: `''` at Step 1, post-Step-4 string (not used for dedupe since `dedupeBasis: 'exact_raw'`) at Step 5, and still-quoted post-Step-3 string (quotes preserved) at Rule `8.1`. | **Resolved** |

---

### 2. Automated Verification Summary

Confirmed across all four modified documents:
- **Regex escaped-pipe check (`validation-policy.md`):** 0 escaped `\|` characters inside regex patterns.
- **Unqualified `<= 2008` check (all 4 files):** 0 occurrences missing the `1 <=` lower bound.
- **Exhaustive `ValidationIssueCode` check:** All **46** defined codes in `docs/architecture.md` match verbatim across `docs/validation-policy.md` and `docs/test-case-matrix.md` (46/46 exercised; 0 undefined codes).
- **Other Section 2 axes verified consistent:** Candidate vs. final type separation, jurisdiction tiers (`16` Tier 1 / `23` Tier 2 / `14` Tier 3), company-type tiers (`8` / `4` / `2`), `262,144` UTF-8 bytes / `2,000` entries / `256`-char limits, `BatchRunOptions` (`AbortSignal`, `onProgress`, `nowMs`), CSV export safety (512-char cap, formula neutralization before RFC-4180, UTF-8 BOM, `""` for absent LLPIN metadata), static-host HTTP CSP, ARIA/keyboard/mobile requirements, and open approval gates (`ADR-002`, `ADR-009`, `ADR-012`, `ADR-013`).

---

### 3. Strict Phase 2 Scope Confirmation

Verified via workspace listing and `git status`:
- Only the four primary specification files were modified: [docs/architecture.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture.md), [docs/architecture-decisions.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture-decisions.md), [docs/validation-policy.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/validation-policy.md), and [docs/test-case-matrix.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/test-case-matrix.md).
- [docs/phase-2-audit.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/phase-2-audit.md) (`43,799` bytes), [docs/cin-format-research.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/cin-format-research.md), and [docs/phase-1-research-audit.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/phase-1-research-audit.md) remain completely untouched.
- Zero source files, `package.json`, dependencies, new files, or new folders were created; Phase 3 has **not** started.

---

### 4. Next Step

1. If your previous message had additional items after Section 3E (`deduplic...`), please paste the remainder so I can address them.
2. Otherwise, once you review and approve the four open ADR gates (`ADR-002`, `ADR-009`, `ADR-012`, `ADR-013`) in [docs/architecture-decisions.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/architecture-decisions.md) and explicitly authorize Phase 3, we are ready to move into implementation.

---

## Prompt 8 — User (2026-12-30T21:45:29Z)

# FileSure CIN & LLPIN Checker — Phase 3: Implementation

You are now the lead software engineer implementing **FileSure CIN & LLPIN Checker**, a privacy-first, client-side CIN and LLPIN structural validation application.

The project has completed Phase 1 research and Phase 2 architecture, validation policy, architecture decisions, and test planning.

**We are now starting actual implementation.**

## 1. Primary instruction

Use the existing project documentation as the source of truth:

- `docs/architecture.md`
- `docs/architecture-decisions.md`
- `docs/validation-policy.md`
- `docs/test-case-matrix.md`
- `docs/phase-1-research-audit.md`
- `docs/phase-2-audit.md` (if present)

Read these files before implementation.

Do not repeat the documentation audit.
Do not rewrite the architecture.
Do not create another planning-only phase.
Do not spend time producing lengthy explanations instead of implementing.

If a minor ambiguity is discovered, make the safest reasonable engineering decision, document it briefly, and continue.

If a genuine contradiction affects correctness, explain it and resolve it consistently with the validation policy and test matrix.

## 2. Confirmed implementation decisions

Treat the following as approved implementation decisions:

### ADR-002 — Technology stack

- React
- TypeScript with strict mode
- Vite
- CSS Modules and CSS variables
- Vitest
- React Testing Library
- user-event
- jest-dom
- ESLint
- Prettier

Do not introduce Redux, Zustand, Zod, Tailwind, or unnecessary dependencies.

### ADR-009 — Batch processing

Implement the documented limits:

- Maximum raw input: 262,144 UTF-8 bytes.
- Maximum processed entries: 2,000.
- Maximum token length: 256 characters.
- Chunk size: 250 entries.
- Synchronous processing for batches up to 500 entries.
- Chunked processing for larger batches.
- AbortSignal cancellation.
- Deterministic progress reporting.
- Never truncate raw input at arbitrary byte positions.
- Reject oversized raw input before parsing.

### ADR-012 — UI implementation

- Use small inline SVG icons where necessary.
- Do not introduce an icon dependency solely for decorative icons.
- Do not implement an optional strict-validation toggle in v1.

### ADR-013 — NIC legacy caveat

Implement the provisional cutoff:

`1 <= incorporationYear <= 2008`

For matching NIC-2008 classifications, display the historical classification caveat for applicable legacy CINs.

Keep this cutoff centralized in a named constant so it can be changed easily if stronger official evidence becomes available.

Do not describe the cutoff as an officially confirmed MCA rollout date.

## 3. Architecture and implementation constraints

Follow the layered architecture in `docs/architecture.md`.

Keep the validation engine independent of React and browser APIs.

Core validation functions must be deterministic and testable.

Use dependency injection for the IST clock.

Maintain the documented discriminated-union result types and exhaustive issue codes.

Do not use `any` to bypass TypeScript errors.

Do not silently suppress TypeScript, ESLint, or test failures.

Do not add live MCA requests or external validation APIs.

The application must work without sending user-entered identifiers to a server.

## 4. Implementation sequence

Implement the project in the following order. Actually create and modify source files.

### Milestone 1 — Project setup

1. Inspect the current repository structure.
2. Preserve existing useful files.
3. Initialize the Vite React TypeScript project if it does not already exist.
4. Configure TypeScript strict mode.
5. Configure Vitest and React Testing Library.
6. Configure ESLint and Prettier.
7. Create the directory structure specified in `architecture.md`.
8. Add useful npm scripts:
   - `dev`
   - `build`
   - `preview`
   - `test`
   - `test:watch`
   - `test:coverage`
   - `lint`
   - `typecheck`
   - `format`

Run the initial build and typecheck.

### Milestone 2 — Reference data

Implement the reference data layer.

This includes:

- Jurisdiction reference data and provenance.
- Official and secondary-unverified company-type classifications.
- NIC-2008 reference dataset.
- NIC lookup functionality.
- Reference-data integrity checks.

**Important NIC dataset requirement:**

Use the actual supplied MoSPI NIC-2008 source PDF.

Do not generate, invent, or manually fabricate NIC codes using an LLM.

Create a reproducible extraction process and record:

- Source document.
- Extraction method.
- Extracted subclass count.
- Duplicate checks.
- Missing or anomalous records.
- SHA-256 checksum.

The source-reported figure of 1,304 subclasses must not automatically be represented as the successfully extracted count. Verify the actual extraction.

If the source PDF is unavailable in the repository, identify this dependency clearly. Continue implementing the rest of the project without inventing reference data.

### Milestone 3 — Pure validation engine

Implement and test the core modules:

- `normalize`
- `parseBatchInput`
- `validateCin`
- `validateLlpin`
- `detectOutOfScope`
- `classifyMalformed`
- `classifySeverity`
- `nicLookup`
- `checkIdentifier`
- `checkBatch`
- Date and IST utilities
- Result formatting

Respect the exact normalization and validation pipeline in the documentation.

Important behaviours:

- CIN must follow the documented 21-character structure.
- LLPIN normalization must support the documented missing-hyphen and Unicode-dash cases.
- Do not silently remove unexpected CIN separators.
- Reject remaining non-ASCII/control characters.
- Do not falsely classify arbitrary text as CIN or LLPIN.
- Perform out-of-scope detection after canonical CIN/LLPIN validation fails.
- Preserve raw input.
- Track normalization actions.
- Keep structural validity separate from registry verification.
- Every result must clearly indicate `not_verified_offline`.

LLPIN decoded results must not contain CIN-specific state, incorporation-year, or industry fields.

Implement conservative malformed-input routing. Avoid aggressive length heuristics that misclassify arbitrary user input.

### Milestone 4 — Batch processing and exports

Implement:

- Mixed CIN/LLPIN batches.
- Delimiter handling.
- Empty input handling.
- Trailing newline behaviour.
- Duplicate detection.
- Fault isolation.
- Batch limits.
- Cancellation and progress reporting.
- Pagination-ready results.
- CSV serialization.
- JSON export.
- Clipboard formatting.

CSV export must:

- Follow RFC 4180 quoting rules.
- Neutralize spreadsheet formula injection.
- Handle dangerous prefixes including `=`, `+`, `-`, `@`, tabs, CR and LF, including whitespace-prefixed values.
- Include UTF-8 BOM.
- Apply the documented raw-input export length cap.
- Keep browser download functionality separate from pure serialization logic.

### Milestone 5 — React UI

Implement a complete, usable application.

Required components and behaviour include:

- Application header and navigation.
- Persistent offline-verification disclaimer.
- Identifier input area.
- Load Hypothetical Sample action.
- Validate Identifiers action.
- Empty state.
- Batch summary.
- Filterable results.
- Desktop results table.
- Mobile result cards.
- Pagination.
- Search/filter functionality.
- Decoded detail drawer.
- Copy functionality.
- CSV and JSON export.
- Progress display.
- Clear and cancellation functionality.

The UI must clearly distinguish:

- Format Valid
- Format Valid · Warnings
- Invalid
- Out of Scope

Never imply that structural validity means MCA registration or registry verification.

Use the accessibility requirements from the architecture and test matrix, including keyboard operation, focus management, ARIA states, and live feedback.

Use a clean, professional compliance-tool visual style. Prioritize readability, clear information hierarchy, responsive layouts, and usability over unnecessary animation or decoration.

### Milestone 6 — Automated tests

Implement the test suite described in `docs/test-case-matrix.md`.

Use the exact synthetic fixtures and expected issue codes defined in that document.

Cover:

- All CIN structural cases.
- All LLPIN structural cases.
- Normalization.
- Reference classifications.
- Historical and temporal cases.
- Empty inputs and delimiters.
- Invalid characters.
- Exact limits.
- Cancellation and progress.
- Duplicate detection.
- Mixed batches and fault isolation.
- Out-of-scope identifiers.
- Severity precedence.
- Export safety.
- UI accessibility and workflows.

Do not weaken expected assertions simply to make tests pass.

If a test expectation conflicts with the implemented specification, identify the exact conflict and resolve it deliberately.

**Do not claim that a test has passed unless it has actually been executed.**

## 5. Engineering quality requirements

- Keep modules small and focused.
- Prefer pure functions for validation.
- Avoid unnecessary abstraction.
- Avoid duplicated validation logic.
- Use meaningful TypeScript types.
- Keep reference data separate from validation rules.
- Keep UI components reusable.
- Handle errors gracefully.
- Do not leave placeholder implementations for core functionality.
- Do not hardcode fake successful validation results.
- Do not use real company identifiers as sample data.

The sample data must be clearly labelled hypothetical/synthetic.

## 6. Git and documentation

Preserve the existing documentation.

Update documentation only when implementation reveals a meaningful change.

Maintain a concise `README.md` covering:

- Project purpose.
- Features.
- Technology stack.
- Local setup.
- Available commands.
- Architecture overview.
- Offline verification limitations.
- Reference-data provenance.
- Testing instructions.

Do not create unnecessary documentation files.

Do not commit secrets, credentials, build artefacts, or dependency directories.

## 7. Execution workflow

Work in small, verifiable milestones.

After each milestone:

1. Summarize the files created or modified.
2. Run relevant tests.
3. Run typecheck and lint where applicable.
4. Fix failures before moving forward.
5. Report any genuine blockers.
6. Continue to the next milestone when the current one is stable.

Do not stop after generating a plan.

Do not ask me to approve every small implementation decision.

If a milestone is too large for one execution, complete the current milestone properly and continue from the next unfinished task in subsequent work.

## 8. Definition of done

The implementation is complete when:

- The application runs locally.
- Production build succeeds.
- TypeScript typecheck succeeds.
- Lint succeeds.
- Automated tests pass.
- CIN and LLPIN validation work according to the specification.
- Batch processing and cancellation work.
- Reference data is traceable and reproducible.
- CSV and JSON exports work safely.
- Responsive UI and accessibility requirements are implemented.
- Offline-verification

---

### Assistant Response (Step 529, 2026-12-30T22:03:14Z)

Running `typecheck`, `lint`, the full Vitest suite across all 14 test categories, and the production Vite build now; I will inspect and report results as soon as the run finishes.

---

### Assistant Response (Step 534, 2026-12-30T22:03:41Z)

Fixed the two non-null assertions in [src/tests/ui/App.test.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/tests/ui/App.test.tsx) and re-started `typecheck`, `lint`, `test`, and `build`; awaiting results.

---

### Assistant Response (Step 539, 2026-12-30T22:04:11Z)

All 82 unit tests passed on the first run; I added explicit React Testing Library `cleanup()` in `afterEach` for Vitest (`globals: false`) and re-started `typecheck`, `lint`, `test`, and `build`. Waiting for the run to complete.

---

### Assistant Response (Step 544, 2026-12-30T22:04:49Z)

Updated the two query selectors in [src/tests/ui/App.test.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/tests/ui/App.test.tsx) (`UI-04` dialog heading + normalized value, `UI-06` `Raw:` escaped text) and re-ran `typecheck`, `lint`, `test`, and `build`. Waiting for completion.

---

### Assistant Response (Step 550, 2026-12-30T22:05:31Z)

Running Prettier formatting followed by a final `lint`, `test`, and `git status` check. Waiting for completion.

---

### Assistant Response (Step 552, 2026-12-30T22:05:41Z)

Phase 3 implementation of **FileSure CIN & LLPIN Checker** is complete across all 6 milestones, with typecheck, ESLint, Prettier, all **88 automated tests**, and the production Vite build verified green.

---

### Milestone Summary

#### Milestone 1 — Project Setup
- Initialized React 19 + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) + Vite 6 + Vitest + React Testing Library + ESLint (flat config with `typescript-eslint`, `react-hooks`, `jsx-a11y`, plus custom rules banning `any`, `dangerouslySetInnerHTML`, inline `style={{}}`, and React/DOM imports inside pure domain modules) + Prettier.
- Created [package.json](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/package.json), [tsconfig.json](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/tsconfig.json), [tsconfig.app.json](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/tsconfig.app.json), [tsconfig.node.json](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/tsconfig.node.json), [vite.config.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/vite.config.ts), [eslint.config.js](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/eslint.config.js), [.prettierrc](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/.prettierrc), [.gitignore](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/.gitignore), and [index.html](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/index.html) with all required npm scripts (`dev`, `build`, `preview`, `test`, `test:watch`, `test:coverage`, `lint`, `typecheck`, `format`).

#### Milestone 2 — Reference Data & Reproducible MoSPI NIC-2008 Extraction
- Domain contracts: [src/types/reference.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/types/reference.ts), [src/types/decoded.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/types/decoded.ts), [src/types/validation.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/types/validation.ts) (discriminated-union payloads + exhaustive 46-code `ValidationIssueCode` union + literal `not_verified_offline`).
- Reference tables:
  - [src/data/jurisdictions.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/data/jurisdictions.ts): disjoint Tier 1 (`16` corroborated codes including `UP`), Tier 2 (`23` baseline secondary codes including `TN`, `WB`, `HR` pending live CSV audit), and Tier 3 (`14` disputed/transitional codes).
  - [src/data/companyTypes.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/data/companyTypes.ts): disjoint Corroborated (`8`), Secondary-Unverified (`4`: `FLC`, `ULT`, `ULL`, `GAP`), and Informal Aliases (`2`: `NPO`, `ULC`).
  - [scripts/extract-nic2008.py](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/scripts/extract-nic2008.py) → [src/data/nic2008.json](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/data/nic2008.json) & [src/data/nicLookup.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/data/nicLookup.ts): zero-dependency reproducible Python extractor parsing the official MoSPI `nic_2008_17apr09.pdf` (`SHA-256: bedd891d8ab05305e1fde4cf125fbbc2c42e58395070622a67d6329c56bd6d37`). Extracted **`1,290`** unique verified 5-digit sub-classes (`0` duplicates, `0` empty descriptions, vs. `1,304` reported in MoSPI Part I) and logged all `20` source-PDF printing anomalies transparently in `meta.hierarchyAnomalies`. Centralized `ADR-013` provisional cutoff (`1 <= incorporationYear <= 2008`, excluding `0000`) in `NIC_LEGACY_CAVEAT_MIN_YEAR` / `NIC_LEGACY_CAVEAT_MAX_YEAR`.

#### Milestone 3 — Pure Validation Engine (Zero React/DOM Imports)
- [src/utils/date.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/utils/date.ts) — Injectable IST (`UTC+05:30`) clock.
- [src/utils/normalize.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/utils/normalize.ts) — Steps 1–5 (256-char guard, deduplicated outer ASCII whitespace/BOM/NBSP loop, ASCII uppercase, anchored LLPIN normalization with explicit 5-dash allowlist & exact canonical warning order, remaining non-ASCII/control/zero-width rejection, derived `wasNormalized()`).
- [src/validators/validateCin.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/validators/validateCin.ts) — Canonical 21-char CIN decoding, `reference_catalog_match` provenance, `CIN_INVALID_YEAR_ZERO` (suppressing NIC legacy caveat & OPC warning), IST future-year check, pre-1850 warning, pre-1956 info, OPC `< 2014` warning, `L`+`PTC`/`OPC` warning, `99999`/`00000`/`000000` rules.
- [src/validators/validateLlpin.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/validators/validateLlpin.ts) — Canonical `AAA-NNNN` validation with opaque payload (no state, year, or industry fields) and `0000` zero-serial warning.
- [src/validators/detectOutOfScope.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/validators/detectOutOfScope.ts) — Step 7 post-canonical `PAN`, `GSTIN`, `DIN_DPIN`, `FCRN` heuristics.
- [src/validators/classifyMalformed.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/validators/classifyMalformed.ts) & [src/validators/classifySeverity.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/validators/classifySeverity.ts) — Conservative ordered Step 8 Rules `8.1`–`8.7` (including non-mutating Rule `8.1` CSV-quote candidate-only probe) and deterministic 3-state severity precedence.
- [src/services/checkIdentifier.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/services/checkIdentifier.ts) — Fault-isolated 8-step single-entry pipeline.

#### Milestone 4 — Batch Engine & Formula-Safe Exports
- [src/utils/parseBatchInput.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/utils/parseBatchInput.ts) — Step 0 UTF-8 byte guard (`262,144` bytes / `256 KiB`, complete-batch rejection via `RAW_INPUT_TOO_LARGE`, never slicing mid-token), Excel single trailing line-ending handling, delimiter split, empty-slot counter, and `2,000`-entry token-boundary cap.
- [src/services/checkBatch.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/services/checkBatch.ts) — Synchronous (`<= 500`) / chunked (`250`/chunk) execution with `AbortSignal` cancellation, `onProgress`, per-row fault isolation (`INTERNAL_VALIDATION_ERROR`), and safe deduplication (`normalized` vs. `exact_raw`).
- [src/utils/csvSerialize.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/utils/csvSerialize.ts), [src/utils/browserDownload.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/utils/browserDownload.ts), and [src/services/formatResults.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/services/formatResults.ts) — Pure RFC-4180 CSV with 512-char `rawInput` cap, pre-serialization formula neutralization (`=`, `+`, `-`, `@`, `\t`, `\r`, `\n` including whitespace-prefixed), empty `""` for absent LLPIN metadata, UTF-8 BOM (`\uFEFF`), JSON export, and plain-text clipboard formatting.

#### Milestone 5 — Accessible, Responsive React UI
- CSS design tokens & layout (system font stacks only, zero third-party CDNs, zero inline `style={{}}`): [src/styles/tokens.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/styles/tokens.css), [src/styles/global.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/styles/global.css), [src/styles/layout.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/styles/layout.css).
- Components & features: [src/App.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/App.tsx), [src/components/Icons.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/Icons.tsx) (inline SVGs per `ADR-012`), [src/components/DisclaimerBanner.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/DisclaimerBanner.tsx), [src/components/EmptyState.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/EmptyState.tsx), [src/components/CopyButton.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/CopyButton.tsx), [src/features/input/IdentifierInputPanel.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/input/IdentifierInputPanel.tsx) (with dismissible hypothetical-sample banner from [src/data/sampleBatch.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/data/sampleBatch.ts)), [src/features/summary/BatchSummaryBar.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/summary/BatchSummaryBar.tsx), [src/features/results/ResultsToolbar.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/ResultsToolbar.tsx), [src/features/results/ResultsTable.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/ResultsTable.tsx), [src/features/results/ResultCardList.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/ResultCardList.tsx), [src/features/results/PaginationControls.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/PaginationControls.tsx), and [src/features/results/DecodedDetailDrawer.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/DecodedDetailDrawer.tsx) (`role="dialog"`, `aria-modal="true"`, `Escape`-to-close, focus restoration).

#### Milestone 6 — Automated Test Suite & Documentation
- Implemented all 14 categories from `docs/test-case-matrix.md` across 5 test files:
  - [src/tests/unit/referenceData.test.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/tests/unit/referenceData.test.ts) (`4` tests)
  - [src/tests/unit/cinValidation.test.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/tests/unit/cinValidation.test.ts) (`42` tests)
  - [src/tests/unit/llpinAndNormalization.test.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/tests/unit/llpinAndNormalization.test.ts) (`27` tests)
  - [src/tests/unit/batchAndExport.test.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/tests/unit/batchAndExport.test.ts) (`9` tests)
  - [src/tests/ui/App.test.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/tests/ui/App.test.tsx) (`6` integration/a11y/XSS/cancellation tests)
- Created [README.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/README.md).

---

### Verification Results (Actual Commands Executed)

| Check | Command | Result |
| :--- | :--- | :--- |
| TypeScript strict check | `npm run typecheck` (`tsc -b --noEmit`) | **Passed** (0 errors) |
| ESLint (strict TS + React Hooks + jsx-a11y + pure-layer boundaries) | `npm run lint` (`eslint .`) | **Passed** (0 errors, 0 warnings) |
| Formatting | `npm run format` (`prettier --write .`) | **Passed** |
| Automated Tests (Unit + UI) | `npm run test` (`vitest run`) | **Passed — 5/5 files, 88/88 tests passed** |
| Production Build | `npm run build` (`tsc -b && vite build`) | **Passed** (`dist/index.html` 0.40 kB gz, CSS 4.22 kB gz, JS incl. bundled MoSPI NIC-2008 130.37 kB gz) |

To launch the app locally in your browser, run `npm run dev` (or `npm run preview` to inspect the production bundle).

---

## Prompt 9 — User (2026-12-31T11:09:51Z)

# FileSure CIN & LLPIN Checker — Phase 3: UI/UX Research, Design Audit & Visual Direction

## Project Context

We have successfully completed Phases 1 and 2 of the FileSure CIN & LLPIN Checker project.

The application is implemented using:

- React 19
- TypeScript (strict mode, `noUncheckedIndexedAccess`)
- Vite 6
- Vitest
- React Testing Library
- Custom CSS design tokens and stylesheets
- No third-party UI component library
- No external font/CDN dependencies

The application is a professional Indian corporate identifier validation tool supporting CIN and LLPIN identifiers.

It performs structural validation, reference-catalog matching, normalization, warnings, malformed-input classification, batch processing, deduplication, and safe exports.

IMPORTANT: This is an offline syntactic validation tool. It must never imply that an identifier has been verified against MCA's live registry.

### Current implementation

The application already contains:

- Persistent disclaimer banner.
- Empty state and hypothetical sample workflow.
- Identifier input panel.
- Batch summary cards.
- Results toolbar.
- Desktop results table.
- Mobile result cards.
- Pagination.
- Decoded detail drawer.
- Copy and export functionality.
- Accessible feedback announcements.
- Responsive layouts.
- Existing CSS design tokens.

The complete implementation is documented in README.md.

The test specifications are in:
`docs/test-case-matrix.md`

The project has passed:

| Verification | Result |
|---|---|
| TypeScript | Passed |
| ESLint | Passed |
| Prettier | Passed |
| Automated tests | 88/88 passed |
| Production build | Passed |

Treat the current implementation as a functioning baseline, not as something to rewrite.

---

# OBJECTIVE

Conduct a professional UI/UX audit and research modern design references before making visual improvements.

The objective is to make FileSure look like a polished, trustworthy, production-quality SaaS application rather than a generic student project or an AI-generated dashboard.

The interface should feel appropriate for:

- Company secretaries.
- Chartered accountants.
- Corporate legal professionals.
- Startup founders.
- Compliance teams.
- Students and general users.

Prioritize clarity, trust, usability, information hierarchy and professional visual design.

Do not sacrifice functionality or accessibility for aesthetics.

---

# TASK 1 — Inspect the Existing Application

Before changing anything, inspect the actual source code.

Review:

- `src/App.tsx`
- `src/styles/tokens.css`
- `src/styles/global.css`
- `src/styles/layout.css`
- All components under `src/components`
- All features under `src/features`
- Existing responsive behavior.
- Current UI integration tests.
- README.md.

Run the existing application and inspect its actual appearance.

Evaluate:

1. Visual hierarchy.
2. Typography.
3. Spacing consistency.
4. Color palette.
5. Component consistency.
6. Button hierarchy.
7. Input usability.
8. Results readability.
9. Summary cards.
10. Empty state.
11. Detail drawer.
12. Mobile experience.
13. Accessibility.
14. Overall professional appearance.

Identify both good decisions and weaknesses.

Do not assume the current implementation is bad simply because it needs refinement.

---

# TASK 2 — Research Real-World Design References

This is mandatory.

Research actual GitHub repositories and real-world websites that demonstrate excellent frontend design.

Do not rely exclusively on generic AI-generated design suggestions.

## GitHub repositories to investigate

Start with these projects and inspect their actual implementation, screenshots, component architecture and design decisions:

1. Tremor — https://github.com/tremorlabs/tremor
2. shadcn/ui — https://github.com/shadcn-ui/ui
3. Radix UI — https://github.com/radix-ui/primitives
4. Cal.com — https://github.com/calcom/cal.com
5. Linear — https://linear.app/
6. Vercel — https://vercel.com/
7. Stripe — https://stripe.com/
8. Resend — https://resend.com/

These are research references, not instructions to install their dependencies.

Also discover additional relevant GitHub repositories using these search themes:

- Modern SaaS dashboard design.
- Professional data tables.
- Accessible form interfaces.
- Enterprise admin dashboards.
- Responsive application layouts.
- Minimalist professional web applications.

Use GitHub repositories with actual implementation code and credible visual results.

For each relevant reference, document:

- What makes its design effective.
- Typography and spacing decisions.
- Navigation and layout patterns.
- Component styling.
- Interaction patterns.
- What FileSure could learn from it.
- What should NOT be copied.

Do not copy another product's identity or reproduce its entire interface.

## Design principles to investigate

Pay particular attention to:

- Linear's restrained visual hierarchy.
- Stripe's professional typography and information presentation.
- Vercel's clean layouts and contrast.
- shadcn/ui's component consistency.
- Tremor's data visualization and dashboard composition.
- Radix UI's accessibility and interaction behavior.

The final design should have its own coherent identity.

---

# TASK 3 — Establish FileSure's Visual Direction

Based on the audit and research, propose a cohesive visual direction.

The design should communicate:

- Trust.
- Precision.
- Professionalism.
- Technical reliability.
- Simplicity.

Avoid:

- Generic AI-generated dashboard aesthetics.
- Excessive gradients.
- Excessive glassmorphism.
- Randomly rounded cards everywhere.
- Excessive shadows.
- Unnecessary animations.
- Oversized headings.
- Excessive empty space.
- Unnecessary decorative illustrations.
- Too many colors.
- Unprofessional emoji usage.
- Overly colorful status indicators.

Prefer:

- Restrained colors.
- Consistent typography.
- Deliberate spacing.
- Clear visual hierarchy.
- Subtle borders.
- Carefully selected radii.
- Meaningful status colors.
- Consistent iconography.
- Clear primary and secondary actions.
- Well-designed responsive layouts.

Do not introduce an unnecessary dark mode unless the audit demonstrates a strong reason to support it.

## Design system improvements

Evaluate and improve existing design tokens for:

- Background colors.
- Surface colors.
- Primary text.
- Secondary text.
- Muted text.
- Borders.
- Primary action.
- Success.
- Warning.
- Error.
- Information.
- Typography scale.
- Font weights.
- Line heights.
- Spacing scale.
- Border radii.
- Shadows.
- Focus rings.
- Transition durations.

Use CSS custom properties and maintain a centralized design system.

Avoid introducing inline styles.

Do not introduce external font/CDN dependencies.

---

# TASK 4 — Evaluate Important UI Components

Create an improvement assessment for every major component.

## A. Application shell

Evaluate the overall page width, alignment, header, navigation (if applicable), content hierarchy and footer.

Avoid introducing navigation that has no real purpose.

## B. Disclaimer banner

This is a critical trust component.

It must clearly communicate that validation is syntactic and offline, and that MCA registry verification has not occurred.

Make it noticeable without making it visually overwhelming.

## C. Input panel

Improve:

- Textarea appearance.
- Placeholder readability.
- Input instructions.
- Primary validation action.
- Clear action.
- Sample loading action.
- Delimiter guidance.
- Hypothetical sample notice.
- Error and input-limit feedback.

The input panel should be immediately understandable to first-time users.

## D. Batch summary

Improve the visual hierarchy of:

- Total processed.
- Valid.
- Valid with warnings.
- Invalid.
- Duplicate information.

Ensure filter cards look interactive and provide clear active states.

## E. Results section

Improve:

- Table readability.
- Column spacing.
- Status indicators.
- Row hover states.
- Action buttons.
- Search and filtering.
- Pagination.
- Responsive result cards.

Do not make the table unnecessarily dense.

## F. Decoded detail drawer

This is one of the most important parts of the product.

Improve:

- Information grouping.
- Identifier presentation.
- Validation status.
- Error/warning/info messages.
- Normalized versus raw input.
- Reference provenance.
- Offline verification disclaimer.
- Copy actions.
- Close interaction.

Keep LLPIN decoding opaque. Never introduce CIN-only fields such as state, incorporation year or industry into LLPIN results.

## G. Empty state

Make it useful, clean and professional.

Do not populate fake results automatically.

## H. Mobile interface

Evaluate the experience at:

- 375px.
- 390px.
- 768px.
- 1024px.
- 1440px.

Check that tables/cards, input controls, banners, drawers and buttons work properly.

Maintain minimum 44px touch targets.

---

# TASK 5 — Produce a Concrete UI Improvement Plan

Before implementing visual changes, create:

`docs/ui-ux-audit.md`

It must include:

1. Current UI assessment.
2. Real-world design references researched.
3. GitHub repositories examined.
4. Design strengths.
5. Design weaknesses.
6. Proposed visual direction.
7. Design token changes.
8. Component-level improvement plan.
9. Mobile and accessibility improvements.
10. Prioritized implementation sequence.

Assign each improvement:

- P0: Critical usability or accessibility.
- P1: Major visual improvement.
- P2: Secondary refinement.
- P3: Optional polish.

For every recommendation, explain why it is needed.

Avoid recommending changes merely because they are trendy.

---

# TASK 6 — Implement the Approved Visual Direction

After completing the research and audit, implement the coherent visual improvements directly in the existing application.

Do not stop at a document or mockup.

However, do not perform an architectural rewrite.

Preserve:

- Existing component boundaries.
- Existing domain architecture.
- Existing validation engine.
- Existing data contracts.
- Existing normalization behavior.
- Existing reference data.
- Existing batch-processing behavior.
- Existing export logic.
- Existing accessibility behavior.

Prefer incremental improvements.

Refactor a component only when necessary for a clear UI/UX improvement.

Keep pure domain modules completely independent of React and the DOM.

Do not introduce unnecessary dependencies.

Do not use `dangerouslySetInnerHTML`.

Do not introduce inline `style={{}}`.

Do not use `any`.

Do not introduce external runtime font/CDN dependencies.

Do not replace existing functionality with static visual mockups.

---

# TASK 7 — Visual Verification and Regression Testing

After implementing changes:

1. Run the application.
2. Inspect the actual rendered interface.
3. Compare the result against the audit and chosen visual direction.
4. Test desktop and mobile layouts.
5. Test the input workflow.
6. Test batch validation.
7. Test result filtering.
8. Test pagination.
9. Test the detail drawer.
10. Test copy and export functionality.
11. Test keyboard navigation.
12. Test accessibility behavior.

Then execute:

`npm run typecheck`

`npm run lint`

`npm run test`

`npm run build`

All checks must pass.

If existing tests break, investigate and fix the regression rather than weakening or deleting tests.

Add UI tests when necessary to cover newly introduced behavior.

---

# DOCUMENTATION AND DELIVERABLES

Create or update:

1. `docs/ui-ux-audit.md`
   - Research findings, current-state audit and improvement plan.

2. `docs/design-system.md`
   - Final visual direction, design tokens, typography, spacing and component conventions.

3. Existing application source files.
   - Actual implemented visual improvements.

4. README.md
   - Update only if the actual application or documented functionality changes.

Provide a final milestone report containing:

- GitHub repositories researched.
- Real-world websites inspected.
- Major UI weaknesses discovered.
- Design decisions made.
- Components improved.
- Responsive improvements.
- Accessibility improvements.
- Files created or modified.
- Tests added.
- Actual command execution results.
- Remaining issues.

---

# IMPORTANT EXECUTION RULES

1. Research before implementation.
2. Inspect the actual UI rather than relying solely on source-code assumptions.
3. Make design decisions based on evidence.
4. Implement real improvements, not just documentation.
5. Preserve all existing business logic.
6. Do not invent features.
7. Do not add unnecessary dependencies.
8. Do not claim tests passed unless you actually executed them.
9. Do not weaken existing tests to accommodate visual changes.
10. Keep the application production-quality.

The ultimate goal is a distinctive, polished, professional FileSure interface that feels comparable in design quality to modern SaaS products while remaining lightweight, accessible and technically reliable.

Start by inspecting the existing application and researching the design references. Then proceed through the tasks in order.

---

### Assistant Response (Step 611, 2026-12-31T11:12:13Z)

I have started the live visual inspection of the current application across desktop, tablet, and mobile viewports (`1440px`, `1024px`, `768px`, `390px`, and `375px`). Waiting for the visual audit report before finalizing the UI/UX audit document and design system.

---

### Assistant Response (Step 664, 2026-12-31T11:18:32Z)

Running the full verification pipeline (`format`, `typecheck`, `lint`, `test`, and `build`) now. Waiting for it to complete.

---

### Assistant Response (Step 671, 2026-12-31T11:19:11Z)

Phase 3 UI/UX research, design audit, design-system documentation, and visual/accessibility implementation are complete. All pure domain logic, validation contracts, offline compliance boundaries (`not_verified_offline`), and LLPIN structural opacity remain untouched and verified.

---

## 1. GitHub Repositories Researched

- **Tremor** (`tremorlabs/tremor`) — Light-mode KPI card hierarchy, ring-inset semantic status badges, and uncluttered horizontal-divider analytical tables.
- **shadcn/ui** (`shadcn-ui/ui`) — Semantic CSS custom-property token architecture (`surface`, `border`, `ring`), uniform control heights, and layered keyboard focus rings.
- **Radix UI Primitives** (`radix-ui/primitives`) — WAI-ARIA `Dialog` focus trap (`Tab` / `Shift+Tab`), `aria-labelledby` + `aria-describedby`, `Escape` dismissal, background scroll lock, and trigger focus restoration.
- **Cal.com** (`calcom/cal.com`) — Calm light-mode B2B SaaS canvas/surface contrast and accessible form ergonomics.
- **TanStack Table** (`TanStack/table`) — Enterprise table column proportions, muted uppercase header bands, and integrated toolbar filtering.
- **Midday** (`midday-ai/midday`) — Light-mode financial ledger hairline borders (`1px`) and slide-over record inspection panels.
- **Dub** (`dubinc/dub`) — Clean SaaS toolbar grouping, leading search input icons, and border-first elevation without heavy drop shadows.

## 2. Real-World Websites Inspected

- **Stripe** (`stripe.com`) — Light-mode financial ledger trust, tabular monospace precision for identifiers/codes, and structured side-drawer inspection.
- **Linear** (`linear.app`) — Visual restraint ("quiet chrome"), monochrome foundation with a single accent, tight heading tracking, and keyboard-first shortcuts (`Ctrl+Enter` / `Escape`).
- **Vercel** (`vercel.com`) — Crisp hairline borders, unmistakable primary vs. secondary CTA hierarchy, and quiet posture indicators.
- **Resend** (`resend.com`) — Unambiguous status chips, clean technical diagnostic codes, and low-friction copy actions.

## 3. Major UI Weaknesses Discovered

1. **P0 Accessibility (`DecodedDetailDrawer`):** Missing keyboard `Tab` / `Shift+Tab` focus trap (focus could escape behind the modal backdrop), missing background body scroll lock, and missing `aria-describedby` linking the full offline-qualified validation status.
2. **P0 Mobile Ergonomics (`375px` / `390px`):** Sample-notice `Dismiss` button fell below the `44px` mobile touch-target floor; `ResultsToolbar` type-filter pills used non-wrapping `inline-flex` that crowded narrow phones; `BatchSummaryBar` `auto-fit` created orphan KPI rows at `768px`–`1024px`.
3. **P1 Visual Hierarchy:** Full-width bright blue `DisclaimerBanner` visually overpowered the workspace; dashed-border `EmptyState` looked like a file dropzone and competed with `IdentifierInputPanel`'s sample button.
4. **P1 Workflow & Scannability:** `IdentifierInputPanel` lacked a live estimated entry count and `Ctrl+Enter` submit shortcut; `DecodedDetailDrawer` buried Errors/Warnings below 6 stacked field cards and lacked a quick visual 21-character CIN positional anatomy readout; `ResultsToolbar` lacked a leading search icon and active filtered match count.

## 4. Design Decisions Made

- **Visual Direction ("Quiet Legal-Ledger Precision" — Light Mode):** Retained light mode for daytime legal/CA/compliance workflows; shifted to a calibrated cool-neutral palette (`#f7f8fa` canvas, `#ffffff` surfaces, `#f1f4f8` subtle bands, `#e3e8ef` `1px` hairlines) anchored by deep compliance navy (`#173459`).
- **WCAG 2.1 AA+ Verified Tokens:** Verified every foreground/background pair mathematically (`5.82:1` to `17.85:1` contrast); reserved semantic emerald/amber/crimson/slate-blue/violet strictly for validation status and diagnostics.
- **Zero Dependencies & Strict CSP Posture:** Preserved pure system sans + tabular monospace stacks, zero external fonts/CDNs, zero inline `style={{}}` attributes, and zero third-party UI/icon packages.

## 5. Components Improved

- **Application Shell & Tokens:** [tokens.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/styles/tokens.css), [global.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/styles/global.css), [layout.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/styles/layout.css), [App.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/App.tsx), [App.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/App.module.css) — Expanded typography/spacing/motion/focus tokens, themed `::selection` & `caret-color`, `prefers-reduced-motion` guard, subtle status dot in privacy pill, and native `<progress>` bar during chunked batch runs.
- **Disclaimer Banner:** [DisclaimerBanner.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/DisclaimerBanner.tsx) / [DisclaimerBanner.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/DisclaimerBanner.module.css) — Calm, authoritative neutral-slate compliance bar preserving full offline / `mca.gov.in` disclaimer copy.
- **Input Panel:** [IdentifierInputPanel.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/input/IdentifierInputPanel.tsx) / [IdentifierInputPanel.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/input/IdentifierInputPanel.module.css) — Live estimated entry count (`parseBatchInput`-aligned), amber approaching-limit and crimson over-limit states, `Ctrl+Enter` / `Cmd+Enter` submit shortcut with `<kbd>` hint, refined focus halo, and mobile `44px` dismiss target.
- **Empty State:** [EmptyState.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/EmptyState.tsx) / [EmptyState.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/EmptyState.module.css) — Replaced dashed box with hairline reference tiles displaying synthetic segmented CIN (`U · 62011 · DL · 2020 · PTC · 123456`) and opaque LLPIN (`AAA - 1234`) anatomy.
- **Batch Summary:** [BatchSummaryBar.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/summary/BatchSummaryBar.tsx) / [BatchSummaryBar.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/summary/BatchSummaryBar.module.css) — Status indicator dots, crisp active `aria-pressed="true"` states, and explicit `6`/`3`/`2` responsive grid tracks.
- **Results Toolbar, Table, Cards & Pagination:** [ResultsToolbar.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/ResultsToolbar.tsx), [ResultsTable.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/ResultsTable.tsx), [ResultCardList.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/ResultCardList.module.css), [PaginationControls.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/PaginationControls.module.css) — Leading `SearchIcon`, active filtered count pill (`X of Y shown`), right-aligned `#` and `Details` columns, tabular numerals, and responsive mobile controls.
- **Decoded Detail Drawer:** [DecodedDetailDrawer.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/DecodedDetailDrawer.tsx) / [DecodedDetailDrawer.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/DecodedDetailDrawer.module.css) — 6-segment CIN positional anatomy strip, 2-segment opaque LLPIN strip (zero state/year/NIC fields), Errors & Warnings surfaced above field breakdown, and full modal keyboard accessibility.

## 6. Responsive Improvements

- Explicit breakpoint-driven grids (`6` KPI cards `>=1024px`, `3` on `640px–1023px`, `2` on `<640px`), preventing orphan rows at `768px` and `1024px`.
- Mobile `<768px` `ResultsToolbar` switches type pills into a balanced `2×2` grid with `min-height: 44px`, full-width search input, and full-width/paired export buttons.
- Enforced `>=44px` mobile touch targets across all buttons, selects, dismiss controls, inspect cards, and bottom-sheet (`88dvh`) drawer close controls.

## 7. Accessibility Improvements

- Added native WAI-ARIA `Tab` / `Shift+Tab` keyboard focus trap inside `DecodedDetailDrawer`.
- Added CSS-class background scroll lock (`body.drawer-open`) while the detail drawer is open, cleaned up reliably on close/unmount.
- Added `aria-describedby` on the modal dialog pointing to the full offline-qualified validation status badge.
- Added `@media (prefers-reduced-motion: reduce)` rule disabling transitions and drawer animation.
- Added `Ctrl+Enter` / `Cmd+Enter` validation submission from the textarea.

## 8. Files Created or Modified

**Created:**
- [docs/ui-ux-audit.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/ui-ux-audit.md)
- [docs/design-system.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/design-system.md)

**Modified:**
- [src/styles/tokens.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/styles/tokens.css), [src/styles/global.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/styles/global.css), [src/styles/layout.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/styles/layout.css)
- [src/App.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/App.tsx), [src/App.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/App.module.css)
- [src/components/Icons.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/Icons.tsx), [src/components/Badge.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/Badge.module.css), [src/components/CopyButton.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/CopyButton.module.css)
- [src/components/DisclaimerBanner.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/DisclaimerBanner.tsx), [src/components/DisclaimerBanner.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/DisclaimerBanner.module.css)
- [src/components/EmptyState.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/EmptyState.tsx), [src/components/EmptyState.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/EmptyState.module.css)
- [src/features/input/IdentifierInputPanel.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/input/IdentifierInputPanel.tsx), [src/features/input/IdentifierInputPanel.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/input/IdentifierInputPanel.module.css)
- [src/features/summary/BatchSummaryBar.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/summary/BatchSummaryBar.tsx), [src/features/summary/BatchSummaryBar.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/summary/BatchSummaryBar.module.css)
- [src/features/results/ResultsToolbar.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/ResultsToolbar.tsx), [src/features/results/ResultsToolbar.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/ResultsToolbar.module.css)
- [src/features/results/ResultsTable.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/ResultsTable.tsx), [src/features/results/ResultsTable.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/ResultsTable.module.css)
- [src/features/results/ResultCardList.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/ResultCardList.module.css), [src/features/results/PaginationControls.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/PaginationControls.module.css)
- [src/features/results/DecodedDetailDrawer.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/DecodedDetailDrawer.tsx), [src/features/results/DecodedDetailDrawer.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/DecodedDetailDrawer.module.css)
- [src/tests/ui/App.test.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/tests/ui/App.test.tsx)
- [README.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/README.md)

## 9. Tests Added

Added `UI-11` in [src/tests/ui/App.test.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/tests/ui/App.test.tsx#L186-L234) verifying:
- Live entry count update before validation (`2 entries`).
- `Ctrl+Enter` keyboard validation trigger from the textarea.
- Active filtered result counter (`1 of 2 shown`) in `ResultsToolbar`.
- `CIN Positional Anatomy (21 Characters)` strip rendering, `aria-describedby` attribute, `body.drawer-open` scroll lock toggle, `Tab` / `Shift+Tab` modal focus trapping, and `Escape` close + trigger focus restoration.

## 10. Actual Command Execution Results

| Command | Result | Details |
| :--- | :--- | :--- |
| `npm.cmd run format` | **Passed** | Prettier formatted updated source files cleanly. |
| `npm.cmd run typecheck` | **Passed** | `tsc -b --noEmit` — 0 errors. |
| `npm.cmd run lint` | **Passed** | `eslint .` — 0 errors, 0 warnings (including `jsx-a11y`, zero `any`, zero inline `style={{}}`, and pure-domain import boundaries). |
| `npm.cmd run test` | **Passed** | Vitest — **5/5 test files, 89/89 tests passed** (0 weakened or skipped assertions). |
| `npm.cmd run build` | **Passed** | `tsc -b && vite build` — `dist/` built cleanly (`index.css` `6.02 kB` gzip, `index.js` `132.67 kB` gzip). |

## 11. Remaining Issues / Notes

- **Live Chrome DevTools Visual Capture Unavailable:** Connecting the browser subagent to Chrome DevTools failed with `ENOENT` on `DevToolsActivePort` because remote debugging is currently disabled in the host Chrome profile. You can run `npm.cmd run dev` locally and open `http://localhost:5173/` (or enable remote debugging at `chrome://inspect/#remote-debugging`) if you would like a live screenshot pass across `375px`–`1440px` viewports.

---

## Prompt 10 — User (2026-12-31T11:24:21Z)

# FileSure CIN & LLPIN Checker — Phase 4: Production Readiness, Security Audit & Comprehensive QA

## 1. Project Context

We have completed:

- Phase 1: Product Research and Requirements.
- Phase 2: Architecture and Technical Design.
- Phase 3: Complete Application Implementation.
- UI/UX Research, Design Audit and Visual Improvements.

The application uses:

- React 19
- TypeScript (strict mode)
- Vite 6
- Vitest
- React Testing Library
- Custom CSS design system
- Client-side validation and processing.

The project already implements:

- CIN validation.
- LLPIN validation.
- Conservative input normalization.
- NIC-2008 reference matching.
- Jurisdiction and company-type reference data.
- Historical and temporal validation.
- Batch validation.
- Duplicate detection.
- Cancellation of asynchronous batch processing.
- CSV and JSON exports.
- Formula injection protection.
- Responsive desktop and mobile interfaces.
- Accessible result drawer and interactive controls.

Previous baseline verification:

- TypeScript: Passed.
- ESLint: Passed.
- Prettier: Passed.
- Tests: 88/88 passed.
- Production build: Passed.

The UI/UX phase has also been completed.

Read the latest README.md and all relevant documentation before proceeding.

## 2. Objective

Perform a comprehensive production-readiness assessment.

The objective is to identify and fix issues that could affect real users after deployment.

This phase is NOT a redesign or architectural rewrite.

Preserve the existing visual identity and application architecture.

Prioritize correctness, reliability, security, accessibility, performance and cross-device compatibility.

Do not introduce unnecessary dependencies or features.

---

## 3. TASK 1 — Full Application Audit

Inspect the entire current codebase.

Review:

- Application entry points.
- Validation services.
- Batch processing.
- Input normalization.
- Reference data.
- Export functionality.
- React components.
- CSS design tokens.
- Responsive styles.
- Accessibility implementation.
- Automated tests.
- Documentation.

Check for:

1. Unused code and imports.
2. Dead components.
3. Unnecessary dependencies.
4. Incorrect error handling.
5. Unhandled promise rejections.
6. State synchronization issues.
7. Memory leaks.
8. Stale asynchronous operations.
9. Incorrect loading states.
10. Incorrect empty states.
11. Inconsistent user feedback.
12. Inaccurate validation or verification claims.

Document findings in:

`docs/production-readiness-audit.md`

Classify issues:

- P0: Critical.
- P1: High.
- P2: Medium.
- P3: Low.

Fix confirmed issues rather than merely documenting them.

## 4. TASK 2 — Validation Engine Reliability

Perform a deeper audit of the existing validation engine.

Pay special attention to:

### CIN

- Exact 21-character structural validation.
- Invalid segment classification.
- NIC lookup behavior.
- Legacy NIC caveats.
- Jurisdiction uncertainty.
- Company type provenance.
- Historical year handling.
- IST future-year detection.
- OPC pre-2014 warning.
- Zero NIC and serial handling.

### LLPIN

- Exact canonical format.
- Prefix validation.
- Serial validation.
- Missing-hyphen normalization.
- Unicode dash normalization.
- Zero serial warning.
- Opaque decoded payload.

### Normalization

Verify:

- ASCII whitespace.
- BOM.
- NBSP.
- Unicode dash allowlist.
- Uppercase conversion.
- Unexpected separators.
- Non-ASCII characters.
- Zero-width characters.
- CSV-quoted inputs.
- Maximum token length.

### Severity

Verify that:

- Errors produce invalid status.
- Warnings produce valid_with_warnings when no errors exist.
- Information messages do not downgrade valid status.
- All applicable issues are preserved.

Do not change established product decisions without documenting the reason and obtaining approval for material policy changes.

## 5. TASK 3 — Batch Processing Stress Testing

Test the batch engine with:

- 0 entries.
- 1 entry.
- 10 entries.
- 500 entries.
- 2,000 entries.
- More than 2,000 entries.
- Exactly 256 KiB input.
- Input exceeding 256 KiB.
- Multiple empty lines.
- Mixed delimiters.
- Duplicate valid identifiers.
- Duplicate malformed identifiers.
- Large malformed inputs.
- Mixed CIN and LLPIN entries.
- Out-of-scope identifiers.
- Cancellation during processing.
- Rapid repeated validation requests.

Verify:

- No stale results overwrite newer results.
- Cancellation behaves correctly.
- Progress reporting is deterministic.
- Input truncation is transparent.
- Fault isolation works.
- Duplicate grouping remains correct.
- UI remains responsive.

Do not silently discard entries or hide truncation information.

## 6. TASK 4 — Security Audit

Conduct a practical frontend security review.

### XSS protection

Test inputs such as:

- `<script>alert(1)</script>`
- `<img src=x onerror=alert(1)>`
- HTML-like strings.
- SVG-like payloads.
- Quoted input.
- Unicode homoglyphs.

Verify that all user-controlled values are rendered as inert text.

### CSV injection

Verify that dangerous spreadsheet formula prefixes remain neutralized.

Test:

- `=`
- `+`
- `-`
- `@`
- Tab.
- Carriage return.
- Line feed.
- Whitespace-prefixed formula payloads.

Verify correct escaping and RFC-4180 serialization.

### Browser-side security

Inspect:

- External links and their attributes.
- Clipboard handling.
- Download handling.
- User-controlled attributes.
- DOM manipulation.
- Dangerous HTML rendering.
- Accidental exposure of sensitive information.

Do not add unnecessary security dependencies.

Document security findings and fixes in:

`docs/security-audit.md`

## 7. TASK 5 — Accessibility Audit

Evaluate the complete application against WCAG 2.2 AA principles.

Inspect:

- Keyboard navigation.
- Focus visibility.
- Focus order.
- Semantic HTML.
- Heading hierarchy.
- Form labels.
- Input descriptions.
- Button names.
- ARIA attributes.
- Color contrast.
- Status communication.
- Screen reader announcements.
- Modal/drawer behavior.
- Escape handling.
- Focus restoration.
- Mobile touch targets.

Verify that status colors are not the only method of communicating validation outcomes.

Check the persistent offline disclaimer and ensure the distinction between syntactic validation and MCA registry verification remains clear.

Fix actual accessibility defects.

Document the findings in:

`docs/accessibility-audit.md`

## 8. TASK 6 — Cross-Device and Browser Testing

Run the actual application in a browser.

Do not rely exclusively on source-code inspection.

Test these viewport sizes:

| Device category | Width |
|---|---:|
| Small mobile | 320px |
| Standard mobile | 375px |
| Modern mobile | 390px |
| Large mobile | 430px |
| Tablet | 768px |
| Laptop | 1024px |
| Desktop | 1440px |
| Large desktop | 1920px |

Check:

- Horizontal overflow.
- Broken layouts.
- Clipped text.
- Overlapping elements.
- Unusable tables.
- Drawer positioning.
- Touch target sizes.
- Text readability.
- Button wrapping.
- Pagination.
- Long identifier rendering.
- Large batch rendering.

Where browser tooling is available, test Chromium, Firefox and WebKit.

If a browser is unavailable, document that limitation rather than claiming successful testing.

## 9. TASK 7 — Performance Audit

Inspect:

- Production JavaScript bundle.
- CSS bundle.
- Initial rendering.
- Unnecessary React re-renders.
- Large result lists.
- Batch processing responsiveness.
- Export performance.
- Reference data loading.
- Asset optimization.

Use Lighthouse or equivalent browser tooling where available.

Evaluate:

- Performance.
- Accessibility.
- Best Practices.
- SEO.

Do not blindly optimize or introduce virtualization.

Only implement changes when there is a measurable or clearly justified improvement.

Keep the application lightweight.

## 10. TASK 8 — Functional End-to-End Scenarios

Test these complete workflows:

### Scenario A: First-time visitor

1. Open the application.
2. Understand the disclaimer.
3. Inspect the empty state.
4. Enter a hypothetical CIN.
5. Validate.
6. Inspect the result.

### Scenario B: LLPIN normalization

1. Enter an LLPIN without a hyphen.
2. Validate.
3. Confirm the normalization warning.
4. Open its detail drawer.
5. Inspect raw and normalized values.

### Scenario C: Mixed batch

1. Enter multiple CIN and LLPIN identifiers.
2. Include duplicates.
3. Include malformed inputs.
4. Include an out-of-scope PAN.
5. Validate.
6. Filter the results.
7. Navigate between pages.
8. Inspect individual records.

### Scenario D: Export

1. Validate a mixed batch.
2. Export CSV.
3. Export JSON.
4. Copy formatted results.
5. Verify exported data and formula protection.

### Scenario E: Large batch

1. Enter more than 500 records.
2. Start validation.
3. Cancel during processing.
4. Start a new validation.
5. Confirm stale results never appear.

### Scenario F: Mobile

1. Open the application on a mobile viewport.
2. Validate a batch.
3. Inspect result cards.
4. Open the detail drawer.
5. Navigate using touch and keyboard where applicable.

Add automated E2E tests only if they materially improve coverage. Prefer the existing test infrastructure where practical.

## 11. TASK 9 — Regression Testing

After all changes, execute:

`npm run typecheck`

`npm run lint`

`npm run format`

`npm run test`

`npm run build`

Verify all commands actually pass.

Add tests for newly discovered defects.

Never delete or weaken tests simply to obtain a passing result.

Compare the final test coverage with the previous 88-test baseline.

## 12. TASK 10 — Deployment Readiness

Prepare the project for deployment without prematurely publishing it.

Inspect:

- Production build output.
- Vite configuration.
- Environment variable requirements.
- SPA routing and fallback requirements.
- Static asset paths.
- Production error handling.
- Browser compatibility.
- Metadata.
- Page title.
- Description.
- Favicon.
- Social sharing metadata.
- Robots and sitemap requirements where applicable.

Since FileSure is a client-side application, do not invent backend infrastructure or introduce a database.

Prepare a deployment guide:

`docs/deployment-guide.md`

Include:

- Recommended hosting configuration.
- Build command.
- Output directory.
- Deployment steps.
- Custom domain configuration.
- Post-deployment smoke tests.
- Rollback considerations.

Do not publish or change DNS without explicit approval.

## 13. Deliverables

Create or update:

1. `docs/production-readiness-audit.md`
2. `docs/security-audit.md`
3. `docs/accessibility-audit.md`
4. `docs/deployment-guide.md`
5. Existing automated test files where necessary.
6. Application source files only where actual fixes are required.

Provide a detailed final milestone report containing:

- Issues discovered.
- Severity of issues.
- Issues fixed.
- Validation engine findings.
- Security findings.
- Accessibility findings.
- Browser/device testing results.
- Performance findings.
- New tests added.
- Final test count.
- Actual verification command results.
- Remaining limitations.
- Deployment readiness assessment.

## 14. Strict Rules

- Do not rewrite the application.
- Do not change established validation policies casually.
- Do not introduce unnecessary dependencies.
- Do not compromise the existing UI design.
- Do not add fake registry verification.
- Do not remove existing functionality.
- Do not claim browser testing without actually performing it.
- Do not claim security or accessibility compliance without evidence.
- Do not deploy or modify DNS.
- Preserve the existing project structure wherever practical.

The goal is to establish that FileSure is genuinely ready for public deployment, not merely that its production build succeeds.

Start with the complete audit, then fix and verify issues systematically.

---

### Assistant Response (Step 747, 2026-12-31T11:27:57Z)

Running `format`, `typecheck`, `lint`, `test`, and `build` against the updated fixes and new Phase 4 stress/security/E2E tests. Waiting for completion.

---

### Assistant Response (Step 755, 2026-12-31T11:28:30Z)

Re-running the full verification pipeline (`format`, `typecheck`, `lint`, `test`, and `build`) after fixing the lint findings. Waiting for completion.

---

### Assistant Response (Step 760, 2026-12-31T11:29:19Z)

Re-running the full verification suite (`format`, `typecheck`, `lint`, `test`, and `build`). Waiting for completion.

---

### Assistant Response (Step 778, 2026-12-31T11:31:50Z)

Running the final QA verification gate (`format:check`, `typecheck`, `lint`, `test`, and `build`) after creating all four Phase 4 documentation deliverables. Waiting for completion.

---

### Assistant Response (Step 782, 2026-12-31T11:32:17Z)

Phase 4 production readiness, security audit, accessibility audit, stress/E2E QA, and deployment preparation are complete. No production deployment or DNS changes were executed.

---

## 1. Deliverables Created & Updated

**New Phase 4 Documentation:**
- [docs/production-readiness-audit.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/production-readiness-audit.md)
- [docs/security-audit.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/security-audit.md)
- [docs/accessibility-audit.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/accessibility-audit.md)
- [docs/deployment-guide.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/deployment-guide.md)

**New Source, Static & QA Files:**
- [src/components/ErrorBoundary.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/ErrorBoundary.tsx) / [ErrorBoundary.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/ErrorBoundary.module.css)
- [public/favicon.svg](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/public/favicon.svg) & [public/robots.txt](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/public/robots.txt)
- [src/tests/unit/productionReadiness.test.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/tests/unit/productionReadiness.test.ts)
- [src/tests/ui/ProductionScenarios.test.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/tests/ui/ProductionScenarios.test.tsx)

**Modified Source & Config Files:**
- [src/components/Badge.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/Badge.tsx) / [Badge.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/Badge.module.css), [src/components/CopyButton.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/CopyButton.tsx) / [CopyButton.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/components/CopyButton.module.css)
- [src/utils/browserDownload.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/utils/browserDownload.ts), [src/utils/csvSerialize.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/utils/csvSerialize.ts), [src/utils/parseBatchInput.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/utils/parseBatchInput.ts)
- [src/data/jurisdictions.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/data/jurisdictions.ts), [src/data/companyTypes.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/data/companyTypes.ts), [src/data/nicLookup.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/data/nicLookup.ts)
- [src/features/input/IdentifierInputPanel.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/input/IdentifierInputPanel.tsx), [src/features/results/DecodedDetailDrawer.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/DecodedDetailDrawer.tsx) / [DecodedDetailDrawer.module.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/DecodedDetailDrawer.module.css), [src/features/results/ResultsTable.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/features/results/ResultsTable.tsx)
- [src/App.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/App.tsx), [src/main.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/main.tsx), [src/styles/global.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/styles/global.css), [vite.config.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/vite.config.ts), [index.html](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/index.html)

---

## 2. Issues Discovered, Severity & Fixes Applied

| Severity | Issue | Fix Applied |
| :---: | :--- | :--- |
| **P0** | `DecodedDetailDrawer` rendered the 65-character full status string inside a `white-space: nowrap` `Badge`, causing horizontal overflow/clipping at `320px–430px` and inside the `560px` drawer. | Added `wrap` mode to `Badge` (`white-space: normal`), enabled `<Badge wrap>` in `DecodedDetailDrawer`, and added `word-break: break-word` to `.offlineTag`. |
| **P1** | `CopyButton` scheduled a `2000ms` reset `setTimeout` without clearing it on unmount or rapid re-clicks. | Stored timer ID in `resetTimerRef` with cleanup on unmount and prior-click cancellation. |
| **P1** | `browserDownload.ts` revoked `URL.createObjectURL` synchronously right after `anchor.click()`, causing async Blob download failures in Safari/WebKit and Firefox. | Deferred `URL.revokeObjectURL` by `1000ms` after click initiation (while revoking synchronously on throw). |
| **P1** | `App.tsx` silently swallowed non-`AbortError` exceptions in `handleValidate`, did not abort in-flight work on unmount, and `main.tsx` had no React `ErrorBoundary`. | Added `unexpectedError` alert feedback and unmount abort cleanup in `App.tsx`; wrapped `<App />` in zero-telemetry `ErrorBoundary`. |
| **P1** | Reference lookup helpers (`lookupJurisdiction`, `lookupCompanyType`, `lookupNic2008`) used unguarded bracket lookup (`map[code]`), allowing `Object.prototype` keys if called directly. | Added `Object.hasOwn(...)` guards to all three lookup helpers + unit regression tests. |
| **P1** | `FORMULA_INJECTION_REGEX` neutralized ASCII whitespace before `= + - @`, but missed NBSP (`\u00A0`) preceding formula triggers in raw inputs (e.g. `\u00A0=CMD()`). | Extended `FORMULA_INJECTION_REGEX` to `/^[ \t\r\n\u00A0]*[=+\-@\t\r\n]/`. |
| **P1** | Missing WCAG 2.4.1 skip-to-main-content link and narrow-mobile `CopyButton` flex width mismatch. | Added accessible `.skip-link` → `#main-content`, semantic `<section aria-label="Validation results table">`, and mobile full-width `CopyButton` wrapper. |
| **P2** | `IdentifierInputPanel` allocated up to `2,000` `ParsedTokenSlot` objects via `parseBatchInput` on every keystroke. | Added allocation-light single-pass `countBatchPreview` in `parseBatchInput.ts` (parity-verified). |
| **P2** | Monolithic `498 kB` JS bundle lacked cache splitting; `index.html` lacked favicon, OG/Twitter metadata, `<noscript>` notice, and `robots.txt`. | Added Vite `manualChunks` (`react-vendor`, `nic-2008-data`, `index`), `public/favicon.svg`, `public/robots.txt`, and full `index.html` metadata. |
| **P3** | `npm audit` reported 9 advisories strictly inside dev-only test tooling (`vitest@3`/`tinypool`/`jsdom@26`), while `npm audit --omit=dev` reported **0 vulnerabilities**. | Documented in [docs/security-audit.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/security-audit.md) for a follow-up dev-tooling upgrade PR. |

---

## 3. Audit Findings Summary

- **Validation Engine:** Confirmed exact CIN 21-char & LLPIN 8-char compliance, deterministic 8-step normalization order, NIC-2008 `1,290`-subclass lookup + centralized ADR-013 legacy caveat (`1 <= year <= 2008`, excluding year `0000`), disjoint jurisdiction/company-type tiers, IST (`UTC+05:30`) future-year boundary, LLPIN structural opacity, and strict severity precedence (`error > warning > valid`).
- **Security:** `0` production runtime vulnerabilities (`npm audit --omit=dev`); `0` `dangerouslySetInnerHTML` or inline `style={{}}` occurrences (ESLint-enforced); XSS/SVG/HTML/homoglyph payloads render strictly as inert text; CSV export neutralizes `=`, `+`, `-`, `@`, `\t`, `\r`, `\n` (including ASCII/NBSP whitespace-prefixed payloads) with RFC-4180 quoting and UTF-8 BOM; prototype lookup leakage eliminated.
- **Accessibility:** WCAG 2.2 AA verified across contrast ratios (`5.82:1`–`17.85:1`), non-color status icons/labels, skip link, `<th scope="col">`, `aria-live="polite"` announcements, `aria-pressed` filters, `Tab`/`Shift+Tab` modal focus trap + `Escape` + body scroll lock + focus restoration, `prefers-reduced-motion`, and `>=44px` mobile touch targets.
- **Performance:** `4,611` entries validated across `0/1/10/500/2,000/2,100`-entry stress batches in `130 ms` total; `countBatchPreview` runs in `3 ms`; production chunks split cleanly into `index-*.js` (`26.51 kB` gzip), `nic-2008-data-*.js` (`37.29 kB` gzip), `react-vendor-*.js` (`69.17 kB` gzip), and `index-*.css` (`6.21 kB` gzip).

---

## 4. New Tests Added & Final Test Count

- **Baseline:** `88` tests (`5` files).
- **Added (+12 tests):** `UI-11` in `App.test.tsx`, `7` stress/security/parity tests in [productionReadiness.test.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/tests/unit/productionReadiness.test.ts), and `4` end-to-end functional Scenario A–F & `ErrorBoundary` tests in [ProductionScenarios.test.tsx](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/tests/ui/ProductionScenarios.test.tsx).
- **Final Count:** **100 / 100 passed across 7 test files** (0 weakened or skipped assertions).

---

## 5. Actual Verification Command Results

| Command | Result | Details |
| :--- | :--- | :--- |
| `npm.cmd run format:check` | **Passed** | All matched files pass Prettier check. |
| `npm.cmd run typecheck` | **Passed** | `tsc -b --noEmit` — 0 errors. |
| `npm.cmd run lint` | **Passed** | `eslint .` — 0 errors, 0 warnings. |
| `npm.cmd run test` | **Passed** | Vitest — **7/7 files, 100/100 tests passed** (`8.99s`). |
| `npm.cmd run build` | **Passed** | `tsc -b && vite build` — `dist/` built cleanly (`1.10s`, includes `favicon.svg` & `robots.txt`). |
| `npm.cmd audit --omit=dev` | **Passed** | `found 0 vulnerabilities` in production runtime dependencies. |

---

## 6. Remaining Limitations & Deployment Readiness Assessment

- **Browser / Lighthouse Limitation (Explicitly Disclosed):** Live Chrome DevTools rendering was unavailable (`DevToolsActivePort` `ENOENT` because remote debugging is disabled in host Chrome), and Firefox, WebKit/Safari, and Lighthouse CLI were not present in this environment. No live multi-browser screenshot or Lighthouse score is claimed; a concrete post-deploy smoke checklist is documented in [docs/deployment-guide.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/deployment-guide.md).
- **Coverage Runner Sandbox Note:** `vitest run --coverage` hit a Windows sandbox `EPERM` when `@vitest/coverage-v8` resolved parent directories outside the workspace (`C:\Users\Avdhoot Shinde\package.json`).
- **Deployment Readiness Verdict:** **READY FOR PREVIEW DEPLOYMENT.** Upload `dist/` to Cloudflare Pages, Vercel, or Netlify with the HTTP security headers in `docs/deployment-guide.md`, complete the 5-minute manual Chromium/Firefox/Safari + Lighthouse smoke pass on the preview URL, and then approve production/DNS cutover.

---

## Prompt 11 — User (2026-12-31T11:35:34Z)

# FileSure — Prompt 09: Release Preparation & Preview Deployment

We have completed the following phases:

1. Project setup and tooling.
2. Reference data and reproducible MoSPI NIC-2008 extraction.
3. Pure CIN/LLPIN validation engine.
4. Batch processing and formula-safe exports.
5. Accessible, responsive React UI.
6. Automated testing and documentation.
7. UI/UX research, design improvements and visual refinement.
8. Production readiness, security, accessibility and comprehensive QA.

The latest verified status:

- TypeScript: Passed.
- ESLint: Passed, zero warnings.
- Prettier: Passed.
- Vitest: 100/100 tests passed across 7 files.
- Production build: Passed.
- Production dependency audit: 0 vulnerabilities.
- Security and accessibility audits documented.
- Deployment guide created at `docs/deployment-guide.md`.

The project has been declared READY FOR PREVIEW DEPLOYMENT.

## OBJECTIVE

Prepare FileSure for its first production-hosted preview deployment.

This phase must focus on release integrity, hosting configuration, deployment preparation and post-deployment verification.

Do not redesign the application or unnecessarily modify the completed validation engine.

## PHASE 1 — Repository and Release Audit

Before making changes:

1. Inspect the current repository and Git status.
2. Read:
   - `docs/deployment-guide.md`
   - `docs/production-readiness-audit.md`
   - `docs/security-audit.md`
   - `docs/accessibility-audit.md`
   - `README.md`
3. Verify that the documented deployment configuration matches the actual project.
4. Check package scripts, Node version requirements, Vite configuration and generated production artifacts.
5. Identify any inconsistencies between documentation and implementation.

Do not assume previous audit claims are still accurate without checking the current repository.

## PHASE 2 — Hosting Platform Evaluation

Evaluate these hosting platforms:

- Cloudflare Pages
- Vercel
- Netlify

Compare:

- Free-tier suitability.
- Static SPA hosting.
- Custom HTTP security headers.
- HTTPS and automatic TLS.
- Custom-domain support.
- Build configuration.
- Deployment previews.
- Rollback capabilities.
- Long-term maintenance.

Provide a recommendation with technical justification.

Prefer Cloudflare Pages if there are no project-specific reasons to choose another platform.

Do not create unnecessary configuration files for all three platforms.

## PHASE 3 — Release Configuration

After identifying the recommended hosting platform:

1. Verify the production build command.
2. Verify the output directory (`dist`).
3. Verify SPA fallback configuration.
4. Verify HTTP security headers.
5. Verify immutable asset caching and HTML cache behaviour.
6. Verify favicon, robots.txt and metadata.
7. Check that no development-only assets or secrets are included in the production build.
8. Check that CSP does not block legitimate application functionality.
9. Verify the zero-network privacy architecture remains intact.

Only introduce necessary configuration changes.

Do not weaken CSP or other security protections merely to make deployment succeed.

## PHASE 4 — Release Candidate Verification

Execute:

```bash
npm ci
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build
npm audit --omit=dev
```

Inspect the generated `dist/` directory.

Verify:

- All expected assets exist.
- No missing asset references.
- No unexpected environment-variable dependencies.
- No unexpected external requests.
- No broken application entry points.
- No accidental inclusion of development tooling.

Run `npm run preview` and verify the production build locally.

Do not claim browser verification unless actual browser testing has been performed.

## PHASE 5 — Preview Deployment Preparation

Prepare the repository for a temporary preview deployment.

If hosting authentication or account access is available, inspect the available deployment workflow.

Otherwise, provide exact manual deployment instructions.

IMPORTANT:

- Do not deploy to the production domain.
- Do not modify DNS records.
- Do not connect or change domain ownership.
- Do not enable production cutover.
- Do not make irreversible account or hosting changes.
- Do not claim a successful deployment without an actual deployed URL.

A preview deployment may only be initiated after the hosting platform and deployment action have been explicitly approved.

## PHASE 6 — Post-Deployment Verification Plan

Prepare a practical smoke-testing report for the eventual preview URL.

Cover:

1. Desktop layout.
2. Mobile responsiveness at 320px, 375px and 390px.
3. CIN validation.
4. LLPIN validation.
5. Batch validation.
6. Search and filtering.
7. Pagination.
8. CSV and JSON exports.
9. Clipboard functionality.
10. Drawer keyboard accessibility.
11. Formula-injection handling.
12. XSS-safe rendering.
13. CSP and HTTP response headers.
14. Zero-network privacy verification.
15. Browser console errors.
16. Lighthouse Performance, Accessibility, Best Practices and SEO.

Do not fabricate Lighthouse scores.

## PHASE 7 — Documentation

Create or update:

- `docs/release-readiness-report.md`
- `docs/preview-deployment-checklist.md`
- `docs/hosting-platform-decision.md`

Update README deployment instructions if necessary.

All findings must distinguish between:

- Verified.
- Not yet verified.
- Requires manual action.
- Blocked pending approval.

## PHASE 8 — Final Report

Provide:

1. Hosting platform recommendation.
2. Files created and modified.
3. Release configuration decisions.
4. Actual commands executed and results.
5. Build artifact verification.
6. Remaining risks.
7. Exact manual deployment instructions.
8. Next steps for preview deployment.
9. Explicit list of actions requiring my approval.

## STRICT RULES

- Preserve the completed validation architecture.
- Do not introduce a backend or database.
- Do not introduce unnecessary dependencies.
- Do not add third-party analytics or tracking.
- Preserve the zero-network privacy guarantee.
- Do not weaken security headers.
- Do not claim tests or browser checks that were not executed.
- Do not modify DNS.
- Do not deploy to production.
- Do not make changes outside the scope of release preparation without justification.

The goal is a thoroughly verified, reproducible release candidate that is ready for an approved preview deployment.

---

### Assistant Response (Step 815, 2026-12-31T11:47:01Z)

Clean `npm ci` installation is running from `package-lock.json`. Waiting for completion before executing the remaining release verification commands.

---

### Assistant Response (Step 821, 2026-12-31T11:47:36Z)

`npm audit --omit=dev` passed with `0` vulnerabilities. Waiting for `typecheck`, `lint`, `format:check`, `test`, and `build` to complete.

---

### Assistant Response (Step 847, 2026-12-31T11:50:14Z)

Confirming final `format:check`, `typecheck`, and `lint` pass after documentation updates. Waiting for completion.

---

### Assistant Response (Step 849, 2026-12-31T11:50:19Z)

Release candidate preparation for **FileSure CIN & LLPIN Checker (`v1.0.0`)** is complete and verified locally. No deployment, Git push, or DNS modification has been executed.

---

## 1. Hosting Platform Recommendation

**Recommended Platform:** **Cloudflare Pages** (detailed comparison in [docs/hosting-platform-decision.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/hosting-platform-decision.md)).

- **Commercial-Ready Free Tier:** Unlimited static bandwidth/requests for commercial sites (`filesure.in`), unlike Vercel Hobby's non-commercial restriction.
- **Minimal Configuration:** Single plain-text `public/_headers` file (emitted to `dist/_headers`) delivers strict CSP (`frame-ancestors 'none'`, `connect-src 'none'`), HSTS, COOP/CORP, and immutable `/assets/*` caching; native SPA fallback works automatically because `dist/` omits `404.html`.
- **Preview & Rollback Workflow:** Supports both instant Direct Upload previews of `dist/` and Git-connected branch previews (`*.pages.dev`) with one-click immutable rollbacks.

No configuration files were created for Vercel or Netlify.

---

## 2. Files Created and Modified

**Created:**
- [public/_headers](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/public/_headers) — Cloudflare Pages HTTP security headers & cache control rules.
- [.nvmrc](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/.nvmrc) — Pins Cloudflare Pages build runtime to Node `22` LTS.
- [docs/hosting-platform-decision.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/hosting-platform-decision.md) — Cloudflare Pages vs. Vercel vs. Netlify evaluation matrix.
- [docs/release-readiness-report.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/release-readiness-report.md) — Verified release audit & status matrix.
- [docs/preview-deployment-checklist.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/preview-deployment-checklist.md) — Manual preview deployment steps & 16-point smoke-test checklist.

**Modified:**
- [vite.config.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/vite.config.ts) — Added `build.modulePreload.polyfill: false`.
- [package.json](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/package.json) — Added `"engines": { "node": ">=20.19.0" }`.
- [docs/deployment-guide.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/deployment-guide.md) — Reconciled Node version note (`.nvmrc` `22`, locally verified on Node `v24.24.0`) and documented `dist/_headers`.
- [README.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/README.md) — Updated deployment/CSP pointer to the new release docs.

---

## 3. Release Configuration Decisions

1. **CSP Zero-Network Compatibility (`Verified`):** Static inspection of `dist/assets/index-*.js` caught a `fetch(s.href, o)` call injected by Vite's default `modulePreload.polyfill`, which would trigger CSP `connect-src 'none'` violations in browsers without native `<link rel="modulepreload">`. Disabling `build.modulePreload.polyfill` eliminated the only `fetch()` call in `dist/` without weakening CSP.
2. **Strict Edge Security Headers (`Verified in dist/_headers`):** Configured `Content-Security-Policy` (`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `Strict-Transport-Security`, `COOP`, and `CORP`.
3. **Cache Policy (`Verified in dist/_headers`):** `Cache-Control: public, max-age=31536000, immutable` for `/assets/*` and `Cache-Control: no-cache` for `/` and `/index.html`.
4. **SPA Fallback (`Verified`):** Omitted top-level `dist/404.html` so Cloudflare Pages natively serves `/index.html` (`200 OK`) for unknown routes.

---

## 4. Actual Commands Executed & Results

| Command | Result | Exact Summary |
| :--- | :---: | :--- |
| `npm.cmd ci` | **Passed** | `added 422 packages in 21s` cleanly from `package-lock.json` (after clearing orphaned local `vite` lock). |
| `npm.cmd run typecheck` | **Passed** | `tsc -b --noEmit` — `0` errors. |
| `npm.cmd run lint` | **Passed** | `eslint .` — `0` errors, `0` warnings. |
| `npm.cmd run format:check` | **Passed** | `All matched files use Prettier code style!`. |
| `npm.cmd run test` | **Passed** | Vitest — **7/7 files, 100/100 tests passed** (`9.35s`). |
| `npm.cmd run build` | **Passed** | `tsc -b && vite build` — `76 modules transformed`, built in `1.31s`. |
| `npm.cmd audit --omit=dev` | **Passed** | `found 0 vulnerabilities` in runtime dependencies (`react`, `react-dom`). |
| Local `vite preview` HTTP probe | **Passed** | `200 OK` on `/`, `/robots.txt`, `/favicon.svg`, `/nonexistent-spa-route` (SPA fallback), CSS, and all 3 JS chunks. |

---

## 5. Build Artifact Verification (`dist/`)

- **Emitted files (`Verified`):** `dist/index.html` (`1.84 kB` / `0.76 kB` gzip), `dist/_headers`, `dist/favicon.svg` (`397 B`), `dist/robots.txt` (`23 B`), `dist/assets/index-Bzovl8gV.css` (`38.16 kB` / `6.21 kB` gzip), `dist/assets/index-CTIlwf8s.js` (`98.04 kB` / `26.19 kB` gzip), `dist/assets/nic-2008-data-5fyL5AZn.js` (`178.84 kB` / `37.29 kB` gzip), and `dist/assets/react-vendor-CI6SGl1L.js` (`223.08 kB` / `69.17 kB` gzip).
- **Integrity & Privacy Checks (`Verified`):** All 5 `index.html` asset links resolve in `dist/`; `0` external `http(s)://` URLs in `index.html`; `fetch() = false`, `XMLHttpRequest = false`, `WebSocket = false`, `import.meta.env = false`, dev tooling (`vitest`/`testing-library`) = `false`, `.map` source maps = `false`, `dist/404.html` = `false`.

---

## 6. Remaining Risks & Unverified Items

- **Uncommitted Git Working Tree (`Requires manual action`):** `git status -s` shows all files are currently untracked (`??`) with zero commits (`origin` is `https://github.com/avdhoot67/CIN-Checker.git`). Git-connected preview deployment requires an initial commit and push first (or Direct Upload of `dist/`).
- **Live Browser, Header & Lighthouse Checks (`Not yet verified`):** Chrome DevTools remote debugging (`DevToolsActivePort`) is disabled locally and Firefox/WebKit/Lighthouse CLI are unavailable in this environment; live HTTP CSP headers (`_headers`), visual reflow at `320px/375px/390px`, and real Lighthouse scores must be verified on the deployed `*.pages.dev` preview URL.
- **Dev-Only Dependency Advisories (`Low / Non-Runtime`):** `npm audit` reports 9 advisories strictly inside dev-only `vitest@3`/`jsdom@26` test tooling (`0` vulnerabilities in shipped production dependencies).

---

## 7. Exact Manual Preview Deployment Instructions

*(No `wrangler`, `vercel`, or `netlify` CLI or hosting auth is configured locally.)*

- **Option A — Direct Upload (Fastest Isolated Preview):**
  1. Run `npm ci && npm run build` locally (already verified green).
  2. Open Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
  3. Create a preview project (e.g. `filesure-cin-checker-preview`), upload the `dist/` directory, and click **Deploy site**.
- **Option B — Git-Connected Preview:**
  1. Review files, create the initial Git commit, and push to `https://github.com/avdhoot67/CIN-Checker.git`.
  2. Open Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → select `avdhoot67/CIN-Checker`.
  3. Set build command `npm run build`, output directory `dist`, root `/`, and confirm Node `22` (auto-detected from `.nvmrc`).

---

## 8. Next Steps for Preview Deployment

1. Approve **Cloudflare Pages** as the hosting platform and choose **Option A (Direct Upload)** or **Option B (Git-Connected Preview)**.
2. Deploy to a temporary `*.pages.dev` preview URL only.
3. Execute the 16-point smoke checklist and record real Lighthouse scores in [docs/preview-deployment-checklist.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/preview-deployment-checklist.md).
4. Review the completed preview smoke report before considering any production or custom-domain cutover.

---

## 9. Explicit Actions Requiring Your Approval

1. **Hosting Platform Approval:** Confirm **Cloudflare Pages** (vs. Vercel or Netlify).
2. **Git Commit & Push:** Approve creating the initial Git commit and pushing to `origin` (`avdhoot67/CIN-Checker`) if using Git-connected builds.
3. **Preview Deployment Initiation:** Approve creating the Cloudflare Pages preview project and deploying `dist/` to a temporary `*.pages.dev` URL.
4. **Production & DNS Cutover (Separate Future Gate):** Explicitly blocked until the live preview URL passes all 16 smoke tests and Lighthouse checks.

---

## Prompt 12 — User (2026-12-31T11:58:09Z)

# FileSure — Hosting Strategy Revision: Vercel

We have reconsidered the hosting decision.

**New hosting decision: Vercel Hobby (free personal/non-commercial deployment).**

FileSure is currently an independent college/portfolio project. We are not affiliated with any existing FileSure company, and we are not integrating this application into any external company's website.

We do not need:
- filesure.in
- Any custom domain.
- DNS modifications.
- Cloudflare account configuration.
- Commercial hosting.
- Production client integration.

Our immediate objective is to deploy FileSure independently using a free Vercel deployment URL.

## Tasks

### 1. Inspect Existing Cloudflare Configuration

Review:
- `public/_headers`
- `docs/hosting-platform-decision.md`
- `docs/deployment-guide.md`
- `docs/release-readiness-report.md`
- `docs/preview-deployment-checklist.md`
- `vite.config.ts`
- `package.json`

### 2. Migrate Hosting Configuration

Prepare the project for Vercel:

- Create an appropriate `vercel.json`.
- Configure the Vite build command: `npm run build`.
- Configure output directory: `dist`.
- Configure SPA fallback routing.
- Transfer the existing security headers into Vercel's header configuration.
- Preserve CSP, HSTS, COOP, CORP and other applicable security headers.
- Preserve immutable caching for hashed assets.
- Preserve appropriate HTML cache behaviour.

Do not weaken security protections.

Remove Cloudflare-specific configuration if it is no longer needed. Do not leave conflicting hosting configurations.

### 3. Verify Production Compatibility

Run:

```bash
npm ci
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build
npm audit --omit=dev
```

Inspect the generated `dist/` directory.

Verify that:
- All assets resolve.
- SPA routing works.
- Security configuration is valid.
- Zero-network privacy remains intact.
- No development dependencies enter the production bundle.

### 4. Update Documentation

Update the hosting decision and deployment guides to reflect Vercel.

Remove outdated instructions suggesting that we need to connect filesure.in or modify external DNS.

Clearly document:
- Vercel account setup.
- GitHub repository connection.
- Build configuration.
- Deployment process.
- Preview URL verification.
- Rollback procedure.
- Free-tier limitations.

### 5. Deployment Approval Boundary

IMPORTANT:

Do not deploy automatically.

Do not connect my GitHub account, authorize third-party access, push commits, or modify remote repositories without explicit approval.

Prepare everything so I can deploy through the Vercel dashboard.

### 6. Final Report

Report:
1. Files created, modified and removed.
2. Hosting configuration changes.
3. Security header verification.
4. Actual test results.
5. Remaining limitations.
6. Exact steps to deploy through Vercel.
7. Expected deployment URL format (`*.vercel.app`).

Preserve all existing application functionality and validation logic.

The objective is a clean, secure, independently hosted Vercel deployment.

---

### Assistant Response (Step 873, 2026-12-31T11:59:50Z)

`vercel.json` syntax and all 7 security header rules validated cleanly. Waiting for `npm ci` to complete before running the full test, build, audit, and `dist/` verification suite.

---

### Assistant Response (Step 879, 2026-12-31T12:00:28Z)

`npm audit --omit=dev` passed with `0` vulnerabilities. Waiting for `typecheck`, `lint`, `format:check`, `test`, `build`, and the `dist/` + `vite preview` verification script to complete.

---

### Assistant Response (Step 883, 2026-12-31T12:00:57Z)

The hosting configuration and release documentation have been cleanly migrated from Cloudflare Pages to **Vercel Hobby (free personal/non-commercial deployment)**. No Git commits, pushes, account authorizations, or deployments were executed.

---

## 1. Files Created, Modified, and Removed

- **Created:**
  - [vercel.json](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/vercel.json) — Complete Vercel Vite build, SPA fallback rewrite, security headers, and asset caching configuration.
- **Removed:**
  - `public/_headers` (Cloudflare-specific header file removed; confirmed `dist/_headers` is no longer emitted).
- **Modified:**
  - [docs/hosting-platform-decision.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/hosting-platform-decision.md) — Revised decision to **Vercel Hobby** for independent portfolio/college hosting.
  - [docs/deployment-guide.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/deployment-guide.md) — Rewritten for Vercel Dashboard deployment, rollback, and Hobby free-tier limits (removed all `filesure.in` / DNS instructions).
  - [docs/release-readiness-report.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/release-readiness-report.md) — Updated for `vercel.json` and `*.vercel.app` verification gates.
  - [docs/preview-deployment-checklist.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/preview-deployment-checklist.md) — Updated manual steps and 16-point smoke checklist for `*.vercel.app`.
  - [docs/security-audit.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/security-audit.md) — Updated Section 6 to point directly to `vercel.json`.
  - [README.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/README.md) — Updated hosting & security-header summary to Vercel Hobby (`vercel.json`).

---

## 2. Hosting Configuration Changes

- **Single Platform Config (`vercel.json`):**
  - `framework: "vite"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`.
  - SPA fallback rewrite: `/(.*)` → `/index.html` (Vercel serves existing static files in `dist/` first before applying rewrites).
  - Caching rules: `/assets/(.*)` → `public, max-age=31536000, immutable`; `/` and `/index.html` → `no-cache`.
- **Preserved Build Runtime & Privacy Invariants:** Retained [.nvmrc](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/.nvmrc) (`22`), `package.json` `"engines": { "node": ">=20.19.0" }`, and `vite.config.ts` `build.modulePreload.polyfill: false` (ensuring zero `fetch()` calls under `connect-src 'none'`).

---

## 3. Security Header Verification (`vercel.json`)

All 7 production security headers were transferred intact without weakening any directive and verified via JSON parsing + Prettier:

- `Content-Security-Policy`: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`
- `X-Content-Type-Options`: `nosniff`
- `Referrer-Policy`: `no-referrer`
- `Permissions-Policy`: `camera=(), microphone=(), geolocation=(), payment=()`
- `Strict-Transport-Security`: `max-age=31536000; includeSubDomains`
- `Cross-Origin-Opener-Policy`: `same-origin`
- `Cross-Origin-Resource-Policy`: `same-origin`

---

## 4. Actual Verification Results

| Command / Check | Result | Measured Output |
| :--- | :---: | :--- |
| `npm.cmd ci` | **Passed** | `added 422 packages in 20s` cleanly from `package-lock.json`. |
| `npm.cmd run typecheck` | **Passed** | `tsc -b --noEmit` — `0` errors. |
| `npm.cmd run lint` | **Passed** | `eslint .` — `0` errors, `0` warnings. |
| `npm.cmd run format:check` | **Passed** | `All matched files use Prettier code style!` (including `vercel.json`). |
| `npm.cmd run test` | **Passed** | Vitest — **7/7 files, 100/100 tests passed** (`9.20s`). |
| `npm.cmd run build` | **Passed** | `76 modules transformed`, built in `1.12s` (`dist/` clean, zero `dist/_headers`). |
| `npm.cmd audit --omit=dev` | **Passed** | `found 0 vulnerabilities` in runtime dependencies (`react`, `react-dom`). |
| `dist/` privacy & asset audit | **Passed** | All 5 HTML asset refs exist; `External URLs = 0`; `fetch() = false`; `XHR/WS = false`; `Dev libs = false`. |
| Local `vite preview` probe | **Passed** | `200 OK` on `/`, `/robots.txt`, `/spa/deep/route` (SPA fallback), `/favicon.svg`, CSS, and all 3 JS chunks. |

---

## 5. Remaining Limitations

- **Uncommitted Local Workspace:** All project files remain untracked locally (`git status`); you must commit and push to GitHub before Vercel can import the repository.
- **Live Edge Header, Multi-Browser & Lighthouse Verification:** `vite preview` does not enforce `vercel.json` HTTP headers, and live Chrome DevTools / Firefox / WebKit / Lighthouse tooling is unavailable in this environment. Verify live CSP/caching headers, mobile `320px/375px/390px` layout, and Lighthouse scores directly on your deployed `*.vercel.app` URL using [docs/preview-deployment-checklist.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/preview-deployment-checklist.md).
- **Dev-Only Dependency Advisories:** `npm audit` notes 9 advisories strictly inside dev-only `vitest@3`/`jsdom@26` packages (`0` vulnerabilities in production dependencies).

---

## 6. Exact Steps to Deploy Through Vercel

1. **Commit and push your repository to GitHub:**
   ```bash
   git status
   git add .
   git commit -m "Initial release: FileSure CIN & LLPIN Checker v1.0.0"
   git push -u origin main
   ```
2. **Sign in to Vercel:** Go to https://vercel.com and sign in (or sign up for the free **Hobby** personal tier) using **Continue with GitHub**.
3. **Import Repository:** Click **Add New…** → **Project** → select **`avdhoot67/CIN-Checker`** → click **Import**.
4. **Confirm Build Settings** (auto-detected via `vercel.json`):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Root Directory:** `./`
   - **Environment Variables:** None
5. **Deploy:** Click **Deploy**.
6. **Run Post-Deployment Smoke Checks:** Open the deployed URL and verify the 16-point checklist in [docs/preview-deployment-checklist.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/preview-deployment-checklist.md).

---

## 7. Expected Deployment URL Format

- **Production Hobby URL:** `https://<project-name>.vercel.app` (for example, `https://filesure-cin-checker.vercel.app`)
- **Branch / PR Preview URLs:** `https://<project-name>-git-<branch>-<username>.vercel.app`

---

## Prompt 13 — User (2026-12-31T12:16:54Z)

can we change the commit name

---

### Assistant Response (Step 889, 2026-12-31T12:17:24Z)

Yes! Your latest commit is currently `4c7a7a1` (`A lot of changes`) and it is already synced with `origin/main`.

To rename it:
1. Amend the commit message locally (`git commit --amend -m "<new message>"`).
2. Update GitHub with `git push --force-with-lease origin main` *(since it's already pushed, rewriting the commit hash requires a force push—safe on a solo repo)*.

What commit message would you like to use? A few clean options:
- `Initial release: FileSure CIN & LLPIN Checker v1.0.0`
- `feat: implement FileSure CIN & LLPIN Checker with Vercel deployment config`
- `Release v1.0.0: client-side Indian CIN & LLPIN format validator and decoder`

Let me know your preferred message and whether you'd like me to run the amend + force-push for you.

---

## Prompt 14 — User (2026-12-31T12:41:44Z)

# FileSure — Final Release & Submission Audit

We have completed the implementation, production-readiness work, security review, automated testing and Vercel deployment of FileSure CIN & LLPIN Checker.

The project has already passed:
- TypeScript strict checks
- ESLint
- Prettier
- 100/100 automated tests across 7 test files
- Production build
- Production dependency audit (0 vulnerabilities)

The application is deployed on Vercel.

## Your task: Perform the final submission audit

This is an audit-only task. Do not modify application source code, introduce features, redesign components, change dependencies, or redeploy anything.

### 1. Repository audit
Inspect the actual repository and verify:
- README completeness
- Project structure
- Git status and commit history
- `.gitignore`
- No exposed secrets or credentials
- Correct build and deployment instructions

### 2. Documentation audit
Inspect existing documentation and identify:
- Missing documentation
- Contradictions between README and implementation
- Outdated deployment instructions
- Undocumented limitations
- Missing attribution or source references

Do not rewrite existing documents unnecessarily.

### 3. Live deployment verification
If browser access is available, inspect the deployed Vercel application.

Verify:
- Main page loads
- Core CIN and LLPIN validation workflows
- Batch validation
- Search, filtering and pagination
- CSV and JSON exports
- Detail drawer
- Responsive layouts

If browser access is unavailable, clearly distinguish unverified checks from successful checks. Do not claim that live testing occurred.

### 4. AI conversation documentation
Inspect the existing `ai-chats/` folder.

Identify:
- Missing ChatGPT conversations
- Missing Antigravity conversations
- Missing or incomplete Markdown transcripts
- Missing prompt log
- Whether transcripts contain complete, unedited user and assistant messages

Do not generate, reconstruct or fabricate previous conversations. Do not mark summaries as original transcripts.

If Antigravity conversation export is not available through the current interface, report the limitation and suggest a safe way to obtain the original conversation data.

### 5. Final submission requirements

The submission requires:
1. Public GitHub repository.
2. Working public Vercel deployment.
3. Complete AI conversations in Markdown under `ai-chats/`.
4. A 5–10 minute demonstration video.

Create or update only a final audit document:

`docs/final-submission-audit.md`

Include:
- Verified items
- Failed items
- Unverified items
- Remaining manual actions
- Exact submission links or placeholders
- Final readiness verdict

### 6. Final response

Provide a concise report with three categories:

**READY:** Verified and complete.

**PENDING:** Requires my manual action.

**BLOCKED:** Requires investigation or correction.

Do not make any changes outside the audit document. Do not deploy, push commits, modify DNS, or perform irreversible actions.

The goal is to establish whether FileSure is genuinely ready for submission, not to create another development milestone.

---

### Assistant Response (Step 904, 2026-12-31T12:43:05Z)

The final submission audit has been written to [docs/final-submission-audit.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/final-submission-audit.md). No application code, existing documentation, Git commits, or deployments were modified.

### READY (Verified and complete)
- **Clean Repository & Commit History:** Synced on `main...origin/main` (`a592ac6 Initial release: FileSure CIN & LLPIN Checker v1.0.0`) with zero exposed secrets, `.env` files, `node_modules/`, `dist/`, or `coverage/` tracked in Git.
- **Vercel Hosting & Security Config:** `vercel.json` (Vite build, `dist` output, SPA rewrite, all 7 security headers including `connect-src 'none'` and `frame-ancestors 'none'`, immutable `/assets/*` caching), `.nvmrc` (`22`), `public/favicon.svg`, `public/robots.txt`, and `vite.config.ts` (`modulePreload.polyfill: false`) are in place; deprecated Cloudflare `public/_headers` is removed.
- **Engineering Quality Gates (Verified on Commit `a592ac6`):** TypeScript strict (`0` errors), ESLint (`0` errors/warnings), Prettier (`format:check` passed), Vitest (`100/100` across 7 files), production build (`dist/` clean with zero `fetch`/`XHR`/`WebSocket` or dev libs), and `npm audit --omit=dev` (`0` vulnerabilities).

### PENDING (Requires your manual action)
- **Confirm Public GitHub Visibility:** Verify `https://github.com/avdhoot67/CIN-Checker` is set to **Public** (unverifiable offline).
- **Live Vercel Smoke & Lighthouse Check (Unverified):** No live `*.vercel.app` URL was provided in the repo and local Chrome DevTools remote debugging is unavailable (`DevToolsActivePort` `ENOENT`). Manually verify live page load, CIN/LLPIN/batch/filter/pagination/export/drawer workflows, `320px/375px/390px` mobile reflow, live HTTP CSP headers, zero-network DevTools check, and Lighthouse scores via [docs/preview-deployment-checklist.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/preview-deployment-checklist.md).
- **Record 5–10 Minute Demo Video:** Produce and host the walkthrough video (Submission Requirement #4).
- **Update `README.md` Submission Links & Final Push:** Add your live `*.vercel.app` URL, `ai-chats/` link, demo video link, `npm run format:check` script entry, and a short independent-project disclaimer, then commit and push (optionally adding `.vercel` to `.gitignore`).

### BLOCKED (Requires investigation or correction before submission)
- **`ai-chats/` Folder Is Empty (`0` files — Submission Requirement #3):** No ChatGPT transcripts, Antigravity transcripts, or prompt log exist in `ai-chats/` (and empty directories are not tracked on GitHub).
  - *Safe way to obtain original Antigravity transcripts:* Antigravity's UI has no one-click Markdown export, but the complete, unedited local JSONL transcript for this session exists at `C:\Users\Avdhoot Shinde\.gemini\antigravity\brain\be64be86-fd74-4dc1-8025-629653d92751\.system_generated\logs\transcript_full.jsonl`. Convert original `user` and `assistant` turns verbatim from `transcript_full.jsonl` into `ai-chats/*.md` (without summarizing or fabricating) alongside your native ChatGPT export (`Settings → Data Controls → Export Data`) and a prompt log (`ai-chats/README.md`).
- **24 Broken Local `file:///` Links Across 8 Public Docs:** `production-readiness-audit.md` (10), `release-readiness-report.md` (3), `security-audit.md` (3), `accessibility-audit.md` (2), `deployment-guide.md` (2), `hosting-platform-decision.md` (2), `design-system.md` (1), and `ui-ux-audit.md` (1) contain absolute local Windows `file:///c:/Users/Avdhoot%20Shinde/...` links that break on GitHub and expose your local username path. Convert these to relative Markdown links before final push.

---

## Prompt 15 — User (2026-12-31T12:55:54Z)

# FileSure — Final Release & Submission Audit

We have completed the implementation, production-readiness work, security review, automated testing and Vercel deployment of FileSure CIN & LLPIN Checker.

The project has already passed:
- TypeScript strict checks
- ESLint
- Prettier
- 100/100 automated tests across 7 test files
- Production build
- Production dependency audit (0 vulnerabilities)

The application is deployed on Vercel.

## Your task: Perform the final submission audit

This is an audit-only task. Do not modify application source code, introduce features, redesign components, change dependencies, or redeploy anything.

### 1. Repository audit
Inspect the actual repository and verify:
- README completeness
- Project structure
- Git status and commit history
- `.gitignore`
- No exposed secrets or credentials
- Correct build and deployment instructions

### 2. Documentation audit
Inspect existing documentation and identify:
- Missing documentation
- Contradictions between README and implementation
- Outdated deployment instructions
- Undocumented limitations
- Missing attribution or source references

Do not rewrite existing documents unnecessarily.

### 3. Live deployment verification
If browser access is available, inspect the deployed Vercel application.

Verify:
- Main page loads
- Core CIN and LLPIN validation workflows
- Batch validation
- Search, filtering and pagination
- CSV and JSON exports
- Detail drawer
- Responsive layouts

If browser access is unavailable, clearly distinguish unverified checks from successful checks. Do not claim that live testing occurred.

### 4. AI conversation documentation
Inspect the existing `ai-chats/` folder.

Identify:
- Missing Antigravity conversations
- Missing or incomplete Markdown transcripts
- Missing prompt log
- Whether transcripts contain complete, unedited user and assistant messages

Do not generate, reconstruct or fabricate previous conversations. Do not mark summaries as original transcripts.

If Antigravity conversation export is not available through the current interface, report the limitation and suggest a safe way to obtain the original conversation data.

### 5. Final submission requirements

The submission requires:
1. Public GitHub repository.
2. Working public Vercel deployment.
3. Complete AI conversations in Markdown under `ai-chats/`.
4. A 5–10 minute demonstration video.

Create or update only a final audit document:

`docs/final-submission-audit.md`

Include:
- Verified items
- Failed items
- Unverified items
- Remaining manual actions
- Exact submission links or placeholders
- Final readiness verdict

### 6. Final response

Provide a concise report with three categories:

**READY:** Verified and complete.

**PENDING:** Requires my manual action.

**BLOCKED:** Requires investigation or correction.

Do not make any changes outside the audit document. Do not deploy, push commits, modify DNS, or perform irreversible actions.

The goal is to establish whether FileSure is genuinely ready for submission, not to create another development milestone.

---

### Assistant Response (Step 912, 2026-12-31T12:56:27Z)

Updated [docs/final-submission-audit.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/final-submission-audit.md) with the re-verified audit results. No source code, existing docs, Git history, or deployments were modified.

### READY (Verified and complete)
- **Repository & Git State:** Clean release commit `a592ac6` (`Initial release: FileSure CIN & LLPIN Checker v1.0.0`) synced with `origin/main` (`https://github.com/avdhoot67/CIN-Checker.git`); zero secrets, `.env*`, `node_modules/`, `dist/`, or `coverage/` tracked in Git.
- **Vercel Configuration:** `vercel.json` (Vite build, `dist` output, SPA rewrite, all 7 security headers including `connect-src 'none'` and `frame-ancestors 'none'`, immutable `/assets/*` caching), `.nvmrc` (`22`), `public/favicon.svg`, `public/robots.txt`, and `vite.config.ts` (`modulePreload.polyfill: false`) are verified; deprecated Cloudflare `public/_headers` is removed.
- **Engineering Quality Gates (Verified on Commit `a592ac6`):** TypeScript strict (`0` errors), ESLint (`0` errors/warnings), Prettier (`format:check` passed), Vitest (`100/100` tests across 7 files), production build (`dist/` clean with zero `fetch`/`XHR`/`WebSocket` or dev libraries), and `npm audit --omit=dev` (`0` vulnerabilities).

### PENDING (Requires your manual action)
- **Confirm GitHub Repository Visibility:** Verify `https://github.com/avdhoot67/CIN-Checker` is set to **Public** (unverifiable offline).
- **Live Vercel Smoke & Lighthouse Verification (Unverified):** No live `*.vercel.app` URL is recorded in the repo and Chrome DevTools remote debugging is unavailable locally (`DevToolsActivePort` `ENOENT`). Execute the 16-point live check (desktop/mobile `320px/375px/390px`, CIN/LLPIN/batch/filter/pagination/export/drawer, live CSP headers, zero-network check, Lighthouse) using [docs/preview-deployment-checklist.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/preview-deployment-checklist.md).
- **Record 5–10 Minute Demo Video:** Produce and host the walkthrough video (Submission Requirement #4).
- **Update `README.md` & Push Final Submission Commit:** Add the live `*.vercel.app` URL, `ai-chats/` link, demo video link, `npm run format:check` script, and independent-project note (and optionally add `.vercel` to `.gitignore`).

### BLOCKED (Requires investigation or correction before submission)
- **`ai-chats/` Folder Is Empty (`0` files — Submission Requirement #3):** No Antigravity conversation transcripts or prompt log exist in `ai-chats/` (so `ai-chats/` is not tracked on GitHub).
  - *Safe extraction path:* Antigravity's UI has no built-in Markdown export button, but the complete, unedited local JSONL log exists at `C:\Users\Avdhoot Shinde\.gemini\antigravity\brain\be64be86-fd74-4dc1-8025-629653d92751\.system_generated\logs\transcript_full.jsonl`. Convert original `user` and `assistant` turns verbatim from `transcript_full.jsonl` (and any prior Antigravity sessions for this repo) into `ai-chats/*.md` without summarizing or fabricating, and add `ai-chats/README.md` as a prompt log.
- **24 Broken Local Absolute Links Across 8 Docs:** `production-readiness-audit.md` (10), `release-readiness-report.md` (3), `security-audit.md` (3), `accessibility-audit.md` (2), `deployment-guide.md` (2), `hosting-platform-decision.md` (2), `design-system.md` (1), and `ui-ux-audit.md` (1) contain absolute local Windows `file://` links that fail on GitHub and expose the local username path; replace them with relative Markdown links before final push.

---

### Assistant Response (Step 914, 2026-12-31T13:04:47Z)

It looks like you pasted the raw Antigravity JSONL transcript (which was truncated by the message size limit).

Since the complete local log is already on disk, would you like me to run a local script to export the original **visible user prompts and assistant replies** directly into clean, unedited Markdown under `ai-chats/` (along with an `ai-chats/README.md` prompt log, excluding internal system/tool-call noise)?

If you'd also like me to clean up the remaining submission items in the same pass, just reply with:
1. Confirmation to export `ai-chats/` from the local transcript log.
2. Confirmation to replace the 24 local `file://` links in `docs/*.md` with relative GitHub links.
3. Your live `*.vercel.app` URL (and demo video URL, if ready) so I can add them to `README.md`.

---

## Prompt 16 — User (2026-12-31T14:04:14Z)

Yes do all 123 stepsmentioned above and https://cin-checker-jet-chi.vercel.app/ is the live link

---

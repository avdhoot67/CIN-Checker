# Phase 2 — Architecture, Validation & Test Strategy Audit

> **Project:** FileSure CIN & LLPIN Checker (`filesure.in`)  
> **Audit Date:** 31 December 2026  
> **Role:** Independent Architecture, Security, QA & Product Review  
> **Preservation Guarantee:** All existing Phase 1 and Phase 2 documents remain untouched. No source code, packages, or other files were created.

---

## 1. Audit Scope and Methodology

### 1.1 Documents Audited
- `docs/architecture.md` (479 lines)
- `docs/architecture-decisions.md` (182 lines)
- `docs/validation-policy.md` (219 lines)
- `docs/test-case-matrix.md` (193 lines)
- Cross-referenced against Phase 1 deliverables (`docs/cin-format-research.md`, `docs/phase-1-research-audit.md`) and directly inspected official MoSPI **NIC-2008** documentation (`nic_2008_17apr09.pdf`, Broad Structure pp. 14–24).

### 1.2 Evaluation Axes & Evidence Discipline
Every design decision was independently challenged across seven dimensions:
1. **Architecture** — stack fit, module boundaries, dependency graph, missing contracts, and over-engineering risk.
2. **CIN & LLPIN Validation** — regexes, normalization ordering, false positives/negatives, decoding soundness, and syntax-vs.-MCA verification boundaries.
3. **Reference Data** — jurisdiction tiers, company-type tiers, NIC-2008 legacy collisions, and dataset integrity.
4. **Batch Processing** — delimiters, empty entries, deduplication, fault isolation, limits, and chunking/pagination.
5. **Security & Privacy** — XSS, CSV formula injection, clipboard/export safety, CSP feasibility, and dependency risks.
6. **Testing** — test matrix completeness, determinism, policy alignment, and edge cases.
7. **Product & UX** — status copy, accessibility, responsive layout, and false-confidence risks.

Throughout this audit, **verified technical facts** (directly inspected government PDFs, W3C/OWASP/RFC standards, and exact text in the project docs) are explicitly separated from **engineering assumptions** and **recommendations**.

---

## 2. Executive Summary

### 2.1 Overall Verdict
**Conditionally Ready — Hold Phase 3 implementation until 4 Critical and 8 Important specification gaps are resolved.**

The core architectural direction is **genuinely strong and appropriately scoped** for a production-grade `filesure.in` tool:
- **Sound areas (no changes needed):**
  - **Technology stack:** React + strict TypeScript + Vite + CSS Custom Properties / CSS Modules + Vitest / React Testing Library, rejecting Redux/Zustand, Zod, PapaParse, and unnecessary backends.
  - **Module layering:** Pure, UI-independent domain layers (`types/`, `data/`, `utils/`, `validators/`, `services/`) with an acyclic top-down dependency graph enabling fast pure-Node Vitest unit tests.
  - **Type-level honesty:** Literal `registryVerificationStatus: 'not_verified_offline'` and structural omission of state/year/industry fields from `LlpinDecodedResult`.
  - **Severity & provenance architecture:** 3-state status (`valid`, `valid_with_warnings`, `invalid`), separate non-downgrading `infos`, explicit Category D exclusions, and split confirmed vs. secondary-unverified (`FLC`, `ULT`, `ULL`, `GAP`) company-type lists.
  - **Out-of-scope heuristics (`PAN`, `GSTIN`, `DIN_DPIN`, `FCRN`):** Lengths and patterns are mutually disjoint from CIN (21 chars) and LLPIN (7–8 chars).
  - **Core reliability patterns:** Per-row fault isolation, injectable IST (`UTC+05:30`) clock, and 50-row UI pagination.

### 2.2 Findings Summary

| Severity | Count | Key Themes |
| :--- | :---: | :--- |
| **CRITICAL** | **4** (`AUD-C01`–`AUD-C04`) | NIC-2008 misdecoding on pre-2009 legacy CINs; normalization & pipeline ordering contradictions; undefined malformed-input routing; raw-size guard ambiguity & mid-token truncation risk. |
| **IMPORTANT** | **8** (`AUD-I01`–`AUD-I08`) | Tier 1/2 jurisdiction misclassification (`UP`, `TN`, `WB`, `HR`); CSP vs. Vite/fonts feasibility; CSV export `\n` injection & Windows Excel UTF-8 BOM; year `0000` Warning instead of Error; `nic2008.json` extraction/integrity spec; async chunking race condition; batch delimiter/dedupe edge cases; contradictory test matrix expectations. |
| **MINOR** | **6** (`AUD-M01`–`AUD-M06`) | Pure vs. DOM split for `csvExport.ts`; compact table badge copy; explicit ARIA/keyboard drawer contracts; sample-data labeling; ADR gate alignment; `wasNormalized` consistency. |

---

## 3. Critical Findings

### `AUD-C01` — NIC-2008 Code-Collision Misdecoding Risk on Legacy Pre-2009 CINs
- **Severity:** `CRITICAL`
- **Relevant Document & Section:** `docs/validation-policy.md` §5.3; `docs/architecture.md` §5.2 (`CinDecodedResult.nicCode`)
- **Description:** When positions 2–6 of a CIN match an entry in `nic2008.json`, `validation-policy.md` §5.3 instructs the app to display the NIC-2008 Section, Division, and Sub-class description with `verificationStatus: 'official_direct'` and emits **no** legacy-version caveat — regardless of the company's incorporation year. An informational notice is emitted *only* when the code is absent from NIC-2008.
  - **Verified Technical Fact (Directly Inspected MoSPI `nic_2008_17apr09.pdf`, pp. 15–23):** NIC-2008 reassigned major 2-digit divisions compared to NIC-2004/1998:
    - Division `22`: Publishing (NIC-2004) → **Manufacture of rubber and plastics products** (NIC-2008, p. 15).
    - Division `27`: Basic metals (NIC-2004) → **Manufacture of electrical equipment** (NIC-2008, p. 16).
    - Division `41`: Water supply (NIC-2004) → **Construction of buildings** (NIC-2008, p. 17).
    - Division `52`: Retail trade (NIC-2004) → **Warehousing and support activities for transportation** (NIC-2008, p. 19).
    - Division `72`: Computer & related activities (NIC-2004) → **Scientific research and development** (NIC-2008, p. 21; e.g., Group `722` = social sciences & humanities R&D).
    - Division `85`: Health & social work (NIC-2004) → **Education** (NIC-2008, p. 23).
- **Why It Matters:** A CA checking a legacy 1995 steel company (`27xxx`), a 2002 retail company (`52xxx`), a 2004 software company (`722xx`), or a 1981 company with `85xxx` would be shown a completely wrong industry stamped `official_direct`. This creates a **misleading legal/compliance conclusion** — the exact defect the project is engineered to avoid.
- **Recommended Correction:** Keep NIC-2008 bundled, and add a legacy-year caveat rule: whenever `incorporationYear <= 2010` *(engineering recommendation covering pre-NIC-2008 incorporations plus MCA's phased rollout after Sept 2008; exact MCA cutoff date is unverified)* and positions 2–6 match `nic2008.json`:
  1. Emit an **Informational Notice** (`CIN_NIC_LEGACY_VERSION_CAVEAT`) stating the code may originate from NIC-1998/2004 where numeric divisions carried different meanings.
  2. Qualify the displayed label/badge as *"NIC-2008 Reference Match (Legacy CIN — verify against NIC-1998/2004)"* instead of presenting an unqualified official match.
- **Requires Changing an Approved Decision?** **No.** Preserves Approved Decision 2 (bundle NIC-2008 and clearly communicate legacy NIC limitations).

---

### `AUD-C02` — Normalization & Validation Pipeline Ordering Contradictions Causing False Rejections
- **Severity:** `CRITICAL`
- **Relevant Document & Section:** `docs/architecture.md` §3 (`checkIdentifier.ts`), §5.1 (Mermaid Data-Flow Diagram); `docs/validation-policy.md` §4, §7
- **Description:** Two concrete ordering bugs exist across the specification:
  1. **Out-of-scope dispatch conflict:** `architecture.md` §3 and §5.1 place `detectOutOfScope` **before** `validateCin / validateLlpin`, whereas `validation-policy.md` §7 states: *"When a normalized token **fails** CIN/LLPIN validation, run `detectOutOfScope` heuristics."*
  2. **Unspecified normalization step order in `validation-policy.md` §4:**
     - If non-ASCII rejection (`INPUT_NON_ASCII_OR_CONTROL_CHAR`) runs before Unicode dash replacement, `AAA–1234` (`NRM-03`) and `AAA—1234` (`NRM-04`) are falsely rejected as `invalid`.
     - §4 limits Unicode dash replacement to *"pos. 4"* and NBSP cleanup to *"Outer non-breaking space."* Consequently, `"AAA – 1234"` (en-dash at **position 5**, not 4), `"AAA\u00A01234"` (internal NBSP from PDF/Word copy-paste), and `" \uFEFFAAA-1234"` (space before BOM) are falsely rejected as `INPUT_NON_ASCII_OR_CONTROL_CHAR`.
- **Why It Matters:** Breaks Approved Decision 1 on real-world copy-paste inputs from Microsoft Word, PDFs, and web tables, and creates conflicting instructions for Phase 3 developers.
- **Recommended Correction:** Specify a single deterministic **6-step token pipeline** across both `architecture.md` and `validation-policy.md`:
  1. Token length guard (`rawInput.length > 256` → immediate `INPUT_TOKEN_TOO_LONG` error).
  2. Loop-trim outer boundaries of ASCII whitespace (` `, `\t`, `\r`, `\n`), `\uFEFF` (BOM), and `\u00A0` (NBSP), recording distinct actions.
  3. Fold ASCII `a–z` → `A–Z`.
  4. Attempt LLPIN typographic/separator normalization if the token matches `^([A-Z]{3})[ \t\u00A0]*[-–—−‐‑]?[ \t\u00A0]*([0-9]{4})$` (mapping any allowlisted Unicode dash `[\u2010\u2011\u2013\u2014\u2212]` and internal whitespace/NBSP into canonical `$1-$2`, emitting specific normalization warnings).
  5. Check for any remaining non-ASCII or control characters (`[^\x20-\x7E]`) → `INPUT_NON_ASCII_OR_CONTROL_CHAR` (`error`).
  6. Validate canonical CIN (`length === 21` / CIN grammar) and canonical LLPIN (`^[A-Z]{3}-[0-9]{4}$`) **first**; only if both fail, invoke `detectOutOfScope`, and if that does not match, route to malformed diagnostics (`AUD-C03`).
- **Requires Changing an Approved Decision?** **No.** Strengthens Approved Decisions 1 and 5.

---

### `AUD-C03` — Undefined Malformed-Input Routing & Ambiguous Type Classification
- **Severity:** `CRITICAL`
- **Relevant Document & Section:** `docs/test-case-matrix.md` Cat. 1 (`CIN-03`–`CIN-12`) & Cat. 2 (`LLP-03`–`LLP-09`); `docs/validation-policy.md` §5.1, §6; `docs/architecture.md` §5.2
- **Description:** Neither `architecture.md` nor `validation-policy.md` defines how `checkIdentifier` decides whether a syntactically invalid string should produce `CIN_*` errors, `LLPIN_*` errors, or generic `UNKNOWN` errors. For example:
  - `CIN-03` (20 chars), `CIN-05` (`X62011DL2020PTC123456`), and `CIN-11` (`U 62011 DL 2020 PTC 123456`, 26 chars) all expect `CIN_*` error codes while returning `identifierType: 'UNKNOWN'`.
  - `LLP-03` through `LLP-06` list ambiguous slash-separated expectations (`LLPIN_INVALID_LENGTH / LLPIN_INVALID_PREFIX` and `LLPIN_INVALID_LENGTH / LLPIN_INVALID_SERIAL`) without defining which error code wins.
  - Arbitrary inputs like `HELLO` (5 chars) or `123456789012` (12 chars) have **no** defined error code at all in `validation-policy.md`.
- **Why It Matters:** Phase 3 engineers cannot implement `checkIdentifier` or pass `CIN-03..12` and `LLP-03..09` without inventing undocumented routing heuristics.
- **Recommended Correction:**
  1. Define an explicit, ordered **Malformed Candidate Routing Table** in `validation-policy.md`:
     - Contains internal spaces/hyphens and stripped string matches 21-char CIN regex → `CIN_UNEXPECTED_SEPARATOR`.
     - Exact length `21` (alphanumeric) → run all 6 CIN segment checks (emitting every failing `CIN_INVALID_*` code with exact `positionRange`).
     - Length `18–24` (alphanumeric) and starts with `L`/`U` or contains 4+ digits → `CIN_INVALID_LENGTH`.
     - Contains `-` (and length `5–11`, or multiple hyphens like `AAA--1234`) → run LLPIN separator/prefix/serial diagnostics (`LLPIN_INVALID_SEPARATOR_POSITION`, `LLPIN_INVALID_PREFIX`, `LLPIN_INVALID_SERIAL`, `LLPIN_INVALID_LENGTH` with clear precedence: separator check first, then prefix/serial, else length).
     - Otherwise → emit explicit `UNKNOWN_IDENTIFIER_FORMAT` explaining expected lengths (21-char CIN or 8-char `AAA-NNNN` LLPIN).
  2. Replace every `/` ambiguity in `test-case-matrix.md` with exact deterministic expected error codes.
- **Requires Changing an Approved Decision?** **No.**

---

### `AUD-C04` — Unspecified Raw-Size Guard Behavior (`250 KB` / `256 * 1024`) & Mid-Token Truncation Risk
- **Severity:** `CRITICAL`
- **Relevant Document & Section:** `docs/architecture.md` §5.2 (`BatchLimitConfig.maxRawBytes`, `BatchValidationResult`), §7; `docs/architecture-decisions.md` `ADR-009`; `docs/test-case-matrix.md` `LIM-05`
- **Description:**
  1. `architecture.md` §5.2 defines `maxRawBytes: number; // Default: 256 * 1024 (250 KB practical threshold)` — `256 * 1024` is **262,144 bytes (256 KiB)**, not 250 KB (`250,000` bytes).
  2. The spec does not define whether byte size is measured in UTF-8 bytes (`TextEncoder`) or UTF-16 code units (`string.length`), nor whether exceeding `maxRawBytes` **rejects the batch** or **slices the string**.
  3. `BatchValidationResult` has no `inputGuardError` field for `LIM-05` — only `wasInputTruncated` and `truncatedOverLimitCount` (which describe the `2,000`-entry cap).
- **Why It Matters:** Slicing a raw string at a byte/character offset risks cutting a 21-character CIN in half, turning a legitimate company identifier into a fabricated syntax error. Conversely, refusing oversized pastes without a typed error state leaves `LIM-05` unimplementable.
- **Recommended Correction:**
  1. Measure UTF-8 bytes deterministically using `new TextEncoder().encode(rawInput).length` (standard Web/Node API) and standardize the constant (`262_144` bytes = 256 KiB, or `250_000` bytes = 250 KB — pick one and use it everywhere).
  2. **Never slice raw text mid-token.** If `actualBytes > maxRawBytes`, abort before delimiter splitting and return a typed `inputGuardError: { code: 'RAW_INPUT_TOO_LARGE'; maxBytes: number; actualBytes: number; message: string }` with `entries: []`.
  3. Keep the `2,000`-entry cap as token-boundary truncation (after parsing whole tokens) with `wasInputTruncated: true` and `truncatedOverLimitCount`.
- **Requires Changing an Approved Decision?** **No** (refines proposed `ADR-009`, which is already flagged for user approval).

---

## 4. Important Findings

### `AUD-I01` — Tier 1 vs. Tier 2 Jurisdiction Misclassification & Count Error (`UP`, `TN`, `WB`, `HR`)
- **Severity:** `IMPORTANT`
- **Relevant Document & Section:** `docs/validation-policy.md` §5.4 vs. `docs/phase-1-research-audit.md` §2 & §4 item 5
- **Description:** `validation-policy.md` §5.4 labels Row 2 **`Tier 2 — Baseline Secondary (20 Smaller States/UTs)`**, yet lists **24 codes** — including four major states (**`UP`**, **`TN`**, **`WB`**, **`HR`**) for which real named company CINs were already corroborated in Phase 1 (`U72900UP2021OPC145273`, `U77304TN2005PTC056584`, `U27101WB1999PTC089387`, `U52291HR2023PTC116869`).
- **Why It Matters:** Showing a *"secondary baseline — awaiting live CSV audit"* provenance badge for companies registered in Uttar Pradesh, Tamil Nadu, West Bengal, or Haryana undermines trust among Indian CAs and directly contradicts the Phase 1 audit.
- **Recommended Correction:** Move `UP`, `TN`, `WB`, and `HR` into Tier 1 (`corroborated_real_entity`), yielding **19 Tier 1 codes** and the exact **20 Tier 2 codes** (`AN, AP, AR, AS, CH, DD, DN, GA, GJ, HP, JH, LD, MN, MP, MZ, NL, PB, RJ, SK, TR`) = **39 total recognized jurisdiction codes**.
- **Requires Changing an Approved Decision?** **No.**

---

### `AUD-I02` — CSP & Zero-Network Privacy Feasibility Gaps (`frame-ancestors`, Vite HMR, Web Fonts, Inline Styles)
- **Severity:** `IMPORTANT`
- **Relevant Document & Section:** `docs/architecture.md` §6.2, §8, §9; `docs/architecture-decisions.md` `ADR-001`
- **Description:** `architecture.md` §8 recommends `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`.
  - **Verified Technical Facts (W3C CSP Level 3, §6.6 / §7.7.1):**
    1. `frame-ancestors` is **ignored by browsers when delivered via `<meta http-equiv="Content-Security-Policy">`**; it is enforced only via an HTTP response header.
    2. `connect-src 'none'` breaks Vite's dev-server HMR WebSocket (`ws://localhost:*`) if placed in `index.html`.
    3. `style-src 'self'` blocks React inline `style={{ ... }}` attributes in strict CSP environments.
    4. Loading `Inter` or `JetBrains Mono` from Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`) violates both `font-src 'self'` and the zero-network privacy guarantee (leaking visitor IPs/referers).
- **Why It Matters:** Misconfigured CSP either breaks local development/UI rendering or silently degrades the advertised security/privacy posture in production.
- **Recommended Correction:** Document explicitly that:
  1. CSP is deployed as a **production HTTP response header** (not a `<meta>` tag in `index.html`).
  2. Fonts must be **system UI / monospace stacks or self-hosted WOFF2 assets** — zero third-party font CDNs.
  3. Production UI components must avoid inline `style={{ ... }}` attributes (use CSS Modules / CSS custom property classes instead).
- **Requires Changing an Approved Decision?** **No.**

---

### `AUD-I03` — CSV Export Edge Cases: `\n` Formula Injection, Windows Excel UTF-8 BOM, and Empty-Cell Placeholders
- **Severity:** `IMPORTANT`
- **Relevant Document & Section:** `docs/architecture.md` §8; `docs/architecture-decisions.md` `ADR-011`; `docs/test-case-matrix.md` `EXP-01`–`EXP-03`
- **Description:**
  1. **Missing `\n` trigger:** `architecture.md` §8 checks leading `=`, `+`, `-`, `@`, `\t`, `\r`, omitting `\n` (newline before a formula, e.g., `"\n=1+1"` — flagged by OWASP CSV Injection guidance).
  2. **Incorrect Excel UTF-8 claim:** `ADR-011` claims *"Excel opens UTF-8 CSV natively."* In reality, **Microsoft Excel on Windows defaults to Windows-1252 / ANSI when opening `.csv` files that lack a leading UTF-8 BOM (`\uFEFF`)**, mangling en-dashes (`–`), em-dashes (`—`), `₹`, and non-ASCII characters in exported `rawInput` cells.
  3. **Placeholder collision with `-`:** If any non-user column uses `"-"` for empty LLPIN metadata, neutralizing leading `-` turns it into `"'-"`.
  4. **Unbounded `rawInput` cell size:** Exporting an un-capped 50 KB malformed token directly into CSV/JSON creates huge unusable cells.
- **Why It Matters:** Target users (Indian CAs and compliance officers) predominantly open exported CSVs in Windows Excel.
- **Recommended Correction:**
  1. Check leading `^[ \t\r\n]*[=+\-@\t\r\n]` for formula neutralization across user-controlled text columns.
  2. Prefix exported CSV Blob content with UTF-8 BOM (`\uFEFF`) so Windows Excel decodes UTF-8 reliably.
  3. Export empty string `""` (never `"-"`) for absent LLPIN metadata columns.
  4. Cap exported `rawInput` cell length (e.g., `512` chars with `... [truncated]` suffix) when an adversarial oversized token is present.
- **Requires Changing an Approved Decision?** **No** (refines proposed `ADR-011`).

---

### `AUD-I04` — CIN Year `0000` Classified as Warning Instead of Hard Error
- **Severity:** `IMPORTANT`
- **Relevant Document & Section:** `docs/validation-policy.md` §5.5
- **Description:** Under §5.5, `year < 1850` emits `CIN_PRE_1850_YEAR` (`warning`, status `valid_with_warnings`). That inadvertently marks `U62011DL0000PTC123456` (incorporation year **`0000`**) as **structurally valid with a warning**!
- **Why It Matters:** Year `0000` does not exist in the Gregorian calendar (unlike plausible pre-1850 chartered entities such as 1840) and represents an obviously invalid year value.
- **Recommended Correction:** Add an explicit Hard Error rule for `year === 0` (`CIN_INVALID_YEAR_ZERO`), while retaining `0001–1849` as `CIN_PRE_1850_YEAR` (`warning`) and `1850–1955` as `CIN_LEGACY_PRE_1956_YEAR` (`info`).
- **Requires Changing an Approved Decision?** **No** (aligns with Phase 1 audit intent not to hard-reject plausible pre-1850 companies while rejecting impossible calendar years).

---

### `AUD-I05` — Unspecified `nic2008.json` Generation Source & Reference-Data Integrity Tests
- **Severity:** `IMPORTANT`
- **Relevant Document & Section:** `docs/architecture.md` §3, §9; `docs/architecture-decisions.md` `ADR-006`; `docs/test-case-matrix.md` §1.1
- **Description:** The architecture commits to bundling `src/data/nic2008.json` (1,304 MoSPI 5-digit sub-classes) but does not specify **how** `nic2008.json` will be extracted or verified during Phase 3. Hand-authoring or LLM-generating 1,304 five-digit codes would introduce high risk of fabricated or mismatched official descriptions.
- **Why It Matters:** Fabricated or corrupted NIC descriptions violate the project's foundational accuracy requirement.
- **Recommended Correction:**
  1. Extract `src/data/nic2008.json` deterministically via a reproducible build/dev script parsing the directly downloaded official MoSPI PDF (`nic_2008_17apr09.pdf`), and record extraction checksum/count in a small metadata header.
  2. Add mandatory data-integrity unit tests (`src/tests/unit/referenceData.test.ts`) verifying: exact 1,304 5-digit sub-class count (or exact MoSPI PDF extracted count with documented variance check), every key matches `/^\d{5}$/`, zero overlap between `CORROBORATED_COMPANY_TYPES`, `SECONDARY_UNVERIFIED_COMPANY_TYPES`, and `INFORMAL_ALIASES`, and zero overlap across Jurisdiction Tiers 1, 2, and 3.
- **Requires Changing an Approved Decision?** **No** (operationalizes Approved Decision 2 safely).

---

### `AUD-I06` — Async Chunked Batch Processing Race Condition & Missing Option/Code Contracts
- **Severity:** `IMPORTANT`
- **Relevant Document & Section:** `docs/architecture.md` §5.2, §6.1, §7
- **Description:**
  1. `checkBatch` runs asynchronously in `250`-entry chunks via `setTimeout(0)` for batches `> 500` entries, and `LoadingBanner` promises a live progress count. However, §5.2 defines **no `AbortSignal` (or run-ID cancellation token)** and **no `onProgress(processed, total)` callback** in a `BatchRunOptions` interface. Clicking Clear or triggering a new run mid-chunk creates a classic stale-completion race condition.
  2. `BatchValidationResult` omits `evaluatedIstYear` and `rawInputBytes`, which are needed for auditability and exported reports.
  3. Issue code names drift across documents: `architecture.md` line 188 writes `'LLPIN_NORMALIZED_HYPHEN'`, while `validation-policy.md` line 87 and `test-case-matrix.md` `NRM-01` write `'LLPIN_NORMALIZED_HYPHEN_INSERTED'`.
- **Why It Matters:** Race conditions cause confusing UI glitches under heavy input, and un-typed string issue codes allow silent drift between validators, UI copy, and tests.
- **Recommended Correction:**
  1. Add `BatchRunOptions { limits?: Partial<BatchLimitConfig>; nowMs?: number; signal?: AbortSignal; onProgress?: (processed: number, total: number) => void }`.
  2. Add `evaluatedIstYear: number` and `rawInputBytes: number` to `BatchValidationResult`.
  3. Define a single exhaustive union `ValidationIssueCode` in `src/types/validation.ts` and standardize on `LLPIN_NORMALIZED_HYPHEN_INSERTED`.
- **Requires Changing an Approved Decision?** **No.**

---

### `AUD-I07` — Batch Delimiter & Deduplication Edge Cases (Excel Trailing Newline, Malformed Dedupe Keys, CSV Quotes)
- **Severity:** `IMPORTANT`
- **Relevant Document & Section:** `docs/architecture.md` §7; `docs/validation-policy.md` §8; `docs/test-case-matrix.md` `EMP-02`, `EMP-03`
- **Description:**
  1. **Excel trailing newline:** Copying a column from Excel appends a trailing `\r\n`. Naive delimiter splitting counts that trailing newline as `emptyEntryCount: 1` on every single Excel paste, creating noisy false "1 empty entry skipped" banners.
  2. **Deduplicating malformed tokens:** `validation-policy.md` §8 groups malformed entries under `normalizedInput`. If two distinct non-ASCII or oversized tokens produce empty or truncated keys, they could be falsely grouped as duplicates.
  3. **CSV-quoted pastes:** Pasting `"U62011DL2020PTC123456","AAA-1234"` from a raw `.csv` file leaves literal `"` quotes attached, causing confusing `CIN_INVALID_LENGTH` (23 chars) failures instead of either stripping matching outer quotes with a notice or offering a clear hint.
- **Why It Matters:** All three cases occur routinely in CA/legal spreadsheet workflows.
- **Recommended Correction:**
  1. Strip a single final trailing line ending (`\r\n` or `\n`) before counting empty slots, while still counting genuinely blank internal lines and consecutive delimiters (`,,`, `;;`).
  2. Only deduplicate entries where `normalizedInput.length > 0 && normalizedInput.length <= maxTokenLength` (or key oversized tokens by exact `rawInput` equality).
  3. Decide (for human approval) whether matching outer double quotes `"..."` around a token should be stripped with an `INPUT_QUOTES_STRIPPED` (`warning`) notice or kept as an error with a diagnostic hint.
- **Requires Changing an Approved Decision?** **No** (new UX decision flagged for user sign-off).

---

### `AUD-I08` — Contradictory & Non-Deterministic Assertions in `docs/test-case-matrix.md`
- **Severity:** `IMPORTANT`
- **Relevant Document & Section:** `docs/test-case-matrix.md` `CIN-02`, `LLP-03`–`LLP-06`, `CHR-03`, `EMP-02`, `EMP-03`
- **Description:** Multiple test rows cannot be translated directly into deterministic automated Vitest assertions:
  - `CIN-02` (`L27100MH1995PLC123456`) states `*(may include info if NIC absent from 2008)*` — a test must never say "may include."
  - `LLP-03`–`LLP-06` list slash-separated codes (`LLPIN_INVALID_LENGTH / LLPIN_INVALID_PREFIX`), leaving the exact expected code undefined.
  - `CHR-03` (`<script>alert(1)</script>`) lists `INPUT_NON_ASCII_OR_CONTROL_CHAR / structural error`, **even though every character in `<script>alert(1)</script>` is valid 7-bit printable ASCII** (`0x20–0x7E`)! It must trigger a structural/disallowed-character error, **not** a non-ASCII error.
  - `EMP-02` and `EMP-03` omit exact numeric `emptyEntryCount` expectations.
- **Why It Matters:** Non-deterministic test specifications produce weak assertions during Phase 3 and mask regressions.
- **Recommended Correction:** Rewrite these rows with single exact expected error/info code arrays once `AUD-C01`, `AUD-C03`, and `AUD-I07` are finalized.
- **Requires Changing an Approved Decision?** **No.**

---

## 5. Minor Findings

### `AUD-M01` — Separate Pure CSV Serialization from Browser Download Adapter
- **Severity:** `MINOR`
- **Relevant Document & Section:** `docs/architecture.md` §3, §4
- **Description:** `architecture.md` §4 notes an exception for `src/utils/csvExport.ts` containing both pure CSV string generation and the browser `triggerDownload` helper (`document.createElement('a')`, `URL.createObjectURL`).
- **Why It Matters:** Keeping browser DOM APIs out of `src/utils/csvSerialize.ts` (and placing `downloadBlob.ts` in a dedicated thin browser helper) makes the "zero DOM imports below UI" rule 100% absolute with zero exceptions.
- **Recommended Correction:** Split into `src/utils/csvSerialize.ts` (100% pure Node-testable) and `src/utils/browserDownload.ts` (thin DOM adapter called only from UI event handlers).
- **Requires Changing an Approved Decision?** **No.**

### `AUD-M02` — Table Cell vs. Detail Drawer Wording for Offline Disclaimer
- **Severity:** `MINOR`
- **Relevant Document & Section:** `docs/validation-policy.md` §2 vs. `docs/architecture.md` §6.1
- **Description:** `validation-policy.md` §2 states every `valid` result displays *"Syntactically Valid — Format Verified (Not MCA Registry-Verified)"* (9 words). Placing that full string inside every table badge on desktop/mobile will wrap awkwardly.
- **Why It Matters:** Hurts scannability on dense 50-row CA ledgers while risking truncated text on mobile.
- **Recommended Correction:** Render a crisp status badge in table/card rows (`Format Valid`, `Format Valid · Warnings`, `Invalid`) while keeping the persistent top `DisclaimerBanner`, badge tooltip, `DecodedDetailDrawer` header, and CSV/JSON export columns displaying the full *"Syntactically Valid — Format Verified (Not MCA Registry-Verified)"* wording.
- **Requires Changing an Approved Decision?** **No.**

### `AUD-M03` — Explicit Accessibility (ARIA & Keyboard) Contracts for Interactive Controls
- **Severity:** `MINOR`
- **Relevant Document & Section:** `docs/architecture.md` §6.1, §6.2
- **Description:** `architecture.md` specifies WCAG AA contrast (`≥4.5:1`) and 44px touch targets, but does not explicitly define ARIA roles and keyboard interactions for the interactive widgets.
- **Why It Matters:** Accessibility is a hallmark of production SaaS quality and prevents keyboard-trap bugs in the drawer/table.
- **Recommended Correction:** Add concrete Phase 3 requirements: `aria-live="polite"` region for batch-complete and clipboard feedback; `role="dialog"` + `aria-modal="true"` + `Escape`-to-close + trigger focus restoration on `DecodedDetailDrawer`; `aria-pressed` on clickable `BatchSummaryBar` filter cards; `scope="col"` on `ResultsTable` headers.
- **Requires Changing an Approved Decision?** **No.**

### `AUD-M04` — Prominent Labeling of Hypothetical Sample Batch Data
- **Severity:** `MINOR`
- **Relevant Document & Section:** `docs/architecture.md` §6.2
- **Description:** The one-click "Load Sample Batch" button populates mixed hypothetical fixtures into the textarea.
- **Why It Matters:** Without an explicit visual cue ("Sample batch loaded — hypothetical fixtures, not real companies"), a user could inadvertently mix sample rows with real client identifiers before exporting.
- **Recommended Correction:** Show a dismissible subtle banner when sample data is active, and require clicking Clear or replacing text before treating it as user data.
- **Requires Changing an Approved Decision?** **No.**

### `AUD-M05` — Keep `wasNormalized` Convenience Flag Consistent Across Specs
- **Severity:** `MINOR`
- **Relevant Document & Section:** `docs/architecture.md` §5.2 (`ValidationResult`)
- **Description:** `ValidationResult` includes `normalizationActions: NormalizationAction[]` without a boolean `wasNormalized` flag.
- **Why It Matters:** Minor ergonomics; `wasNormalized: boolean` (derived strictly as `normalizationActions.length > 0`) simplifies UI conditionals and CSV/JSON export columns (`Was Normalized: Yes/No`).
- **Recommended Correction:** Add `wasNormalized: boolean` to `ValidationResult` (computed by `checkIdentifier`).
- **Requires Changing an Approved Decision?** **No.**

### `AUD-M06` — Consolidate All Approval Gates in `docs/architecture-decisions.md`
- **Severity:** `MINOR`
- **Relevant Document & Section:** `docs/architecture-decisions.md` Summary Index
- **Description:** `ADR-002`, `ADR-009`, and `ADR-012` are cleanly marked `Requires User Approval: Yes`. After this audit, two small new policy questions (quoted CSV tokens in `AUD-I07`, legacy NIC caveat cutoff year `2008` vs. `2010` in `AUD-C01`) should be reviewed alongside them before Phase 3.
- **Why It Matters:** Keeps human sign-off centralized in one approval checklist.
- **Recommended Correction:** Record user approvals on those items when updating docs post-review.
- **Requires Changing an Approved Decision?** **No.**

---

## 6. Test Coverage Gaps and Contradictions

### 6.1 Direct Contradictions Found in `docs/test-case-matrix.md`

| Test ID | Contradiction / Defect | Required Fix |
| :--- | :--- | :--- |
| `CIN-02` | Says `*(may include info if NIC absent from 2008)*` — non-deterministic; also `1995` is a legacy pre-2009 CIN whose `27100` division changed meaning in NIC-2008 (`AUD-C01`). | Assert exact deterministic `info` codes (`CIN_NIC_NOT_IN_2008` or `CIN_NIC_LEGACY_VERSION_CAVEAT` once verified against extracted `nic2008.json`). |
| `LLP-03`–`LLP-06` | Uses ambiguous `CODE_A / CODE_B` expectations. | Specify single exact error code per malformed routing rule (`AUD-C03`). |
| `CHR-03` | Expects `INPUT_NON_ASCII_OR_CONTROL_CHAR` for `<script>alert(1)</script>`, which contains only 7-bit printable ASCII characters. | Expect `UNKNOWN_IDENTIFIER_FORMAT` (disallowed ASCII punctuation / structural failure) + UI inert text check (`UI-06`). |
| `NRM-01` vs. `architecture.md` | Uses `LLPIN_NORMALIZED_HYPHEN_INSERTED`, while `architecture.md` line 188 cites `LLPIN_NORMALIZED_HYPHEN`. | Standardize on `LLPIN_NORMALIZED_HYPHEN_INSERTED` in typed `ValidationIssueCode`. |
| `EMP-02`, `EMP-03` | Does not assert exact `emptyEntryCount` values (trailing newline ambiguity). | Assert exact `emptyEntryCount` after clarifying trailing-newline rule (`AUD-I07`). |

### 6.2 Missing High-Value Test Cases to Add Before Phase 3

| Category | Missing Test Cases |
| :--- | :--- |
| **Legacy NIC Collision (`AUD-C01`)** | Pre-2009 CIN whose NIC code matches NIC-2008 (e.g., hypothetical `U52100MH2002PTC123456`, `U85110KA1985PLC123456`) → asserts `CIN_NIC_LEGACY_VERSION_CAVEAT` (`info`) and qualified label, NOT unqualified `official_direct`. |
| **Year Boundaries (`AUD-I04`)** | `year = 0000` → Hard Error (`CIN_INVALID_YEAR_ZERO`); exact boundaries `1849` (Warning), `1850` (Info), `1955` (Info), `1956` (clean Pass), `2013` + `OPC` (Warning), `2014` + `OPC` (clean Pass), `currentIstYear` (Pass). |
| **Full LLPIN Normalization Matrix (`AUD-C02`)** | All 5 allowlisted Unicode dashes (`‐` `\u2010`, `‑` `\u2011`, `–` `\u2013`, `—` `\u2014`, `−` `\u2212`); spaced Unicode dash `"AAA – 1234"`; internal NBSP `"AAA\u00A01234"`; space before BOM `" \uFEFFAAA-1234"`; combined `AAA0000` (missing hyphen + zero serial = 2 warnings). |
| **All Reference Tiers (`AUD-I01`, `AUD-I05`)** | Individual tests for all 4 secondary-unverified company types (`FLC`, `ULT`, `ULL`, `GAP`), all 8 corroborated types (`PTC`, `PLC`, `OPC`, `GOI`, `SGC`, `NPL`, `FTC`, `GAT`), newly promoted Tier 1 states (`UP`, `TN`, `WB`, `HR`), plus `referenceData.test.ts` validating disjoint tiers & `nic2008.json` count/format integrity. |
| **Out-of-Scope Edge Cases** | Lowercase PAN/GSTIN/DIN/FCRN (`abcde1234f`, `f01234`); duplicate out-of-scope entries; verify 10-char non-PAN string (`12345ABCDE`) is NOT falsely labeled PAN. |
| **Exact Limit Boundaries (`AUD-C04`)** | Token length `256` (passes length guard → structural error) vs. `257` (`INPUT_TOKEN_TOO_LONG`); batch size `2,000` vs. `2,001`; raw bytes `maxRawBytes` vs. `maxRawBytes + 1` (multi-byte UTF-8 test verifying byte length vs. `.length`!). |
| **Async Concurrency (`AUD-I06`)** | Abort/supersede an in-flight chunked `checkBatch` (>500 entries) when Clear or Validate is triggered again; verify stale results never overwrite current state. |
| **CSV Export Security (`AUD-I03`)** | Leading `\n=CMD()` neutralization; leading UTF-8 BOM (`\uFEFF`) present for Windows Excel; LLPIN metadata columns export `""` (not `"-"` or `"'-"`); oversized malformed `rawInput` safely truncated in export. |
| **UI & Accessibility (`AUD-M03`)** | Pagination next/prev on >50 rows; empty filter-match state; `DecodedDetailDrawer` Escape-key close & focus restoration; `aria-live` announcement on copy/validate; mobile `<768px` card list rendering. |

---

## 7. Cross-Document Inconsistencies

| # | Documents in Conflict | Specific Inconsistency | Resolution |
| :-: | :--- | :--- | :--- |
| 1 | `architecture.md` §3, §5.1 vs. `validation-policy.md` §7 | `architecture.md` runs `detectOutOfScope` **before** CIN/LLPIN validation; `validation-policy.md` runs it **after** CIN/LLPIN fails. | Align both to run canonical CIN/LLPIN validation first, then `detectOutOfScope`, then malformed diagnostics (`AUD-C02`). |
| 2 | `architecture.md` line 188 vs. `validation-policy.md` line 87 & `test-case-matrix.md` `NRM-01` | Issue code spelled `LLPIN_NORMALIZED_HYPHEN` in `architecture.md` vs. `LLPIN_NORMALIZED_HYPHEN_INSERTED` elsewhere. | Standardize on `LLPIN_NORMALIZED_HYPHEN_INSERTED` in typed `ValidationIssueCode` (`AUD-I06`). |
| 3 | `architecture.md` §5.2 vs. §7 & `ADR-009` | `maxRawBytes` comment writes `256 * 1024` (262,144 bytes = 256 KiB) while prose states `250 KB`. | Standardize one exact constant (`262_144` bytes = 256 KiB or `250_000` bytes = 250 KB) measured in UTF-8 bytes (`AUD-C04`). |
| 4 | `validation-policy.md` §5.4 vs. `phase-1-research-audit.md` §2 & §4 item 5 | `validation-policy.md` puts 24 codes under *"Tier 2 — Baseline Secondary (20 Smaller States/UTs)"*, including real-entity-corroborated `UP`, `TN`, `WB`, `HR`. | Promote `UP`, `TN`, `WB`, `HR` to Tier 1 (`19` Tier 1 + `20` Tier 2 = `39` total) (`AUD-I01`). |
| 5 | `architecture-decisions.md` `ADR-011` vs. Windows Excel reality | `ADR-011` claims Excel opens plain UTF-8 CSV natively without mentioning UTF-8 BOM (`\uFEFF`). | Prepend UTF-8 BOM (`\uFEFF`) to CSV download Blob (`AUD-I03`). |
| 6 | `validation-policy.md` §2 vs. `architecture.md` §6.1 | Policy requires full 9-word status text on every valid result; UI table/card layout needs compact status pills. | Compact pill in table/cards + persistent banner + full legal copy in drawer/tooltip/export (`AUD-M02`). |
| 7 | `test-case-matrix.md` `CHR-03` vs. `validation-policy.md` §4 | `CHR-03` pairs ASCII `<script>alert(1)</script>` with `INPUT_NON_ASCII_OR_CONTROL_CHAR`. | Expect structural/unknown-format error for ASCII punctuation (`AUD-I08`). |

---

## 8. Recommended Corrections Ordered by Priority

### P0 — Must Fix Before Writing Code (Blocking Correctness & Contracts)
1. **`AUD-C01`:** Add legacy pre-NIC-2008 caveat rule (`CIN_NIC_LEGACY_VERSION_CAVEAT`) and qualified badge for `incorporationYear <= 2010` (or `<= 2008`) matching `nic2008.json` in `validation-policy.md` §5.3 & `architecture.md` §5.2.
2. **`AUD-C02`:** Define the exact 6-step normalization & validation pipeline order (handling spaced Unicode dashes, internal NBSP, space+BOM, and CIN/LLPIN-before-out-of-scope) in `validation-policy.md` §4 & `architecture.md` §5.1.
3. **`AUD-C03`:** Define deterministic malformed-input routing rules (CIN vs. LLPIN vs. `UNKNOWN_IDENTIFIER_FORMAT`) and remove all `/` ambiguous expectations in `test-case-matrix.md`.
4. **`AUD-C04`:** Standardize `maxRawBytes` (UTF-8 byte measurement), forbid mid-token raw slicing, and add typed `inputGuardError` to `BatchValidationResult` in `architecture.md` §5.2 & §7.

### P1 — Resolve Before / At Start of Phase 3 (Important Quality & Security)
5. **`AUD-I01`:** Promote `UP`, `TN`, `WB`, `HR` to Jurisdiction Tier 1 (19 Tier 1 + 20 Tier 2 = 39 codes) in `validation-policy.md` §5.4.
6. **`AUD-I04`:** Make CIN year `0000` a Hard Error (`CIN_INVALID_YEAR_ZERO`) in `validation-policy.md` §5.5.
7. **`AUD-I06`:** Add `BatchRunOptions` (`signal`, `onProgress`, `nowMs`), `evaluatedIstYear`, `rawInputBytes`, and typed `ValidationIssueCode` union in `architecture.md` §5.2.
8. **`AUD-I02`:** Clarify CSP as production HTTP headers (not `<meta>`), mandate system/self-hosted fonts only, and forbid inline `style={{ ... }}` in `architecture.md` §6.2 & §8.
9. **`AUD-I03`:** Add `\n` to CSV formula-injection neutralization, prepend UTF-8 BOM (`\uFEFF`) for Windows Excel, use `""` for empty LLPIN columns, and cap exported `rawInput` length (`architecture.md` §8 & `ADR-011`).
10. **`AUD-I05`:** Mandate deterministic extraction of `src/data/nic2008.json` from MoSPI `nic_2008_17apr09.pdf` + automated reference-data integrity tests.
11. **`AUD-I07`:** Clarify Excel trailing-newline exclusion from `emptyEntryCount`, malformed-token dedupe key safety, and outer-quote handling policy.
12. **`AUD-I08`:** Fix contradictory assertions (`CIN-02`, `LLP-03..06`, `CHR-03`, `EMP-02/03`) and add missing boundary/concurrency/accessibility/data-integrity tests in `test-case-matrix.md`.

### P2 — Minor Refinements During Phase 3
13. **`AUD-M01`–`AUD-M06`:** Split `csvSerialize.ts` from `browserDownload.ts`, adopt compact table pills + full drawer/banner copy, enforce explicit ARIA/keyboard drawer contracts, label hypothetical sample batches clearly, add derived `wasNormalized: boolean`, and log final approvals in `architecture-decisions.md`.

---

## 9. Decisions That Should Remain Unchanged

All **5 approved Phase 1 product decisions** and the core Phase 2 architectural pillars are **technically sound and should NOT be reversed**:

- **Approved Decision 1 (`ADR-007`):** Automatic LLPIN missing-hyphen / dash normalization with visible warning, preserved `rawInput`, displayed `normalizedInput`, and explicit offline disclaimer.
- **Approved Decision 2 (`ADR-006`):** Bundled MoSPI NIC-2008 reference data kept strictly separate from validation logic, with unknown NICs emitted as `info` (never rejected).
- **Approved Decision 3 (`ADR-005`):** Structurally plausible identifiers with unverified/disputed state or company-type codes accepted with uncertainty warnings rather than hard errors.
- **Approved Decision 4 (`ADR-005`):** Separate `SECONDARY_UNVERIFIED_COMPANY_TYPES` list for `FLC`, `ULT`, `ULL`, `GAP` with source attribution and warning badges.
- **Approved Decision 5 (`ADR-008`):** Heuristic out-of-scope recognition (`PAN`, `GSTIN`, `DIN_DPIN`, `FCRN`) with helpful messages and zero claim of out-of-scope authenticity.
- **Core Phase 2 Architecture (`ADR-001`, `ADR-002`, `ADR-003`, `ADR-004`, `ADR-010`):** Zero-backend client-only SPA, React + strict TypeScript + Vite + CSS Modules + Vitest/RTL, acyclic UI-independent domain layering, 3-state discriminated-union model with `'not_verified_offline'` and opaque `LlpinDecodedResult`, injectable IST clock, per-row fault isolation, and 50-row UI pagination.

---

## 10. Final Implementation-Readiness Assessment

### Verdict: **Conditionally Ready (Apply P0 & P1 Spec Updates First)**

The architecture is well-structured, clean, and realistic for a production `filesure.in` tool — it avoids over-engineering while respecting real-world Indian corporate-registry nuances. However, starting Phase 3 before closing the **4 Critical (`AUD-C01`–`AUD-C04`)** and **8 Important (`AUD-I01`–`AUD-I08`)** findings would cause:
- **Compliance misdecoding** of legacy pre-2009 CINs whose NIC-2004 codes collide with NIC-2008 divisions (`AUD-C01`).
- **Ambiguity and rework** around normalization ordering, malformed-input routing, raw-size overflow handling, and chunked cancellation (`AUD-C02`, `AUD-C03`, `AUD-C04`, `AUD-I06`).
- **Avoidable QA & security edge-case defects** in CSV Excel exports, CSP deployment, year `0000`, Tier 1 states (`UP`, `TN`, `WB`, `HR`), and test assertions (`AUD-I01`–`AUD-I08`).

Applying the P0/P1 updates to the Phase 2 docs (once approved by the user) will bring the specification to **Full Implementation Readiness** for Phase 3.

### External Technical References Verified in This Audit
1. **MoSPI / CSO — National Industrial Classification (NIC-2008) PDF** *(directly inspected pp. 14–24 verifying Divisions 22, 27, 41, 52, 72, 85)*:  
   https://www.mospi.gov.in/sites/default/files/main_menu/national_industrial_classification/nic_2008_17apr09.pdf
2. **MCA Corporate Data Management (CDM) — Metadata & Definitions PDFs** *(directly inspected in Phase 1)*:  
   https://mcacdm.nic.in/docs/metadata.pdf  
   https://mcacdm.nic.in/docs/Definitions_Article.pdf
3. **W3C Content Security Policy Level 3** *(HTTP-header-only enforcement of `frame-ancestors`; `style-src` & `connect-src` semantics)*:  
   https://www.w3.org/TR/CSP3/
4. **OWASP CSV Injection (Formula Injection) Guidance** *(neutralization of leading `=`, `+`, `-`, `@`, `\t`, `\r`, `\n`)*:  
   https://owasp.org/www-community/attacks/CSV_Injection
5. **IETF RFC 4180 — Common Format and MIME Type for CSV Files**:  
   https://datatracker.ietf.org/doc/html/rfc4180

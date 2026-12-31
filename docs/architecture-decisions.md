# FileSure CIN & LLPIN Checker — Architecture Decision Records (ADRs)

> **Phase:** Phase 2 — Decision Log (Revised Post-Audit)  
> **Date:** 31 December 2026  
> **Purpose:** Preserve transparent traceability for architectural and product decisions, alternatives considered, trade-offs, source-verification boundaries, and centralized user-approval gates (`AUD-M06`).

---

## Summary Index & Centralized Approval Gates (`AUD-M06`)

Status taxonomy:
- **Approved — Preserved from Phase 1:** Finalized by the user in Phase 1; must not be reversed.
- **Proposed — Recommended:** Engineering design recommendation aligned with Phase 1 scope; ready for review.
- **Proposed — Requires User Approval:** Genuine open product/engineering decision requiring explicit user sign-off before Phase 3.
- **Deferred:** Explicitly out of scope for v1 (listed separately below).

| ID | Decision Title | Status | Requires User Approval? | Verification Note |
| :--- | :--- | :--- | :---: | :--- |
| `ADR-001` | Client-Side Zero-Backend Architecture & Production HTTP CSP | Proposed — Recommended | No *(consistent with Phase 1 scope)* | Static-host HTTP CSP header config required at deployment (`AUD-I02`) |
| `ADR-002` | Core Technology Stack (React + TS Strict + Vite + CSS Modules + Vitest/RTL) | **Proposed — Requires User Approval** | **Yes** *(confirm before `package.json` init)* | — |
| `ADR-003` | Layered, UI-Independent, Acyclic Module Architecture (Pure `csvSerialize` vs. DOM `browserDownload`) | Proposed — Recommended | No *(standard engineering practice)* | — |
| `ADR-004` | Three-State Discriminated-Union Result Model, Candidate/Final Type Separation & Exhaustive Issue Codes | Proposed — Recommended | No | — |
| `ADR-005` | Tiered Reference Data Separation & Secondary-Documented Company Types (`16` Tier 1, `23` Tier 2, `14` Tier 3) | **Approved — Preserved from Phase 1** | No *(Decisions 3 & 4)* | Promoting Tier 2 codes (`TN`, `WB`, `HR`, etc.) **`REQUIRES SOURCE VERIFICATION`** via `data.gov.in` CSV (`AUD-I01`) |
| `ADR-006` | Bundled MoSPI NIC-2008 Dataset, Reproducible Extraction & Non-Blocking Unknown Handling | **Approved — Preserved from Phase 1** | No *(Decision 2)* | Phase 3 extraction of `nic2008.json` **`REQUIRES SOURCE VERIFICATION`** against MoSPI PDF (`AUD-I05`) |
| `ADR-007` | Automatic LLPIN Hyphen, Separator Whitespace & Allowlisted Unicode Dash Normalization with Warning | **Approved — Preserved from Phase 1** | No *(Decision 1)* | Standardized code: `LLPIN_NORMALIZED_HYPHEN_INSERTED` (`AUD-C02`, `AUD-I06`) |
| `ADR-008` | Heuristic Out-of-Scope Detection (`PAN`, `GSTIN`, `DIN/DPIN`, `FCRN`) Post-Canonical Validation | **Approved — Preserved from Phase 1** | No *(Decision 5)* | Runs strictly in Step 7 after Step 6 fails (`AUD-C02`) |
| `ADR-009` | Batch Limits (`262,144` UTF-8 B / `2,000` entries / `256` chars), Delimiters, CSV-Quote Rejection & `AbortSignal` Chunking | **Proposed — Requires User Approval** | **Yes** *(confirm limits & CSV-quote error policy)* | — |
| `ADR-010` | Injectable IST (`UTC+05:30`) Clock & Incorporation Year Bounds (`0000` Error, `0001–1849` Warning) | Proposed — Recommended | No | Year `0000` hard error (`CIN_INVALID_YEAR_ZERO`, `AUD-I04`) |
| `ADR-011` | Zero-Dependency Formula-Safe RFC-4180 CSV (with UTF-8 BOM & 512-Char Raw Cap) & JSON Export | Proposed — Recommended | No | Updated per `AUD-I03` & `AUD-M01` |
| `ADR-012` | Icon Strategy (`lucide-react` vs. Inline SVGs) & Omission of Strict-Validation Toggle in v1 | **Proposed — Requires User Approval** | **Yes** | — |
| `ADR-013` | NIC-2008 Legacy-Version Caveat Cutoff Policy (`1 <= incorporationYear <= 2008` Provisional vs. Wider/Unconditional) | **Proposed — Requires User Approval** | **Yes** | MoSPI published NIC-2008 Sept 2008; exact MCA21 cutover date **`REQUIRES SOURCE VERIFICATION`** (`AUD-C01`) |

---

## ADR-001: Client-Side Zero-Backend Architecture & Production HTTP CSP

- **Decision ID:** `ADR-001`
- **Context:** Users (CAs, corporate lawyers, compliance officers) paste potentially sensitive client entity lists. Official MCA21 Master Data lookup requires CAPTCHA and blocks automated HTTP requests (`HTTP 403`). Furthermore, `AUD-I02` confirmed that `frame-ancestors 'none'` is ignored in `<meta>` tags per W3C CSP Level 3, `connect-src 'none'` breaks Vite dev-server HMR if placed in `index.html`, `style-src 'self'` disallows React inline `style={{...}}`, and third-party font CDNs (such as Google Fonts) violate `font-src 'self'` and zero-network privacy.
- **Alternatives Considered:** (a) Build a Node/Python backend proxying or scraping MCA; (b) Integrate a paid third-party KYC API; (c) Pure client-side static SPA with static-host HTTP CSP response headers, system/self-hosted fonts only, and zero inline `style={{...}}` attributes.
- **Selected Approach:** (c) Pure client-side static SPA with zero backend, zero third-party network calls, system or self-hosted WOFF2 typography, CSS Modules without inline style attributes, and strict production HTTP CSP headers configured at the static hosting layer (Cloudflare Pages / Vercel / Netlify / CloudFront / Nginx) — separate from Vite's local dev HMR configuration.
- **Reasoning:** Protects user privacy at the browser enforcement layer (`connect-src 'none'`), enforces clickjacking defense (`frame-ancestors 'none'`) properly via HTTP headers without introducing a backend, avoids CAPTCHA bypass / legal risk, and stays honest about verification limits.
- **Trade-Offs:** Cannot confirm live MCA existence, legal name, active status, or catch single-digit typos (no check digit exists); requires configuring response headers on the static host during deployment. Mitigated by prominent disclaimers and literal `'not_verified_offline'` result typing.
- **Status:** Proposed — Recommended
- **Requires User Approval:** No (aligns with project brief & Phase 1 findings)

---

## ADR-002: Core Technology Stack

- **Decision ID:** `ADR-002`
- **Context:** Need a maintainable, fast, strictly typed frontend stack suited for a professional `filesure.in` tool and evaluable internship submission.
- **Alternatives Considered:** (a) Vanilla TS without React; (b) Next.js SSR; (c) React + TypeScript strict + Vite + CSS Modules/Tokens + Vitest/RTL; (d) Adding Redux/Zustand, Zod, Tailwind, or PapaParse.
- **Selected Approach:** (c) React + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) + Vite + CSS Custom Properties / CSS Modules + Vitest + React Testing Library + ESLint + Prettier. Reject Redux/Zustand, Zod, Tailwind, and PapaParse.
- **Reasoning:** Right-sized for a client-only utility; zero unnecessary runtime bloat; pure TS validators outperform Zod for multi-tier provenance, conservative malformed-candidate routing, and position diagnostics; CSS tokens + CSS Modules satisfy strict `style-src 'self'` CSP with crisp legal-tech visual polish.
- **Trade-Offs:** Slightly more manual CSS and custom serializer code (~40 lines for pure CSV) compared to adopting utility frameworks or third-party libraries.
- **Status:** **Proposed — Requires User Approval**
- **Requires User Approval:** **Yes** (confirm stack before `package.json` initialization in Phase 3)

---

## ADR-003: Layered, UI-Independent, Acyclic Module Architecture

- **Decision ID:** `ADR-003`
- **Context:** Validation logic must remain readable, auditable, and testable without mounting React components or mixing presentation concerns with legal-registry rules. `AUD-M01` identified that keeping browser download DOM logic inside `csvExport.ts` created an unnecessary exception to the pure domain layer.
- **Alternatives Considered:** (a) Validation inline inside React components; (b) Single monolithic `validator.ts` file; (c) Layered modular `src/` (`types` → `data`/pure `utils` → `validators` → `services` → `components`/`features`), with `src/utils/csvSerialize.ts` (100% pure) split from `src/utils/browserDownload.ts` (thin DOM adapter imported only by UI handlers) and `src/validators/classifyMalformed.ts` owning conservative Step 8 routing.
- **Selected Approach:** (c) Strict top-down acyclic layering with **zero** React or DOM imports anywhere in `types/`, `data/`, `validators/`, `services/`, or pure `utils/`.
- **Reasoning:** Isolates changing reference data from stable logic, enables 100% pure Node Vitest testing (including CSV serialization and reference-data integrity), and demonstrates clean system architecture.
- **Trade-Offs:** Slightly more files than a single script, though kept intentionally shallow and flat (no DI containers or enterprise boilerplate).
- **Status:** Proposed — Recommended
- **Requires User Approval:** No

---

## ADR-004: Three-State Discriminated-Union Result Model & Exhaustive Issue Codes

- **Decision ID:** `ADR-004`
- **Context:** Binary "Valid / Invalid" misleads users because identifiers can be syntactically valid yet carry unverified codes, legacy `99999` NICs, NIC-2008 legacy caveats, normalized hyphens, or secondary-documented company types. Furthermore, `AUD-C03` and `AUD-I06` highlighted the need to separate diagnostic `candidateType` from final `identifierType`, enforce an exhaustive `ValidationIssueCode` union, derive `wasNormalized()` without redundant stored state (`AUD-M05`), and balance compact table pills with full legal disclaimers (`AUD-M02`).
- **Alternatives Considered:** (a) Boolean `{ valid: boolean; error?: string }`; (b) Flat optional bag of decoded properties with untyped string error codes; (c) 3-state `ValidationStatus` (`valid` | `valid_with_warnings` | `invalid`) + separate `infos` + distinct `candidateType` and `identifierType` + exhaustive `ValidationIssueCode` union + discriminated-union `DecodedPayload` + literal `'not_verified_offline'` + derived `wasNormalized(result)`.
- **Selected Approach:** (c) Rich 3-state discriminated union specified in `docs/architecture.md` §5.2, paired with compact table status pills (`Format Valid` / `Format Valid · Warnings` / `Invalid`) backed by full offline disclaimers in the banner, tooltips, drawer header, and exports.
- **Reasoning:** Prevents impossible states at compile time (e.g., rendering a state code on an LLPIN, misnaming `LLPIN_NORMALIZED_HYPHEN_INSERTED`, or conflating a malformed CIN candidate with a valid `CIN`).
- **Trade-Offs:** Slightly richer mapping code in UI and formatters, repaid by compile-time safety and unambiguous legal/compliance UX.
- **Status:** Proposed — Recommended
- **Requires User Approval:** No

---

## ADR-005: Tiered Reference Data Separation & Secondary-Documented Company Types

- **Decision ID:** `ADR-005`
- **Context:** Phase 1 audit proved `DL` (`metadata.pdf`), `UR` (`org-id.guide` + PSUs), `BR`, `CT`, `JK`, `KA`, `KL`, `LH`, `MH`, `ML`, `OR`, `PN`, `PY`, `TG`, `TZ`, and `UP` (`U72900UP2021OPC145273` in `docs/phase-1-research-audit.md` §2) — **16 Tier 1 codes** — plus 8 company types (`PTC`, `PLC`, `OPC`, `GOI`, `SGC`, `NPL`, `FTC`, `GAT`) are corroborated, while **23 Tier 2 baseline codes** (`AN`, `AP`, `AR`, `AS`, `CH`, `DD`, `DN`, `GA`, `GJ`, `HP`, `HR`, `JH`, `LD`, `MN`, `MP`, `MZ`, `NL`, `PB`, `RJ`, `SK`, `TN`, `TR`, `WB`) await live `data.gov.in` CSV corroboration, **14 Tier 3 codes** (`AD`, `BH`, `CG`, `DC`, `LA`, `ME`, `MI`, `MR`, `OD`, `TS`, `UK`, `UT`, `UW`, `WR`) are disputed/unverified, and `FLC`/`ULT`/`ULL`/`GAP` are secondary-source documented only. *(Per `AUD-I01` evidence audit: `TN`, `WB`, and `HR` were NOT promoted to Tier 1 because no real named CINs for them exist in the Phase 1 research/audit records; promoting them `REQUIRES SOURCE VERIFICATION` against live MCA CSVs.)*
- **Alternatives Considered:** (a) Single flat map claiming all codes are official; (b) Hard-reject all unverified codes; (c) Separate disjoint typed exports tagged with `ReferenceVerificationStatus`, surfacing uncertainty warnings without hard rejection.
- **Selected Approach:** (c) Disjoint Tier 1 (16), Tier 2 (23), and Tier 3 (14) jurisdiction exports (`39` baseline / `53` catalogued), plus separate `CORROBORATED_COMPANY_TYPES` (8), `SECONDARY_UNVERIFIED_COMPANY_TYPES` (4: `FLC`, `ULT`, `ULL`, `GAP`), and `INFORMAL_ALIASES` (2: `NPO`, `ULC`). Preserve source attribution in metadata.
- **Reasoning:** Preserves Approved Phase 1 Decisions 3 and 4; prevents both fabricated authority and false hard failures.
- **Trade-Offs:** Slightly more nuanced badge UI in the detail drawer.
- **Status:** **Approved — Preserved from Phase 1** (Decisions 3 & 4)
- **Requires User Approval:** No *(Tier 2 → Tier 1 promotion `REQUIRES SOURCE VERIFICATION` via `data.gov.in` CSV)*

---

## ADR-006: Bundled MoSPI NIC-2008 Dataset & Reproducible Extraction Process

- **Decision ID:** `ADR-006`
- **Context:** CIN positions 2–6 hold a 5-digit NIC code. Legacy companies retain NIC-1998/2004 codes or `99999`, while MoSPI released 6-digit NIC-2025 in November 2025. Direct inspection of MoSPI's official `nic_2008_17apr09.pdf` in Phase 2 revealed both major NIC-2004 → NIC-2008 division collisions (`22`, `27`, `41`, `52`, `72`, `85`) and source-document printing typos (`20203` under `2030`, `88230` under `8423`, `95494` under `8549`).
- **Alternatives Considered:** (a) Digits-only (`\d{5}`), no lookup; (b) Bundle NIC-2008 and reject unknown codes; (c) Hand-type or LLM-generate 1,304 NIC codes; (d) Reproducibly extract MoSPI NIC-2008 from `nic_2008_17apr09.pdf` with automated hierarchy/count integrity tests, bundle locally as static JSON, emit non-blocking `info` for unmatched codes, `99999`, and legacy-version caveats (`ADR-013`).
- **Selected Approach:** (d) Static bundled `src/data/nic2008.json` (~25–35 KB gzipped) extracted deterministically in Phase 3 via a version-controlled script against official MoSPI `nic_2008_17apr09.pdf`, recording provenance metadata (`sourceUrl`, `sourceVersion`, `sourceFileSha256`, `extractedCount`), investigating any variance from 1,304 or hierarchy mismatch against the PDF pages, and validating via `src/tests/unit/referenceData.test.ts`.
- **Reasoning:** Preserves Approved Phase 1 Decision 2; eliminates fabricated NIC descriptions (`AUD-I05`); works completely offline under `connect-src 'none'`.
- **Trade-Offs:** Adds ~25–35 KB gzipped to static bundle; does not decode NIC-1998/2004 descriptions (mitigated by `CIN_NIC_LEGACY_VERSION_CAVEAT` in `ADR-013`).
- **Status:** **Approved — Preserved from Phase 1** (Decision 2; extraction itself `REQUIRES SOURCE VERIFICATION` in Phase 3)
- **Requires User Approval:** No *(see `ADR-013` for the legacy caveat cutoff decision)*

---

## ADR-007: Automatic LLPIN Hyphen, Whitespace & Unicode Dash Normalization with Warning

- **Decision ID:** `ADR-007`
- **Context:** Users routinely omit the hyphen in LLPINs (`AAA1234`), paste allowlisted Unicode dashes (`‐`, `‑`, `–`, `—`, `−`), or include spaces/NBSP (`AAA - 1234`, `AAA – 1234`, `AAA\u00A01234`), whereas canonical MCA Form 16 / SEBI / CBDT format is 8 chars (`AAA-NNNN`). `AUD-C02` identified ordering gaps if non-ASCII checks ran before LLPIN Unicode dash normalization.
- **Alternatives Considered:** (a) Hard-reject missing hyphens/dashes; (b) Silently normalize without warning; (c) Execute anchored LLPIN normalization `^([A-Z]{3})([ \t\u00A0]*)([-–—−‐‑]?)([ \t\u00A0]*)([0-9]{4})$` in Step 4 (strictly before Step 5 non-ASCII rejection), emitting distinct warnings (`LLPIN_NORMALIZED_HYPHEN_INSERTED`, `LLPIN_NORMALIZED_UNICODE_DASH`, `LLPIN_NORMALIZED_WHITESPACE`, `INPUT_NBSP_NORMALIZED`) while preserving `rawInput` and disclaiming registry validity.
- **Selected Approach:** (c) Transparent deterministic normalize-and-warn pipeline preserving `rawInput` and rejecting all unmapped/unsafe internal characters in Step 5.
- **Reasoning:** Preserves Approved Phase 1 Decision 1; handles real-world Word/PDF/Excel copy-paste reliably without silently rewriting malformed strings or CIN separators.
- **Trade-Offs:** Canonical strictness requires users to review warnings (see `ADR-012` regarding optional strict toggle).
- **Status:** **Approved — Preserved from Phase 1** (Decision 1)
- **Requires User Approval:** No

---

## ADR-008: Heuristic Out-of-Scope Identifier Detection (Post-Canonical Validation)

- **Decision ID:** `ADR-008`
- **Context:** Compliance teams frequently paste mixed spreadsheet columns containing PAN, GSTIN, DIN/DPIN, or Foreign Company Registration Numbers (FCRNs). `AUD-C02` noted an inconsistency between `architecture.md` (running `detectOutOfScope` before CIN/LLPIN) and `validation-policy.md` (running it after).
- **Alternatives Considered:** (a) Generic "Invalid CIN/LLPIN" error; (b) Full checksum validators for every Indian ID; (c) Heuristic recognition in Step 7 — **strictly after Step 6 canonical CIN/LLPIN validation fails** — emitting `candidateType: 'OUT_OF_SCOPE'`, `identifierType: 'OUT_OF_SCOPE'`, `status: 'invalid'`, and helpful guidance without validating authenticity.
- **Selected Approach:** (c) Post-canonical heuristic detection in `src/validators/detectOutOfScope.ts` for `PAN`, `GSTIN`, `DIN_DPIN`, and `FCRN`.
- **Reasoning:** Preserves Approved Phase 1 Decision 5; ensures out-of-scope heuristics can never preempt valid CIN/LLPIN matching while keeping scope focused.
- **Trade-Offs:** FCRN length ambiguity (6 vs. 7 chars) means FCRN hint uses `^F[0-9]{5,6}$` and deliberately says *"resembles"* rather than claiming validity.
- **Status:** **Approved — Preserved from Phase 1** (Decision 5)
- **Requires User Approval:** No

---

## ADR-009: Batch Limits (`262,144` UTF-8 B / `2,000` Entries), Delimiters, CSV Quotes & Cancellation

- **Decision ID:** `ADR-009`
- **Context:** Professionals paste lists from Excel, CSVs, and emails with mixed delimiters, trailing line endings, blank lines, CSV-quoted cells, duplicates, and occasional very large dumps. `AUD-C04`, `AUD-I06`, and `AUD-I07` identified raw-byte ambiguity (`250 KB` vs. `256 * 1024`), mid-token truncation risk, async chunk race conditions, Excel trailing `\r\n` false empties, malformed dedupe collisions, and CSV-quoted tokens.
- **Alternatives Considered:** (a) Unbounded synchronous processing; (b) Raw-string slicing at 250 KB or silently stripping CSV quotes; (c) Strict pre-split `262,144` UTF-8 byte (`256 KiB`) complete-batch guard (`RAW_INPUT_TOO_LARGE`, never slicing mid-token) + single trailing newline handling + post-split `2,000`-entry token-boundary cap + `256`-char per-token guard + CSV-quote rejection (`INPUT_QUOTED_CSV_VALUE`) + safe dedupe (`normalized` vs. `exact_raw`) + cooperative `AbortSignal`/`onProgress` chunking (`>500` rows, `250`/chunk).
- **Selected Approach:** (c) Configurable `BatchLimitConfig` + `BatchRunOptions` (`signal`, `onProgress`, `nowMs`) with non-silent `InputGuardError` and `truncationNotice`.
- **Reasoning:** Eliminates mid-token slicing bugs, race conditions on Clear/re-run, false empty banners on Excel column copies, and silent reinterpretation of CSV-quoted values while keeping main-thread UX responsive without Web Workers.
- **Trade-Offs:** Batches exceeding `262,144` UTF-8 bytes or `2,000` entries must be split by the user; CSV-quoted columns must be unquoted before pasting (clearly explained by `INPUT_QUOTED_CSV_VALUE`).
- **Status:** **Proposed — Requires User Approval**
- **Requires User Approval:** **Yes** (confirm `262,144` UTF-8 byte limit, `2,000`-entry cap, `256`-char token limit, and rejecting CSV-quoted tokens with `INPUT_QUOTED_CSV_VALUE`)

---

## ADR-010: Injectable IST (`UTC+05:30`) Clock & Incorporation Year Bounds

- **Decision ID:** `ADR-010`
- **Context:** Incorporation years are Indian calendar years. Direct `new Date().getFullYear()` causes non-deterministic tests and wrong rollover around midnight UTC vs. IST on 31 December / 1 January. Additionally, `AUD-I04` showed that placing `year < 1850` in Warning unintentionally treated impossible Gregorian year `0000` as `valid_with_warnings`.
- **Alternatives Considered:** (a) Direct local `new Date().getFullYear()` with `year < 1850` warning including `0000`; (b) Hardcoded year constant; (c) Injectable clock defaulting to IST (`UTC+05:30`) calendar year in `src/utils/date.ts` with `0000` → Hard Error (`CIN_INVALID_YEAR_ZERO`), `0001–1849` → Warning, `1850–1955` → Info, `> currentIstYear` → Hard Error.
- **Selected Approach:** (c) Pure `getCurrentIstYear(nowMs?: number)` using fixed `+05:30` offset (India observes no DST) + explicit `CIN_INVALID_YEAR_ZERO` hard error; record `evaluatedIstYear` in `BatchValidationResult`.
- **Reasoning:** Deterministic testing, zero timezone library dependency, accurate Indian legal date boundary, and prevents impossible year `0000` from passing as valid.
- **Trade-Offs:** Minimal — ~12 lines of pure helper code.
- **Status:** Proposed — Recommended
- **Requires User Approval:** No

---

## ADR-011: Zero-Dependency Formula-Safe RFC-4180 CSV (with UTF-8 BOM) & JSON Export

- **Decision ID:** `ADR-011`
- **Context:** CAs and lawyers export batch results to Excel/Google Sheets. `AUD-I03` identified four defects in naive CSV export: missing `\n` before dangerous formula prefixes (`=`, `+`, `-`, `@`), Windows Excel misdecoding BOM-less UTF-8 `.csv` files as Windows-1252, `"-"` placeholders turning into `"'-"`, and unbounded `rawInput` cells.
- **Alternatives Considered:** (a) Pull in PapaParse / SheetJS; (b) Plain BOM-less UTF-8 CSV checking only leading `=+-@\t\r`; (c) Pure zero-dependency `src/utils/csvSerialize.ts` (512-char `rawInput` cap with `... [truncated]` → formula neutralization `/^[ \t\r\n]*[=+\-@\t\r\n]/` BEFORE RFC-4180 quoting → `""` for absent LLPIN metadata → leading UTF-8 BOM `\uFEFF`) paired with thin DOM `src/utils/browserDownload.ts`.
- **Selected Approach:** (c) Pure RFC-4180 CSV with UTF-8 BOM + standard `JSON.stringify` download, immediate Blob URL revocation.
- **Reasoning:** Zero dependency/CVE risk, protects against OWASP CSV formula injection including leading whitespace/CR/LF combinations, improves Windows Excel UTF-8 decoding (while honestly noting spreadsheet UTF-8 import behavior varies across Excel versions/platforms rather than claiming universal native handling), and avoids `"'-"` artifacts on LLPIN rows.
- **Trade-Offs:** Exports `.csv` (UTF-8 + BOM) and `.json` rather than native `.xlsx` binary workbooks.
- **Status:** Proposed — Recommended
- **Requires User Approval:** No

---

## ADR-012: Icon Library & Optional Strict-Validation Toggle

- **Decision ID:** `ADR-012`
- **Context:** Two minor Phase 3 UX choices remain open and should not be assumed silently: (1) whether to add `lucide-react` or use small hand-authored inline SVGs; (2) whether to add a user-facing "Strict Mode" toggle (which would turn normalized missing LLPIN hyphens into hard errors instead of the default normalize-and-warn behavior).
- **Alternatives Considered:**
  - Icons: (a) inline SVGs (0 extra runtime dependencies) vs. (b) `lucide-react` (~5 KB tree-shaken).
  - Strict toggle: (a) Omit toggle in v1 (always use Approved Decision 1 normalize-and-warn) vs. (b) Add optional secondary toggle defaulting to OFF.
- **Selected Approach:** Provisional recommendation: inline SVGs for zero extra runtime dependencies (or `lucide-react` if preferred) and omit the strict-mode toggle in v1 to keep UI focused unless requested.
- **Reasoning:** Avoids adding unnecessary UI knobs or dependencies before stakeholder preference is confirmed.
- **Trade-Offs:** Inline SVGs require maintaining ~8 small icon primitives; omitting strict toggle reduces edge-case compliance flexibility while keeping onboarding cleaner.
- **Status:** **Proposed — Requires User Approval**
- **Requires User Approval:** **Yes**

---

## ADR-013: NIC-2008 Legacy-Version Caveat Cutoff Policy (`AUD-C01`)

- **Decision ID:** `ADR-013`
- **Context:** Direct inspection of MoSPI `nic_2008_17apr09.pdf` (pp. 15–23) confirmed that NIC-2008 reassigned major 2-digit divisions compared to NIC-2004/1998 (e.g., `22`, `27`, `41`, `52`, `72`, `85`). Five facts must remain explicitly separated:
  1. **MoSPI NIC-2008 publication:** September 2008 (directly verified in `nic_2008_17apr09.pdf` Preface).
  2. **Exact MCA21 adoption/cutover date:** **Not verified** (`REQUIRES SOURCE VERIFICATION`).
  3. **`1 <= incorporationYear <= 2008`:** Provisional engineering recommendation grounded in MoSPI's publication year (not an official MCA transition date; explicitly excludes invalid year `0000`).
  4. **`<= 2010`:** Previously suggested engineering transition buffer, **not** an official MCA date.
  5. **Unconditional caveat:** Alternative policy emitting the historical-version caveat on every NIC-2008 match regardless of year.
- **Alternatives Considered:**
  - **(a) Provisional MoSPI-publication baseline (`1 <= incorporationYear <= 2008`):** Emit `CIN_NIC_LEGACY_VERSION_CAVEAT` (`info`) and display `NIC-2008 Reference Match — Historical Classification May Differ` for all NIC-2008 matches where `1 <= incorporationYear <= 2008` (explicitly excluding invalid year `0000`), while always setting `verificationStatus: 'reference_catalog_match'` (never unqualified `'official_direct'`), `isPotentiallyStale: true`, and `NIC-2008 Reference Match` + provenance footnote on later years.
  - **(b) Wider transition buffer (`1 <= incorporationYear <= 2010`):** Same caveat widened to `1–2010`, explicitly labeled as a conservative engineering buffer (never as an official MCA date).
  - **(c) Unconditional caveat on all NIC-2008 matches (excluding year `0000`):** Emit the legacy-version caveat regardless of incorporation year (maximum caution, higher noise on 2020s companies).
- **Selected Approach:** Provisional engineering recommendation awaiting user decision: **(a) `1 <= incorporationYear <= 2008`** because `2008` is grounded in MoSPI's verified September 2008 publication date without inventing an unverified MCA transition year — paired with `'reference_catalog_match'` and explicit provenance footnotes on all matched NIC codes. All cutoff-dependent tests in `docs/test-case-matrix.md` are explicitly marked conditional on `ADR-013` approval.
- **Reasoning:** Prevents misleading legal/compliance industry decoding on pre-2009 legacy CINs while refusing to fabricate an official 2010 MCA transition date.
- **Trade-Offs:** Under `(a)`, a 2009–2010 company still carrying a NIC-2004 code during MCA's phased rollout would see the general provenance footnote rather than the prominent `CIN_NIC_LEGACY_VERSION_CAVEAT` info code, whereas `(b)` widens coverage at the cost of an unverified heuristic cutoff.
- **Status:** **Proposed — Requires User Approval** *(exact MCA rollout date `REQUIRES SOURCE VERIFICATION`)*
- **Requires User Approval:** **Yes**

---

## Deferred Decisions (Explicitly Out of Scope for v1)

| ID | Deferred Capability | Reason Deferred |
| :--- | :--- | :--- |
| `DEF-01` | Live MCA21 Master Data verification / backend proxy | MCA21 lookup is CAPTCHA-protected and returns `HTTP 403` to automated requests; conflicts with zero-backend privacy posture (`ADR-001`). |
| `DEF-02` | Service Worker / PWA installable offline cache | App already runs 100% offline once loaded; service-worker cache invalidation adds unnecessary complexity for v1. |
| `DEF-03` | Web Worker batch execution | Main-thread `AbortSignal`-aware chunking (`250`/chunk above `500` rows) completes 2,000 entries well under 100 ms without worker bundling overhead. |
| `DEF-04` | 6-digit NIC-2025 decoding | MoSPI released 6-digit NIC-2025 on 18 Nov 2025, which does not fit 5-digit CIN positions 2–6; deferred until MCA publishes an official specification change. |
| `DEF-05` | Native `.xlsx` workbook export | Zero-dependency RFC-4180 CSV with UTF-8 BOM + JSON covers CA/legal workflows without heavy spreadsheet library CVEs (`ADR-011`). |

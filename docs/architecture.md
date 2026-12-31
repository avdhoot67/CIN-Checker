# FileSure CIN & LLPIN Checker — System Architecture & Technical Design

> **Project:** FileSure CIN & LLPIN Checker (deployed target: `filesure.in`)  
> **Phase:** Phase 2 — Architecture & Technical Design (Pre-Implementation, Revised Post-Audit)  
> **Date:** 31 December 2026  
> **Input Authorities:** `docs/cin-format-research.md`, `docs/phase-1-research-audit.md` (supersedes corrected items), the 5 approved Phase 1 product decisions, `docs/validation-policy.md`, and approved audit corrections from `docs/phase-2-audit.md`.  
> **Status:** Revised Phase 2 specification awaiting explicit user approval of remaining decision gates before Phase 3 implementation.

---

## 1. Architectural Overview

The **FileSure CIN & LLPIN Checker** is a client-side, privacy-first browser single-page application (SPA) designed for Chartered Accountants (CAs), corporate lawyers, business owners, and company compliance professionals. It accepts one or many Indian **Corporate Identification Numbers (CINs)** and **Limited Liability Partnership Identification Numbers (LLPINs)**, normalizes formatting anomalies transparently, validates syntax and reference-code consistency, decodes embedded CIN metadata with provenance indicators and historical caveats, and supports formula-safe copy/export workflows.

### Core Architectural Principles

1. **Zero-Backend Privacy by Design:** Every parsing, normalization, validation, decoding, and export operation runs locally in the user's browser. Company identifiers are **never** transmitted to any remote server, third-party CDN, font provider, or analytics endpoint.
2. **Honest Boundaries (Syntax ≠ Registry Existence):** The architecture encodes `'not_verified_offline'` directly into every result type so the UI cannot accidentally claim live MCA21 Master Data verification.
3. **Pure, UI-Independent Domain Core:** All validation, decoding, normalization, reference lookup, CSV serialization, and batch orchestration logic lives in pure TypeScript modules with **zero React or DOM imports**. Every business rule can be unit-tested in Node via Vitest in milliseconds.
4. **Decoupled, Provenance-Tagged Reference Data:** Jurisdiction codes, company-type codes (confirmed vs. secondary-unverified), and NIC-2008 classifications live strictly inside `src/data/` — updating a code table never requires rewriting validator control flow.
5. **No Silent Data Loss or False Hard Failures:** Unknown NIC codes, unverified/transitional state codes, secondary-documented company types (`FLC`, `ULT`, `ULL`, `GAP`), historical pre-1956 years, legacy NIC-2008 version caveats, and batch duplicates are modeled distinctly from structural hard errors. Oversized raw inputs are rejected cleanly as a whole (never sliced mid-token), and entries exceeding the 2,000-entry cap are explicitly reported, never silently discarded.
6. **Simplicity Over Over-Engineering:** No global state library, no backend proxy, no database, and no heavy parsing/validation frameworks are introduced for a focused browser utility.

---

## 2. Technology Stack & Rationale

### 2.1 Selected Stack

| Layer | Selection | Why Appropriate |
| :--- | :--- | :--- |
| **UI Library** | **React** (functional components + hooks) | Mature ecosystem, predictable declarative rendering for mixed batch tables/cards, native JSX auto-escaping against XSS, easy integration with FileSure's likely React web stack. |
| **Language** | **TypeScript** (`strict: true`, `noUncheckedIndexedAccess: true`) | Discriminated unions guarantee compile-time separation between `CIN`, `LLPIN`, `OUT_OF_SCOPE`, and `UNKNOWN` decoded payloads (preventing accidental rendering of state/year fields for LLPINs) and enforce exhaustive `ValidationIssueCode` checking. |
| **Build Tool** | **Vite** | Instant HMR, fast production builds, first-class ES module & JSON import support, native Vitest integration, clean static `dist/` output. |
| **Styling** | **Modern CSS** — CSS Custom Properties (design tokens) + **CSS Modules** | Zero runtime styling overhead, compatible with strict `style-src 'self'` CSP (zero inline `style={{...}}` attributes), scoped component styles, predictable WCAG AA contrast control, crisp typography for legal/financial SaaS. |
| **Unit Testing** | **Vitest** (Node environment) | Runs pure TS validator, normalizer, batch, reference-data integrity, and CSV serialization tests with zero DOM overhead; fast watch mode; shares Vite config. |
| **UI Testing** | **React Testing Library** + `@testing-library/user-event` + `@testing-library/jest-dom` | Tests real CA/compliance interactions (paste, filter, drawer keyboard navigation, copy, export) via accessible roles/labels rather than implementation details. |
| **Linting & Formatting** | **ESLint** (flat config: `@typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`) + **Prettier** | Enforces strict typing hygiene, hook safety, accessibility rules, and consistent formatting across contributors. |

### 2.2 Explicit Dependency Evaluation (What Was Rejected & Why)

| Candidate Library | Decision | Rationale |
| :--- | :--- | :--- |
| **Redux / Zustand / Jotai** | **Rejected** | Application state consists of raw text input, last `BatchValidationResult`, active filter/search/page, active `AbortController` / `runId`, and expanded row ID. Local `useState` / `useMemo` / `useRef` in `App` is simpler and bug-free. |
| **Zod / Yup / Joi** | **Rejected** | Schema libraries optimize for pass/fail form parsing, not multi-tier provenance tagging (`official_direct` vs. `secondary_unverified`), custom segment diagnostics, or non-blocking normalization warnings. Pure TS validators are clearer, smaller, and easier to audit. |
| **PapaParse / SheetJS (`xlsx`)** | **Rejected** | Input accepts delimited text (newline, comma, semicolon), and export writes flat CSV/JSON. A small pure RFC-4180 CSV serializer with formula-injection neutralization and UTF-8 BOM avoids heavy third-party parsers and their CVEs. |
| **Tailwind CSS** | **Rejected** *(optional alternative)* | A restrained SaaS design-token sheet (`tokens.css`) + CSS Modules keeps class names semantic, avoids verbose utility strings, and reduces dependencies. |
| **Backend / Database / MCA Scraper** | **Rejected** | Official MCA21 Master Data lookup is CAPTCHA-protected and blocks automated requests (`HTTP 403`). Faking or scraping it violates reliability, security, and legal boundaries. Static hosting natively supplies HTTP CSP headers without a backend. |
| **`lucide-react` vs. Inline SVGs** | **Pending User Approval** (`ADR-012`) | Crisp 16–20px icons improve scannability; inline SVGs add 0 dependencies while `lucide-react` saves maintenance. Flagged explicitly for sign-off. |

---

## 3. Proposed Directory Structure & Module Responsibilities

```text
src/
├── types/
│   ├── reference.ts         # Verification tiers, JurisdictionEntry, CompanyTypeEntry, NicEntry, NicDatasetMeta
│   ├── decoded.ts           # DecodedField<T>, CinDecodedResult, LlpinDecodedResult, OutOfScopeDecodedResult
│   └── validation.ts        # ValidationStatus, CandidateType, IdentifierType, ValidationIssueCode, ValidationResult, BatchRunOptions, BatchValidationResult
├── data/
│   ├── jurisdictions.ts     # Disjoint tiered State/ROC lookup: Tier 1 (16), Tier 2 (23), Tier 3 disputed (14)
│   ├── companyTypes.ts      # Split exports: CORROBORATED_COMPANY_TYPES (8), SECONDARY_UNVERIFIED_COMPANY_TYPES (4), INFORMAL_ALIASES (2)
│   ├── nic2008.json         # Static MoSPI NIC-2008 5-digit sub-class dataset (reproducibly extracted from nic_2008_17apr09.pdf in Phase 3)
│   └── nicLookup.ts         # Typed read-only accessor + legacy version caveat & placeholder notes (99999, 00000)
├── utils/
│   ├── date.ts              # Injectable Clock & IST (UTC+05:30) current-year helper
│   ├── normalize.ts         # Steps 1–5: 256-char guard, outer trim/BOM/NBSP, ASCII uppercase, LLPIN sep & allowlisted Unicode dash, non-ASCII rejection, derived wasNormalized()
│   ├── parseBatchInput.ts   # Step 0 raw UTF-8 byte guard (262,144 B), single trailing newline handling, delimiter split (\r\n, \n, \r, ,, ;), empty-slot counter
│   ├── csvSerialize.ts      # 100% pure RFC-4180 CSV serializer: 512-char raw cap, formula neutralization (incl. leading \n), UTF-8 BOM prefix
│   └── browserDownload.ts   # Thin browser-only DOM adapter (Blob URL create/revoke + <a download>); imported ONLY by UI event handlers
├── validators/
│   ├── validateCin.ts       # Step 6 canonical 21-char CIN validator + semantic checks (referencing src/data/*) & Step 8 CIN candidate diagnostics
│   ├── validateLlpin.ts     # Step 6 canonical 8-char LLPIN validator + zero-serial warning & Step 8 LLPIN candidate diagnostics
│   ├── detectOutOfScope.ts  # Step 7 heuristic classifiers for PAN, GSTIN, DIN/DPIN, FCRN (Approved Decision 5 — runs ONLY after Step 6 fails)
│   ├── classifyMalformed.ts # Step 8 conservative ordered malformed-candidate router (Rules 8.1–8.7)
│   └── classifySeverity.ts  # Single source of truth computing overall ValidationStatus from errors/warnings/infos
├── services/
│   ├── checkIdentifier.ts   # Single-entry 8-step pipeline with fault isolation & derived wasNormalized() helper
│   ├── checkBatch.ts        # Batch pipeline: Step 0 byte guard -> parse -> 2,000-entry cap -> chunked AbortSignal/onProgress execution -> safe dedupe -> summary
│   └── formatResults.ts     # Pure plain-text copy formatter, CSV row mapper (delegating to csvSerialize.ts), JSON export builder
├── components/
│   ├── Badge.tsx            # Restrained status & provenance pills (compact label + accessible full tooltip)
│   ├── DisclaimerBanner.tsx # Persistent "Syntactically Valid — Format Verified (Not MCA Registry-Verified)" boundary notice
│   ├── CopyButton.tsx       # User-gesture clipboard action with accessible aria-live feedback & manual fallback
│   └── EmptyState.tsx       # Zero-instruction onboarding state with clearly labeled hypothetical sample trigger
├── features/
│   ├── input/
│   │   └── IdentifierInputPanel.tsx  # Textarea, live UTF-8 byte & token hint, Validate / Clear / Load Hypothetical Sample, active sample notice
│   ├── summary/
│   │   └── BatchSummaryBar.tsx       # Accessible aria-pressed KPI filter cards (Total, Valid, Warnings, Invalid, Out-of-Scope, Duplicates, Empty)
│   └── results/
│       ├── ResultsToolbar.tsx        # Type filters (All/CIN/LLPIN/Out-of-Scope), search box, Copy menu, Export CSV/JSON (uses browserDownload.ts)
│       ├── ResultsTable.tsx          # Desktop (>=768px) paginated ledger table with scope="col" headers & compact status pills
│       ├── ResultCardList.tsx        # Mobile (<768px) stacked cards
│       ├── DecodedDetailDrawer.tsx   # Accessible dialog (role="dialog", Escape close, focus restore): CIN breakdown / LLPIN opacity, provenance, issues, raw vs. normalized
│       └── PaginationControls.tsx    # 50 rows/page navigation
├── styles/
│   ├── tokens.css           # Palette, system/self-hosted typography scale, spacing, radii, shadows, focus rings
│   ├── global.css           # Reset, base typography, accessible utility styles
│   └── layout.css           # Responsive container, grid, print-safe rules
├── tests/
│   ├── unit/                # Pure Vitest tests (node env, zero DOM): normalize, cin, llpin, outOfScope, malformed, referenceData, batch, csvSerialize, date
│   └── ui/                  # React Testing Library tests (jsdom): onboarding, sample banner, batch flows, filters, ARIA/keyboard drawer, copy/export
├── App.tsx                  # Page shell + local batch state + AbortController / runId cancellation orchestration
└── main.tsx                 # React root bootstrap
```

### 3.1 Ten-Concern Responsibility Matrix

| Architecture Concern | Owning Module(s) | UI / DOM-Free? |
| :--- | :--- | :---: |
| 1. User interface & browser adapters | `src/components/`, `src/features/`, `src/App.tsx`, `src/styles/`, `src/utils/browserDownload.ts` | No (UI / browser layer) |
| 2. Input handling & normalization | `src/utils/parseBatchInput.ts`, `src/utils/normalize.ts` | Yes |
| 3. CIN validation | `src/validators/validateCin.ts` | Yes |
| 4. LLPIN validation | `src/validators/validateLlpin.ts` | Yes |
| 5. Reference datasets | `src/data/*` | Yes |
| 6. Decoding & interpretation | `src/validators/validateCin.ts` + `src/data/*` (emitting typed `DecodedPayload`) | Yes |
| 7. Validation result formatting | `src/services/formatResults.ts`, `src/utils/csvSerialize.ts` | Yes |
| 8. Error, warning & malformed classification | `src/validators/classifySeverity.ts`, `src/validators/classifyMalformed.ts`, `src/types/validation.ts` | Yes |
| 9. Batch processing | `src/services/checkBatch.ts`, `src/services/checkIdentifier.ts` | Yes |
| 10. Testing | `src/tests/unit/` (Node) & `src/tests/ui/` (jsdom) | Split cleanly |

---

## 4. Dependency Direction & Acyclic Guarantee

Dependencies flow strictly **downward**. Circular imports and upward imports are prohibited (enforced via ESLint `import/no-cycle` or code review).

- `types/` imports **nothing**.
- `data/` imports only `types/`.
- Pure `utils/` (`date.ts`, `normalize.ts`, `parseBatchInput.ts`, `csvSerialize.ts`) import only `types/` (zero React, zero DOM).
- `utils/browserDownload.ts` is a thin browser-only helper imported **exclusively** by UI event handlers in `features/results/ResultsToolbar.tsx` — never imported by `services/`, `validators/`, `data/`, or pure `utils/` (`AUD-M01`).
- `validators/` imports `types/`, `data/`, and pure `utils/`.
- `services/` imports `types/`, `validators/`, and pure `utils/`.
- `components/` imports only `types/` (and React / CSS Modules).
- `features/` imports `components/`, `services/` (formatters), `utils/browserDownload.ts` (in export click handler only), and `types/`.
- `App.tsx` connects `features/` and `services/checkBatch.ts`.
- **Absolute Rule:** Zero React, CSS, or DOM (`window`/`document`) imports are permitted anywhere inside `types/`, `data/`, `validators/`, `services/`, or pure `utils/`.

### 4.1 Architecture Diagram

```mermaid
flowchart TD
    UI["UI Layer: App.tsx and src/features/"]
    CMP["Shared Primitives: src/components/"]
    DL["Browser Adapter: src/utils/browserDownload.ts"]
    SVC["Orchestration & Formatting: src/services/"]
    VAL["Validators & Classifiers: src/validators/"]
    DATA["Static Reference Datasets: src/data/"]
    UTIL["Pure Utilities: src/utils/ (date, normalize, parseBatchInput, csvSerialize)"]
    TYPES["Domain Contracts: src/types/"]
    UNIT["Vitest Unit Tests (Node): src/tests/unit/"]
    UITEST["RTL Integration Tests (jsdom): src/tests/ui/"]

    UI --> CMP
    UI --> DL
    UI --> SVC
    UI --> TYPES
    CMP --> TYPES
    SVC --> VAL
    SVC --> UTIL
    SVC --> TYPES
    VAL --> DATA
    VAL --> UTIL
    VAL --> TYPES
    DATA --> TYPES
    UTIL --> TYPES
    UNIT -.-> SVC
    UNIT -.-> VAL
    UNIT -.-> UTIL
    UNIT -.-> DATA
    UITEST -.-> UI
```

---

## 5. Application Data Flow & Validation Result Model

### 5.1 Deterministic Pipeline Data-Flow Diagram (`AUD-C02`, `AUD-C04`)

This flow matches `docs/validation-policy.md` §4 verbatim:

```mermaid
flowchart LR
    RAW["Raw Textarea Input"]
    BYTE["Step 0: UTF-8 Byte Guard (<= 262,144 B / 256 KiB; reject full batch if exceeded)"]
    PARSE["parseBatchInput: strip 1 trailing newline, split on newline/comma/semicolon, count empties, cap 2,000"]
    TOK["Steps 1-4 (per token): <=256 len guard -> outer trim/BOM/NBSP -> ASCII uppercase -> LLPIN sep & allowlisted Unicode dash"]
    ASCII["Step 5: Reject remaining non-ASCII / control / zero-width chars"]
    CANON["Step 6: Canonical CIN (21) & LLPIN (8) validation + reference lookup"]
    OOS["Step 7: detectOutOfScope (PAN, GSTIN, DIN/DPIN, FCRN) ONLY if Step 6 fails"]
    MAL["Step 8: classifyMalformed (Rules 8.1-8.7: CSV quotes, CIN/LLPIN strong candidates, UNKNOWN fallback)"]
    SEV["classifySeverity: valid / valid_with_warnings / invalid"]
    DEDUPE["Safe Deduplication (normalized key OR exact rawInput for oversized/non-ASCII)"]
    SUM["Summary Aggregation, AbortSignal Check & Pagination (50 rows/page)"]
    OUT["Desktop Table / Mobile Cards / Accessible Drawer / Copy & Formula-Safe CSV+BOM/JSON Export"]

    RAW --> BYTE
    BYTE -->|"<= 262,144 B"| PARSE --> TOK --> ASCII
    BYTE -->|"> 262,144 B"| GUARDERR["BatchValidationResult with RAW_INPUT_TOO_LARGE & entries: []"]
    ASCII -->|"Printable ASCII"| CANON
    ASCII -->|"Disallowed char"| SEV
    CANON -->|"Canonical match"| SEV
    CANON -->|"Not canonical"| OOS
    OOS -->|"Out-of-scope match"| SEV
    OOS -->|"No match"| MAL --> SEV
    SEV --> DEDUPE --> SUM --> OUT
```

### 5.2 Conceptual TypeScript Result & Contract Model

> The interfaces below are **design specifications only**. No `src/` files have been created in Phase 2.

```ts
export type ValidationStatus = 'valid' | 'valid_with_warnings' | 'invalid';

export type IssueSeverity = 'error' | 'warning' | 'info';

/** Inferred structural candidate used for diagnostic routing (AUD-C03). */
export type CandidateType = 'CIN' | 'LLPIN' | 'OUT_OF_SCOPE' | 'UNKNOWN';

/** Final validated identifier type; CIN/LLPIN only when canonical syntax passes (AUD-C03). */
export type IdentifierType = 'CIN' | 'LLPIN' | 'OUT_OF_SCOPE' | 'UNKNOWN';

export type OutOfScopeKind = 'PAN' | 'GSTIN' | 'DIN_DPIN' | 'FCRN';

export type ReferenceVerificationStatus =
  | 'official_direct'          // Confirmed in directly inspected official MCA PDF (e.g. metadata.pdf for DL, PTC, OPC)
  | 'reference_catalog_match'  // Matches bundled official MoSPI NIC-2008 catalog; does NOT verify original historical NIC version or current MoA activity (AUD-C01)
  | 'corroborated_real_entity' // Confirmed on real named registered entities / institutional registry
  | 'baseline_secondary'       // Consistent secondary list; live MCA CSV verification pending
  | 'secondary_unverified'     // Secondary-documented only (FLC, ULT, ULL, GAP)
  | 'disputed'                 // Conflicting or transitional claims (TS, OD, UT, LA, ME, etc.)
  | 'unknown'                  // Absent from bundled reference data
  | 'not_applicable';

/** Canonical per-token deduplicated order matches docs/validation-policy.md §4.2. */
export type NormalizationAction =
  | 'trimmed_outer_whitespace'
  | 'stripped_leading_bom'
  | 'replaced_nbsp'
  | 'uppercased'
  | 'replaced_unicode_dash'
  | 'normalized_separator_whitespace'
  | 'inserted_llpin_hyphen';

/** Exhaustive, single-source-of-truth per-row issue code union (AUD-I06). */
export type ValidationIssueCode =
  // Input guards & normalization
  | 'INPUT_TOKEN_TOO_LONG'
  | 'INPUT_NON_ASCII_OR_CONTROL_CHAR'
  | 'INPUT_QUOTED_CSV_VALUE'
  | 'INPUT_TRIMMED'
  | 'INPUT_UPPERCASED'
  | 'INPUT_BOM_STRIPPED'
  | 'INPUT_NBSP_NORMALIZED'
  | 'LLPIN_NORMALIZED_HYPHEN_INSERTED'
  | 'LLPIN_NORMALIZED_UNICODE_DASH'
  | 'LLPIN_NORMALIZED_WHITESPACE'
  // CIN structural errors
  | 'CIN_UNEXPECTED_SEPARATOR'
  | 'CIN_INVALID_LENGTH'
  | 'CIN_INVALID_LISTING_STATUS'
  | 'CIN_INVALID_NIC_FORMAT'
  | 'CIN_INVALID_JURISDICTION_FORMAT'
  | 'CIN_INVALID_YEAR_FORMAT'
  | 'CIN_INVALID_COMPANY_TYPE_FORMAT'
  | 'CIN_INVALID_SERIAL_FORMAT'
  // CIN semantic errors, warnings & infos
  | 'CIN_INVALID_YEAR_ZERO'
  | 'CIN_FUTURE_INCORPORATION_YEAR'
  | 'CIN_PRE_1850_YEAR'
  | 'CIN_LEGACY_PRE_1956_YEAR'
  | 'CIN_OPC_PRE_2014_YEAR'
  | 'CIN_UNUSUAL_LISTING_CLASS'
  | 'CIN_NIC_ZERO_CODE'
  | 'CIN_NIC_LEGACY_PLACEHOLDER'
  | 'CIN_NIC_NOT_IN_2008'
  | 'CIN_NIC_LEGACY_VERSION_CAVEAT'
  | 'CIN_JURISDICTION_CONTEXT'
  | 'CIN_JURISDICTION_UNVERIFIED_OR_DISPUTED'
  | 'CIN_JURISDICTION_UNKNOWN'
  | 'CIN_COMPANY_TYPE_SECONDARY_UNVERIFIED'
  | 'CIN_COMPANY_TYPE_INFORMAL_ALIAS'
  | 'CIN_COMPANY_TYPE_UNKNOWN'
  | 'CIN_ZERO_SERIAL'
  // LLPIN structural errors & semantic warnings
  | 'LLPIN_INVALID_SEPARATOR_POSITION'
  | 'LLPIN_INVALID_PREFIX'
  | 'LLPIN_INVALID_SERIAL'
  | 'LLPIN_ZERO_SERIAL'
  // Out-of-scope & unknown format errors
  | 'OUT_OF_SCOPE_PAN'
  | 'OUT_OF_SCOPE_GSTIN'
  | 'OUT_OF_SCOPE_DIN_DPIN'
  | 'OUT_OF_SCOPE_FCRN'
  | 'UNKNOWN_IDENTIFIER_FORMAT'
  // Batch & fault-isolation codes
  | 'DUPLICATE_IDENTIFIER'
  | 'INTERNAL_VALIDATION_ERROR';

export interface ValidationIssue {
  code: ValidationIssueCode;
  severity: IssueSeverity;
  field?: string;                   // e.g. 'listingStatus', 'nicCode', 'jurisdictionCode', 'llpin'
  positionRange?: [number, number]; // 1-based inclusive range for CIN/LLPIN diagnostics
  message: string;                  // Plain-language explanation for CAs/lawyers/owners
  guidance?: string;                // Actionable next step (e.g. verify on MCA21)
}

export interface DecodedField<T = string> {
  rawCode: string;
  decodedLabel: string | null;
  value?: T;
  verificationStatus: ReferenceVerificationStatus;
  sourceAttribution: string;
  isPotentiallyStale: boolean;      // True for mutable CIN fields (listing, NIC, state, class)
  note?: string;
}

export interface CinDecodedResult {
  kind: 'CIN';
  listingStatus: DecodedField<'listed' | 'unlisted'>;
  nicCode: DecodedField<string> & {
    classificationVersion:
      | 'NIC-2008'
      | 'NIC-2008_LEGACY_CAVEAT'
      | 'LEGACY_PLACEHOLDER_99999'
      | 'UNMATCHED_IN_NIC_2008';
    /** Qualified UI label, e.g. 'NIC-2008 Reference Match — Historical Classification May Differ' (AUD-C01). */
    matchQualifier: string | null;
    section?: string;
    division?: string;
  };
  jurisdiction: DecodedField<string>;
  incorporationYear: DecodedField<number>;
  companyType: DecodedField<string> & {
    registryTier: 'corroborated' | 'secondary_unverified' | 'informal_alias' | 'unknown';
  };
  registrationNumber: DecodedField<string>;
}

/**
 * Intentionally contains NO state, ROC, year, industry, or legal-class fields.
 * LLPIN is a global sequential opaque identifier (starting AAA-0001, April 2009).
 */
export interface LlpinDecodedResult {
  kind: 'LLPIN';
  prefix: DecodedField<string>;
  sequenceNumber: DecodedField<string>;
  opacityNotice: string; // Explains MCA lookup is required for state, date, partners, status
}

export interface OutOfScopeDecodedResult {
  kind: 'OUT_OF_SCOPE';
  detectedFormat: OutOfScopeKind;
  explanation: string;
}

export interface NoneDecodedResult {
  kind: 'NONE';
}

export type DecodedPayload =
  | CinDecodedResult
  | LlpinDecodedResult
  | OutOfScopeDecodedResult
  | NoneDecodedResult;

export interface DuplicateMeta {
  isDuplicate: boolean;
  canonicalKey: string;
  dedupeBasis: 'normalized' | 'exact_raw'; // Prevents empty/truncated key collisions (AUD-I07)
  firstRowIndex: number;                   // 1-based non-empty entry index
  occurrenceIndices: number[];
  occurrenceCount: number;
}

export interface StructuralCheckSummary {
  lengthOk: boolean;
  alphabetOk: boolean;
  patternOk: boolean;
  expectedLength: number | null;
  actualLength: number;
}

export interface ValidationResult {
  rowIndex: number;               // 1-based index among parsed non-empty entries
  sourcePosition: number;         // 1-based original delimiter slot (accounts for blank entries)
  rawInput: string;               // Exact original token (preserved untouched)
  displayInput: string;           // Safe truncated view if rawInput > 256 chars
  normalizedInput: string;        // Canonical form (e.g. 'AAA-1234'); '' if rejected at Step 1; preserves surrounding quotes if rejected at Rule 8.1; post-Step-4 value (not used for dedupe) if rejected at Step 5
  normalizationActions: NormalizationAction[];
  candidateType: CandidateType;   // Diagnostic candidate classification (AUD-C03)
  identifierType: IdentifierType; // Final validated identifier type (AUD-C03)
  status: ValidationStatus;
  /** Compile-time safeguard: client-side checker never claims live MCA verification. */
  registryVerificationStatus: 'not_verified_offline';
  structural: StructuralCheckSummary;
  decoded: DecodedPayload;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  infos: ValidationIssue[];
  duplicateMeta: DuplicateMeta | null;
}

/**
 * Derived normalization helper (AUD-M05).
 * Do NOT duplicate as mutable stored state; derive directly from normalizationActions.
 */
export function wasNormalized(result: Pick<ValidationResult, 'normalizationActions'>): boolean {
  return result.normalizationActions.length > 0;
}

export interface BatchSummary {
  totalParsedSlots: number;
  emptyEntryCount: number;
  processedCount: number;
  truncatedOverLimitCount: number;
  validCount: number;
  validWithWarningsCount: number;
  invalidCount: number;
  cinCount: number;
  llpinCount: number;
  outOfScopeCount: number;
  unknownCount: number;
  uniqueNormalizedCount: number;
  duplicateOccurrenceCount: number;
  duplicateGroupCount: number;
  processingTimeMs: number;
}

export interface BatchLimitConfig {
  maxEntries: number;         // Default: 2000 (post-split token-boundary cap)
  chunkThreshold: number;     // Default: 500
  chunkSize: number;          // Default: 250
  maxRawBytes: number;        // Default: 262144 (exact 256 KiB measured in UTF-8 bytes)
  maxTokenLength: number;     // Default: 256 UTF-16 code units per token
}

export interface InputGuardError {
  code: 'RAW_INPUT_TOO_LARGE';
  maxBytes: number;           // 262144
  actualBytes: number;
  message: string;
}

export interface BatchRunOptions {
  limits?: Partial<BatchLimitConfig>;
  nowMs?: number;             // Injected clock for deterministic IST year evaluation
  signal?: AbortSignal;       // Cooperative cancellation before/between chunks (AUD-I06)
  onProgress?: (processed: number, total: number) => void;
}

export interface BatchValidationResult {
  entries: ValidationResult[];
  summary: BatchSummary;
  limits: BatchLimitConfig;
  rawInputBytes: number;                  // Exact UTF-8 byte length of raw batch input
  evaluatedIstYear: number;               // IST (UTC+05:30) year used for future-year checks
  inputGuardError: InputGuardError | null;// Populated when rawInputBytes > maxRawBytes (entries: [])
  wasInputTruncated: boolean;             // True only when parsed non-empty tokens > maxEntries
  truncationNotice: string | null;
  evaluatedAtIso: string;
}
```

### 5.3 Key Semantic Guarantees in the Data Model

- **Syntax vs. MCA Verification:** `registryVerificationStatus` is typed as the literal `'not_verified_offline'`.
- **Historical & Staleness Awareness:** CIN `DecodedField` flags `isPotentiallyStale: true` for listing status, NIC, jurisdiction, and company type; every NIC-2008 match carries `verificationStatus: 'reference_catalog_match'` (never unqualified `'official_direct'`), and legacy caveat matches carry `matchQualifier: 'NIC-2008 Reference Match — Historical Classification May Differ'` (year cutoff policy conditional on `ADR-013` approval; year `0000` explicitly excluded).
- **Candidate vs. Final Type Separation:** Malformed inputs always carry `identifierType: 'UNKNOWN'` even when strong structural evidence sets `candidateType: 'CIN'` or `'LLPIN'` for targeted error messages.
- **No Redundant Normalization State:** `wasNormalized(result)` is derived strictly from `normalizationActions.length > 0` (`AUD-M05`).
- **Unknown Reference ≠ Malformed:** A CIN with an unmatched NIC code or secondary-unverified company type keeps `structural.patternOk: true`.
- **LLPIN Opacity:** TypeScript literally forbids attaching `state`, `year`, or `industry` to `LlpinDecodedResult`.

---

## 6. Component Hierarchy & UX Architecture

### 6.1 Proposed Component Hierarchy

```text
App (owns rawText, batchResult, activeFilter, selectedRowIndex, active AbortController + runId ref)
├── Header (FileSure CIN & LLPIN Checker branding + concise subtitle)
├── DisclaimerBanner (persistent: "Format & structure validation only — not live MCA21 verification")
├── IdentifierInputPanel
│   ├── Accessible <textarea> (monospace, paste-friendly; live UTF-8 byte indicator against 256 KiB guard)
│   ├── SampleActiveNotice (dismissible banner shown ONLY when hypothetical sample batch is active — AUD-M04)
│   ├── Live input hint (supports newlines, commas, semicolons; live token estimate)
│   └── Action row: Validate Identifiers (primary), Load Hypothetical Sample (secondary), Clear (ghost)
├── [EmptyState]               (shown before first run; lists 1-line synthetic examples & hypothetical fixture notice)
├── [LoadingBanner]            (shown only during async chunked runs > 500 entries with live onProgress count & Cancel/Clear)
└── [Results Workspace]        (shown after validation run)
    ├── InputGuardAlert        (shown when inputGuardError?.code === 'RAW_INPUT_TOO_LARGE' — exact actual vs. 262,144 B)
    ├── TruncationAlert        (shown when wasInputTruncated === true — > 2,000 non-empty entries)
    ├── BatchSummaryBar        (clickable aria-pressed KPI filter cards: Total, Valid, Warnings, Invalid, Out-of-Scope, Duplicates, Empty)
    ├── ResultsToolbar         (type filters All/CIN/LLPIN/Out-of-Scope, text search, Copy menu, Export CSV/JSON)
    ├── ResultsTable           (desktop >= 768px: scope="col" headers, compact status pills, key decoded / primary note, Inspect)
    ├── ResultCardList         (mobile < 768px: stacked cards mirroring key fields + Inspect button)
    ├── PaginationControls     (50 rows/page, total range indicator, Previous/Next)
    └── DecodedDetailDrawer    (accessible dialog: full status disclaimer, position-by-position CIN grid OR LLPIN opacity card, provenance & NIC-2008 caveat badges, errors/warnings/infos, raw vs. normalized diff, Copy button)
```

### 6.2 Professional SaaS UX, Copy & Accessibility Contracts (`AUD-I02`, `AUD-M02`, `AUD-M03`, `AUD-M04`)

- **Audience Tone:** Trustworthy, restrained legal-tech / accounting-software aesthetic — closer to a precision ledger than a consumer dashboard.
- **Typography (Zero Third-Party Network Calls — `AUD-I02`):** Use crisp **system UI sans-serif** (`system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`) and **system monospace** (`ui-monospace, 'Cascadia Mono', 'SFMono-Regular', Consolas, monospace`) stacks — or locally bundled, self-hosted WOFF2 files served from `'self'` — with `font-variant-numeric: tabular-nums`. **Never** load Google Fonts or any third-party CDN font stylesheet.
- **Restrained Palette & CSP-Safe Styling:** Neutral off-white canvas (`#F8FAFC`), white surfaces (`#FFFFFF`), slate borders (`#CBD5E1` / `#E2E8F0`), deep ink (`#0F172A`), muted navy/indigo primary accent, plus semantic tints meeting **WCAG AA contrast (≥4.5:1)**. All styling uses CSS Modules and CSS custom properties — **zero inline React `style={{ ... }}` attributes** so strict `style-src 'self'` CSP works cleanly.
- **Honest Status Copy (`AUD-M02`):**
  - Dense table/card pills display compact non-misleading labels: **`Format Valid`**, **`Format Valid · Warnings`**, **`Invalid`** (paired with an accessible tooltip containing the full disclaimer).
  - The persistent `DisclaimerBanner`, `DecodedDetailDrawer` header, and CSV/JSON exports display the complete copy: *"Syntactically Valid — Format Verified (Not MCA Registry-Verified)"* / *"Syntactically Valid with Warnings (Not MCA Registry-Verified)"*.
- **Hypothetical Sample Labeling (`AUD-M04`):** The sample trigger is labeled **"Load Hypothetical Sample"**. While sample text is loaded, a visible notice states *"Hypothetical sample batch loaded — synthetic test fixtures only, not real registered companies or LLPs"* so users never confuse sample rows with client data.
- **Explicit Accessibility (ARIA & Keyboard) Contracts (`AUD-M03`):**
  - Dedicated `aria-live="polite"` status region announcing batch completion counts, guard/truncation alerts, and copy/export feedback.
  - `DecodedDetailDrawer` uses `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, traps/manages focus cleanly, closes on `Escape` key press, and **restores focus to the triggering Inspect button** upon close.
  - Clickable filter KPI cards in `BatchSummaryBar` and type-filter buttons in `ResultsToolbar` are native `<button type="button">` elements exposing `aria-pressed="true" | "false"`.
  - `ResultsTable` uses semantic `<table>`, `<thead>`, and `<th scope="col">` headers with keyboard-focusable Inspect actions.
  - Mobile (`<768px`) swaps to `ResultCardList` + modal bottom-sheet drawer with `≥44px` touch targets.
- **Explicit State Matrix:** Empty, Sample Active, Typing/Approaching 256 KiB Guard, Oversized Raw Input Error (`RAW_INPUT_TOO_LARGE`), Chunked Loading (`>500` entries with progress), All-Valid, Mixed Batch, All-Invalid/Out-of-Scope, Truncated (`>2,000` entries), Empty Filter Match, and Clipboard/Export Error feedback.

---

## 7. Batch-Processing Design (`AUD-C04`, `AUD-I06`, `AUD-I07`)

| Aspect | Design Specification | Justification |
| :--- | :--- | :--- |
| **Step 0: Raw UTF-8 Byte Guard** | **`262,144` bytes (`256 KiB`)** measured via `new TextEncoder().encode(rawInput).length` **before** delimiter splitting. If exceeded, reject the **complete batch** with `inputGuardError: { code: 'RAW_INPUT_TOO_LARGE', maxBytes: 262144, actualBytes, message }` and `entries: []`. **Never** slice raw text mid-token or partially validate. | Protects browser memory and guarantees a valid 21-char CIN is never bisected into a fabricated syntax error. |
| **Supported Delimiters & Single Final Newline** | Newlines (`\r\n`, `\n`, `\r`), commas (`,`), semicolons (`;`). Internal spaces inside a token are **preserved**. If non-empty input ends with a **single** line ending (`\r\n`, `\n`, `\r`) preceded by a non-newline char, strip that one final line ending before splitting (Excel column paste yields `emptyEntryCount: 0`; multiple trailing newlines `\n\n` yield `emptyEntryCount: 1`). | Matches Excel column paste, CSV rows, and email lists without creating noisy false empty-slot banners on normal Excel pastes. |
| **Empty Entries** | Interior blank lines, whitespace-only lines, and consecutive/trailing `,` or `;` are preserved as empty slots and counted transparently in `BatchSummary.emptyEntryCount` without generating blank result rows. | Prevents silent data hiding when pasted spreadsheets contain blank cells. |
| **Quoted CSV Tokens** | Tokens wrapped in surrounding double quotes (`"U62011DL2020PTC123456"`, `"AAA-1234"`) are **NOT** silently stripped (quotes remain intact in both `rawInput` and `normalizedInput`). A read-only candidate-only probe on `postStep3Token.slice(1, -1)` classifies canonical CIN / canonical LLPIN / missing-hyphen LLPIN into `candidateType` (`'CIN'` or `'LLPIN'`) while returning `identifierType: 'UNKNOWN'`, `status: 'invalid'`, and `INPUT_QUOTED_CSV_VALUE` (`error`). | Prevents silent reinterpretation or exposure of unquoted inner values while giving actionable guidance. |
| **Duplicate Detection** | Executed post-validation preserving row order. Valid/normalized ASCII tokens group by `normalizedInput` (`dedupeBasis: 'normalized'`). Tokens failing `INPUT_TOKEN_TOO_LONG` or `INPUT_NON_ASCII_OR_CONTROL_CHAR` group **only** by exact `rawInput` equality (`dedupeBasis: 'exact_raw'`), preventing false collisions on empty or truncated keys. Duplicate flag is an **Informational Notice** (`DUPLICATE_IDENTIFIER`). | Accurately groups `aaa1234` and `AAA-1234` while guaranteeing distinct malformed/oversized inputs never collide. |
| **Fault Isolation** | Each token runs inside pure `checkIdentifier` wrapped by a defensive `try/catch` in `checkBatch`. An unexpected runtime error produces an `invalid` result with `INTERNAL_VALIDATION_ERROR` for that row only. | Guarantees one adversarial or broken entry never aborts the batch. |
| **Post-Split Batch Entry Cap** | **`2,000` non-empty entries** (`maxEntries`, independent of `maxRawBytes`). Splits cleanly on token boundaries: processes entries `1..2000`, sets `wasInputTruncated: true`, `truncatedOverLimitCount`, and renders `TruncationAlert`. | Covers real CA audit lists without DOM or memory exhaustion. |
| **Per-Token Length Guard** | **`256` characters** (`maxTokenLength`, checked at Step 1 before any normalization/regex). Oversized tokens fail immediately with `INPUT_TOKEN_TOO_LONG` and truncated `displayInput`. | Prevents regex/rendering blow-up from single pasted paragraphs. |
| **Chunked Execution & Cancellation (`AUD-I06`)** | For `≤ 500` entries: runs synchronously in one pass. For `501–2,000` entries: processes chunks of `250` yielding via `setTimeout(0)`, calling `options.onProgress?.(processed, total)` after each chunk and checking `options.signal?.aborted` before and between every chunk (rejecting deterministically with `DOMException('Batch validation aborted', 'AbortError')`). `App.tsx` tracks an active `AbortController` + `runId` ref so Clear or re-Validate aborts any in-flight run and prevents stale results from overwriting state. | Keeps the main thread responsive and eliminates async stale-result race conditions without Web Worker bundling complexity. |
| **UI Pagination** | **`50` rows/page** default (selectable 25 / 50 / 100). Filtering/searching operates across the full in-memory result array before slicing the page. | Avoids rendering 2,000 DOM rows simultaneously while keeping keyboard navigation simple. |

---

## 8. Security, Privacy & Export Safety (`AUD-I02`, `AUD-I03`)

| Risk Area | Mitigation |
| :--- | :--- |
| **Data Privacy / Zero-Network Guarantee** | 100% client-side execution. Zero backend APIs, zero third-party fonts/CDNs, zero analytics/telemetry, zero `localStorage` persistence of entered identifiers by default. |
| **Production CSP via HTTP Headers (`AUD-I02`)** | Serve strict CSP as a **static-host HTTP response header** (Cloudflare Pages `_headers`, Vercel `vercel.json`, Netlify `_headers`, CloudFront policy, or Nginx `add_header`) — **NOT** as a `<meta http-equiv="Content-Security-Policy">` tag in `index.html`:<br>`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`<br>*(Per W3C CSP Level 3, `frame-ancestors` is ignored in `<meta>` tags, and placing `connect-src 'none'` in `index.html` breaks Vite dev-server HMR WebSockets. Production static headers require no backend.)* |
| **Inline Styles & Fonts (`AUD-I02`)** | Ban React inline `style={{ ... }}` attributes in production UI (use CSS Modules/tokens) so `style-src 'self'` enforces without `'unsafe-inline'`. Use system font stacks or self-hosted WOFF2 assets under `'self'` — never Google Fonts. |
| **ReDoS (Regex Denial of Service)** | Strictly anchored, flat, linear-time regexes (zero nested quantifiers), guarded upstream by `maxRawBytes = 262,144` (Step 0) and `maxTokenLength = 256` (Step 1). |
| **XSS & Unsafe Rendering** | Render all `rawInput` and `normalizedInput` strictly via React JSX text interpolation. Ban `dangerouslySetInnerHTML`, `innerHTML`, `eval`, and `new Function`. |
| **Clipboard Security & Failure** | Call `navigator.clipboard.writeText` **only** inside direct user-click handlers. Handle rejected permissions gracefully with an `aria-live` error notice and selectable text fallback. |
| **CSV Export Safety & Encoding (`AUD-I03`)** | Implemented in zero-dependency pure `src/utils/csvSerialize.ts` with exact processing order per cell:<br>1. Cap exported `rawInput` values at **512 characters** (if `> 512`, slice first 512 chars + `'... [truncated]'`).<br>2. Neutralize CSV formula injection **before** RFC-4180 serialization: if any cell matches `/^[ \t\r\n]*[=+\-@\t\r\n]/` (covering leading spaces, tabs, CR, LF, and combinations before `=`, `+`, `-`, `@`), prepend a single quote `'`.<br>3. Apply strict RFC-4180 escaping (double internal `"` as `""`, wrap fields in `"..."`, use `\r\n` row terminators).<br>4. Export empty string `""` (never `"-"`) for absent LLPIN/Out-of-Scope/Unknown CIN metadata columns so no placeholder becomes `"'-"`.<br>5. Prepend a single UTF-8 BOM (`\uFEFF`) to the serialized CSV to improve character decoding in Microsoft Excel on Windows *(acknowledging spreadsheet CSV UTF-8 behavior varies across Excel versions/platforms)*. |
| **Blob Lifecycle (`AUD-M01`)** | `src/utils/browserDownload.ts` creates the Blob URL inside user-click handlers and revokes `URL.createObjectURL(blob)` promptly after triggering download. |
| **Supply-Chain / Dependencies** | Minimal runtime dependencies (React + React DOM only, plus optional `lucide-react` pending `ADR-012`). Committed lockfile + periodic `npm audit`. Zero secrets or `VITE_*` API keys needed. |

---

## 9. Reference-Data Provenance, Extraction & Deployment (`AUD-I05`)

### 9.1 Reproducible MoSPI NIC-2008 Extraction & Integrity Process (`AUD-I05`)

- **Authoritative Source:** MoSPI / CSO *National Industrial Classification (All Economic Activities) 2008* (`nic_2008_17apr09.pdf`, September 2008; `https://www.mospi.gov.in/sites/default/files/main_menu/national_industrial_classification/nic_2008_17apr09.pdf`) — MoSPI Part I reports 21 Sections (`A–U`), 88 Divisions, 238 Groups, 403 Classes, and 1,304 5-digit Sub-classes.
- **Zero Fabrication Policy:** The 5-digit NIC-2008 table in `src/data/nic2008.json` MUST NEVER be manually typed or LLM-generated, and the specification does **not** claim an exact bundled entry count until verified against the source PDF during Phase 3. During Phase 3, it will be built via a reproducible, version-controlled offline extraction script run against the official MoSPI PDF (or verified official MoSPI tabular file), storing a provenance header (`sourceUrl`, `sourceVersion`, `sourceFileSha256`, `extractedCount`, `extractedAt`).
- **Anomaly Investigation Protocol:** Direct inspection of `nic_2008_17apr09.pdf` in Phase 2 already surfaced source-document printing typos in the PDF (e.g., `20203` printed under Class `2030` on p. 64; `88230` under Class `8423` on p. 129; `95494` under Class `8549` on p. 131). Therefore, any extraction count variance from `1,304`, duplicate key, or hierarchy mismatch (where the first 2 digits of a 5-digit code fail to match its parent Division/Class) MUST be logged and manually verified against the PDF pages before committing `src/data/nic2008.json` — never silently patched or dropped.
- **Current Phase 2 Status:** Extraction has **not** yet been performed (`REQUIRES SOURCE VERIFICATION` during Phase 3 data generation). Mandatory Vitest integrity tests (`src/tests/unit/referenceData.test.ts`) will validate key format (`/^[0-9]{5}$/`), zero duplicates, audited count, Division/Section hierarchy consistency, and disjointness across Jurisdiction Tiers 1–3 and Company Type lists.

### 9.2 Deployment Considerations

- **Static Build Output:** `vite build` produces self-contained static HTML/CSS/JS assets in `dist/` with content-hashed filenames (`immutable`, long-TTL cache headers).
- **Hosting Options for `filesure.in`:** Can be hosted at a subdomain (e.g., `tools.filesure.in`) or subpath (e.g., `filesure.in/cin-checker/` using Vite `base` config) on Cloudflare Pages, Vercel, Netlify, AWS S3 + CloudFront, or Nginx, with production HTTP CSP headers configured at the static host layer (no backend required).
- **Asset Size Budget:** React + app shell ~50–65 KB gzipped; bundled `nic2008.json` ~25–35 KB gzipped. Total initial transfer remains lightweight (~100 KB gzipped) with zero runtime network requests.
- **Offline Capability:** Once loaded, the application functions completely offline. A service worker is intentionally deferred as unnecessary complexity for v1.
- **Browser Support:** Modern evergreen browsers (Chrome, Edge, Firefox, Safari — desktop and mobile). `TextEncoder`, `AbortSignal`, and `Clipboard API` (with graceful rejection fallback) are standard across all targets.

---

## 10. Architecture Trade-Offs & 10-Point Quality Self-Review

### 10.1 Summary of Key Trade-Offs

| Trade-Off | Choice Made | Cost Accepted |
| :--- | :--- | :--- |
| Client-only vs. Live MCA Proxy | Client-only SPA + static HTTP CSP headers | Cannot verify active status, legal name, or catch single-digit typos; gains privacy, zero server cost, instant UX, and legal safety (no CAPTCHA bypass). |
| Custom Validators vs. Zod | Pure TS modules | Slightly more explicit code; gains position-level diagnostics, conservative malformed routing, provenance tiers, and zero extra runtime dependency. |
| Reject-All Raw Byte Guard vs. Mid-String Slicing | Complete-batch reject above `262,144` UTF-8 bytes | User must split >256 KiB pastes manually; guarantees zero bisected tokens or false syntax errors. |
| Pagination (50/page) vs. Virtual Scrolling | Pagination | Users click pages instead of continuous scrolling; gains simpler accessibility, keyboard navigation, print friendliness, and zero virtualization bugs. |
| Bundled NIC-2008 vs. Lazy Fetch | Static ES JSON import | Adds ~25–35 KB gzipped to bundle; gains instant offline decoding compatible with `connect-src 'none'`. |
| Main-Thread Chunking (`AbortSignal`) vs. Web Worker | Main-thread `setTimeout(0)` chunks (`>500` rows) | Brief yield frames on huge batches; avoids Vite worker config complexity while staying well under 100 ms compute for 2,000 entries and eliminating stale-run races via `AbortSignal`. |

### 10.2 Architecture Quality Self-Review

| # | Review Criterion | Audit Assessment |
| :-: | :--- | :--- |
| 1 | Is every module's responsibility clear? | **Yes.** §3 defines exact file boundaries, a 10-concern ownership matrix, and clean separation of `csvSerialize.ts` vs. `browserDownload.ts`. |
| 2 | Are validation and decoding independent of UI? | **Yes.** Zero React/DOM imports permitted inside `types/`, `data/`, `validators/`, `services/`, or pure `utils/`. |
| 3 | Can reference datasets be updated without rewriting validation logic? | **Yes.** `jurisdictions.ts`, `companyTypes.ts`, and `nic2008.json` are isolated in `src/data/` and covered by `referenceData.test.ts`. |
| 4 | Can unknown codes be handled without false rejection? | **Yes.** Unmatched NIC codes trigger `info`, NIC-2008 matches use `'reference_catalog_match'` (with `CIN_NIC_LEGACY_VERSION_CAVEAT` cutoff conditional on `ADR-013` approval and excluding year `0000`), and unverified/unknown state & company-type codes trigger `warning` while preserving `structural.patternOk: true`. |
| 5 | Can the system be tested without rendering React components? | **Yes.** Parsing, normalization, validation, malformed routing, decoding, deduplication, cancellation, reference-data integrity, and CSV/JSON serialization all run in pure Node Vitest tests. |
| 6 | Can batch processing handle mixed and malformed inputs? | **Yes.** Pre-split byte guard, per-row fault isolation, single-trailing-newline handling, safe exact-raw dedupe keys for malformed rows, CSV-quote diagnostics, and non-silent 2,000-entry truncation ensure valid entries always succeed. |
| 7 | Is the architecture appropriate for a frontend-focused internship project? | **Yes.** Modular and senior-grade without unnecessary Redux, workers, micro-frontends, or backend servers. |
| 8 | Are all approved Phase 1 decisions preserved? | **Yes.** All 5 approved decisions are preserved verbatim. |
| 9 | Are research uncertainties explicitly represented? | **Yes.** `ReferenceVerificationStatus`, `CIN_NIC_LEGACY_VERSION_CAVEAT`, Tier 2 (`23` codes) pending `data.gov.in` corroboration, and `ADR-013` explicitly surface every uncertainty. |
| 10 | Is the proposed design unnecessarily complicated anywhere? | **No.** Main-thread `AbortSignal` chunking, zero-dependency pure CSV serialization, derived `wasNormalized()`, and no service worker/backend keep v1 lean and maintainable. |

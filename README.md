# FileSure CIN & LLPIN Checker

A privacy-first, 100% client-side browser application for validating and decoding Indian **Corporate Identification Numbers (CINs)** and **Limited Liability Partnership Identification Numbers (LLPINs)**, built for Chartered Accountants, corporate lawyers, business owners, and compliance professionals.

- **Live Deployment (Vercel):** https://cin-checker-jet-chi.vercel.app/
- **AI Conversation Transcripts & Prompt Log:** [ai-chats/](./ai-chats/)
- **Demonstration Video:** _(Pending upload — add link before final submission)_

> **Project Attribution:** Independent academic/portfolio internship assignment — not affiliated with any external commercial `filesure.in` entity.

> **Important Compliance Notice:** This tool performs **offline syntactic format validation and reference-code decoding only**. Neither CIN nor LLPIN contains a check digit, and no data is sent to any remote server or MCA API. Always verify entity existence, active status, directors/partners, and current filings on the official MCA21 Master Data portal (`mca.gov.in`).

---

## Key Features

- **Deterministic 8-Step Per-Token Pipeline:** Pre-split UTF-8 byte guard (`262,144` bytes / `256 KiB`), per-token length guard (`256` chars), outer ASCII whitespace/BOM/NBSP cleanup, ASCII case folding, transparent LLPIN hyphen/Unicode-dash/whitespace normalization with warnings, strict non-ASCII/control rejection, canonical CIN/LLPIN validation, post-canonical out-of-scope detection (`PAN`, `GSTIN`, `DIN/DPIN`, `FCRN`), and conservative malformed-input diagnostics.
- **Provenance-Tagged CIN Decoding:** Decodes listing status, 5-digit NIC-2008 reference matches (with legacy-version caveats for `1 <= incorporationYear <= 2008`, excluding invalid year `0000`), tiered State/ROC jurisdiction codes (`16` Tier 1 corroborated, `23` Tier 2 baseline secondary, `14` Tier 3 disputed/transitional), incorporation year evaluated against an injectable **IST (`UTC+05:30`)** clock, and split confirmed vs. secondary-documented unverified (`FLC`, `ULT`, `ULL`, `GAP`) company types.
- **Honest LLPIN Opacity:** Validates canonical `AAA-NNNN` (normalizing missing hyphens like `AAA1234` with visible warnings and preserved raw input) without fabricating state, year, or industry metadata.
- **Scalable Batch Processing:** Supports newline, comma, and semicolon delimiters; handles Excel single trailing line endings cleanly; isolates per-row faults; groups duplicates safely (`normalized` vs. `exact_raw`); processes up to `2,000` entries with cooperative `AbortSignal` chunking (`>500` rows, `250`/chunk) and `50`/page pagination.
- **Formula-Safe Exports:** Zero-dependency RFC-4180 CSV export prefixed with a UTF-8 BOM (`\uFEFF`), spreadsheet formula-injection neutralization (covering leading whitespace/CR/LF before `=`, `+`, `-`, `@`, `\t`, `\r`, `\n`), empty `""` for absent LLPIN metadata, and a 512-character raw-input export cap, alongside structured JSON export.
- **Accessible & Responsive UI:** WCAG AA+ verified contrast tokens, desktop ledger table (`<th scope="col">`), mobile card list (`<768px`), accessible modal detail drawer (`role="dialog"`, `aria-describedby`, `Tab`/`Shift+Tab` focus trap, `Escape`-to-close, body scroll lock, focus restoration), `Ctrl+Enter` quick validation, `aria-pressed` filter cards, `aria-live="polite"` status updates, and zero third-party network calls.

---

## Technology Stack

- **Frontend:** React 19, TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), Vite 6, CSS Custom Properties + CSS Modules, inline SVGs (zero runtime icon/UI/state libraries).
- **Testing & Quality:** Vitest, React Testing Library, `@testing-library/user-event`, `@testing-library/jest-dom`, ESLint (flat config with `typescript-eslint`, `react-hooks`, `jsx-a11y`), Prettier.

---

## Local Setup & Commands

```bash
npm install
npm run dev
```

| Script                  | Description                                                                                                           |
| :---------------------- | :-------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`           | Start Vite local development server                                                                                   |
| `npm run build`         | Run TypeScript project build (`tsc -b`) and Vite production bundle (`dist/`)                                          |
| `npm run preview`       | Preview the production build locally                                                                                  |
| `npm run test`          | Execute all unit and UI tests once via Vitest                                                                         |
| `npm run test:watch`    | Run Vitest in interactive watch mode                                                                                  |
| `npm run test:coverage` | Run Vitest with V8 coverage report                                                                                    |
| `npm run lint`          | Run ESLint across `src/` (enforces strict typing, a11y, zero `any`, zero `style={{}}`, pure-domain import boundaries) |
| `npm run typecheck`     | Run `tsc -b --noEmit`                                                                                                 |
| `npm run format`        | Format source files with Prettier                                                                                     |
| `npm run format:check`  | Verify Prettier formatting across the repository without modifying files                                              |

---

## Architecture Overview

Dependencies flow strictly top-down with **zero React or DOM imports** anywhere below the UI layer:

- `src/types/` — Discriminated-union result models, provenance enums, and the exhaustive 46-code `ValidationIssueCode` union.
- `src/data/` — Disjoint jurisdiction tiers (`jurisdictions.ts`), separated company-type tiers (`companyTypes.ts`), extracted MoSPI NIC-2008 dataset (`nic2008.json` + `nicLookup.ts`), and synthetic sample fixtures (`sampleBatch.ts`).
- `src/utils/` — Pure utilities (`date.ts`, `normalize.ts`, `parseBatchInput.ts`, `csvSerialize.ts`) plus UI-only `browserDownload.ts`.
- `src/validators/` — Pure `validateCin.ts`, `validateLlpin.ts`, `detectOutOfScope.ts`, `classifyMalformed.ts`, and `classifySeverity.ts`.
- `src/services/` — `checkIdentifier.ts`, `checkBatch.ts` (chunked `AbortSignal` runner + safe deduplication), and `formatResults.ts`.
- `src/components/`, `src/features/`, `src/styles/`, `src/App.tsx` — Responsive, accessible React UI.

See [docs/architecture.md](docs/architecture.md), [docs/validation-policy.md](docs/validation-policy.md), [docs/architecture-decisions.md](docs/architecture-decisions.md), [docs/test-case-matrix.md](docs/test-case-matrix.md), [docs/ui-ux-audit.md](docs/ui-ux-audit.md), and [docs/design-system.md](docs/design-system.md) for full technical and design specifications.

---

## Reference-Data Provenance & Offline Limitations

- **NIC-2008 Dataset (`src/data/nic2008.json`):** Reproducibly extracted from the official MoSPI / CSO publication _National Industrial Classification (All Economic Activities) 2008_ (`nic_2008_17apr09.pdf`, September 2008; SHA-256 `bedd891d8ab05305e1fde4cf125fbbc2c42e58395070622a67d6329c56bd6d37`) via `scripts/extract-nic2008.py`.
  - MoSPI Part I reports `1,304` five-digit sub-classes; the PDF Detailed Structure pages yield **`1,290` verified unique 5-digit sub-classes** (`0` duplicates, `0` empty descriptions), with all source-PDF printing anomalies (e.g., `20203`, `65020`, `88230`, `95494`, `96903–96908`) recorded transparently in `nic2008.json` metadata.
  - The legacy-version caveat (`1 <= incorporationYear <= 2008`, centralized in `src/data/nicLookup.ts`) is grounded in MoSPI's September 2008 publication date and is **not** an officially confirmed MCA21 rollout date.
- **Jurisdiction & Company-Type Provenance:** Tier 1 (`16` codes) and Corroborated Company Types (`8` codes) reflect Phase 1 verified/corroborated records; Tier 2 (`23` codes) awaits live `data.gov.in` CSV corroboration; `FLC`, `ULT`, `ULL`, `GAP` remain separately labelled secondary-documented unverified codes.
- **Hosting & Security Headers:** Configured for free personal/portfolio deployment on **Vercel Hobby** (`*.vercel.app`) via [vercel.json](vercel.json), enforcing strict HTTP security headers (`Content-Security-Policy` with `connect-src 'none'` and `frame-ancestors 'none'`, `HSTS`, `COOP`, `CORP`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`), SPA fallback rewrites, and immutable `/assets/*` caching, with Node 22 LTS pinned via `.nvmrc`. See [docs/hosting-platform-decision.md](docs/hosting-platform-decision.md), [docs/deployment-guide.md](docs/deployment-guide.md), [docs/release-readiness-report.md](docs/release-readiness-report.md), and [docs/preview-deployment-checklist.md](docs/preview-deployment-checklist.md).

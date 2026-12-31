# FileSure CIN & LLPIN Checker — Test Case Matrix

> **Phase:** Phase 2 — Test Architecture & Verification Plan (Revised Post-Audit; **No tests executed yet**)  
> **Date:** 31 December 2026  
> **Fixture Hygiene Notice:** **EVERY identifier below is a HYPOTHETICAL / SYNTHETIC test fixture created solely for specification testing.** Serial numbers such as `123456`, `999999`, `000001`, `111111`, `0000`, and `1234` are illustrative placeholders — do **not** treat them as real registered companies or LLPs.  
> **MoSPI NIC-2008 Fixture Verification:** The 5-digit NIC fixtures used below (`62011`, `27101`, `52101`, `85101`) were directly verified present in `nic_2008_17apr09.pdf` (pp. 76, 110, 116, 129), and `27100` / `72900` were verified absent from NIC-2008 sub-classes, ensuring 100% deterministic expectations.  
> **Evidence Alignment Rule:** Disputed, transitional, legacy, or secondary-unverified research items (`TS`, `OD`, `UT`, `LA`, `DC`, `FLC`, `ULT`, `ULL`, `GAP`, `0001–1849`, `OPC < 2014`, `00000`, `000000`, `0000`, unknown NIC, legacy NIC-2008 caveat) are asserted as **`warning`** or **`info`** — **never** as hard errors.

---

## 1. Testing Strategy & Architecture

### 1.1 Two-Layer Test Pyramid

| Layer | Location | Runner / Env | Scope |
| :--- | :--- | :--- | :--- |
| **Layer 1: Unit Tests** | `src/tests/unit/*.test.ts` | **Vitest** (`node` env, zero React/DOM) | 100% of pure logic: `parseBatchInput`, `normalize`, `validateCin`, `validateLlpin`, `detectOutOfScope`, `classifyMalformed`, `classifySeverity`, `nicLookup`, `jurisdictions`, `companyTypes`, **`referenceData` integrity**, `checkIdentifier`, `checkBatch` (including `AbortSignal` & `onProgress`), `date` (injected IST clock), `formatResults`, `csvSerialize`. |
| **Layer 2: UI Integration Tests** | `src/tests/ui/*.test.tsx` | **Vitest** (`jsdom`) + **React Testing Library** + `user-event` + `jest-dom` | Core user workflows: onboarding empty state, hypothetical sample notice, batch paste, disclaimer & compact badge copy, `aria-pressed` summary filter pills, desktop/mobile rendering, pagination, accessible `DecodedDetailDrawer` (`role="dialog"`, `Escape` close, focus restoration), `aria-live` copy/export feedback, XSS inert rendering. |

### 1.2 Mandatory Test Determinism Rules

- Inject a fixed clock (`nowMs`) for all temporal tests: default `2026-12-31T10:00:00+05:30` (`evaluatedIstYear: 2026`) and IST rollover `2026-12-31T20:00:00Z` = `2027-01-01T01:30:00+05:30` (`evaluatedIstYear: 2027`).
- Never assert against live network calls or `mca.gov.in`.
- Assert `registryVerificationStatus === 'not_verified_offline'` across all result fixtures.
- Never assert `state`, `year`, or `industry` properties exist on `LlpinDecodedResult`.
- Every test case below specifies exact `candidateType`, exact `identifierType`, exact `status`, and exact `ValidationIssueCode[]` arrays (zero `"may include"` or slash-separated ambiguities).
- **Provisional `ADR-013` Gate Notice:** Every expectation below that depends on the provisional `1 <= incorporationYear <= 2008` cutoff for `CIN_NIC_LEGACY_VERSION_CAVEAT` (`REF-25`, `REF-26`, `REF-27`, `HIS-01`–`HIS-02d`, `UI-05`) is explicitly marked **`[Conditional on ADR-013]`** because `ADR-013` remains an open user-approval gate. Unconditional requirements (`verificationStatus === 'reference_catalog_match'`, never `'official_direct'`, `isPotentiallyStale === true`, and excluding year `0000` from `CIN_NIC_LEGACY_VERSION_CAVEAT`) apply regardless of which `ADR-013` cutoff option is selected.

---

## 2. Test Case Matrix (All 14 Categories)

### Category 1: CIN Structural Validation *(Hypothetical Fixtures)*

| Test ID | Hypothetical Input | Candidate Type | Identifier Type | Expected Status | Exact Expected Codes (Severity) | Key Assertions |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CIN-01` | `U62011DL2020PTC123456` | `CIN` | `CIN` | `valid` | `[]` | `lengthOk`, `alphabetOk`, `patternOk` true; `nicCode.verificationStatus === 'reference_catalog_match'`; `nicCode.classificationVersion === 'NIC-2008'`; `matchQualifier === 'NIC-2008 Reference Match'`; `wasNormalized(result) === false`; `registryVerificationStatus === 'not_verified_offline'`. |
| `CIN-02` | `L27100MH1995PLC123456` | `CIN` | `CIN` | `valid` | `['CIN_NIC_NOT_IN_2008']` (`info`) | `27100` is absent from MoSPI NIC-2008 (`2710` sub-classes are `27101–27104`); `listingStatus.value === 'listed'`; `isPotentiallyStale === true`. |
| `CIN-03` | `U62011DL2020PTC12345` *(20 chars)* | `CIN` | `UNKNOWN` | `invalid` | `['CIN_INVALID_LENGTH']` (`error`) | Routed via Rule 8.4 (intact 15-char CIN prefix + 5 trailing digits); reports expected 21 vs. actual 20. |
| `CIN-04` | `U62011DL2020PTC1234567` *(22 chars)* | `CIN` | `UNKNOWN` | `invalid` | `['CIN_INVALID_LENGTH']` (`error`) | Routed via Rule 8.4; reports expected 21 vs. actual 22. |
| `CIN-05` | `X62011DL2020PTC123456` | `CIN` | `UNKNOWN` | `invalid` | `['CIN_INVALID_LISTING_STATUS']` (`error`) | Routed via Rule 8.3b; `positionRange: [1, 1]`. |
| `CIN-06` | `U62A11DL2020PTC123456` | `CIN` | `UNKNOWN` | `invalid` | `['CIN_INVALID_NIC_FORMAT']` (`error`) | Routed via Rule 8.3a; `positionRange: [2, 6]`. |
| `CIN-07` | `U62011D12020PTC123456` | `CIN` | `UNKNOWN` | `invalid` | `['CIN_INVALID_JURISDICTION_FORMAT']` (`error`) | Routed via Rule 8.3a; `positionRange: [7, 8]`. |
| `CIN-08` | `U62011DL20A0PTC123456` | `CIN` | `UNKNOWN` | `invalid` | `['CIN_INVALID_YEAR_FORMAT']` (`error`) | Routed via Rule 8.3a; `positionRange: [9, 12]`. |
| `CIN-09` | `U62011DL2020P1C123456` | `CIN` | `UNKNOWN` | `invalid` | `['CIN_INVALID_COMPANY_TYPE_FORMAT']` (`error`) | Routed via Rule 8.3a; `positionRange: [13, 15]`. |
| `CIN-10` | `U62011DL2020PTC12345A` | `CIN` | `UNKNOWN` | `invalid` | `['CIN_INVALID_SERIAL_FORMAT']` (`error`) | Routed via Rule 8.3a; `positionRange: [16, 21]`. |
| `CIN-11` | `U 62011 DL 2020 PTC 123456` | `CIN` | `UNKNOWN` | `invalid` | `['CIN_UNEXPECTED_SEPARATOR']` (`error`) | Routed via Rule 8.2; spaces NOT silently stripped. |
| `CIN-12` | `U-62011-DL-2020-PTC-123456` | `CIN` | `UNKNOWN` | `invalid` | `['CIN_UNEXPECTED_SEPARATOR']` (`error`) | Routed via Rule 8.2; hyphens NOT silently stripped. |
| `CIN-13` | `U62A11D12020PTC123456` | `CIN` | `UNKNOWN` | `invalid` | `['CIN_INVALID_NIC_FORMAT', 'CIN_INVALID_JURISDICTION_FORMAT']` (`error`) | Rule 8.3a emits all failing segment errors left-to-right in one pass. |

### Category 2: LLPIN Structural Validation *(Hypothetical Fixtures)*

| Test ID | Hypothetical Input | Candidate Type | Identifier Type | Expected Status | Exact Expected Codes (Severity) | Key Assertions |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `LLP-01` | `AAA-1234` | `LLPIN` | `LLPIN` | `valid` | `[]` | `normalizedInput === 'AAA-1234'`; `wasNormalized(result) === false`; `decoded.kind === 'LLPIN'` with no state/year/industry fields. |
| `LLP-02` | `aab-0042` | `LLPIN` | `LLPIN` | `valid` | `['INPUT_UPPERCASED']` (`info`) | `normalizedInput === 'AAB-0042'`; `rawInput === 'aab-0042'`; `wasNormalized(result) === true`. |
| `LLP-03` | `AA-1234` | `LLPIN` | `UNKNOWN` | `invalid` | `['LLPIN_INVALID_PREFIX']` (`error`) | Routed via Rule 8.6c; notes expected 3 uppercase letters (found 2) and canonical 8-char length. |
| `LLP-04` | `AAAA-1234` | `LLPIN` | `UNKNOWN` | `invalid` | `['LLPIN_INVALID_PREFIX']` (`error`) | Routed via Rule 8.6c; notes expected 3 uppercase letters (found 4). |
| `LLP-05` | `AAA-123` | `LLPIN` | `UNKNOWN` | `invalid` | `['LLPIN_INVALID_SERIAL']` (`error`) | Routed via Rule 8.6d; notes expected 4 digits (found 3) and canonical 8-char length. |
| `LLP-06` | `AAA-12345` | `LLPIN` | `UNKNOWN` | `invalid` | `['LLPIN_INVALID_SERIAL']` (`error`) | Routed via Rule 8.6d; notes expected 4 digits (found 5). |
| `LLP-07` | `AAA-12A4` | `LLPIN` | `UNKNOWN` | `invalid` | `['LLPIN_INVALID_SERIAL']` (`error`) | Routed via Rule 8.6a; `positionRange: [5, 8]`. |
| `LLP-08` | `AAA--1234` | `LLPIN` | `UNKNOWN` | `invalid` | `['LLPIN_INVALID_SEPARATOR_POSITION']` (`error`) | Routed via Rule 8.5; double hyphen NOT auto-fixed. |
| `LLP-09` | `AA-B1234` | `LLPIN` | `UNKNOWN` | `invalid` | `['LLPIN_INVALID_SEPARATOR_POSITION']` (`error`) | Routed via Rule 8.5; misplaced hyphen NOT auto-fixed. |
| `LLP-10` | `AAA-0000` | `LLPIN` | `LLPIN` | `valid_with_warnings` | `['LLPIN_ZERO_SERIAL']` (`warning`) | Structurally valid; warns MCA sequence began at `AAA-0001`. |
| `LLP-11` | `A1A-1234` | `LLPIN` | `UNKNOWN` | `invalid` | `['LLPIN_INVALID_PREFIX']` (`error`) | Routed via Rule 8.6b; `positionRange: [1, 3]`. |
| `LLP-12` | `AAA0000` | `LLPIN` | `LLPIN` | `valid_with_warnings` | `['LLPIN_NORMALIZED_HYPHEN_INSERTED', 'LLPIN_ZERO_SERIAL']` (`warning`) | Combines Approved Decision 1 normalization warning + zero-serial warning. |

### Category 3: Normalization & CSV Quotes *(Approved Decision 1, `AUD-C02`, `AUD-I07` — Hypothetical Fixtures)*

| Test ID | Hypothetical Input | Candidate Type | Identifier Type | Expected Status | Exact Expected Codes (Severity) | Key Assertions |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `NRM-01` | `AAA1234` | `LLPIN` | `LLPIN` | `valid_with_warnings` | `['LLPIN_NORMALIZED_HYPHEN_INSERTED']` (`warning`) | `rawInput: 'AAA1234'`, `normalizedInput: 'AAA-1234'`, `wasNormalized(result): true`, `registryVerificationStatus: 'not_verified_offline'`. |
| `NRM-02` | `aaa1234` | `LLPIN` | `LLPIN` | `valid_with_warnings` | `['INPUT_UPPERCASED']` (`info`), `['LLPIN_NORMALIZED_HYPHEN_INSERTED']` (`warning`) | Both actions tracked in `normalizationActions`. |
| `NRM-03` | `AAA–1234` *(en-dash `\u2013`)* | `LLPIN` | `LLPIN` | `valid_with_warnings` | `['LLPIN_NORMALIZED_UNICODE_DASH']` (`warning`) | Normalized to ASCII `-` (`\u002D`) in Step 4 before Step 5. |
| `NRM-04` | `AAA—1234` *(em-dash `\u2014`)* | `LLPIN` | `LLPIN` | `valid_with_warnings` | `['LLPIN_NORMALIZED_UNICODE_DASH']` (`warning`) | Normalized to ASCII `-`. |
| `NRM-05` | `AAA - 1234` | `LLPIN` | `LLPIN` | `valid_with_warnings` | `['LLPIN_NORMALIZED_WHITESPACE']` (`warning`) | Normalized to `AAA-1234`. |
| `NRM-06` | `AAA 1234` | `LLPIN` | `LLPIN` | `valid_with_warnings` | `['LLPIN_NORMALIZED_WHITESPACE', 'LLPIN_NORMALIZED_HYPHEN_INSERTED']` (`warning`) | Normalized to `AAA-1234`. |
| `NRM-07` | `"  \tU62011DL2020PTC123456\t  "` | `CIN` | `CIN` | `valid` | `['INPUT_TRIMMED']` (`info`) | Outer ASCII whitespace trimmed in Step 2; `rawInput` preserved. |
| `NRM-08` | `"\uFEFFU62011DL2020PTC123456"` *(BOM)* | `CIN` | `CIN` | `valid_with_warnings` | `['INPUT_BOM_STRIPPED']` (`warning`) | Leading BOM removed safely in Step 2. |
| `NRM-09` | `"\u00A0AAA-1234\u00A0"` *(outer NBSP)* | `LLPIN` | `LLPIN` | `valid_with_warnings` | `['INPUT_NBSP_NORMALIZED']` (`warning`) | Outer NBSP stripped cleanly in Step 2. |
| `NRM-10` | `AAA‐1234` (`\u2010`), `AAA‑1234` (`\u2011`), `AAA−1234` (`\u2212`) | `LLPIN` | `LLPIN` | `valid_with_warnings` | `['LLPIN_NORMALIZED_UNICODE_DASH']` (`warning`) | Verifies all remaining allowlisted Unicode dashes normalize cleanly to `AAA-1234` in Step 4. |
| `NRM-11` | `"AAA – 1234"` *(spaces + en-dash)* | `LLPIN` | `LLPIN` | `valid_with_warnings` | `['LLPIN_NORMALIZED_UNICODE_DASH', 'LLPIN_NORMALIZED_WHITESPACE']` (`warning`) | Proves Step 4 handles spaced Unicode dashes before Step 5 (fixes `AUD-C02`). |
| `NRM-12` | `"AAA\u00A01234"` *(internal NBSP, missing hyphen)* | `LLPIN` | `LLPIN` | `valid_with_warnings` | `['INPUT_NBSP_NORMALIZED', 'LLPIN_NORMALIZED_WHITESPACE', 'LLPIN_NORMALIZED_HYPHEN_INSERTED']` (`warning`) | Proves internal NBSP at LLPIN separator normalizes deterministically with distinct warnings in Step 4. |
| `NRM-13` | `" \uFEFFAAA-1234"` *(space before BOM)* | `LLPIN` | `LLPIN` | `valid_with_warnings` | `['INPUT_TRIMMED']` (`info`), `['INPUT_BOM_STRIPPED']` (`warning`) | Step 2 boundary stabilization loop trims space then strips BOM before Step 5. |
| `NRM-14` | `"\"U62011DL2020PTC123456\""` *(CSV-quoted CIN)* | `CIN` | `UNKNOWN` | `invalid` | `['INPUT_QUOTED_CSV_VALUE']` (`error`) | Routed via Rule 8.1 candidate-only probe; `rawInput === normalizedInput === '"U62011DL2020PTC123456"'` (quotes preserved, `wasNormalized(result) === false`, `decoded.kind === 'NONE'`). |
| `NRM-15` | `"\"AAA-1234\""` *(CSV-quoted LLPIN)* | `LLPIN` | `UNKNOWN` | `invalid` | `['INPUT_QUOTED_CSV_VALUE']` (`error`) | Routed via Rule 8.1 probe; `rawInput === normalizedInput === '"AAA-1234"'` (quotes preserved, `wasNormalized(result) === false`). |
| `NRM-16` | `"\"aaa1234\""` *(quoted lowercase missing-hyphen LLPIN)* | `LLPIN` | `UNKNOWN` | `invalid` | `['INPUT_UPPERCASED']` (`info`), `['INPUT_QUOTED_CSV_VALUE']` (`error`) | Step 3 uppercases; Rule 8.1 probe recognizes 7-char `AAA1234` as `candidateType: 'LLPIN'` while keeping `normalizedInput === '"AAA1234"'` (quotes NOT stripped, never accepted as valid LLPIN). |
| `NRM-17` | `" \uFEFF\u00A0AAA\u00A01234\u00A0 "` *(interleaved outer ASCII/BOM/NBSP + internal NBSP + missing hyphen)* | `LLPIN` | `LLPIN` | `valid_with_warnings` | `['INPUT_TRIMMED']` (`info`), `['INPUT_BOM_STRIPPED', 'INPUT_NBSP_NORMALIZED', 'LLPIN_NORMALIZED_WHITESPACE', 'LLPIN_NORMALIZED_HYPHEN_INSERTED']` (`warning`) | Verifies Step 2 boundary deduplication, combined outer+internal NBSP deduplication (emitted once), and exact canonical order (`AUD-C02`). |

### Category 4: Known, Secondary-Unverified, Legacy-NIC & Unknown Reference Codes *(Hypothetical Fixtures)*

| Test ID | Hypothetical Input | Candidate / Final Type | Expected Status | Exact Expected Codes (Severity) | Key Assertions |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `REF-01` | `U62011PN2020PTC123456` | `CIN` / `CIN` | `valid` | `['CIN_JURISDICTION_CONTEXT']` (`info`) | `jurisdiction.verificationStatus === 'corroborated_real_entity'` (ROC Pune, Maharashtra). |
| `REF-02` | `U62011TZ2020PTC123456` | `CIN` / `CIN` | `valid` | `['CIN_JURISDICTION_CONTEXT']` (`info`) | Confirmed multi-ROC code (ROC Coimbatore, Tamil Nadu); **no warning**. |
| `REF-03` | `U62011LH2020PTC123456` | `CIN` / `CIN` | `valid` | `['CIN_JURISDICTION_CONTEXT']` (`info`) | Corroborated Ladakh code; **no warning**. |
| `REF-04` | `U62011TG2020PTC123456` | `CIN` / `CIN` | `valid` | `['CIN_JURISDICTION_CONTEXT']` (`info`) | Corroborated Telangana code; **no warning**. |
| `REF-05` | `U62011OR2020PTC123456` | `CIN` / `CIN` | `valid` | `['CIN_JURISDICTION_CONTEXT']` (`info`) | Corroborated Odisha code; **no warning**. |
| `REF-06` | `U62011UR2020PTC123456` | `CIN` / `CIN` | `valid` | `['CIN_JURISDICTION_CONTEXT']` (`info`) | Institutional (`org-id.guide`) + real-entity corroborated Uttarakhand. |
| `REF-07` | `U62011TS2020PTC123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_JURISDICTION_UNVERIFIED_OR_DISPUTED']` (`warning`) | `verificationStatus === 'disputed'`; NOT a hard error. |
| `REF-08` | `U62011OD2024PTC123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_JURISDICTION_UNVERIFIED_OR_DISPUTED']` (`warning`) | NOT a hard error. |
| `REF-09` | `U62011UT2024PTC123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_JURISDICTION_UNVERIFIED_OR_DISPUTED']` (`warning`) | NOT a hard error. |
| `REF-10` | `U62011LA2024PTC123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_JURISDICTION_UNVERIFIED_OR_DISPUTED']` (`warning`) | NOT a hard error. |
| `REF-11` | `U62011ME2026PTC123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_JURISDICTION_UNVERIFIED_OR_DISPUTED']` (`warning`) | Mentions Meghalaya vs. claimed Nagpur ROC collision. |
| `REF-12` | `U62011DC2026PTC123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_JURISDICTION_UNVERIFIED_OR_DISPUTED']` (`warning`) | Notes post-S.O. 4850(E) unverified status. |
| `REF-13` | `U62011ZZ2020PTC123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_JURISDICTION_UNKNOWN']` (`warning`) | `structural.patternOk === true`; NOT a hard error. |
| `REF-14a` | `U62011DL2020FLC123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_COMPANY_TYPE_SECONDARY_UNVERIFIED']` (`warning`) | `registryTier === 'secondary_unverified'`; label marks secondary-source documented, not officially verified. |
| `REF-14b` | `U62011DL2020ULT123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_COMPANY_TYPE_SECONDARY_UNVERIFIED']` (`warning`) | Same secondary-unverified provenance & source attribution. |
| `REF-14c` | `U62011DL2020ULL123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_COMPANY_TYPE_SECONDARY_UNVERIFIED']` (`warning`) | Same secondary-unverified provenance & source attribution. |
| `REF-14d` | `U62011DL2020GAP123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_COMPANY_TYPE_SECONDARY_UNVERIFIED']` (`warning`) | Same secondary-unverified provenance & source attribution. |
| `REF-15` | `U62011DL2020NPO123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_COMPANY_TYPE_INFORMAL_ALIAS']` (`warning`) | Suggests official `NPL`. |
| `REF-16` | `U62011DL2020ULC123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_COMPANY_TYPE_INFORMAL_ALIAS']` (`warning`) | Suggests `ULT` / `ULL`. |
| `REF-17` | `U62011DL2020XYZ123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_COMPANY_TYPE_UNKNOWN']` (`warning`) | `structural.patternOk === true`. |
| `REF-18` | `U62011DL2020GAT123456` | `CIN` / `CIN` | `valid` | `[]` | Corroborated code (Guarantee & Assoc. Private); same clean pass verified for all 8 corroborated types (`PTC`, `PLC`, `OPC`, `GOI`, `SGC`, `NPL`, `FTC`, `GAT`). |
| `REF-19` | `U72900DL2005PTC123456` *(legacy NIC)* | `CIN` / `CIN` | `valid` | `['CIN_NIC_NOT_IN_2008']` (`info`) | **NOT a warning or error** (Approved Decision 2). |
| `REF-20` | `U99999MH1980PLC123456` | `CIN` / `CIN` | `valid` | `['CIN_NIC_LEGACY_PLACEHOLDER']` (`info`) | Explains real active legacy/PSU placeholder. |
| `REF-21` | `U00000DL2020PTC123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_NIC_ZERO_CODE']` (`warning`) | Suspicious zero NIC; NOT a hard error. |
| `REF-22` | `U62011DL2020PTC000000` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_ZERO_SERIAL']` (`warning`) | Suspicious zero serial; NOT a hard error. |
| `REF-23` | `U62011UP2021OPC123456` | `CIN` / `CIN` | `valid` | `[]` | `UP` is Tier 1 (`corroborated_real_entity`, `AUD-I01`). |
| `REF-24` | `U62011TN2020PTC123456`, `U62011WB2020PTC123456`, `U62011HR2020PTC123456` | `CIN` / `CIN` | `valid` | `[]` | Tier 2 (`baseline_secondary`) pending `data.gov.in` corroboration (`AUD-I01`); passes with secondary baseline provenance badge. |
| `REF-25` | `U52101MH2002PTC123456` *(legacy NIC collision `52101`)* | `CIN` / `CIN` | `valid` | `['CIN_NIC_LEGACY_VERSION_CAVEAT']` (`info`) **`[Conditional on ADR-013]`** | Unconditional: `verificationStatus === 'reference_catalog_match'` (NOT `'official_direct'`), `isPotentiallyStale === true`. Conditional on `ADR-013` option (a)/(b)/(c): `classificationVersion === 'NIC-2008_LEGACY_CAVEAT'` and `matchQualifier === 'NIC-2008 Reference Match — Historical Classification May Differ'`. |
| `REF-26` | `U85101KA2008PLC123456` *(boundary year `2008`, `85101`)* | `CIN` / `CIN` | `valid` | `['CIN_NIC_LEGACY_VERSION_CAVEAT']` (`info`) **`[Conditional on ADR-013]`** | Unconditional: `verificationStatus === 'reference_catalog_match'`. Conditional on `ADR-013` provisional `1–2008` cutoff: year `2008` triggers legacy caveat (`85101` = Education in NIC-2008 vs. Health in NIC-2004). |
| `REF-27` | `U27101MH2020PLC123456` *(modern year `2020`, `27101`)* | `CIN` / `CIN` | `valid` | `[]` **`[Conditional on ADR-013 (a)/(b)]`** | Unconditional: `verificationStatus === 'reference_catalog_match'`, `isPotentiallyStale === true`. Conditional on `ADR-013` option (a)/(b): `classificationVersion === 'NIC-2008'`, `matchQualifier === 'NIC-2008 Reference Match'`, no legacy caveat (under option (c), caveat would also apply). |
| `REF-28` | **Data Integrity Suite (`referenceData.test.ts`, `AUD-I05`)** | *(unit suite)* | pass | *(N/A)* | Asserts: every key in `nic2008.json` matches `/^[0-9]{5}$/`, zero duplicate keys, non-empty descriptions, valid Section `A–U` & Division `01–99` matching first 2 digits of code, exact audited sub-class count, zero overlap across Jurisdiction Tiers 1 (`16`), 2 (`23`), 3 (`14`), and zero overlap across Company Type lists (`8` / `4` / `2`). |

### Category 5: Historical & Temporal Cases *(Hypothetical Fixtures, Fixed IST Clock = `2026-12-31T10:00:00+05:30` unless stated)*

| Test ID | Hypothetical Input | Candidate / Final Type | Expected Status | Exact Expected Codes (Severity) | Key Assertions |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `HIS-00` | `U62011DL0000PTC123456` | `CIN` / `CIN` | `invalid` | `['CIN_INVALID_YEAR_ZERO']` (`error`) | Year `0000` hard-rejected (`positionRange: [9, 12]`, `AUD-I04`); **MUST NOT** emit `CIN_NIC_LEGACY_VERSION_CAVEAT`. |
| `HIS-00b` | `U62011DL0000OPC123456` | `CIN` / `CIN` | `invalid` | `['CIN_INVALID_YEAR_ZERO']` (`error`) | Year `0000` **MUST NOT** emit `CIN_OPC_PRE_2014_YEAR` OR `CIN_NIC_LEGACY_VERSION_CAVEAT`. |
| `HIS-01` | `U62011MH1907PLC123456` | `CIN` / `CIN` | `valid` | `['CIN_NIC_LEGACY_VERSION_CAVEAT', 'CIN_LEGACY_PRE_1956_YEAR']` (`info`) **`[NIC caveat conditional on ADR-013]`** | Valid under Companies Act 2013 Sec. 2(67); `CIN_LEGACY_PRE_1956_YEAR` unconditional; `CIN_NIC_LEGACY_VERSION_CAVEAT` conditional on `ADR-013` (`1 <= 1907 <= 2008`). |
| `HIS-02` | `U62011MH1840PLC123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_PRE_1850_YEAR']` (`warning`), `['CIN_NIC_LEGACY_VERSION_CAVEAT']` (`info`) **`[NIC caveat conditional on ADR-013]`** | Pre-1850 is a **Warning**, NOT a Hard Error. |
| `HIS-02b` | `U62011DL0001PTC123456` & `U62011DL1849PTC123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_PRE_1850_YEAR']` (`warning`), `['CIN_NIC_LEGACY_VERSION_CAVEAT']` (`info`) **`[NIC caveat conditional on ADR-013]`** | Exact lower (`0001`) and upper (`1849`) pre-1850 Warning boundaries. |
| `HIS-02c` | `U62011DL1850PTC123456` & `U62011DL1955PTC123456` | `CIN` / `CIN` | `valid` | `['CIN_NIC_LEGACY_VERSION_CAVEAT', 'CIN_LEGACY_PRE_1956_YEAR']` (`info`) **`[NIC caveat conditional on ADR-013]`** | Exact `1850` and `1955` Info boundaries. |
| `HIS-02d` | `U62011DL1956PTC123456` | `CIN` / `CIN` | `valid` | `['CIN_NIC_LEGACY_VERSION_CAVEAT']` (`info`) **`[Conditional on ADR-013]`** | Year `1956` emits NO pre-1956 info notice; `CIN_NIC_LEGACY_VERSION_CAVEAT` conditional on `ADR-013` (`1 <= 1956 <= 2008`). |
| `HIS-03` | `U62011DL2027PTC123456` *(clock = `2026` IST)* | `CIN` / `CIN` | `invalid` | `['CIN_FUTURE_INCORPORATION_YEAR']` (`error`) | Future year rejected; `evaluatedIstYear === 2026`. |
| `HIS-04` | `U62011DL2027PTC123456` *(clock = `2026-12-31T20:00:00Z` = `2027-01-01T01:30+05:30`)* | `CIN` / `CIN` | `valid` | `[]` | Proves IST (`UTC+05:30`) year rollover (`evaluatedIstYear === 2027`). |
| `HIS-05` | `U62011KA2013OPC123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_OPC_PRE_2014_YEAR']` (`warning`) | Exact `2013` OPC Warning boundary; mentions possible pre-2014 private-to-OPC conversion. |
| `HIS-05b` | `U62011KA2014OPC123456` | `CIN` / `CIN` | `valid` | `[]` | Exact `2014` OPC clean pass boundary. |
| `HIS-06` | `L62011MH2020PTC123456` | `CIN` / `CIN` | `valid_with_warnings` | `['CIN_UNUSUAL_LISTING_CLASS']` (`warning`) | Mentions Sec. 2(52) & Rule 2A (2021) nuance. |

### Category 6: Empty Inputs, Trailing Newlines & Delimiters (`AUD-I07`)

| Test ID | Input | Exact Expected Counts & Outcome |
| :--- | :--- | :--- |
| `EMP-01` | `""` | `totalParsedSlots: 0`, `processedCount: 0`, `emptyEntryCount: 0`, `entries: []`, `inputGuardError: null`. |
| `EMP-02` | `"   \n\t\r\n  "` | `totalParsedSlots: 3`, `processedCount: 0`, `emptyEntryCount: 3`, `entries: []`. |
| `EMP-03` | `"U62011DL2020PTC123456,,\n;AAA-1234\n"` | Single final `\n` stripped → 5 slots (`CIN`, `""`, `""`, `""`, `LLPIN`): `totalParsedSlots: 5`, `processedCount: 2`, `emptyEntryCount: 3`. |
| `EMP-04` | `"U62011DL2020PTC123456\r\nAAA-1234\r\n"` *(Excel single trailing CRLF)* | Single final `\r\n` stripped → `totalParsedSlots: 2`, `processedCount: 2`, `emptyEntryCount: 0` (no spurious empty slot). |
| `EMP-05` | `"U62011DL2020PTC123456\n\n"` *(multiple trailing newlines)* | One final `\n` stripped, one remains → `totalParsedSlots: 2`, `processedCount: 1`, `emptyEntryCount: 1`. |

### Category 7: Invalid Characters & Conservative Malformed Classification (`AUD-C03`, `AUD-I08`)

| Test ID | Hypothetical Input | Candidate Type | Identifier Type | Expected Status | Exact Expected Codes (Severity) | Key Assertions |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CHR-01` | `U62011DL2020PTC१२३४५६` *(Devanagari digits)* | `UNKNOWN` | `UNKNOWN` | `invalid` | `['INPUT_NON_ASCII_OR_CONTROL_CHAR']` (`error`) | Caught at Step 5; non-ASCII digits rejected. |
| `CHR-02` | `АAA-1234` *(Cyrillic `А` U+0410)* | `UNKNOWN` | `UNKNOWN` | `invalid` | `['INPUT_NON_ASCII_OR_CONTROL_CHAR']` (`error`) | Homoglyph caught at Step 5. |
| `CHR-03` | `<script>alert(1)</script>` | `UNKNOWN` | `UNKNOWN` | `invalid` | `['UNKNOWN_IDENTIFIER_FORMAT']` (`error`) | Pure printable 7-bit ASCII; fails via Rule 8.7 (NOT `INPUT_NON_ASCII_OR_CONTROL_CHAR`); UI renders strictly as inert text (`UI-06`). |
| `CHR-04` | `"AAA-1234\u200B"` *(zero-width space)* | `UNKNOWN` | `UNKNOWN` | `invalid` | `['INPUT_NON_ASCII_OR_CONTROL_CHAR']` (`error`) | Hidden zero-width char caught at Step 5. |
| `CHR-05` | `"U62011DL2020PTC🚀12345"` | `UNKNOWN` | `UNKNOWN` | `invalid` | `['INPUT_NON_ASCII_OR_CONTROL_CHAR']` (`error`) | Emoji caught at Step 5. |
| `CHR-06` | `"U62011\u00A0DL2020PTC123456"` *(internal NBSP in CIN)* | `UNKNOWN` | `UNKNOWN` | `invalid` | `['INPUT_NON_ASCII_OR_CONTROL_CHAR']` (`error`) | Internal NBSP only allowed at LLPIN separator; rejected inside CIN at Step 5. |
| `CHR-07` | `"HELLO"`, `"123456789012"`, `"ABCDEFGHIJKLMNOPQRSTU"`, `"ORDER-2026-01"`, `"12345ABCDE"`, `"\"hello\""` | `UNKNOWN` | `UNKNOWN` | `invalid` | `['UNKNOWN_IDENTIFIER_FORMAT']` (`error`) | Proves arbitrary strings (including non-ID quoted text) are NEVER assigned `CIN` or `LLPIN` candidate types (`AUD-C03`). |

### Category 8: Exact Limits, UTF-8 Byte Guard & Async Cancellation (`AUD-C04`, `AUD-I06`)

| Test ID | Input Scenario | Expected Outcome |
| :--- | :--- | :--- |
| `LIM-01a` | Single 256-character ASCII alphanumeric token | Passes Step 1 (`maxTokenLength: 256`); routes to Rule 8.7 → `UNKNOWN_IDENTIFIER_FORMAT` (`error`). |
| `LIM-01b` | Single 257-character ASCII alphanumeric token | Fails Step 1 immediately before regex → `INPUT_TOKEN_TOO_LONG` (`error`), `normalizedInput: ''`, `displayInput` truncated safely. |
| `LIM-02` | 500 valid synthetic entries | Completes synchronously; `processedCount: 500`, `wasInputTruncated: false`, `inputGuardError: null`. |
| `LIM-03` | 2,000 valid synthetic entries | Processes in chunks (`250`/chunk); invokes `onProgress` deterministically; `processedCount: 2000`, `wasInputTruncated: false`, paginated 50/page. |
| `LIM-04` | 2,050 valid synthetic entries (under `262,144` UTF-8 bytes) | First 2,000 entries processed cleanly on token boundary; `wasInputTruncated: true`, `truncatedOverLimitCount: 50`, explicit `truncationNotice` set. |
| `LIM-05a` | Raw input measuring **exact `262,144` UTF-8 bytes** (including multi-byte chars) | Passes Step 0 byte guard; `rawInputBytes === 262144`, `inputGuardError === null`. |
| `LIM-05b` | Raw input measuring **`262,145` UTF-8 bytes** composed of multi-byte UTF-8 characters (so JS `.length < 262144`) | Step 0 rejects complete batch BEFORE splitting: `inputGuardError: { code: 'RAW_INPUT_TOO_LARGE', maxBytes: 262144, actualBytes: 262145 }`, `entries: []`, `processedCount: 0`, `wasInputTruncated: false`. Zero partial validation or mid-token slicing. |
| `LIM-06` | `AbortController.abort()` triggered after chunk 1 of a 1,500-entry run | `checkBatch` stops between chunks and rejects with `AbortError`; UI Clear / new Validate never lets stale aborted run overwrite active state. |

### Category 9: Duplicate Entries — Valid, Normalized & Malformed (`AUD-I07` — Hypothetical Fixtures)

| Test ID | Input Batch | Expected Outcome |
| :--- | :--- | :--- |
| `DUP-01` | `U62011DL2020PTC123456\nU62011DL2020PTC123456` | Both rows stay `valid`; `DUPLICATE_IDENTIFIER` (`info`); `dedupeBasis: 'normalized'`, `duplicateGroupCount: 1`, `duplicateOccurrenceCount: 2`, `uniqueNormalizedCount: 1`. |
| `DUP-02` | `aaa1234, AAA-1234; AAA–1234` | All 3 normalize to `AAA-1234` and share ONE duplicate group (`occurrenceIndices: [1, 2, 3]`, `dedupeBasis: 'normalized'`). |
| `DUP-03` | `u62011dl2020ptc123456\nU62011DL2020PTC123456` | Grouped as duplicates after uppercase normalization (`dedupeBasis: 'normalized'`). |
| `DUP-04` | Two **distinct** 300-char oversized tokens vs. two **identical** 300-char oversized tokens | Distinct oversized tokens are **NOT** grouped (`duplicateGroupCount: 0`, preventing empty/truncated key collision); identical oversized tokens group via `dedupeBasis: 'exact_raw'`. |
| `DUP-05` | Two **distinct** non-ASCII tokens (`АAA-1234` & `U62011DL2020PTC🚀12345`) vs. two **identical** non-ASCII tokens (`АAA-1234` & `АAA-1234`) | Distinct non-ASCII tokens are **NOT** grouped; identical non-ASCII tokens group via `dedupeBasis: 'exact_raw'`. |

### Category 10: Mixed Identifier Batches & Fault Isolation

| Test ID | Input Batch | Expected Outcome |
| :--- | :--- | :--- |
| `MIX-01` | `"U62011DL2020PTC123456, aaa1234; ABCDE1234F\n<img src=x onerror=alert(1)>\nU99999MH1980PLC111111"` | 5 entries processed independently: 1 `valid` CIN, 1 `valid_with_warnings` LLPIN, 1 `OUT_OF_SCOPE` PAN, 1 `invalid` (`UNKNOWN_IDENTIFIER_FORMAT`) XSS text, 1 `valid` legacy `99999` CIN. Zero cascade failure. |
| `MIX-02` | Simulated thrown exception on row 2 (unit test mock) | Row 2 returns `status: 'invalid'`, `errors: ['INTERNAL_VALIDATION_ERROR']`; rows 1 & 3 complete normally. |

### Category 11: Out-of-Scope Identifiers *(Approved Decision 5 — Step 7 Post-Canonical — Hypothetical Fixtures)*

| Test ID | Hypothetical Input | Candidate / Final Type | Expected Status | Exact Expected Codes (Severity) | Key Assertions |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `OOS-01` | `ABCDE1234F` | `OUT_OF_SCOPE` / `OUT_OF_SCOPE` | `invalid` | `['OUT_OF_SCOPE_PAN']` (`error`) | Explains PAN detected; tool supports CIN & LLPIN only. |
| `OOS-02` | `27ABCDE1234F1Z5` | `OUT_OF_SCOPE` / `OUT_OF_SCOPE` | `invalid` | `['OUT_OF_SCOPE_GSTIN']` (`error`) | Explains GSTIN detected; does not claim GSTIN checksum validity. |
| `OOS-03` | `12345678` | `OUT_OF_SCOPE` / `OUT_OF_SCOPE` | `invalid` | `['OUT_OF_SCOPE_DIN_DPIN']` (`error`) | Explains 8-digit DIN/DPIN detected. |
| `OOS-04` | `F01234` and `F001234` | `OUT_OF_SCOPE` / `OUT_OF_SCOPE` | `invalid` | `['OUT_OF_SCOPE_FCRN']` (`error`) | Explains resembles FCRN (foreign company); out of scope. |
| `OOS-05` | `abcde1234f` and `f01234` | `OUT_OF_SCOPE` / `OUT_OF_SCOPE` | `invalid` | `['INPUT_UPPERCASED']` (`info`), `['OUT_OF_SCOPE_PAN']` / `['OUT_OF_SCOPE_FCRN']` (`error`) | Step 3 uppercases before Step 7 out-of-scope detection. |
| `OOS-06` | `12345ABCDE` *(10-char non-PAN)* | `UNKNOWN` / `UNKNOWN` | `invalid` | `['UNKNOWN_IDENTIFIER_FORMAT']` (`error`) | Not falsely classified as PAN. |

### Category 12: Error / Warning / Info Classification & Deterministic Precedence

| Test ID | Exact Hypothetical Input / Scenario | Expected Status | Exact Expected Codes | Key Assertions |
| :--- | :--- | :--- | :--- | :--- |
| `SEV-01` | `u99999mh1980plc123456` | `valid` | `infos: ['INPUT_UPPERCASED', 'CIN_NIC_LEGACY_PLACEHOLDER']` | Multiple infos never downgrade status from `valid`. |
| `SEV-02` | `u62011dl2020flc123456` | `valid_with_warnings` | `warnings: ['CIN_COMPANY_TYPE_SECONDARY_UNVERIFIED']`, `infos: ['INPUT_UPPERCASED']` | Warning upgrades from `valid` to `valid_with_warnings` while preserving `infos`. |
| `SEV-03` | `u00000dl2027ptc123456` *(clock = `2026` IST)* | `invalid` | `errors: ['CIN_FUTURE_INCORPORATION_YEAR']`, `warnings: ['CIN_NIC_ZERO_CODE']`, `infos: ['INPUT_UPPERCASED']` | Error wins precedence; warning and info remain preserved in `warnings`/`infos`. |
| `SEV-04` | All results across `valid`, `valid_with_warnings`, `invalid` | *(all)* | *(N/A)* | `registryVerificationStatus === 'not_verified_offline'`. |

### Category 13: Result Formatting, Clipboard & CSV Export Safety (`AUD-I03`, `AUD-M01`)

| Test ID | Scenario | Key Assertions |
| :--- | :--- | :--- |
| `EXP-01` | CSV serialization (`csvSerialize.ts`) with raw inputs: `=CMD\|' /C calc'!A0`, `+1+1`, `-2+3`, `@SUM(1,2)`, bare `\tTEXT`, `\rTEXT`, `\nTEXT`, and whitespace-prefixed `"\t=1+1"`, `"\n=CMD()"`, `"\r+1"`, `"  \n\t@SUM(A1)"` | Every dangerous prefix (`=`, `+`, `-`, `@`, `\t`, `\r`, `\n`, with or without leading spaces/tabs/CR/LF) is neutralized with a leading `'` **before** RFC-4180 double-quoting. |
| `EXP-02` | CSV serialization with comma, internal `"`, and newline in `rawInput` | Properly double-quoted with internal `"` escaped as `""` and `\r\n` row terminators per RFC-4180. |
| `EXP-03` | CSV & JSON export containing an `LLPIN` row | All CIN-only metadata columns export `""` in CSV (never `"-"` or `"'-"`) and `null`/omitted in JSON; status column includes full `(Not MCA Registry-Verified)` copy. |
| `EXP-04` | CSV encoding check | Serialized CSV begins with exact UTF-8 BOM `\uFEFF` (`csv.charCodeAt(0) === 0xFEFF`). |
| `EXP-05` | CSV export containing a 600-character malformed `rawInput` | Exported raw input cell is truncated to 512 chars + `'... [truncated]'` **before** formula neutralization and RFC-4180 quoting. |
| `EXP-06` | Copy formatted text when `navigator.clipboard.writeText` rejects | Accessible `aria-live` error fallback shown; no unhandled promise rejection. |

### Category 14: UI & Accessibility Integration Flows (React Testing Library — `AUD-M02`, `AUD-M03`, `AUD-M04`)

| Test ID | User Flow | Key Assertions |
| :--- | :--- | :--- |
| `UI-01` | Initial load | Persistent `DisclaimerBanner` visible; `EmptyState` renders without needing instructions; no auto-populated fake results. |
| `UI-02` | Click "Load Hypothetical Sample" → "Validate Identifiers" | Dismissible hypothetical-sample notice banner appears (`AUD-M04`); mixed batch summary counts match rows; table headers use `<th scope="col">`; compact status pills show `Format Valid` / `Format Valid · Warnings` / `Invalid` with full offline disclaimer in banner & tooltip (`AUD-M02`). |
| `UI-03` | Click "Warnings" filter card in `BatchSummaryBar` | Button toggles `aria-pressed="true"`; filters table/cards strictly to `valid_with_warnings` rows; updates visible range. |
| `UI-04` | Open `DecodedDetailDrawer` for normalized LLPIN (`AAA1234`) | Displays full *"Syntactically Valid with Warnings (Not MCA Registry-Verified)"* header, raw `AAA1234`, normalized `AAA-1234`, warning banner, opacity notice, and **no** state/year fields. |
| `UI-05` | Open `DecodedDetailDrawer` for CIN with `FLC` and legacy CIN `U52101MH2002PTC123456` | Displays *"Secondary-source documented — not officially verified"* badge for `FLC`; displays `NIC-2008 Reference Match` provenance (never unqualified official match) and, **`[Conditional on ADR-013]`**, **`NIC-2008 Reference Match — Historical Classification May Differ`** for `U52101MH2002PTC123456`. |
| `UI-06` | Paste `<script>alert(1)</script>` and validate | Literal text displayed safely as inert text; zero `<script>` elements injected; status is `invalid` with `UNKNOWN_IDENTIFIER_FORMAT`. |
| `UI-07` | Keyboard & ARIA accessibility on `DecodedDetailDrawer` & `aria-live` (`AUD-M03`) | Drawer renders with `role="dialog"` and `aria-modal="true"`; pressing `Escape` closes drawer and restores focus to triggering Inspect button; `aria-live="polite"` region announces validation summary and copy feedback. |
| `UI-08` | Pagination & empty filter state | Batch of 65 valid entries renders 50 on page 1 and 15 on page 2 via Next/Previous controls; searching a non-matching token displays clean empty filter-match state. |
| `UI-09` | Clear / re-Validate during in-flight chunked run (`>500` rows) | Active run is aborted cleanly; stale results never flash or overwrite cleared/new results. |
| `UI-10` | Mobile viewport (`<768px`) batch results & detail sheet (`AUD-M03`) | Renders `ResultCardList` stacked cards instead of `ResultsTable`, provides `≥44px` touch targets, opens accessible modal bottom-sheet `DecodedDetailDrawer` (`role="dialog"`, `aria-modal="true"`), and restores focus on `Escape` / Close. |

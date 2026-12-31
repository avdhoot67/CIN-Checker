import type { DecodedPayload } from './decoded';

export type ValidationStatus = 'valid' | 'valid_with_warnings' | 'invalid';

export type IssueSeverity = 'error' | 'warning' | 'info';

/** Inferred structural candidate used for diagnostic routing (AUD-C03). */
export type CandidateType = 'CIN' | 'LLPIN' | 'OUT_OF_SCOPE' | 'UNKNOWN';

/** Final validated identifier type; CIN/LLPIN only when canonical syntax passes (AUD-C03). */
export type IdentifierType = 'CIN' | 'LLPIN' | 'OUT_OF_SCOPE' | 'UNKNOWN';

/** Canonical per-token deduplicated order matches docs/validation-policy.md §4.2. */
export type NormalizationAction =
  | 'trimmed_outer_whitespace'
  | 'stripped_leading_bom'
  | 'replaced_nbsp'
  | 'uppercased'
  | 'replaced_unicode_dash'
  | 'normalized_separator_whitespace'
  | 'inserted_llpin_hyphen';

/** Exhaustive, single-source-of-truth per-row issue code union (46 codes). */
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
  field?: string;
  positionRange?: [number, number];
  message: string;
  guidance?: string;
}

export interface DuplicateMeta {
  isDuplicate: boolean;
  canonicalKey: string;
  dedupeBasis: 'normalized' | 'exact_raw';
  firstRowIndex: number;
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
  rowIndex: number;
  sourcePosition: number;
  rawInput: string;
  displayInput: string;
  normalizedInput: string;
  normalizationActions: NormalizationAction[];
  candidateType: CandidateType;
  identifierType: IdentifierType;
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
  maxEntries: number;
  chunkThreshold: number;
  chunkSize: number;
  maxRawBytes: number;
  maxTokenLength: number;
}

export const DEFAULT_BATCH_LIMITS: Readonly<BatchLimitConfig> = {
  maxEntries: 2000,
  chunkThreshold: 500,
  chunkSize: 250,
  maxRawBytes: 262_144, // Exact 256 KiB measured in UTF-8 bytes
  maxTokenLength: 256,
};

export interface InputGuardError {
  code: 'RAW_INPUT_TOO_LARGE';
  maxBytes: number;
  actualBytes: number;
  message: string;
}

export interface BatchRunOptions {
  limits?: Partial<BatchLimitConfig>;
  nowMs?: number;
  signal?: AbortSignal;
  onProgress?: (processed: number, total: number) => void;
}

export interface BatchValidationResult {
  entries: ValidationResult[];
  summary: BatchSummary;
  limits: BatchLimitConfig;
  rawInputBytes: number;
  evaluatedIstYear: number;
  inputGuardError: InputGuardError | null;
  wasInputTruncated: boolean;
  truncationNotice: string | null;
  evaluatedAtIso: string;
}

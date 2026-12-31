import { DEFAULT_BATCH_LIMITS } from '../types/validation';
import type { ValidationIssue, ValidationResult } from '../types/validation';
import { getCurrentIstYear } from '../utils/date';
import { normalizeToken, truncateDisplayInput } from '../utils/normalize';
import { classifyMalformed } from '../validators/classifyMalformed';
import { classifySeverity } from '../validators/classifySeverity';
import { detectOutOfScope } from '../validators/detectOutOfScope';
import { CANONICAL_CIN_REGEX, validateCanonicalCin } from '../validators/validateCin';
import { CANONICAL_LLPIN_REGEX, validateCanonicalLlpin } from '../validators/validateLlpin';

export interface CheckIdentifierOptions {
  rowIndex?: number;
  sourcePosition?: number;
  nowMs?: number;
  currentIstYear?: number;
  maxTokenLength?: number;
}

/**
 * Single-entry deterministic 8-step validation pipeline (docs/validation-policy.md §4.2).
 * Pure, UI-independent, and fault-isolated.
 */
export function checkIdentifier(
  rawInput: string,
  options: CheckIdentifierOptions = {},
): ValidationResult {
  const rowIndex = options.rowIndex ?? 1;
  const sourcePosition = options.sourcePosition ?? 1;
  const maxTokenLength = options.maxTokenLength ?? DEFAULT_BATCH_LIMITS.maxTokenLength;
  const currentIstYear = options.currentIstYear ?? getCurrentIstYear(options.nowMs);

  try {
    // Steps 1-5: Guard + outer trim/BOM/NBSP + ASCII uppercase + LLPIN sep/dash + non-ASCII rejection
    const norm = normalizeToken(rawInput, maxTokenLength);

    if (!norm.ok && norm.fatalError) {
      const errors: ValidationIssue[] = [norm.fatalError];
      return {
        rowIndex,
        sourcePosition,
        rawInput,
        displayInput: norm.displayInput,
        normalizedInput: norm.normalizedInput,
        normalizationActions: norm.actions,
        candidateType: 'UNKNOWN',
        identifierType: 'UNKNOWN',
        status: classifySeverity(errors, norm.warnings),
        registryVerificationStatus: 'not_verified_offline',
        structural: {
          lengthOk: !norm.isTooLong,
          alphabetOk: !norm.hasNonAsciiOrControlError,
          patternOk: false,
          expectedLength: null,
          actualLength: norm.isTooLong ? rawInput.length : norm.normalizedInput.length,
        },
        decoded: { kind: 'NONE' },
        errors,
        warnings: norm.warnings,
        infos: norm.infos,
        duplicateMeta: null,
      };
    }

    const candidate = norm.normalizedInput;

    // Step 6a: Canonical CIN validation (exact length 21)
    if (CANONICAL_CIN_REGEX.test(candidate)) {
      const cinOutcome = validateCanonicalCin(candidate, currentIstYear);
      const errors = cinOutcome.errors;
      const warnings = [...norm.warnings, ...cinOutcome.warnings];
      const infos = [...norm.infos, ...cinOutcome.infos];

      return {
        rowIndex,
        sourcePosition,
        rawInput,
        displayInput: norm.displayInput,
        normalizedInput: candidate,
        normalizationActions: norm.actions,
        candidateType: 'CIN',
        identifierType: 'CIN',
        status: classifySeverity(errors, warnings),
        registryVerificationStatus: 'not_verified_offline',
        structural: {
          lengthOk: true,
          alphabetOk: true,
          patternOk: true,
          expectedLength: 21,
          actualLength: 21,
        },
        decoded: cinOutcome.decoded,
        errors,
        warnings,
        infos,
        duplicateMeta: null,
      };
    }

    // Step 6b: Canonical LLPIN validation (exact length 8)
    if (CANONICAL_LLPIN_REGEX.test(candidate)) {
      const llpinOutcome = validateCanonicalLlpin(candidate);
      const errors = llpinOutcome.errors;
      const warnings = [...norm.warnings, ...llpinOutcome.warnings];
      const infos = [...norm.infos, ...llpinOutcome.infos];

      return {
        rowIndex,
        sourcePosition,
        rawInput,
        displayInput: norm.displayInput,
        normalizedInput: candidate,
        normalizationActions: norm.actions,
        candidateType: 'LLPIN',
        identifierType: 'LLPIN',
        status: classifySeverity(errors, warnings),
        registryVerificationStatus: 'not_verified_offline',
        structural: {
          lengthOk: true,
          alphabetOk: true,
          patternOk: true,
          expectedLength: 8,
          actualLength: 8,
        },
        decoded: llpinOutcome.decoded,
        errors,
        warnings,
        infos,
        duplicateMeta: null,
      };
    }

    // Step 7: Out-of-scope identifier detection (strictly AFTER Step 6 fails)
    const outOfScope = detectOutOfScope(candidate);
    if (outOfScope) {
      const errors: ValidationIssue[] = [outOfScope.error];
      return {
        rowIndex,
        sourcePosition,
        rawInput,
        displayInput: norm.displayInput,
        normalizedInput: candidate,
        normalizationActions: norm.actions,
        candidateType: 'OUT_OF_SCOPE',
        identifierType: 'OUT_OF_SCOPE',
        status: classifySeverity(errors, norm.warnings),
        registryVerificationStatus: 'not_verified_offline',
        structural: {
          lengthOk: false,
          alphabetOk: true,
          patternOk: false,
          expectedLength: null,
          actualLength: candidate.length,
        },
        decoded: outOfScope.decoded,
        errors,
        warnings: norm.warnings,
        infos: norm.infos,
        duplicateMeta: null,
      };
    }

    // Step 8: Conservative malformed-input diagnostics (Rules 8.1-8.7)
    const malformed = classifyMalformed(candidate);
    return {
      rowIndex,
      sourcePosition,
      rawInput,
      displayInput: norm.displayInput,
      normalizedInput: candidate,
      normalizationActions: norm.actions,
      candidateType: malformed.candidateType,
      identifierType: 'UNKNOWN',
      status: classifySeverity(malformed.errors, norm.warnings),
      registryVerificationStatus: 'not_verified_offline',
      structural: malformed.structural,
      decoded: { kind: 'NONE' },
      errors: malformed.errors,
      warnings: norm.warnings,
      infos: norm.infos,
      duplicateMeta: null,
    };
  } catch {
    const internalError: ValidationIssue = {
      code: 'INTERNAL_VALIDATION_ERROR',
      severity: 'error',
      field: 'input',
      message: 'An unexpected internal error occurred while validating this row.',
      guidance: 'Other rows in the batch were unaffected. Please verify this entry manually.',
    };
    return {
      rowIndex,
      sourcePosition,
      rawInput,
      displayInput: truncateDisplayInput(rawInput, maxTokenLength),
      normalizedInput: '',
      normalizationActions: [],
      candidateType: 'UNKNOWN',
      identifierType: 'UNKNOWN',
      status: 'invalid',
      registryVerificationStatus: 'not_verified_offline',
      structural: {
        lengthOk: false,
        alphabetOk: false,
        patternOk: false,
        expectedLength: null,
        actualLength: rawInput.length,
      },
      decoded: { kind: 'NONE' },
      errors: [internalError],
      warnings: [],
      infos: [],
      duplicateMeta: null,
    };
  }
}

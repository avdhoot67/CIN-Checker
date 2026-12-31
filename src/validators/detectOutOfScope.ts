import type { OutOfScopeDecodedResult } from '../types/decoded';
import type { ValidationIssue } from '../types/validation';

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const DIN_DPIN_REGEX = /^[0-9]{8}$/;
const FCRN_REGEX = /^F[0-9]{5,6}$/;

export interface OutOfScopeMatch {
  decoded: OutOfScopeDecodedResult;
  error: ValidationIssue;
}

/**
 * Step 7: Heuristic out-of-scope identifier detection (Approved Phase 1 Decision 5).
 * Executed ONLY after Step 6 canonical CIN and LLPIN validation fails.
 * Never validates checksums or authenticity of out-of-scope identifiers.
 */
export function detectOutOfScope(normalizedInput: string): OutOfScopeMatch | null {
  if (PAN_REGEX.test(normalizedInput)) {
    const explanation =
      'Looks like an Indian PAN (10 characters). This tool validates CIN and LLPIN formats only.';
    return {
      decoded: {
        kind: 'OUT_OF_SCOPE',
        detectedFormat: 'PAN',
        explanation,
      },
      error: {
        code: 'OUT_OF_SCOPE_PAN',
        severity: 'error',
        field: 'input',
        message: explanation,
        guidance: 'Remove tax PAN entries or validate them using an Income Tax PAN service.',
      },
    };
  }

  if (GSTIN_REGEX.test(normalizedInput)) {
    const explanation =
      'Looks like an Indian GSTIN (15 characters). This tool validates CIN and LLPIN formats only.';
    return {
      decoded: {
        kind: 'OUT_OF_SCOPE',
        detectedFormat: 'GSTIN',
        explanation,
      },
      error: {
        code: 'OUT_OF_SCOPE_GSTIN',
        severity: 'error',
        field: 'input',
        message: explanation,
        guidance:
          'This heuristic does not verify GSTIN checksum validity; use the GST portal for GSTIN checks.',
      },
    };
  }

  if (DIN_DPIN_REGEX.test(normalizedInput)) {
    const explanation =
      'Looks like an 8-digit DIN/DPIN. This tool validates company CINs and LLPINs only.';
    return {
      decoded: {
        kind: 'OUT_OF_SCOPE',
        detectedFormat: 'DIN_DPIN',
        explanation,
      },
      error: {
        code: 'OUT_OF_SCOPE_DIN_DPIN',
        severity: 'error',
        field: 'input',
        message: explanation,
        guidance:
          'Director/Designated Partner IDs are 8 digits; enter a 21-character CIN or 8-character LLPIN (AAA-NNNN).',
      },
    };
  }

  if (FCRN_REGEX.test(normalizedInput)) {
    const explanation =
      'Resembles a Foreign Company Registration Number (FCRN). This tool currently supports domestic company CINs and LLPINs only.';
    return {
      decoded: {
        kind: 'OUT_OF_SCOPE',
        detectedFormat: 'FCRN',
        explanation,
      },
      error: {
        code: 'OUT_OF_SCOPE_FCRN',
        severity: 'error',
        field: 'input',
        message: explanation,
        guidance:
          'Foreign company branches/liaison offices use FCRNs rather than 21-character domestic CINs.',
      },
    };
  }

  return null;
}

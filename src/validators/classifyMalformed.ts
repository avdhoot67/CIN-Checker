import type { CandidateType, StructuralCheckSummary, ValidationIssue } from '../types/validation';
import { CANONICAL_CIN_REGEX } from './validateCin';
import { CANONICAL_LLPIN_REGEX } from './validateLlpin';

const UNHYPHENATED_LLPIN_REGEX = /^[A-Z]{3}[0-9]{4}$/;
const CIN_SEPARATOR_CHARS_REGEX = /^[A-Z0-9 \t-]+$/;
const CIN_21_LU_PREFIX_REGEX = /^[LU][A-Z0-9]{20}$/;
const CIN_21_BAD_POS1_ONLY_REGEX = /^[A-Z0-9][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/;
const CIN_STRONG_PREFIX_WRONG_LEN_REGEX = /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{1,10}$/;
const LLPIN_HYPHENATED_ALNUM_REGEX = /^[A-Z0-9-]+$/;
const LLPIN_BAD_SERIAL_CHARS_REGEX = /^[A-Z]{3}-[A-Z0-9]{4}$/;
const LLPIN_BAD_PREFIX_CHARS_REGEX = /^[A-Z0-9]{3}-[0-9]{4}$/;
const LLPIN_OFF_BY_ONE_PREFIX_REGEX = /^([A-Z]{2}|[A-Z]{4})-[0-9]{4}$/;
const LLPIN_OFF_BY_ONE_SERIAL_REGEX = /^[A-Z]{3}-([0-9]{3}|[0-9]{5})$/;

export interface MalformedClassification {
  candidateType: CandidateType;
  structural: StructuralCheckSummary;
  errors: ValidationIssue[];
}

/**
 * Step 8: Conservative ordered malformed-input diagnostics (Rules 8.1-8.7).
 * Executed ONLY after Step 5 (printable ASCII), Step 6 (canonical CIN/LLPIN),
 * and Step 7 (out-of-scope heuristics) did not match.
 * Always produces final identifierType: 'UNKNOWN' and status: 'invalid'.
 */
export function classifyMalformed(normalizedInput: string): MalformedClassification {
  const actualLength = normalizedInput.length;

  // Rule 8.1 — Read-only Candidate-Only Probe for surrounding CSV double quotes
  if (actualLength >= 2 && normalizedInput.startsWith('"') && normalizedInput.endsWith('"')) {
    const inner = normalizedInput.slice(1, -1);
    let probedCandidate: CandidateType | null = null;
    if (CANONICAL_CIN_REGEX.test(inner)) {
      probedCandidate = 'CIN';
    } else if (CANONICAL_LLPIN_REGEX.test(inner) || UNHYPHENATED_LLPIN_REGEX.test(inner)) {
      probedCandidate = 'LLPIN';
    }

    if (probedCandidate) {
      return {
        candidateType: probedCandidate,
        structural: {
          lengthOk: false,
          alphabetOk: false,
          patternOk: false,
          expectedLength: probedCandidate === 'CIN' ? 21 : 8,
          actualLength,
        },
        errors: [
          {
            code: 'INPUT_QUOTED_CSV_VALUE',
            severity: 'error',
            field: 'input',
            message:
              'Surrounding double quotes detected. This tool validates raw identifiers, not CSV-quoted fields.',
            guidance: 'Remove the surrounding double quotes and re-validate.',
          },
        ],
      };
    }
  }

  // Rule 8.2 — CIN with misplaced internal spaces or hyphens
  if (
    /[ \t-]/.test(normalizedInput) &&
    CIN_SEPARATOR_CHARS_REGEX.test(normalizedInput) &&
    CANONICAL_CIN_REGEX.test(normalizedInput.replace(/[ \t-]+/g, ''))
  ) {
    return {
      candidateType: 'CIN',
      structural: {
        lengthOk: false,
        alphabetOk: false,
        patternOk: false,
        expectedLength: 21,
        actualLength,
      },
      errors: [
        {
          code: 'CIN_UNEXPECTED_SEPARATOR',
          severity: 'error',
          field: 'cin',
          message:
            'Canonical CINs contain 21 alphanumeric characters with no internal spaces or hyphens.',
          guidance:
            'Remove internal spaces or hyphens from the CIN rather than relying on silent stripping.',
        },
      ],
    };
  }

  // Rule 8.3a — Exact 21-character alphanumeric candidate starting with L or U
  if (CIN_21_LU_PREFIX_REGEX.test(normalizedInput)) {
    const segErrors: ValidationIssue[] = [];
    const nic = normalizedInput.slice(1, 6);
    const jur = normalizedInput.slice(6, 8);
    const year = normalizedInput.slice(8, 12);
    const compType = normalizedInput.slice(12, 15);
    const serial = normalizedInput.slice(15, 21);

    if (!/^[0-9]{5}$/.test(nic)) {
      segErrors.push({
        code: 'CIN_INVALID_NIC_FORMAT',
        severity: 'error',
        field: 'nicCode',
        positionRange: [2, 6],
        message: `Positions 2-6 (NIC code) must contain 5 digits (found '${nic}').`,
      });
    }
    if (!/^[A-Z]{2}$/.test(jur)) {
      segErrors.push({
        code: 'CIN_INVALID_JURISDICTION_FORMAT',
        severity: 'error',
        field: 'jurisdictionCode',
        positionRange: [7, 8],
        message: `Positions 7-8 (State/ROC jurisdiction code) must contain 2 uppercase letters (found '${jur}').`,
      });
    }
    if (!/^[0-9]{4}$/.test(year)) {
      segErrors.push({
        code: 'CIN_INVALID_YEAR_FORMAT',
        severity: 'error',
        field: 'incorporationYear',
        positionRange: [9, 12],
        message: `Positions 9-12 (incorporation year) must contain 4 digits (found '${year}').`,
      });
    }
    if (!/^[A-Z]{3}$/.test(compType)) {
      segErrors.push({
        code: 'CIN_INVALID_COMPANY_TYPE_FORMAT',
        severity: 'error',
        field: 'companyType',
        positionRange: [13, 15],
        message: `Positions 13-15 (company type) must contain 3 uppercase letters (found '${compType}').`,
      });
    }
    if (!/^[0-9]{6}$/.test(serial)) {
      segErrors.push({
        code: 'CIN_INVALID_SERIAL_FORMAT',
        severity: 'error',
        field: 'registrationNumber',
        positionRange: [16, 21],
        message: `Positions 16-21 (ROC registration serial) must contain 6 digits (found '${serial}').`,
      });
    }

    return {
      candidateType: 'CIN',
      structural: {
        lengthOk: true,
        alphabetOk: true,
        patternOk: false,
        expectedLength: 21,
        actualLength: 21,
      },
      errors: segErrors,
    };
  }

  // Rule 8.3b — Exact 21-char CIN body matching positions 2-21 verbatim, invalid position 1 only
  if (CIN_21_BAD_POS1_ONLY_REGEX.test(normalizedInput)) {
    const pos1 = normalizedInput.slice(0, 1);
    return {
      candidateType: 'CIN',
      structural: {
        lengthOk: true,
        alphabetOk: true,
        patternOk: false,
        expectedLength: 21,
        actualLength: 21,
      },
      errors: [
        {
          code: 'CIN_INVALID_LISTING_STATUS',
          severity: 'error',
          field: 'listingStatus',
          positionRange: [1, 1],
          message: `Position 1 (listing status) must be 'L' (Listed) or 'U' (Unlisted), found '${pos1}'.`,
        },
      ],
    };
  }

  // Rule 8.4 — Strong 15-char CIN prefix with wrong trailing serial length
  if (actualLength !== 21 && CIN_STRONG_PREFIX_WRONG_LEN_REGEX.test(normalizedInput)) {
    return {
      candidateType: 'CIN',
      structural: {
        lengthOk: false,
        alphabetOk: true,
        patternOk: false,
        expectedLength: 21,
        actualLength,
      },
      errors: [
        {
          code: 'CIN_INVALID_LENGTH',
          severity: 'error',
          field: 'cin',
          message: `CIN must be exactly 21 characters long (found ${actualLength}).`,
          guidance: 'Verify the 6-digit ROC registration serial in positions 16-21.',
        },
      ],
    };
  }

  // Rule 8.5 — LLPIN with double or misplaced hyphen
  if (
    normalizedInput.includes('-') &&
    LLPIN_HYPHENATED_ALNUM_REGEX.test(normalizedInput) &&
    UNHYPHENATED_LLPIN_REGEX.test(normalizedInput.replace(/-/g, ''))
  ) {
    return {
      candidateType: 'LLPIN',
      structural: {
        lengthOk: actualLength === 8,
        alphabetOk: true,
        patternOk: false,
        expectedLength: 8,
        actualLength,
      },
      errors: [
        {
          code: 'LLPIN_INVALID_SEPARATOR_POSITION',
          severity: 'error',
          field: 'llpin',
          message:
            'LLPIN hyphen is misplaced or repeated; canonical format is AAA-NNNN (hyphen at position 4).',
          guidance:
            'Correct the hyphen placement manually; misplaced or doubled hyphens are not auto-repaired.',
        },
      ],
    };
  }

  // Rule 8.6a — LLPIN exact 3-letter prefix + malformed 4-char serial
  if (LLPIN_BAD_SERIAL_CHARS_REGEX.test(normalizedInput)) {
    return {
      candidateType: 'LLPIN',
      structural: {
        lengthOk: true,
        alphabetOk: true,
        patternOk: false,
        expectedLength: 8,
        actualLength: 8,
      },
      errors: [
        {
          code: 'LLPIN_INVALID_SERIAL',
          severity: 'error',
          field: 'llpin',
          positionRange: [5, 8],
          message: `LLPIN positions 5-8 must be 4 ASCII digits (found '${normalizedInput.slice(4, 8)}').`,
        },
      ],
    };
  }

  // Rule 8.6b — LLPIN malformed 3-char prefix + exact 4-digit serial
  if (LLPIN_BAD_PREFIX_CHARS_REGEX.test(normalizedInput)) {
    return {
      candidateType: 'LLPIN',
      structural: {
        lengthOk: true,
        alphabetOk: true,
        patternOk: false,
        expectedLength: 8,
        actualLength: 8,
      },
      errors: [
        {
          code: 'LLPIN_INVALID_PREFIX',
          severity: 'error',
          field: 'llpin',
          positionRange: [1, 3],
          message: `LLPIN positions 1-3 must be 3 uppercase ASCII letters (found '${normalizedInput.slice(0, 3)}').`,
        },
      ],
    };
  }

  // Rule 8.6c — LLPIN off-by-one prefix length (2 or 4 letters + exact 4-digit serial)
  if (LLPIN_OFF_BY_ONE_PREFIX_REGEX.test(normalizedInput)) {
    const prefix = normalizedInput.split('-')[0] ?? '';
    return {
      candidateType: 'LLPIN',
      structural: {
        lengthOk: false,
        alphabetOk: true,
        patternOk: false,
        expectedLength: 8,
        actualLength,
      },
      errors: [
        {
          code: 'LLPIN_INVALID_PREFIX',
          severity: 'error',
          field: 'llpin',
          message: `LLPIN prefix must be exactly 3 uppercase letters (found ${prefix.length}); canonical LLPIN is 8 characters (AAA-NNNN).`,
        },
      ],
    };
  }

  // Rule 8.6d — LLPIN off-by-one serial length (exact 3-letter prefix + 3 or 5 digits)
  if (LLPIN_OFF_BY_ONE_SERIAL_REGEX.test(normalizedInput)) {
    const serial = normalizedInput.split('-')[1] ?? '';
    return {
      candidateType: 'LLPIN',
      structural: {
        lengthOk: false,
        alphabetOk: true,
        patternOk: false,
        expectedLength: 8,
        actualLength,
      },
      errors: [
        {
          code: 'LLPIN_INVALID_SERIAL',
          severity: 'error',
          field: 'llpin',
          message: `LLPIN serial must be exactly 4 digits (found ${serial.length}); canonical LLPIN is 8 characters (AAA-NNNN).`,
        },
      ],
    };
  }

  // Rule 8.7 — Generic unknown format fallback
  return {
    candidateType: 'UNKNOWN',
    structural: {
      lengthOk: false,
      alphabetOk: /^[A-Z0-9-]+$/.test(normalizedInput),
      patternOk: false,
      expectedLength: null,
      actualLength,
    },
    errors: [
      {
        code: 'UNKNOWN_IDENTIFIER_FORMAT',
        severity: 'error',
        field: 'input',
        message:
          'Does not match Indian CIN (21 alphanumeric characters, no separators) or LLPIN (8 characters, AAA-NNNN) format.',
        guidance: 'Enter a valid 21-character CIN or 8-character LLPIN.',
      },
    ],
  };
}

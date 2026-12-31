import type { NormalizationAction, ValidationIssue, ValidationResult } from '../types/validation';

/**
 * Derived normalization indicator (AUD-M05).
 * Do not store duplicate boolean state; derive directly from normalizationActions.
 */
export function wasNormalized(result: Pick<ValidationResult, 'normalizationActions'>): boolean {
  return result.normalizationActions.length > 0;
}

export function truncateDisplayInput(rawInput: string, maxLength = 256): string {
  if (rawInput.length <= maxLength) {
    return rawInput;
  }
  return `${rawInput.slice(0, maxLength)}... [truncated]`;
}

/**
 * Anchored LLPIN separator/dash normalization pattern (docs/validation-policy.md §4.2 Step 4).
 * Explicit allowlist of 5 Unicode dashes plus ASCII hyphen-minus:
 *   - U+002D (ASCII hyphen-minus)
 *   ‐ U+2010 (Unicode hyphen)
 *   ‑ U+2011 (non-breaking hyphen)
 *   – U+2013 (en-dash)
 *   — U+2014 (em-dash)
 *   − U+2212 (mathematical minus)
 */
const LLPIN_NORMALIZATION_REGEX =
  /^([A-Z]{3})([ \t\u00A0]*)([-\u2010\u2011\u2013\u2014\u2212]?)([ \t\u00A0]*)([0-9]{4})$/;

const NON_PRINTABLE_ASCII_REGEX = /[^\x20-\x7E]/;

function foldAsciiUppercase(input: string): { value: string; changed: boolean } {
  let changed = false;
  let result = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code >= 0x61 && code <= 0x7a) {
      result += String.fromCharCode(code - 32);
      changed = true;
    } else {
      result += input.charAt(i);
    }
  }
  return { value: result, changed };
}

export interface NormalizeOutcome {
  ok: boolean;
  fatalError: ValidationIssue | null;
  normalizedInput: string;
  postStep3Input: string;
  displayInput: string;
  actions: NormalizationAction[];
  warnings: ValidationIssue[];
  infos: ValidationIssue[];
  isTooLong: boolean;
  hasNonAsciiOrControlError: boolean;
}

/**
 * Executes Steps 1-5 of the deterministic per-token pipeline (docs/validation-policy.md §4.2).
 */
export function normalizeToken(rawInput: string, maxTokenLength = 256): NormalizeOutcome {
  const displayInput = truncateDisplayInput(rawInput, maxTokenLength);

  // Step 1: Raw token length guard (before any normalization or regex)
  if (rawInput.length > maxTokenLength) {
    return {
      ok: false,
      fatalError: {
        code: 'INPUT_TOKEN_TOO_LONG',
        severity: 'error',
        field: 'input',
        message: `Input token exceeds the maximum length of ${maxTokenLength} characters (received ${rawInput.length}).`,
        guidance:
          'Check for missing delimiters between identifiers or paste valid 21-character CINs / 8-character LLPINs.',
      },
      normalizedInput: '',
      postStep3Input: '',
      displayInput,
      actions: [],
      warnings: [],
      infos: [],
      isTooLong: true,
      hasNonAsciiOrControlError: false,
    };
  }

  const actions: NormalizationAction[] = [];
  const warnings: ValidationIssue[] = [];
  const infos: ValidationIssue[] = [];

  // Step 2: Outer ASCII whitespace, BOM, and NBSP stabilization loop (deduplicated)
  let current = rawInput;
  let trimmedAscii = false;
  let strippedBom = false;
  let replacedOuterNbsp = false;

  let changed = true;
  while (changed) {
    changed = false;

    const afterAscii = current.replace(/^[ \t\r\n]+|[ \t\r\n]+$/g, '');
    if (afterAscii !== current) {
      trimmedAscii = true;
      current = afterAscii;
      changed = true;
    }

    const afterBom = current.replace(/^\uFEFF+|\uFEFF+$/g, '');
    if (afterBom !== current) {
      strippedBom = true;
      current = afterBom;
      changed = true;
    }

    const afterNbsp = current.replace(/^\u00A0+|\u00A0+$/g, '');
    if (afterNbsp !== current) {
      replacedOuterNbsp = true;
      current = afterNbsp;
      changed = true;
    }
  }

  // Canonical Step 2 emission order: ASCII whitespace -> BOM -> outer NBSP
  if (trimmedAscii) {
    actions.push('trimmed_outer_whitespace');
    infos.push({
      code: 'INPUT_TRIMMED',
      severity: 'info',
      field: 'input',
      message: 'Leading or trailing ASCII whitespace was trimmed.',
    });
  }

  if (strippedBom) {
    actions.push('stripped_leading_bom');
    warnings.push({
      code: 'INPUT_BOM_STRIPPED',
      severity: 'warning',
      field: 'input',
      message: 'A UTF-8 Byte Order Mark (BOM) was stripped from the token boundary.',
      guidance:
        'Verify the source file encoding; normalization does not establish MCA registry validity.',
    });
  }

  if (replacedOuterNbsp) {
    actions.push('replaced_nbsp');
    warnings.push({
      code: 'INPUT_NBSP_NORMALIZED',
      severity: 'warning',
      field: 'input',
      message: 'Non-breaking space (NBSP) characters were normalized.',
      guidance:
        'Verify copied text from PDFs or Word documents; normalization does not establish MCA registry validity.',
    });
  }

  // Step 3: Strictly ASCII lowercase-to-uppercase folding
  const upperResult = foldAsciiUppercase(current);
  current = upperResult.value;
  if (upperResult.changed) {
    actions.push('uppercased');
    infos.push({
      code: 'INPUT_UPPERCASED',
      severity: 'info',
      field: 'input',
      message: 'Lowercase ASCII letters were converted to canonical uppercase.',
    });
  }

  const postStep3Input = current;

  // Step 4: LLPIN-specific separator, whitespace & allowlisted Unicode dash normalization
  const llpinMatch = LLPIN_NORMALIZATION_REGEX.exec(current);
  if (llpinMatch) {
    const prefix = llpinMatch[1] ?? '';
    const leftWs = llpinMatch[2] ?? '';
    const dash = llpinMatch[3] ?? '';
    const rightWs = llpinMatch[4] ?? '';
    const serial = llpinMatch[5] ?? '';
    const combinedWs = leftWs + rightWs;

    const alreadyCanonical = combinedWs === '' && dash === '-';
    if (!alreadyCanonical) {
      current = `${prefix}-${serial}`;

      // Canonical Step 4 order:
      // 1. Internal NBSP (deduplicated if already emitted in Step 2)
      if (combinedWs.includes('\u00A0') && !replacedOuterNbsp) {
        actions.push('replaced_nbsp');
        warnings.push({
          code: 'INPUT_NBSP_NORMALIZED',
          severity: 'warning',
          field: 'llpin',
          message:
            'Non-breaking space (NBSP) characters around the LLPIN separator were normalized.',
          guidance: 'Normalization does not establish MCA registry validity.',
        });
      }

      // 2. Allowlisted Unicode dash replacement
      if (dash !== '' && dash !== '-') {
        actions.push('replaced_unicode_dash');
        warnings.push({
          code: 'LLPIN_NORMALIZED_UNICODE_DASH',
          severity: 'warning',
          field: 'llpin',
          positionRange: [4, 4],
          message: `Normalized a Unicode dash separator to the canonical ASCII hyphen (${current}).`,
          guidance:
            'Original input is preserved for transparency. Normalization does not establish MCA registry validity.',
        });
      }

      // 3. Separator whitespace collapse
      if (combinedWs.length > 0) {
        actions.push('normalized_separator_whitespace');
        warnings.push({
          code: 'LLPIN_NORMALIZED_WHITESPACE',
          severity: 'warning',
          field: 'llpin',
          message: `Collapsed whitespace around the LLPIN separator to canonical format (${current}).`,
          guidance:
            'Original input is preserved for transparency. Normalization does not establish MCA registry validity.',
        });
      }

      // 4. Missing hyphen insertion (Approved Decision 1)
      if (dash === '') {
        actions.push('inserted_llpin_hyphen');
        warnings.push({
          code: 'LLPIN_NORMALIZED_HYPHEN_INSERTED',
          severity: 'warning',
          field: 'llpin',
          positionRange: [4, 4],
          message: `Inserted the missing LLPIN hyphen to normalize input to canonical format (${current}).`,
          guidance:
            'Original input is preserved for transparency. Normalization does not establish MCA registry validity.',
        });
      }
    }
  }

  // Step 5: Reject any remaining non-ASCII, control, or zero-width characters
  if (NON_PRINTABLE_ASCII_REGEX.test(current)) {
    return {
      ok: false,
      fatalError: {
        code: 'INPUT_NON_ASCII_OR_CONTROL_CHAR',
        severity: 'error',
        field: 'input',
        message: 'Input contains unsupported non-ASCII, control, or zero-width characters.',
        guidance:
          'Use standard ASCII letters (A-Z), digits (0-9), and ASCII hyphen (-) for LLPINs.',
      },
      normalizedInput: current,
      postStep3Input,
      displayInput,
      actions,
      warnings,
      infos,
      isTooLong: false,
      hasNonAsciiOrControlError: true,
    };
  }

  return {
    ok: true,
    fatalError: null,
    normalizedInput: current,
    postStep3Input,
    displayInput,
    actions,
    warnings,
    infos,
    isTooLong: false,
    hasNonAsciiOrControlError: false,
  };
}

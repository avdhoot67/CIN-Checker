import type { LlpinDecodedResult } from '../types/decoded';
import type { ValidationIssue } from '../types/validation';

export const CANONICAL_LLPIN_REGEX = /^[A-Z]{3}-[0-9]{4}$/;

export const LLPIN_OPACITY_NOTICE =
  'An LLPIN is a global sequential identifier only (allotment began at AAA-0001 on 2 April 2009). It does NOT encode state, ROC jurisdiction, incorporation year, industry, or legal status. Look up on MCA21 Master Data for entity metadata.';

export interface LlpinValidationOutcome {
  decoded: LlpinDecodedResult;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  infos: ValidationIssue[];
}

/**
 * Validates and decodes a canonical 8-character LLPIN (Step 6).
 * Intentionally emits NO state, ROC, incorporation year, or industry fields.
 */
export function validateCanonicalLlpin(normalizedLlpin: string): LlpinValidationOutcome {
  const prefixRaw = normalizedLlpin.slice(0, 3);
  const serialRaw = normalizedLlpin.slice(4, 8);
  const warnings: ValidationIssue[] = [];

  if (serialRaw === '0000') {
    warnings.push({
      code: 'LLPIN_ZERO_SERIAL',
      severity: 'warning',
      field: 'llpin',
      positionRange: [5, 8],
      message:
        'LLPIN sequence number "0000" is suspicious; MCA sequential allotment started at AAA-0001.',
      guidance: 'Verify the exact LLPIN on Form 16 or MCA21 Master Data.',
    });
  }

  return {
    decoded: {
      kind: 'LLPIN',
      prefix: {
        rawCode: prefixRaw,
        decodedLabel: `Sequential alphabetic block '${prefixRaw}'`,
        value: prefixRaw,
        verificationStatus: 'corroborated_real_entity',
        sourceAttribution: 'MCA Form 16 / SEBI filings / CBDT ITR-5 outer format',
        isPotentiallyStale: false,
        note: 'Global sequential prefix only — does not encode state or entity type.',
      },
      sequenceNumber: {
        rawCode: serialRaw,
        decodedLabel: `Sequential counter ${serialRaw}`,
        value: serialRaw,
        verificationStatus: 'corroborated_real_entity',
        sourceAttribution: 'MCA Form 16 sequential LLPIN counter',
        isPotentiallyStale: false,
      },
      opacityNotice: LLPIN_OPACITY_NOTICE,
    },
    errors: [],
    warnings,
    infos: [],
  };
}

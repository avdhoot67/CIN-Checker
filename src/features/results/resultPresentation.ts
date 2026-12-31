import type { BadgeVariant } from '../../components/Badge';
import type { ValidationResult } from '../../types/validation';
import { getCompactStatusLabel, getFullStatusLabel } from '../../validators/classifySeverity';

export function getResultBadgeInfo(entry: ValidationResult): {
  variant: BadgeVariant;
  compactLabel: string;
  fullLabel: string;
} {
  if (entry.identifierType === 'OUT_OF_SCOPE') {
    return {
      variant: 'oos',
      compactLabel: 'Out of Scope',
      fullLabel:
        'Out of Scope — Supported formats are Indian CIN and LLPIN only (Not MCA Registry-Verified)',
    };
  }

  const variant: BadgeVariant =
    entry.status === 'valid'
      ? 'valid'
      : entry.status === 'valid_with_warnings'
        ? 'warning'
        : 'invalid';

  return {
    variant,
    compactLabel: getCompactStatusLabel(entry.status),
    fullLabel: getFullStatusLabel(entry.status),
  };
}

export function getTypeBadgeInfo(entry: ValidationResult): {
  variant: BadgeVariant;
  label: string;
} {
  switch (entry.identifierType) {
    case 'CIN':
      return { variant: 'info', label: 'CIN' };
    case 'LLPIN':
      return { variant: 'info', label: 'LLPIN' };
    case 'OUT_OF_SCOPE':
      return {
        variant: 'oos',
        label:
          entry.decoded.kind === 'OUT_OF_SCOPE'
            ? `Out of Scope (${entry.decoded.detectedFormat})`
            : 'Out of Scope',
      };
    case 'UNKNOWN':
      return { variant: 'neutral', label: 'Unknown' };
  }
}

export function getPrimarySummaryNote(entry: ValidationResult): string {
  if (entry.errors[0]) {
    return entry.errors[0].message;
  }

  if (entry.decoded.kind === 'CIN') {
    const parts: string[] = [];
    parts.push(entry.decoded.listingStatus.decodedLabel ?? entry.decoded.listingStatus.rawCode);
    parts.push(entry.decoded.jurisdiction.decodedLabel ?? entry.decoded.jurisdiction.rawCode);
    parts.push(entry.decoded.incorporationYear.rawCode);
    parts.push(entry.decoded.companyType.rawCode);
    if (entry.warnings[0]) {
      return `${parts.join(' · ')} — Warning: ${entry.warnings[0].message}`;
    }
    if (entry.decoded.nicCode.decodedLabel) {
      return `${parts.join(' · ')} · NIC ${entry.decoded.nicCode.rawCode}`;
    }
    return parts.join(' · ');
  }

  if (entry.decoded.kind === 'LLPIN') {
    if (entry.warnings[0]) {
      return `Sequential LLPIN (${entry.decoded.prefix.rawCode}-${entry.decoded.sequenceNumber.rawCode}) — ${entry.warnings[0].message}`;
    }
    return 'Sequential LLPIN (no state, year, or industry encoded)';
  }

  if (entry.decoded.kind === 'OUT_OF_SCOPE') {
    return entry.decoded.explanation;
  }

  return 'Unrecognized format';
}

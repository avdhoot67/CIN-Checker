import type { BatchValidationResult, ValidationIssue, ValidationResult } from '../types/validation';
import { capExportRawInput, serializeCsv } from '../utils/csvSerialize';
import { wasNormalized } from '../utils/normalize';
import { getFullStatusLabel } from '../validators/classifySeverity';

const CSV_HEADERS = [
  'Row',
  'Source Slot',
  'Raw Input',
  'Normalized Input',
  'Was Normalized',
  'Candidate Type',
  'Identifier Type',
  'Status',
  'Registry Verification',
  'Listing Status',
  'NIC Code',
  'NIC Description',
  'NIC Match Qualifier',
  'Jurisdiction Code',
  'Jurisdiction',
  'Incorporation Year',
  'Company Type Code',
  'Company Type',
  'Registration Serial',
  'Duplicate Group',
  'Errors',
  'Warnings',
  'Notices',
] as const;

function formatIssues(issues: readonly ValidationIssue[]): string {
  return issues.map((issue) => `${issue.code}: ${issue.message}`).join(' | ');
}

function mapEntryToCsvRow(entry: ValidationResult): string[] {
  const cin = entry.decoded.kind === 'CIN' ? entry.decoded : null;
  const duplicateText = entry.duplicateMeta
    ? `Rows ${entry.duplicateMeta.occurrenceIndices.join(', ')} (${entry.duplicateMeta.occurrenceCount}x)`
    : '';

  return [
    String(entry.rowIndex),
    String(entry.sourcePosition),
    capExportRawInput(entry.rawInput),
    entry.normalizedInput,
    wasNormalized(entry) ? 'Yes' : 'No',
    entry.candidateType,
    entry.identifierType,
    getFullStatusLabel(entry.status),
    entry.registryVerificationStatus,
    // Absent LLPIN / OUT_OF_SCOPE / UNKNOWN metadata exports empty string "" (never "-")
    cin ? (cin.listingStatus.decodedLabel ?? '') : '',
    cin ? cin.nicCode.rawCode : '',
    cin ? (cin.nicCode.decodedLabel ?? '') : '',
    cin ? (cin.nicCode.matchQualifier ?? '') : '',
    cin ? cin.jurisdiction.rawCode : '',
    cin ? (cin.jurisdiction.decodedLabel ?? '') : '',
    cin ? cin.incorporationYear.rawCode : '',
    cin ? cin.companyType.rawCode : '',
    cin ? (cin.companyType.decodedLabel ?? '') : '',
    cin ? cin.registrationNumber.rawCode : '',
    duplicateText,
    formatIssues(entry.errors),
    formatIssues(entry.warnings),
    formatIssues(entry.infos),
  ];
}

export function formatBatchAsCsv(batch: BatchValidationResult): string {
  return serializeCsv(CSV_HEADERS, batch.entries.map(mapEntryToCsvRow));
}

export function formatBatchAsJson(batch: BatchValidationResult): string {
  const payload = {
    disclaimer:
      'Offline syntactic format validation and reference decoding only — NOT live MCA21 registry verification.',
    evaluatedAtIso: batch.evaluatedAtIso,
    evaluatedIstYear: batch.evaluatedIstYear,
    rawInputBytes: batch.rawInputBytes,
    wasInputTruncated: batch.wasInputTruncated,
    truncationNotice: batch.truncationNotice,
    summary: batch.summary,
    entries: batch.entries.map((entry) => ({
      ...entry,
      rawInput: capExportRawInput(entry.rawInput),
      wasNormalized: wasNormalized(entry),
      fullStatusLabel: getFullStatusLabel(entry.status),
    })),
  };
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function formatEntriesAsPlainText(entries: readonly ValidationResult[]): string {
  const lines = [
    'FileSure CIN & LLPIN Checker — Offline Format Validation Summary (Not MCA Registry-Verified)',
    '------------------------------------------------------------------------------------------',
  ];
  for (const entry of entries) {
    const label = getFullStatusLabel(entry.status);
    const value = entry.normalizedInput || entry.displayInput;
    lines.push(
      `#${entry.rowIndex} | ${entry.identifierType} | ${value} | ${label}${wasNormalized(entry) ? ` (raw: ${entry.displayInput})` : ''}`,
    );
  }
  return lines.join('\n');
}

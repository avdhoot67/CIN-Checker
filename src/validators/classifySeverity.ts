import type { ValidationIssue, ValidationStatus } from '../types/validation';

/**
 * Single source of truth for deterministic 3-state status precedence:
 * 1. Any error -> 'invalid'
 * 2. Else any warning -> 'valid_with_warnings'
 * 3. Else -> 'valid' (infos never downgrade status)
 */
export function classifySeverity(
  errors: readonly ValidationIssue[],
  warnings: readonly ValidationIssue[],
): ValidationStatus {
  if (errors.length > 0) {
    return 'invalid';
  }
  if (warnings.length > 0) {
    return 'valid_with_warnings';
  }
  return 'valid';
}

export function getCompactStatusLabel(status: ValidationStatus): string {
  switch (status) {
    case 'valid':
      return 'Format Valid';
    case 'valid_with_warnings':
      return 'Format Valid · Warnings';
    case 'invalid':
      return 'Invalid';
  }
}

export function getFullStatusLabel(status: ValidationStatus): string {
  switch (status) {
    case 'valid':
      return 'Syntactically Valid — Format Verified (Not MCA Registry-Verified)';
    case 'valid_with_warnings':
      return 'Syntactically Valid with Warnings (Not MCA Registry-Verified)';
    case 'invalid':
      return 'Invalid Format (Not MCA Registry-Verified)';
  }
}

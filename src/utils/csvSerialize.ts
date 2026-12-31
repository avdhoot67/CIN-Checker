/**
 * Pure, zero-dependency RFC-4180 CSV serializer (AUD-I03, AUD-M01).
 * Contains ZERO DOM/browser imports so it runs in pure Node Vitest tests.
 */

export const UTF8_BOM = '\uFEFF';
export const CSV_RAW_INPUT_MAX_LENGTH = 512;
export const CSV_TRUNCATION_SUFFIX = '... [truncated]';

/**
 * Matches any cell beginning with optional ASCII/NBSP whitespace or CR/LF followed by a
 * spreadsheet formula trigger (=, +, -, @) OR beginning directly with tab, CR, or LF.
 */
const FORMULA_INJECTION_REGEX = /^[ \t\r\n\u00A0]*[=+\-@\t\r\n]/;

export function capExportRawInput(rawInput: string, maxLength = CSV_RAW_INPUT_MAX_LENGTH): string {
  if (rawInput.length <= maxLength) {
    return rawInput;
  }
  return `${rawInput.slice(0, maxLength)}${CSV_TRUNCATION_SUFFIX}`;
}

/**
 * Neutralizes spreadsheet formula injection BEFORE RFC-4180 field quoting.
 */
export function neutralizeCsvCell(value: string): string {
  if (value.length === 0) {
    return '';
  }
  if (FORMULA_INJECTION_REGEX.test(value)) {
    return `'${value}`;
  }
  return value;
}

/**
 * Applies RFC-4180 escaping: doubles internal double quotes and wraps in double quotes.
 */
export function escapeRfc4180Field(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function serializeCsvCell(value: string): string {
  return escapeRfc4180Field(neutralizeCsvCell(value));
}

/**
 * Serializes headers and rows into an RFC-4180 CSV string prefixed with a UTF-8 BOM (\uFEFF)
 * to improve UTF-8 decoding in Microsoft Excel on Windows.
 */
export function serializeCsv(
  headers: readonly string[],
  rows: readonly (readonly string[])[],
): string {
  const lines: string[] = [headers.map(serializeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(serializeCsvCell).join(','));
  }
  return `${UTF8_BOM}${lines.join('\r\n')}\r\n`;
}

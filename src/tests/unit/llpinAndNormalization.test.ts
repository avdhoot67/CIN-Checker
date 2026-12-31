import { describe, expect, it } from 'vitest';
import { checkIdentifier } from '../../services/checkIdentifier';
import { wasNormalized } from '../../utils/normalize';

const FIXED_2026_IST_MS = Date.parse('2026-12-31T10:00:00+05:30');

describe('Category 2: LLPIN Structural Validation (Hypothetical Fixtures)', () => {
  it('LLP-01: validates canonical LLPIN with opaque decoded payload (no state/year/industry)', () => {
    const res = checkIdentifier('AAA-1234', { nowMs: FIXED_2026_IST_MS });
    expect(res.candidateType).toBe('LLPIN');
    expect(res.identifierType).toBe('LLPIN');
    expect(res.status).toBe('valid');
    expect(res.normalizedInput).toBe('AAA-1234');
    expect(wasNormalized(res)).toBe(false);
    expect(res.decoded.kind).toBe('LLPIN');
    expect('jurisdiction' in res.decoded).toBe(false);
    expect('incorporationYear' in res.decoded).toBe(false);
    expect('nicCode' in res.decoded).toBe(false);
  });

  it('LLP-02: folds lowercase LLPIN to uppercase with INPUT_UPPERCASED info', () => {
    const res = checkIdentifier('aab-0042', { nowMs: FIXED_2026_IST_MS });
    expect(res.status).toBe('valid');
    expect(res.rawInput).toBe('aab-0042');
    expect(res.normalizedInput).toBe('AAB-0042');
    expect(wasNormalized(res)).toBe(true);
    expect(res.infos.map((i) => i.code)).toEqual(['INPUT_UPPERCASED']);
  });

  it.each([
    ['LLP-03', 'AA-1234', 'LLPIN_INVALID_PREFIX'],
    ['LLP-04', 'AAAA-1234', 'LLPIN_INVALID_PREFIX'],
    ['LLP-05', 'AAA-123', 'LLPIN_INVALID_SERIAL'],
    ['LLP-06', 'AAA-12345', 'LLPIN_INVALID_SERIAL'],
    ['LLP-07', 'AAA-12A4', 'LLPIN_INVALID_SERIAL'],
    ['LLP-08', 'AAA--1234', 'LLPIN_INVALID_SEPARATOR_POSITION'],
    ['LLP-09', 'AA-B1234', 'LLPIN_INVALID_SEPARATOR_POSITION'],
    ['LLP-11', 'A1A-1234', 'LLPIN_INVALID_PREFIX'],
  ])('%s: routes malformed LLPIN %s to exact code %s', (_id, input, code) => {
    const res = checkIdentifier(input, { nowMs: FIXED_2026_IST_MS });
    expect(res.candidateType).toBe('LLPIN');
    expect(res.identifierType).toBe('UNKNOWN');
    expect(res.status).toBe('invalid');
    expect(res.errors.map((e) => e.code)).toEqual([code]);
  });

  it('LLP-10 & LLP-12: warns on zero serial AAA-0000 and combined AAA0000', () => {
    const r10 = checkIdentifier('AAA-0000', { nowMs: FIXED_2026_IST_MS });
    expect(r10.status).toBe('valid_with_warnings');
    expect(r10.warnings.map((w) => w.code)).toEqual(['LLPIN_ZERO_SERIAL']);

    const r12 = checkIdentifier('AAA0000', { nowMs: FIXED_2026_IST_MS });
    expect(r12.status).toBe('valid_with_warnings');
    expect(r12.normalizedInput).toBe('AAA-0000');
    expect(r12.warnings.map((w) => w.code)).toEqual([
      'LLPIN_NORMALIZED_HYPHEN_INSERTED',
      'LLPIN_ZERO_SERIAL',
    ]);
  });
});

describe('Category 3: Deterministic Normalization & CSV Quotes (NRM-01..NRM-17)', () => {
  it('NRM-01..NRM-09: covers missing hyphen, dashes, whitespace, trim, BOM, outer NBSP', () => {
    const r1 = checkIdentifier('AAA1234', { nowMs: FIXED_2026_IST_MS });
    expect(r1.status).toBe('valid_with_warnings');
    expect(r1.rawInput).toBe('AAA1234');
    expect(r1.normalizedInput).toBe('AAA-1234');
    expect(wasNormalized(r1)).toBe(true);
    expect(r1.warnings.map((w) => w.code)).toEqual(['LLPIN_NORMALIZED_HYPHEN_INSERTED']);
    expect(r1.registryVerificationStatus).toBe('not_verified_offline');

    const r2 = checkIdentifier('aaa1234', { nowMs: FIXED_2026_IST_MS });
    expect(r2.infos.map((i) => i.code)).toEqual(['INPUT_UPPERCASED']);
    expect(r2.warnings.map((w) => w.code)).toEqual(['LLPIN_NORMALIZED_HYPHEN_INSERTED']);

    expect(checkIdentifier('AAA\u20131234').warnings.map((w) => w.code)).toEqual([
      'LLPIN_NORMALIZED_UNICODE_DASH',
    ]);
    expect(checkIdentifier('AAA\u20141234').warnings.map((w) => w.code)).toEqual([
      'LLPIN_NORMALIZED_UNICODE_DASH',
    ]);
    expect(checkIdentifier('AAA - 1234').warnings.map((w) => w.code)).toEqual([
      'LLPIN_NORMALIZED_WHITESPACE',
    ]);
    expect(checkIdentifier('AAA 1234').warnings.map((w) => w.code)).toEqual([
      'LLPIN_NORMALIZED_WHITESPACE',
      'LLPIN_NORMALIZED_HYPHEN_INSERTED',
    ]);

    const r7 = checkIdentifier('  \tU62011DL2020PTC123456\t  ', { nowMs: FIXED_2026_IST_MS });
    expect(r7.status).toBe('valid');
    expect(r7.infos.map((i) => i.code)).toEqual(['INPUT_TRIMMED']);

    const r8 = checkIdentifier('\uFEFFU62011DL2020PTC123456', { nowMs: FIXED_2026_IST_MS });
    expect(r8.status).toBe('valid_with_warnings');
    expect(r8.warnings.map((w) => w.code)).toEqual(['INPUT_BOM_STRIPPED']);

    const r9 = checkIdentifier('\u00A0AAA-1234\u00A0');
    expect(r9.status).toBe('valid_with_warnings');
    expect(r9.warnings.map((w) => w.code)).toEqual(['INPUT_NBSP_NORMALIZED']);
  });

  it('NRM-10..NRM-13: covers all 5 Unicode dashes, spaced dash, internal NBSP, and space+BOM', () => {
    for (const dash of ['\u2010', '\u2011', '\u2013', '\u2014', '\u2212']) {
      const r = checkIdentifier(`AAA${dash}1234`);
      expect(r.normalizedInput).toBe('AAA-1234');
      expect(r.warnings.map((w) => w.code)).toEqual(['LLPIN_NORMALIZED_UNICODE_DASH']);
    }

    const r11 = checkIdentifier('AAA \u2013 1234');
    expect(r11.normalizedInput).toBe('AAA-1234');
    expect(r11.warnings.map((w) => w.code)).toEqual([
      'LLPIN_NORMALIZED_UNICODE_DASH',
      'LLPIN_NORMALIZED_WHITESPACE',
    ]);

    const r12 = checkIdentifier('AAA\u00A01234');
    expect(r12.normalizedInput).toBe('AAA-1234');
    expect(r12.warnings.map((w) => w.code)).toEqual([
      'INPUT_NBSP_NORMALIZED',
      'LLPIN_NORMALIZED_WHITESPACE',
      'LLPIN_NORMALIZED_HYPHEN_INSERTED',
    ]);

    const r13 = checkIdentifier(' \uFEFFAAA-1234');
    expect(r13.normalizedInput).toBe('AAA-1234');
    expect(r13.infos.map((i) => i.code)).toEqual(['INPUT_TRIMMED']);
    expect(r13.warnings.map((w) => w.code)).toEqual(['INPUT_BOM_STRIPPED']);
  });

  it('NRM-14..NRM-16: rejects CSV-quoted CIN/LLPIN without stripping quotes', () => {
    const r14 = checkIdentifier('"U62011DL2020PTC123456"', { nowMs: FIXED_2026_IST_MS });
    expect(r14.candidateType).toBe('CIN');
    expect(r14.identifierType).toBe('UNKNOWN');
    expect(r14.status).toBe('invalid');
    expect(r14.normalizedInput).toBe('"U62011DL2020PTC123456"');
    expect(wasNormalized(r14)).toBe(false);
    expect(r14.errors.map((e) => e.code)).toEqual(['INPUT_QUOTED_CSV_VALUE']);

    const r15 = checkIdentifier('"AAA-1234"');
    expect(r15.candidateType).toBe('LLPIN');
    expect(r15.identifierType).toBe('UNKNOWN');
    expect(r15.normalizedInput).toBe('"AAA-1234"');
    expect(r15.errors.map((e) => e.code)).toEqual(['INPUT_QUOTED_CSV_VALUE']);

    const r16 = checkIdentifier('"aaa1234"');
    expect(r16.candidateType).toBe('LLPIN');
    expect(r16.identifierType).toBe('UNKNOWN');
    expect(r16.status).toBe('invalid');
    expect(r16.normalizedInput).toBe('"AAA1234"');
    expect(r16.infos.map((i) => i.code)).toEqual(['INPUT_UPPERCASED']);
    expect(r16.errors.map((e) => e.code)).toEqual(['INPUT_QUOTED_CSV_VALUE']);
  });

  it('NRM-17: deduplicates interleaved outer/internal NBSP & enforces exact canonical order', () => {
    const r17 = checkIdentifier(' \uFEFF\u00A0AAA\u00A01234\u00A0 ');
    expect(r17.status).toBe('valid_with_warnings');
    expect(r17.normalizedInput).toBe('AAA-1234');
    expect(r17.infos.map((i) => i.code)).toEqual(['INPUT_TRIMMED']);
    expect(r17.warnings.map((w) => w.code)).toEqual([
      'INPUT_BOM_STRIPPED',
      'INPUT_NBSP_NORMALIZED',
      'LLPIN_NORMALIZED_WHITESPACE',
      'LLPIN_NORMALIZED_HYPHEN_INSERTED',
    ]);
  });
});

describe('Category 7: Invalid Characters & Conservative Malformed Classification', () => {
  it.each([
    ['CHR-01', 'U62011DL2020PTC१२३४५६'],
    ['CHR-02', '\u0410AA-1234'],
    ['CHR-04', 'AAA-1234\u200B'],
    ['CHR-05', 'U62011DL2020PTC🚀12345'],
    ['CHR-06', 'U62011\u00A0DL2020PTC123456'],
  ])('%s: rejects non-ASCII/control/zero-width input %s at Step 5', (_id, input) => {
    const res = checkIdentifier(input);
    expect(res.candidateType).toBe('UNKNOWN');
    expect(res.identifierType).toBe('UNKNOWN');
    expect(res.status).toBe('invalid');
    expect(res.errors.map((e) => e.code)).toEqual(['INPUT_NON_ASCII_OR_CONTROL_CHAR']);
  });

  it('CHR-03 & CHR-07: classifies printable ASCII <script> and arbitrary strings as UNKNOWN_IDENTIFIER_FORMAT', () => {
    for (const input of [
      '<script>alert(1)</script>',
      'HELLO',
      '123456789012',
      'ABCDEFGHIJKLMNOPQRSTU',
      'ORDER-2026-01',
      '12345ABCDE',
      '"hello"',
    ]) {
      const res = checkIdentifier(input);
      expect(res.candidateType).toBe('UNKNOWN');
      expect(res.identifierType).toBe('UNKNOWN');
      expect(res.status).toBe('invalid');
      expect(res.errors.map((e) => e.code)).toEqual(['UNKNOWN_IDENTIFIER_FORMAT']);
    }
  });
});

describe('Category 11: Out-of-Scope Identifiers (Step 7 Post-Canonical)', () => {
  it.each([
    ['OOS-01', 'ABCDE1234F', 'PAN', 'OUT_OF_SCOPE_PAN'],
    ['OOS-02', '27ABCDE1234F1Z5', 'GSTIN', 'OUT_OF_SCOPE_GSTIN'],
    ['OOS-03', '12345678', 'DIN_DPIN', 'OUT_OF_SCOPE_DIN_DPIN'],
    ['OOS-04a', 'F01234', 'FCRN', 'OUT_OF_SCOPE_FCRN'],
    ['OOS-04b', 'F001234', 'FCRN', 'OUT_OF_SCOPE_FCRN'],
  ])('%s: detects out-of-scope %s as %s', (_id, input, kind, code) => {
    const res = checkIdentifier(input);
    expect(res.candidateType).toBe('OUT_OF_SCOPE');
    expect(res.identifierType).toBe('OUT_OF_SCOPE');
    expect(res.status).toBe('invalid');
    expect(res.errors.map((e) => e.code)).toEqual([code]);
    if (res.decoded.kind === 'OUT_OF_SCOPE') {
      expect(res.decoded.detectedFormat).toBe(kind);
    }
  });

  it('OOS-05 & OOS-06: uppercases lowercase PAN/FCRN and does not falsely label 12345ABCDE as PAN', () => {
    const pan = checkIdentifier('abcde1234f');
    expect(pan.infos.map((i) => i.code)).toEqual(['INPUT_UPPERCASED']);
    expect(pan.errors.map((e) => e.code)).toEqual(['OUT_OF_SCOPE_PAN']);

    const fcrn = checkIdentifier('f01234');
    expect(fcrn.infos.map((i) => i.code)).toEqual(['INPUT_UPPERCASED']);
    expect(fcrn.errors.map((e) => e.code)).toEqual(['OUT_OF_SCOPE_FCRN']);

    const nonPan = checkIdentifier('12345ABCDE');
    expect(nonPan.identifierType).toBe('UNKNOWN');
    expect(nonPan.errors.map((e) => e.code)).toEqual(['UNKNOWN_IDENTIFIER_FORMAT']);
  });
});

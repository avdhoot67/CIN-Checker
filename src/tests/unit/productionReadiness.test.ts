import { describe, expect, it } from 'vitest';
import { lookupCompanyType } from '../../data/companyTypes';
import { lookupJurisdiction } from '../../data/jurisdictions';
import { lookupNic2008 } from '../../data/nicLookup';
import { checkBatch } from '../../services/checkBatch';
import { checkIdentifier } from '../../services/checkIdentifier';
import { formatBatchAsCsv } from '../../services/formatResults';
import { DEFAULT_BATCH_LIMITS } from '../../types/validation';
import { UTF8_BOM, neutralizeCsvCell, serializeCsv } from '../../utils/csvSerialize';
import { countBatchPreview, parseBatchInput } from '../../utils/parseBatchInput';

const FIXED_2026_IST_MS = Date.parse('2026-12-31T10:00:00+05:30');

describe('Phase 4 Stress Testing: Batch Sizes, Limits & Rapid Concurrent Runs', () => {
  it('handles 0, 1, 10, 500, 2,000, and 2,100 entries deterministically', async () => {
    const counts = [0, 1, 10, 500, 2000] as const;
    for (const n of counts) {
      const input = Array.from(
        { length: n },
        (_, i) => `U62011DL2020PTC${String(i + 1).padStart(6, '0')}`,
      ).join('\n');
      const res = await checkBatch(input, { nowMs: FIXED_2026_IST_MS });
      expect(res.inputGuardError).toBeNull();
      expect(res.wasInputTruncated).toBe(false);
      expect(res.summary.processedCount).toBe(n);
      expect(res.summary.validCount).toBe(n);
    }

    const input2100 = Array.from(
      { length: 2100 },
      (_, i) => `AAA-${String((i % 9999) + 1).padStart(4, '0')}`,
    ).join('\n');
    const res2100 = await checkBatch(input2100, { nowMs: FIXED_2026_IST_MS });
    expect(res2100.wasInputTruncated).toBe(true);
    expect(res2100.summary.processedCount).toBe(2000);
    expect(res2100.summary.truncatedOverLimitCount).toBe(100);
    expect(res2100.truncationNotice).toContain('100');
  });

  it('keeps allocation-light countBatchPreview in exact parity with parseBatchInput', () => {
    const samples = [
      '',
      '   \n\t\r\n  ',
      'U62011DL2020PTC123456\r\nAAA-1234\r\n',
      'U62011DL2020PTC123456,,\n;AAA-1234\n',
      'U62011DL2020PTC123456\n\n',
      Array.from({ length: 2050 }, (_, i) => `AAA-${String(i + 1).padStart(4, '0')}`).join(';'),
      'A'.repeat(262_145),
    ];

    for (const sample of samples) {
      const parsed = parseBatchInput(sample, DEFAULT_BATCH_LIMITS);
      const preview = countBatchPreview(sample, DEFAULT_BATCH_LIMITS);
      expect(preview.rawInputBytes).toBe(parsed.rawInputBytes);
      expect(preview.isOverByteLimit).toBe(parsed.inputGuardError !== null);
      if (!preview.isOverByteLimit) {
        expect(preview.entryCount).toBe(parsed.tokens.length + parsed.truncatedOverLimitCount);
        expect(preview.isOverEntryLimit).toBe(parsed.wasInputTruncated);
      }
    }
  });

  it('handles duplicate valid and duplicate malformed identifiers accurately under mixed delimiters', async () => {
    const raw = [
      'U62011DL2020PTC123456, u62011dl2020ptc123456',
      'BAD-TOKEN; bad-token',
      'X'.repeat(300),
      'X'.repeat(300),
      'Y'.repeat(300),
    ].join('\n');

    const res = await checkBatch(raw, { nowMs: FIXED_2026_IST_MS });
    expect(res.summary.processedCount).toBe(7);
    expect(res.summary.duplicateGroupCount).toBe(3); // CIN pair, BAD-TOKEN pair, 300x X pair
    expect(res.summary.duplicateOccurrenceCount).toBe(6);
    expect(res.summary.uniqueNormalizedCount).toBe(4);
    expect(res.entries[2]?.duplicateMeta?.dedupeBasis).toBe('normalized');
    expect(res.entries[4]?.duplicateMeta?.dedupeBasis).toBe('exact_raw');
    expect(res.entries[6]?.duplicateMeta).toBeNull();
  });

  it('isolates rapid overlapping batch runs with cancellation so newer results never race', async () => {
    const c1 = new AbortController();
    const c2 = new AbortController();
    const large = Array.from({ length: 1200 }, () => 'AAA-1234').join('\n');
    const small = 'U62011DL2020PTC123456\nAAA-1234';

    const p1 = checkBatch(large, {
      nowMs: FIXED_2026_IST_MS,
      signal: c1.signal,
      onProgress: (processed) => {
        if (processed >= 250) {
          c1.abort();
        }
      },
    });
    const p2 = checkBatch(small, { nowMs: FIXED_2026_IST_MS, signal: c2.signal });

    await expect(p1).rejects.toMatchObject({ name: 'AbortError' });
    const res2 = await p2;
    expect(res2.summary.processedCount).toBe(2);
    expect(res2.summary.validCount).toBe(2);
  });
});

describe('Phase 4 Security Hardening: Prototype Guards, XSS Payloads & CSV Formula Injection', () => {
  it('blocks Object.prototype key leakage on reference lookup helpers', () => {
    const protoKeys = ['__proto__', 'constructor', 'toString', 'valueOf', 'hasOwnProperty'];
    for (const key of protoKeys) {
      expect(lookupJurisdiction(key)).toBeUndefined();
      expect(lookupCompanyType(key)).toBeUndefined();
      expect(lookupNic2008(key)).toBeUndefined();
    }
  });

  it('classifies HTML, SVG, XSS, quoted, and Unicode homoglyph payloads safely as invalid', () => {
    const printableXss = [
      '<script>alert(1)</script>',
      '<img src=x onerror=alert(1)>',
      '<svg onload=alert(1)>',
      'javascript:alert(1)',
    ];
    for (const payload of printableXss) {
      const res = checkIdentifier(payload, { nowMs: FIXED_2026_IST_MS });
      expect(res.status).toBe('invalid');
      expect(res.identifierType).toBe('UNKNOWN');
      expect(res.errors.map((e) => e.code)).toEqual(['UNKNOWN_IDENTIFIER_FORMAT']);
    }

    const homoglyph = checkIdentifier('\u0410\u0410\u0410-1234', { nowMs: FIXED_2026_IST_MS });
    expect(homoglyph.status).toBe('invalid');
    expect(homoglyph.errors.map((e) => e.code)).toEqual(['INPUT_NON_ASCII_OR_CONTROL_CHAR']);
  });

  it('neutralizes NBSP-prefixed and whitespace-prefixed CSV formula payloads cleanly', async () => {
    const payloads = ['\u00A0=1+1', '\u00A0+CMD()', '\u00A0-2+3', '\u00A0@SUM(A1)', ' \t\r\n=A1'];
    for (const p of payloads) {
      expect(neutralizeCsvCell(p)).toBe(`'${p}`);
    }

    const batch = await checkBatch('=1+1\n\u00A0=CMD()\n+2+2\n-3+3\n@SUM(A1:A2)', {
      nowMs: FIXED_2026_IST_MS,
    });
    const csv = formatBatchAsCsv(batch);
    expect(csv.startsWith(UTF8_BOM)).toBe(true);
    expect(csv).toContain('"\'=1+1"');
    expect(csv).toContain('"\'\u00A0=CMD()"');
    expect(csv).toContain('"\'+2+2"');
    expect(csv).toContain('"\'-3+3"');
    expect(csv).toContain('"\'@SUM(A1:A2)"');

    const rawSerialized = serializeCsv(['A'], [['  \n=HYPERLINK("http://example.com")']]);
    expect(rawSerialized).toContain('"\'  \n=HYPERLINK(""http://example.com"")"');
  });
});

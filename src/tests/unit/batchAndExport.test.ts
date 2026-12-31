import { describe, expect, it, vi } from 'vitest';
import { checkBatch } from '../../services/checkBatch';
import { checkIdentifier } from '../../services/checkIdentifier';
import { formatBatchAsCsv, formatBatchAsJson } from '../../services/formatResults';
import { UTF8_BOM, capExportRawInput, serializeCsv } from '../../utils/csvSerialize';

const FIXED_2026_IST_MS = Date.parse('2026-12-31T10:00:00+05:30');

describe('Category 6: Empty Inputs, Trailing Newlines & Delimiters (EMP-01..EMP-05)', () => {
  it('EMP-01..EMP-05: handles empty, whitespace-only, interior empties, Excel CRLF, and double newline', async () => {
    const e1 = await checkBatch('', { nowMs: FIXED_2026_IST_MS });
    expect(e1.summary).toMatchObject({
      totalParsedSlots: 0,
      processedCount: 0,
      emptyEntryCount: 0,
    });
    expect(e1.inputGuardError).toBeNull();

    const e2 = await checkBatch('   \n\t\r\n  ', { nowMs: FIXED_2026_IST_MS });
    expect(e2.summary).toMatchObject({
      totalParsedSlots: 3,
      processedCount: 0,
      emptyEntryCount: 3,
    });

    const e3 = await checkBatch('U62011DL2020PTC123456,,\n;AAA-1234\n', {
      nowMs: FIXED_2026_IST_MS,
    });
    expect(e3.summary).toMatchObject({
      totalParsedSlots: 5,
      processedCount: 2,
      emptyEntryCount: 3,
    });

    const e4 = await checkBatch('U62011DL2020PTC123456\r\nAAA-1234\r\n', {
      nowMs: FIXED_2026_IST_MS,
    });
    expect(e4.summary).toMatchObject({
      totalParsedSlots: 2,
      processedCount: 2,
      emptyEntryCount: 0,
    });

    const e5 = await checkBatch('U62011DL2020PTC123456\n\n', { nowMs: FIXED_2026_IST_MS });
    expect(e5.summary).toMatchObject({
      totalParsedSlots: 2,
      processedCount: 1,
      emptyEntryCount: 1,
    });
  });
});

describe('Category 8: Exact Limits, UTF-8 Byte Guard & Async Cancellation (LIM-01..LIM-06)', () => {
  it('LIM-01a & LIM-01b: enforces exact 256 vs 257 character per-token boundary', () => {
    const r256 = checkIdentifier('A'.repeat(256), { nowMs: FIXED_2026_IST_MS });
    expect(r256.errors.map((e) => e.code)).toEqual(['UNKNOWN_IDENTIFIER_FORMAT']);

    const r257 = checkIdentifier('A'.repeat(257), { nowMs: FIXED_2026_IST_MS });
    expect(r257.errors.map((e) => e.code)).toEqual(['INPUT_TOKEN_TOO_LONG']);
    expect(r257.normalizedInput).toBe('');
    expect(r257.displayInput).toContain('... [truncated]');
  });

  it('LIM-02 / LIM-03 / LIM-04: processes 500 sync, 2,000 chunked, and caps 2,050 cleanly at 2,000', async () => {
    const makeList = (n: number) =>
      Array.from({ length: n }, (_, i) => `AAA-${String((i % 9999) + 1).padStart(4, '0')}`).join(
        '\n',
      );

    const b500 = await checkBatch(makeList(500), { nowMs: FIXED_2026_IST_MS });
    expect(b500.summary.processedCount).toBe(500);
    expect(b500.wasInputTruncated).toBe(false);

    const progressCalls: Array<[number, number]> = [];
    const b2000 = await checkBatch(makeList(2000), {
      nowMs: FIXED_2026_IST_MS,
      onProgress: (p, t) => progressCalls.push([p, t]),
    });
    expect(b2000.summary.processedCount).toBe(2000);
    expect(b2000.wasInputTruncated).toBe(false);
    expect(progressCalls.length).toBe(8); // 2000 / 250 chunks
    expect(progressCalls[progressCalls.length - 1]).toEqual([2000, 2000]);

    const b2050 = await checkBatch(makeList(2050), { nowMs: FIXED_2026_IST_MS });
    expect(b2050.summary.processedCount).toBe(2000);
    expect(b2050.wasInputTruncated).toBe(true);
    expect(b2050.summary.truncatedOverLimitCount).toBe(50);
    expect(b2050.truncationNotice).toContain('50');
  });

  it('LIM-05a & LIM-05b: enforces exact 262,144 vs 262,145 UTF-8 byte boundary using multi-byte chars', async () => {
    // 'é' is 2 bytes in UTF-8, 1 UTF-16 code unit in JS string.length
    const exact262144 = 'é'.repeat(131_072);
    expect(exact262144.length).toBe(131_072);
    const passRes = await checkBatch(exact262144, { nowMs: FIXED_2026_IST_MS });
    expect(passRes.rawInputBytes).toBe(262_144);
    expect(passRes.inputGuardError).toBeNull();

    const over262145 = `${exact262144}A`;
    expect(over262145.length).toBe(131_073); // Still < 262144 in JS .length!
    const failRes = await checkBatch(over262145, { nowMs: FIXED_2026_IST_MS });
    expect(failRes.rawInputBytes).toBe(262_145);
    expect(failRes.inputGuardError).toMatchObject({
      code: 'RAW_INPUT_TOO_LARGE',
      maxBytes: 262_144,
      actualBytes: 262_145,
    });
    expect(failRes.entries).toEqual([]);
    expect(failRes.summary.processedCount).toBe(0);
    expect(failRes.wasInputTruncated).toBe(false);
  });

  it('LIM-06: aborts deterministically mid-chunk via AbortSignal', async () => {
    const controller = new AbortController();
    const list1500 = Array.from({ length: 1500 }, () => 'AAA-1234').join('\n');

    await expect(
      checkBatch(list1500, {
        nowMs: FIXED_2026_IST_MS,
        signal: controller.signal,
        onProgress: (processed) => {
          if (processed >= 250) {
            controller.abort();
          }
        },
      }),
    ).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('Category 9 & 10: Deduplication, Mixed Batches & Fault Isolation', () => {
  it('DUP-01..DUP-05: groups normalized duplicates cleanly and isolates distinct oversized/non-ASCII tokens', async () => {
    const d1 = await checkBatch('U62011DL2020PTC123456\nU62011DL2020PTC123456', {
      nowMs: FIXED_2026_IST_MS,
    });
    expect(d1.summary).toMatchObject({
      validCount: 2,
      duplicateGroupCount: 1,
      duplicateOccurrenceCount: 2,
      uniqueNormalizedCount: 1,
    });
    expect(d1.entries[0]?.duplicateMeta?.dedupeBasis).toBe('normalized');
    expect(d1.entries[0]?.infos.map((i) => i.code)).toContain('DUPLICATE_IDENTIFIER');

    const d2 = await checkBatch('aaa1234, AAA-1234; AAA\u20131234', { nowMs: FIXED_2026_IST_MS });
    expect(d2.summary.duplicateGroupCount).toBe(1);
    expect(d2.entries[0]?.duplicateMeta?.occurrenceIndices).toEqual([1, 2, 3]);

    const d3 = await checkBatch('u62011dl2020ptc123456\nU62011DL2020PTC123456', {
      nowMs: FIXED_2026_IST_MS,
    });
    expect(d3.summary.duplicateGroupCount).toBe(1);

    // Distinct oversized tokens must NOT collide
    const d4Distinct = await checkBatch(`${'A'.repeat(300)}\n${'B'.repeat(300)}`);
    expect(d4Distinct.summary.duplicateGroupCount).toBe(0);

    // Identical oversized tokens group via exact_raw
    const d4Same = await checkBatch(`${'A'.repeat(300)}\n${'A'.repeat(300)}`);
    expect(d4Same.summary.duplicateGroupCount).toBe(1);
    expect(d4Same.entries[0]?.duplicateMeta?.dedupeBasis).toBe('exact_raw');

    // Distinct non-ASCII tokens must NOT collide; identical ones group via exact_raw
    const d5Distinct = await checkBatch('\u0410AA-1234\nU62011DL2020PTC🚀12345');
    expect(d5Distinct.summary.duplicateGroupCount).toBe(0);

    const d5Same = await checkBatch('\u0410AA-1234\n\u0410AA-1234');
    expect(d5Same.summary.duplicateGroupCount).toBe(1);
    expect(d5Same.entries[0]?.duplicateMeta?.dedupeBasis).toBe('exact_raw');
  });

  it('MIX-01 & MIX-02: processes mixed batches independently and isolates unexpected row exceptions', async () => {
    const mix = await checkBatch(
      'U62011DL2020PTC123456, aaa1234; ABCDE1234F\n<img src=x onerror=alert(1)>\nU99999MH1980PLC111111',
      { nowMs: FIXED_2026_IST_MS },
    );
    expect(mix.summary.processedCount).toBe(5);
    expect(mix.entries.map((e) => e.status)).toEqual([
      'valid',
      'valid_with_warnings',
      'invalid',
      'invalid',
      'valid',
    ]);
    expect(mix.entries[2]?.identifierType).toBe('OUT_OF_SCOPE');
    expect(mix.entries[3]?.errors.map((e) => e.code)).toEqual(['UNKNOWN_IDENTIFIER_FORMAT']);

    const mockValidator = vi.fn((raw: string, opts) => {
      if (opts.rowIndex === 2) {
        throw new Error('Simulated row failure');
      }
      return checkIdentifier(raw, opts);
    });
    const isolated = await checkBatch(
      'U62011DL2020PTC123456\nAAA-1234\nU62011DL2020PTC123456',
      { nowMs: FIXED_2026_IST_MS },
      { validateItem: mockValidator },
    );
    expect(isolated.entries[0]?.status).toBe('valid');
    expect(isolated.entries[1]?.status).toBe('invalid');
    expect(isolated.entries[1]?.errors.map((e) => e.code)).toEqual(['INTERNAL_VALIDATION_ERROR']);
    expect(isolated.entries[2]?.status).toBe('valid');
  });
});

describe('Category 13: Pure CSV & JSON Export Safety (EXP-01..EXP-05)', () => {
  it('EXP-01, EXP-02 & EXP-04: neutralizes formula triggers (incl. whitespace/CR/LF), quotes RFC-4180, prepends UTF-8 BOM', () => {
    const triggers = [
      "=CMD|' /C calc'!A0",
      '+1+1',
      '-2+3',
      '@SUM(1,2)',
      '\tTEXT',
      '\rTEXT',
      '\nTEXT',
      '\t=1+1',
      '\n=CMD()',
      '\r+1',
      '  \n\t@SUM(A1)',
    ];
    const csv = serializeCsv(
      ['Payload'],
      triggers.map((t) => [t]),
    );
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv.startsWith(UTF8_BOM)).toBe(true);

    for (const trig of triggers) {
      const expectedEscaped = `"'${trig.replace(/"/g, '""')}"`;
      expect(csv).toContain(expectedEscaped);
    }

    const rfcCsv = serializeCsv(['Col'], [['hello, "world"\nline2']]);
    expect(rfcCsv).toContain('"hello, ""world""\nline2"');
  });

  it('EXP-03 & EXP-05: exports empty "" for absent LLPIN metadata and caps rawInput at 512 chars', async () => {
    const longRaw = `=${'X'.repeat(600)}`;
    const batch = await checkBatch(`AAA-1234\n${longRaw}`, { nowMs: FIXED_2026_IST_MS });

    const csv = formatBatchAsCsv(batch);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    const rows = csv.slice(1).trimEnd().split('\r\n');
    expect(rows).toHaveLength(3);

    // LLPIN row: CIN metadata columns must be "" (never "-" or "'-")
    const llpinRow = rows[1] ?? '';
    expect(llpinRow).toContain('"LLPIN"');
    expect(llpinRow).toContain(
      '"Syntactically Valid — Format Verified (Not MCA Registry-Verified)"',
    );
    expect(llpinRow).not.toContain('"\'-"');
    expect(llpinRow).toContain('""');

    // Oversized rawInput row capped at 512 + '... [truncated]' BEFORE formula neutralization
    const capped = capExportRawInput(longRaw);
    expect(capped.length).toBe(512 + '... [truncated]'.length);
    expect(rows[2]).toContain(`"'${capped}"`);

    // JSON export must not invent state/year/NIC fields for LLPIN
    const parsedJson = JSON.parse(formatBatchAsJson(batch)) as {
      entries: Array<{ identifierType: string; decoded: Record<string, unknown> }>;
    };
    const llpinJson = parsedJson.entries[0];
    expect(llpinJson?.identifierType).toBe('LLPIN');
    expect(llpinJson?.decoded).not.toHaveProperty('jurisdiction');
    expect(llpinJson?.decoded).not.toHaveProperty('incorporationYear');
    expect(llpinJson?.decoded).not.toHaveProperty('nicCode');
  });
});

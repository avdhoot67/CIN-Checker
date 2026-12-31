import type { BatchLimitConfig, InputGuardError } from '../types/validation';

export interface ParsedTokenSlot {
  rawInput: string;
  sourcePosition: number; // 1-based original delimiter slot
}

export interface ParsedBatchInput {
  rawInputBytes: number;
  inputGuardError: InputGuardError | null;
  totalParsedSlots: number;
  emptyEntryCount: number;
  tokens: ParsedTokenSlot[];
  wasInputTruncated: boolean;
  truncatedOverLimitCount: number;
  truncationNotice: string | null;
}

const utf8Encoder = new TextEncoder();

export function measureUtf8Bytes(input: string): number {
  return utf8Encoder.encode(input).length;
}

export interface BatchInputPreview {
  rawInputBytes: number;
  entryCount: number;
  isOverByteLimit: boolean;
  isOverEntryLimit: boolean;
}

/**
 * Allocation-light preview counter for live UI feedback.
 * Matches parseBatchInput's exact byte guard and delimiter semantics without
 * allocating ParsedTokenSlot arrays on every keystroke.
 */
export function countBatchPreview(rawInput: string, limits: BatchLimitConfig): BatchInputPreview {
  const rawInputBytes = measureUtf8Bytes(rawInput);
  if (rawInputBytes > limits.maxRawBytes) {
    return {
      rawInputBytes,
      entryCount: 0,
      isOverByteLimit: true,
      isOverEntryLimit: false,
    };
  }
  if (rawInput.length === 0) {
    return {
      rawInputBytes: 0,
      entryCount: 0,
      isOverByteLimit: false,
      isOverEntryLimit: false,
    };
  }

  let end = rawInput.length;
  // Strip single final line ending when non-newline content is present
  if (/[^\r\n]/.test(rawInput)) {
    if (end >= 2 && rawInput.charCodeAt(end - 2) === 13 && rawInput.charCodeAt(end - 1) === 10) {
      end -= 2;
    } else if (
      end >= 1 &&
      (rawInput.charCodeAt(end - 1) === 10 || rawInput.charCodeAt(end - 1) === 13)
    ) {
      end -= 1;
    }
  }

  let entryCount = 0;
  let slotHasNonWhitespace = false;

  for (let i = 0; i < end; i += 1) {
    const ch = rawInput.charCodeAt(i);
    if (ch === 13 || ch === 10 || ch === 44 || ch === 59) {
      if (slotHasNonWhitespace) {
        entryCount += 1;
        slotHasNonWhitespace = false;
      }
      if (ch === 13 && i + 1 < end && rawInput.charCodeAt(i + 1) === 10) {
        i += 1;
      }
    } else if (!slotHasNonWhitespace && rawInput.charAt(i).trim().length > 0) {
      slotHasNonWhitespace = true;
    }
  }
  if (slotHasNonWhitespace) {
    entryCount += 1;
  }

  return {
    rawInputBytes,
    entryCount,
    isOverByteLimit: false,
    isOverEntryLimit: entryCount > limits.maxEntries,
  };
}

/**
 * Step 0 + Delimiter parsing (docs/validation-policy.md §4.1 & §9.1).
 * - Measures UTF-8 bytes BEFORE splitting; rejects complete oversized batches without slicing.
 * - Excludes a single final line ending (\r\n, \n, \r) when non-newline content is present
 *   so Excel column pastes do not create a spurious empty slot.
 * - Preserves interior blank slots, whitespace-only lines, and multiple trailing newlines.
 * - Applies the post-split maxEntries cap cleanly on token boundaries.
 */
export function parseBatchInput(rawInput: string, limits: BatchLimitConfig): ParsedBatchInput {
  const rawInputBytes = measureUtf8Bytes(rawInput);

  // Step 0: Raw UTF-8 byte guard (complete-batch rejection, never mid-token slice)
  if (rawInputBytes > limits.maxRawBytes) {
    return {
      rawInputBytes,
      inputGuardError: {
        code: 'RAW_INPUT_TOO_LARGE',
        maxBytes: limits.maxRawBytes,
        actualBytes: rawInputBytes,
        message: `Raw input size (${rawInputBytes.toLocaleString('en-US')} UTF-8 bytes) exceeds the maximum limit of ${limits.maxRawBytes.toLocaleString('en-US')} bytes (256 KiB). Split the input into smaller batches and try again.`,
      },
      totalParsedSlots: 0,
      emptyEntryCount: 0,
      tokens: [],
      wasInputTruncated: false,
      truncatedOverLimitCount: 0,
      truncationNotice: null,
    };
  }

  if (rawInput.length === 0) {
    return {
      rawInputBytes: 0,
      inputGuardError: null,
      totalParsedSlots: 0,
      emptyEntryCount: 0,
      tokens: [],
      wasInputTruncated: false,
      truncatedOverLimitCount: 0,
      truncationNotice: null,
    };
  }

  // Strip a single final line ending when input contains at least one non-newline character
  const prepared = /[^\r\n]/.test(rawInput) ? rawInput.replace(/(?:\r\n|\n|\r)$/, '') : rawInput;

  const rawSlots = prepared.split(/\r\n|\n|\r|,|;/);
  const totalParsedSlots = rawSlots.length;
  let emptyEntryCount = 0;
  const nonEmpty: ParsedTokenSlot[] = [];

  for (let i = 0; i < rawSlots.length; i += 1) {
    const slot = rawSlots[i] ?? '';
    if (slot.trim().length === 0) {
      emptyEntryCount += 1;
    } else {
      nonEmpty.push({
        rawInput: slot,
        sourcePosition: i + 1,
      });
    }
  }

  if (nonEmpty.length > limits.maxEntries) {
    const truncatedOverLimitCount = nonEmpty.length - limits.maxEntries;
    return {
      rawInputBytes,
      inputGuardError: null,
      totalParsedSlots,
      emptyEntryCount,
      tokens: nonEmpty.slice(0, limits.maxEntries),
      wasInputTruncated: true,
      truncatedOverLimitCount,
      truncationNotice: `Batch limit reached: processed the first ${limits.maxEntries.toLocaleString('en-US')} entries. ${truncatedOverLimitCount.toLocaleString('en-US')} additional ${truncatedOverLimitCount === 1 ? 'entry was' : 'entries were'} not processed; split the remaining list into another batch.`,
    };
  }

  return {
    rawInputBytes,
    inputGuardError: null,
    totalParsedSlots,
    emptyEntryCount,
    tokens: nonEmpty,
    wasInputTruncated: false,
    truncatedOverLimitCount: 0,
    truncationNotice: null,
  };
}

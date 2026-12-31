import { DEFAULT_BATCH_LIMITS } from '../types/validation';
import type {
  BatchLimitConfig,
  BatchRunOptions,
  BatchSummary,
  BatchValidationResult,
  DuplicateMeta,
  ValidationIssue,
  ValidationResult,
} from '../types/validation';
import { formatEvaluatedAtIso, getCurrentIstYear } from '../utils/date';
import { truncateDisplayInput } from '../utils/normalize';
import { parseBatchInput } from '../utils/parseBatchInput';
import { checkIdentifier, type CheckIdentifierOptions } from './checkIdentifier';

export interface InternalBatchDependencies {
  validateItem?: (rawInput: string, options: CheckIdentifierOptions) => ValidationResult;
}

function createAbortError(): DOMException {
  return new DOMException('Batch validation aborted', 'AbortError');
}

function createEmptySummary(processingTimeMs: number): BatchSummary {
  return {
    totalParsedSlots: 0,
    emptyEntryCount: 0,
    processedCount: 0,
    truncatedOverLimitCount: 0,
    validCount: 0,
    validWithWarningsCount: 0,
    invalidCount: 0,
    cinCount: 0,
    llpinCount: 0,
    outOfScopeCount: 0,
    unknownCount: 0,
    uniqueNormalizedCount: 0,
    duplicateOccurrenceCount: 0,
    duplicateGroupCount: 0,
    processingTimeMs,
  };
}

function yieldToEventLoop(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

function buildFaultIsolatedResult(
  rawInput: string,
  rowIndex: number,
  sourcePosition: number,
  maxTokenLength: number,
): ValidationResult {
  const internalError: ValidationIssue = {
    code: 'INTERNAL_VALIDATION_ERROR',
    severity: 'error',
    field: 'input',
    message: 'An unexpected internal error occurred while validating this row.',
    guidance: 'Other rows in the batch were unaffected. Please verify this entry manually.',
  };
  return {
    rowIndex,
    sourcePosition,
    rawInput,
    displayInput: truncateDisplayInput(rawInput, maxTokenLength),
    normalizedInput: '',
    normalizationActions: [],
    candidateType: 'UNKNOWN',
    identifierType: 'UNKNOWN',
    status: 'invalid',
    registryVerificationStatus: 'not_verified_offline',
    structural: {
      lengthOk: false,
      alphabetOk: false,
      patternOk: false,
      expectedLength: null,
      actualLength: rawInput.length,
    },
    decoded: { kind: 'NONE' },
    errors: [internalError],
    warnings: [],
    infos: [],
    duplicateMeta: null,
  };
}

function getDedupeDescriptor(
  entry: ValidationResult,
  maxTokenLength: number,
): { mapKey: string; canonicalKey: string; basis: 'normalized' | 'exact_raw' } {
  const hasLengthOrNonAsciiError = entry.errors.some(
    (err) =>
      err.code === 'INPUT_TOKEN_TOO_LONG' ||
      err.code === 'INPUT_NON_ASCII_OR_CONTROL_CHAR' ||
      err.code === 'INTERNAL_VALIDATION_ERROR',
  );

  if (
    !hasLengthOrNonAsciiError &&
    entry.normalizedInput.length > 0 &&
    entry.normalizedInput.length <= maxTokenLength
  ) {
    return {
      mapKey: `norm:\0${entry.normalizedInput}`,
      canonicalKey: entry.normalizedInput,
      basis: 'normalized',
    };
  }

  return {
    mapKey: `raw:\0${entry.rawInput}`,
    canonicalKey: entry.rawInput,
    basis: 'exact_raw',
  };
}

function applyDeduplication(
  entries: ValidationResult[],
  maxTokenLength: number,
): {
  uniqueCount: number;
  duplicateGroupCount: number;
  duplicateOccurrenceCount: number;
} {
  const groups = new Map<
    string,
    {
      canonicalKey: string;
      basis: 'normalized' | 'exact_raw';
      entries: ValidationResult[];
    }
  >();

  for (const entry of entries) {
    const desc = getDedupeDescriptor(entry, maxTokenLength);
    const existing = groups.get(desc.mapKey);
    if (existing) {
      existing.entries.push(entry);
    } else {
      groups.set(desc.mapKey, {
        canonicalKey: desc.canonicalKey,
        basis: desc.basis,
        entries: [entry],
      });
    }
  }

  let duplicateGroupCount = 0;
  let duplicateOccurrenceCount = 0;

  for (const group of groups.values()) {
    if (group.entries.length < 2) {
      continue;
    }
    duplicateGroupCount += 1;
    duplicateOccurrenceCount += group.entries.length;
    const indices = group.entries.map((e) => e.rowIndex);
    const firstRowIndex = indices[0] ?? 1;

    for (const entry of group.entries) {
      const meta: DuplicateMeta = {
        isDuplicate: true,
        canonicalKey: group.canonicalKey,
        dedupeBasis: group.basis,
        firstRowIndex,
        occurrenceIndices: indices,
        occurrenceCount: group.entries.length,
      };
      entry.duplicateMeta = meta;
      entry.infos.push({
        code: 'DUPLICATE_IDENTIFIER',
        severity: 'info',
        field: 'batch',
        message: `Duplicate entry (${group.entries.length} occurrences at rows ${indices.join(', ')}).`,
      });
    }
  }

  return {
    uniqueCount: groups.size,
    duplicateGroupCount,
    duplicateOccurrenceCount,
  };
}

/**
 * Orchestrates batch parsing, limits, fault-isolated validation, cooperative AbortSignal
 * chunking (>500 entries), safe post-normalization / exact-raw deduplication, and summary metrics.
 */
export async function checkBatch(
  rawInput: string,
  options: BatchRunOptions = {},
  deps: InternalBatchDependencies = {},
): Promise<BatchValidationResult> {
  const startTime = performance.now();
  const limits: BatchLimitConfig = {
    ...DEFAULT_BATCH_LIMITS,
    ...options.limits,
  };
  const nowMs = options.nowMs ?? Date.now();
  const evaluatedIstYear = getCurrentIstYear(nowMs);
  const evaluatedAtIso = formatEvaluatedAtIso(nowMs);
  const signal = options.signal;
  const onProgress = options.onProgress;
  const validateItem = deps.validateItem ?? checkIdentifier;

  if (signal?.aborted) {
    throw createAbortError();
  }

  // Step 0 + Delimiter parsing + Token-boundary maxEntries cap
  const parsed = parseBatchInput(rawInput, limits);

  if (parsed.inputGuardError) {
    return {
      entries: [],
      summary: createEmptySummary(Math.max(0, Math.round(performance.now() - startTime))),
      limits,
      rawInputBytes: parsed.rawInputBytes,
      evaluatedIstYear,
      inputGuardError: parsed.inputGuardError,
      wasInputTruncated: false,
      truncationNotice: null,
      evaluatedAtIso,
    };
  }

  const total = parsed.tokens.length;
  const entries: ValidationResult[] = [];

  const runSlot = (index: number): void => {
    const slot = parsed.tokens[index];
    if (!slot) {
      return;
    }
    const rowIndex = index + 1;
    try {
      const result = validateItem(slot.rawInput, {
        rowIndex,
        sourcePosition: slot.sourcePosition,
        nowMs,
        currentIstYear: evaluatedIstYear,
        maxTokenLength: limits.maxTokenLength,
      });
      entries.push(result);
    } catch {
      entries.push(
        buildFaultIsolatedResult(
          slot.rawInput,
          rowIndex,
          slot.sourcePosition,
          limits.maxTokenLength,
        ),
      );
    }
  };

  if (total <= limits.chunkThreshold) {
    for (let i = 0; i < total; i += 1) {
      runSlot(i);
    }
    if (total > 0) {
      onProgress?.(total, total);
    }
  } else {
    const chunkSize = Math.max(1, limits.chunkSize);
    for (let offset = 0; offset < total; offset += chunkSize) {
      if (signal?.aborted) {
        throw createAbortError();
      }
      const end = Math.min(offset + chunkSize, total);
      for (let i = offset; i < end; i += 1) {
        runSlot(i);
      }
      onProgress?.(end, total);
      if (end < total) {
        await yieldToEventLoop();
        if (signal?.aborted) {
          throw createAbortError();
        }
      }
    }
  }

  const dedupeStats = applyDeduplication(entries, limits.maxTokenLength);

  let validCount = 0;
  let validWithWarningsCount = 0;
  let invalidCount = 0;
  let cinCount = 0;
  let llpinCount = 0;
  let outOfScopeCount = 0;
  let unknownCount = 0;

  for (const entry of entries) {
    if (entry.status === 'valid') validCount += 1;
    else if (entry.status === 'valid_with_warnings') validWithWarningsCount += 1;
    else invalidCount += 1;

    if (entry.identifierType === 'CIN') cinCount += 1;
    else if (entry.identifierType === 'LLPIN') llpinCount += 1;
    else if (entry.identifierType === 'OUT_OF_SCOPE') outOfScopeCount += 1;
    else unknownCount += 1;
  }

  const summary: BatchSummary = {
    totalParsedSlots: parsed.totalParsedSlots,
    emptyEntryCount: parsed.emptyEntryCount,
    processedCount: entries.length,
    truncatedOverLimitCount: parsed.truncatedOverLimitCount,
    validCount,
    validWithWarningsCount,
    invalidCount,
    cinCount,
    llpinCount,
    outOfScopeCount,
    unknownCount,
    uniqueNormalizedCount: dedupeStats.uniqueCount,
    duplicateOccurrenceCount: dedupeStats.duplicateOccurrenceCount,
    duplicateGroupCount: dedupeStats.duplicateGroupCount,
    processingTimeMs: Math.max(0, Math.round(performance.now() - startTime)),
  };

  return {
    entries,
    summary,
    limits,
    rawInputBytes: parsed.rawInputBytes,
    evaluatedIstYear,
    inputGuardError: null,
    wasInputTruncated: parsed.wasInputTruncated,
    truncationNotice: parsed.truncationNotice,
    evaluatedAtIso,
  };
}

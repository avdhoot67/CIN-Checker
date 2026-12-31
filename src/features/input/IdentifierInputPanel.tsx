import { useId, useMemo, type KeyboardEvent } from 'react';
import { HYPOTHETICAL_SAMPLE_NOTICE } from '../../data/sampleBatch';
import { DEFAULT_BATCH_LIMITS } from '../../types/validation';
import { countBatchPreview } from '../../utils/parseBatchInput';
import styles from './IdentifierInputPanel.module.css';

interface IdentifierInputPanelProps {
  rawInput: string;
  isRunning: boolean;
  isSampleActive: boolean;
  onRawInputChange: (value: string) => void;
  onValidate: () => void;
  onLoadSample: () => void;
  onDismissSampleNotice: () => void;
  onClear: () => void;
}

export function IdentifierInputPanel({
  rawInput,
  isRunning,
  isSampleActive,
  onRawInputChange,
  onValidate,
  onLoadSample,
  onDismissSampleNotice,
  onClear,
}: IdentifierInputPanelProps) {
  const textareaId = useId();
  const hintId = useId();

  const previewStats = useMemo(() => {
    const preview = countBatchPreview(rawInput, DEFAULT_BATCH_LIMITS);
    return {
      utf8Bytes: preview.rawInputBytes,
      entryCount: preview.entryCount,
      isOverByteLimit: preview.isOverByteLimit,
      isOverEntryLimit: preview.isOverEntryLimit,
      isNearByteLimit:
        !preview.isOverByteLimit &&
        preview.rawInputBytes >= Math.floor(DEFAULT_BATCH_LIMITS.maxRawBytes * 0.85),
    };
  }, [rawInput]);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      if (!isRunning && rawInput.length > 0) {
        event.preventDefault();
        onValidate();
      }
    }
  };

  const metaToneClass =
    previewStats.isOverByteLimit || previewStats.isOverEntryLimit
      ? styles.metaOver
      : previewStats.isNearByteLimit
        ? styles.metaWarn
        : '';

  return (
    <section className={styles.panel} aria-label="Identifier input">
      <div className={styles.headerRow}>
        <label htmlFor={textareaId} className={styles.label}>
          Enter CINs and/or LLPINs
        </label>
        <div className={`${styles.meta} ${metaToneClass}`}>
          {!previewStats.isOverByteLimit && rawInput.length > 0 ? (
            <>
              <span data-testid="live-entry-count">
                {previewStats.entryCount.toLocaleString('en-US')}{' '}
                {previewStats.entryCount === 1 ? 'entry' : 'entries'}
                {previewStats.isOverEntryLimit
                  ? ` (exceeds ${DEFAULT_BATCH_LIMITS.maxEntries.toLocaleString('en-US')} cap)`
                  : ''}
              </span>
              <span className={styles.metaSep} aria-hidden="true">
                ·
              </span>
            </>
          ) : null}
          <span>
            {previewStats.utf8Bytes.toLocaleString('en-US')} /{' '}
            {DEFAULT_BATCH_LIMITS.maxRawBytes.toLocaleString('en-US')} UTF-8 bytes (256 KiB max)
          </span>
        </div>
      </div>

      {isSampleActive ? (
        <div className={styles.sampleNotice} role="status">
          <span>{HYPOTHETICAL_SAMPLE_NOTICE}</span>
          <button type="button" className={styles.dismissBtn} onClick={onDismissSampleNotice}>
            Dismiss
          </button>
        </div>
      ) : null}

      <textarea
        id={textareaId}
        className={`${styles.textarea} ${previewStats.isOverByteLimit ? styles.textareaOver : ''}`}
        value={rawInput}
        onChange={(e) => onRawInputChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={
          'Paste one or many CINs / LLPINs (newline, comma, or semicolon separated)\nExample (synthetic): U62011DL2020PTC123456, AAA-1234'
        }
        aria-describedby={hintId}
        spellCheck={false}
        autoCapitalize="characters"
        autoComplete="off"
      />

      <p id={hintId} className={styles.hint}>
        Accepts newlines, commas, or semicolons. Up to 2,000 entries per batch (256 KiB UTF-8 max;
        256 characters per token). Raw identifiers only — CSV double quotes are not silently
        stripped.
      </p>

      <div className={styles.actions}>
        <div className={styles.primaryGroup}>
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={onValidate}
            disabled={isRunning || rawInput.length === 0}
          >
            {isRunning ? 'Validating...' : 'Validate Identifiers'}
          </button>

          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={onLoadSample}
            disabled={isRunning}
          >
            Load Hypothetical Sample
          </button>

          <button
            type="button"
            className={styles.ghostBtn}
            onClick={onClear}
            disabled={rawInput.length === 0 && !isRunning}
          >
            {isRunning ? 'Cancel & Clear' : 'Clear'}
          </button>
        </div>

        <span className={styles.shortcutHint}>
          Press <kbd className={styles.kbd}>Ctrl+Enter</kbd> to validate
        </span>
      </div>
    </section>
  );
}

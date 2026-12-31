import type { BatchSummary } from '../../types/validation';
import styles from './BatchSummaryBar.module.css';

export type StatusFilter =
  'all' | 'valid' | 'valid_with_warnings' | 'invalid' | 'out_of_scope' | 'duplicates';

interface BatchSummaryBarProps {
  summary: BatchSummary;
  evaluatedIstYear: number;
  activeFilter: StatusFilter;
  onSelectFilter: (filter: StatusFilter) => void;
}

export function BatchSummaryBar({
  summary,
  evaluatedIstYear,
  activeFilter,
  onSelectFilter,
}: BatchSummaryBarProps) {
  const toggleFilter = (filter: StatusFilter) => {
    if (filter !== 'all' && activeFilter === filter) {
      onSelectFilter('all');
    } else {
      onSelectFilter(filter);
    }
  };

  return (
    <section className={styles.section} aria-label="Batch validation summary">
      <div className={styles.grid}>
        <button
          type="button"
          className={styles.card}
          aria-pressed={activeFilter === 'all'}
          onClick={() => onSelectFilter('all')}
        >
          <span className={styles.cardTop}>
            <span className={`${styles.dot} ${styles.dotNeutral}`} aria-hidden="true" />
            <span className={styles.cardLabel}>Total Processed</span>
          </span>
          <span className={styles.cardValue}>{summary.processedCount}</span>
        </button>

        <button
          type="button"
          className={styles.card}
          aria-pressed={activeFilter === 'valid'}
          onClick={() => toggleFilter('valid')}
        >
          <span className={styles.cardTop}>
            <span className={`${styles.dot} ${styles.dotValid}`} aria-hidden="true" />
            <span className={styles.cardLabel}>Format Valid</span>
          </span>
          <span className={`${styles.cardValue} ${styles.validVal}`}>{summary.validCount}</span>
        </button>

        <button
          type="button"
          className={styles.card}
          aria-pressed={activeFilter === 'valid_with_warnings'}
          onClick={() => toggleFilter('valid_with_warnings')}
        >
          <span className={styles.cardTop}>
            <span className={`${styles.dot} ${styles.dotWarning}`} aria-hidden="true" />
            <span className={styles.cardLabel}>Warnings</span>
          </span>
          <span className={`${styles.cardValue} ${styles.warningVal}`}>
            {summary.validWithWarningsCount}
          </span>
        </button>

        <button
          type="button"
          className={styles.card}
          aria-pressed={activeFilter === 'invalid'}
          onClick={() => toggleFilter('invalid')}
        >
          <span className={styles.cardTop}>
            <span className={`${styles.dot} ${styles.dotInvalid}`} aria-hidden="true" />
            <span className={styles.cardLabel}>Invalid</span>
          </span>
          <span className={`${styles.cardValue} ${styles.invalidVal}`}>{summary.invalidCount}</span>
        </button>

        <button
          type="button"
          className={styles.card}
          aria-pressed={activeFilter === 'out_of_scope'}
          onClick={() => toggleFilter('out_of_scope')}
        >
          <span className={styles.cardTop}>
            <span className={`${styles.dot} ${styles.dotOos}`} aria-hidden="true" />
            <span className={styles.cardLabel}>Out of Scope</span>
          </span>
          <span className={`${styles.cardValue} ${styles.oosVal}`}>{summary.outOfScopeCount}</span>
        </button>

        <button
          type="button"
          className={styles.card}
          aria-pressed={activeFilter === 'duplicates'}
          onClick={() => toggleFilter('duplicates')}
        >
          <span className={styles.cardTop}>
            <span className={`${styles.dot} ${styles.dotInfo}`} aria-hidden="true" />
            <span className={styles.cardLabel}>Duplicates</span>
          </span>
          <span className={styles.cardValue}>{summary.duplicateOccurrenceCount}</span>
        </button>
      </div>

      <p className={styles.footnote}>
        <span>
          Unique keys: <strong>{summary.uniqueNormalizedCount}</strong>
          {summary.duplicateGroupCount > 0
            ? ` (${summary.duplicateGroupCount} duplicate ${summary.duplicateGroupCount === 1 ? 'group' : 'groups'})`
            : ''}
        </span>
        <span aria-hidden="true">·</span>
        <span>
          CIN: <strong>{summary.cinCount}</strong>, LLPIN: <strong>{summary.llpinCount}</strong>
        </span>
        {summary.emptyEntryCount > 0 ? (
          <>
            <span aria-hidden="true">·</span>
            <span>
              {summary.emptyEntryCount} empty {summary.emptyEntryCount === 1 ? 'slot' : 'slots'}{' '}
              skipped
            </span>
          </>
        ) : null}
        <span aria-hidden="true">·</span>
        <span>IST reference year: {evaluatedIstYear}</span>
        <span aria-hidden="true">·</span>
        <span>Completed in {summary.processingTimeMs} ms</span>
      </p>
    </section>
  );
}

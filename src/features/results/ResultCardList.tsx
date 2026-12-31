import { Badge } from '../../components/Badge';
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  InfoCircleIcon,
  XCircleIcon,
} from '../../components/Icons';
import type { ValidationResult } from '../../types/validation';
import { wasNormalized } from '../../utils/normalize';
import { getPrimarySummaryNote, getResultBadgeInfo, getTypeBadgeInfo } from './resultPresentation';
import styles from './ResultCardList.module.css';

interface ResultCardListProps {
  entries: readonly ValidationResult[];
  onInspect: (entry: ValidationResult, trigger: HTMLButtonElement) => void;
}

function renderStatusIcon(entry: ValidationResult) {
  if (entry.identifierType === 'OUT_OF_SCOPE') return <InfoCircleIcon />;
  if (entry.status === 'valid') return <CheckCircleIcon />;
  if (entry.status === 'valid_with_warnings') return <AlertTriangleIcon />;
  return <XCircleIcon />;
}

export function ResultCardList({ entries, onInspect }: ResultCardListProps) {
  return (
    <div className={styles.list} aria-label="Validation results list">
      {entries.map((entry) => {
        const statusInfo = getResultBadgeInfo(entry);
        const typeInfo = getTypeBadgeInfo(entry);
        const normalized = wasNormalized(entry);
        const primaryDisplay = entry.normalizedInput || entry.displayInput;

        return (
          <article key={`${entry.rowIndex}-${entry.sourcePosition}`} className={styles.card}>
            <div className={styles.topRow}>
              <span className={styles.rowMeta}>Row #{entry.rowIndex}</span>
              <Badge variant={typeInfo.variant}>{typeInfo.label}</Badge>
            </div>

            <div className={styles.idPrimary}>{primaryDisplay}</div>
            {normalized ? (
              <div className={styles.idRaw}>Original raw input: {entry.displayInput}</div>
            ) : null}

            <div className={styles.badges}>
              <Badge
                variant={statusInfo.variant}
                title={statusInfo.fullLabel}
                icon={renderStatusIcon(entry)}
              >
                {statusInfo.compactLabel}
              </Badge>
              {entry.duplicateMeta ? (
                <Badge variant="neutral">Duplicate ×{entry.duplicateMeta.occurrenceCount}</Badge>
              ) : null}
            </div>

            <p className={styles.note}>{getPrimarySummaryNote(entry)}</p>

            <button
              type="button"
              className={styles.inspectBtn}
              onClick={(e) => onInspect(entry, e.currentTarget)}
              aria-label={`Inspect row ${entry.rowIndex}: ${primaryDisplay}`}
            >
              Inspect Details
            </button>
          </article>
        );
      })}
    </div>
  );
}

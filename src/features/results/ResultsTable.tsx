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
import styles from './ResultsTable.module.css';

interface ResultsTableProps {
  entries: readonly ValidationResult[];
  onInspect: (entry: ValidationResult, trigger: HTMLButtonElement) => void;
}

function renderStatusIcon(entry: ValidationResult) {
  if (entry.identifierType === 'OUT_OF_SCOPE') return <InfoCircleIcon />;
  if (entry.status === 'valid') return <CheckCircleIcon />;
  if (entry.status === 'valid_with_warnings') return <AlertTriangleIcon />;
  return <XCircleIcon />;
}

export function ResultsTable({ entries, onInspect }: ResultsTableProps) {
  return (
    <section className={styles.wrapper} aria-label="Validation results table">
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col" className={styles.numCol}>
              #
            </th>
            <th scope="col">Identifier</th>
            <th scope="col">Type</th>
            <th scope="col">Status</th>
            <th scope="col">Decoded Summary / Primary Diagnostic</th>
            <th scope="col" className={styles.actionCol}>
              Details
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const statusInfo = getResultBadgeInfo(entry);
            const typeInfo = getTypeBadgeInfo(entry);
            const normalized = wasNormalized(entry);
            const primaryDisplay = entry.normalizedInput || entry.displayInput;

            return (
              <tr key={`${entry.rowIndex}-${entry.sourcePosition}`}>
                <td className={`${styles.rowNum} ${styles.numCol}`}>{entry.rowIndex}</td>
                <td className={styles.idCol}>
                  <div className={styles.idLine}>
                    <span className={styles.idPrimary}>{primaryDisplay}</span>
                    {entry.duplicateMeta ? (
                      <span className={styles.dupTag}>
                        Dup ×{entry.duplicateMeta.occurrenceCount}
                      </span>
                    ) : null}
                  </div>
                  {normalized ? (
                    <span className={styles.idRaw}>Raw: {entry.displayInput}</span>
                  ) : null}
                </td>
                <td>
                  <Badge variant={typeInfo.variant}>{typeInfo.label}</Badge>
                </td>
                <td>
                  <Badge
                    variant={statusInfo.variant}
                    title={statusInfo.fullLabel}
                    icon={renderStatusIcon(entry)}
                  >
                    {statusInfo.compactLabel}
                  </Badge>
                </td>
                <td className={styles.noteCell}>{getPrimarySummaryNote(entry)}</td>
                <td className={styles.actionCol}>
                  <button
                    type="button"
                    className={styles.inspectBtn}
                    onClick={(e) => onInspect(entry, e.currentTarget)}
                    aria-label={`Inspect row ${entry.rowIndex}: ${primaryDisplay}`}
                  >
                    Inspect
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

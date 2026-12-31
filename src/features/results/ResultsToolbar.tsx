import { CopyButton } from '../../components/CopyButton';
import { DownloadIcon, SearchIcon } from '../../components/Icons';
import {
  formatBatchAsCsv,
  formatBatchAsJson,
  formatEntriesAsPlainText,
} from '../../services/formatResults';
import type { BatchValidationResult, ValidationResult } from '../../types/validation';
import { downloadTextFile } from '../../utils/browserDownload';
import styles from './ResultsToolbar.module.css';

export type TypeFilter = 'ALL' | 'CIN' | 'LLPIN' | 'OUT_OF_SCOPE';

interface ResultsToolbarProps {
  batch: BatchValidationResult;
  filteredEntries: readonly ValidationResult[];
  typeFilter: TypeFilter;
  searchQuery: string;
  onTypeFilterChange: (filter: TypeFilter) => void;
  onSearchQueryChange: (query: string) => void;
  onStatusAnnouncement: (message: string) => void;
}

export function ResultsToolbar({
  batch,
  filteredEntries,
  typeFilter,
  searchQuery,
  onTypeFilterChange,
  onSearchQueryChange,
  onStatusAnnouncement,
}: ResultsToolbarProps) {
  const handleExportCsv = () => {
    const csv = formatBatchAsCsv(batch);
    downloadTextFile(csv, 'filesure-cin-llpin-results.csv', 'text/csv;charset=utf-8');
    onStatusAnnouncement(`Exported ${batch.entries.length} rows to CSV.`);
  };

  const handleExportJson = () => {
    const json = formatBatchAsJson(batch);
    downloadTextFile(json, 'filesure-cin-llpin-results.json', 'application/json;charset=utf-8');
    onStatusAnnouncement(`Exported ${batch.entries.length} rows to JSON.`);
  };

  const isFiltered = filteredEntries.length !== batch.entries.length;

  return (
    <div className={styles.toolbar} role="region" aria-label="Results controls">
      <div className={styles.leftGroup}>
        <div className={styles.pillGroup} role="group" aria-label="Filter by identifier type">
          {(
            [
              ['ALL', 'All Types'],
              ['CIN', 'CIN'],
              ['LLPIN', 'LLPIN'],
              ['OUT_OF_SCOPE', 'Out of Scope'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={styles.pill}
              aria-pressed={typeFilter === key}
              onClick={() => onTypeFilterChange(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className={styles.searchWrap}>
          <span className={styles.searchIcon} aria-hidden="true">
            <SearchIcon />
          </span>
          <label htmlFor="results-search" className="sr-only">
            Search identifiers, states, NIC codes, or issue codes
          </label>
          <input
            id="results-search"
            type="search"
            className={styles.searchInput}
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Search results..."
          />
        </div>

        {isFiltered ? (
          <span className={styles.matchCount}>
            {filteredEntries.length} of {batch.entries.length} shown
          </span>
        ) : null}
      </div>

      <div className={styles.rightGroup}>
        <CopyButton
          textToCopy={formatEntriesAsPlainText(filteredEntries)}
          label="Copy Summary"
          disabled={filteredEntries.length === 0}
          onStatusAnnouncement={onStatusAnnouncement}
        />

        <button
          type="button"
          className={styles.exportBtn}
          onClick={handleExportCsv}
          disabled={batch.entries.length === 0}
        >
          <DownloadIcon />
          <span>Export CSV</span>
        </button>

        <button
          type="button"
          className={styles.exportBtn}
          onClick={handleExportJson}
          disabled={batch.entries.length === 0}
        >
          <DownloadIcon />
          <span>Export JSON</span>
        </button>
      </div>
    </div>
  );
}

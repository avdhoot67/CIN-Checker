import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DisclaimerBanner } from './components/DisclaimerBanner';
import { EmptyState } from './components/EmptyState';
import { ShieldIcon } from './components/Icons';
import { NIC_2008_META } from './data/nicLookup';
import { HYPOTHETICAL_SAMPLE_BATCH } from './data/sampleBatch';
import { IdentifierInputPanel } from './features/input/IdentifierInputPanel';
import { DecodedDetailDrawer } from './features/results/DecodedDetailDrawer';
import { PaginationControls } from './features/results/PaginationControls';
import { ResultCardList } from './features/results/ResultCardList';
import { ResultsTable } from './features/results/ResultsTable';
import { ResultsToolbar, type TypeFilter } from './features/results/ResultsToolbar';
import { BatchSummaryBar, type StatusFilter } from './features/summary/BatchSummaryBar';
import { checkBatch } from './services/checkBatch';
import type { BatchValidationResult, ValidationResult } from './types/validation';
import styles from './App.module.css';

interface AppProps {
  /** Optional clock override for deterministic UI testing. */
  nowMs?: number;
}

function matchesSearch(entry: ValidationResult, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  if (entry.rawInput.toLowerCase().includes(q)) return true;
  if (entry.normalizedInput.toLowerCase().includes(q)) return true;
  if (entry.identifierType.toLowerCase().includes(q)) return true;
  if (
    entry.errors.some(
      (i) => i.code.toLowerCase().includes(q) || i.message.toLowerCase().includes(q),
    )
  ) {
    return true;
  }
  if (
    entry.warnings.some(
      (i) => i.code.toLowerCase().includes(q) || i.message.toLowerCase().includes(q),
    )
  ) {
    return true;
  }
  if (entry.decoded.kind === 'CIN') {
    const { jurisdiction, companyType, nicCode, incorporationYear } = entry.decoded;
    if (jurisdiction.rawCode.toLowerCase().includes(q)) return true;
    if (jurisdiction.decodedLabel?.toLowerCase().includes(q)) return true;
    if (companyType.rawCode.toLowerCase().includes(q)) return true;
    if (companyType.decodedLabel?.toLowerCase().includes(q)) return true;
    if (nicCode.rawCode.includes(q) || nicCode.decodedLabel?.toLowerCase().includes(q)) return true;
    if (incorporationYear.rawCode.includes(q)) return true;
  }
  return false;
}

export function App({ nowMs }: AppProps) {
  const [rawInput, setRawInput] = useState('');
  const [isSampleActive, setIsSampleActive] = useState(false);
  const [batchResult, setBatchResult] = useState<BatchValidationResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState<{ processed: number; total: number } | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [selectedEntry, setSelectedEntry] = useState<ValidationResult | null>(null);
  const [unexpectedError, setUnexpectedError] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const abortControllerRef = useRef<AbortController | null>(null);
  const runIdRef = useRef(0);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, []);

  const announce = useCallback((message: string) => {
    setLiveAnnouncement(message);
  }, []);

  const cancelInFlight = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    runIdRef.current += 1;
    setIsRunning(false);
    setProgress(null);
  }, []);

  const handleValidate = useCallback(async () => {
    cancelInFlight();
    const currentRunId = runIdRef.current;
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsRunning(true);
    setProgress(null);
    setUnexpectedError(null);
    setSelectedEntry(null);
    setStatusFilter('all');
    setTypeFilter('ALL');
    setSearchQuery('');
    setCurrentPage(1);

    try {
      const result = await checkBatch(rawInput, {
        nowMs,
        signal: controller.signal,
        onProgress: (processed, total) => {
          if (runIdRef.current === currentRunId) {
            setProgress({ processed, total });
          }
        },
      });

      if (runIdRef.current !== currentRunId) {
        return;
      }

      setBatchResult(result);
      setIsRunning(false);
      setProgress(null);
      abortControllerRef.current = null;

      if (result.inputGuardError) {
        announce(result.inputGuardError.message);
      } else {
        announce(
          `Validation complete: ${result.summary.processedCount} processed, ${result.summary.validCount} format valid, ${result.summary.validWithWarningsCount} with warnings, ${result.summary.invalidCount} invalid.`,
        );
      }
    } catch (error) {
      if (runIdRef.current !== currentRunId) {
        return;
      }
      setIsRunning(false);
      setProgress(null);
      abortControllerRef.current = null;
      if (error instanceof DOMException && error.name === 'AbortError') {
        announce('Batch validation cancelled.');
      } else {
        const fallbackMsg =
          'An unexpected error occurred while running batch validation. Please retry or split your input into smaller batches.';
        setUnexpectedError(fallbackMsg);
        announce(fallbackMsg);
      }
    }
  }, [announce, cancelInFlight, nowMs, rawInput]);

  const handleLoadSample = useCallback(() => {
    cancelInFlight();
    setRawInput(HYPOTHETICAL_SAMPLE_BATCH);
    setIsSampleActive(true);
    setBatchResult(null);
    setUnexpectedError(null);
    setSelectedEntry(null);
    announce('Loaded hypothetical sample batch.');
  }, [announce, cancelInFlight]);

  const handleClear = useCallback(() => {
    cancelInFlight();
    setRawInput('');
    setIsSampleActive(false);
    setBatchResult(null);
    setUnexpectedError(null);
    setSelectedEntry(null);
    setStatusFilter('all');
    setTypeFilter('ALL');
    setSearchQuery('');
    setCurrentPage(1);
    announce('Cleared input and results.');
  }, [announce, cancelInFlight]);

  const handleRawInputChange = useCallback((next: string) => {
    setRawInput(next);
    if (next !== HYPOTHETICAL_SAMPLE_BATCH) {
      setIsSampleActive(false);
    }
  }, []);

  const filteredEntries = useMemo(() => {
    if (!batchResult) return [];
    const trimmedSearch = searchQuery.trim();
    return batchResult.entries.filter((entry) => {
      if (statusFilter === 'valid' && entry.status !== 'valid') return false;
      if (statusFilter === 'valid_with_warnings' && entry.status !== 'valid_with_warnings') {
        return false;
      }
      if (statusFilter === 'invalid' && entry.status !== 'invalid') return false;
      if (statusFilter === 'out_of_scope' && entry.identifierType !== 'OUT_OF_SCOPE') return false;
      if (statusFilter === 'duplicates' && !entry.duplicateMeta) return false;

      if (typeFilter !== 'ALL' && entry.identifierType !== typeFilter) return false;
      return matchesSearch(entry, trimmedSearch);
    });
  }, [batchResult, searchQuery, statusFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const pagedEntries = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredEntries.slice(start, start + pageSize);
  }, [filteredEntries, pageSize, safePage]);

  const handleInspect = useCallback((entry: ValidationResult, trigger: HTMLButtonElement) => {
    lastTriggerRef.current = trigger;
    setSelectedEntry(entry);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setSelectedEntry(null);
    const trigger = lastTriggerRef.current;
    if (trigger && trigger.isConnected) {
      trigger.focus();
    }
  }, []);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-brand">
            <span className="app-brand-mark" aria-hidden="true">
              FS
            </span>
            <div>
              <h1 className="app-title">FileSure CIN &amp; LLPIN Checker</h1>
              <p className="app-subtitle">
                Validate and decode Indian CIN &amp; LLPIN formats locally in your browser
              </p>
            </div>
          </div>

          <nav className="app-nav" aria-label="Application posture">
            <span className="app-privacy-pill">
              <span className="app-privacy-dot" aria-hidden="true" />
              <ShieldIcon />
              <span>100% Client-Side · Zero Uploads</span>
            </span>
          </nav>
        </div>
      </header>

      <main id="main-content" className="app-main">
        <DisclaimerBanner />

        {unexpectedError ? (
          <div className={styles.alertError} role="alert">
            <strong>Validation Error:</strong> {unexpectedError}
          </div>
        ) : null}

        <IdentifierInputPanel
          rawInput={rawInput}
          isRunning={isRunning}
          isSampleActive={isSampleActive}
          onRawInputChange={handleRawInputChange}
          onValidate={() => {
            void handleValidate();
          }}
          onLoadSample={handleLoadSample}
          onDismissSampleNotice={() => setIsSampleActive(false)}
          onClear={handleClear}
        />

        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {liveAnnouncement}
        </div>

        {isRunning ? (
          <div className={styles.loadingBar} role="status" aria-live="polite">
            <div className={styles.loadingText}>
              <span>
                Validating batch
                {progress ? ` (${progress.processed} of ${progress.total} processed)` : '...'}
              </span>
              {progress && progress.total > 0 ? (
                <progress
                  className={styles.loadingProgress}
                  value={progress.processed}
                  max={progress.total}
                />
              ) : null}
            </div>
            <button type="button" className={styles.resetBtn} onClick={handleClear}>
              Cancel
            </button>
          </div>
        ) : null}

        {!isRunning && !batchResult ? <EmptyState onLoadSample={handleLoadSample} /> : null}

        {!isRunning && batchResult ? (
          <section className={styles.resultsStack} aria-label="Validation results">
            {batchResult.inputGuardError ? (
              <div className={styles.alertError} role="alert">
                <strong>Input Size Limit Exceeded ({batchResult.inputGuardError.code}):</strong>{' '}
                {batchResult.inputGuardError.message}
              </div>
            ) : null}

            {batchResult.wasInputTruncated && batchResult.truncationNotice ? (
              <div className={styles.alertWarning} role="status">
                <strong>Batch Entry Cap Reached:</strong> {batchResult.truncationNotice}
              </div>
            ) : null}

            {!batchResult.inputGuardError ? (
              <>
                <BatchSummaryBar
                  summary={batchResult.summary}
                  evaluatedIstYear={batchResult.evaluatedIstYear}
                  activeFilter={statusFilter}
                  onSelectFilter={(next) => {
                    setStatusFilter(next);
                    setCurrentPage(1);
                  }}
                />

                {batchResult.entries.length === 0 ? (
                  <div className={styles.emptyFilter}>
                    <p>
                      No identifiers were found to validate
                      {batchResult.summary.emptyEntryCount > 0
                        ? ` (${batchResult.summary.emptyEntryCount} empty slots skipped).`
                        : '.'}
                    </p>
                  </div>
                ) : (
                  <>
                    <ResultsToolbar
                      batch={batchResult}
                      filteredEntries={filteredEntries}
                      typeFilter={typeFilter}
                      searchQuery={searchQuery}
                      onTypeFilterChange={(next) => {
                        setTypeFilter(next);
                        setCurrentPage(1);
                      }}
                      onSearchQueryChange={(next) => {
                        setSearchQuery(next);
                        setCurrentPage(1);
                      }}
                      onStatusAnnouncement={announce}
                    />

                    {filteredEntries.length === 0 ? (
                      <div className={styles.emptyFilter}>
                        <p>No results match your active filter or search query.</p>
                        <button
                          type="button"
                          className={styles.resetBtn}
                          onClick={() => {
                            setStatusFilter('all');
                            setTypeFilter('ALL');
                            setSearchQuery('');
                            setCurrentPage(1);
                          }}
                        >
                          Reset Filters
                        </button>
                      </div>
                    ) : (
                      <>
                        <ResultsTable entries={pagedEntries} onInspect={handleInspect} />
                        <ResultCardList entries={pagedEntries} onInspect={handleInspect} />
                        <PaginationControls
                          currentPage={safePage}
                          pageSize={pageSize}
                          totalItems={filteredEntries.length}
                          onPageChange={setCurrentPage}
                          onPageSizeChange={(nextSize) => {
                            setPageSize(nextSize);
                            setCurrentPage(1);
                          }}
                        />
                      </>
                    )}
                  </>
                )}
              </>
            ) : null}
          </section>
        ) : null}
      </main>

      <footer className="app-footer">
        <div className="app-footer-inner">
          <span>
            FileSure CIN &amp; LLPIN Format Checker · Offline syntactic &amp; reference validation
            only (Not MCA21 verified)
          </span>
          <span>
            NIC Reference: {NIC_2008_META.sourceVersion} ({NIC_2008_META.extractedSubclassCount}{' '}
            extracted sub-classes)
          </span>
        </div>
      </footer>

      <DecodedDetailDrawer
        entry={selectedEntry}
        onClose={handleCloseDrawer}
        onStatusAnnouncement={announce}
      />
    </div>
  );
}

import styles from './EmptyState.module.css';

interface EmptyStateProps {
  onLoadSample: () => void;
}

export function EmptyState({ onLoadSample }: EmptyStateProps) {
  return (
    <section className={styles.panel} aria-label="Getting started">
      <div className={styles.intro}>
        <h2 className={styles.heading}>Ready to validate Indian CIN &amp; LLPIN formats</h2>
        <p className={styles.lead}>
          Paste one or more identifiers separated by newlines, commas, or semicolons above, then
          select <strong>Validate Identifiers</strong> (or press{' '}
          <kbd className={styles.kbd}>Ctrl+Enter</kbd>). Supports up to 2,000 entries (256 KiB UTF-8
          max) with transparent normalization and provenance-tagged CIN decoding.
        </p>
      </div>

      <div className={styles.referenceGrid}>
        <div className={styles.referenceCard}>
          <div className={styles.cardHeader}>
            <span className={styles.cardTitle}>CIN — 21-Character Structure</span>
            <span className={styles.cardTag}>No separators</span>
          </div>
          <div
            className={styles.anatomyRow}
            aria-label="Synthetic CIN example U62011DL2020PTC123456"
          >
            <span className={styles.seg}>
              <code className={styles.segVal}>U</code>
              <span className={styles.segLbl}>List</span>
            </span>
            <span className={styles.seg}>
              <code className={styles.segVal}>62011</code>
              <span className={styles.segLbl}>NIC</span>
            </span>
            <span className={styles.seg}>
              <code className={styles.segVal}>DL</code>
              <span className={styles.segLbl}>State</span>
            </span>
            <span className={styles.seg}>
              <code className={styles.segVal}>2020</code>
              <span className={styles.segLbl}>Year</span>
            </span>
            <span className={styles.seg}>
              <code className={styles.segVal}>PTC</code>
              <span className={styles.segLbl}>Type</span>
            </span>
            <span className={styles.seg}>
              <code className={styles.segVal}>123456</code>
              <span className={styles.segLbl}>ROC Serial</span>
            </span>
          </div>
          <p className={styles.cardDesc}>
            Decodes listing status, NIC-2008 reference class, State/ROC tier, incorporation year,
            company type, and 6-digit registration serial.
          </p>
        </div>

        <div className={styles.referenceCard}>
          <div className={styles.cardHeader}>
            <span className={styles.cardTitle}>LLPIN — 8-Character Structure</span>
            <span className={styles.cardTag}>Sequential only</span>
          </div>
          <div className={styles.anatomyRow} aria-label="Synthetic LLPIN example AAA-1234">
            <span className={styles.seg}>
              <code className={styles.segVal}>AAA</code>
              <span className={styles.segLbl}>Prefix</span>
            </span>
            <span className={styles.segSep} aria-hidden="true">
              -
            </span>
            <span className={styles.seg}>
              <code className={styles.segVal}>1234</code>
              <span className={styles.segLbl}>Serial</span>
            </span>
          </div>
          <p className={styles.cardDesc}>
            Opaque sequential identifier. Missing hyphens (e.g. <code>AAA1234</code>) normalize
            automatically with a visible warning; no state, year, or industry is encoded.
          </p>
        </div>
      </div>

      <div className={styles.footerRow}>
        <p className={styles.note}>
          Examples above are synthetic placeholders, not real registered companies or LLPs.
        </p>
        <button type="button" className={styles.sampleBtn} onClick={onLoadSample}>
          Load Hypothetical Sample
        </button>
      </div>
    </section>
  );
}

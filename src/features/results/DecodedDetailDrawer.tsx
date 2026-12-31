import { useEffect, useId, useRef } from 'react';
import { Badge, type BadgeVariant } from '../../components/Badge';
import { CopyButton } from '../../components/CopyButton';
import { CloseIcon } from '../../components/Icons';
import type { ReferenceVerificationStatus } from '../../types/reference';
import type { ValidationIssue, ValidationResult } from '../../types/validation';
import { wasNormalized } from '../../utils/normalize';
import { getFullStatusLabel } from '../../validators/classifySeverity';
import styles from './DecodedDetailDrawer.module.css';

interface DecodedDetailDrawerProps {
  entry: ValidationResult | null;
  onClose: () => void;
  onStatusAnnouncement: (message: string) => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getVerificationBadge(status: ReferenceVerificationStatus): {
  variant: BadgeVariant;
  label: string;
} {
  switch (status) {
    case 'official_direct':
      return { variant: 'valid', label: 'Official PDF' };
    case 'reference_catalog_match':
      return { variant: 'info', label: 'NIC-2008 Catalog Match' };
    case 'corroborated_real_entity':
      return { variant: 'valid', label: 'Corroborated' };
    case 'baseline_secondary':
      return { variant: 'neutral', label: 'Baseline Secondary' };
    case 'secondary_unverified':
      return { variant: 'warning', label: 'Secondary-Source Documented — Not Officially Verified' };
    case 'disputed':
      return { variant: 'warning', label: 'Disputed / Transitional' };
    case 'unknown':
      return { variant: 'warning', label: 'Unrecognized in Reference' };
    case 'not_applicable':
      return { variant: 'neutral', label: 'N/A' };
  }
}

function getHeaderStatusVariant(entry: ValidationResult): BadgeVariant {
  if (entry.identifierType === 'OUT_OF_SCOPE') return 'oos';
  if (entry.status === 'valid') return 'valid';
  if (entry.status === 'valid_with_warnings') return 'warning';
  return 'invalid';
}

function IssueSection({
  title,
  issues,
  itemClass,
}: {
  title: string;
  issues: readonly ValidationIssue[];
  itemClass: string | undefined;
}) {
  if (issues.length === 0) {
    return null;
  }
  return (
    <section>
      <h3 className={styles.sectionTitle}>
        {title} ({issues.length})
      </h3>
      <ul className={styles.issueList}>
        {issues.map((issue, idx) => (
          <li
            key={`${issue.code}-${idx}`}
            className={`${styles.issueItem ?? ''} ${itemClass ?? ''}`}
          >
            <span className={styles.issueCode}>
              {issue.code}
              {issue.positionRange
                ? ` [pos ${issue.positionRange[0]}–${issue.positionRange[1]}]`
                : ''}
            </span>
            <span className={styles.issueMsg}>{issue.message}</span>
            {issue.guidance ? <span className={styles.issueGuidance}>{issue.guidance}</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DecodedDetailDrawer({
  entry,
  onClose,
  onStatusAnnouncement,
}: DecodedDetailDrawerProps) {
  const titleId = useId();
  const statusId = useId();
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!entry) return;

    document.body.classList.add('drawer-open');
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;

        const active = document.activeElement;
        if (event.shiftKey) {
          if (active === first || !drawerRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !drawerRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.classList.remove('drawer-open');
    };
  }, [entry, onClose]);

  if (!entry) {
    return null;
  }

  const primaryTitle = entry.normalizedInput || entry.displayInput;
  const normalized = wasNormalized(entry);
  const fullStatus = getFullStatusLabel(entry.status);
  const statusVariant = getHeaderStatusVariant(entry);

  return (
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      role="presentation"
    >
      <div
        ref={drawerRef}
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={statusId}
      >
        <div className={styles.header}>
          <div className={styles.headerInfo}>
            <h2 id={titleId} className={styles.title}>
              {primaryTitle}
            </h2>
            <p id={statusId} className={styles.fullStatus}>
              <Badge variant={statusVariant} wrap>
                {fullStatus}
              </Badge>
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close detail dialog"
          >
            <CloseIcon />
          </button>
        </div>

        <div className={styles.body}>
          {entry.decoded.kind === 'CIN' ? (
            <section aria-label="CIN positional anatomy">
              <h3 className={styles.sectionTitle}>CIN Positional Anatomy (21 Characters)</h3>
              <div className={styles.anatomyStrip}>
                {(
                  [
                    ['1', entry.decoded.listingStatus.rawCode, 'List'],
                    ['2–6', entry.decoded.nicCode.rawCode, 'NIC'],
                    ['7–8', entry.decoded.jurisdiction.rawCode, 'State'],
                    ['9–12', entry.decoded.incorporationYear.rawCode, 'Year'],
                    ['13–15', entry.decoded.companyType.rawCode, 'Type'],
                    ['16–21', entry.decoded.registrationNumber.rawCode, 'Serial'],
                  ] as const
                ).map(([pos, code, caption]) => (
                  <div key={pos} className={styles.anatomyCell}>
                    <span className={styles.anatomyPos}>Pos {pos}</span>
                    <code className={styles.anatomyCode}>{code}</code>
                    <span className={styles.anatomyCap}>{caption}</span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {entry.decoded.kind === 'LLPIN' ? (
            <section aria-label="LLPIN sequential anatomy">
              <h3 className={styles.sectionTitle}>LLPIN Structure &amp; Opacity Notice</h3>
              <div className={styles.anatomyStrip}>
                <div className={styles.anatomyCell}>
                  <span className={styles.anatomyPos}>Pos 1–3</span>
                  <code className={styles.anatomyCode}>{entry.decoded.prefix.rawCode}</code>
                  <span className={styles.anatomyCap}>Prefix</span>
                </div>
                <div className={styles.anatomySep} aria-hidden="true">
                  -
                </div>
                <div className={styles.anatomyCell}>
                  <span className={styles.anatomyPos}>Pos 5–8</span>
                  <code className={styles.anatomyCode}>{entry.decoded.sequenceNumber.rawCode}</code>
                  <span className={styles.anatomyCap}>Serial</span>
                </div>
              </div>
              <div className={styles.opacityBox}>{entry.decoded.opacityNotice}</div>
            </section>
          ) : null}

          <IssueSection title="Errors" issues={entry.errors} itemClass={styles.issueError} />
          <IssueSection title="Warnings" issues={entry.warnings} itemClass={styles.issueWarning} />

          <section>
            <h3 className={styles.sectionTitle}>Input &amp; Classification</h3>
            <div className={styles.metaBox}>
              <div className={styles.kvRow}>
                <span className={styles.kvKey}>Original raw input</span>
                <span className={styles.kvVal}>{entry.displayInput}</span>
              </div>
              <div className={styles.kvRow}>
                <span className={styles.kvKey}>Normalized identifier</span>
                <span className={styles.kvVal}>{entry.normalizedInput || '(none)'}</span>
              </div>
              <div className={styles.kvRow}>
                <span className={styles.kvKey}>Was normalized</span>
                <span className={styles.kvVal}>{normalized ? 'Yes' : 'No'}</span>
              </div>
              <div className={styles.kvRow}>
                <span className={styles.kvKey}>Identifier / Candidate Type</span>
                <span className={styles.kvVal}>
                  {entry.identifierType} (candidate: {entry.candidateType})
                </span>
              </div>
              {entry.duplicateMeta ? (
                <div className={styles.kvRow}>
                  <span className={styles.kvKey}>Duplicate group</span>
                  <span className={styles.kvVal}>
                    Rows {entry.duplicateMeta.occurrenceIndices.join(', ')} (
                    {entry.duplicateMeta.dedupeBasis})
                  </span>
                </div>
              ) : null}
            </div>
          </section>

          {entry.decoded.kind === 'CIN' ? (
            <section>
              <h3 className={styles.sectionTitle}>CIN Position-by-Position Breakdown</h3>
              <div className={styles.fieldList}>
                {(
                  [
                    ['Pos 1 — Listing Status', entry.decoded.listingStatus, null],
                    [
                      'Pos 2–6 — 5-Digit NIC Code',
                      entry.decoded.nicCode,
                      entry.decoded.nicCode.matchQualifier,
                    ],
                    ['Pos 7–8 — State / ROC Jurisdiction', entry.decoded.jurisdiction, null],
                    ['Pos 9–12 — Year of Incorporation', entry.decoded.incorporationYear, null],
                    ['Pos 13–15 — Company Type', entry.decoded.companyType, null],
                    ['Pos 16–21 — ROC Registration Serial', entry.decoded.registrationNumber, null],
                  ] as const
                ).map(([label, field, qualifier]) => {
                  const prov = getVerificationBadge(field.verificationStatus);
                  return (
                    <div key={label} className={styles.fieldCard}>
                      <div className={styles.fieldHeader}>
                        <span className={styles.fieldName}>{label}</span>
                        <Badge variant={prov.variant}>{prov.label}</Badge>
                      </div>
                      <div className={styles.fieldCode}>{field.rawCode}</div>
                      {qualifier ? <p className={styles.qualifier}>{qualifier}</p> : null}
                      <p className={styles.fieldLabel}>
                        {field.decodedLabel ?? 'No reference description available'}
                      </p>
                      <p className={styles.provenance}>
                        Source: {field.sourceAttribution}
                        {field.isPotentiallyStale
                          ? ' · Potentially stale if entity filed updates on MCA21.'
                          : ''}
                      </p>
                      {field.note ? <p className={styles.provenance}>{field.note}</p> : null}
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}

          {entry.decoded.kind === 'LLPIN' ? (
            <section>
              <h3 className={styles.sectionTitle}>LLPIN Sequential Components</h3>
              <div className={styles.fieldList}>
                <div className={styles.fieldCard}>
                  <div className={styles.fieldHeader}>
                    <span className={styles.fieldName}>Pos 1–3 — Sequential Prefix</span>
                    <Badge variant="valid">Corroborated</Badge>
                  </div>
                  <div className={styles.fieldCode}>{entry.decoded.prefix.rawCode}</div>
                  <p className={styles.fieldLabel}>{entry.decoded.prefix.decodedLabel}</p>
                </div>
                <div className={styles.fieldCard}>
                  <div className={styles.fieldHeader}>
                    <span className={styles.fieldName}>Pos 5–8 — Sequential Number</span>
                    <Badge variant="valid">Corroborated</Badge>
                  </div>
                  <div className={styles.fieldCode}>{entry.decoded.sequenceNumber.rawCode}</div>
                  <p className={styles.fieldLabel}>{entry.decoded.sequenceNumber.decodedLabel}</p>
                </div>
              </div>
            </section>
          ) : null}

          {entry.decoded.kind === 'OUT_OF_SCOPE' ? (
            <section>
              <h3 className={styles.sectionTitle}>Out-of-Scope Identifier Detected</h3>
              <div className={styles.opacityBox}>
                <strong>{entry.decoded.detectedFormat}:</strong> {entry.decoded.explanation}
              </div>
            </section>
          ) : null}

          <IssueSection
            title="Informational Notices"
            issues={entry.infos}
            itemClass={styles.issueInfo}
          />
        </div>

        <div className={styles.footer}>
          <div className={styles.footerMeta}>
            <span className={styles.offlineHeadline}>Offline format check only</span>
            <span className={styles.offlineTag}>
              registryVerificationStatus: {entry.registryVerificationStatus}
            </span>
          </div>
          <CopyButton
            textToCopy={entry.normalizedInput || entry.displayInput}
            label="Copy Identifier"
            onStatusAnnouncement={onStatusAnnouncement}
          />
        </div>
      </div>
    </div>
  );
}

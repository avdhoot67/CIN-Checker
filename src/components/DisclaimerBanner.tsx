import { InfoCircleIcon } from './Icons';
import styles from './DisclaimerBanner.module.css';

export function DisclaimerBanner() {
  return (
    <section className={styles.banner} aria-label="Offline format validation notice">
      <span className={styles.iconWrap} aria-hidden="true">
        <InfoCircleIcon />
      </span>
      <p className={styles.text}>
        <strong className={styles.lead}>
          Format &amp; structure validation only — Not MCA21 registry-verified.
        </strong>{' '}
        Neither CIN nor LLPIN contains a check digit, and all checks run locally in your browser
        without contacting any server. Verify entity existence, active status, directors, and
        current attributes on the official MCA Master Data portal (mca.gov.in).
      </p>
    </section>
  );
}

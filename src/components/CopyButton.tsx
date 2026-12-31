import { useEffect, useRef, useState } from 'react';
import { CheckCircleIcon, CopyIcon } from './Icons';
import styles from './CopyButton.module.css';

interface CopyButtonProps {
  textToCopy: string;
  label: string;
  disabled?: boolean;
  onStatusAnnouncement?: (message: string) => void;
}

export function CopyButton({
  textToCopy,
  label,
  disabled = false,
  onStatusAnnouncement,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
    };
  }, []);

  const handleCopy = async () => {
    setErrorMessage(null);
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
      const fallback =
        'Clipboard API unavailable in this browser context. Select and copy text manually.';
      setErrorMessage(fallback);
      onStatusAnnouncement?.(fallback);
      return;
    }

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      onStatusAnnouncement?.(`${label}: copied to clipboard.`);
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        resetTimerRef.current = null;
      }, 2000);
    } catch {
      const msg = 'Clipboard access was denied. Please select and copy the text manually.';
      setErrorMessage(msg);
      onStatusAnnouncement?.(msg);
    }
  };

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={styles.button}
        onClick={() => {
          void handleCopy();
        }}
        disabled={disabled}
      >
        {copied ? <CheckCircleIcon /> : <CopyIcon />}
        <span>{copied ? 'Copied' : label}</span>
      </button>
      {errorMessage ? (
        <p className={styles.fallbackText} role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}

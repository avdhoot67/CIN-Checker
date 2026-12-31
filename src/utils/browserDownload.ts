/**
 * Thin browser-only download adapter (AUD-M01).
 * Imported ONLY by UI event handlers — never by pure domain/service modules.
 * Defers URL.revokeObjectURL so Firefox and Safari/WebKit can finish initiating
 * the asynchronous Blob download before revocation.
 */
const BLOB_REVOKE_DELAY_MS = 1000;

export function downloadTextFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';

  let initiated = false;
  try {
    document.body.appendChild(anchor);
    anchor.click();
    initiated = true;
  } finally {
    if (anchor.parentNode) {
      anchor.parentNode.removeChild(anchor);
    }
    if (initiated) {
      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, BLOB_REVOKE_DELAY_MS);
    } else {
      URL.revokeObjectURL(url);
    }
  }
}

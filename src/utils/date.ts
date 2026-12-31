/**
 * Indian Standard Time (IST) is fixed at UTC+05:30 with no Daylight Saving Time.
 */
const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

/**
 * Returns the calendar year in IST (UTC+05:30) for the given epoch timestamp.
 * Uses dependency injection via `nowMs` so all temporal tests are deterministic.
 */
export function getCurrentIstYear(nowMs: number = Date.now()): number {
  return new Date(nowMs + IST_OFFSET_MS).getUTCFullYear();
}

export function formatEvaluatedAtIso(nowMs: number = Date.now()): string {
  return new Date(nowMs).toISOString();
}

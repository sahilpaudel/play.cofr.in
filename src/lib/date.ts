export const EPOCH_UTC_DAY_MS = Date.UTC(2026, 0, 1);
export const TOTAL_CYCLE_DAYS = 1826; // 5 full years (2026–2030 incl. 2028 leap day)

export function formatLocalDateKey(d: Date): string {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

/**
 * Computes exact day offset from 2026-01-01 using UTC calendar dates
 * so Daylight Saving Time transitions (23h / 25h days) never skew dayIndex.
 */
export function getDayIndexForDate(d: Date): number {
  const utcDayMs = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const rawDayOffset = Math.floor((utcDayMs - EPOCH_UTC_DAY_MS) / 86400000);
  return ((rawDayOffset % TOTAL_CYCLE_DAYS) + TOTAL_CYCLE_DAYS) % TOTAL_CYCLE_DAYS;
}

export function getCountdownToMidnight(now: Date): string {
  const nextMidnightMs = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
  ).getTime();
  const diff = Math.max(0, nextMidnightMs - now.getTime());
  const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

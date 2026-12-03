export const EPOCH_UTC_DAY_MS = Date.UTC(2026, 11, 1); // Dec 1, 2026 = Game #1
export const TOTAL_CYCLE_DAYS = 1826;

export function formatLocalDateKey(d: Date): string {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

export function getRawDayOffset(d: Date): number {
  const utcDayMs = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.floor((utcDayMs - EPOCH_UTC_DAY_MS) / 86400000);
}

/**
 * Computes exact day index from Dec 1, 2026 using UTC calendar dates
 * so Daylight Saving Time transitions (23h / 25h days) never skew dayIndex.
 */
export function getDayIndexForDate(d: Date): number {
  const rawDayOffset = getRawDayOffset(d);
  return ((rawDayOffset % TOTAL_CYCLE_DAYS) + TOTAL_CYCLE_DAYS) % TOTAL_CYCLE_DAYS;
}

/**
 * Returns the 1-based sequential Game # starting Dec 1, 2026 (Game #1).
 */
export function getGameDayNumber(d: Date): number {
  const rawDayOffset = getRawDayOffset(d);
  return rawDayOffset >= 0 ? rawDayOffset + 1 : 1;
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

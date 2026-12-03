import type { ArcadeStore, DayRecord, GameId } from '../types/arcade';
import { TOTAL_CYCLE_DAYS, formatLocalDateKey } from './date';
import { GAMES } from './gamesMeta';

export const STORAGE_KEY = 'daily-arcade-play-cofr-v1';

export function loadStore(): ArcadeStore {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as Partial<ArcadeStore>;
    return {
      days: raw.days && typeof raw.days === 'object' ? raw.days : {},
      bestStreak: Number.isFinite(raw.bestStreak) ? (raw.bestStreak as number) : 0,
      lifetimeWins: Number.isFinite(raw.lifetimeWins) ? (raw.lifetimeWins as number) : 0,
    };
  } catch {
    return { days: {}, bestStreak: 0, lifetimeWins: 0 };
  }
}

export function ensureDayRecord(store: ArcadeStore, dateKey: string): DayRecord {
  if (!store.days[dateKey]) {
    store.days[dateKey] = { games: {}, countedWins: {} };
  }
  return store.days[dateKey];
}

export function computeCurrentStreak(store: ArcadeStore, referenceDate: Date = new Date()): number {
  let streak = 0;
  const cursorDate = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );

  for (let guard = 0; guard < TOTAL_CYCLE_DAYS; guard++) {
    const key = formatLocalDateKey(cursorDate);
    const rec = store.days[key];
    const solvedCount =
      rec && rec.games
        ? Object.values(rec.games).filter((g) => Boolean(g && g.solved)).length
        : 0;

    if (solvedCount > 0) {
      streak++;
      cursorDate.setDate(cursorDate.getDate() - 1);
    } else {
      if (guard === 0) {
        cursorDate.setDate(cursorDate.getDate() - 1);
        continue;
      }
      break;
    }
  }
  return streak;
}

export function recalculateAndPersistStore(
  store: ArcadeStore,
  referenceDate: Date = new Date(),
): ArcadeStore {
  const curStreak = computeCurrentStreak(store, referenceDate);
  const bestStreak = Math.max(store.bestStreak, curStreak);
  let lifetimeWins = 0;

  for (const day of Object.values(store.days)) {
    if (day && day.games) {
      lifetimeWins += Object.values(day.games).filter((g) => Boolean(g && g.solved)).length;
    }
  }

  const next: ArcadeStore = {
    ...store,
    bestStreak,
    lifetimeWins,
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors cleanly
  }
  return next;
}

export function getSolvedTodayCount(store: ArcadeStore, dateKey: string): number {
  const rec = store.days[dateKey];
  if (!rec || !rec.games) return 0;
  return Object.values(rec.games).filter((g) => Boolean(g && g.solved)).length;
}

export function isGameSolvedOnDate(store: ArcadeStore, dateKey: string, gameId: GameId): boolean {
  const rec = store.days[dateKey];
  return Boolean(rec?.games?.[gameId]?.solved);
}

export function buildScorecardText(
  store: ArcadeStore,
  dateKey: string,
  referenceDate: Date = new Date(),
): string {
  const rec = store.days[dateKey];
  const lines = [`DAILY ARCADE · play.cofr.in · ${dateKey}`, ''];
  GAMES.forEach((g, i) => {
    const entry = rec?.games?.[g.id];
    if (entry && entry.solved) {
      lines.push(`0${i + 1} ${g.name.padEnd(5, ' ')} 🟩 ${entry.summary || 'Solved'}`);
    } else {
      lines.push(`0${i + 1} ${g.name.padEnd(5, ' ')} ⬜ Unsolved`);
    }
  });
  lines.push(
    '',
    `Streak: ${computeCurrentStreak(store, referenceDate)}d · Best: ${store.bestStreak}d`,
  );
  return lines.join('\n');
}

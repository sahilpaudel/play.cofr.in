import type { ArcadeStore, DayRecord, GameId } from '../types/arcade';
import { TOTAL_CYCLE_DAYS, formatLocalDateKey, getGameDayNumber } from './date';
import { GAMES } from './gamesMeta';

export const STORAGE_KEY = 'daily-arcade-play-cofr-v1';

export interface GameSummaryStats {
  id: GameId;
  name: string;
  solvedCount: number;
  completionPct: number;
  avgLabel: string;
  todaySummary: string | null;
  solvedToday: boolean;
}

export interface ArcadeSummary {
  dayNumber: number;
  dateKey: string;
  solvedToday: number;
  currentStreak: number;
  bestStreak: number;
  perfectSweeps: number;
  totalTrackedDays: number;
  overallCompletedDays: number;
  overallCompletionPct: number;
  totalPuzzleWins: number;
  games: GameSummaryStats[];
}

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
    store.days[dateKey] = { games: {} };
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

function compactDayRecord(day: DayRecord | undefined, isToday: boolean): DayRecord {
  const games = day?.games;
  if (!games || typeof games !== 'object') {
    return { games: {} };
  }

  const nextGames: DayRecord['games'] = {};

  const c = games.chain;
  if (c) {
    if (c.solved) {
      const steps =
        typeof c.steps === 'number' && c.steps > 0
          ? c.steps
          : c.chain && c.chain.length > 1
            ? c.chain.length - 1
            : extractGameMetric('chain', day);
      nextGames.chain = isToday
        ? { solved: true, ...(c.chain ? { chain: c.chain } : {}), ...(steps ? { steps } : {}), ...(c.summary ? { summary: c.summary } : {}) }
        : { solved: true, ...(steps !== null ? { steps } : {}) };
    } else if (isToday && c.chain && c.chain.length > 0) {
      nextGames.chain = { solved: false, chain: c.chain };
    }
  }

  const f = games.fuse;
  if (f) {
    if (f.solved) {
      const attempts = typeof f.attempts === 'number' && f.attempts > 0 ? f.attempts : extractGameMetric('fuse', day);
      nextGames.fuse = isToday
        ? { solved: true, ...(attempts ? { attempts } : {}), ...(f.summary ? { summary: f.summary } : {}) }
        : { solved: true, ...(attempts !== null ? { attempts } : {}) };
    } else if (isToday && typeof f.attempts === 'number' && f.attempts > 0) {
      nextGames.fuse = { solved: false, attempts: f.attempts };
    }
  }

  const s = games.slice;
  if (s) {
    if (s.solved) {
      const moves = typeof s.moves === 'number' && s.moves > 0 ? s.moves : extractGameMetric('slice', day);
      nextGames.slice = isToday
        ? { solved: true, ...(moves ? { moves } : {}), ...(s.summary ? { summary: s.summary } : {}) }
        : { solved: true, ...(moves !== null ? { moves } : {}) };
    } else if (isToday && (s.moves || s.board)) {
      nextGames.slice = { solved: false, ...(s.moves ? { moves: s.moves } : {}), ...(s.board ? { board: s.board } : {}) };
    }
  }

  const e = games.echo;
  if (e) {
    if (e.solved) {
      const points = typeof e.points === 'number' && e.points >= 0 ? e.points : extractGameMetric('echo', day);
      nextGames.echo = isToday
        ? { solved: true, ...(e.revealed ? { revealed: e.revealed } : {}), ...(points !== null ? { points } : {}), ...(e.summary ? { summary: e.summary } : {}) }
        : { solved: true, ...(points !== null ? { points } : {}) };
    } else if (isToday && typeof e.revealed === 'number' && e.revealed > 1) {
      nextGames.echo = { solved: false, revealed: e.revealed };
    }
  }

  const p = games.pulse;
  if (p && p.solved) {
    const computedAvg =
      typeof p.avg === 'number' && Number.isFinite(p.avg)
        ? p.avg
        : Array.isArray(p.scores) && p.scores.length > 0
          ? Math.round((p.scores.reduce((sum, v) => sum + v, 0) / p.scores.length) * 10) / 10
          : extractGameMetric('pulse', day);
    nextGames.pulse = isToday
      ? { solved: true, ...(p.scores ? { scores: p.scores } : {}), ...(computedAvg !== null ? { avg: computedAvg } : {}), ...(p.summary ? { summary: p.summary } : {}) }
      : { solved: true, ...(computedAvg !== null ? { avg: computedAvg } : {}) };
  }

  return { games: nextGames };
}

export function recalculateAndPersistStore(
  store: ArcadeStore,
  referenceDate: Date = new Date(),
): ArcadeStore {
  const todayKey = formatLocalDateKey(referenceDate);
  const compactedDays: Record<string, DayRecord> = {};

  for (const [dayKey, day] of Object.entries(store.days)) {
    if (!day || typeof day !== 'object' || !day.games || typeof day.games !== 'object') continue;
    compactedDays[dayKey] = compactDayRecord(day, dayKey === todayKey);
  }

  const compactedStore: ArcadeStore = {
    days: compactedDays,
    bestStreak: store.bestStreak,
    lifetimeWins: store.lifetimeWins,
  };

  const curStreak = computeCurrentStreak(compactedStore, referenceDate);
  const bestStreak = Math.max(compactedStore.bestStreak, curStreak);
  let lifetimeWins = 0;

  for (const day of Object.values(compactedStore.days)) {
    if (day && day.games) {
      lifetimeWins += Object.values(day.games).filter((g) => Boolean(g && g.solved)).length;
    }
  }

  const next: ArcadeStore = {
    days: compactedStore.days,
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

function formatShareMetricLabel(raw?: string): string {
  if (!raw) return 'Solved';
  return raw
    .replace(/\bsteps\b/gi, 'Steps')
    .replace(/\bstep\b/gi, 'Step')
    .replace(/\btries\b/gi, 'Tries')
    .replace(/\btry\b/gi, 'Try')
    .replace(/\brotations\b/gi, 'Rotations')
    .replace(/\brotation\b/gi, 'Rotation')
    .replace(/\bpts\b/gi, 'Pts')
    .replace(/\bavg\b/gi, 'Avg');
}

function formatGameShareLine(gameId: GameId, rec: DayRecord | undefined, index: number, name: string): string {
  const entry = rec?.games?.[gameId];
  const prefix = `0${index + 1} ${name.padEnd(5, ' ')}`;
  if (!entry || !entry.solved) {
    return `${prefix} ⬜ Unsolved`;
  }

  const label = formatShareMetricLabel(entry.summary);

  if (gameId === 'echo') {
    const revealed = Math.min(5, Math.max(1, rec?.games?.echo?.revealed || 1));
    const blocks = Array.from({ length: 5 }, (_, idx) => {
      if (idx + 1 < revealed) return '🟨';
      if (idx + 1 === revealed) return '🟩';
      return '⬛';
    }).join('');
    return `${prefix} ${blocks} ${label}`;
  }

  if (gameId === 'pulse') {
    const scores = rec?.games?.pulse?.scores;
    if (Array.isArray(scores) && scores.length === 5) {
      const pips = scores
        .map((s) => (s >= 85 ? '🟩' : s >= 65 ? '🟨' : '🟥'))
        .join('');
      return `${prefix} ${pips} ${label}`;
    }
  }

  const badge =
    gameId === 'chain'
      ? '⛓️'
      : gameId === 'fuse'
        ? '⚡'
        : gameId === 'slice'
          ? '🔄'
          : '🟩';
  return `${prefix} ${badge} ${label}`;
}

export function buildScorecardText(
  store: ArcadeStore,
  dateKey: string,
  referenceDate: Date = new Date(),
): string {
  const rec = store.days[dateKey];
  const dayNumber = getGameDayNumber(referenceDate);
  const solvedToday = getSolvedTodayCount(store, dateKey);
  const solvedTag = solvedToday === GAMES.length ? `${solvedToday}/5 Sweep` : `${solvedToday}/5 Solved`;
  const lines = [`Daily Arcade · Game #${dayNumber} · ${solvedTag}`, dateKey, ''];
  GAMES.forEach((g, i) => {
    lines.push(formatGameShareLine(g.id, rec, i, g.name));
  });
  lines.push(
    '',
    `Streak: ${computeCurrentStreak(store, referenceDate)}d · Best: ${store.bestStreak}d`,
    'Play at https://play.cofr.in',
  );
  return lines.join('\n');
}

function formatAvgNumber(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function extractGameMetric(gameId: GameId, rec: DayRecord): number | null {
  const entry = rec.games?.[gameId];
  if (!entry || !entry.solved) return null;

  if (gameId === 'chain') {
    const c = rec.games.chain;
    if (typeof c?.steps === 'number' && c.steps > 0) return c.steps;
    if (c?.chain && c.chain.length > 1) return c.chain.length - 1;
    const m = c?.summary?.match(/^(\d+)\s+step/i);
    return m ? Number(m[1]) : null;
  }

  if (gameId === 'fuse') {
    const f = rec.games.fuse;
    if (typeof f?.attempts === 'number' && f.attempts > 0) return f.attempts;
    const m = f?.summary?.match(/^(\d+)\s+tr/i);
    return m ? Number(m[1]) : null;
  }

  if (gameId === 'slice') {
    const s = rec.games.slice;
    if (typeof s?.moves === 'number' && s.moves > 0) return s.moves;
    const m = s?.summary?.match(/^(\d+)/);
    return m ? Number(m[1]) : null;
  }

  if (gameId === 'echo') {
    const e = rec.games.echo;
    if (typeof e?.points === 'number' && e.points >= 0) return e.points;
    const m = e?.summary?.match(/^(\d+)\s+pts/i);
    return m ? Number(m[1]) : null;
  }

  if (gameId === 'pulse') {
    const p = rec.games.pulse;
    if (typeof p?.avg === 'number' && Number.isFinite(p.avg)) return p.avg;
    if (Array.isArray(p?.scores) && p.scores.length > 0) {
      return p.scores.reduce((sum, v) => sum + v, 0) / p.scores.length;
    }
    const m = p?.summary?.match(/^([\d.]+)%/);
    return m ? Number(m[1]) : null;
  }

  return null;
}

function formatAverageLabel(gameId: GameId, values: readonly number[]): string {
  if (values.length === 0) return '—';
  const avg = values.reduce((a, b) => a + b, 0) / values.length;

  switch (gameId) {
    case 'chain': {
      const n = formatAvgNumber(avg);
      return `${n} ${Number(n) === 1 ? 'Step' : 'Steps'} Avg`;
    }
    case 'fuse': {
      const n = formatAvgNumber(avg);
      return `${n} ${Number(n) === 1 ? 'Try' : 'Tries'} Avg`;
    }
    case 'slice': {
      const n = formatAvgNumber(avg);
      return `${n} ${Number(n) === 1 ? 'Rotation' : 'Rotations'} Avg`;
    }
    case 'echo':
      return `${Math.round(avg)} Pts Avg`;
    case 'pulse':
      return `${formatAvgNumber(avg)}% Avg`;
  }
}

/**
 * Computes lifetime & daily summary metrics:
 * - Overall day completion counts any day where >= 1 game was solved.
 * - Per-game and overall completion percentages are measured against tracked days.
 * - Per-game average performance is calculated across all solved entries for that game.
 */
export function computeArcadeSummary(
  store: ArcadeStore,
  dateKey: string,
  referenceDate: Date = new Date(),
): ArcadeSummary {
  const dayEntries = Object.values(store.days).filter(
    (d): d is DayRecord => Boolean(d && typeof d === 'object' && d.games),
  );
  const totalTrackedDays = dayEntries.length;

  let overallCompletedDays = 0;
  let perfectSweeps = 0;
  let totalPuzzleWins = 0;

  const solvedCounts: Record<GameId, number> = {
    chain: 0,
    fuse: 0,
    slice: 0,
    echo: 0,
    pulse: 0,
  };
  const metricValues: Record<GameId, number[]> = {
    chain: [],
    fuse: [],
    slice: [],
    echo: [],
    pulse: [],
  };

  for (const day of dayEntries) {
    let solvedInDay = 0;
    for (const g of GAMES) {
      const entry = day.games[g.id];
      if (entry && entry.solved) {
        solvedInDay++;
        solvedCounts[g.id]++;
        totalPuzzleWins++;
        const metric = extractGameMetric(g.id, day);
        if (metric !== null && Number.isFinite(metric)) {
          metricValues[g.id].push(metric);
        }
      }
    }
    if (solvedInDay >= 1) {
      overallCompletedDays++;
    }
    if (solvedInDay >= GAMES.length) {
      perfectSweeps++;
    }
  }

  const todayRec = store.days[dateKey];
  const games: GameSummaryStats[] = GAMES.map((g) => {
    const count = solvedCounts[g.id];
    const pct = totalTrackedDays > 0 ? Math.round((count / totalTrackedDays) * 100) : 0;
    const todayEntry = todayRec?.games?.[g.id];
    const solvedToday = Boolean(todayEntry && todayEntry.solved);
    return {
      id: g.id,
      name: g.name,
      solvedCount: count,
      completionPct: pct,
      avgLabel: formatAverageLabel(g.id, metricValues[g.id]),
      todaySummary: solvedToday ? formatShareMetricLabel(todayEntry?.summary) : null,
      solvedToday,
    };
  });

  const currentStreak = computeCurrentStreak(store, referenceDate);
  const overallCompletionPct =
    totalTrackedDays > 0 ? Math.round((overallCompletedDays / totalTrackedDays) * 100) : 0;

  return {
    dayNumber: getGameDayNumber(referenceDate),
    dateKey,
    solvedToday: getSolvedTodayCount(store, dateKey),
    currentStreak,
    bestStreak: Math.max(store.bestStreak, currentStreak),
    perfectSweeps,
    totalTrackedDays,
    overallCompletedDays,
    overallCompletionPct,
    totalPuzzleWins,
    games,
  };
}

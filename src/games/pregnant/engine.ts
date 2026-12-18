import {
  DEFAULT_GRID_IDS,
  PREGNANCY_SYMPTOMS,
  SYMPTOM_BY_ID,
} from '../../data/pregnancySymptoms';

export const PREGNANCY_STORAGE_KEY = 'cofr-pregnancy-bingo-v1';
export const BINGO_LINE_BONUS = 50;

export interface PregnancyBingoState {
  checkedIds: string[];
  gridIds: string[];
  updatedAt: number;
  roundsPlayed: number;
}

export interface PregnancyScoreResult {
  checkedCount: number;
  totalSymptoms: number;
  symptomPoints: number;
  bingoLines: number[][];
  bingoCellIndices: Set<number>;
  bingoBonus: number;
  totalPoints: number;
  meterPercent: number;
  tierTitle: string;
  tierSubtitle: string;
}

// All 12 winning 5-in-a-row lines on a 5x5 board (5 rows, 5 columns, 2 diagonals)
export const BINGO_LINES: number[][] = [
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24],
  [0, 5, 10, 15, 20],
  [1, 6, 11, 16, 21],
  [2, 7, 12, 17, 22],
  [3, 8, 13, 18, 23],
  [4, 9, 14, 19, 24],
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
];

function sanitizeGridIds(raw?: unknown): string[] {
  if (!Array.isArray(raw) || raw.length !== 25) return DEFAULT_GRID_IDS.slice();
  const seen = new Set<string>();
  const valid: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && SYMPTOM_BY_ID.has(item) && !seen.has(item)) {
      seen.add(item);
      valid.push(item);
    }
  }
  return valid.length === 25 ? valid : DEFAULT_GRID_IDS.slice();
}

function sanitizeCheckedIds(raw?: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const valid: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && SYMPTOM_BY_ID.has(item) && !seen.has(item)) {
      seen.add(item);
      valid.push(item);
    }
  }
  return valid;
}

export function createInitialPregnancyState(roundsPlayed = 0): PregnancyBingoState {
  return {
    checkedIds: [],
    gridIds: DEFAULT_GRID_IDS.slice(),
    updatedAt: 0,
    roundsPlayed,
  };
}

export function loadPregnancyState(): PregnancyBingoState {
  if (typeof window === 'undefined') return createInitialPregnancyState();
  try {
    const raw = localStorage.getItem(PREGNANCY_STORAGE_KEY);
    if (!raw) return createInitialPregnancyState();
    const parsed = JSON.parse(raw) as Partial<PregnancyBingoState>;
    return {
      checkedIds: sanitizeCheckedIds(parsed.checkedIds),
      gridIds: sanitizeGridIds(parsed.gridIds),
      updatedAt: typeof parsed.updatedAt === 'number' && parsed.updatedAt > 0 ? parsed.updatedAt : 0,
      roundsPlayed:
        typeof parsed.roundsPlayed === 'number' && parsed.roundsPlayed >= 0
          ? Math.floor(parsed.roundsPlayed)
          : 0,
    };
  } catch {
    return createInitialPregnancyState();
  }
}

export function savePregnancyState(state: PregnancyBingoState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PREGNANCY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function shuffleGridFromAllSymptoms(currentGridIds: string[]): string[] {
  const pool = PREGNANCY_SYMPTOMS.map((s) => s.id);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const next = pool.slice(0, 25);
  // Ensure shuffle changes layout when possible
  if (next.every((id, idx) => id === currentGridIds[idx]) && next.length >= 2) {
    [next[0], next[1]] = [next[1], next[0]];
  }
  return next;
}

export function computePregnancyScore(state: PregnancyBingoState): PregnancyScoreResult {
  const checkedSet = new Set(state.checkedIds);
  let symptomPoints = 0;
  for (const id of checkedSet) {
    symptomPoints += SYMPTOM_BY_ID.get(id)?.points ?? 0;
  }

  const bingoLines: number[][] = [];
  const bingoCellIndices = new Set<number>();
  for (const line of BINGO_LINES) {
    if (line.every((idx) => checkedSet.has(state.gridIds[idx]))) {
      bingoLines.push(line);
      for (const idx of line) bingoCellIndices.add(idx);
    }
  }

  const bingoBonus = bingoLines.length * BINGO_LINE_BONUS;
  const totalPoints = symptomPoints + bingoBonus;
  const checkedCount = checkedSet.size;
  const totalSymptoms = PREGNANCY_SYMPTOMS.length;
  const meterPercent = Math.min(100, Math.round((totalPoints / 420) * 100));

  let tierTitle = 'Fresh Card';
  let tierSubtitle = 'Tap every symptom you feel right now, or come back later to add more.';

  if (bingoLines.length >= 3 || totalPoints >= 500) {
    tierTitle = 'Full-Blown Bingo!';
    tierSubtitle = 'Multiple Bingos and high symptom points. Time for a test strip if you have not taken one yet.';
  } else if (bingoLines.length >= 1 || totalPoints >= 280) {
    tierTitle = 'Two Pink Lines Energy';
    tierSubtitle = 'Your card is lighting up with classic signs. Might be worth grabbing a test.';
  } else if (totalPoints >= 160) {
    tierTitle = 'Check the Calendar';
    tierSubtitle = 'Quite a cluster of early signals stacking up here.';
  } else if (totalPoints >= 75) {
    tierTitle = 'Suspicious Vibes';
    tierSubtitle = 'A few classic clues showed up. Keep tracking as the days go by.';
  } else if (checkedCount > 0) {
    tierTitle = 'Could Just Be Tuesday';
    tierSubtitle = 'A couple common overlap symptoms so far. Add more anytime if new ones appear.';
  }

  return {
    checkedCount,
    totalSymptoms,
    symptomPoints,
    bingoLines,
    bingoCellIndices,
    bingoBonus,
    totalPoints,
    meterPercent,
    tierTitle,
    tierSubtitle,
  };
}

export function buildPregnancyShareText(
  state: PregnancyBingoState,
  score: PregnancyScoreResult,
): string {
  const checkedSet = new Set(state.checkedIds);
  const gridRows: string[] = [];
  for (let r = 0; r < 5; r++) {
    let row = '';
    for (let c = 0; c < 5; c++) {
      const idx = r * 5 + c;
      const checked = checkedSet.has(state.gridIds[idx]);
      if (!checked) {
        row += '⬜';
      } else if (score.bingoCellIndices.has(idx)) {
        row += '🟩';
      } else {
        row += '🟨';
      }
    }
    gridRows.push(row);
  }

  return [
    `Are You Pregnant? Symptom Bingo · Coffer5`,
    `${score.totalPoints} pts · ${score.checkedCount}/${score.totalSymptoms} symptoms · ${score.bingoLines.length} ${score.bingoLines.length === 1 ? 'Bingo' : 'Bingos'}`,
    `Status: ${score.tierTitle}`,
    ...gridRows,
    'https://play.cofr.in/are-you-pregnant',
  ].join('\n');
}

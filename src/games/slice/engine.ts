import { COMMON_WORDS_4, isValid4Word } from '../../data/dict4';
import { createRng, hash32 } from '../../lib/rng';

export type QuadrantId = 0 | 1 | 2 | 3;

export interface SlicePuzzle {
  initial: string[];
  targetWords: [string, string, string, string];
  maxMoves: number;
}

const CURATED_SLICE_QUARTETS: ReadonlyArray<readonly [string, string, string, string]> = [
  ['STAR', 'MOON', 'WIND', 'FIRE'],
  ['BOOK', 'PAGE', 'READ', 'WORD'],
  ['GOLD', 'COIN', 'BANK', 'RICH'],
  ['TREE', 'LEAF', 'BARK', 'ROOT'],
  ['SHIP', 'SAIL', 'PORT', 'WAVE'],
  ['BIRD', 'NEST', 'WING', 'SONG'],
  ['FISH', 'POND', 'SWIM', 'FINS'],
  ['ROCK', 'CAVE', 'HILL', 'DUST'],
  ['WOLF', 'DEER', 'BEAR', 'HAWK'],
  ['LAMP', 'GLOW', 'BEAM', 'DARK'],
  ['PLAY', 'GAME', 'TEAM', 'GOAL'],
  ['SNOW', 'RAIN', 'HAIL', 'MIST'],
  ['KING', 'DUKE', 'LORD', 'EARL'],
  ['CAKE', 'TART', 'PIES', 'OVEN'],
  ['TIME', 'HOUR', 'DAYS', 'YEAR'],
  ['HAND', 'PALM', 'FIST', 'NAIL'],
];

export function rotateGridQuadrant(grid: readonly string[], quad: QuadrantId): string[] {
  const next = grid.slice();
  const r0 = quad === 2 || quad === 3 ? 2 : 0;
  const c0 = quad === 1 || quad === 3 ? 2 : 0;
  const tl = next[r0 * 4 + c0];
  const tr = next[r0 * 4 + c0 + 1];
  const bl = next[(r0 + 1) * 4 + c0];
  const br = next[(r0 + 1) * 4 + c0 + 1];
  next[r0 * 4 + c0] = bl;
  next[r0 * 4 + c0 + 1] = tl;
  next[(r0 + 1) * 4 + c0] = br;
  next[(r0 + 1) * 4 + c0 + 1] = tr;
  return next;
}

export function getSliceRowWord(board: readonly string[], row: number): string {
  return board.slice(row * 4, row * 4 + 4).join('');
}

export function isSliceRowValid(
  board: readonly string[],
  row: number,
  targetWords: readonly string[],
): boolean {
  const w = getSliceRowWord(board, row);
  return isValid4Word(w) || targetWords.includes(w);
}

export function isSliceSolved(board: readonly string[], targetWords: readonly string[]): boolean {
  return [0, 1, 2, 3].every((r) => isSliceRowValid(board, r, targetWords));
}

function pickFourDistinctWords(rng: () => number): [string, string, string, string] {
  const chosen: string[] = [];
  const used = new Set<string>();
  while (chosen.length < 4) {
    const w = COMMON_WORDS_4[Math.floor(rng() * COMMON_WORDS_4.length)];
    if (!used.has(w)) {
      used.add(w);
      chosen.push(w);
    }
  }
  return [chosen[0], chosen[1], chosen[2], chosen[3]];
}

/**
 * Generates a deterministic daily SLICE 4x4 puzzle for any dayIndex (0..1825+).
 * Always guarantees:
 * - Four valid 4-letter everyday words
 * - Not already solved at move 0
 * - Solvable in at most 3 clockwise quadrant rotations (2 or 3 moves)
 */
export function getDailySlicePuzzle(dayIndex: number): SlicePuzzle {
  const maxMoves = 3;

  for (let attempt = 0; attempt < 30; attempt++) {
    const rng = createRng(hash32(`slice-v3-${dayIndex}-${attempt}`));
    const targetWords: [string, string, string, string] =
      attempt === 0 && dayIndex < CURATED_SLICE_QUARTETS.length
        ? [...CURATED_SLICE_QUARTETS[dayIndex]]
        : pickFourDistinctWords(rng);

    const solvedGrid = targetWords.join('').split('');
    let board = solvedGrid.slice();

    const quads: QuadrantId[] = [0, 1, 2, 3];
    const q1 = quads.splice(Math.floor(rng() * quads.length), 1)[0];
    const q2 = quads.splice(Math.floor(rng() * quads.length), 1)[0];

    const solveTurns1 = 1 + Math.floor(rng() * 2); // 1 or 2 CW turns
    const solveTurns2 = 1; // 1 CW turn -> total 2 or 3 CW turns

    const scramble1 = (4 - solveTurns1) % 4;
    const scramble2 = (4 - solveTurns2) % 4;

    for (let t = 0; t < scramble1; t++) board = rotateGridQuadrant(board, q1);
    for (let t = 0; t < scramble2; t++) board = rotateGridQuadrant(board, q2);

    if (!isSliceSolved(board, targetWords)) {
      return {
        initial: board,
        targetWords,
        maxMoves,
      };
    }
  }

  // Fallback guaranteed un-solved board (solvable in 2 moves: q0 once, q3 once)
  const fallbackWords: [string, string, string, string] = ['STAR', 'MOON', 'WIND', 'FIRE'];
  let fallback = fallbackWords.join('').split('');
  for (let t = 0; t < 3; t++) fallback = rotateGridQuadrant(fallback, 0);
  for (let t = 0; t < 3; t++) fallback = rotateGridQuadrant(fallback, 3);
  return { initial: fallback, targetWords: fallbackWords, maxMoves };
}

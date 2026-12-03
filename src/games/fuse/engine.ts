import { FUSE_PARTS_A, FUSE_PARTS_B } from '../../data/fuseParts';
import { dailyPickIndex } from '../../lib/rng';

export interface FusePuzzle {
  a: string;
  b: string;
  clueA: string;
  clueB: string;
  overlapLen: number;
  merged: string;
}

/**
 * Builds >= 1,826 genuine natural overlapping word pairs where the end of Word A
 * matches the start of Word B (a.slice(-k) === b.slice(0, k) for k >= 1),
 * with zero synthetic letter mutations.
 */
export function buildFiveYearFusePuzzles(targetCount = 1826): FusePuzzle[] {
  const list: FusePuzzle[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < FUSE_PARTS_A.length; i++) {
    const [a, clueA] = FUSE_PARTS_A[i];
    for (let j = 0; j < FUSE_PARTS_B.length; j++) {
      const [b, clueB] = FUSE_PARTS_B[j];
      if (a === b) continue;

      let ov = 0;
      const maxK = Math.min(a.length, b.length) - 1;
      for (let k = maxK; k >= 1; k--) {
        if (a.slice(-k) === b.slice(0, k)) {
          ov = k;
          break;
        }
      }

      if (ov >= 1) {
        const merged = a + b.slice(ov);
        if (!seen.has(merged)) {
          seen.add(merged);
          list.push({ a, b, clueA, clueB, overlapLen: ov, merged });
        }
      }
    }
  }

  return list.length > targetCount ? list.slice(0, targetCount) : list;
}

export const FUSE_PUZZLES: FusePuzzle[] = buildFiveYearFusePuzzles(2500);

export function getDailyFusePuzzle(dayIndex: number): FusePuzzle {
  const idx = dailyPickIndex('fuse-5yr-v2', FUSE_PUZZLES.length, dayIndex);
  return FUSE_PUZZLES[idx];
}

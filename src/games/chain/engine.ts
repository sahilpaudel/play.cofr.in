import { COMMON_WORDS_4, DICT4 } from '../../data/dict4';
import { createRng, dailyPickIndex, hash32 } from '../../lib/rng';

export interface ChainPuzzle {
  start: string;
  target: string;
  poisons: string[];
  par: number;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const COMMON_SET = new Set(COMMON_WORDS_4);

// Precompute 1-letter neighbor adjacency list once in O(N) for instant <0.1ms BFS
const ADJ4: Map<string, string[]> = (() => {
  const buckets = new Map<string, string[]>();
  for (const w of DICT4) {
    for (let pos = 0; pos < 4; pos++) {
      const pattern = `${w.slice(0, pos)}_${w.slice(pos + 1)}`;
      let list = buckets.get(pattern);
      if (!list) {
        list = [];
        buckets.set(pattern, list);
      }
      list.push(w);
    }
  }
  const adj = new Map<string, string[]>();
  for (const w of DICT4) {
    const neighbors: string[] = [];
    for (let pos = 0; pos < 4; pos++) {
      const pattern = `${w.slice(0, pos)}_${w.slice(pos + 1)}`;
      const bucket = buckets.get(pattern);
      if (bucket) {
        for (const nb of bucket) {
          if (nb !== w) neighbors.push(nb);
        }
      }
    }
    adj.set(w, neighbors);
  }
  return adj;
})();

// Anchor words guaranteed to sit inside the well-connected main component (>= 4 direct neighbors)
const CHAIN_ANCHORS: string[] = COMMON_WORDS_4.filter(
  (w) => (ADJ4.get(w)?.length ?? 0) >= 4,
);

function hasPoison(word: string, poisonSet: Set<string>): boolean {
  for (let i = 0; i < word.length; i++) {
    if (poisonSet.has(word[i])) return true;
  }
  return false;
}

export function diffLetterCount(a: string, b: string): number {
  let d = 0;
  for (let i = 0; i < 4; i++) {
    if (a[i] !== b[i]) d++;
  }
  return d;
}

/**
 * BFS shortest path from `start` to `target` using DICT4 words without poisoned letters.
 * Returns the path array [start, ..., target], or null if unreachable.
 */
export function findChainPath(
  start: string,
  target: string,
  poisonSet: Set<string>,
): string[] | null {
  if (start === target) return [start];
  if (!DICT4.has(start) || !DICT4.has(target)) return null;
  if (hasPoison(start, poisonSet) || hasPoison(target, poisonSet)) return null;

  const parent = new Map<string, string | null>();
  parent.set(start, null);
  const queue: string[] = [start];
  let head = 0;

  while (head < queue.length) {
    const cur = queue[head++];
    const neighbors = ADJ4.get(cur) || [];
    for (let i = 0; i < neighbors.length; i++) {
      const next = neighbors[i];
      if (parent.has(next) || hasPoison(next, poisonSet)) continue;
      parent.set(next, cur);
      if (next === target) {
        const path: string[] = [];
        let step: string | null = target;
        while (step !== null) {
          path.push(step);
          step = parent.get(step) ?? null;
        }
        return path.reverse();
      }
      queue.push(next);
    }
  }
  return null;
}

function bfsReachableTargets(
  start: string,
  poisonSet: Set<string>,
  minDepth: number,
  maxDepth: number,
): Array<{ word: string; depth: number }> {
  const depthMap = new Map<string, number>();
  depthMap.set(start, 0);
  const queue: string[] = [start];
  const results: Array<{ word: string; depth: number }> = [];
  let head = 0;

  while (head < queue.length) {
    const cur = queue[head++];
    const d = depthMap.get(cur) ?? 0;
    if (d >= maxDepth) continue;

    const neighbors = ADJ4.get(cur) || [];
    for (let i = 0; i < neighbors.length; i++) {
      const next = neighbors[i];
      if (depthMap.has(next) || hasPoison(next, poisonSet)) continue;
      const nextDepth = d + 1;
      depthMap.set(next, nextDepth);
      if (nextDepth >= minDepth && nextDepth <= maxDepth && COMMON_SET.has(next)) {
        results.push({ word: next, depth: nextDepth });
      }
      queue.push(next);
    }
  }
  return results;
}

/**
 * Generates a deterministic, guaranteed-solvable, non-repeating daily CHAIN puzzle
 * across the full 1,826-day cycle (Dec 1, 2026 – Nov 30, 2031).
 */
export function getDailyChainPuzzle(dayIndex: number): ChainPuzzle {
  const n = CHAIN_ANCHORS.length;
  const baseStartIdx = dailyPickIndex('chain-start-v4', n, dayIndex);
  const pass = Math.floor(dayIndex / n);
  const start = CHAIN_ANCHORS[baseStartIdx];

  for (let attempt = 0; attempt < 40; attempt++) {
    const rng = createRng(hash32(`chain-v4-${start}-${attempt}`));
    const startLetters = new Set(start.split(''));
    const available = ALPHABET.filter((ch) => !startLetters.has(ch));

    // Pick 3 poisoned letters not present in `start`
    const poisons: string[] = [];
    const pool = available.slice();
    while (poisons.length < 3 && pool.length > 0) {
      const idx = Math.floor(rng() * pool.length);
      poisons.push(pool.splice(idx, 1)[0]);
    }
    poisons.sort();
    const poisonSet = new Set(poisons);

    const candidates = bfsReachableTargets(start, poisonSet, 3, 5);
    candidates.sort((a, b) => a.word.localeCompare(b.word));
    const ideal = candidates.filter((c) => c.depth === 3 || c.depth === 4);
    const list = ideal.length >= 4 ? ideal : candidates;

    if (list.length >= 4) {
      const basePick = hash32(`chain-pick-${start}-${attempt}`) % list.length;
      // Rotate through distinct targets on subsequent passes so (start, target) never repeats
      const step = pass === 0 ? 0 : 1 + ((pass - 1) % (list.length - 1));
      const picked = list[(basePick + step) % list.length];
      return {
        start,
        target: picked.word,
        poisons,
        par: picked.depth,
      };
    }
  }

  return {
    start: 'COLD',
    target: 'WARM',
    poisons: ['J', 'Q', 'Z'],
    par: 4,
  };
}

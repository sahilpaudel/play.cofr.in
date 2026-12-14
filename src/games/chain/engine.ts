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

// Precompute integer-indexed word graph and 26-bit letter masks once in O(N) for sub-millisecond BFS
const WORDS_4: string[] = Array.from(DICT4);
const WORD_TO_ID = new Map<string, number>();
const WORD_MASKS = new Uint32Array(WORDS_4.length);
const IS_COMMON_ID = new Uint8Array(WORDS_4.length);

for (let i = 0; i < WORDS_4.length; i++) {
  const w = WORDS_4[i];
  WORD_TO_ID.set(w, i);
  if (COMMON_SET.has(w)) IS_COMMON_ID[i] = 1;
  let mask = 0;
  for (let p = 0; p < 4; p++) {
    mask |= 1 << (w.charCodeAt(p) - 65);
  }
  WORD_MASKS[i] = mask;
}

const ADJ4_IDS: Int32Array[] = (() => {
  const buckets = new Map<string, number[]>();
  for (let i = 0; i < WORDS_4.length; i++) {
    const w = WORDS_4[i];
    for (let pos = 0; pos < 4; pos++) {
      const pattern = `${w.slice(0, pos)}_${w.slice(pos + 1)}`;
      let list = buckets.get(pattern);
      if (!list) {
        list = [];
        buckets.set(pattern, list);
      }
      list.push(i);
    }
  }
  const adj: Int32Array[] = new Array(WORDS_4.length);
  for (let i = 0; i < WORDS_4.length; i++) {
    const w = WORDS_4[i];
    const neighbors: number[] = [];
    for (let pos = 0; pos < 4; pos++) {
      const pattern = `${w.slice(0, pos)}_${w.slice(pos + 1)}`;
      const bucket = buckets.get(pattern);
      if (bucket) {
        for (let b = 0; b < bucket.length; b++) {
          const nb = bucket[b];
          if (nb !== i) neighbors.push(nb);
        }
      }
    }
    adj[i] = Int32Array.from(neighbors);
  }
  return adj;
})();

// Anchor words guaranteed to sit inside the well-connected main component (>= 4 direct neighbors)
const CHAIN_ANCHORS: string[] = COMMON_WORDS_4.filter((w) => {
  const id = WORD_TO_ID.get(w);
  return id !== undefined && ADJ4_IDS[id].length >= 4;
});

function toPoisonMask(poisonSet: Set<string>): number {
  let mask = 0;
  for (const ch of poisonSet) {
    const code = ch.charCodeAt(0) - 65;
    if (code >= 0 && code < 26) mask |= 1 << code;
  }
  return mask;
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
  const startId = WORD_TO_ID.get(start);
  const targetId = WORD_TO_ID.get(target);
  if (startId === undefined || targetId === undefined) return null;

  const poisonMask = toPoisonMask(poisonSet);
  if ((WORD_MASKS[startId] & poisonMask) !== 0 || (WORD_MASKS[targetId] & poisonMask) !== 0) {
    return null;
  }

  const parent = new Int32Array(WORDS_4.length).fill(-2);
  parent[startId] = -1;
  const queue = new Int32Array(WORDS_4.length);
  queue[0] = startId;
  let head = 0;
  let tail = 1;

  while (head < tail) {
    const cur = queue[head++];
    const neighbors = ADJ4_IDS[cur];
    for (let i = 0; i < neighbors.length; i++) {
      const next = neighbors[i];
      if (parent[next] !== -2 || (WORD_MASKS[next] & poisonMask) !== 0) continue;
      parent[next] = cur;
      if (next === targetId) {
        const path: string[] = [];
        let step = targetId;
        while (step !== -1) {
          path.push(WORDS_4[step]);
          step = parent[step];
        }
        return path.reverse();
      }
      queue[tail++] = next;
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
  const startId = WORD_TO_ID.get(start);
  if (startId === undefined) return [];

  const poisonMask = toPoisonMask(poisonSet);
  const depthMap = new Int16Array(WORDS_4.length).fill(-1);
  depthMap[startId] = 0;
  const queue = new Int32Array(WORDS_4.length);
  queue[0] = startId;
  let head = 0;
  let tail = 1;
  const results: Array<{ word: string; depth: number }> = [];

  while (head < tail) {
    const cur = queue[head++];
    const d = depthMap[cur];
    if (d >= maxDepth) continue;

    const neighbors = ADJ4_IDS[cur];
    for (let i = 0; i < neighbors.length; i++) {
      const next = neighbors[i];
      if (depthMap[next] !== -1 || (WORD_MASKS[next] & poisonMask) !== 0) continue;
      const nextDepth = d + 1;
      depthMap[next] = nextDepth;
      if (nextDepth >= minDepth && nextDepth <= maxDepth && IS_COMMON_ID[next]) {
        results.push({ word: WORDS_4[next], depth: nextDepth });
      }
      queue[tail++] = next;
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

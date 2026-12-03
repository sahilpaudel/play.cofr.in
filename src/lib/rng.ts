export function hash32(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Picks a deterministic daily index across a shuffled permutation cycle.
 * When dayIndex wraps past poolLength, a pass-specific offset avoids repeating the same order.
 */
export function dailyPickIndex(salt: string, poolLength: number, dayIndex: number): number {
  if (poolLength <= 0) return 0;
  const rng = createRng(hash32(`${salt}-epoch-2026`));
  const cycle: number[] = [];
  for (let i = 0; i < poolLength; i++) cycle.push(i);
  for (let i = cycle.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cycle[i], cycle[j]] = [cycle[j], cycle[i]];
  }
  const normalizedIdx = ((dayIndex % (poolLength * 1000)) + poolLength * 1000) % (poolLength * 1000);
  const pos = normalizedIdx % cycle.length;
  const pass = Math.floor(normalizedIdx / cycle.length);
  const offset = pass > 0 ? hash32(`${salt}-pass-${pass}`) % cycle.length : 0;
  return cycle[(pos + offset) % cycle.length];
}

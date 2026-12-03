import { describe, expect, it } from 'vitest';
import { DICT4, isValid4Word } from '../src/data/dict4';
import { findChainPath, getDailyChainPuzzle } from '../src/games/chain/engine';
import { ECHO_PUZZLES, getDailyEchoPuzzle, isEchoGuessCorrect } from '../src/games/echo/engine';
import { FUSE_PUZZLES, getDailyFusePuzzle } from '../src/games/fuse/engine';
import { computePulseAccuracy, getDailyPulseConfig, PULSE_TARGET_SCALE } from '../src/games/pulse/engine';
import { getDailySlicePuzzle, isSliceSolved, rotateGridQuadrant } from '../src/games/slice/engine';
import { TOTAL_CYCLE_DAYS, formatLocalDateKey, getDayIndexForDate } from '../src/lib/date';

describe('5-Year Autonomous Daily Arcade Verification (1,826 days)', () => {
  it('DICT4 contains only strict 4-letter uppercase words', () => {
    expect(DICT4.size).toBeGreaterThan(1500);
    for (const w of DICT4) {
      expect(w).toMatch(/^[A-Z]{4}$/);
    }
  });

  it('CHAIN: every single day 0..1825 is guaranteed solvable without poisoned letters', () => {
    const uniquePairs = new Set<string>();
    for (let day = 0; day < TOTAL_CYCLE_DAYS; day++) {
      const p = getDailyChainPuzzle(day);
      expect(isValid4Word(p.start)).toBe(true);
      expect(isValid4Word(p.target)).toBe(true);
      expect(p.start).not.toBe(p.target);
      expect(p.poisons).toHaveLength(3);

      const poisonSet = new Set(p.poisons);
      for (const ch of p.start) expect(poisonSet.has(ch)).toBe(false);
      for (const ch of p.target) expect(poisonSet.has(ch)).toBe(false);

      const path = findChainPath(p.start, p.target, poisonSet);
      expect(path).not.toBeNull();
      expect(path!.length - 1).toBe(p.par);
      expect(p.par).toBeGreaterThanOrEqual(3);
      expect(p.par).toBeLessThanOrEqual(5);

      uniquePairs.add(`${p.start}->${p.target}`);
    }
    expect(uniquePairs.size).toBeGreaterThan(1400);
  });

  it('FUSE: builds >= 1,826 unique genuine overlapping mashups with zero fake letters', () => {
    expect(FUSE_PUZZLES.length).toBeGreaterThanOrEqual(TOTAL_CYCLE_DAYS);
    const seenMerged = new Set<string>();
    for (let day = 0; day < TOTAL_CYCLE_DAYS; day++) {
      const p = getDailyFusePuzzle(day);
      expect(p.a).not.toBe(p.b);
      expect(p.overlapLen).toBeGreaterThanOrEqual(1);
      expect(p.a.slice(-p.overlapLen)).toBe(p.b.slice(0, p.overlapLen));
      expect(p.merged).toBe(p.a + p.b.slice(p.overlapLen));
      expect(p.clueA.length).toBeGreaterThan(3);
      expect(p.clueB.length).toBeGreaterThan(3);
      expect(seenMerged.has(p.merged)).toBe(false);
      seenMerged.add(p.merged);
    }
  });

  it('SLICE: every day 0..1825 is not pre-solved and solvable in <= 3 clockwise moves', () => {
    const uniqueBoards = new Set<string>();
    for (let day = 0; day < TOTAL_CYCLE_DAYS; day++) {
      const p = getDailySlicePuzzle(day);
      expect(p.initial).toHaveLength(16);
      expect(p.targetWords).toHaveLength(4);
      expect(p.maxMoves).toBe(3);

      for (const w of p.targetWords) {
        expect(isValid4Word(w)).toBe(true);
      }

      // Must NOT start pre-solved
      expect(isSliceSolved(p.initial, p.targetWords)).toBe(false);

      // BFS over <= 3 clockwise quadrant rotations must find a valid solution
      let solvedIn3 = false;
      const q: Array<{ board: string[]; moves: number }> = [{ board: p.initial, moves: 0 }];
      while (q.length > 0 && !solvedIn3) {
        const cur = q.shift()!;
        if (cur.moves >= 3) continue;
        for (const quad of [0, 1, 2, 3] as const) {
          const next = rotateGridQuadrant(cur.board, quad);
          if (isSliceSolved(next, p.targetWords)) {
            solvedIn3 = true;
            break;
          }
          if (cur.moves + 1 < 3) {
            q.push({ board: next, moves: cur.moves + 1 });
          }
        }
      }
      expect(solvedIn3).toBe(true);
      uniqueBoards.add(p.initial.join(''));
    }
    expect(uniqueBoards.size).toBeGreaterThan(1750);
  });

  it('ECHO: rich deduplicated bank with strict matching and valid 5-year rotation', () => {
    expect(ECHO_PUZZLES.length).toBeGreaterThanOrEqual(350);
    const seen = new Set<string>();
    for (const p of ECHO_PUZZLES) {
      expect(seen.has(p.answer)).toBe(false);
      seen.add(p.answer);
      expect(p.clues).toHaveLength(5);
      expect(isEchoGuessCorrect(p.answer, p)).toBe(true);
    }

    // Ensure partial unrelated words do NOT falsely match (regression check)
    const compass = ECHO_PUZZLES.find((e) => e.answer === 'COMPASS')!;
    expect(isEchoGuessCorrect('PASS', compass)).toBe(false);
    expect(isEchoGuessCorrect('THE COMPASS', compass)).toBe(true);

    // Ensure all 1,826 days resolve cleanly and never repeat back-to-back
    let prev = '';
    for (let day = 0; day < TOTAL_CYCLE_DAYS; day++) {
      const p = getDailyEchoPuzzle(day);
      expect(p.answer).not.toBe(prev);
      prev = p.answer;
    }
  });

  it('PULSE: deterministic 5-round daily config with 2 blind rounds across 5 years', () => {
    for (let day = 0; day < TOTAL_CYCLE_DAYS; day++) {
      const d = new Date(2026, 0, 1 + day);
      const key = formatLocalDateKey(d);
      const cfg = getDailyPulseConfig(key);
      expect(cfg).toHaveLength(5);
      expect(cfg.filter((r) => r.blind)).toHaveLength(2);
      expect(cfg[3].blind).toBe(true);
      expect(cfg[4].blind).toBe(true);
      for (const r of cfg) {
        expect(r.durationMs).toBeGreaterThanOrEqual(1350);
        expect(r.durationMs).toBeLessThanOrEqual(1900);
      }
    }
    expect(computePulseAccuracy(PULSE_TARGET_SCALE)).toBe(100);
  });

  it('Date indexing handles DST & leap years accurately for 1,826 days', () => {
    const start = new Date(2026, 0, 1);
    const end5Yr = new Date(2030, 11, 31);
    expect(getDayIndexForDate(start)).toBe(0);
    expect(getDayIndexForDate(end5Yr)).toBe(1825);
  });
});

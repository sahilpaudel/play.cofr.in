import { describe, expect, it } from 'vitest';
import { DICT4, isValid4Word } from '../src/data/dict4';
import { findChainPath, getDailyChainPuzzle } from '../src/games/chain/engine';
import {
  ECHO_PUZZLES,
  computeEchoPoints,
  getDailyEchoPuzzle,
  isEchoGuessCorrect,
} from '../src/games/echo/engine';
import { FUSE_PUZZLES, getDailyFusePuzzle } from '../src/games/fuse/engine';
import { computePulseAccuracy, getDailyPulseConfig, PULSE_TARGET_SCALE } from '../src/games/pulse/engine';
import { getDailySlicePuzzle, isSliceSolved, rotateGridQuadrant } from '../src/games/slice/engine';
import { DEFAULT_GRID_IDS, PREGNANCY_SYMPTOMS } from '../src/data/pregnancySymptoms';
import {
  BINGO_LINE_BONUS,
  buildPregnancyShareText,
  computePregnancyScore,
  createInitialPregnancyState,
  shuffleGridFromAllSymptoms,
} from '../src/games/pregnant/engine';
import {
  TOTAL_CYCLE_DAYS,
  formatLocalDateKey,
  getDayIndexForDate,
  getGameDayNumber,
} from '../src/lib/date';
import {
  buildScorecardText,
  computeArcadeSummary,
  recalculateAndPersistStore,
} from '../src/lib/storage';
import type { ArcadeStore } from '../src/types/arcade';

describe('Daily Arcade Puzzle Engine Verification', () => {
  it('DICT4 contains an extensive 5,000+ strict 4-letter uppercase word set', () => {
    expect(DICT4.size).toBeGreaterThanOrEqual(5000);
    for (const w of DICT4) {
      expect(w).toMatch(/^[A-Z]{4}$/);
    }
    for (const w of ['HULA', 'HOLA', 'MOLA', 'MOLE', 'MULE']) {
      expect(isValid4Word(w)).toBe(true);
    }
  });

  it('CHAIN: every cycle day is guaranteed solvable without poisoned letters', () => {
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
    expect(uniquePairs.size).toBe(TOTAL_CYCLE_DAYS);
  });

  it('FUSE: builds unique genuine overlapping mashups across the full cycle', () => {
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

  it('SLICE: every cycle day is not pre-solved and solvable via clockwise rotations', () => {
    const uniqueBoards = new Set<string>();
    for (let day = 0; day < TOTAL_CYCLE_DAYS; day++) {
      const p = getDailySlicePuzzle(day);
      expect(p.initial).toHaveLength(16);
      expect(p.targetWords).toHaveLength(4);
      expect(p.parMoves).toBeGreaterThanOrEqual(2);
      expect(p.parMoves).toBeLessThanOrEqual(3);

      for (const w of p.targetWords) {
        expect(isValid4Word(w)).toBe(true);
      }

      expect(isSliceSolved(p.initial, p.targetWords)).toBe(false);

      let solvable = false;
      const q: Array<{ board: string[]; moves: number }> = [{ board: p.initial, moves: 0 }];
      while (q.length > 0 && !solvable) {
        const cur = q.shift()!;
        if (cur.moves >= 3) continue;
        for (const quad of [0, 1, 2, 3] as const) {
          const next = rotateGridQuadrant(cur.board, quad);
          if (isSliceSolved(next, p.targetWords)) {
            solvable = true;
            break;
          }
          if (cur.moves + 1 < 3) {
            q.push({ board: next, moves: cur.moves + 1 });
          }
        }
      }
      expect(solvable).toBe(true);
      uniqueBoards.add(p.initial.join(''));
    }
    expect(uniqueBoards.size).toBe(TOTAL_CYCLE_DAYS);
  });

  it('ECHO: 1,826+ deduplicated bank with strict matching and zero repeats across 5 years', () => {
    expect(ECHO_PUZZLES.length).toBeGreaterThanOrEqual(TOTAL_CYCLE_DAYS);
    const seen = new Set<string>();
    for (const p of ECHO_PUZZLES) {
      expect(seen.has(p.answer)).toBe(false);
      seen.add(p.answer);
      expect(p.clues).toHaveLength(5);
      expect(isEchoGuessCorrect(p.answer, p), `Failed on answer: ${p.answer}`).toBe(true);
    }

    const compass = ECHO_PUZZLES.find((e) => e.answer === 'COMPASS')!;
    expect(isEchoGuessCorrect('PASS', compass)).toBe(false);
    expect(isEchoGuessCorrect('THE COMPASS', compass)).toBe(true);
    expect(compass.clues[0].cost).toBe(0);
    expect(computeEchoPoints(compass, 1)).toBe(500);
    expect(computeEchoPoints(compass, 2)).toBe(400);
    expect(computeEchoPoints(compass, 5)).toBe(100);

    const uniqueDaily = new Set<string>();
    for (let day = 0; day < TOTAL_CYCLE_DAYS; day++) {
      const p = getDailyEchoPuzzle(day);
      uniqueDaily.add(p.answer);
    }
    expect(uniqueDaily.size).toBe(TOTAL_CYCLE_DAYS);
  });

  it('PULSE: deterministic 5-round daily config with 2 blind rounds across the cycle', () => {
    for (let day = 0; day < TOTAL_CYCLE_DAYS; day++) {
      const d = new Date(2026, 11, 1 + day);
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

  it('Date indexing starts Game #1 on Dec 1, 2026 and handles DST & leap years accurately', () => {
    const dec1 = new Date(2026, 11, 1);
    const dec3 = new Date(2026, 11, 3);
    const end = new Date(2026, 11, TOTAL_CYCLE_DAYS);

    expect(getDayIndexForDate(dec1)).toBe(0);
    expect(getGameDayNumber(dec1)).toBe(1);

    expect(getDayIndexForDate(dec3)).toBe(2);
    expect(getGameDayNumber(dec3)).toBe(3);

    expect(getDayIndexForDate(end)).toBe(TOTAL_CYCLE_DAYS - 1);
    expect(getGameDayNumber(end)).toBe(TOTAL_CYCLE_DAYS);
  });

  it('Summary analytics compute streak, >=1-game overall completion %, and per-game averages', () => {
    const store: ArcadeStore = {
      bestStreak: 2,
      lifetimeWins: 7,
      days: {
        '2026-12-01': {
          games: {
            chain: { solved: true, chain: ['A', 'B', 'C', 'D', 'E'], summary: '4 steps' },
            fuse: { solved: true, attempts: 1, summary: '1 try' },
          },
        },
        '2026-12-02': {
          games: {
            // Visited but solved 0 games -> breaks streak? Wait: 2026-12-03 solved -> streak 1d, overall 2/3 days = 67%
          },
        },
        '2026-12-03': {
          games: {
            chain: { solved: true, chain: ['W', 'X', 'Y', 'Z'], summary: '3 steps' },
            fuse: { solved: true, attempts: 3, summary: '3 tries' },
            slice: { solved: true, moves: 4, summary: '4 rotations' },
            echo: { solved: true, points: 320, revealed: 2, summary: '320 pts' },
            pulse: { solved: true, scores: [90, 80, 100, 70, 60], summary: '80% avg' },
          },
        },
      },
    };

    const summary = computeArcadeSummary(store, '2026-12-03', new Date(2026, 11, 3));
    expect(summary.dayNumber).toBe(3);
    expect(summary.solvedToday).toBe(5);
    expect(summary.currentStreak).toBe(1);
    expect(summary.bestStreak).toBe(2);
    expect(summary.totalTrackedDays).toBe(3);
    expect(summary.overallCompletedDays).toBe(2);
    expect(summary.overallCompletionPct).toBe(67);
    expect(summary.totalPuzzleWins).toBe(7);

    const byId = Object.fromEntries(summary.games.map((g) => [g.id, g]));
    expect(byId.chain.solvedCount).toBe(2);
    expect(byId.chain.completionPct).toBe(67);
    expect(byId.chain.avgLabel).toBe('3.5 Steps Avg');

    expect(byId.fuse.solvedCount).toBe(2);
    expect(byId.fuse.completionPct).toBe(67);
    expect(byId.fuse.avgLabel).toBe('2 Tries Avg');

    expect(byId.slice.solvedCount).toBe(1);
    expect(byId.slice.completionPct).toBe(33);
    expect(byId.slice.avgLabel).toBe('4 Rotations Avg');

    expect(byId.echo.solvedCount).toBe(1);
    expect(byId.echo.avgLabel).toBe('320 Pts Avg');

    expect(byId.pulse.solvedCount).toBe(1);
    expect(byId.pulse.avgLabel).toBe('80% Avg');

    const scorecard = buildScorecardText(store, '2026-12-03', new Date(2026, 11, 3));
    expect(scorecard).toContain('Coffer5 · Game #3 · 5/5 Sweep');
    expect(scorecard).toContain('01 CHAIN ⛓️ 3 Steps');
    expect(scorecard).toContain('02 FUSE  ⚡ 3 Tries');
    expect(scorecard).toContain('03 SLICE 🔄 4 Rotations');
    expect(scorecard).toContain('320 Pts');
    expect(scorecard).toContain('80% Avg');
    expect(scorecard).toContain('Play at https://play.cofr.in');

    const storeWithLegacy = {
      ...store,
      days: {
        '2026-11-30': { '0': { played: true } },
        ...store.days,
      },
    } as unknown as ArcadeStore;

    const compacted = recalculateAndPersistStore(storeWithLegacy, new Date(2026, 11, 3));
    expect('2026-11-30' in compacted.days).toBe(false);
    expect(compacted.days['2026-12-01'].games.chain).toEqual({ solved: true, steps: 4 });
    expect(compacted.days['2026-12-01'].games.fuse).toEqual({ solved: true, attempts: 1 });
    expect('countedWins' in compacted.days['2026-12-02']).toBe(false);
    expect(compacted.days['2026-12-03'].games.chain?.chain).toEqual(['W', 'X', 'Y', 'Z']);
    expect(compacted.days['2026-12-03'].games.pulse?.scores).toEqual([90, 80, 100, 70, 60]);

    const summaryAfterCompaction = computeArcadeSummary(
      compacted,
      '2026-12-03',
      new Date(2026, 11, 3),
    );
    expect(summaryAfterCompaction).toEqual(summary);
  });

  it('PREGNANT BINGO: scores symptoms, awards 5-in-a-row Bingo bonus, shuffles, and clears', () => {
    expect(PREGNANCY_SYMPTOMS.length).toBeGreaterThanOrEqual(40);
    expect(new Set(PREGNANCY_SYMPTOMS.map((s) => s.id)).size).toBe(PREGNANCY_SYMPTOMS.length);
    expect(DEFAULT_GRID_IDS).toHaveLength(25);

    const initial = createInitialPregnancyState(0);
    const emptyScore = computePregnancyScore(initial);
    expect(emptyScore.totalPoints).toBe(0);
    expect(emptyScore.bingoLines).toHaveLength(0);

    // Check first entire row of 5 tiles -> 1 horizontal Bingo (+50 bonus)
    const firstRowIds = initial.gridIds.slice(0, 5);
    const rowState = { ...initial, checkedIds: firstRowIds, updatedAt: 1000 };
    const rowScore = computePregnancyScore(rowState);
    expect(rowScore.checkedCount).toBe(5);
    expect(rowScore.bingoLines).toHaveLength(1);
    expect(rowScore.bingoBonus).toBe(BINGO_LINE_BONUS);
    expect(rowScore.totalPoints).toBe(rowScore.symptomPoints + BINGO_LINE_BONUS);

    const share = buildPregnancyShareText(rowState, rowScore);
    expect(share).toContain('https://play.cofr.in/are-you-pregnant');
    expect(share).toContain('1 Bingo');

    const shuffled = shuffleGridFromAllSymptoms(initial.gridIds);
    expect(shuffled).toHaveLength(25);
    expect(new Set(shuffled).size).toBe(25);
  });
});

import type { GameMeta } from '../types/arcade';

export const GAMES: GameMeta[] = [
  {
    id: 'chain',
    name: 'CHAIN',
    headline: 'Daily Word Ladder',
    desc: 'Morph the start word to the target word, 1 letter per step, avoiding poisoned letters.',
    seoTitle: 'CHAIN - Daily Word Ladder | Coffer5 (play.cofr.in)',
    seoDesc:
      'Play today’s CHAIN word ladder puzzle on play.cofr.in. Change one letter at a time without touching today’s poisoned letters.',
  },
  {
    id: 'fuse',
    name: 'FUSE',
    headline: 'Daily Word Mashup',
    desc: 'Combine two clue words where the end of Word A overlaps with the start of Word B.',
    seoTitle: 'FUSE - Daily Word Mashup | Coffer5 (play.cofr.in)',
    seoDesc:
      'Play today’s FUSE overlap word game on play.cofr.in. Blend two clue words into a single overlapping mashup.',
  },
  {
    id: 'slice',
    name: 'SLICE',
    headline: 'Daily 4×4 Word Grid',
    desc: 'Rotate 2×2 quadrants clockwise to form four 4-letter rows and track your rotation count.',
    seoTitle: 'SLICE - Daily Grid Rotation Puzzle | Coffer5 (play.cofr.in)',
    seoDesc: 'Play today’s SLICE 4×4 word grid rotation puzzle on play.cofr.in.',
  },
  {
    id: 'echo',
    name: 'ECHO',
    headline: 'Daily Trivia Deduction',
    desc: 'Start with 500 points and unlock clues only when needed to name today’s mystery concept.',
    seoTitle: 'ECHO - Daily Mystery Clue Game | Coffer5 (play.cofr.in)',
    seoDesc: 'Play today’s ECHO clue deduction puzzle on play.cofr.in.',
  },
  {
    id: 'pulse',
    name: 'PULSE',
    headline: 'Daily Rhythm Challenge',
    desc: 'Lock the contracting ring onto the target circle across 5 rounds, including 2 blind rounds.',
    seoTitle: 'PULSE - Daily Rhythm Precision Game | Coffer5 (play.cofr.in)',
    seoDesc: 'Play today’s PULSE rhythm timing challenge on play.cofr.in.',
  },
];

export function getGameIndexFromSearch(search: string): number {
  try {
    const param = new URLSearchParams(search).get('game');
    if (param) {
      const idx = GAMES.findIndex((g) => g.id === param.toLowerCase());
      if (idx >= 0) return idx;
    }
  } catch {
    // Ignore malformed query strings
  }
  return 0;
}

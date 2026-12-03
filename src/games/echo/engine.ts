import { UNIQUE_CURATED_ECHO } from '../../data/echo/curated';
import { ELEMENT_ECHO_PUZZLES } from '../../data/echo/elements';
import { COUNTRY_ECHO_PUZZLES } from '../../data/echo/countries';
import { NATURE_WORLD_ECHO_PUZZLES } from '../../data/echo/natureAndWorld';
import type { EchoPuzzle } from '../../data/echo/types';
import { dailyPickIndex } from '../../lib/rng';

export type { EchoClue, EchoPuzzle } from '../../data/echo/types';

function buildEchoBank(): EchoPuzzle[] {
  const combined = [
    ...UNIQUE_CURATED_ECHO,
    ...ELEMENT_ECHO_PUZZLES,
    ...COUNTRY_ECHO_PUZZLES,
    ...NATURE_WORLD_ECHO_PUZZLES,
  ];
  const seen = new Set<string>();
  const deduped: EchoPuzzle[] = [];
  for (const item of combined) {
    const key = item.answer.trim().toUpperCase();
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(item);
    }
  }
  return deduped;
}

export const ECHO_PUZZLES: EchoPuzzle[] = buildEchoBank();

export function getDailyEchoPuzzle(dayIndex: number): EchoPuzzle {
  const idx = dailyPickIndex('echo-v2', ECHO_PUZZLES.length, dayIndex);
  return ECHO_PUZZLES[idx];
}

export function computeEchoPoints(puzzle: EchoPuzzle, revealedCount: number): number {
  let spent = 0;
  const clamped = Math.min(puzzle.clues.length, Math.max(1, revealedCount));
  for (let i = 0; i < clamped; i++) {
    spent += puzzle.clues[i].cost;
  }
  return Math.max(50, 500 - spent);
}

function normalizeEchoText(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(THE|A|AN)\s+/, '');
}

function editDistanceOneOrZero(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let diffs = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      diffs++;
      if (diffs > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
  }
  if (i < a.length || j < b.length) diffs++;
  return diffs <= 1;
}

export function isEchoGuessCorrect(guess: string, puzzle: EchoPuzzle): boolean {
  const norm = normalizeEchoText(guess);
  if (!norm) return false;

  return puzzle.aliases.some((alias) => {
    const a = normalizeEchoText(alias);
    if (!a) return false;
    if (norm === a) return true;
    if (norm === `${a}S` || `${norm}S` === a) return true;
    // Allow 1-character typo tolerance only on longer words (>= 6 chars)
    if (a.length >= 6 && norm.length >= 6) {
      return editDistanceOneOrZero(norm, a);
    }
    return false;
  });
}

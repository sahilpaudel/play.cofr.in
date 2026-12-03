import { ANIMALS_AND_NATURE_ECHO_PUZZLES } from '../../data/echo/animalsAndNature';
import { CITIES_AND_STATES_ECHO_PUZZLES } from '../../data/echo/citiesAndStates';
import { COSMOS_ARTS_AND_TERMS_ECHO_PUZZLES } from '../../data/echo/cosmosArtsAndTerms';
import { COUNTRY_ECHO_PUZZLES } from '../../data/echo/countries';
import { CULTURE_AND_PEOPLE_ECHO_PUZZLES } from '../../data/echo/cultureAndPeople';
import { UNIQUE_CURATED_ECHO } from '../../data/echo/curated';
import { ELEMENT_ECHO_PUZZLES } from '../../data/echo/elements';
import { EVERYDAY_AND_FOODS_ECHO_PUZZLES } from '../../data/echo/everydayAndFoods';
import { NATURE_WORLD_ECHO_PUZZLES } from '../../data/echo/natureAndWorld';
import { PACK6_GEO_ECHO_PUZZLES } from '../../data/echo/pack6GeographyAndPlaces';
import { PACK7_ECHO_PUZZLES } from '../../data/echo/pack7ScienceNatureAndCulture';
import { PACK8_BONUS_ECHO_PUZZLES } from '../../data/echo/pack8BonusConcepts';
import { SCIENCE_AND_SPACE_ECHO_PUZZLES } from '../../data/echo/scienceAndSpace';
import type { EchoPuzzle } from '../../data/echo/types';
import { WORLD_CITIES_PACK2_ECHO_PUZZLES } from '../../data/echo/worldCitiesPack2';
import { WORLD_PLACES_PACK3_ECHO_PUZZLES } from '../../data/echo/worldPlacesPack3';
import { WORLD_WONDERS_AND_DAILY_ECHO_PUZZLES } from '../../data/echo/worldWondersAndDaily';
import { dailyPickIndex } from '../../lib/rng';

export type { EchoClue, EchoPuzzle } from '../../data/echo/types';

const CLUE_COST_SCHEDULE = [0, 100, 100, 100, 100] as const;

function buildEchoBank(): EchoPuzzle[] {
  const combined = [
    ...UNIQUE_CURATED_ECHO,
    ...ELEMENT_ECHO_PUZZLES,
    ...COUNTRY_ECHO_PUZZLES,
    ...NATURE_WORLD_ECHO_PUZZLES,
    ...CITIES_AND_STATES_ECHO_PUZZLES,
    ...WORLD_CITIES_PACK2_ECHO_PUZZLES,
    ...WORLD_PLACES_PACK3_ECHO_PUZZLES,
    ...WORLD_WONDERS_AND_DAILY_ECHO_PUZZLES,
    ...SCIENCE_AND_SPACE_ECHO_PUZZLES,
    ...ANIMALS_AND_NATURE_ECHO_PUZZLES,
    ...CULTURE_AND_PEOPLE_ECHO_PUZZLES,
    ...EVERYDAY_AND_FOODS_ECHO_PUZZLES,
    ...COSMOS_ARTS_AND_TERMS_ECHO_PUZZLES,
    ...PACK6_GEO_ECHO_PUZZLES,
    ...PACK7_ECHO_PUZZLES,
    ...PACK8_BONUS_ECHO_PUZZLES,
  ];
  const seen = new Set<string>();
  const deduped: EchoPuzzle[] = [];
  for (const item of combined) {
    const key = item.answer.trim().toUpperCase();
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push({
        ...item,
        clues: [
          { text: item.clues[0].text, cost: CLUE_COST_SCHEDULE[0] },
          { text: item.clues[1].text, cost: CLUE_COST_SCHEDULE[1] },
          { text: item.clues[2].text, cost: CLUE_COST_SCHEDULE[2] },
          { text: item.clues[3].text, cost: CLUE_COST_SCHEDULE[3] },
          { text: item.clues[4].text, cost: CLUE_COST_SCHEDULE[4] },
        ],
      });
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

  const accepted = [puzzle.answer, ...puzzle.aliases];
  return accepted.some((alias) => {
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

import { GAMES } from './gamesMeta';

const BASE_URL = 'https://play.cofr.in';
const HOME_TITLE = 'Coffer5 - Daily Arcade, Puzzle Games & Streak Games | play.cofr.in';
const HOME_DESC =
  'Play Coffer5 on play.cofr.in: a free daily arcade of puzzle games and streak games including CHAIN word ladder, FUSE word mashup, SLICE 4x4 grid, ECHO trivia clues, and PULSE timing.';

function setMetaAttr(id: string, attr: string, value: string): void {
  const el = document.getElementById(id);
  if (el) el.setAttribute(attr, value);
}

function updateMetaTags(title: string, desc: string, url: string): void {
  document.title = title;
  setMetaAttr('metaDesc', 'content', desc);
  setMetaAttr('canonicalLink', 'href', url);
  setMetaAttr('ogTitle', 'content', title);
  setMetaAttr('ogDesc', 'content', desc);
  setMetaAttr('ogUrl', 'content', url);
  setMetaAttr('twTitle', 'content', title);
  setMetaAttr('twDesc', 'content', desc);
}

export function isRootHubLocation(): boolean {
  if (typeof window === 'undefined') return true;
  const path = window.location.pathname.toLowerCase();
  const hasGameQuery = window.location.search.includes('game=');
  return (path === '/' || path === '/index.html') && !hasGameQuery;
}

export function syncSeoForHome(): void {
  updateMetaTags(HOME_TITLE, HOME_DESC, `${BASE_URL}/`);
}

export function syncSeoForGame(idx: number, updateUrl = false): void {
  if (isRootHubLocation() && idx === 0 && !updateUrl) {
    syncSeoForHome();
    return;
  }

  const g = GAMES[idx] || GAMES[0];
  const url = `${BASE_URL}/${g.id}`;
  updateMetaTags(g.seoTitle, g.seoDesc, url);

  if (updateUrl) {
    try {
      const nextPath = `/${g.id}`;
      const curPath = window.location.pathname + window.location.search;
      if (curPath !== nextPath) {
        window.history.replaceState(null, '', nextPath);
      }
    } catch {
      // Ignore history API restrictions
    }
  }
}

export function syncSeoForAbout(): void {
  const title = 'About & Rules - Coffer5 Daily Arcade | play.cofr.in';
  const desc =
    'Learn how to play Coffer5 (CHAIN, FUSE, SLICE, ECHO, and PULSE) on play.cofr.in, with fresh daily puzzles every day at 12:00 AM local time.';
  updateMetaTags(title, desc, `${BASE_URL}/about`);
}

export function syncSeoForPregnant(): void {
  const title = 'Are You Pregnant? Symptom Bingo & Points Tracker | Coffer5';
  const desc =
    'Play the interactive 5x5 Pregnancy Symptom Bingo and points tracker on play.cofr.in. Save checked symptoms in your browser, come back to add more, or clear and play again anytime.';
  updateMetaTags(title, desc, `${BASE_URL}/are-you-pregnant`);
}

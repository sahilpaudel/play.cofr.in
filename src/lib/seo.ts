import { GAMES } from './gamesMeta';

export function syncSeoForGame(idx: number, updateUrl = true): void {
  const g = GAMES[idx] || GAMES[0];
  const url = idx === 0 ? 'https://play.cofr.in/' : `https://play.cofr.in/${g.id}`;
  document.title = g.seoTitle;

  const setAttr = (id: string, attr: string, value: string) => {
    const el = document.getElementById(id);
    if (el) el.setAttribute(attr, value);
  };

  setAttr('metaDesc', 'content', g.seoDesc);
  setAttr('canonicalLink', 'href', url);
  setAttr('ogTitle', 'content', g.seoTitle);
  setAttr('ogDesc', 'content', g.seoDesc);
  setAttr('ogUrl', 'content', url);
  setAttr('twTitle', 'content', g.seoTitle);
  setAttr('twDesc', 'content', g.seoDesc);

  if (updateUrl) {
    try {
      const nextPath = idx === 0 ? '/' : `/${g.id}`;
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
  const title = 'About & How to Play — Daily Arcade | play.cofr.in';
  const desc =
    'Learn how to play CHAIN, FUSE, SLICE, ECHO, and PULSE on play.cofr.in, with fresh puzzles every day at 12:00 AM local time.';
  const url = 'https://play.cofr.in/about';
  document.title = title;

  const setAttr = (id: string, attr: string, value: string) => {
    const el = document.getElementById(id);
    if (el) el.setAttribute(attr, value);
  };

  setAttr('metaDesc', 'content', desc);
  setAttr('canonicalLink', 'href', url);
  setAttr('ogTitle', 'content', title);
  setAttr('ogDesc', 'content', desc);
  setAttr('ogUrl', 'content', url);
  setAttr('twTitle', 'content', title);
  setAttr('twDesc', 'content', desc);
}

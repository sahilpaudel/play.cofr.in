import type { GameId } from '../types/arcade';

interface CfBeacon {
  sendEvent?: (payload: Record<string, unknown>) => void;
}

declare global {
  interface Window {
    cfBeacon?: CfBeacon;
  }
}

export function trackGameMetric(
  eventName: string,
  gameId: GameId,
  dateKey: string,
  extra: Record<string, unknown> = {},
): void {
  const payload = {
    event: eventName,
    game: gameId,
    day: dateKey,
    ...extra,
  };
  try {
    if (window.cfBeacon && typeof window.cfBeacon.sendEvent === 'function') {
      window.cfBeacon.sendEvent(payload);
    }
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const body = JSON.stringify({
        ...payload,
        path: window.location.pathname + window.location.search,
        ts: Date.now(),
      });
      navigator.sendBeacon('/cdn-cgi/rum', new Blob([body], { type: 'application/json' }));
    }
  } catch {
    // Ignore analytics transport failures
  }
}

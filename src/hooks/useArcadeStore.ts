import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ArcadeStore, DayGamesRecord, GameId } from '../types/arcade';
import {
  buildScorecardText,
  computeArcadeSummary,
  computeCurrentStreak,
  ensureDayRecord,
  getSolvedTodayCount,
  loadStore,
  recalculateAndPersistStore,
} from '../lib/storage';
import { trackGameMetric } from '../lib/analytics';

export function useArcadeStore(dateKey: string, now: Date) {
  const [store, setStore] = useState<ArcadeStore>(() => {
    const loaded = loadStore();
    ensureDayRecord(loaded, dateKey);
    return recalculateAndPersistStore(loaded, now);
  });

  // Ensure a day record exists whenever local midnight rolls over
  useEffect(() => {
    setStore((prev) => {
      if (prev.days[dateKey]) return prev;
      const cloned: ArcadeStore = {
        ...prev,
        days: {
          ...prev.days,
          [dateKey]: { games: {}, countedWins: {} },
        },
      };
      return recalculateAndPersistStore(cloned, now);
    });
  }, [dateKey, now]);

  const updateGameProgress = useCallback(
    <K extends GameId>(
      gameId: K,
      updater: (prev: NonNullable<DayGamesRecord[K]>) => NonNullable<DayGamesRecord[K]>,
    ) => {
      setStore((prev) => {
        const day = prev.days[dateKey] || { games: {}, countedWins: {} };
        const prevGame = (day.games[gameId] || {}) as NonNullable<DayGamesRecord[K]>;
        const nextGame = updater(prevGame);
        const nextStore: ArcadeStore = {
          ...prev,
          days: {
            ...prev.days,
            [dateKey]: {
              ...day,
              games: {
                ...day.games,
                [gameId]: nextGame,
              },
            },
          },
        };
        return recalculateAndPersistStore(nextStore, new Date());
      });
    },
    [dateKey],
  );

  const markSolved = useCallback(
    <K extends GameId>(
      gameId: K,
      summary: string,
      detailLine: string,
      extra?: Partial<NonNullable<DayGamesRecord[K]>>,
    ) => {
      let newlySolved = false;
      setStore((prev) => {
        const day = prev.days[dateKey] || { games: {}, countedWins: {} };
        const prevGame = day.games[gameId];
        newlySolved = !prevGame?.solved;
        const nextGame = {
          ...(prevGame || {}),
          ...(extra || {}),
          solved: true,
          summary,
          detailLine,
          at: Date.now(),
        };
        const nextStore: ArcadeStore = {
          ...prev,
          days: {
            ...prev.days,
            [dateKey]: {
              ...day,
              games: {
                ...day.games,
                [gameId]: nextGame,
              },
            },
          },
        };
        return recalculateAndPersistStore(nextStore, new Date());
      });

      if (newlySolved) {
        trackGameMetric('game_solved', gameId, dateKey, { summary });
      }
    },
    [dateKey],
  );

  const getGameSaved = useCallback(
    <K extends GameId>(gameId: K): DayGamesRecord[K] | undefined => {
      return store.days[dateKey]?.games?.[gameId];
    },
    [store, dateKey],
  );

  const stats = useMemo(() => {
    return {
      solvedToday: getSolvedTodayCount(store, dateKey),
      currentStreak: computeCurrentStreak(store, now),
      bestStreak: store.bestStreak,
      lifetimeWins: store.lifetimeWins,
      dayGames: store.days[dateKey]?.games || {},
    };
  }, [store, dateKey, now]);

  const scorecardText = useMemo(
    () => buildScorecardText(store, dateKey, now),
    [store, dateKey, now],
  );

  const summary = useMemo(
    () => computeArcadeSummary(store, dateKey, now),
    [store, dateKey, now],
  );

  return {
    store,
    stats,
    summary,
    scorecardText,
    getGameSaved,
    updateGameProgress,
    markSolved,
  };
}

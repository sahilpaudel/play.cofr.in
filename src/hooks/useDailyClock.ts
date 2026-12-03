import { useEffect, useState } from 'react';
import {
  formatLocalDateKey,
  getCountdownToMidnight,
  getDayIndexForDate,
} from '../lib/date';

export interface DailyClockState {
  now: Date;
  dateKey: string;
  dayIndex: number;
  countdown: string;
}

function readClockState(): DailyClockState {
  const now = new Date();
  return {
    now,
    dateKey: formatLocalDateKey(now),
    dayIndex: getDayIndexForDate(now),
    countdown: getCountdownToMidnight(now),
  };
}

/**
 * Provides live 1-second countdown to local midnight and automatically
 * rolls over dateKey & dayIndex when 12:00 AM passes without requiring a refresh.
 */
export function useDailyClock(): DailyClockState {
  const [clock, setClock] = useState<DailyClockState>(() => readClockState());

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(readClockState());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return clock;
}

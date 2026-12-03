import { createRng, hash32 } from '../../lib/rng';

export interface PulseRoundConfig {
  round: number;
  durationMs: number;
  blind: boolean;
}

export const PULSE_ARENA_RING_PX = 210;
export const PULSE_TARGET_PX = 128;
export const PULSE_TARGET_SCALE = PULSE_TARGET_PX / PULSE_ARENA_RING_PX; // ~0.60952

export function getDailyPulseConfig(dateKey: string): PulseRoundConfig[] {
  const rng = createRng(hash32(`pulse-v1-${dateKey}`));
  return [1, 2, 3, 4, 5].map((round) => ({
    round,
    durationMs: Math.round(1350 + rng() * 550),
    blind: round >= 4,
  }));
}

export interface PulseFrameState {
  cyclePos: number;
  phase: number;
  scale: number;
  isContracting: boolean;
}

export function getPulseFrameState(elapsedMs: number, durationMs: number): PulseFrameState {
  const safeElapsed = Math.max(0, elapsedMs);
  const cyclePos = (safeElapsed % durationMs) / durationMs;
  const isContracting = cyclePos < 0.5;
  const phase = isContracting ? cyclePos * 2 : (1 - cyclePos) * 2;
  const scale = 1 - phase * 0.72;
  return { cyclePos, phase, scale, isContracting };
}

export function computePulseAccuracy(scale: number): number {
  const delta = Math.abs(scale - PULSE_TARGET_SCALE);
  return Math.max(0, Math.min(100, Math.round((1 - delta / 0.42) * 1000) / 10));
}

export function computeAverageAccuracy(scores: readonly number[]): number {
  if (scores.length === 0) return 0;
  const sum = scores.reduce((a, b) => a + b, 0);
  return Math.round((sum / scores.length) * 10) / 10;
}

export type PulseTapTiming = 'PERFECT!' | 'GREAT!' | 'EARLY' | 'LATE';

export function classifyPulseTap(
  scale: number,
  isContracting: boolean,
  accuracy: number,
): PulseTapTiming {
  if (accuracy >= 95) return 'PERFECT!';
  if (accuracy >= 82) return 'GREAT!';
  if (isContracting && scale > PULSE_TARGET_SCALE) return 'EARLY';
  if (!isContracting && scale < PULSE_TARGET_SCALE) return 'EARLY';
  return 'LATE';
}

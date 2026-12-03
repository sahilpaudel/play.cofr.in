const SOUND_KEY = 'cofr-arcade-sound';

function readSoundPref(): boolean {
  try {
    const val = localStorage.getItem(SOUND_KEY);
    return val !== 'off';
  } catch {
    return true;
  }
}

let soundEnabled = readSoundPref();
let audioCtx: AudioContext | null = null;

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(next: boolean): void {
  soundEnabled = next;
  try {
    localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
  } catch {
    // Ignore storage failures
  }
}

function getAudioContext(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.06,
  delaySec = 0,
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Ignore audio context errors cleanly
  }
}

export function vibrate(ms: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore unsupported vibration
  }
}

export function playFeedback(kind: 'tap' | 'good' | 'error' | 'win' | 'sweep'): void {
  switch (kind) {
    case 'tap':
      playTone(520, 0.055, 'triangle', 0.035);
      break;
    case 'good':
      playTone(587.33, 0.09, 'sine', 0.05);
      playTone(880, 0.12, 'sine', 0.045, 0.06);
      vibrate(10);
      break;
    case 'error':
      playTone(210, 0.14, 'sawtooth', 0.035);
      vibrate([15, 30, 15]);
      break;
    case 'win':
      playTone(523.25, 0.11, 'sine', 0.055, 0);
      playTone(659.25, 0.11, 'sine', 0.055, 0.08);
      playTone(783.99, 0.18, 'sine', 0.06, 0.16);
      vibrate([18, 30, 22]);
      break;
    case 'sweep':
      playTone(523.25, 0.11, 'sine', 0.055, 0);
      playTone(659.25, 0.11, 'sine', 0.055, 0.08);
      playTone(783.99, 0.12, 'sine', 0.055, 0.16);
      playTone(1046.5, 0.28, 'triangle', 0.065, 0.24);
      vibrate([20, 40, 25, 40, 35]);
      break;
  }
}

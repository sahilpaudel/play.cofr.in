import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { playFeedback } from '../../lib/feedback';
import {
  classifyPulseTap,
  computeAverageAccuracy,
  computePulseAccuracy,
  getDailyPulseConfig,
  getPulseFrameState,
  type PulseTapTiming,
} from './engine';
import type { MessageTone, PulseSavedState } from '../../types/arcade';

interface PulseGameProps {
  dateKey: string;
  saved?: PulseSavedState;
  modalOpen: boolean;
  onSolve: (summary: string, detailLine: string, scores: number[]) => void;
  onOpenShare: () => void;
  setMessage: (text: string, tone?: MessageTone) => void;
}

interface TapFeedback {
  scale: number;
  label: PulseTapTiming;
  acc: number;
}

export function PulseGame({
  dateKey,
  saved,
  modalOpen,
  onSolve,
  onOpenShare,
  setMessage,
}: PulseGameProps) {
  const rounds = useMemo(() => getDailyPulseConfig(dateKey), [dateKey]);

  const [solved, setSolved] = useState<boolean>(Boolean(saved?.solved));
  const [scores, setScores] = useState<number[]>(() =>
    saved?.solved && Array.isArray(saved.scores) ? saved.scores.slice() : [],
  );
  const [tapFeedback, setTapFeedback] = useState<TapFeedback | null>(null);

  const ringRef = useRef<HTMLDivElement | null>(null);
  const startTimeRef = useRef<number>(0);

  const roundIdx = solved ? rounds.length : scores.length;
  const currentRound = rounds[Math.min(roundIdx, rounds.length - 1)];
  const avg = computeAverageAccuracy(scores);

  useEffect(() => {
    if (saved?.solved) {
      const savedAvg = computeAverageAccuracy(saved.scores || []);
      setMessage(`Completed with ${savedAvg}% average accuracy.`, 'good');
    } else {
      setMessage('Tap the circle or press Space when the ring aligns with the green target.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateKey]);

  useEffect(() => {
    if (!tapFeedback) return;
    const t = window.setTimeout(() => setTapFeedback(null), 650);
    return () => window.clearTimeout(t);
  }, [tapFeedback]);

  useEffect(() => {
    if (solved) {
      if (ringRef.current) {
        ringRef.current.style.opacity = '0';
      }
      return;
    }

    let rafId = 0;
    startTimeRef.current = performance.now();

    const frame = (nowMs: number) => {
      const ringEl = ringRef.current;
      if (ringEl) {
        const { phase, scale } = getPulseFrameState(
          nowMs - startTimeRef.current,
          currentRound.durationMs,
        );
        ringEl.style.transform = `scale(${scale.toFixed(3)})`;
        if (currentRound.blind) {
          if (phase > 0.45) {
            ringEl.style.opacity = '0';
          } else if (phase > 0.35) {
            const fade = (0.45 - phase) / 0.1;
            ringEl.style.opacity = (fade * 0.9).toFixed(2);
          } else {
            ringEl.style.opacity = '0.9';
          }
        } else {
          ringEl.style.opacity = '0.9';
        }
      }
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [solved, roundIdx, currentRound.durationMs, currentRound.blind]);

  const handleTap = useCallback(() => {
    if (solved) return;
    const elapsed = performance.now() - startTimeRef.current;
    const { scale, isContracting } = getPulseFrameState(elapsed, currentRound.durationMs);
    const acc = computePulseAccuracy(scale);
    const label = classifyPulseTap(scale, isContracting, acc);
    const nextScores = [...scores, acc];

    setTapFeedback({ scale, label, acc });
    setScores(nextScores);

    if (nextScores.length >= rounds.length) {
      playFeedback('win');
      setSolved(true);
      const finalAvg = computeAverageAccuracy(nextScores);
      const detail = nextScores.map((s) => `${s}%`).join(' · ');
      onSolve(`${finalAvg}% Avg`, detail, nextScores);
      setMessage(`All 5 rounds complete! Average accuracy: ${finalAvg}%`, 'good');
    } else {
      playFeedback(acc >= 80 ? 'good' : 'tap');
      setMessage(
        `Round ${nextScores.length} (${label}): ${acc}% accuracy.`,
        acc >= 82 ? 'good' : '',
      );
    }
  }, [solved, currentRound.durationMs, scores, rounds.length, onSolve, setMessage]);

  const handleRestart = useCallback(() => {
    if (solved) return;
    setScores([]);
    setTapFeedback(null);
    startTimeRef.current = performance.now();
    setMessage('Restarted from Round 1.');
  }, [solved, setMessage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpen || solved || e.code !== 'Space' || e.repeat) return;
      const active = document.activeElement;
      if (active && active.tagName === 'BUTTON' && active.id !== 'pulseTapBtn') {
        return;
      }
      e.preventDefault();
      handleTap();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, solved, handleTap]);

  return (
    <>
      <div className="playarea">
        <div className="pulse-rounds" aria-label="Round progress">
          {rounds.map((r, i) => {
            const done = i < scores.length;
            const active = !solved && i === roundIdx;
            return (
              <div
                key={r.round}
                className={`pulse-pip${done ? ' done' : active ? ' active' : ''}`}
              />
            );
          })}
        </div>

        <div
          className="pulse-arena"
          role="button"
          tabIndex={solved ? -1 : 0}
          aria-label="Tap when contracting ring meets target circle"
          onClick={handleTap}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              handleTap();
            }
          }}
        >
          <div className="pulse-target" />
          {tapFeedback ? (
            <div
              className="pulse-ghost"
              style={{ transform: `scale(${tapFeedback.scale.toFixed(3)})` }}
            />
          ) : null}
          <div className="pulse-ring" ref={ringRef} />
          <div className="pulse-center">
            {tapFeedback ? (
              <span
                className={`pulse-flash tabular${
                  tapFeedback.acc >= 82 ? ' good' : tapFeedback.acc >= 65 ? ' warn' : ' bad'
                }`}
              >
                {tapFeedback.label} {tapFeedback.acc}%
              </span>
            ) : null}
            <strong className="tabular">{solved ? `${avg}%` : `R${currentRound.round}/5`}</strong>
            <small>
              {solved ? 'Completed' : currentRound.blind ? 'BLIND BEAT' : 'Tap on target'}
            </small>
          </div>
        </div>

        <div className="prompt">
          {solved ? (
            <>
              5-round average precision: <strong>{avg}%</strong>
            </>
          ) : currentRound.blind ? (
            'Blind round: ring fades out after 45% - count the rhythm and tap!'
          ) : (
            'Tap the circle or press Space when the ring shrinks onto the green ring.'
          )}
        </div>

        {scores.length > 0 ? (
          <div className="pulse-breakdown">
            {scores.map((s, idx) => (
              <span key={idx} className="pulse-score-chip tabular">
                R{idx + 1}: {s}%
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <div className="actions">
        {solved ? (
          <button type="button" className="btn primary" onClick={onOpenShare}>
            Share Scorecard
          </button>
        ) : (
          <>
            <button
              type="button"
              id="pulseTapBtn"
              className="btn primary"
              onClick={handleTap}
            >
              Tap Lock
            </button>
            <button
              type="button"
              className="btn"
              onClick={(e) => {
                e.currentTarget.blur();
                handleRestart();
              }}
              disabled={scores.length === 0}
            >
              Restart Rounds
            </button>
          </>
        )}
      </div>
    </>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { playFeedback } from '../../lib/feedback';
import { getDailyFusePuzzle } from './engine';
import type { FuseSavedState, MessageTone } from '../../types/arcade';

interface FuseGameProps {
  dayIndex: number;
  saved?: FuseSavedState;
  onSaveProgress: (next: FuseSavedState) => void;
  onSolve: (summary: string, detailLine: string, attempts: number) => void;
  onOpenShare: () => void;
  setMessage: (text: string, tone?: MessageTone) => void;
}

export function FuseGame({
  dayIndex,
  saved,
  onSaveProgress,
  onSolve,
  onOpenShare,
  setMessage,
}: FuseGameProps) {
  const puzzle = useMemo(() => getDailyFusePuzzle(dayIndex), [dayIndex]);

  const [solved, setSolved] = useState<boolean>(Boolean(saved?.solved));
  const [attempts, setAttempts] = useState<number>(saved?.attempts || 0);
  const [guess, setGuess] = useState<string>(saved?.solved ? puzzle.merged : '');
  const [shakeSlots, setShakeSlots] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (saved?.solved) {
      setMessage(`Fused! ${puzzle.a} + ${puzzle.b} → ${puzzle.merged}`, 'good');
    } else {
      setMessage(
        `Target length: ${puzzle.merged.length} letters${
          puzzle.overlapLen ? ` (${puzzle.overlapLen} shared overlap ${puzzle.overlapLen === 1 ? 'letter' : 'letters'})` : ''
        }.`,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle.merged, puzzle.a, puzzle.b, puzzle.overlapLen]);

  const ovStart = puzzle.a.length - puzzle.overlapLen;
  const ovEnd = puzzle.a.length;

  const checkFuse = useCallback(() => {
    if (solved) return;
    const val = guess.trim().toUpperCase();
    if (!val) {
      setShakeSlots(false);
      window.requestAnimationFrame(() => setShakeSlots(true));
      setMessage('Type your mashup guess first.', 'warn');
      inputRef.current?.focus();
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (val === puzzle.merged) {
      playFeedback('win');
      setSolved(true);
      const summary = `${nextAttempts} ${nextAttempts === 1 ? 'Try' : 'Tries'}`;
      onSolve(summary, puzzle.merged, nextAttempts);
      setMessage(`Fused! ${puzzle.a} + ${puzzle.b} → ${puzzle.merged}`, 'good');
    } else {
      playFeedback('error');
      onSaveProgress({ solved: false, attempts: nextAttempts });
      setShakeSlots(false);
      window.requestAnimationFrame(() => setShakeSlots(true));
      setMessage(
        `Not quite (${val.length}/${puzzle.merged.length} letters). Highlighted slots mark the overlap.`,
        'bad',
      );
      inputRef.current?.focus();
    }
  }, [solved, guess, attempts, puzzle, onSolve, onSaveProgress, setMessage]);

  return (
    <>
      <div className="playarea">
        <div className="fuse-cards">
          <div className="fuse-clue">
            <small>Clue A · Starts word</small>
            <strong>{puzzle.clueA}</strong>
          </div>
          <div className="fuse-clue">
            <small>Clue B · Ends word</small>
            <strong>{puzzle.clueB}</strong>
          </div>
        </div>

        <div className="prompt">
          Merge the two words so the end of Word A overlaps with the start of Word B (
          <strong>{puzzle.merged.length} letters</strong>).
        </div>

        <div
          className={`fuse-slots${shakeSlots ? ' shake' : ''}`}
          onAnimationEnd={() => setShakeSlots(false)}
        >
          {Array.from({ length: puzzle.merged.length }, (_, i) => {
            const isOv = puzzle.overlapLen > 0 && i >= ovStart && i < ovEnd;
            const ch = guess[i] || '';
            return (
              <div
                key={i}
                className={`fuse-slot${isOv ? ' overlap' : ''}${ch ? ' filled' : ''}`}
                title={isOv ? 'Common overlap letter shared by Word A and Word B' : `Position ${i + 1}`}
              >
                {ch}
              </div>
            );
          })}
        </div>

        <input
          ref={inputRef}
          type="text"
          className="fuse-input"
          value={guess}
          maxLength={puzzle.merged.length}
          placeholder="TYPE MASHUP"
          autoComplete="off"
          spellCheck={false}
          disabled={solved}
          aria-label="Enter fused mashup word"
          onChange={(e) => {
            const clean = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
            setGuess(clean);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              checkFuse();
            }
          }}
        />
      </div>

      <div className="actions">
        {solved ? (
          <button type="button" className="btn primary" onClick={onOpenShare}>
            Share Scorecard
          </button>
        ) : (
          <button type="button" className="btn primary" onClick={checkFuse}>
            Check Mashup
          </button>
        )}
      </div>
    </>
  );
}

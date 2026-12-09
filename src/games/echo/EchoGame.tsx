import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { playFeedback } from '../../lib/feedback';
import { computeEchoPoints, getDailyEchoPuzzle, isEchoGuessCorrect } from './engine';
import type { EchoSavedState, MessageTone } from '../../types/arcade';

interface EchoGameProps {
  dayIndex: number;
  saved?: EchoSavedState;
  onSaveProgress: (next: EchoSavedState) => void;
  onSolve: (summary: string, detailLine: string, revealed: number, points: number) => void;
  onOpenShare: () => void;
  setMessage: (text: string, tone?: MessageTone) => void;
}

export function EchoGame({
  dayIndex,
  saved,
  onSaveProgress,
  onSolve,
  onOpenShare,
  setMessage,
}: EchoGameProps) {
  const puzzle = useMemo(() => getDailyEchoPuzzle(dayIndex), [dayIndex]);

  const [solved, setSolved] = useState<boolean>(Boolean(saved?.solved));
  const [revealed, setRevealed] = useState<number>(() =>
    saved?.solved
      ? puzzle.clues.length
      : Math.min(puzzle.clues.length, Math.max(1, saved?.revealed || 1)),
  );
  const [guess, setGuess] = useState('');
  const [shakeForm, setShakeForm] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const currentPts = computeEchoPoints(puzzle, revealed);

  useEffect(() => {
    if (saved?.solved) {
      const pts = saved.points || computeEchoPoints(puzzle, saved.revealed || 1);
      setMessage(`Solved for ${pts} pts (${puzzle.answer}).`, 'good');
    } else {
      setMessage('Guess early for maximum points or unlock another clue.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle.answer]);

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      if (solved) return;

      const trimmed = guess.trim();
      if (!trimmed) {
        setShakeForm(false);
        window.requestAnimationFrame(() => setShakeForm(true));
        setMessage('Type a concept name before guessing.', 'warn');
        inputRef.current?.focus();
        return;
      }

      if (isEchoGuessCorrect(trimmed, puzzle)) {
        playFeedback('win');
        const finalPts = computeEchoPoints(puzzle, revealed);
        setSolved(true);
        setGuess('');
        onSolve(`${finalPts} Pts`, puzzle.answer, revealed, finalPts);
        setMessage(`Correct! Today’s answer is ${puzzle.answer} (+${finalPts} pts).`, 'good');
      } else {
        playFeedback('error');
        setGuess('');
        setShakeForm(false);
        window.requestAnimationFrame(() => setShakeForm(true));

        if (revealed < puzzle.clues.length) {
          const nextRevealed = revealed + 1;
          setRevealed(nextRevealed);
          onSaveProgress({ solved: false, revealed: nextRevealed });
          setMessage(
            `Not "${trimmed.toUpperCase()}" - unlocked Clue ${nextRevealed} automatically.`,
            'bad',
          );
        } else {
          setMessage('All clues revealed - look closely at the wording and try again!', 'bad');
        }
        inputRef.current?.focus();
      }
    },
    [solved, guess, puzzle, revealed, onSolve, onSaveProgress, setMessage],
  );

  const handleUnlockNext = useCallback(() => {
    if (solved || revealed >= puzzle.clues.length) return;
    const nextRevealed = revealed + 1;
    setRevealed(nextRevealed);
    onSaveProgress({ solved: false, revealed: nextRevealed });
    setMessage(`Unlocked Clue ${nextRevealed}.`);
  }, [solved, revealed, puzzle.clues.length, onSaveProgress, setMessage]);

  const nextClueCost =
    revealed < puzzle.clues.length ? puzzle.clues[revealed].cost : 0;

  return (
    <>
      <div className="playarea">
        <div className="echo-score tabular">
          Potential Score: {solved ? saved?.points ?? currentPts : currentPts} pts · Clues Unlocked:{' '}
          {revealed}/{puzzle.clues.length}
        </div>

        <div className="echo-clues">
          {puzzle.clues.slice(0, revealed).map((clue, idx) => (
            <div className="echo-clue" key={idx}>
              <span>
                <strong>Clue {idx + 1}:</strong> {clue.text}
              </span>
              <span className="cost tabular">
                {clue.cost === 0 ? 'Free' : `-${clue.cost} pts`}
              </span>
            </div>
          ))}
        </div>

        {!solved ? (
          <form
            className={`echo-form${shakeForm ? ' shake' : ''}`}
            onSubmit={handleSubmit}
            onAnimationEnd={() => setShakeForm(false)}
          >
            <input
              ref={inputRef}
              type="text"
              className="echo-input"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder="Name today’s mystery concept…"
              autoComplete="off"
              aria-label="Guess today's mystery concept"
            />
            <button type="submit" className="btn primary">
              Guess
            </button>
          </form>
        ) : null}
      </div>

      <div className="actions">
        {solved ? (
          <button type="button" className="btn primary" onClick={onOpenShare}>
            Share Scorecard
          </button>
        ) : (
          <button
            type="button"
            className="btn"
            onClick={handleUnlockNext}
            disabled={revealed >= puzzle.clues.length}
          >
            {revealed < puzzle.clues.length
              ? `Unlock Next Clue (-${nextClueCost} pts)`
              : 'All Clues Shown'}
          </button>
        )}
      </div>
    </>
  );
}

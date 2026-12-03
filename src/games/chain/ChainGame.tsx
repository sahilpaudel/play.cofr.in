import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isValid4Word } from '../../data/dict4';
import { playFeedback } from '../../lib/feedback';
import { diffLetterCount, findChainPath, getDailyChainPuzzle } from './engine';
import type { ChainSavedState, MessageTone } from '../../types/arcade';

interface ChainGameProps {
  dayIndex: number;
  saved?: ChainSavedState;
  modalOpen: boolean;
  onSaveProgress: (next: ChainSavedState) => void;
  onSolve: (summary: string, detailLine: string, chain: string[]) => void;
  onOpenShare: () => void;
  setMessage: (text: string, tone?: MessageTone) => void;
}

const KEYBOARD_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'] as const;

export function ChainGame({
  dayIndex,
  saved,
  modalOpen,
  onSaveProgress,
  onSolve,
  onOpenShare,
  setMessage,
}: ChainGameProps) {
  const puzzle = useMemo(() => getDailyChainPuzzle(dayIndex), [dayIndex]);
  const poisonSet = useMemo(() => new Set(puzzle.poisons), [puzzle.poisons]);

  const initialChain = useMemo(() => {
    if (saved?.chain && saved.chain.length >= 1 && saved.chain[0] === puzzle.start) {
      return saved.chain.slice();
    }
    return [puzzle.start];
  }, [saved?.chain, puzzle.start]);

  const [chain, setChain] = useState<string[]>(initialChain);
  const [draft, setDraft] = useState('');
  const [solved, setSolved] = useState<boolean>(Boolean(saved?.solved));
  const [shakeDraft, setShakeDraft] = useState(false);

  const ladderRef = useRef<HTMLDivElement | null>(null);

  // Set initial welcome/completed message once when puzzle mounts
  useEffect(() => {
    if (saved?.solved) {
      const steps = Math.max(1, initialChain.length - 1);
      setMessage(
        `Completed in ${steps} ${steps === 1 ? 'step' : 'steps'} (${initialChain.join(' → ')}).`,
        'good',
      );
    } else {
      setMessage(`Morph ${puzzle.start} → ${puzzle.target} changing 1 letter per step.`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle.start, puzzle.target]);

  useEffect(() => {
    if (ladderRef.current) {
      ladderRef.current.scrollTop = ladderRef.current.scrollHeight;
    }
  }, [chain.length, draft]);

  const triggerShake = useCallback(() => {
    playFeedback('error');
    setShakeDraft(false);
    window.requestAnimationFrame(() => setShakeDraft(true));
  }, []);

  const submitStep = useCallback(() => {
    if (solved) return;
    const candidate = draft.toUpperCase();
    const prevWord = chain[chain.length - 1];

    if (candidate.length !== 4) {
      triggerShake();
      setMessage('Enter a 4-letter word first.', 'bad');
      return;
    }

    for (const ch of candidate) {
      if (poisonSet.has(ch)) {
        triggerShake();
        setMessage(`"${ch}" is a poisoned letter today!`, 'bad');
        return;
      }
    }

    if (candidate === prevWord) {
      triggerShake();
      setMessage('Must differ by one letter from your current word.', 'bad');
      return;
    }

    if (diffLetterCount(prevWord, candidate) !== 1) {
      triggerShake();
      setMessage(`Change exactly 1 letter from ${prevWord}.`, 'bad');
      return;
    }

    if (!isValid4Word(candidate)) {
      triggerShake();
      setMessage(`"${candidate}" is not in the word list.`, 'bad');
      return;
    }

    const nextChain = [...chain, candidate];
    setChain(nextChain);
    setDraft('');

    if (candidate === puzzle.target) {
      playFeedback('win');
      setSolved(true);
      const steps = nextChain.length - 1;
      const summary = `${steps} ${steps === 1 ? 'Step' : 'Steps'}`;
      const detail = nextChain.join(' → ');
      onSolve(summary, detail, nextChain);
      setMessage(`Solved in ${steps} ${steps === 1 ? 'step' : 'steps'}! (${detail})`, 'good');
    } else {
      playFeedback('good');
      onSaveProgress({
        chain: nextChain,
        solved: false,
      });
      setMessage(`Added ${candidate}. Keep going toward ${puzzle.target}.`);
    }
  }, [solved, draft, chain, poisonSet, puzzle.target, triggerShake, setMessage, onSolve, onSaveProgress]);

  const handleKeyPress = useCallback(
    (letter: string) => {
      if (solved) return;
      if (poisonSet.has(letter)) {
        triggerShake();
        setMessage(`"${letter}" is poisoned today.`, 'bad');
        return;
      }
      if (draft.length < 4) {
        playFeedback('tap');
        setDraft((prev) => prev + letter);
        setMessage('');
      }
    },
    [solved, poisonSet, draft.length, triggerShake, setMessage],
  );

  const handleBackspace = useCallback(() => {
    if (solved || draft.length === 0) return;
    setDraft((prev) => prev.slice(0, -1));
    setMessage('');
  }, [solved, draft.length, setMessage]);

  const handleUndoStep = useCallback(() => {
    if (solved || chain.length <= 1) return;
    const nextChain = chain.slice(0, -1);
    setChain(nextChain);
    setDraft('');
    onSaveProgress({
      chain: nextChain,
      solved: false,
    });
    setMessage('Stepped back one word.', 'warn');
  }, [solved, chain, onSaveProgress, setMessage]);

  const handleClearDraft = useCallback(() => {
    if (solved || draft.length === 0) return;
    setDraft('');
    setMessage('');
  }, [solved, draft.length, setMessage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpen || solved) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const k = e.key.toUpperCase();
      if (/^[A-Z]$/.test(k)) {
        e.preventDefault();
        handleKeyPress(k);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'BUTTON') return;
        e.preventDefault();
        submitStep();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, solved, handleKeyPress, handleBackspace, submitStep]);

  const currentWord = chain[chain.length - 1];
  const optimalPath = useMemo(
    () => (solved ? findChainPath(puzzle.start, puzzle.target, poisonSet) : null),
    [solved, puzzle.start, puzzle.target, poisonSet],
  );
  const matchedPar = solved && chain.length - 1 <= puzzle.par;

  return (
    <>
      <div className="playarea">
        <div className="chain-meta">
          <span className="poison-pill">☠ Poison: {puzzle.poisons.join(' · ')}</span>
          <span className="par-pill tabular">
            Target: <strong>{puzzle.target}</strong>
          </span>
          <span className="par-pill tabular">
            Steps: <strong>{chain.length - 1}</strong> · Par {puzzle.par}
          </span>
        </div>

        <div className="chain-ladder" ref={ladderRef}>
          {chain.map((word, idx) => {
            const prev = idx > 0 ? chain[idx - 1] : null;
            return (
              <div key={`${word}-${idx}`} style={{ display: 'contents' }}>
                {idx > 0 ? <div className="chain-arrow">↓ 1 LETTER</div> : null}
                <div className="chain-step">
                  {word.split('').map((ch, col) => {
                    const isChanged = Boolean(prev && ch !== prev[col]);
                    const isTarget = word === puzzle.target;
                    const cls = `chain-cell${isChanged ? ' changed' : ''}${isTarget ? ' target' : ''}`;
                    return (
                      <div className={cls} key={col}>
                        {ch}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {solved && optimalPath ? (
          <div className={`optimal-pill${matchedPar ? ' matched' : ''}`}>
            {matchedPar
              ? `★ Matched shortest path (${puzzle.par} steps)!`
              : `Shortest possible (${optimalPath.length - 1} steps): ${optimalPath.join(' → ')}`}
          </div>
        ) : null}

        {!solved ? (
            <>
              <div className="chain-arrow">NEXT STEP (FROM {currentWord})</div>
              <div
                className={`chain-step${shakeDraft ? ' shake' : ''}`}
                onAnimationEnd={() => setShakeDraft(false)}
              >
                {[0, 1, 2, 3].map((i) => {
                  const ch = draft[i] || '';
                  return (
                    <div className={`chain-cell${ch ? ' active' : ''}`} key={i}>
                      {ch}
                    </div>
                  );
                })}
              </div>
            </>
          ) : null}
        </div>

        {solved && optimalPath ? (
          <div className={`optimal-pill${matchedPar ? ' matched' : ''}`}>
            {matchedPar
              ? `★ Matched shortest path (${puzzle.par} steps)!`
              : `Shortest possible (${optimalPath.length - 1} steps): ${optimalPath.join(' → ')}`}
          </div>
        ) : null}

        {!solved ? (
          <div className="kb" role="group" aria-label="On-screen keyboard">
            {KEYBOARD_ROWS.map((rowStr, rIdx) => (
              <div className="kb-row" key={rowStr}>
                {rIdx === 2 ? (
                  <button
                    type="button"
                    className="kb-key wide"
                    onClick={handleBackspace}
                    aria-label="Backspace"
                  >
                    ⌫
                  </button>
                ) : null}

                {rowStr.split('').map((ch) => {
                  const isPoison = poisonSet.has(ch);
                  return (
                    <button
                      type="button"
                      key={ch}
                      className={`kb-key${isPoison ? ' poison' : ''}`}
                      disabled={isPoison}
                      onClick={() => handleKeyPress(ch)}
                      aria-label={isPoison ? `${ch} (poisoned)` : ch}
                    >
                      {ch}
                    </button>
                  );
                })}

                {rIdx === 2 ? (
                  <button
                    type="button"
                    className="kb-key wide enter"
                    onClick={submitStep}
                  >
                    STEP
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="actions">
        <button
          type="button"
          className="btn"
          onClick={handleUndoStep}
          disabled={solved || chain.length <= 1}
        >
          ↶ Undo Step
        </button>
        <button
          type="button"
          className="btn"
          onClick={handleClearDraft}
          disabled={solved || draft.length === 0}
        >
          Clear Draft
        </button>
        <button
          type="button"
          className={`btn${solved ? ' primary' : ''}`}
          onClick={onOpenShare}
        >
          Share Scorecard
        </button>
      </div>
    </>
  );
}

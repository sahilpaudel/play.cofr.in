import { useCallback, useEffect, useMemo, useState } from 'react';
import { playFeedback } from '../../lib/feedback';
import {
  getDailySlicePuzzle,
  getSliceRowWord,
  isSliceRowValid,
  isSliceSolved,
  rotateGridQuadrant,
  type QuadrantId,
} from './engine';
import type { MessageTone, SliceSavedState } from '../../types/arcade';

interface SliceGameProps {
  dayIndex: number;
  saved?: SliceSavedState;
  onSaveProgress: (next: SliceSavedState) => void;
  onSolve: (summary: string, detailLine: string, moves: number, board: string[]) => void;
  onOpenShare: () => void;
  setMessage: (text: string, tone?: MessageTone) => void;
}

const QUADRANT_LABELS: ReadonlyArray<{ id: QuadrantId; label: string }> = [
  { id: 0, label: '↻ Top-Left' },
  { id: 1, label: '↻ Top-Right' },
  { id: 2, label: '↻ Bottom-Left' },
  { id: 3, label: '↻ Bottom-Right' },
];

function getCellQuadrant(index: number): QuadrantId {
  const r = Math.floor(index / 4);
  const c = index % 4;
  if (r < 2 && c < 2) return 0;
  if (r < 2 && c >= 2) return 1;
  if (r >= 2 && c < 2) return 2;
  return 3;
}

function sameLetterMultiset(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  return a.slice().sort().join('') === b.slice().sort().join('');
}

export function SliceGame({
  dayIndex,
  saved,
  onSaveProgress,
  onSolve,
  onOpenShare,
  setMessage,
}: SliceGameProps) {
  const puzzle = useMemo(() => getDailySlicePuzzle(dayIndex), [dayIndex]);

  const [solved, setSolved] = useState<boolean>(Boolean(saved?.solved));
  const [board, setBoard] = useState<string[]>(() => {
    if (saved?.board && sameLetterMultiset(saved.board, puzzle.initial)) {
      return saved.board.slice();
    }
    if (saved?.solved) {
      return puzzle.targetWords.join('').split('');
    }
    return puzzle.initial.slice();
  });
  const [moves, setMoves] = useState<number>(() => {
    if (saved?.solved) return saved.moves || 1;
    if (saved?.board && sameLetterMultiset(saved.board, puzzle.initial)) {
      return saved.moves || 0;
    }
    return 0;
  });
  const [history, setHistory] = useState<string[][]>([]);

  useEffect(() => {
    if (saved?.solved) {
      const m = saved.moves || 1;
      setMessage(
        `Aligned in ${m} ${m === 1 ? 'rotation' : 'rotations'}! (${puzzle.targetWords.join(' · ')})`,
        'good',
      );
    } else {
      setMessage('Green rows are valid 4-letter words. Tap any quadrant or button to rotate.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle.targetWords]);

  const rotateQuad = useCallback(
    (quad: QuadrantId) => {
      if (solved) return;

      const nextBoard = rotateGridQuadrant(board, quad);
      const nextMoves = moves + 1;

      setHistory((prev) => [...prev, board.slice()]);
      setBoard(nextBoard);
      setMoves(nextMoves);

      if (isSliceSolved(nextBoard, puzzle.targetWords)) {
        playFeedback('win');
        setSolved(true);
        const words = [0, 1, 2, 3].map((r) => getSliceRowWord(nextBoard, r)).join(' · ');
        const summary = `${nextMoves} ${nextMoves === 1 ? 'Rotation' : 'Rotations'}`;
        onSolve(summary, words, nextMoves, nextBoard);
        setMessage(
          `Solved in ${nextMoves} ${nextMoves === 1 ? 'rotation' : 'rotations'}! (${words})`,
          'good',
        );
      } else {
        playFeedback('tap');
        onSaveProgress({ solved: false, moves: nextMoves, board: nextBoard });
        setMessage(
          `Rotation ${nextMoves} — keep aligning rows.`,
        );
      }
    },
    [solved, moves, puzzle.targetWords, board, onSolve, onSaveProgress, setMessage],
  );

  const handleUndo = useCallback(() => {
    if (solved || history.length === 0) return;
    const prevBoard = history[history.length - 1];
    const nextMoves = Math.max(0, moves - 1);
    setHistory((prev) => prev.slice(0, -1));
    setBoard(prevBoard);
    setMoves(nextMoves);
    onSaveProgress({ solved: false, moves: nextMoves, board: prevBoard });
    setMessage('Rotation undone.');
  }, [solved, history, moves, onSaveProgress, setMessage]);

  const handleReset = useCallback(() => {
    if (solved) return;
    setBoard(puzzle.initial.slice());
    setMoves(0);
    setHistory([]);
    onSaveProgress({ solved: false, moves: 0, board: puzzle.initial.slice() });
    setMessage('Board reset.');
  }, [solved, puzzle.initial, onSaveProgress, setMessage]);

  const canRotate = !solved;

  return (
    <>
      <div className="playarea">
        <div className="prompt">
          Rotate 2×2 quadrants clockwise to form 4 valid 4-letter rows. Rotations:{' '}
          <strong className="tabular">{moves}</strong>
        </div>

        <div className="slice-wrap">
          <div className="slice-grid" role="group" aria-label="4 by 4 letter grid">
            {board.map((letter, idx) => {
              const r = Math.floor(idx / 4);
              const rowOk = isSliceRowValid(board, r, puzzle.targetWords);
              const quad = getCellQuadrant(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!canRotate}
                  onClick={() => rotateQuad(quad)}
                  className={`slice-cell${canRotate ? ' interactive' : ''}${rowOk ? ' word-ok' : ''}`}
                  aria-label={`Row ${r + 1} letter ${letter}, rotate quadrant ${quad + 1}`}
                >
                  {letter}
                </button>
              );
            })}
          </div>

          <div className="quad-btns">
            {QUADRANT_LABELS.map((q) => (
              <button
                key={q.id}
                type="button"
                className="btn"
                disabled={!canRotate}
                onClick={() => rotateQuad(q.id)}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>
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
              className="btn"
              onClick={handleUndo}
              disabled={history.length === 0}
            >
              ↶ Undo
            </button>
            <button
              type="button"
              className="btn"
              onClick={handleReset}
              disabled={moves === 0 && history.length === 0}
            >
              Reset
            </button>
          </>
        )}
      </div>
    </>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'react';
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
  onSolve: (summary: string, detailLine: string, moves: number) => void;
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
  const [board, setBoard] = useState<string[]>(() =>
    saved?.solved ? puzzle.targetWords.join('').split('') : puzzle.initial.slice(),
  );
  const [moves, setMoves] = useState<number>(saved?.solved ? saved.moves || 1 : 0);
  const [history, setHistory] = useState<string[][]>([]);

  useEffect(() => {
    if (saved?.solved) {
      const m = saved.moves || 1;
      setMessage(
        `Aligned in ${m} ${m === 1 ? 'move' : 'moves'}! (${puzzle.targetWords.join(' · ')})`,
        'good',
      );
    } else {
      setMessage('Green rows are valid 4-letter words. Tap a quadrant or button to rotate.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle.targetWords]);

  const rotateQuad = useCallback(
    (quad: QuadrantId) => {
      if (solved || moves >= puzzle.maxMoves) return;

      const nextBoard = rotateGridQuadrant(board, quad);
      const nextMoves = moves + 1;

      setHistory((prev) => [...prev, board.slice()]);
      setBoard(nextBoard);
      setMoves(nextMoves);

      if (isSliceSolved(nextBoard, puzzle.targetWords)) {
        setSolved(true);
        const words = [0, 1, 2, 3].map((r) => getSliceRowWord(nextBoard, r)).join(' · ');
        const summary = `${nextMoves}/${puzzle.maxMoves} moves`;
        onSolve(summary, puzzle.targetWords.join(' · '), nextMoves);
        setMessage(
          `Aligned in ${nextMoves} ${nextMoves === 1 ? 'move' : 'moves'}! (${words})`,
          'good',
        );
      } else {
        onSaveProgress({ solved: false, moves: nextMoves });
        if (nextMoves >= puzzle.maxMoves) {
          setMessage('Out of moves for this attempt — tap Undo or Reset to try again.', 'bad');
        } else {
          setMessage(`Move ${nextMoves}/${puzzle.maxMoves} used. Keep aligning rows.`);
        }
      }
    },
    [solved, moves, puzzle.maxMoves, puzzle.targetWords, board, onSolve, onSaveProgress, setMessage],
  );

  const handleUndo = useCallback(() => {
    if (solved || history.length === 0) return;
    const prevBoard = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setBoard(prevBoard);
    setMoves((m) => Math.max(0, m - 1));
    setMessage('Move undone.');
  }, [solved, history, setMessage]);

  const handleReset = useCallback(() => {
    if (solved) return;
    setBoard(puzzle.initial.slice());
    setMoves(0);
    setHistory([]);
    setMessage('Board reset.');
  }, [solved, puzzle.initial, setMessage]);

  const movesLeft = Math.max(0, puzzle.maxMoves - moves);
  const canRotate = !solved && moves < puzzle.maxMoves;

  return (
    <>
      <div className="playarea">
        <div className="prompt">
          Rotate 2×2 quadrants clockwise to form 4 valid 4-letter rows. Moves left:{' '}
          <strong className="tabular">{movesLeft}</strong> / {puzzle.maxMoves}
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

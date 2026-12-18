import { useCallback, useMemo, useState } from 'react';
import {
  DEFAULT_GRID_IDS,
  PREGNANCY_SYMPTOMS,
  SYMPTOM_BY_ID,
} from '../../data/pregnancySymptoms';
import { playFeedback } from '../../lib/feedback';
import {
  BINGO_LINE_BONUS,
  buildPregnancyShareText,
  computePregnancyScore,
  loadPregnancyState,
  savePregnancyState,
  shuffleGridFromAllSymptoms,
  type PregnancyBingoState,
} from './engine';

interface PregnantBingoProps {
  onBackToArcade: () => void;
}

export function PregnantBingo({ onBackToArcade }: PregnantBingoProps) {
  const [state, setState] = useState<PregnancyBingoState>(() => loadPregnancyState());
  const [statusNote, setStatusNote] = useState<string>(
    'Saved automatically in your browser. Come back anytime to add more symptoms or clear to restart.',
  );

  const score = useMemo(() => computePregnancyScore(state), [state]);
  const checkedSet = useMemo(() => new Set(state.checkedIds), [state.checkedIds]);
  const gridSet = useMemo(() => new Set(state.gridIds), [state.gridIds]);

  const extraSymptoms = useMemo(
    () => PREGNANCY_SYMPTOMS.filter((s) => !gridSet.has(s.id)),
    [gridSet],
  );

  const persist = useCallback((next: PregnancyBingoState) => {
    setState(next);
    savePregnancyState(next);
  }, []);

  const toggleSymptom = useCallback(
    (id: string) => {
      const exists = state.checkedIds.includes(id);
      const nextChecked = exists
        ? state.checkedIds.filter((item) => item !== id)
        : [...state.checkedIds, id];
      const nextState: PregnancyBingoState = {
        ...state,
        checkedIds: nextChecked,
        updatedAt: Date.now(),
      };
      const nextScore = computePregnancyScore(nextState);
      if (!exists && nextScore.bingoLines.length > score.bingoLines.length) {
        playFeedback('win');
        setStatusNote(
          `BINGO! +${BINGO_LINE_BONUS} bonus pts (${nextScore.bingoLines.length} ${nextScore.bingoLines.length === 1 ? 'line' : 'lines'} completed).`,
        );
      } else {
        playFeedback(exists ? 'tap' : 'good');
        const symptom = SYMPTOM_BY_ID.get(id);
        setStatusNote(
          exists
            ? `Unchecked ${symptom?.label ?? 'symptom'}. Saved in browser.`
            : `Added ${symptom?.label ?? 'symptom'} (+${symptom?.points ?? 0} pts). Saved in browser.`,
        );
      }
      persist(nextState);
    },
    [state, score.bingoLines.length, persist],
  );

  const handleClearAndRestart = useCallback(() => {
    playFeedback('tap');
    const hadAny = state.checkedIds.length > 0;
    const nextState: PregnancyBingoState = {
      checkedIds: [],
      gridIds: state.gridIds,
      updatedAt: hadAny ? Date.now() : 0,
      roundsPlayed: hadAny ? state.roundsPlayed + 1 : state.roundsPlayed,
    };
    persist(nextState);
    setStatusNote('Cleared! Tap any symptom anytime to start a fresh round.');
  }, [state.checkedIds.length, state.gridIds, state.roundsPlayed, persist]);

  const handleShuffleBoard = useCallback(() => {
    playFeedback('tap');
    const nextGrid = shuffleGridFromAllSymptoms(state.gridIds);
    const nextState: PregnancyBingoState = {
      ...state,
      gridIds: nextGrid,
      updatedAt: Date.now(),
    };
    persist(nextState);
    setStatusNote('Shuffled the 5x5 Bingo card while keeping all your checked symptoms.');
  }, [state, persist]);

  const handleResetDefaultGrid = useCallback(() => {
    playFeedback('tap');
    const nextState: PregnancyBingoState = {
      ...state,
      gridIds: DEFAULT_GRID_IDS.slice(),
      updatedAt: Date.now(),
    };
    persist(nextState);
    setStatusNote('Restored the classic 5x5 Bingo layout while keeping your checked symptoms.');
  }, [state, persist]);

  const handleShare = useCallback(async () => {
    const text = buildPregnancyShareText(state, score);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        playFeedback('good');
        setStatusNote('Result copied to clipboard!');
        return;
      }
    } catch {
      // Fallback below
    }
    setStatusNote('Copy not permitted automatically. Highlight and copy your score summary.');
  }, [state, score]);

  const lastUpdatedLabel = useMemo(() => {
    if (!state.updatedAt) return 'Not started yet';
    try {
      return `Last updated ${new Date(state.updatedAt).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })}`;
    } catch {
      return 'Saved in browser';
    }
  }, [state.updatedAt]);

  return (
    <>
      <section className="hero">
        <h1>Are You Pregnant? Symptom Bingo &amp; Points</h1>
        <p>
          Not part of the daily streak. Tap every symptom you are noticing for points and 5-in-a-row
          Bingos. Your card saves automatically in this browser so you can come back, add new
          symptoms, or clear and play again anytime.
        </p>
      </section>

      <main className="card">
        <div className="game-head">
          <div>
            <h2>Pregnancy Symptom Bingo</h2>
            <p>
              40 common symptoms · +{BINGO_LINE_BONUS} bonus pts per completed 5-in-a-row Bingo
            </p>
          </div>
          <span className="badge tabular">FREE PLAY · {score.checkedCount}/{score.totalSymptoms}</span>
        </div>

        <div className="bingo-scoreboard">
          <div className="bingo-score-top">
            <div>
              <div className="bingo-tier">{score.tierTitle}</div>
              <p className="bingo-tier-sub">{score.tierSubtitle}</p>
            </div>
            <div className="bingo-total tabular">
              <strong>{score.totalPoints}</strong>
              <span>pts</span>
            </div>
          </div>

          <div className="bingo-meter-track" aria-hidden="true">
            <div className="bingo-meter-fill" style={{ width: `${score.meterPercent}%` }} />
          </div>

          <div className="bingo-meta-row tabular">
            <span>Symptom pts: {score.symptomPoints}</span>
            <span>
              Bingos: {score.bingoLines.length} (+{score.bingoBonus} pts)
            </span>
            <span>{lastUpdatedLabel}</span>
          </div>

          <div className="bingo-quick-bar">
            <button
              type="button"
              className="btn bingo-clear-btn"
              onClick={handleClearAndRestart}
            >
              ↺ Clear &amp; Play Again{score.checkedCount > 0 ? ` (${score.checkedCount})` : ''}
            </button>
            <button type="button" className="btn" onClick={handleShuffleBoard}>
              Shuffle 5×5 Board
            </button>
            <button type="button" className="btn" onClick={handleShare}>
              Copy Share Card
            </button>
          </div>
        </div>

        <div className="bingo-grid" role="group" aria-label="5 by 5 Pregnancy Symptom Bingo Card">
          {state.gridIds.map((id, idx) => {
            const symptom = SYMPTOM_BY_ID.get(id);
            if (!symptom) return null;
            const checked = checkedSet.has(id);
            const inBingo = score.bingoCellIndices.has(idx);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={checked}
                title={symptom.note}
                onClick={() => toggleSymptom(id)}
                className={`bingo-tile${checked ? ' checked' : ''}${inBingo ? ' bingo-hit' : ''}`}
              >
                <span className="bingo-tile-check" aria-hidden="true">
                  {checked ? '✓' : ''}
                </span>
                <span className="bingo-tile-label">{symptom.label}</span>
                <span className="bingo-tile-pts tabular">+{symptom.points} pts</span>
              </button>
            );
          })}
        </div>

        <div className="actions">
          <button
            type="button"
            className="btn primary"
            onClick={handleClearAndRestart}
          >
            ↺ Clear &amp; Play Again
          </button>
          <button type="button" className="btn" onClick={handleResetDefaultGrid}>
            Classic Board
          </button>
          <button type="button" className="btn" onClick={handleShare}>
            Copy Share Card
          </button>
        </div>

        <div className="message" aria-live="polite">
          {statusNote}
        </div>

        <section className="extra-symptoms" aria-label="More Common Symptoms Checklist">
          <div className="extra-symptoms-head">
            <h3>More Common Symptoms ({extraSymptoms.length})</h3>
            <span>Tap any extra symptom below to add its points to your saved total</span>
          </div>
          <div className="symptom-chips">
            {extraSymptoms.map((symptom) => {
              const checked = checkedSet.has(symptom.id);
              return (
                <button
                  key={symptom.id}
                  type="button"
                  aria-pressed={checked}
                  title={symptom.note}
                  onClick={() => toggleSymptom(symptom.id)}
                  className={`symptom-chip${checked ? ' checked' : ''}`}
                >
                  <span className="chip-mark" aria-hidden="true">
                    {checked ? '✓' : '+'}
                  </span>
                  <span>{symptom.label}</span>
                  <span className="chip-pts tabular">+{symptom.points}</span>
                </button>
              );
            })}
          </div>
        </section>

        <p className="bingo-disclaimer">
          For fun and personal symptom tracking only, not medical advice or a diagnosis. Take a
          pregnancy test or speak with a healthcare provider for a confirmed answer.
        </p>

        <div className="actions" style={{ marginTop: 14 }}>
          <a
            href="/"
            className="btn"
            onClick={(e) => {
              e.preventDefault();
              onBackToArcade();
            }}
          >
            ← Back to Daily Coffer5 Games
          </a>
        </div>
      </main>

      <section className="guide" aria-label="Symptom Bingo Guide and FAQ">
        <h2>How Symptom Bingo &amp; Points Works</h2>
        <p>
          Check off pregnancy symptoms on the 5×5 Bingo board or in the extra symptoms checklist
          below. Every symptom adds points based on how classic the sign is, and completing any row,
          column, or diagonal adds a +{BINGO_LINE_BONUS} point Bingo bonus.
        </p>
        <div className="guide-faq" aria-label="Frequently Asked Questions">
          <h3>Frequently Asked Questions</h3>
          <div className="faq-item">
            <h4 className="faq-q">Does this affect my daily Coffer5 streak?</h4>
            <p className="faq-a">
              No. Are You Pregnant? Symptom Bingo runs independently on /are-you-pregnant so it
              never resets or changes your daily Coffer5 puzzle streaks.
            </p>
          </div>
          <div className="faq-item">
            <h4 className="faq-q">Are my checked symptoms saved if I leave and come back?</h4>
            <p className="faq-a">
              Yes. Every tap saves automatically in your browser local storage, so you can return
              later to check off new symptoms as you notice them.
            </p>
          </div>
          <div className="faq-item">
            <h4 className="faq-q">How do I clear my card and start over?</h4>
            <p className="faq-a">
              Tap Clear &amp; Play Again below the 5×5 board to wipe all checked symptoms back to
              zero while keeping your option to shuffle into a fresh Bingo layout.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

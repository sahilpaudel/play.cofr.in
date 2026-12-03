import { useEffect, useState } from 'react';
import { downloadScorecardPng } from '../lib/shareImage';
import type { ArcadeSummary } from '../lib/storage';

interface DailySummaryModalProps {
  open: boolean;
  summary: ArcadeSummary;
  scorecardText: string;
  onClose: () => void;
  onCopied: (ok: boolean, customMessage?: string) => void;
}

export function DailySummaryModal({
  open,
  summary,
  scorecardText,
  onClose,
  onCopied,
}: DailySummaryModalProps) {
  const [copying, setCopying] = useState(false);

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleCopy = async () => {
    if (copying) return;
    setCopying(true);
    try {
      await navigator.clipboard.writeText(scorecardText);
      onCopied(true);
    } catch {
      onCopied(false);
    } finally {
      setCopying(false);
      onClose();
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: `Daily Arcade #${summary.dayNumber}`,
        text: scorecardText,
      });
      onClose();
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        await handleCopy();
      }
    }
  };

  const handleSaveImage = () => {
    const ok = downloadScorecardPng(summary);
    onCopied(ok, ok ? 'Scorecard image saved.' : 'Could not render scorecard image.');
    onClose();
  };

  const allDoneToday = summary.solvedToday >= 5;

  return (
    <div
      className={`modal${open ? ' show' : ''}`}
      id="summaryModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="summaryModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="dialog dialog-wide">
        <div className="summary-top">
          <span className="summary-pill tabular">
            Game #{summary.dayNumber} · {summary.dateKey}
          </span>
          <span className={`summary-pill tabular${allDoneToday ? ' accent' : ''}`}>
            {summary.solvedToday} / 5 Today
          </span>
        </div>

        <h3 id="summaryModalTitle">
          {allDoneToday ? 'All 5 Games Completed!' : 'Daily Arcade Summary'}
        </h3>
        <p>
          {allDoneToday
            ? `Clean sweep today! Lifetime Sweeps: ${summary.perfectSweeps}. Streak, solve rates, and average scores across all five games.`
            : `Lifetime Sweeps: ${summary.perfectSweeps}. Streak, solve counts, completion rates, and average scores across all five games.`}
        </p>

        <div className="summary-kpis">
          <div className="summary-kpi">
            <small>Streak</small>
            <strong className="tabular">{summary.currentStreak}d</strong>
          </div>
          <div className="summary-kpi">
            <small>Best Streak</small>
            <strong className="tabular">{summary.bestStreak}d</strong>
          </div>
          <div className="summary-kpi">
            <small>Overall Days</small>
            <strong className="tabular">
              {summary.overallCompletedDays}
              <span className="kpi-sub">/{summary.totalTrackedDays}</span>
            </strong>
          </div>
          <div className="summary-kpi">
            <small>Overall %</small>
            <strong className="tabular">{summary.overallCompletionPct}%</strong>
          </div>
        </div>

        <div className="summary-table" role="table" aria-label="Per-game completion summary">
          <div className="summary-row summary-head" role="row">
            <span role="columnheader">Game</span>
            <span role="columnheader">Solved</span>
            <span role="columnheader">Rate</span>
            <span role="columnheader">Average</span>
          </div>

          {summary.games.map((g, idx) => (
            <div className="summary-row" role="row" key={g.id}>
              <span className="summary-game" role="cell">
                <span className="tabular muted-num">0{idx + 1}</span>
                <strong>{g.name}</strong>
                {g.solvedToday ? (
                  <span className="solved-dot" title="Solved today">
                    ✓
                  </span>
                ) : null}
              </span>
              <span className="tabular" role="cell">
                {g.solvedCount}
              </span>
              <span className="summary-rate tabular" role="cell">
                <span>{g.completionPct}%</span>
                <span className="rate-bar" aria-hidden="true">
                  <span
                    className="rate-fill"
                    style={{ width: `${Math.min(100, g.completionPct)}%` }}
                  />
                </span>
              </span>
              <span className="summary-avg tabular" role="cell">
                {g.avgLabel}
              </span>
            </div>
          ))}

          <div className="summary-row summary-overall" role="row">
            <span className="summary-game" role="cell">
              <strong>OVERALL</strong>
              <small className="overall-note">(≥1 game/day)</small>
            </span>
            <span className="tabular" role="cell">
              <strong>{summary.overallCompletedDays}</strong>
            </span>
            <span className="summary-rate tabular" role="cell">
              <strong>{summary.overallCompletionPct}%</strong>
              <span className="rate-bar" aria-hidden="true">
                <span
                  className="rate-fill"
                  style={{ width: `${Math.min(100, summary.overallCompletionPct)}%` }}
                />
              </span>
            </span>
            <span className="summary-avg tabular" role="cell">
              {summary.totalPuzzleWins} Total Wins
            </span>
          </div>
        </div>

        <div className="actions" style={{ marginTop: 14 }}>
          <button type="button" className="btn" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn" onClick={handleSaveImage}>
            Save Image
          </button>
          {canNativeShare ? (
            <button type="button" className="btn primary" onClick={handleNativeShare}>
              Share
            </button>
          ) : null}
          <button
            type="button"
            className={`btn${canNativeShare ? '' : ' primary'}`}
            onClick={handleCopy}
            disabled={copying}
          >
            Copy Scorecard
          </button>
        </div>
      </div>
    </div>
  );
}

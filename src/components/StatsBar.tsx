interface StatsBarProps {
  solvedToday: number;
  currentStreak: number;
  bestStreak: number;
  lifetimeWins: number;
  onOpenSummary: () => void;
}

export function StatsBar({
  solvedToday,
  currentStreak,
  bestStreak,
  lifetimeWins,
  onOpenSummary,
}: StatsBarProps) {
  return (
    <section className="stats-section" aria-label="Your stats">
      <div className="stats">
        <div className="stat">
          <small>Solved today</small>
          <strong className="tabular">{solvedToday} / 5</strong>
        </div>
        <div className="stat">
          <small>Current streak</small>
          <strong className="tabular">{currentStreak}d</strong>
        </div>
        <div className="stat">
          <small>Best streak</small>
          <strong className="tabular">{bestStreak}d</strong>
        </div>
        <div className="stat">
          <small>Total wins</small>
          <strong className="tabular">{lifetimeWins}</strong>
        </div>
      </div>
      <div className="stats-footer">
        <button type="button" className="summary-trigger" onClick={onOpenSummary}>
          View Performance Summary &amp; Averages →
        </button>
      </div>
    </section>
  );
}

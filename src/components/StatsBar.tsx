interface StatsBarProps {
  solvedToday: number;
  currentStreak: number;
  bestStreak: number;
  lifetimeWins: number;
}

export function StatsBar({
  solvedToday,
  currentStreak,
  bestStreak,
  lifetimeWins,
}: StatsBarProps) {
  return (
    <section className="stats" aria-label="Your stats">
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
    </section>
  );
}

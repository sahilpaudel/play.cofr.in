import { GAMES } from '../lib/gamesMeta';

interface AboutPageProps {
  onPlayGame: (idx?: number) => void;
}

const FULL_RULES = [
  {
    badge: '01 / 05',
    title: 'CHAIN',
    body: 'Transform the starting 4-letter word into the target word one letter at a time. Every step must be a valid 4-letter word, and you must avoid today’s three poisoned letters.',
  },
  {
    badge: '02 / 05',
    title: 'FUSE',
    body: 'Combine two prompt words into a single mashup where the end of Word A naturally overlaps with the start of Word B.',
  },
  {
    badge: '03 / 05',
    title: 'SLICE',
    body: 'Rotate 2×2 quadrants clockwise until all four rows form valid 4-letter words. There is no move cap—every rotation is counted so you can aim for your lowest rotation milestone.',
  },
  {
    badge: '04 / 05',
    title: 'ECHO',
    body: 'Start with 500 points and crack today’s mystery concept using as few clues as possible. Unlock extra clues only if you need them.',
  },
  {
    badge: '05 / 05',
    title: 'PULSE',
    body: 'Watch the contracting ring and tap or press Space when it lines up with the target circle across five rounds—including two blind beat rounds.',
  },
];

export function AboutPage({ onPlayGame }: AboutPageProps) {
  return (
    <main className="about-card">
      <h1>About Daily Arcade &amp; How to Play</h1>
      <p className="about-lead">
        Five free daily puzzle games and streak challenges starting from Game #1 (Dec 1, 2026),
        resetting every day at 12:00 AM local time.
      </p>

      <div className="rule-item">
        <div className="rule-head">
          <span className="rule-badge">STREAKS</span>
          <strong>Daily Streaks, Completion Rates &amp; Sweeps</strong>
        </div>
        <p>
          Solving at least one daily puzzle keeps your active streak alive and counts that day toward
          your overall completion rate. Finishing all five games in a single day awards a Clean
          Sweep, and your summary tracks lifetime wins and average performance per game.
        </p>
      </div>

      {FULL_RULES.map((rule, idx) => (
        <div className="rule-item" key={rule.title}>
          <div className="rule-head">
            <span className="rule-badge">{rule.badge}</span>
            <strong>{rule.title}</strong>
          </div>
          <p>{rule.body}</p>
          <div style={{ marginTop: 8 }}>
            <a
              href={`/${GAMES[idx].id}`}
              className="btn"
              style={{ minHeight: 34, padding: '5px 12px', fontSize: 12, textDecoration: 'none' }}
              onClick={(e) => {
                e.preventDefault();
                onPlayGame(idx);
              }}
            >
              Play {GAMES[idx].name} →
            </a>
          </div>
        </div>
      ))}

      <div className="actions" style={{ marginTop: 18 }}>
        <a
          href="/"
          className="btn primary"
          style={{ textDecoration: 'none' }}
          onClick={(e) => {
            e.preventDefault();
            onPlayGame();
          }}
        >
          Back to Today’s Games
        </a>
      </div>
    </main>
  );
}

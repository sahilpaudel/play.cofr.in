import { GAMES } from '../lib/gamesMeta';

interface HowToPlayProps {
  onSelectGame: (idx: number) => void;
  onNavigateAbout: () => void;
}

export function HowToPlay({ onSelectGame, onNavigateAbout }: HowToPlayProps) {
  return (
    <section className="guide" aria-label="How to play">
      <div className="guide-head">
        <h2>How to Play</h2>
        <a
          className="guide-more"
          href="/about"
          onClick={(e) => {
            e.preventDefault();
            onNavigateAbout();
          }}
        >
          Full Rules &amp; About →
        </a>
      </div>
      <p>
        Coffer5 is a free daily arcade of five puzzle games and streak games resetting at midnight.
        Solve at least one puzzle a day to keep your streak alive, or finish all five for a clean
        sweep.
      </p>
      <ul>
        <li>
          <a
            href={`/${GAMES[0].id}`}
            className="guide-game-link"
            onClick={(e) => {
              e.preventDefault();
              onSelectGame(0);
            }}
          >
            CHAIN
          </a>
          : Change one letter per step from the start word to the target word without using today’s
          three poisoned letters.
        </li>
        <li>
          <a
            href={`/${GAMES[1].id}`}
            className="guide-game-link"
            onClick={(e) => {
              e.preventDefault();
              onSelectGame(1);
            }}
          >
            FUSE
          </a>
          : Combine two clue words into a single mashup where the end of Word A starts Word B.
        </li>
        <li>
          <a
            href={`/${GAMES[2].id}`}
            className="guide-game-link"
            onClick={(e) => {
              e.preventDefault();
              onSelectGame(2);
            }}
          >
            SLICE
          </a>
          : Rotate 2×2 quadrants clockwise to align four 4-letter rows; your total rotations are
          tracked as your score milestone.
        </li>
        <li>
          <a
            href={`/${GAMES[3].id}`}
            className="guide-game-link"
            onClick={(e) => {
              e.preventDefault();
              onSelectGame(3);
            }}
          >
            ECHO
          </a>
          : Start with 500 points and unlock extra clues only when you need them to name today’s
          mystery concept.
        </li>
        <li>
          <a
            href={`/${GAMES[4].id}`}
            className="guide-game-link"
            onClick={(e) => {
              e.preventDefault();
              onSelectGame(4);
            }}
          >
            PULSE
          </a>
          : Tap or press <code>Space</code> when the contracting ring hits the target circle across
          five rounds, including two blind rounds.
        </li>
      </ul>
      <div className="guide-faq" aria-label="Frequently Asked Questions">
        <h3>Frequently Asked Questions</h3>
        <div className="faq-item">
          <h4 className="faq-q">What is Coffer5?</h4>
          <p className="faq-a">
            Coffer5 is a free daily arcade of five bite-sized puzzle games (CHAIN, FUSE, SLICE,
            ECHO, and PULSE) playable in your browser on desktop or mobile.
          </p>
        </div>
        <div className="faq-item">
          <h4 className="faq-q">When do puzzles reset and how do streaks work?</h4>
          <p className="faq-a">
            All five puzzles refresh at midnight in your local time zone. Complete at least one game
            to keep your daily streak alive, or finish all five for a Clean Sweep.
          </p>
        </div>
        <div className="faq-item">
          <h4 className="faq-q">Do I need an account to play?</h4>
          <p className="faq-a">
            No sign-up or download is needed. Your streaks, scores, and daily progress are saved
            locally on your device.
          </p>
        </div>
      </div>
    </section>
  );
}

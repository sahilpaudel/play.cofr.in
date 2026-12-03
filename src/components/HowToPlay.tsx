interface HowToPlayProps {
  onNavigateAbout: () => void;
}

export function HowToPlay({ onNavigateAbout }: HowToPlayProps) {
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
      <p>New challenges arrive every day at midnight across five quick games.</p>
      <ul>
        <li>
          <strong>CHAIN:</strong> Change one letter per step from the start word to the target word
          without using today’s three poisoned letters.
        </li>
        <li>
          <strong>FUSE:</strong> Combine two clue words into a single mashup where the end of Word A
          starts Word B.
        </li>
        <li>
          <strong>SLICE:</strong> Rotate 2×2 quadrants clockwise to align four 4-letter rows—your
          total rotations are tracked as your score milestone.
        </li>
        <li>
          <strong>ECHO:</strong> Start with 500 points and unlock extra clues only when you need
          them to name today’s mystery concept.
        </li>
        <li>
          <strong>PULSE:</strong> Tap or press <code>Space</code> when the contracting ring hits the
          target circle across five rounds, including two blind rounds.
        </li>
      </ul>
    </section>
  );
}

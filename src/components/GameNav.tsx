import type { DayGamesRecord } from '../types/arcade';
import { GAMES } from '../lib/gamesMeta';

interface GameNavProps {
  activeGameIdx: number;
  dayGames: DayGamesRecord;
  onSelectGame: (idx: number) => void;
}

export function GameNav({ activeGameIdx, dayGames, onSelectGame }: GameNavProps) {
  return (
    <div className="nav-wrap">
      <nav className="nav" aria-label="Daily games">
        {GAMES.map((g, idx) => {
          const isSolved = Boolean(dayGames[g.id]?.solved);
          const isActive = idx === activeGameIdx;
          const cls = `${isActive ? 'active ' : ''}${isSolved ? 'solved' : ''}`.trim();
          return (
            <a
              key={g.id}
              href={`/${g.id}`}
              className={cls}
              onClick={(e) => {
                e.preventDefault();
                onSelectGame(idx);
              }}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="tabular">0{idx + 1}</span>
              <span>{g.name}</span>
              {isSolved ? <span>✓</span> : null}
            </a>
          );
        })}
      </nav>
    </div>
  );
}

import type { ThemeMode } from '../hooks/useTheme';

interface HeaderProps {
  dayNumber: number;
  dateKey: string;
  countdown: string;
  theme: ThemeMode;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onToggleTheme: () => void;
  isAboutPage?: boolean;
  onNavigateAbout: () => void;
  onNavigateHome: () => void;
}

export function Header({
  dayNumber,
  dateKey,
  countdown,
  theme,
  soundEnabled,
  onToggleSound,
  onToggleTheme,
  isAboutPage = false,
  onNavigateAbout,
  onNavigateHome,
}: HeaderProps) {
  return (
    <header className="arcade-header">
      <a
        className="brand"
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onNavigateHome();
        }}
      >
        <span className="mark">C</span>
        <span>Daily Arcade</span>
        <span className="brand-sub">play.cofr.in</span>
      </a>
      <div className="header-right">
        <span className="meta-pill tabular">Game #{dayNumber}</span>
        <span className="meta-pill tabular">{dateKey}</span>
        <span className="meta-pill tabular">Next: {countdown}</span>
        {isAboutPage ? (
          <a
            className="header-link"
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
          >
            Play Today
          </a>
        ) : (
          <a
            className="header-link"
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              onNavigateAbout();
            }}
          >
            About
          </a>
        )}
        <button
          type="button"
          className="theme-btn"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          title={soundEnabled ? 'Sound On' : 'Sound Off'}
        >
          {soundEnabled ? '🔊' : '🔇'}
        </button>
        <button
          type="button"
          className="theme-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          ◐ {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </div>
    </header>
  );
}

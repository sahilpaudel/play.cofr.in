import type { ThemeMode } from '../hooks/useTheme';

interface HeaderProps {
  dateKey: string;
  countdown: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  isAboutPage?: boolean;
  onNavigateAbout: () => void;
  onNavigateHome: () => void;
}

export function Header({
  dateKey,
  countdown,
  theme,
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
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          ◐ {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </div>
    </header>
  );
}

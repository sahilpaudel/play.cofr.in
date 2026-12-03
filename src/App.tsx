import { useCallback, useEffect, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { GameNav } from './components/GameNav';
import { Header } from './components/Header';
import { HowToPlay } from './components/HowToPlay';
import { ShareModal } from './components/ShareModal';
import { StatsBar } from './components/StatsBar';
import { ChainGame } from './games/chain/ChainGame';
import { EchoGame } from './games/echo/EchoGame';
import { FuseGame } from './games/fuse/FuseGame';
import { PulseGame } from './games/pulse/PulseGame';
import { SliceGame } from './games/slice/SliceGame';
import { useArcadeStore } from './hooks/useArcadeStore';
import { useDailyClock } from './hooks/useDailyClock';
import { useTheme } from './hooks/useTheme';
import { trackGameMetric } from './lib/analytics';
import { GAMES, getGameIndexFromSearch } from './lib/gamesMeta';
import { syncSeoForAbout, syncSeoForGame } from './lib/seo';
import type { MessageTone, StatusMessage } from './types/arcade';

interface AppProps {
  initialPage?: 'arcade' | 'about';
}

function detectPageFromLocation(fallback: 'arcade' | 'about'): 'arcade' | 'about' {
  if (typeof window === 'undefined') return fallback;
  const path = window.location.pathname.toLowerCase();
  if (path === '/about' || path === '/about.html') return 'about';
  return fallback;
}

export function App({ initialPage = 'arcade' }: AppProps) {
  const { theme, toggleTheme } = useTheme();
  const { now, dateKey, dayIndex, countdown } = useDailyClock();
  const { stats, scorecardText, getGameSaved, updateGameProgress, markSolved } = useArcadeStore(
    dateKey,
    now,
  );

  const [page, setPage] = useState<'arcade' | 'about'>(() =>
    detectPageFromLocation(initialPage),
  );
  const [activeGameIdx, setActiveGameIdx] = useState<number>(() =>
    getGameIndexFromSearch(typeof window !== 'undefined' ? window.location.search : ''),
  );
  const [message, setMessageState] = useState<StatusMessage>({ text: '', tone: '' });
  const [shareOpen, setShareOpen] = useState(false);

  const setMessage = useCallback((text: string, tone: MessageTone = '') => {
    setMessageState({ text: text || '', tone });
  }, []);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname.toLowerCase();
      if (path === '/about' || path === '/about.html') {
        setPage('about');
      } else {
        setPage('arcade');
        setActiveGameIdx(getGameIndexFromSearch(window.location.search));
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sync SEO meta tags & track active game view
  useEffect(() => {
    if (page === 'about') {
      syncSeoForAbout();
      return;
    }
    const clampedIdx = ((activeGameIdx % GAMES.length) + GAMES.length) % GAMES.length;
    syncSeoForGame(clampedIdx, true);
    const g = GAMES[clampedIdx];
    trackGameMetric('game_played', g.id, dateKey, { gameIndex: clampedIdx + 1 });
  }, [page, activeGameIdx, dateKey]);

  const handleSelectGame = useCallback((idx: number) => {
    const nextIdx = ((idx % GAMES.length) + GAMES.length) % GAMES.length;
    setPage('arcade');
    setActiveGameIdx(nextIdx);
    setMessageState({ text: '', tone: '' });
  }, []);

  const handleNavigateAbout = useCallback(() => {
    setPage('about');
    try {
      if (window.location.pathname !== '/about') {
        window.history.pushState(null, '', '/about');
      }
    } catch {
      // Ignore history restrictions
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateHome = useCallback((gameIdx = 0) => {
    const nextIdx = ((gameIdx % GAMES.length) + GAMES.length) % GAMES.length;
    setPage('arcade');
    setActiveGameIdx(nextIdx);
    setMessageState({ text: '', tone: '' });
    try {
      const nextUrl = nextIdx === 0 ? '/' : `/?game=${GAMES[nextIdx].id}`;
      window.history.pushState(null, '', nextUrl);
    } catch {
      // Ignore history restrictions
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeGame = GAMES[activeGameIdx] || GAMES[0];

  return (
    <>
      <div className="page-frame">
        <aside className="ad-slot ad-rail" id="adRailLeft" aria-label="Advertisement" />

        <div className="main-col">
          <div
            className="ad-slot ad-banner"
            id="adTopBanner"
            aria-label="Advertisement"
            style={{ marginBottom: 12 }}
          />

          <Header
            dateKey={dateKey}
            countdown={countdown}
            theme={theme}
            onToggleTheme={toggleTheme}
            isAboutPage={page === 'about'}
            onNavigateAbout={handleNavigateAbout}
            onNavigateHome={() => handleNavigateHome(0)}
          />

          {page === 'about' ? (
            <AboutPage onPlayGame={(idx) => handleNavigateHome(idx)} />
          ) : (
            <>
              <section className="hero">
                <h1>Five daily brain games.</h1>
                <p>
                  Fresh puzzles every day. Pick a game, build your streak, and share your score.
                </p>
              </section>

              <GameNav
                activeGameIdx={activeGameIdx}
                dayGames={stats.dayGames}
                onSelectGame={handleSelectGame}
              />

              <main className="card">
                <div className="game-head">
                  <div>
                    <h2>{activeGame.name}</h2>
                    <p>{activeGame.desc}</p>
                  </div>
                  <span className="badge tabular">GAME 0{activeGameIdx + 1} / 05</span>
                </div>

                {activeGame.id === 'chain' ? (
                  <ChainGame
                    key={`chain-${dateKey}`}
                    dayIndex={dayIndex}
                    saved={getGameSaved('chain')}
                    modalOpen={shareOpen}
                    onSaveProgress={(next) => updateGameProgress('chain', () => next)}
                    onSolve={(summary, detailLine, chain) =>
                      markSolved('chain', summary, detailLine, { chain })
                    }
                    onOpenShare={() => setShareOpen(true)}
                    setMessage={setMessage}
                  />
                ) : null}

                {activeGame.id === 'fuse' ? (
                  <FuseGame
                    key={`fuse-${dateKey}`}
                    dayIndex={dayIndex}
                    saved={getGameSaved('fuse')}
                    onSaveProgress={(next) => updateGameProgress('fuse', () => next)}
                    onSolve={(summary, detailLine, attempts) =>
                      markSolved('fuse', summary, detailLine, { attempts })
                    }
                    onOpenShare={() => setShareOpen(true)}
                    setMessage={setMessage}
                  />
                ) : null}

                {activeGame.id === 'slice' ? (
                  <SliceGame
                    key={`slice-${dateKey}`}
                    dayIndex={dayIndex}
                    saved={getGameSaved('slice')}
                    onSaveProgress={(next) => updateGameProgress('slice', () => next)}
                    onSolve={(summary, detailLine, moves) =>
                      markSolved('slice', summary, detailLine, { moves })
                    }
                    onOpenShare={() => setShareOpen(true)}
                    setMessage={setMessage}
                  />
                ) : null}

                {activeGame.id === 'echo' ? (
                  <EchoGame
                    key={`echo-${dateKey}`}
                    dayIndex={dayIndex}
                    saved={getGameSaved('echo')}
                    onSaveProgress={(next) => updateGameProgress('echo', () => next)}
                    onSolve={(summary, detailLine, revealed, points) =>
                      markSolved('echo', summary, detailLine, { revealed, points })
                    }
                    onOpenShare={() => setShareOpen(true)}
                    setMessage={setMessage}
                  />
                ) : null}

                {activeGame.id === 'pulse' ? (
                  <PulseGame
                    key={`pulse-${dateKey}`}
                    dateKey={dateKey}
                    saved={getGameSaved('pulse')}
                    modalOpen={shareOpen}
                    onSolve={(summary, detailLine, scores) =>
                      markSolved('pulse', summary, detailLine, { scores })
                    }
                    onOpenShare={() => setShareOpen(true)}
                    setMessage={setMessage}
                  />
                ) : null}

                <div
                  className={`message${message.tone ? ` ${message.tone}` : ''}`}
                  aria-live="polite"
                >
                  {message.text}
                </div>
              </main>

              <StatsBar
                solvedToday={stats.solvedToday}
                currentStreak={stats.currentStreak}
                bestStreak={stats.bestStreak}
                lifetimeWins={stats.lifetimeWins}
              />

              <HowToPlay onNavigateAbout={handleNavigateAbout} />
            </>
          )}

          <div
            className="ad-slot ad-banner"
            id="adBottomBanner"
            aria-label="Advertisement"
            style={{ marginTop: 14 }}
          />

          <footer className="arcade-footer">
            {page === 'about' ? (
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigateHome(0);
                }}
              >
                Back to Games
              </a>
            ) : (
              <a
                href="/about"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigateAbout();
                }}
              >
                About &amp; Rules
              </a>
            )}
            <br />© 2026 Coffer (cofr.in). All rights reserved.
          </footer>
        </div>

        <aside className="ad-slot ad-rail" id="adRailRight" aria-label="Advertisement" />
      </div>

      <ShareModal
        open={shareOpen}
        scorecardText={scorecardText}
        onClose={() => setShareOpen(false)}
        onCopied={(ok) =>
          setMessage(
            ok ? 'Scorecard copied to clipboard.' : 'Select and copy the scorecard text above.',
            ok ? 'good' : 'warn',
          )
        }
      />
    </>
  );
}

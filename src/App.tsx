import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AdSlot } from './components/AdSlot';
import { DailySummaryModal } from './components/DailySummaryModal';
import { GameNav } from './components/GameNav';
import { Header } from './components/Header';
import { HowToPlay } from './components/HowToPlay';
import { ShareModal } from './components/ShareModal';
import { StatsBar } from './components/StatsBar';
import { ChainGame } from './games/chain/ChainGame';
import { useArcadeStore } from './hooks/useArcadeStore';
import { useDailyClock } from './hooks/useDailyClock';
import { useSoundPreference } from './hooks/useSoundPreference';
import { useTheme } from './hooks/useTheme';
import { trackGameMetric } from './lib/analytics';
import { playFeedback } from './lib/feedback';
import { GAMES, getGameIndexFromSearch } from './lib/gamesMeta';
import { isRootHubLocation, syncSeoForAbout, syncSeoForGame, syncSeoForHome, syncSeoForPregnant } from './lib/seo';
import type { MessageTone, StatusMessage } from './types/arcade';

const AboutPage = lazy(() =>
  import('./components/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const PregnantBingo = lazy(() =>
  import('./games/pregnant/PregnantBingo').then((m) => ({ default: m.PregnantBingo })),
);
const FuseGame = lazy(() =>
  import('./games/fuse/FuseGame').then((m) => ({ default: m.FuseGame })),
);
const SliceGame = lazy(() =>
  import('./games/slice/SliceGame').then((m) => ({ default: m.SliceGame })),
);
const EchoGame = lazy(() =>
  import('./games/echo/EchoGame').then((m) => ({ default: m.EchoGame })),
);
const PulseGame = lazy(() =>
  import('./games/pulse/PulseGame').then((m) => ({ default: m.PulseGame })),
);

interface AppProps {
  initialPage?: 'arcade' | 'about' | 'pregnant';
  initialGameIdx?: number;
}

function detectPageFromLocation(
  fallback: 'arcade' | 'about' | 'pregnant',
): 'arcade' | 'about' | 'pregnant' {
  if (typeof window === 'undefined') return fallback;
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  if (path === '/about' || path === '/about.html') return 'about';
  if (path === '/are-you-pregnant' || path === '/are-you-pregnant.html') return 'pregnant';
  return fallback;
}

function detectGameIndexFromLocation(fallbackIdx?: number): number {
  if (typeof window === 'undefined') return fallbackIdx ?? 0;
  const path = window.location.pathname
    .toLowerCase()
    .replace(/\.html$/, '')
    .replace(/^\/+|\/+$/g, '');
  const pathIdx = GAMES.findIndex((g) => g.id === path);
  if (pathIdx >= 0) return pathIdx;
  const searchIdx = getGameIndexFromSearch(window.location.search);
  if (window.location.search.includes('game=')) return searchIdx;
  return fallbackIdx ?? 0;
}

export function App({ initialPage = 'arcade', initialGameIdx }: AppProps) {
  const { theme, toggleTheme } = useTheme();
  const { soundEnabled, toggleSound } = useSoundPreference();
  const { now, dateKey, dayIndex, dayNumber, countdown } = useDailyClock();
  const { stats, summary, scorecardText, getGameSaved, updateGameProgress, markSolved } =
    useArcadeStore(dateKey, now);

  const [page, setPage] = useState<'arcade' | 'about' | 'pregnant'>(() =>
    detectPageFromLocation(initialPage),
  );
  const [activeGameIdx, setActiveGameIdx] = useState<number>(() =>
    detectGameIndexFromLocation(initialGameIdx),
  );
  const [isHomeHub, setIsHomeHub] = useState<boolean>(() => isRootHubLocation());
  const [message, setMessageState] = useState<StatusMessage>({ text: '', tone: '' });
  const [shareOpen, setShareOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const prevSolvedRef = useRef<{ dateKey: string; count: number }>({
    dateKey,
    count: stats.solvedToday,
  });

  // Automatically open summary popup when all 5 games for today are completed
  useEffect(() => {
    const prev = prevSolvedRef.current;
    if (prev.dateKey !== dateKey) {
      prevSolvedRef.current = { dateKey, count: stats.solvedToday };
      return;
    }
    if (prev.count < 5 && stats.solvedToday === 5) {
      prevSolvedRef.current = { dateKey, count: stats.solvedToday };
      const timer = window.setTimeout(() => {
        playFeedback('sweep');
        setShareOpen(false);
        setSummaryOpen(true);
      }, 420);
      return () => window.clearTimeout(timer);
    }
    prevSolvedRef.current = { dateKey, count: stats.solvedToday };
  }, [dateKey, stats.solvedToday]);

  const anyModalOpen = shareOpen || summaryOpen;

  const setMessage = useCallback((text: string, tone: MessageTone = '') => {
    setMessageState({ text: text || '', tone });
  }, []);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      if (path === '/about' || path === '/about.html') {
        setPage('about');
        setIsHomeHub(false);
      } else if (path === '/are-you-pregnant' || path === '/are-you-pregnant.html') {
        setPage('pregnant');
        setIsHomeHub(false);
      } else {
        setPage('arcade');
        setActiveGameIdx(detectGameIndexFromLocation(0));
        setIsHomeHub(isRootHubLocation());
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
    if (page === 'pregnant') {
      syncSeoForPregnant();
      return;
    }
    const clampedIdx = ((activeGameIdx % GAMES.length) + GAMES.length) % GAMES.length;
    if (isHomeHub && clampedIdx === 0) {
      syncSeoForHome();
    } else {
      syncSeoForGame(clampedIdx, true);
    }
    const g = GAMES[clampedIdx];
    trackGameMetric('game_played', g.id, dateKey, { gameIndex: clampedIdx + 1 });
  }, [page, activeGameIdx, isHomeHub, dateKey]);

  const handleSelectGame = useCallback((idx: number) => {
    const nextIdx = ((idx % GAMES.length) + GAMES.length) % GAMES.length;
    setPage('arcade');
    setIsHomeHub(false);
    setActiveGameIdx(nextIdx);
    setMessageState({ text: '', tone: '' });
    try {
      const nextUrl = `/${GAMES[nextIdx].id}`;
      if (window.location.pathname !== nextUrl) {
        window.history.pushState(null, '', nextUrl);
      }
    } catch {
      // Ignore history restrictions
    }
  }, []);

  const handleNavigateAbout = useCallback(() => {
    setPage('about');
    setIsHomeHub(false);
    try {
      if (window.location.pathname !== '/about') {
        window.history.pushState(null, '', '/about');
      }
    } catch {
      // Ignore history restrictions
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigatePregnant = useCallback(() => {
    setPage('pregnant');
    setIsHomeHub(false);
    try {
      if (window.location.pathname !== '/are-you-pregnant') {
        window.history.pushState(null, '', '/are-you-pregnant');
      }
    } catch {
      // Ignore history restrictions
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateHome = useCallback((gameIdx?: number) => {
    const goHub = typeof gameIdx !== 'number';
    const nextIdx = goHub ? 0 : ((gameIdx % GAMES.length) + GAMES.length) % GAMES.length;
    setPage('arcade');
    setIsHomeHub(goHub);
    setActiveGameIdx(nextIdx);
    setMessageState({ text: '', tone: '' });
    try {
      const nextUrl = goHub ? '/' : `/${GAMES[nextIdx].id}`;
      window.history.pushState(null, '', nextUrl);
    } catch {
      // Ignore history restrictions
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeGame = GAMES[activeGameIdx] || GAMES[0];
  const isActiveSolved = Boolean(stats.dayGames[activeGame.id]?.solved);
  const nextUnsolvedIdx = (() => {
    for (let offset = 1; offset < GAMES.length; offset++) {
      const idx = (activeGameIdx + offset) % GAMES.length;
      if (!stats.dayGames[GAMES[idx].id]?.solved) return idx;
    }
    return -1;
  })();

  return (
    <>
      <div className="page-frame">
        <AdSlot id="adRailLeft" variant="rail" slotId={import.meta.env.VITE_ADSENSE_SLOT_LEFT} />

        <div className="main-col">
          <AdSlot
            id="adTopBanner"
            variant="banner"
            slotId={import.meta.env.VITE_ADSENSE_SLOT_TOP}
            style={{ marginBottom: 12 }}
          />

          <Header
            dayNumber={dayNumber}
            dateKey={dateKey}
            countdown={countdown}
            theme={theme}
            soundEnabled={soundEnabled}
            onToggleSound={toggleSound}
            onToggleTheme={toggleTheme}
            isAboutPage={page === 'about' || page === 'pregnant'}
            onNavigateAbout={handleNavigateAbout}
            onNavigateHome={() => handleNavigateHome()}
          />

          {page === 'about' ? (
            <Suspense fallback={<div className="card playarea">Loading…</div>}>
              <AboutPage onPlayGame={(idx) => handleNavigateHome(idx)} />
            </Suspense>
          ) : page === 'pregnant' ? (
            <Suspense fallback={<div className="card playarea">Loading…</div>}>
              <PregnantBingo onBackToArcade={() => handleNavigateHome(0)} />
            </Suspense>
          ) : (
            <>
              <section className="hero">
                <h1>
                  {isHomeHub
                    ? 'Coffer5 - Daily Puzzle & Streak Games'
                    : `${activeGame.name}: ${activeGame.headline}`}
                </h1>
                <p>
                  {isHomeHub
                    ? 'Five free daily brain games in the Coffer5 Daily Arcade. Pick a puzzle, build your streak, and share your score.'
                    : activeGame.desc}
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
                  <span className="badge tabular">
                    #{dayNumber} · 0{activeGameIdx + 1} / 05
                  </span>
                </div>

                <Suspense fallback={<div className="playarea">Loading puzzle…</div>}>
                  {activeGame.id === 'chain' ? (
                    <ChainGame
                      key={`chain-${dateKey}`}
                      dayIndex={dayIndex}
                      saved={getGameSaved('chain')}
                      modalOpen={anyModalOpen}
                      onSaveProgress={(next) => updateGameProgress('chain', () => next)}
                      onSolve={(summary, detailLine, chain) =>
                        markSolved('chain', summary, detailLine, {
                          chain,
                          steps: Math.max(1, chain.length - 1),
                        })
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
                        markSolved('slice', summary, detailLine, { moves, board: undefined })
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
                      modalOpen={anyModalOpen}
                      onSolve={(summary, detailLine, scores) => {
                        const avg =
                          scores.length > 0
                            ? Math.round(
                                (scores.reduce((sum, s) => sum + s, 0) / scores.length) * 10,
                              ) / 10
                            : 0;
                        markSolved('pulse', summary, detailLine, { scores, avg });
                      }}
                      onOpenShare={() => setShareOpen(true)}
                      setMessage={setMessage}
                    />
                  ) : null}
                </Suspense>

                <div
                  className={`message${message.tone ? ` ${message.tone}` : ''}`}
                  aria-live="polite"
                >
                  {message.text}
                </div>

                {isActiveSolved && nextUnsolvedIdx >= 0 ? (
                  <div className="next-game-row">
                    <button
                      type="button"
                      className="btn primary"
                      onClick={() => handleSelectGame(nextUnsolvedIdx)}
                    >
                      Next Unsolved: {GAMES[nextUnsolvedIdx].name} →
                    </button>
                  </div>
                ) : null}
              </main>

              <StatsBar
                solvedToday={stats.solvedToday}
                currentStreak={stats.currentStreak}
                bestStreak={stats.bestStreak}
                lifetimeWins={stats.lifetimeWins}
                onOpenSummary={() => setSummaryOpen(true)}
              />

              <HowToPlay onSelectGame={handleSelectGame} onNavigateAbout={handleNavigateAbout} />

              <aside className="bonus-strip" aria-label="Bonus Bingo Mode">
                <div className="bonus-strip-text">
                  <strong>Bonus Free Play:</strong> Try{' '}
                  <a
                    href="/are-you-pregnant"
                    className="guide-game-link"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigatePregnant();
                    }}
                  >
                    Are You Pregnant? Symptom Bingo
                  </a>{' '}
                  (40 symptoms, points &amp; replay anytime).
                </div>
                <a
                  href="/are-you-pregnant"
                  className="btn"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigatePregnant();
                  }}
                >
                  Open Symptom Bingo →
                </a>
              </aside>
            </>
          )}

          <AdSlot
            id="adBottomBanner"
            variant="banner"
            slotId={import.meta.env.VITE_ADSENSE_SLOT_BOTTOM}
            style={{ marginTop: 14 }}
          />

          <footer className="arcade-footer">
            {page !== 'arcade' ? (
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
            {' · '}
            <a
              href="/are-you-pregnant"
              onClick={(e) => {
                e.preventDefault();
                handleNavigatePregnant();
              }}
            >
              Symptom Bingo
            </a>
            <br />© 2026 Coffer (cofr.in). All rights reserved.
          </footer>
        </div>

        <AdSlot id="adRailRight" variant="rail" slotId={import.meta.env.VITE_ADSENSE_SLOT_RIGHT} />
      </div>

      <ShareModal
        open={shareOpen}
        scorecardText={scorecardText}
        summary={summary}
        onClose={() => setShareOpen(false)}
        onCopied={(ok, customMessage) =>
          setMessage(
            customMessage ||
              (ok ? 'Scorecard copied to clipboard.' : 'Select and copy the scorecard text above.'),
            ok ? 'good' : 'warn',
          )
        }
      />

      <DailySummaryModal
        open={summaryOpen}
        summary={summary}
        scorecardText={scorecardText}
        onClose={() => setSummaryOpen(false)}
        onCopied={(ok, customMessage) =>
          setMessage(
            customMessage ||
              (ok ? 'Scorecard copied to clipboard.' : 'Select and copy the scorecard text above.'),
            ok ? 'good' : 'warn',
          )
        }
      />
    </>
  );
}

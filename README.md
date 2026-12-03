# Daily Arcade (`play.cofr.in`)

[![Live Site](https://img.shields.io/badge/Live-play.cofr.in-0f766e?style=flat-square)](https://play.cofr.in/)
[![License](https://img.shields.io/badge/Copyright-Coffer%20(cofr.in)-475569?style=flat-square)](https://play.cofr.in/about)

> Five fresh daily brain games—**CHAIN**, **FUSE**, **SLICE**, **ECHO**, and **PULSE**—built as a modular React + TypeScript application that runs autonomously for 5+ years (`1,826` days) with zero manual data updates.

---

## 🎮 Daily Games

|   #    | Game      | Quick Link                                        | How to Play                                                  |
| :----: | :-------- | :------------------------------------------------ | :----------------------------------------------------------- |
| **01** | **CHAIN** | [`?game=chain`](https://play.cofr.in/?game=chain) | Morph one letter per step from the start word to the target word while avoiding today’s three poisoned letters. Guaranteed solvable via BFS graph verification. |
| **02** | **FUSE**  | [`?game=fuse`](https://play.cofr.in/?game=fuse)   | Combine two clue words into a single mashup where the end of Word A naturally overlaps with the start of Word B. |
| **03** | **SLICE** | [`?game=slice`](https://play.cofr.in/?game=slice) | Rotate two scrambled `2×2` quadrants clockwise in 3 moves or fewer to align four 4-letter rows. |
| **04** | **ECHO**  | [`?game=echo`](https://play.cofr.in/?game=echo)   | Start with **500 points** and unlock extra clues only when needed to name today’s mystery concept. |
| **05** | **PULSE** | [`?game=pulse`](https://play.cofr.in/?game=pulse) | Tap or press `Space` when the pulsing ring hits the target circle across five rounds, including two blind rounds. |

---

## ✨ Highlights

- **5-Year Autonomous Puzzles (1,826 Days):** Deterministic daily engines, verified BFS word ladders, 2,500+ natural overlapping mashups, verified 4×4 rotation grids, and a multi-pack ECHO bank keep puzzles fresh through 2030 and beyond without adding data.
- **Midnight Local Reset:** Fresh puzzles unlock automatically every day at `12:00 AM` local time with live countdown and automatic midnight rollover.
- **Zero-Friction Play:** No sign-ups, accounts, or backend setup—progress, streaks, and lifetime wins persist cleanly in `localStorage`.
- **Light & Dark Themes:** Matches system preference with a persistent manual theme toggle in the header.

---

## 📁 Project Structure

```text
play.cofr.in/
├── index.html                  # Main SPA entry
├── about.html                  # /about multi-page entry for HTTP 200 on GitHub Pages
├── public/                     # Static assets copied to dist/ (CNAME, robots.txt, sitemap.xml)
├── src/
│   ├── App.tsx                 # Top-level arcade shell & routing
│   ├── components/             # Header, GameNav, StatsBar, HowToPlay, ShareModal, AboutPage
│   ├── data/                   # 4-letter dictionary, FUSE word parts, ECHO concept packs
│   ├── games/                  # Modular game engines & React components (chain, fuse, slice, echo, pulse)
│   ├── hooks/                  # useTheme, useDailyClock, useArcadeStore
│   ├── lib/                    # Date math, deterministic RNG, storage, SEO, analytics
│   └── styles/                 # Unified responsive light/dark CSS
├── tests/
│   └── fiveYearAudit.test.ts   # Automated verification across all 1,826 days (2026–2030)
└── .github/workflows/deploy.yml
```

---

## 🛠️ Development

```bash
npm install
npm test      # Runs 5-year (1,826-day) puzzle & engine verification
npm run dev   # Starts Vite dev server
npm run build # Type-checks and builds production bundle into dist/
```

---

## 🚀 Deployment (GitHub Pages + GoDaddy)

1. **GitHub Pages:** In **Settings → Pages**, set **Source** to **GitHub Actions** (uses `.github/workflows/deploy.yml` to build `dist/` and publish `public/CNAME`).
2. **DNS (`cofr.in`):** Point a `CNAME` record for `play` to `<username>.github.io`.
3. **HTTPS:** Enable **Enforce HTTPS** in GitHub Pages settings once DNS propagates.

---

## 📄 Copyright

© 2026 **Coffer (`cofr.in`)**. All rights reserved.

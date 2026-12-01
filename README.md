# Daily Arcade (`play.cofr.in`)

[![Live Site](https://img.shields.io/badge/Live-play.cofr.in-0f766e?style=flat-square)](https://play.cofr.in/)
[![License](https://img.shields.io/badge/Copyright-Coffer%20(cofr.in)-475569?style=flat-square)](https://play.cofr.in/about)

> Five fresh daily brain games—**CHAIN**, **FUSE**, **SLICE**, **ECHO**, and **PULSE**—resetting every day at 12:00 AM local time.

---

## 🎮 Daily Games

|   #    | Game      | Quick Link                                        | How to Play                                                  |
| :----: | :-------- | :------------------------------------------------ | :----------------------------------------------------------- |
| **01** | **CHAIN** | [`?game=chain`](https://play.cofr.in/?game=chain) | Morph one letter per step from the start word to the target word while avoiding today’s three poisoned letters. |
| **02** | **FUSE**  | [`?game=fuse`](https://play.cofr.in/?game=fuse)   | Combine two clue words into a single mashup where the end of Word A overlaps with the start of Word B. |
| **03** | **SLICE** | [`?game=slice`](https://play.cofr.in/?game=slice) | Rotate two scrambled `2×2` quadrants clockwise in 3 moves or fewer to align four 4-letter rows. |
| **04** | **ECHO**  | [`?game=echo`](https://play.cofr.in/?game=echo)   | Start with **500 points** and unlock extra clues only when needed to name today’s mystery concept. |
| **05** | **PULSE** | [`?game=pulse`](https://play.cofr.in/?game=pulse) | Tap or press `Space` when the pulsing ring hits the target circle across five rounds, including two blind rounds. |

---

## ✨ Highlights

- **Midnight Local Reset:** Fresh puzzles unlock automatically every day at `12:00 AM` local time with a live countdown timer.
- **Zero-Friction Play:** No sign-ups, accounts, or backend setup—just open and play on mobile, tablet, or desktop.
- **Streaks & Scorecards:** Track daily wins, current streak, and best streak, with one-tap spoiler-free scorecard sharing.
- **Light & Dark Themes:** Automatically matches system appearance with a manual theme toggle in the header.

---

## 📁 Repository Structure

```text
play.cofr.in/
├── index.html      # Main daily arcade application (all 5 games)
├── about.html      # About & full game rules page (/about)
├── CNAME           # Custom subdomain configuration (play.cofr.in)
├── robots.txt      # Search engine crawler instructions
├── sitemap.xml     # XML sitemap for search indexing
└── README.md       # Project documentation
```

---

## 🚀 Deployment (GitHub Pages + GoDaddy)

1. **GitHub Pages:** Enable Pages in **Settings → Pages** from the `main` branch (`/ (root)`) with custom domain `play.cofr.in`.
2. **DNS (`cofr.in`):** Point a `CNAME` record for `play` to `<username>.github.io`.
3. **HTTPS:** Enable **Enforce HTTPS** in GitHub Pages settings once DNS propagates.

---

## 📄 Copyright

© 2026 **Coffer (`cofr.in`)**. All rights reserved.
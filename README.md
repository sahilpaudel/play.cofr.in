Daily Arcade (play.cofr.in)

Five original daily brain games — synchronized worldwide at 00:00 UTC on a deterministic 5-year schedule (2026–2030), built with zero backend dependencies and 100% browser localStorage persistence.

Part of the Coffer (cofr.in) family.

The 5 Daily Games

CHAIN (?game=chain) — Morph a 4-letter starting word into the target word one letter at a time while avoiding three daily poisoned letters. Includes live BFS path validation to guarantee every daily puzzle is solvable.

FUSE (?game=fuse) — Combine two clues into a single overlapping mashup word where the end of Word A forms the start of Word B.

SLICE (?game=slice) — Rotate two scrambled 2×2 quadrants in 3 moves or fewer to align four valid 4-letter horizontal words.

ECHO (?game=echo) — Reverse clue auction: start with 500 points and spend points only when you need additional clues to identify today's mystery concept.

PULSE (?game=pulse) — Five-round rhythm and timing challenge, including Rounds 4 & 5 in Blind Mode where the shrinking ring fades out mid-shrink.

Repository Structure

├── index.html      # Complete self-contained 5-game application
├── about.html      # About & rules overview page
├── CNAME           # Custom subdomain configuration (play.cofr.in)
├── robots.txt      # Search engine crawler rules
├── sitemap.xml     # Daily sitemap for Google Search Console
└── README.md       # Project documentation


Key Architecture Highlights

Deterministic 5-Year UTC Engine: Computes dayIndex from the 2026-01-01 UTC epoch (1,826 days) with seeded cycle permutations so every user worldwide plays the identical puzzle on any date without an API or database.

Privacy-First Local Persistence: All mid-game states, daily completions, current streak, best streak, and lifetime solved counts are stored locally under daily-arcade-play-cofr-v1 in localStorage.

Ad-Safe Zero-CLS Layout: Pre-reserved leaderboard, footer, and desktop side-rail ad slots prevent layout shifts and never obstruct gameplay or touch controls.

Dynamic Deep-Link SEO: Switching games updates query parameters (?game=chain, ?game=fuse, etc.), <title>, <meta name="description">, canonical URLs, and Open Graph metadata.

Deployment (GitHub Pages + GoDaddy)

Push index.html, about.html, CNAME, robots.txt, and sitemap.xml to the main branch of your GitHub repository.

In GitHub Settings → Pages, set Source to Deploy from a branch (main / / (root)).

In GoDaddy DNS for cofr.in, add a CNAME record with Name play pointing to <your-github-username>.github.io.

Enable Enforce HTTPS in GitHub Pages once DNS propagates.

License & Copyright

© 2026 Coffer (cofr.in). All rights reserved.
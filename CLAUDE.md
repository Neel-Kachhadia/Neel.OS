# Neel Kachhadia portfolio: The Dalal Street Ledger

Work order: **NEXT.md** (read it again before every stage). State: **PROGRESS.md** (its CHECKPOINT first). Both on branch `site-next`; `main` is the live site and much older. These rules are for the site; the film branches carry their own CLAUDE.md. Old directions (terminal desktop, paint waterworks) are never revived.

## Commands
- `npm ci` · `npm run dev` · `npm run build` (checks every quote first; a mismatch fails the build) · `npx next start -p 3100`
- `npm run sources` regenerates CONTENT_SOURCES.md · `npm run readmes` re-downloads pinned READMEs (`-- --head` re-pins)
- Tests (Playwright, projects `desktop-1440` and `mobile-390`), Neel's procedure: (1) commit and push first; (2) locally run only the specs you changed, `--workers=1`, against a production build on port 3100; (3) wait for the GitHub Actions run on that commit and report it. A branch is ready only when CI is green. Fixes are new commits.
- Pictures: `GPU=1 node scripts/checkpoint-shots.mjs http://localhost:3100 <folder>` · one room after a press: `scripts/room-shot.mjs` · a tram arrival: `scripts/arrival-shot.mjs` · speeds: `scripts/pace-table.mjs`
- Everything runs headless through `launch()` in scripts/browser.mjs. If a visible window is ever needed: virtual Desktop 2 only, never taking focus; if that can't be confirmed, stop.

## Goal
Awwwards Site of the Day minimum, aiming for Site of the Month, and it gets Neel hired: who he is in 2 seconds, internship and education in 15. Weights: design 40%, usability 30%, creativity 20%, content 10%. Win clearly on usability and accessibility.

## The world (Neel's; improve within it, never replace it)
1950s to 60s Bombay, painted like hand-painted cinema posters, flat crisp inks. First screen, ledger, six tram stops, six full-screen rooms, last screen. Each room is one event that explains one project: ARTC telegraph counters · InferScale newspaper press and its queue · FleetRight hotel front · KavachPay bank · BharatTerminal exchange board · NeuroFin household ledger. The menu is the low wooden sill at the foot of the screen.
- **Don't touch:** the painted style, colours, fonts, the sill menu, the desktop layout of the six rooms, the first screen's painting (except festival days), simulation results and clocks, Neel's facts.
- **Palette** (PALETTE.md): banknote celadon, ledger ink, oxblood, ticker green, aged brass, dusk teal. No glow, no bloom. Body text 4.5:1.
- **Type** (TYPE.md): Rozha One (display), Mukta (body), Kalam (chalk), all OFL.
- **People:** real MakeHuman bodies, drawn as cut outlines (lib/person.ts, scripts/people). Nobody is ever presented as Neel. Still the old simple figures until stage 2: tram passengers, conductor, balcony brokers.
- **Until stage 4** a growing circle opens a room. It is to go; don't build on it.

## Movement (stage 1)
- One speed limit, lib/pace.ts, in body heights a second: walking 0.8, hurrying 1.4, running 2.5 with a real running cycle. About 1 stride a second walking, 1.6 at most running. tests/pace.spec.ts measures it.
- The scroll (or a press) decides when somebody starts; time decides how fast. Scrolling faster never speeds people up and never blocks the scroll; scrolling back, nobody races backwards.
- Same speed at 30, 60, 120 and 144 Hz; nothing catches up after a stutter.
- Never take over the visitor's scrolling. The page's own scrolls take time by distance and stop at any wheel, touch or key.
- No line from a board may cross words, painted ones included, in any room (tests/line.ts).
- State, note and picture always agree.

## Content rules
- content/evidence.json is the only source of figures: verbatim quote, README line at a pinned commit, its class. Use figures through `fig(id)`. Never invent or round one. Facts about Neel: content/facts.ts.
- Internship, exactly: "Software Development Intern, Infotech Financials, June to August 2026", nothing more. KavachPay: "Built by a team of four", never who built what. Nothing about availability, no phone number, no private photos, no secrets, no real market data.
- Represent results as the READMEs do: InferScale = trade-off, development evidence; FleetRight costs = simulated; ARTC headline = one-hour run, hedging = one exploratory trial. Every interaction carries "A simulation"; every invented price says so.
- Evidence links open in a new tab at the README line of the pinned commit.
- Nothing later than the 1950s to 60s in a scene: "Rs.", never the rupee sign; times like "10.45". No real brands or logos. Real company names on the board are sourced in COPY_REVIEW.md.
- Festivals: today in India decides, in the browser, never the build date; no festival, no trace of one. Every community gets the same care. Gods, holy texts and prayer are never a button, joke or easter egg. Muharram and Good Friday get no decoration.
- The credit on the last screen must stay true: drawn in code, people traced from MakeHuman figures.

## Technical rules
- No AI pictures on the site, no sound, no new library, no tracking, no spending. Movement data only from CMU, Quaternius and 100STYLE. Allowed downloads: MPFB 2.0.18 and the MakeHuman system assets, nothing else without asking.
- Facts are real text, work without JavaScript and by keyboard. Reduced motion: everything changes simply and stands still.
- First load under 190 KB of JS (gzip); new scenes and festival pictures load only when needed. Still pictures under 2 MB for the whole visit.
- Three tiers (lib/tier.ts): full, calmer, still; a manual choice always wins.

## Defaults to avoid (state which each proposal avoids; extend if a mockup drifts)
General: cream, off-white or beige backgrounds · italic accent words in headlines · numbered "01/02/03" section labels · monospace labels · pill-shaped buttons · terracotta, amber or vermilion accents on a light ground · fonts: Georgia, Playfair, Fraunces, Inter, Geist, Neue Montreal, Editorial New, Instrument Serif, JetBrains Mono, Fira Code, Space Mono, IBM Plex, Monaspace · decorative gradients, glassmorphism, glows · uniform fade-up entrances · entry gates (click to enter, enable sound, gesture gates) · counting loaders or any loader · word-by-word grey-to-white scroll reveals · scramble/decode text · chromatic aberration, RGB-split type, bloom · cursor dye-trail fluid heroes · Roman-numeral or numbered chapter indexes (the film's "Case No. 2" title card is a diegetic film device, not a section index; keep it on title cards only).
Detective: corkboards with red string, magnifying-glass icons, fingerprint backgrounds, chalk outlines, "CLASSIFIED"/"TOP SECRET" stamps, typewriter-font body text.
Fake vintage: sepia washes, heavy film grain, scratches, burnt or torn paper, vignettes everywhere. Retro comes from composition, painted light, lettering and colour, never overlays.
Noir: constant rain at night, venetian-blind shadows on everything.
Stereotyped India: generic mandalas, marigold borders, elephants, saffron everything, "exotic" ornament.
Money: falling-cash animations, dollar signs, stock-photo trading screens.

## Working style
- Round table for every stage but plain bugs: ChatGPT, Gemini and Claude think alone first, then every idea goes to all without names. Nobody votes for their own. At most 2 rounds a stage. Judge real screenshots and recordings beside today's version. Every word goes into JURY.md.
- After each stage: tests, push, preview link, what is still weak; tick NEXT.md; go on without waiting. After a checkpoint: stop until Neel says go.
- If stage 7 or 8 is not as good as BharatTerminal, leave it out and tell Neel.
- Commits as Neel Kachhadia <kachhadianeel155@gmail.com>, no AI attribution. No force-push, no push to main, no merge without Neel's OK. Never ask strangers for tests.
- Write to Neel in short, simple words. Lead with what was done and what is needed. Keep PROGRESS.md current.

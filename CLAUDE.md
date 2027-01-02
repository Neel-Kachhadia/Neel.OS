# Neel Kachhadia portfolio: The Dalal Street Ledger

Work order: **NEXT.md** (read it again before every part). State: **PROGRESS.md** (its CHECKPOINT first). Both on branch `site-next`; `main` is the live site and much older. These rules are for the site; the film branches carry their own CLAUDE.md. Old directions (terminal desktop, paint waterworks) are never revived.

## Commands
- `npm ci` · `npm run dev` · `npm run build` (checks every quote first; a mismatch fails the build) · `npx next start -p 3100`
- `npm run sources` regenerates CONTENT_SOURCES.md · `npm run readmes` re-downloads pinned READMEs (`-- --head` re-pins)
- Tests (Playwright, projects `desktop-1440` and `mobile-390`), Neel's procedure: (1) commit and push first; (2) locally run only the specs you changed, `--workers=1`, against a production build on port 3100; (3) wait for the GitHub Actions run on that commit and report it. A branch is ready only when CI is green. Fixes are new commits.
- Pictures: `GPU=1 node scripts/checkpoint-shots.mjs http://localhost:3100 <folder>` · one room after a press: `scripts/room-shot.mjs` · a tram arrival: `scripts/arrival-shot.mjs` · speeds: `scripts/pace-table.mjs`
- Everything runs headless through `launch()` in scripts/browser.mjs. If a visible window is ever needed: virtual Desktop 2 only, never taking focus; if that can't be confirmed, stop.

## Goal
Awwwards Site of the Day minimum, aiming for Site of the Month, and it gets Neel hired: who he is in 2 seconds, internship and education in 15. Weights: design 40%, usability 30%, creativity 20%, content 10%. Win clearly on usability and accessibility.

## The story (Neel's, 2 January 2027; improve within it, never replace it)
The Investigator **is Neel Kachhadia**: a young engineer in the Bombay of the 1950s with his own office on Dalal Street. The visitor follows him, to his office and then from door to door through six cases; in every room he collects the proof and stamps the file. Walking is the main way; the tram is only a part of the street (and an extra ride, NEXT.md part 8).
- He is about 20, clever, calm, friendly; clothes of a young professional of 1950 to 1960, the case file always with him. No trench coat, magnifying glass, gun or pipe. His looks come from Neel's own line (NEXT.md part 2), never from a photo on the internet; a photo from Neel stays outside git and is never shown. He speaks as "I" in short handwritten notes, true facts only, each marked [DRAFT] until Neel has read it. The last screen says in one line that he is a drawing of Neel.
- Until part 2 is built the site still shows the old man in the blue coat. Nobody else is ever presented as Neel.

## The world
1950s to 60s Bombay, painted like hand-painted cinema posters, flat crisp inks. Each room is one event that explains one project: ARTC telegraph counters · InferScale newspaper press and its queue · FleetRight hotel front · KavachPay bank · BharatTerminal exchange board · NeuroFin household ledger. The menu is the low wooden sill at the foot of the screen.
- **Don't touch:** the painted style and colours, the sill menu, the desktop layout of the six rooms, simulation results and clocks, Neel's facts.
- **Not noir:** no cork board, red string, polaroids, police tape, blood or murder; nothing dark.
- **Palette** (PALETTE.md): banknote celadon, ledger ink, oxblood, ticker green, aged brass, dusk teal. No glow, no bloom. Body text 4.5:1.
- **Type** (TYPE.md): Rozha One (display), Mukta (body), Kalam (chalk), all OFL. Part 7 may add one more OFL face for "How it works".
- **People:** real MakeHuman bodies, drawn as cut outlines (lib/person.ts, scripts/people). They stay our drawn figures everywhere. Still the old simple figures: tram passengers, conductor, balcony brokers (part 10).
- **Until part 5** a growing circle opens a room. It is to go; don't build on it.

## Pacing (part 1)
- At 700 px a second a finished room stands still for at least 2 s, at 1500 at least 0.9 s: finished room at least 1.5 screens, street and opening together at most 1. Wherever somebody stops, the picture is complete.
- A room's event plays once by itself when the room is open and scrolling has been calm for half a second. Any press takes over at once; same simulation, same results.

## Movement
- One speed limit, lib/pace.ts, in body heights a second: walking 0.8, hurrying 1.4, running 2.5 with a real running cycle. About 1 stride a second walking, 1.6 at most running. tests/pace.spec.ts measures it.
- The scroll (or a press) decides when somebody starts; time decides how fast. Scrolling faster never speeds people up and never blocks the scroll; scrolling back, nobody races backwards.
- Same speed at 30, 60, 120 and 144 Hz; nothing catches up after a stutter.
- Never take over the visitor's scrolling. The page's own scrolls take time by distance and stop at any wheel, touch or key.
- No line from a board may cross words, painted ones included, in any room (tests/line.ts).
- State, note and picture always agree.
- People keep their distance, wait or walk around; nobody walks through anybody, nobody stands like a statue. The drawn foot that carries the weight is pinned to the ground.
- When a device is too slow: fewer extras first, then less sharpness; still pictures only ever start off screen; it may get better again.

## Content rules
- content/evidence.json is the only source of figures: verbatim quote, README line at a pinned commit, its class. Use figures through `fig(id)`. Never invent or round one. Facts about Neel: content/facts.ts.
- Internship, exactly: "Software Development Intern, Infotech Financials, June to August 2026", nothing more. KavachPay: "Built by a team of four", the four names only under "How it works", never who built what. Nothing about availability, no phone number, no private photos, no secrets, no real market data.
- Represent results as the READMEs do: InferScale = trade-off, development evidence; FleetRight costs = simulated; ARTC headline = one-hour run, hedging = one exploratory trial. Every interaction carries "A simulation"; every invented price says so.
- Evidence links open in a new tab at the README line of the pinned commit.
- Nothing later than the 1950s to 60s in a scene: "Rs.", never the rupee sign; times like "10.45". No real brands or logos. Real company names on the board are sourced in COPY_REVIEW.md.
- Festivals: today in India decides, in the browser, never the build date; no festival, no trace of one. Every community gets the same care. Gods, holy texts and prayer are never a button, joke or easter egg. Muharram and Good Friday get no decoration.
- The credit on the last screen must stay true: drawn in code, people traced from MakeHuman figures.

## Technical rules
- No AI-generated pictures, models or textures on the site, no sound, no new library, no tracking, no spending. Movement data only from CMU, Quaternius and 100STYLE.
- Free 3D assets are allowed (part 3C): Poly Haven, ambientCG, Quaternius, Kenney (CC0); others only if that single file's page clearly says CC0, or CC BY with the author's name. No NC, ND, "editorial", "personal use"; nothing ripped; no account, no accepting terms. Each file goes into SOURCES.md; raw files stay outside git; never used as it comes. Also allowed: MPFB 2.0.18 and the MakeHuman system assets.
- ayaanbagawan.in and its repo have no licence: take the quality and the method, never code, text, layout, camera path or look. The copy and screenshots stay outside git.
- Facts are real text, work without JavaScript and by keyboard. Reduced motion: everything changes simply and stands still.
- First load under 190 KB of JS (gzip); new scenes and festival pictures load only when needed. Still pictures under 2 MB for the whole visit. Arcade and office together at most 4 MB on desktop, 2 MB on a phone.
- Three tiers (lib/tier.ts): full, calmer, still; a manual choice always wins.

## Defaults to avoid (state which each proposal avoids; extend if a mockup drifts)
General: cream, off-white or beige backgrounds · italic accent words in headlines · numbered "01/02/03" section labels · monospace labels · pill-shaped buttons · terracotta, amber or vermilion accents on a light ground · fonts: Georgia, Playfair, Fraunces, Inter, Geist, Neue Montreal, Editorial New, Instrument Serif, JetBrains Mono, Fira Code, Space Mono, IBM Plex, Monaspace · decorative gradients, glassmorphism, glows · uniform fade-up entrances · entry gates (click to enter, enable sound, gesture gates) · counting loaders or any loader · word-by-word grey-to-white scroll reveals · scramble/decode text · chromatic aberration, RGB-split type, bloom · cursor dye-trail fluid heroes · Roman-numeral or numbered chapter indexes (the film's "Case No. 2" title card is a diegetic film device, not a section index; keep it on title cards only).
Detective: corkboards with red string, magnifying-glass icons, fingerprint backgrounds, chalk outlines, "CLASSIFIED"/"TOP SECRET" stamps, typewriter-font body text.
Fake vintage: sepia washes, heavy film grain, scratches, burnt or torn paper, vignettes everywhere. Retro comes from composition, painted light, lettering and colour, never overlays.
Noir: constant rain at night, venetian-blind shadows on everything.
Stereotyped India: generic mandalas, marigold borders, elephants, saffron everything, "exotic" ornament.
Money: falling-cash animations, dollar signs, stock-photo trading screens.

## Working style
- Round table for every part but plain bugs (part 1): ChatGPT, Gemini and Claude think alone first, then every idea goes to all without names. Nobody votes for their own. At most 2 rounds a part. Neel's ideas may lose, the story may not. Judge real screenshots and recordings beside today's version. Every word goes into JURY.md.
- After each part: tests, push, preview link, what is still weak; tick NEXT.md; go on without waiting, except where the order says "ask me". After a checkpoint: stop until Neel says go.
- If the café (part 8) is not as good as BharatTerminal, leave it out and tell Neel.
- Commits as Neel Kachhadia <kachhadianeel155@gmail.com>, no AI attribution. No force-push, no push to main. Merges: part 1 once, when finished and green (Neel's OK, 2 January 2027); every other one only after asking. Never ask strangers for tests.
- Write to Neel in short, simple words. Lead with what was done and what is needed. Keep PROGRESS.md current.

## People's drawings and the published address (2 January 2027)
- After any change in `public/people/`: `python scripts/people/pin.py` for walks, then `node scripts/people/still.mjs` (tests/feet.spec.ts fails otherwise).
- `WAITS` in lib/festivals.ts keeps the festivals off the published address until Neel says yes.

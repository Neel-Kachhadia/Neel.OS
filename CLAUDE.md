# Neel Kachhadia portfolio — The Dalal Street Ledger

Branch `main` (fresh history, 2026-12-05). Earlier directions are kept only as tags in the private Neel.OS-archive repo: terminal desktop (`archive/rice`), paint/indigo waterworks (`archive/paint`). Do not revive them.
Task list and current status: **PROGRESS.md** (read it first in a new session, update it as you go).

## Commands
- `npm run dev` · `npm run build` (prebuild runs the source check; the build fails on any quote mismatch)
- `npm run sources` regenerates CONTENT_SOURCES.md · `npm run readmes` re-downloads pinned READMEs (`-- --head` re-pins)
- `npm test` (Playwright, projects `desktop-1440` and `mobile-390`)
- Standard test procedure (Neel, 2026-12-11): (1) commit and push first; (2) locally run only the specs you changed, with `--workers=1`, against a production build (`npm run build`, then `npx next start -p 3100`); (3) wait for the GitHub Actions run on that commit (`gh run watch`; .github/workflows/test.yml runs the full suite, both projects, in 4 shards of 2 workers, on every push to any branch) and report its result. A branch is ready only when CI is green; never merge with a red CI run. Fixes go in as new commits, pushed.
- Style frames: `DISPLAY=:1 node mockups/shoot.mjs` → `mockups/shots/` (gitignored)
- Judge visuals in a **headed** browser on the real GPU (RTX 4060 Laptop, DISPLAY=:1). Headless software GL misrepresents shaders and fps.

## Goal
Awwwards Site of the Day minimum, aiming for Site of the Month; Neel's targets: design 8.5, dev animation 9+. Benchmark: Shopify "The Renaissance Edition" (SOTM Feb 2026: design 8.03, usability 7.51, creativity 8.24, content 8.09, dev animation 9.4, dev accessibility 7.0). Weights: design 40%, usability 30%, creativity 20%, content 10%. Winners are weakest on usability and accessibility; win clearly there.

## Locked direction: "The Dalal Street Ledger" (approved by Neel 2026-11-04 as "The Dalal Street Files"; renamed by Neel 2026-12-06; improve within it, never replace it)
1950s–60s Bombay's financial district, painted like hand-painted Bombay cinema posters, with the mood of the era's detective films. Each project is a case. Tone: playful whodunit; the "victims" are requests and rupees. No violence, blood, weapons or bodies.
Rejected by Neel (never drift back): Linux terminal desktop, observatory, glossy paint/dye looks (cartoonish, plastic), luxury marble and gold, white or indigo palettes.

One scroll, eight scenes (case questions are [DRAFT] for Neel to rewrite):
1. Intro: painted film poster "NEEL KACHHADIA in THE DALAL STREET LEDGER" (Devanagari: दलाल स्ट्रीट का बही-खाता), Dalal Street at dusk.
2. ARTC, "Who held up request #4,812?": telegraph exchange routes messages between three counters; one stalls; messages reroute (hedging). Timing from the one-hour soak and the single exploratory hedging trial, labelled as such.
3. InferScale, "The case of the late first word": newsroom teleprinters racing to print the first line; scheduler toggle shows the honest trade-off.
4. FleetRight, "How many rooms is just enough?": building whose floors fill; new floors open on overflow; drag the load.
5. KavachPay, "The overspending agent": bank vault; a fraud attempt meets a hard limit; a signed receipt is issued.
6. BharatTerminal, "The vanishing data": exchange ticker board; when the feed disappears the gap stays empty, never guessed. Price path is simulated and labelled so.
7. NeuroFin, "Follow the money": merchant's ledger and cash register sorting rupees into savings, spending, goals.
8. Contact: Dalal Street in the evening and a brass switch, "Cut the power": the lights go out, then the WebGL context is really lost while the page and its links keep working; "Restore the power" brings the street back. Email, résumé, LinkedIn and GitHub come first. (Neel, Dec 2026; replaces the credits roll and the visit poster.)

**Interface (Neel, Dec 2026).** Every board points at what it moves: flat hand-painted boards with one pointed end; a 2 px right-angled line runs to the exact target on hover or focus. Choice = two joined halves, the chosen one green and underlined; action = ink board, brass edge; stopping action = paper board, oxblood edge; link = green underlined words; setting = ruled line with a pointer; a state or number has no edge and never animates. No clear target: no board. After the first screen the ledger lies open as real text. Four text sizes only: 44–72, 20–24, 18, 15 px.

**Two layers.** Every scene has a painted surface and a truth underneath, revealed by a forensic technique that suits each object (never a generic line/dot pattern): buildings → X-ray cutaway or blueprint with the real mechanism working; banknotes → UV marks (mandate, limit, signature; UV is a forensic device, never claim period notes had UV features); paintings/posters → X-ray underdrawing; safes, clocks, machines → inner mechanism; ticker boards → back office with order flow and data gaps; newspapers → the actual README source line for a figure.
**Forensic lamp.** Cursor = lamp. Objects under it switch to their reveal, snapped to the object's silhouette; empty areas only warm slightly. Touch: tap an object, plus a visible "Reveal all" toggle. Keyboard: every revealable object is focusable and reveals on focus/Enter. Reduced motion: surface and reveal side by side. Everything revealed also exists as readable text.

**Palette** (exact values and contrast in PALETTE.md): surface "Bombay Technicolor" (banknote celadon ground, ledger ink, oxblood, ticker green, aged brass, dusk teal) against "Forensic" (X-ray blue-black, X-ray cyan-white, UV yellow-green). Flat crisp inks; no glow or bloom. Body text 4.5:1 on both layers.
**Type** (locked, TYPE.md): Rozha One (display, Latin + Devanagari, ITF) + Mukta (body, Ek Type), both OFL. Display lines are lettered: hard offset extrusion, ink outline, two-tone face.
**Film language:** iris wipes, title cards between cases ("Case No. 2: …"), scenes repaint like a poster being painted. Continuous, interruptible; never hijack native scroll.
**Sound:** none. Out of scope by Neel's decision (2026-12-06); not planned.

## Content rules
- content/evidence.json is the only source of figures: verbatim quote + README line at a pinned commit + class + the README's own words for the class. Use figures through `fig(id)` in content/index.ts. Never invent or round a figure.
- Classes: measured, development (small-sample), simulated, design (statement), disclosure.
- Evidence links open in a new tab and deep-link `README.md?plain=1#L<n>` at the pinned sha.
- Evidence cards: one figure, its plain label, its class in the README's words (e.g. "one exploratory trial") and "Source ↗". Never show raw README table rows.
- Reveals: painted scenes in the forensic palette, figures as hand-lettered tags or stamps in the scene; never UI boxes or connector lines.
- Every interaction carries "A simulation"; what is simulated and the real results sit behind "How it works" (one link per room, on a thing in the room).
- All six rooms fill the screen (Neel, 1 Jan 2027; components/Room.tsx `Whole`, app/globals.css `.whole`): words and boards on things in the scene, no panel, no two rooms with the same layout, everything painted above the sill (`--foot`: 56 px desktop, 88 px phone). The menu is the tram's wooden sill: four words left, here and next right; Cases lifts out the tram's route, Ledger goes to /ledger.
- Layer 1 per project: 3–5 word headline, one plain sentence, one link. Technical terms live in layer 2.
- Neel writes his own positioning, role, bio and case questions. Drafts are marked [DRAFT]; never ship a draft or placeholder.
- Scenery boards may show real period company names (companies that traded in Bombay in the 1950s–60s and are still listed, each sourced in COPY_REVIEW.md), chalked or lettered by hand. Never real brands' logos or trademarks, and never real prices: prices stay invented and say so (the "PRICES INVENTED · NOT MARKET DATA" plate).
- Period-correct throughout: nothing in a scene later than the 1950s–60s (no ₹ sign, which dates from 2010: write "Rs." or nothing; no index or options terms on period boards; times like "10.45").
- KavachPay always says "Built by a team of four"; under How it works: "Built together by Neel Kachhadia, Arnav Bhandari, Kalp Rambhia and NASHG80." No list of who built which part (Neel, Dec 2026). NeuroFin says "Team entry, Amazon 10,000 AI Ideas Challenge".
- Facts about Neel come only from content/facts.ts. No phone number, no word on availability.
- Outside sources (photos, 3D guides, methods) are looked at, never shipped, committed or traced; each one used is in SOURCES.md.
- Represent results as the READMEs do: InferScale = trade-off, development evidence; FleetRight costs = simulated, synthetic; ARTC headline = one-hour soak, hedging = one exploratory trial; BharatTerminal price path = simulated. Projects without measured figures show mechanisms only.

## Imagery and technical rules
- No AI-generated imagery anywhere. Production route: commissioned illustration (ILLUSTRATOR_BRIEF.md), ~8 scenes each painted as two aligned layers (surface, reveal) with objects on separate layers. Code brings them to life: parallax, moving light, rain/smoke, ticker, lamp, title cards, transitions.
- A code-only fallback (scenes drawn in code) keeps development unblocked until illustration arrives.
- Reveal rendering: per-object masks + a WebGL mask shader over aligned layers; layers load per room as the visitor approaches.
- Tiers chosen automatically (load benchmark + GPU/device hints, adaptive downgrade, manual override): High full effects; Mid reduced; Lite static scenes, < 2 MB total.
- Server-rendered, readable with JS off. Keyboard nav, visible focus, SR labels, live regions for interaction results, reduced-motion version of every animation.
- JS budgets (tests/budget.spec.ts): first load <= 190 KB gzip; full visit <= 275 KB, interim while the living rooms are built (each room's crowd and micro-interaction, lib/cast, its own chunk loaded on approach, never on first load); at the end set to the measured size + 10%.
- 60 fps on mid-range laptop and phone. Springs, every animation interruptible, no layout shift, next scene prepared before it's reached. Every section has a URL and a share image.

## Defaults to avoid (state which each proposal avoids; extend if a mockup drifts)
General: cream, off-white or beige backgrounds · italic accent words in headlines · numbered "01/02/03" section labels · monospace labels · pill-shaped buttons · terracotta, amber or vermilion accents on a light ground · fonts: Georgia, Playfair, Fraunces, Inter, Geist, Neue Montreal, Editorial New, Instrument Serif, JetBrains Mono, Fira Code, Space Mono, IBM Plex, Monaspace · decorative gradients, glassmorphism, glows · uniform fade-up entrances · entry gates (click to enter, enable sound, gesture gates) · counting loaders or any loader · word-by-word grey-to-white scroll reveals · scramble/decode text · chromatic aberration, RGB-split type, bloom · cursor dye-trail fluid heroes · Roman-numeral or numbered chapter indexes (the film's "Case No. 2" title card is a diegetic film device, not a section index; keep it on title cards only).
Detective: corkboards with red string, magnifying-glass icons, fingerprint backgrounds, chalk outlines, "CLASSIFIED"/"TOP SECRET" stamps, typewriter-font body text.
Fake vintage: sepia washes, heavy film grain, scratches, burnt or torn paper, vignettes everywhere. Retro comes from composition, painted light, lettering and colour, never overlays.
Noir: constant rain at night, venetian-blind shadows on everything.
Stereotyped India: generic mandalas, marigold borders, elephants, saffron everything, "exotic" ornament.
Money: falling-cash animations, dollar signs, stock-photo trading screens.

## Experience rules
- Hook within 5 s: scene already alive at load (light, smoke, ticker), the lamp responds at once, title lettered within ~2 s. No loader.
- The visitor is always investigating: lamp reveals, objects respond to hover/tap, scroll velocity drives parallax and light.
- Micro-interactions: evidence links reveal their source line, buttons stamp/ink in, numbers settle like a ticker.
- Rhythm: intensity rises and falls, never flat, never zero, no two peaks back to back.
- Per-visit variation (light, weather, which case file is on top).
- Text sits in calm zones; body text keeps 4.5:1 over any scene.

## Working style
Deliver each step at the intended scope; routine calls are mine, stop only at gates or when readings of the brief diverge materially. Keep PROGRESS.md current; docs as short as their substance allows. Subagents only for sizeable independent work. Commit at every meaningful step. End each step leading with what was done and what is needed from Neel.

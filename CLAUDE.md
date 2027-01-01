# Neel Kachhadia portfolio — The Dalal Street Ledger

**The website's current work (2 January 2027) is not on this branch.** It is on `site-next`, on this PC in `D:\Neel.OS-site`: read CLAUDE.md, NEXT.md and the CHECKPOINT at the top of PROGRESS.md there. This branch holds only the opening film.

Branch `main` (fresh history, 2026-12-05). Earlier directions are kept only as tags in the private Neel.OS-archive repo: terminal desktop (`archive/rice`), paint/indigo waterworks (`archive/paint`). Do not revive them.
Task list and current status: **PROGRESS.md** (read it first in a new session, update it as you go).

## Commands
- `npm run dev` · `npm run build` (prebuild runs the source check; the build fails on any quote mismatch)
- `npm run sources` regenerates CONTENT_SOURCES.md · `npm run readmes` re-downloads pinned READMEs (`-- --head` re-pins)
- `npm test` (Playwright, projects `desktop-1440` and `mobile-390`)
- Standard test procedure (Neel, 2026-12-11): (1) commit and push first; (2) locally run only the specs you changed, with `--workers=1`, against a production build (`npm run build`, then `npx next start -p 3100`); (3) wait for the GitHub Actions run on that commit (`gh run watch`; .github/workflows/test.yml runs the full suite, both projects, in 4 shards of 2 workers, on every push to any branch) and report its result. A branch is ready only when CI is green; never merge with a red CI run. Fixes go in as new commits, pushed.
- Style frames: `DISPLAY=:1 node mockups/shoot.mjs` → `mockups/shots/` (gitignored)
- Judge visuals in a **headed** browser on the real GPU (RTX 4060 Laptop, DISPLAY=:1). Headless software GL misrepresents shaders and fps.
- **Visible windows go to virtual Desktop 2 only** (Neel, 2026-12-22). Nothing of ours appears on, takes focus from, or switches away from the desktop in use. Every visible browser opens through `launch()` in scripts/browser.mjs (one shared browser, watched by scripts/desktop2.ps1; needs `Install-Module VirtualDesktop -Scope CurrentUser`); never `chromium.launch({ headless: false })`, `--headed`, `--ui`, `show-report` or bringToFront, and never open a report, image, video or link in a window. Tests stay headless. If the launcher can't confirm Desktop 2, it stops: don't work around it.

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
8. Contact, "Case closed": end credits, then "the poster your visit made", generated in the browser from the visit (download/share; nothing uploaded).

**Two stories (Neel, 2026-12-15; replaces the X-ray layers and the forensic lamp, removed from every room).** Story 1: 1950s–60s Bombay, as above. Story 2: the same place, the same composition, painted the same way in Mumbai today, a modern subject in each room (ARTC: one meal ordered from two generic delivery apps because one restaurant is slow, the first rider wins, the other order is cancelled if it can be; handwritten note "Ask twice, keep the first answer."). Each 1950s object and its 2026 counterpart sit in the same spot. No real brands or logos in Story 2. Story 2 notes and lines are [DRAFT] (COPY_REVIEW.md) and say neither more nor less than the README.
**Then / Now.** Each story is always shown whole; nothing competes with hover or clicks (hover is the warm light on people only). Two equal controls: a brass pocket watch in a fixed corner of the scene ("1950 · 2026", a real toggle: "Show Mumbai today" / "Show 1950s Bombay"), and the page's folded lower-right corner (lifts on hover/focus; click, or drag to turn the page by hand; let go, it completes or snaps back). The flip is a comic page turn (~1 s, paper back, shadow, ink, a settle); back turns the other way. Neither control covers people, signs, captions or the case file. Each flip is announced in one line. Reduced motion and Still: a quick cross-fade. Rooms keep their side while the visitor stays and start in 1950 (unless the spectacles secret is on). Story 2 loads with its room, never on first load. A room without its Story 2 yet shows Story 1 only, with no controls.
**People.** Code-drawn in the illustrated style (faces with expression, real hands, kurtas, dhotis, saris, coats with folds, ink outline, form-following hatching, 1–2 flat fills), varied by seed; physics (cloth chains, weight, planted feet, crowd steering, props with weight) only for people on screen, fewer cloth segments on Mid, calm poses under reduced motion and Still. The Investigator (his own man everywhere from now on, by Neel's decision of 2026-12-25, no longer drawn from Neel: about 50, lean, a long face, a short grey moustache, grey temples, tired kind eyes, no glasses; brown felt hat with an oxblood band, long blue raincoat; model sheet in the investigator skill; the old film pages keep the younger man; Neel appears as other people, never as him, and his photos stay out of git and off the site) stands in each room with his case file and lamp; pressed, he raises the lamp onto the key evidence and opens his notebook (a one-line finding, one real figure through fig(id), a link to the case file).
**Palette** (exact values and contrast in PALETTE.md): "Bombay Technicolor" (banknote celadon ground, ledger ink, oxblood, ticker green, aged brass, dusk teal) for both stories (Story 2 adds today's colours in the same flat inks). Flat crisp inks; no glow or bloom. Body text 4.5:1 over both stories.
**Type** (locked, TYPE.md): Rozha One (display, Latin + Devanagari, ITF) + Mukta (body, Ek Type), both OFL. Display lines are lettered: hard offset extrusion, ink outline, two-tone face.
**Film language:** iris wipes, title cards between cases ("Case No. 2: …"), scenes repaint like a poster being painted. Continuous, interruptible; never hijack native scroll.
**Sound:** for the opening film only, optional and off by default (Neel, 2026-12-23; replaces "none" for the film; the rest of the site stays silent). A small "Sound" button, never autoplay; the film is complete without it. Only sounds made in code or recordings with clear rights; no music unless Neel asks. Built after he approves the pictures; the cue list is in STORY.md.

## Content rules
- content/evidence.json is the only source of figures: verbatim quote + README line at a pinned commit + class + the README's own words for the class. Use figures through `fig(id)` in content/index.ts. Never invent or round a figure.
- Classes: measured, development (small-sample), simulated, design (statement), disclosure.
- Evidence links open in a new tab and deep-link `README.md?plain=1#L<n>` at the pinned sha.
- Evidence cards: one figure, its plain label, its class in the README's words (e.g. "one exploratory trial") and "Source ↗". Never show raw README table rows.
- Every interaction carries "A simulation of how <project> works. Real results below."
- Layer 1 per project: 3–5 word headline, one plain sentence, one link. Technical terms live in layer 2.
- Neel writes his own positioning, role, bio and case questions. Drafts are marked [DRAFT]; never ship a draft or placeholder.
- Scenery boards may show real period company names (companies that traded in Bombay in the 1950s–60s and are still listed, each sourced in COPY_REVIEW.md), chalked or lettered by hand. Never real brands' logos or trademarks, and never real prices: prices stay invented and say so (the "PRICES INVENTED · NOT MARKET DATA" plate).
- Period-correct in Story 1: nothing in a 1950s scene later than the 1950s–60s (no ₹ sign, which dates from 2010: write "Rs." or nothing; no index or options terms on period boards; times like "10.45").
- Credit collaborators (verified with git shortlog). KavachPay is a team project: Neel = interface and experience layer (+ voice-to-mandate extraction); Arnav Bhandari = authorization core, Attack Lab scenario isolation, child mandates; NASHG80 = Razorpay payments layer; Kalp Rambhia = dashboard, Mandate Studio, Attack Lab page.
- Represent results as the READMEs do: InferScale = trade-off, development evidence; FleetRight costs = simulated, synthetic; ARTC headline = one-hour soak, hedging = one exploratory trial; BharatTerminal price path = simulated. Projects without measured figures show mechanisms only.

## Imagery and technical rules
- People illustrations may be made with AI tools, art-directed by Neel Kachhadia. For the opening film "10:31" (Neel, 2026-12-23) scenes, props and textures may be too; its camera, rain, paper and all lettering stay code; its people are sculpted in code and moved by recorded movement (sources and licences: art/film-second/MOTION.md); painted pictures come from GPT Images through the Codex CLI, laid onto our 3D shapes (Neel, 2026-12-24; every picture listed in art/film-second/IMAGES.md; Gemini only if his face can't be kept, and ask first). A picture with a visible mark is a reference only: redraw it, never erase or crop the mark. Everything else, the rooms included, stays hand-built. Credit line, exactly: 'Illustrations made with AI tools, art-directed by Neel Kachhadia'. Production route for everything else: commissioned illustration (ILLUSTRATOR_BRIEF.md), ~8 scenes each painted as two aligned stories (1950s, today) with objects on separate layers. Code brings them to life: parallax, moving light, rain/smoke, ticker, lamp, title cards, transitions.
- A code-only fallback (scenes drawn in code) keeps development unblocked until illustration arrives.
- Then / Now rendering: Story 2 in the manifest's `reveal` slot (with its live people in the second sprite canvas), a WebGL page-curl shader between the two; layers load per room as the visitor approaches.
- Tiers chosen automatically (GPU/device hints, then the frame rate each sustains, manual override): High full effects; Mid reduced; Lite static scenes, < 2 MB total.
- Server-rendered, readable with JS off. Keyboard nav, visible focus, SR labels, live regions for interaction results, reduced-motion version of every animation.
- Budget (Neel, 2026-12-15; quality first, report every size). Once the backstory loader exists: film start ≤ 60 KB JS gzip, its first panel visible within ~1 s on a mid phone on 4G; everything else loads behind the film in priority order (hero and first room, then rooms in tram order), no fixed cap; returning visitors (no film) see the hero quickly from cache (report it); /ledger stays light and never waits for the film or heavy bundles. Until the loader exists: first load stays as on this branch (tests/budget.spec.ts), per-visit cap 340 KB gzip.
- Frame rates (Neel, 2026-12-22; lib/tier Governor, tests/rate.spec.ts). Full motion: the display's refresh rate, no cap; steps down only if it can't sustain about 55 fps. Calmer: 60 at most; if it can't hold that, locked to an even 30; steps down only below about 27. Still pictures: the last resort. Motion is by time, never by frame: the same speed at 30, 60 and 144. Loading and entering a room never cause a step down; one step back up per visit, after a minute steady; a manual choice always wins. Springs, every animation interruptible, no layout shift, next scene prepared before it's reached. Every section has a URL and a share image.

## Defaults to avoid (state which each proposal avoids; extend if a mockup drifts)
General: cream, off-white or beige backgrounds · italic accent words in headlines · numbered "01/02/03" section labels · monospace labels · pill-shaped buttons · terracotta, amber or vermilion accents on a light ground · fonts: Georgia, Playfair, Fraunces, Inter, Geist, Neue Montreal, Editorial New, Instrument Serif, JetBrains Mono, Fira Code, Space Mono, IBM Plex, Monaspace · decorative gradients, glassmorphism, glows · uniform fade-up entrances · entry gates (click to enter, enable sound, gesture gates) · counting loaders or any loader · word-by-word grey-to-white scroll reveals · scramble/decode text · chromatic aberration, RGB-split type, bloom · cursor dye-trail fluid heroes · Roman-numeral or numbered chapter indexes (the film's "Case No. 2" title card is a diegetic film device, not a section index; keep it on title cards only).
Detective: corkboards with red string, magnifying-glass icons or lenses, fingerprint backgrounds, chalk outlines, "CLASSIFIED"/"TOP SECRET" stamps, typewriter-font body text.
Fake vintage: sepia washes, heavy film grain, scratches, burnt or torn paper, vignettes everywhere. Retro comes from composition, painted light, lettering and colour, never overlays.
Noir: constant rain at night, venetian-blind shadows on everything.
Stereotyped India: generic mandalas, marigold borders, elephants, saffron everything, "exotic" ornament.
Money: falling-cash animations, dollar signs, stock-photo trading screens.

## Experience rules
- Hook within 5 s: scene already alive at load (light, smoke, ticker), people respond at once, title lettered within ~2 s. (The backstory loader film, when built, is the planned exception to "No loader".)
- The visitor is always investigating: people respond to hover/tap, the Investigator, Then / Now, scroll velocity drives parallax and light.
- Micro-interactions: evidence links reveal their source line, buttons stamp/ink in, numbers settle like a ticker.
- Rhythm: intensity rises and falls, never flat, never zero, no two peaks back to back.
- Per-visit variation (light, weather, which case file is on top).
- Text sits in calm zones; body text keeps 4.5:1 over any scene.

## Working style
Deliver each step at the intended scope; routine calls are mine, stop only at gates or when readings of the brief diverge materially. Keep PROGRESS.md current; docs as short as their substance allows. Subagents only for sizeable independent work. Commit at every meaningful step. End each step leading with what was done and what is needed from Neel.

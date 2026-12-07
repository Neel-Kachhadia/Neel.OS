# PROGRESS

## Done before this direction (kept)
- Next 16.4.2 + TypeScript + Playwright scaffold; content system (evidence.json, 139 figures, prebuild quote check, CONTENT_SOURCES.md, credits verified); RESEARCH.md (22 sites); COPY.md layer-1 drafts (copy rules still apply; paint wording to be recast as cases).
- Paint direction (superseded 2026-11-04): tag `archive/paint` in the private Neel.OS-archive repo.

## Step 1 — Dalal Street Files: look and feel (no production build)
- [x] 1. CLAUDE.md and PROGRESS.md updated; branch `dalal`
- [x] 2. MOODBOARD.md (refs in research/moodboard/, images gitignored)
- [x] 3. PALETTE.md
- [x] 4. TYPE.md (three display + body pairings)
- [x] 5. Style frames at 1440 and 390: intro poster; ARTC with lamp reveal (mockups/dalal.html → mockups/shots/)
- [x] 6. ILLUSTRATOR_BRIEF.md
- [x] GATE: feel APPROVED 2026-11-04, type pairing A

## Step 1b — fixes from Neel's review
- [x] ARTC reveal as a painted X-ray cutaway (clerks, tubes, buried A2 clerk, copy slip to A3, figures as tags/stamps; shape-following wipe)
- [x] Evidence cards: one figure, label, class, Source ↗
- [x] People: fewer, varied posture/clothing/grouping
- [x] Painting: perspective, depth layers, low key light with rim, asymmetry, form-following strokes
- [x] Intro: billing block, ticker fits
- [x] Copy: "Who held up request #4,812?" [DRAFT]; UV is a forensic device
- [x] Illustrator brief: one-painting-per-scene option
- [x] Re-render intro + ARTC (surface + reveal) at 1440 and 390 → reviewed 2026-11-04: look LOCKED; the code painting is now placeholder/fallback only
- [x] Quick fixes: camera closer to the counters; street with neighbours, pavement and wires; X-ray keeps cornices/windows/sign, larger interior, smaller tags
- [x] ILLUSTRATOR_BRIEF.md finalised for Option 1 (one painting per scene, desktop/phone crops; separate compositions for scene 1 and the scene-8 poster)

## Phase 2 — production build (code placeholders until the paintings arrive)
- [x] 1. Tiers (lib/tier.ts: hints → high/mid/lite, frame governor steps down, never below a visitor's manual choice; footer "Effects" control, `?tier=`) and springs (lib/spring.ts)
- [x] 2. Per-object reveal masks + forensic lamp (lib/engine.ts: one WebGL canvas, the object's own silhouette grows from the lamp point; touch tap, focus/Enter, Reveal all; Lite = CSS mask reveal)
- [x] 3. Title card + iris (CSS, scroll-linked, interruptible; JS off = plain sections)
- [x] 4. ARTC interaction: A2 stalled/healthy, Backup copies on/off, Reveal all; lib/artc-sim.ts driven by evidence.json (soak p50/p95/p99, stall, 5 ms copy delay, attempt limits); live region; cards; "How it works"
- [x] 5. Reduced motion: GL off, surface and reveal side by side, everything as text
- [x] GATE: ARTC passed review 2026-11-04 (external score 7/10)
- [x] Review fixes, ARTC: verdict beat [DRAFT]; Case No. 1; text >= 12 px, solid copy column, automated contrast check (tests/readability.spec.ts); phone bench sticky only after the heading, phone crop on A2; four objects (A1, A2, A3, routing desk) with Reveal all in sync; plain How it works; clock hint; shorter ink band before the title card
- [x] Review fixes, site: nav (Cases, Résumé, Contact, Effects); hero summary [DRAFT] + links; Auto caps at Reduced under OS reduced motion; OG/Twitter tags, a URL and share image per section (/artc ... /contact; scripts/share-images.mjs); end card; case files for unbuilt cases (question, sentence, role, credits, source)
- [x] 6a. InferScale, Case No. 2 (newsroom teleprinter room): objects press / rack / tray / board; FIFO vs SA-WDS toggle; lib/inferscale-sim.ts (queue order per policy, turned-away share from evidence; one print speed in both, the measured output drop shown as figures only); 4 cards, verdict, How it works; shared components/Room.tsx, lib/sprites.ts
- [x] GATE: InferScale approved 2026-11-05 (review 2: 8.3/10; design 8.8, usability 7.6, creativity 9.0, content 7.0, animation 8.4)
- [x] Review 2 fixes (2026-11-05):
  1. hydration: `suppressHydrationWarning` on <html> only (the head script adds `js` before hydration)
  2. metadataBase = NEXT_PUBLIC_SITE_URL, else https://neelkachhadia.vercel.app; no localhost in the built HTML
  3. Next: 16.4.2 (2026-10-15) is already the newest stable release at least two weeks old (16.4.3 is 2026-10-23); no upgrade. Build re-measured (recordings below)
  4. Still budget: masks stored as white + 16-level alpha (scripts/optimize-scenes.mjs, run by export-placeholders; 472 KB -> 32 KB); Still loads a reveal image only when its object is first revealed. tests/budget.spec.ts: whole visit and an eight-scene projection both < 2 MB (uncompressed bytes)
  5. Effects switch: a load in flight for the old tier is dropped (it could hide the painting while WebGL was off: a blank scene); old textures freed. tests/tier-switch.spec.ts (Auto -> Full -> Still -> Full, slow and fast; headless and headed)
  6. Easing: spring curves sampled from lib/spring.ts as CSS linear() (--ink-in critical, --stamp 8% overshoot); ticker steps and settles; no linear or bezier easing left
  7. InferScale: In order -> Chat first pairs on every card; two-option segmented control; SA-WDS in plain words beside it
  8. ARTC: trial figures carry the README's column heading (p50 / p95 / p99, line 115), shown in the source line and checked by the source check
  9. Case files: no repeated lines (solo role and "what it is" quote dropped); one-line "Case closed" each: KavachPay, BharatTerminal, NeuroFin on a design statement labelled so
  10. Nav: active case named beside "Cases" and marked in the list; Effects label shown on phones. End card: "Email Neel" primary; no empty screen below. KavachPay credits stack on phones
  11. Web résumé option at /resume (not linked, noindex): the PDF's text without the phone number; lines with no README source flagged CHECK
- [x] 6b. FleetRight, Case No. 3 (the Fleet Lodge: rooms = servers, floors = machines, wings = zones): objects lodge / reception / booth / tariff; lib/fleetright-sim.ts (planner, separately written inspector, spoiled plans, floor closing; tests/fleetright-sim.spec.ts); crowd slider, Close floor 3, Slip in a bad plan; one measured figure (planner 196.9 ms), three simulated cards; evidence fr.planner.scale and fr.scenarios added
- [x] GATE: FleetRight approved 2026-11-05 (review 3: 8.7/10; design 9.0, usability 8.2, creativity 9.2, content 7.8)
- [x] Review 3 fixes (2026-11-06):
  1. Phone rooms: as the panel rises the scene keeps the top 40% (slid to keep its objects in view; engine `bandOf`), the panel is cut at the band's edge, and the controls sit right under it; nothing is pinned over the copy (tests/mobile-band.spec.ts)
  2. Cold-scroll stalls: scenes load a screen early and prepare in idle time (mask packing, compositing and each texture upload in its own idle callback); images decode off the main thread (createImageBitmap); Still pre-decodes its painting. scripts/profile-scroll.mjs (long tasks over a steady scroll, cold then warm): before 3 × 104-131 ms on desktop High; after 0 on every tier and width, cold and warm
  3. README markdown stripped wherever a line is quoted (`plain()` in content/index.ts; tests/plain.spec.ts, and a page test for `**`, backticks, link syntax)
  4. FleetRight: the live line names the change made (crowd grew/thinned, floor closed/reopened, plan refused) until the lodge settles; "Slip in a bad plan" stamps once and stays pressed while the verdict shows; the 6/3/6 card is a tally across the full row
  5. Case files: title cards measured at 50-60% of the screen (test); body widened to two columns; "Solo project" tag (GitHub contributors: only Neel, checked 2026-11-05); NeuroFin closes on expense classification (README line 9) plus one plain sentence [DRAFT]
  6. Easing: the spring curve now sits inside every keyframe (ink, stamp, press, hint-in, ticker run) and the clock ticks with a spring each second (no steps()); checked in the built CSS
  7. Nav keeps the last case reached lit between cases; canonical link on / and /resume; bundle: 182.2 KB JS gzip per visit (all chunks 215 KB), CSS 6.4 KB gzip; Effects switching re-tested headed
  8. Re-recorded with no other browser busy (table below)
  Résumé: nav, hero and end card link /resume (no phone number, indexed, "Download PDF" button, back link); the three unsourced lines stay marked CHECK
- [x] 6c. KavachPay, Case No. 4 (the payments hall: teller's cage with the limit dial, strong room, receipt desk, mandate on an easel): objects cage / vault / seal / mandate; lib/kavachpay-sim.ts (reserve first vs check-then-pay, runners' limits inside the agent's, step-up over a cap, cascading revocation, a receipt per decision; tests/kavachpay-sim.spec.ts); controls: Limit check (Reserve first / Check, then pay), Send a burst (one-shot), Revoke the mandate; no measured figure anywhere: four design-statement cards labelled so; team credits in the room
- [x] GATE: KavachPay approved 2026-11-06 (review 4: 6.84 as is, 7.27 with final copy, vs 7.92 for the Renaissance Edition), and its simulation line "What the README guarantees is below."
- [x] Review 4, P0 (2026-11-06, commit 641c826):
  1. Auto quality: the governor gets the raw frame gap (it was given the clamped 64 ms step) and ignores gaps over 200 ms and frames while the tab is hidden or unfocused; it never steps down for a lost focus; every step down is logged with its reason (`[effects] high -> mid: ...`, `engine.downgrades`); tests/spring.spec.ts
  2. Touch targets >= 44 px on every link, button, summary, select and input (tests/targets.spec.ts); captions, source lines, tags and labels >= 15 px (readability test floor 15 px); case titles wrap; toggles name the action ("Stall A2" / "Recover A2", "Turn copies off", "Reopen floor 3", "Restore the mandate", "Cover all") with the state shown beside them
  3. Type: Rozha One only on lettered titles; Mukta for decks, cards and body; letter-spaced caps only on case numbers and the ticker
- [x] Review 4, P1 (2026-11-06), all four rooms:
  4. Events as motion: a camera push (~15% for ~0.6 s on a spring, then a drift back) toward each change. ARTC: A2's lamp flickers out over 300 ms, the slip jams in its tube with squash and stretch, the copy springs to A3 (overshoot), A3 brightens as it lands, the queue at A2 grows. InferScale: rack slips on springs, the scale tips with overshoot. FleetRight: the door, floor 3, a refused plan slapped on the booth window (squash). KavachPay: needle on a loose spring, shutter slams down with a bounce, step-up bell swings, burst
  5. Scroll camera in every scene (engine `camera`): ~4% dolly and ~2° orbit across the scroll on springs, per-depth parallax (sky, scene, fore props); DOM tags and buttons ride the same transform; off under reduced motion and on Still
  6. Reframed so the subject fills ~60-70% of the frame; fore layers of props (ARTC news stand, lamp post, bicycle; InferScale desk edge, typewriter, spike, hanging lamp; FleetRight handcart, lamp post; KavachPay writing desk with inkwell, passbook, slips, and a near lamp); neighbours repainted with cornices, shutters, balconies and signboards; ARTC facade windows no longer shear (hidden faces skipped); people are period figures at ~1.35x life, ~2x their old size
  7. Idle life, cheap enough for Reduced: breathing people, walkers, ceiling fans, dust in lamp light, paper fluttering, birds, the intro tram leaving and the next arriving (`tramAt`, tested)
  Still views: figures the site animates are baked on a small transparent "cast" layer (~9 KB per scene at 1x) shown by the Still tier, reduced motion and JS off; WebGL skips it
## Completion (branch per phase from main, preview on Vercel, never merged without Neel)
Part 1, complete the portfolio: **done** (C1–C4 merged into main 2026-12-06; branches deleted). Open: only the résumé items under "Open inputs needed from Neel".
- [x] C1. Audit of everything unfinished + BharatTerminal, Case No. 5 (branch `complete-1-bharatterminal`)
  - [x] Audit (Step 0), Neel's answers 2026-12-05: board = NIFTY spot + option strikes, prices invented and labelled so; "Guess a price" as the contrast, stamped GUESSED every time it shows; evidence for README lines 146-152, 160, 355-363 (class design); drop "Drag through the day"
  - [x] Scripts run on Windows: Chrome path and display from `CHROME_PATH` / `DISPLAY` (Linux defaults), scripts/browser.mjs
  - [x] Evidence: 9 new `bt.*` entries; 150 figures verified
  - [x] Simulation (lib/bharatterminal-sim.ts, 12x time, tick kept for the README's longest 60 s, chain 15 s, refused fetches, blank vs guessed) + tests/bharatterminal-sim.spec.ts
  - [x] Placeholder painting: quote hall with a 30-tile board (NIFTY row + 4 strikes), brass plate "PRICES INVENTED · NOT MARKET DATA", wall clock, steel cupboard, ticker on a pedestal, chalk boy on a rolling ladder, clerks' desk, fore desk; 4 objects with `lamp` (ticker mechanism, quotes xray, wallclock mechanism, almirah xray); Still 98 KB at 1440 / 34 KB at 390 (1x)
  - [x] Room (components/BharatTerminalRoom.tsx): prices chalked on, wiped with a smear when they run out, guessed tiles in oxblood stamped GUESSED; the boy's ladder rolls to the wiped column; feed lever on a spring, ticker wheel and tape; a REFUSED card swings under the clock; camera pushes on cut, first blank, refusal and mode change. Reveal: slips with time left (UV bars), NO DATA slots, GUESSED slips, the fetch wheel running down with a cross per refused fetch, the cupboard's drawers filling
  - [x] Tests: room test, mobile band, readability; all 89 pass (1 skip is the phone-only band test on desktop)
  - [x] Engine: room load no longer a long task (textures uploaded and masks packed in strips across idle moments)
  - [x] C1 fix round (Neel's review 2026-12-06):
    1. Board lettering chalked: Kalam Bold (OFL, ITF) subset to 7 KB, each character off its line and grain-rubbed (lib/chalk.ts, sprites cached, at most 8 new per frame); headings painted on the slate (no white strips); the live line, ALT and readability test unchanged
    2. A price that runs out is wiped into a haze at once (never left up stale); the chalk boy then chalks a small dash in it; NO DATA stays in the reveal
    3. Board in three panels with aisles; four fixed ladders in the aisles and at the ends; the boy walks the floor (head below the plate), climbs beside the column and never covers a cell, heading or the plate (plate now two lines under the middle panel); hidden behind the clerks' desk and the feed's pedestal
    4. Sign lowered and the Devanagari leads on the left; the sign belongs to the board's object, so the phone band keeps it below the nav; fully visible at 1440 and 390
    5. Reframe: board ~11% wider; a street view in the window (clipped to the window), a second clerks' desk and a broker reading by the window fill the left third. Still at 1440: 93.5 KB (was 97.9 KB): lighter wall/floor dabs, cast and scene encoded a little harder, cast prices without grain
    6. Tags, card labels, How it works entries and lamp texts marked DRAFT; all BharatTerminal drafts listed in COPY_REVIEW.md
    LinkedIn: /in/neelkachhadia everywhere (site, web résumé). Long tasks: the 59 ms one is gone (it was the board's first frame lettering everything at once); 0 at both widths, cold and warm
  - [x] GATE: Neel approved C1 (2026-12-06); merged into main, production deploy Ready, branch deleted
- [x] C2. NeuroFin, Case No. 6 (branch `complete-2-neurofin`)
  - [x] Before NeuroFin: revealed tags never overlap each other or the nav (engine `declutter`: tags pushed apart from their anchors only as needed, below the nav, inside the phone band; a crowded phone band shows each tag's big and last line); tests/tags.spec.ts on every room at 390 and 1440 (it caught ARTC, InferScale, FleetRight, KavachPay and BharatTerminal)
  - [x] scripts/evidence-gen.py holds every hand-added entry (`fr.planner.scale`, `fr.scenarios`, ARTC `cols`, the `bt.*` entries) and reproduces content/evidence.json byte for byte; `--check` compares, tests/evidence-gen.spec.ts fails on any diff
  - [x] Step 0: plan (read only); Neel approved 2026-12-06 with answers: README-only (no new NeuroFin README commit exists; still pinned at `1bbc81c`), festival = next on a fixed list by the IST date (lib/festivals.ts, dated table 2026 to Jan 2028 from the DoPT 2027 holiday list, officeholidays.com and hindu-blog.com; Eid dates depend on the moon sighting), Gujarati in Mukta Vaani for the shop board and the ledger's margin kinds, layer-1 link GitHub, demo video as "Watch it run" in How it works
  - [x] Step 1: the room. A Kalbadevi accounts shop: clerk's ledger (X-ray: pencilled kind under each entry, a forecast line), cash register (mechanism: wheel and three chutes), three tins (UV: each note marked for what it is set aside for), evening paper (infrared: README line). Sim (lib/neurofin-sim.ts, all invented): a month in 48 s, two errand boys bring slips, payday splits the salary 20/70/10 into tins; "Sorted by kind (NeuroFin)" vs "One drawer"; hand in a bill; Payday. Ledger in Kalam (subset 8,100 B), Gujarati margin kinds and board in Mukta Vaani Bold (subset 8,416 B), loaded only near the room. Cards and tags: features as the README lists them (`nf.tax`, `nf.budget`, `nf.festive`, `nf.agents`, new `nf.insights`, `nf.guidance`), no measured figure anywhere. Engine: `push` ignores an anchor that is not a point (a list anchor blanked the camera). Tests: NeuroFin room flow, sim (6), tags and phone band on neurofin, readability on the room and cards; site test now checks all six rooms are built. Still: 91 KiB at 1440 / 84 at 390; scroll profile 0 long tasks; recordings below
  - [x] Fix round (Neel's review, 2026-12-06): the camera brought down to a seated customer's height and in close, so the counter fills about 60% of the frame; the ledger in the middle, large (rows about 30 px at 1440, 18 px at 390 on a taller page), four columns in Kalam Bold, all English (kind in oxblood, particulars, rupees, paid from); tins moved to a ledge behind; a push into the book as entries are written (every handed-in bill); One drawer on the surface: kinds struck through in oxblood, "drawer" in the paid-from column, the tins shoved aside and leaning, the register's drawer open on a heap of coins, the advice card stamped UNSORTED; Sorted springs it all back. Errand boys come in from the street door at the right along the counter's front, below its top edge in the frame, never over an object; two distinct boys (shirt and satchel, shorter; kurta, taller, hands the slip up). Language: English labels everywhere, Gujarati only as the sign's small second line, painted in (Mukta Vaani no longer served; phones leave the sign unlettered because the nav covers it). New test: the ledger's painted rows measured in a screenshot of the live room (lettering ≥ 20 px at 1440, ≥ 13 px at 390, ink and kind 4.5:1 on the page, both modes)
  - [x] Neel: review on the preview, rewrite the [DRAFT] copy (COPY_REVIEW.md, Case No. 6), gate (copy done in C4)
- [x] C3. Film language (branch `complete-3-film`). Step 0 approved by Neel 2026-12-06 with these decisions:
  - Transition = A, the tram down Dalal Street, shortened to ~50% of a screen per stop (~3 screens in all). The Cases menu and every section URL jump straight into the room, never riding the tram.
  - Poster memory: this tab only (sessionStorage), gone when the tab closes. The effects phases may revisit this for the case notebook.
  - Poster name: optional "Starring ___" input, this tab only (sessionStorage), max 24 characters, plain text (escaped, never rendered as HTML), default "The Investigator".
  - Credits: KavachPay payments layer credited as NASHG80 (real name only if the teammate agrees; ask Neel); add "Built with Next.js · WebGL · TypeScript"; thank-yous: none unless Neel names some; keep "समाप्त" as a small second line under "Case closed".
  - Sound: out of scope by Neel's decision (not in C3, not planned later).
  - Order: fix the four flaky-test causes, then items 1-5, a commit after each; same verification and report as C1/C2; stop; don't merge.
  - [x] Flaky tests (commits 859679d, a ledger follow-up; then 5 full-suite repeats: 540 passed, 0 failed; a fifth cause found on the way: under load the camera's push moved the book between reading the row boxes and the screenshot, so the test measures only frames where the boxes held still) (20 full-suite repeats: 20 of 2,200 failed, four causes):
    a. NeuroFin ledger readability (16/40): fixed 5 s wait, live painter never reported the ledger under six workers (maybe no WebGL; log engine state to confirm). Fix: wait for the ledger report up to 20 s; with no WebGL fail with that reason.
    b. Every view readable (2/40): KavachPay "Send a burst" 3.18:1 once, probably caught disabled mid-burst. Check the disabled style; below 4.5:1 = real bug, fix CSS; else wait for controls to settle.
    c. Tags (1/40): FleetRight phone showed no tags; "Reveal all" clicked before the room loaded. Wait for the room first.
    d. Phone band (1/40): `net::ERR_NETWORK_CHANGED` on load (Windows network). Retry the load once on that error only.
  - [x] 1. Poster title sequence (0ac5438; the billing plate goes down with its first line, not empty for 2.8 s): letters painted like a sign painter (outline, brush-edged face sweep, drop shadow slides in). NEEL KACHHADIA 0-0.7 s, "in" 0.75 s, THE DALAL 0.8-1.4 s, STREET FILES 1.3-1.95 s, Devanagari 2.2-2.7 s in three word strokes (joined letters can't split), billing block 2.8-3.4 s line by line like letterpress. Scene alive behind (tram, birds, ticker); no loader, nothing to click. Reduced motion / JS off: finished poster at once (delay only with JS on and motion allowed). CSS only (~1.2 KB gzip, +0.6 KB HTML). Profile; LCP stays ~400 ms.
  - [x] 2. Transitions, the tram (b2a2914; tests/tram.spec.ts; a page loaded inside a room had its iris shut, fixed): between rooms a short street stretch on native scroll; the tram stays put while code-drawn building fronts slide past on two depths (one canvas, drawn only while that stretch is on screen, no images). Each case is a building: telegraph exchange, newspaper office, hotel, bank, Stock Exchange, accounts shop. The title card is lettered on its signboard (real text, SR-readable), the iris opens centred on its doorway, the room paints in stroke by stroke by scroll position (shader brush strokes over a plain underpainting, no textures; reverses on scroll back). Optional: sky darkens a little per stop. Still tier: building front drawn once, then a cut. Reduced motion: building and sign still, then a crossfade. ~6 KB JS + ~0.6 KB shader.
  - [x] 3. Credits ending (e86df5b; #credits roll, then #contact with CASE CLOSED and समाप्त; tests/credits.spec.ts JS on and off): ink section after Case No. 6, server-rendered, readable with JS off; the visitor's scroll is the roll (no auto-scroll). Six cases with number, question ([DRAFT]) and project; Neel on all six; KavachPay also Arnav Bhandari (authorization core, Attack Lab scenario isolation, child mandates), NASHG80 (Razorpay payments layer), Kalp Rambhia (dashboard, Mandate Studio, Attack Lab page) (only KavachPay has other contributors on GitHub); "Every figure quoted from the projects' READMEs at pinned commits"; lettering: Rozha One and Kalam (ITF), Mukta and Mukta Vaani (Ek Type), SIL OFL 1.1; "Paintings: placeholders drawn in code; no AI imagery"; "Built with Next.js · WebGL · TypeScript"; "Written, directed and built by Neel Kachhadia". Then "Case closed" (small "समाप्त" below) with the contact links, replacing "The End". ~1.2 KB, no JS.
  - [x] 4. The visit poster (ccf6709; tests/poster.spec.ts; a case skipped past by a jump is not counted as opened): records in sessionStorage only (nothing uploaded, no tracking): cases reached (iris fully open), objects revealed + technique, controls tried, IST time-of-day bucket (morning/afternoon/dusk/night), an easter-egg list (one call for later phases). Never: identity, IP, fingerprint, pointer paths, exact timestamps or durations. 1080x1350 canvas in the palette: ground follows the bucket; title lettered with the site's shadow and outline; skyline of the six case buildings reusing the street drawings, opened ones lit; billing block "starring <name>" (input above), cases opened, techniques and controls, "CASES CLOSED n OF 6" stamp, "Special appearances by..." for eggs. Download PNG; Share where files can be shared. Text alternative + visible list from the same facts. ~0.8 KB always-loaded recorder; poster code (~6 KB) loads near the credits; drawn only on the button press (30-80 ms).
  - [x] 5. Rhythm (80b8525: busy streets before ARTC, InferScale, KavachPay, NeuroFin; quiet after InferScale and after KavachPay; street buildings seeded each, far row slides the right way) (intensity 1-5): title 4 · poster held 2 · street 2 · ARTC card 3 · ARTC room 4 · ARTC panel 2 · street 2 · InferScale 3 · street 1 · FleetRight drag 5 · street 2 · KavachPay burst 4 · street 1 · BharatTerminal blank 3 (held, tense) · street 2 · NeuroFin 4 · credits 1 · case closed 2 · visit poster 4. Peaks always separated by a street or reading section; heights vary.
  - Budget: ~16 KB gzip total (13-14 KB JS), no new images; counts in the Still budget (~16 of the 42 KB left on phones). Scroll profile cold and warm, target 0 long tasks; street canvas ~1-2 ms/frame only while on screen.
  - [x] Verification: full suite 122 passed (2 skips are phone-only tests on desktop) after every item; 5 full-suite repeats after the flaky fixes 540/540; scroll profile 0 long tasks cold and warm at 1440 and 390 (two runs); recordings below (0 errors); Still: whole visit 1761-1770 KB, projected 1910-1925 KB for the intro and six rooms (the budget test had projected seven rooms at the heaviest's cost; Contact is unpainted, so six)
  - [x] Fix round (Neel's review of the preview, 2026-12-06):
    1. Street repainted in the code painter's language (lib/street.ts): form-following dabs on paper grain, the intro's dusk palette (sky deepening a little per stop, lit cloud undersides), low sun from behind-left with warm rims on cornices and the sunlit side faces, side faces toward the vanishing point, a three-quarter tram, period figures from lib/sprites walking the busy streets. Panoramas (sky, far row, near row, tram) painted once per stop in idle slices of ≤ 9 ms from 2.5 screens away, two stops cached; each frame only places them and walks the figures. Still code-drawn, no images; JS per visit 216.5 → 218.8 KB gzip.
    2. Devanagari: the subset already kept every glyph and GSUB/GPOS (893 glyphs); the broken समाप्त was Rozha One's own प्त ligature, which reads as ब. Spelled with a joiner (प्‍त) so the font draws the half form. tests/devanagari.spec.ts renders every Devanagari font string with the site subset and the full font (fixture) and requires a match, and rejects the misreading conjunct. भाव, केंद्रीय तार घर and समाचार are painted into images from the full fonts; हिसाब पेढी is Gujarati, painted (not a font).
    3. Visit poster composed like the intro poster: the intro's own painting (phone layers @2x), title lettered as on the site, the six case buildings painted in the street's dabs with windows lit for the cases opened (unopened ones dimmed, name plates greyed), a one-sheet billing block (starring, name at 64 px, "in" cases, techniques, controls, special appearances) set right under the buildings. Empty visit: no stamp, an invitation line instead; the stamp appears from 1 case. Test: empty-visit poster.
    4. /contact title "Case closed".
    5. Budgets: tests/budget.spec.ts gate is the measured full visit (Still < 2 MB), projection logged only; new JS test: every script the visit loaded (performance entries, fetched and gzipped), ceiling 225 KB; LCP annotated against 500 ms (1440) and 600 ms (390).
    Verification: full suite 128 passed (2 phone-only skips); scroll profile 0 long tasks cold and warm at 1440 and 390; budget test JS 218.8 KB both widths, LCP 352 / 360 ms; recordings below (0 errors) with LCP 504 ms at 1440 (ceiling 500) and 672 ms at 390 (ceiling 600). The LCP element is the hero summary text, so LCP is first paint; it swung 216-672 ms between back-to-back batches on this laptop with other apps busy (a try with inlined CSS was no steadier and was reverted). Over the ceilings only in the loaded recording runs.
  - [x] Two more fixes (Neel, before merging): (1) no blank street frames: the street's layout is decided at once and a flat sketch of the same street (the Still language) is drawn until the painting is ready, then the painting crossfades over it in 0.4 s (a cut under reduced motion and on Still); the stop is also prepared while its room is open, after the room has loaded, so scrolling back after a jump finds it painted; tests/tram.spec.ts "fast scroll and jumps" (straight to four stops with no approach, then a Cases jump and back up: every first frame has detail; at least one stop reached before its painting). (2) Poster painting from the intro's desktop layers, cropped tight around the clock tower (no sliver of a building at either edge), the clock under the title, the stamp moved left. Also: an early "Reveal all" is kept for objects the engine already knew; the Still tram test polls instead of a fixed wait. Suite 130 passed twice (2 phone-only skips); scroll profile 0 long tasks (one 50 ms task in one of four 1440 cold runs).
  - [x] Neel's gate: approved and merged into main 2026-12-06 (with C4).
- [x] C4. Copy (branch `complete-4-copy`, based on `complete-3-film`, merged after it into main 2026-12-06; C4 needs C3's ending and poster copy). Neel's review applied to COPY_REVIEW.md (marked done): hero summary, links confirmed, captions for InferScale, FleetRight, KavachPay and BharatTerminal, KavachPay burst-naive live line and verdict 1, NeuroFin drawer live line; every other id OK as written. Every DRAFT badge and flag removed (the résumé's CHECK lines kept, as their own `Check` mark). tests/copy.spec.ts: no DRAFT badge or [DRAFT] marker rendered (/, /resume, /contact, /artc, /neurofin, both widths); every string within its limit, every live state included; limited lines inside their boxes and each case question on one line at 390 and 1440. It found the room panels' questions wrapping at 1440 ("How many rooms", "The overspending"): the panel heading now sizes clamp(36px, 3.8vw, 56px), one line from 1024 to 1920. Without the badges NeuroFin's tags got narrower and on the phone two (expense classification, budgeting) were pushed sideways into each other against the screen edges; the declutter now separates a pair up and down when they cannot stand side by side (tags test 10/10). Verification: source check passes, full suite 142 passed (2 phone-only skips).
  - [x] /resume leaves out the lines without a source entirely (no CHECK mark on the public page); test in tests/copy.spec.ts. There are four such lines (two share the "fine-tuned" flag), listed below for Neel to fix in the résumé.

2026-12-06: Site renamed to The Dalal Street Ledger by Neel's decision.

Part 1.5 (Neel, 2026-12-06) — DONE 2026-12-07 (A, B and C merged into main): three parts, each on its own branch from main, in this order. Rules as Part 1: authored by Neel Kachhadia <kachhadianeel155@gmail.com>, no AI attribution, no force-push, main only through merges Neel approves, every figure from evidence.json via fig(id), no invented copy ([DRAFT] and listed).
- [x] A. Rename to "The Dalal Street Ledger" (branch `rename-ledger`, merged a3155d1, production confirmed, branch deleted; title lines set to one width, share images regenerated without the hero card; suite 146 passed). Case vocabulary stays (Case No., Case closed, the Investigator, the lamp).
  - Intro lettering THE DALAL / STREET LEDGER, balanced at 1440 and 390; title-painting sequence re-timed for the new letters.
  - Devanagari subtitle दलाल स्ट्रीट का बही-खाता (painted or subset font, every glyph and conjunct correct); in tests/devanagari.spec.ts, old string removed.
  - Page titles, meta, Open Graph/Twitter, all share images regenerated; visit poster title; credits; end card; alt and SR text.
  - README.md, CLAUDE.md, COPY.md, TYPE.md and other docs. PROGRESS.md keeps history plus one dated line "Site renamed to The Dalal Street Ledger by Neel's decision."
  - package.json name dalal-street-ledger. Do NOT rename the GitHub repo, Vercel project or domain.
  - Grep (case-insensitive) "street files", user-facing "files", "फ़ाइल्स": nothing user-facing left.
  - Build, all tests, push; if all pass, merge into main (normal merge), confirm production, delete the branch; report frames of the intro at 1440 and 390 and the poster. Then Part B Step 0.
- [x] B. Two paths from the hero + full portfolio (branch `complete-5-ledger`, merged 2026-12-07, production confirmed, branch deleted). Explorers take the film, recruiters a classic portfolio in one click; no entry gate, scrolling still rides the tram.
  1. Two tickets on the intro poster (in-world, lettered like the billing block, 44 px targets, keyboard reachable): "Ride the tram · six cases" (scrolls into Case No. 1, as scrolling does) and "Open the ledger · the quick read" (/ledger).
  2. /ledger: complete classic portfolio, server-rendered, no WebGL, no animation beyond a subtle fade, readable with JS off, prints cleanly, clean ledger paper in the site's palette and type (Rozha headings, Mukta body, Kalam only for small handwritten touches). Sections: About (hero summary; roles sought; availability; Mumbai and relocation/remote) · Toolkit (grouped: languages · backend and data · AI and agents · frontend and graphics · infra; each tool links to the project that proves it; no skill bars, percentages or self-ratings) · Projects (all six: one plain line, strongest sourced figure with its class label or "Feature, as the README lists it", KavachPay credits as verified, repo link, "See the case →" into the room) · Experience and achievements (only what the résumé backs) · Education (DJSCE Mumbai, B.Tech Electronics & Telecommunication, 2024–2028, Honours in VLSI; confirm against the résumé) · Contact (email neel1234kachhadia@gmail.com with Copy button, GitHub, LinkedIn /in/neelkachhadia, résumé: PDF hidden until supplied, link /resume). Own share image and meta.
  3. Unified navbar on every screen (film and /ledger): Cases ▾ · Ledger · Résumé · Contact, plus Effects in the film; active state; works at 390 (collapse into a menu if needed, 44 px targets).
  4. The Stock Register: a short ledger page in the film after Case No. 6, before the credits, Kalam on ledger paper like NeuroFin's ledger; rows tool · case(s) · Source link; toolkit grouping; quiet beat; readable as text with JS off.
  5. Sources: tool list only from the six repos' manifests (package.json, requirements.txt, pyproject.toml, Cargo.toml) and READMEs at the pinned commits, in evidence.json as class "stack". No tool without proof.
  Budgets: JS under 225 KB gzip (/ledger almost none); Still under 2 MB; 0 long tasks on scroll.
  Step 0 (read only, then STOP and ask Neel): proposed tool list with proof; project card figures; every experience/achievement line in the résumé (public/resume source, content/resume.ts) quoted, and whether it backs Mumbai Hacks 2024, Amazon 10,000 AI Ideas Challenge (Top 300 semi-finalist), Odoo Hackathon; layout of /ledger and the tickets at 1440 and 390, byte costs; questions: (1) roles sought, (2) availability and relocation/remote, (3) which achievements, (4) anything missing (internships, roles, open source).
  Built on `complete-5-ledger`, not merged (Neel reviews the preview). Neel's Step 0 answers (2026-12-06): no roles or availability anywhere; Achievements = the Amazon line only (content/ledger.ts ACHIEVEMENTS, add entries there); KavachPay lists only Neel's layer, the team's AWS/DynamoDB/Razorpay apart; toolkit Core / Also used, FAISS, Weaviate, TensorFlow, MongoDB dropped; /ledger static HTML with < 1 KB inline script; tickets replace the hero's Résumé/Contact buttons.
  Done: 62 stack entries in evidence.json (manifests in research/manifests, checked by the source check); tickets (ride glides to Case No. 1's street, a jump under reduced motion); /ledger (app/ledger/route.ts + lib/ledgerPage.ts: 6.6 KB gzip HTML, 0 JS files, 0.6 KB inline script, fonts 58 KB, share image public/share/ledger.png); navbar components/Nav.tsx on the film, /resume (NavBar) and /ledger, ☰ under 600 px; Stock Register (#register, Kalam, 47 rows, ~2.5 screens at 1440). Tests: tests/ledger.spec.ts (+ site, targets, tier-switch, copy updated); 167 passed. JS: film 219.1 KB, /resume 131.7 KB, /ledger 0. Scroll profile: 0 long tasks at 390 and 1440.
  New lines for Neel to check (written from the rooms' approved wording): the six card labels and class lines (content/ledger.ts CARD); "Every tool, with the line that proves it: the Stock Register" (/ledger); "The KavachPay team's"; "Skip to the ledger"; "More" (☰, screen readers).
  Fixes from Neel's preview review (2026-12-07): lettered headings carry their text once (the extrusion and outline copies are CSS generated content with empty alt text, every Letter on the site and /ledger; test "every heading's name is read once" on /, /ledger, /resume); Stock Register's Also used is one line per group (tool, case, ↗ to the source line, file and line in its tooltip and accessible name) plus the KavachPay team's line, ~1.65 screens of paper at 1440 (was ~2.75); "Amazon 10,000 AI Ideas Challenge" with the comma (content/resume.ts); fonts served from fixed paths in public/fonts for the film and /ledger, cached a year (Rozha split into rozha-latin 9.6 KB + rozha-deva 36.3 KB by unicode-range, so /ledger never loads the Devanagari; next/font dropped, its Arial fallback metrics kept); the navbar's Cases label reads "Stock Register" there. Suite 177 passed.
  - [ ] Neel: the résumé PDF still reads "Amazon 10000 AI Ideas Challenge"; add the comma there too (10,000).
- [x] C. The tram arrival (branch `complete-3-1-arrival`, merged 2026-12-07, production confirmed, branch deleted; Neel's last change: the Investigator 1.3x on phones and 1.15x wider, drawn over the crowd). At every stop before the iris opens: the tram slows and stops, its door folds open; the Investigator steps down (one recurring period figure, hat, case file under the arm, nothing from the detective-cliché list, built from lib/sprites, same character at every stop); crosses the pavement (a passer-by steps aside), pushes the building's door open, warm light spills out; the iris opens from that lit doorway; at most one small per-case touch per stop (proposed, e.g. BharatTerminal: a runner hurries out; NeuroFin: the errand boy holds the door). Scroll-scrubbed and reversible, never time-driven, never hijacking scroll, no extra scroll length; Cases menu, /ledger "See the case" and section URLs skip it; reduced motion and Still show one frame at the open door; no new images; JS under 225 KB (else propose per-room code loading first); no blank frames; tests: reverse on scroll up, jump skips, reduced motion.
  Step 0 (read only, then STOP): beat-by-beat plan for one stop, scroll mapping, per-case touches, byte estimate.
  Neel's Step 0 answers (2026-12-07): iris kept at ~0.6 screens and 0.2 screens of scroll added per stop (1.2 in all); no passer-by on the quiet stops (FleetRight, BharatTerminal); the six touches approved; the Investigator's jacket in aged brass (palette --brass) to stand out on the teal street, hat and manila case file kept. Also: words kept apart in the page text where lettered lines meet.
  Built on `complete-3-1-arrival`, not merged (Neel reviews the preview). Per stop, in screens after the stage pins: ride ends 0.2 · arrival 0.2-0.9 (lib/street.ts arrive: the tram settles, its door folds open, the Investigator steps down, crosses, a passer-by steps aside on busy streets, the door is pushed and warm light spreads on the pavement) · iris 0.9-1.5 (engine RIDE/ARRIVE/IRIS; .panel 250vh, scroll-margin -150vh; Room focusRoom 1.5). Touches: ARTC the doorman hands over a telegram slip · InferScale a newsboy raises the evening edition, the sheet flapping by scroll · FleetRight a window lights · KavachPay the brass grille slides aside · BharatTerminal a runner hurries out with a chit · NeuroFin the errand boy holds the door. Reduced motion and Still: the open-door frame. Letter keeps a space at each end (not rendered inside the grid) so "KACHHADIA in THE", "held up request" read apart. Tests: tests/tram.spec.ts (new lengths; the arrival moves by scroll and gives the same frame on the way back up; Cases jump and section URL draw no arrival frame; reduced motion holds the open-door frame), heading page text = accessible name (tests/ledger.spec.ts). Suite 183 passed. JS 222.9 KB gzip per visit (+1.6 KB). Still 1834-1844 KB now, 1979-1998 KB projected. Scroll profile (headed, this Windows laptop): 1-2 tasks of 53-65 ms at NeuroFin's room, the same on main (pre-existing), none > 100 ms. Recordings review/phase2/arrival{,2}.
  - [ ] Pre-existing, found while recording (not from Part C; main is the same): at 390 the ARTC panel coming in over the open room drops to ~50 fps, frames growing to 60-90 ms as the panel covers the screen. Not investigated further; to look at with Neel.
- After Part C: STOP.

## Performance phase (Neel, 2026-12-07; branch `perf-foundation`, before any effects work; same rules)
1. ARTC panel slowdown at 390 (~50 fps, frames 60-90 ms as the panel slides over the open room): find the cause (bisect main if needed), fix the cause, add a recording-based check for that moment.
2. Per-room code loading: each room's sim, component and room-only code loads as the room approaches (idle prefetch of the next), shared engine in the main bundle. Initial JS well under 225 KB (before/after for first load and a full visit), no blank frames, no long tasks, no new layout shift.
3. Lighthouse (mobile and desktop) on the production URL after merging, numbers here labelled as Lighthouse lab data.
- [ ] Step 0 (read only, then STOP): the cause or leading hypotheses and how to test them, the splitting plan with expected bytes, risks. Don't start the effects phases.

Part 2, effects (later; not built):
1. Lamp modes + movement
2. Shared hover objects
3. Per-case eggs
4. Site-wide eggs
5. Market-hours/night states
   - No real market data anywhere on the site. Public display of NSE prices (spot, options, even delayed index values) needs a paid NSE display licence, and broker APIs (Upstox, Kite) forbid showing their data to third parties. Phase 5 instead: market-hours states following the real IST clock and NSE holidays; the board's simulated prices made realistic (NIFTY range, call/put pricing that moves sensibly with strike, plausible IV); a brass plate linking to NSE's live option chain; and a line that the real BharatTerminal runs on live data on Neel's own machine. Prices stay labelled invented. (Neel, 2026-12-06; replaces the real-NIFTY note.)

- [x] GATE: Neel reviewed P0 + P1, checked on his phone (2026-12-06)
- [ ] Sound: out of scope (Neel, 2026-12-06). Not built yet: tags in reduced motion (hidden; text covers them)

### Swappable paintings
Each scene loads `public/scenes/<scene>/manifest.json` (desktop/phone variants: crop, surface layers with depth, reveal layers, per-object masks, anchors for tags/ticker/slips). Replacing the files changes the painting; no code change. Placeholders come from `DISPLAY=:1 node scripts/export-placeholders.mjs` (renders mockups/dalal.html?export=1).

### Recordings (`DISPLAY=:1 node scripts/record.mjs <label> [tier] [rm]` → review/phase2/, gitignored; video + report.json)
Review 4 (2026-11-06), Auto, 25 phases, 0 errors:

| run | width | tier | min fps | median fps | frames > 20 ms | images KB | LCP ms | JS gzip KB |
|---|---|---|---|---|---|---|---|---|
| p0 | 1440 | high | 223 | 238 | 3/22344 | 580 | 96 | 182.5 |
| p0 | 390 | mid | 238 | 240 | 1/22508 | 553 | 88 | 182.5 |
| p1 | 1440 | high | 212 | 230 | 5/21687 | 676 | 108 | 188.4 |
| p1 | 390 | mid | 239 | 240 | 0/22507 | 685 | 108 | 188.4 |

Still budget after P1: whole visit 1.44 MB at 1440 / 1.42 MB at 390; projected for eight scenes 1.94 MB / 1.91 MB (limit 2 MB). Tight for P2: the last two scenes must come in under ~100 KB each at 1440, or the placeholder paintings get lighter (KavachPay is 131 KB).

Headed Chrome, RTX 4060, 240 Hz panel, production build on localhost. 390 = Pixel 7 emulated on the desktop GPU, so phone fps is NOT a real-phone figure. Earlier runs (2026-11-04/05) were capped near 100 fps by a busy Brave tab; superseded by these.

Review 3 + KavachPay (2026-11-06; no other browser busy; a local Kubernetes and ClickHouse at ~15% CPU). 25 phases through four rooms. JS 182.2 KB gzip, fonts 128.3 KB, 0 errors in every run.

| run | width | tier | min fps | median fps | frames > 20 ms | images KB | LCP ms |
|---|---|---|---|---|---|---|---|
| auto | 1440 | high | 226 | 238 | 4/22292 | 580 | 120 |
| auto | 390 | mid | 236 | 240 | 1/22523 | 553 | 108 |
| still | 1440 | lite | 235 | 240 | 1/22640 | 653 | 116 |
| still | 390 | lite | 240 | 240 | 0/22517 | 579 | 184 |
| reduced motion | 1440 | mid | 239 | 240 | 0/22657 | 580 | 120 |
| reduced motion | 390 | mid | 237 | 240 | 1/22513 | 715 | 184 |

Still budget (tests/budget.spec.ts): whole visit 1.34 MB at 1440, 1.27 MB at 390; projected for eight scenes 1.80 MB / 1.66 MB (limit 2 MB). KavachPay's placeholder is the heaviest scene (116 KB at 1440): the terrazzo floor.

## Step 1 notes
- Frames: `DISPLAY=:1 node mockups/shoot.mjs [frame...]` → mockups/shots/<frame>-<width>.jpg; frames are gitignored (regenerate them). Every shot checks shown figures against evidence.json; none mismatched.
- The code fallback is a small 3D scene (camera, sun, fog) painted with form-following dabs; offscreen layers use CPU raster (`willReadFrequently`) because the GPU canvas stalled 30 s+ on this many dabs. ~1.6 s to paint a 1440 scene: the production build must cache or pre-render (Phase 2).
- Page params: `lamp=<objectId>&lx=&ly=` (point inside the object box), `t=` (reveal progress, for wipe frames), `reveal=all`.
- Frames are stills (`still=1`). The lamp also works live: open mockups/dalal.html?scene=artc and move the cursor. fps and bundle size are not measured yet (Phase 2).
- Not built yet: per-object WebGL masks, tiers, title-card transitions, reduced-motion side-by-side, the other six scenes.

### Windows recordings (C1, 2026-12-06; Windows 11, RTX 4060 Laptop GPU, headed Chrome, production build on :3100; not comparable with the Linux rows above)
30 phases through five rooms, Auto tier, 0 errors in every run. 390 = Pixel 7 emulated on the desktop GPU.

| run (Windows, RTX 4060 Laptop) | width | tier | min fps | median fps | frames > 20 ms | images KB | LCP ms | JS gzip KB |
|---|---|---|---|---|---|---|---|---|
| main before C1 | 1440 | high | 162 | 237.5 | 34/21334 | 686 | 356 | 189.4 |
| main before C1 | 390 | mid | 150 | 239 | 15/20885 | 692 | 476 | 189.4 |
| C1 | 1440 | high | 167 | 234.5 | 22/26982 | 824 | 380 | 197.7 |
| C1 | 390 | mid | 155 | 235 | 14/26317 | 839 | 484 | 197.7 |
| C2 step 1 | 1440 | high | 158 | 234 | 41/31994 | 932 | 400 | 208.2 |
| C2 step 1 | 390 | mid | 152 | 234 | 30/31098 | 931 | 484 | 208.2 |
| C3 | 1440 | high | 125 | 238 | 25/32765 | 938 | 464 | 216.5 |
| C3 | 390 | mid | 152 | 234 | 26/31712 | 956 | 580 | 216.5 |
| C3 fix | 1440 | high | 122 | 228 | 69/30377 | 938 | 504 | 218.8 |
| C3 fix | 390 | mid | 149 | 234 | 30/31604 | 956 | 672 | 218.8 |

Long tasks while scrolling (scripts/profile-scroll.mjs, cold / warm): main 1440 2 (116, 114 ms) / 1 (126 ms), 390 0 / 0; C1 1440 1 (59 ms, BharatTerminal's first painted frame: first upload of its painter canvas and first glyph rasterising) / 0, 390 0 / 0. Neel asked to leave it for C3; the C1 fix round removed it anyway (chalk sprites made at most 8 per frame): C1 fix 1440 0 / 0, 390 0 / 0 (two runs). If it returns, it belongs to C3.
Still budget (tests/budget.spec.ts): 1607 KB now, 1997 KB projected for eight scenes (limit 2048 KB); after the C1 fix round ~1611 KB now, 1935 KB projected (BharatTerminal 92 KiB at 1440 / 86 at 390). NeuroFin must stay at or under KavachPay's 127 KB, or the projection passes 2 MB. C2 step 1: 1741 KB now, 1984 KB projected; NeuroFin 91 KiB at 1440 / 84 at 390. Scroll profile C2 step 1: 1440 0 / 0, 390 0 / 0.

## Open inputs needed from Neel
- Résumé PDF without the phone number (the Download PDF button stays hidden until it exists: set `links.resumePdf` in content/site.ts)
- LinkedIn link in the PDF: it links /in/neel-kachhadia; the site uses /in/neelkachhadia
- The résumé lines without a source, left out of /resume until fixed in the résumé (content/resume.ts `flag`; four lines, two share a flag):
  - Equity Research Platform: "…and fine-tuned LLM behaviour to reduce hallucinations in stock analysis outputs" (fine-tuning: no README source)
  - NeuroFin: "…and fine-tuned chatbot behaviour to reduce hallucinations, enabling reliable conversational forecasting…" (fine-tuning: no README source)
  - NeuroFin: "Implemented an adaptive feedback loop … measurably reducing recommendation drift across sessions" ("measurably": no measurement in the README)
  - NeuroFin: "Containerised with Docker and deployed serverless backend on AWS Lambda … achieving sub-200ms latency under concurrent load" (sub-200ms: no measurement in the README)
- Later, not Part 1: the illustrator (budget and whether to commission)

## Notes
- Next action is always the first unchecked item.

C3 recordings: lowest phase at 1440 is the ARTC ride and iris (125 fps, p95 12.6 ms; the street canvas redrawn per scroll frame plus the iris mask); intro idle 11 frames over 20 ms while the title paints (per-letter clip-path). LCP 464 / 580 ms (was 400 / 484 in C2 step 1).

# RESEARCH.md

22 award winners, each recorded at **1440 × 900** and **390 × 844** (iPhone 13 emulation, touch, DPR 2) in **headed Chrome on the real GPU** (RTX 4060 Laptop, 240 Hz panel), plus a survey of the fluid-effect landscape.

- **Recordings and frames:** `research/captures/<slug>/<width>/` (video.webm, frames, report.json). These are large and gitignored; regenerate with `DISPLAY=:1 node scripts/research/capture.mjs <slug>|all`.
- **Contact sheets** (third-party screenshots, gitignored; regenerate with the capture script): `research/sheets/<slug>-<width>.jpg`. Frames are t1.5s, t5s, t8s, cursor/tap, six scroll steps, three Tab presses, then JS off.
- **Per-site notes** (one idea, techniques, transitions, feel, usability, principle, what we avoid): `research/notes/<slug>.md`. Fluid landscape: `research/notes/fluid-landscape.md`.
- **Caveats.** fps is the rAF rate while recording on a 240 Hz display (240 = perfectly smooth). Page weight is what transferred in about 25 s and undercounts cross-origin files without timing headers (Lando's 214 KB is certainly low). Nine sites sat behind a gate (cookie modal, "click to enter", "draw a zero", sound prompt). The capture script then learned to accept consent, click to enter and draw the zero (`"enter"` in `sites.json`). Seven were re-captured past their gate and their notes updated: Why Zero, Pegassi, Sleep Well, ASTRODITHER, GQ & AP and both Cartier sites. **Messenger's "Begin" and Bruno's "Click to start" could not be passed by automation**: neither control is exposed as a button or as text to the accessibility tree, which is itself an accessibility finding. Those two notes describe the post-gate experience from Awwwards material, marked "(inferred)". The §2 table is the first, pre-gate pass, so every site is measured the same way at first visit.

## 1. Scorecard

Awwwards jury scores, from each site's Awwwards page. Dev sub-scores: animations and accessibility.

| site | award | Design | Usability | Creativity | Content | Anim | A11y |
|---|---|---:|---:|---:|---:|---:|---:|
| **The Renaissance Edition** (Shopify) | SOTM Feb 26 | 8.03 | 7.51 | 8.24 | 8.09 | 9.40 | 7.00 |
| Lando Norris (OFF+BRAND) | SOTY 2025 | 8.12 | **7.90** | **8.71** | **8.18** | 8.60 | 7.00 |
| Messenger (abeto) | SOTY 2025 | 8.04 | 7.46 | 8.23 | 8.15 | 9.00 | 7.60 |
| Bruno Simon | SOTM Jan 26 | 8.05 | 7.83 | 8.62 | **8.18** | 8.60 | 6.60 |
| Sleep Well Creatives | SOTD Jan 26 | 8.03 | 7.80 | 8.35 | 8.07 | 9.00 | 6.40 |
| Igloo Inc (abeto) | SOTY 2024 | 8.05 | 7.50 | 8.31 | 7.91 | **9.60** | 6.60 |
| Oryzo AI (Lusion) | SOTM Apr 26 | 7.90 | 7.51 | 8.35 | 7.76 | 8.6 | 7.0 |
| Fluid Glass (Exo Ape) | SOTD Mar 26 | 7.96 | 7.60 | 7.63 | 7.88 | 8.20 | 7.60 |
| GQ & AP Extraordinary Lab | SOTM Mar 26 | 7.85 | 7.24 | 8.18 | 7.96 | 8.60 | 6.00 |
| Tracing Art (Resn / Getty) | SOTM Jul 25 | 7.83 | 7.25 | 7.83 | 8.09 | 8.0 | 7.4 |
| Ponpon Mania | SOTM Oct 25 | 7.76 | 7.12 | 8.12 | 7.78 | 9.0 | 7.2 |
| Floema (Bürocratik) | SOTD May 26 | 7.77 | 7.38 | 7.82 | 7.64 | 8.20 | 7.00 |
| Cartier Watches & Wonders 2026 | SOTD May 26 | 7.73 | 7.05 | 7.84 | 7.60 | 9.00 | 7.20 |
| Jesper Landberg | SOTD Sep 26 | 7.72 | 7.52 | 8.04 | 7.77 | 9.00 | 7.00 |
| Why Zero | SOTM Sep 26 | 7.70 | 7.46 | 8.16 | 7.75 | 8.4 | 6.6 |
| Lama Lama | SOTM Jul 26 | 7.64 | 7.36 | 7.52 | 7.39 | 7.8 | 6.6 |
| Anime.js | SOTM May 25 | 7.63 | 7.51 | 7.75 | 7.63 | 9.00 | 7.40 |
| Mat Voyce | SOTD Jan 25 | 7.60 | 7.33 | 7.95 | 7.59 | 8.40 | 6.40 |
| Cartier, Le Chœur des Pierres | SOTD Oct 26 | 7.33 | 7.51 | 7.71 | 7.79 | 8.60 | **8.00** |
| ASTRODITHER | SOTD May 26 | 7.31 | 7.19 | 7.91 | 6.85 | 8.60 | 7.20 |
| Razorpay Sprint 26 | SOTD May 26 | 7.25 | 7.21 | 8.10 | 7.40 | 7.80 | 6.80 |
| Ascension, Pegassi (Landberg) | SOTD Oct 26 | — (no Awwwards page found) | | | | | |

**The bar this sets for us.** To clear the whole set, not just the benchmark: usability **≥ 7.9** (Lando's 7.90 is the set's best), accessibility **≥ 8.0** (Chœur's 8.00 is the best; Renaissance 7.00), content **≥ 8.2**, creativity **≥ 8.3**, design **≥ 8.0**, animations **≥ 9.0**. No site in the set scores above 7.90 on usability or 8.00 on accessibility. These are the cheapest points available.

## 2. What we measured

| site | weight 1440 / 390 (KB) | fps idle·scroll 1440 | fps idle·scroll 390 | reduced-motion CSS | visible focus, first 3 Tab stops | text with JS off (chars) | h1 | libraries detected |
|---|---:|---|---|---|---|---:|---:|---|
| The Renaissance Edition (Shopify) | 8,324 / 7,277 | 227·84 | 240·152 | no | 1/3 | 35,162 | 1 | three, lenis |
| Lando Norris (OFF+BRAND) | 214 / 214 | 94·84 | 92·101 | no | 2/3 | 1,854 | 1 | three, lenis, webflow |
| Messenger (abeto) | 5,733 / 3,466 | 92·90 | 198·174 | no | 0/3 (no focusable) | 0 | 0 | three |
| Cartier Watches & Wonders 2026 | 9,682 / 3,438 | 28·27 | 165·116 | yes | 2/3 | 1,679 | 0 | three, nuxt |
| Mat Voyce | 64,953 / 64,348 | 194·60 | 211·184 | no | 0/3 | 811 | 0 | three, lenis, next |
| Fluid Glass (Exo Ape) | 617 / 617 | 240·190 | 240·229 | no | 3/3 | 7,298 | 1 | lenis, nuxt |
| Floema (Bürocratik) | 3,286 / 3,591 | 213·138 | 206·212 | yes | 3/3 | 2,632 | 1 | three, lenis, nuxt |
| Razorpay Sprint 26 | 405 / 405 | 233·238 | 232·25 | no | 3/3 | 0 | 11 | three, gsap, ScrollTrigger, webflow |
| ASTRODITHER | 2,440 / 2,443 | 81·84 | 114·104 | no | 0/3 (no focusable) | 991 | 1 | three |
| Sleep Well Creatives | 187 / 187 | 79·50 | 96·63 | no | 3/3 | 7,475 | 3 | three, lenis, webflow |
| Bruno Simon | 7,342 / 7,342 | 79·59 | 46·41 | no | 0/3 | 3,203 | 0 | three |
| Jesper Landberg | 7,607 / 7,607 | 94·68 | 70·71 | no | 3/3 | 2,697 | 1 | three, nuxt |
| Oryzo AI (Lusion) | 15,076 / 9,191 | 53·47 | 80·80 | no | 3/3 | 6,685 | 1 | three |
| Why Zero | 6,117 / 5,782 | 91·97 | 116·117 | yes | 3/3 | 2 | 0 | three |
| Lama Lama | 2,134 / 2,786 | 60·58 | 224·157 | no | 3/3 | 7,561 | 1 | — |
| Ponpon Mania | 591 / 591 | 63·70 | 118·124 | no | 3/3 | 112 | 2 | nuxt |
| Tracing Art (Resn / Getty) | 5,303 / 1,811 | 175·124 | 229·227 | no | 0/3 | 560 | 8 | three, ScrollTrigger, lenis, nuxt |
| Igloo Inc (abeto) | 15,041 / 15,042 | 93·81 | 158·147 | no | 0/3 (no focusable) | 0 | 0 | three |
| Ascension, Pegassi | 2,718 / 1,425 | 240·190 | 240·166 | no | 3/3 | 2,919 | 1 | three, lenis, nuxt |
| Cartier, Le Chœur des Pierres | 10,154 / 2,532 | 99·106 | 228·211 | yes | 0/3 | 1,166 | 0 | nuxt |
| Anime.js | 1,242 / 1,242 | 87·175 | 234·233 | no | 3/3 | 3,867 | 1 | three |
| GQ & AP Extraordinary Lab | 3,010 / 2,993 | 98·154 | 182·228 | yes | 0/3 | 72 | 0 | three, nuxt |

**Usability and accessibility across all 22:**
- **5 of 22** ship any `prefers-reduced-motion` CSS.
- **8 of 22** show no visible focus on their first three Tab stops; 3 of those have nothing focusable at all.
- **8 of 22** have no `h1`.
- **12 of 22 ignored native wheel scrolling** at one width or both (virtual scroll, a takeover or a gate). Two of the three highest usability scores keep native wheel scroll (Lando 7.90, Sleep Well 7.80). Bruno (7.83) is the exception: it is a game, not a page.
- **Nearly every no-JS frame is blank**, even where thousands of characters of text are in the HTML (Renaissance has 35,162): a loader or reveal state hides it.
- **9 of 22 gate the content** behind a click, gesture, cookie wall or sound prompt.
- Desktop scroll frame rate drops heavily on the WebGL-heavy sites (Cartier 27, Oryzo 47, Bruno 59, Mat Voyce 60, Renaissance 84 on a 240 Hz panel). Mat Voyce sends about 65 MB to a phone.

## 3. One idea and one principle per site

Full write-ups are in `research/notes/`. **Bold** marks the principle we adopt.

1. **The Renaissance Edition.** A changelog as old-master paintings come alive; one material event (an ember burn) is the only transition, with a 12-chapter index. **One transition grammar, reused everywhere.** Ours is wet-to-dry paint. *Uses:* cream ground, italic "ai" accent, Roman numerals, pills, Inter and Neue Montreal.
2. **Lando Norris.** The cursor uncovers the 3D helmet inside his portrait through a decaying smoke-like trail. **The cursor paints and the paint decays back to calm, with a touch-native equivalent** (tap to lock or drop), not a hover fallback.
3. **Messenger.** A toon-shaded planet-town whose logo letters are buildings. **Type is part of the world**: our letters are vessels and dams that paint flows through and pools against. *Warning:* zero DOM, nothing focusable.
4. **Cartier Watches & Wonders.** A dark museum of lit craft installations, one per chapter. **One material, one hero, one move per chapter.** *Warning:* 28 fps on desktop and the lowest usability in the set (7.05).
5. **Mat Voyce.** A 000→100 counter rolls into a giant name that parts to let the work through. **Type carries the transitions.** *Warning:* about 65 MB to phones, a11y 6.40.
6. **Fluid Glass.** Architectural calm with no WebGL: under 1 MB, 240 fps, real headings, visible focus. **Accessibility basics and an SOTD are compatible** (usability 7.60, above Renaissance).
7. **Floema.** Product cut-outs drift around one sentence before you touch anything. **The medium opens the page on its own**, plus a section index rail.
8. **Razorpay Sprint 26.** 100+ launches proven with real product UIs. **Prove each claim with the real artefact**: the number and its README line. *Warning:* a 14 s loader, 25 fps scrolling on mobile, 11 h1s.
9. **ASTRODITHER.** A 3D hand drawn through a three-tone glyph dither, beat-synced; on some hits the dither drops away to raw mesh with RGB split. **A strict mark vocabulary becomes the brand**: our dried-paint finish must be equally disciplined. *Avoid:* frequent full-screen flashes with no reduced-motion fallback.
10. **Sleep Well Creatives.** Cobalt on cream, with a different medium in every section; "Enter Site" floods the screen with a 2 s pour of flat cobalt ink, and ink pools grow from flecks as you scroll. **One palette and one type system; a new technique per room.** Also the closest precedent for paint-pour transitions, so ours must differ in kind: data-timed, glossy, drying.
11. **Bruno Simon.** A drivable toy world whose loader is the stage. **Waiting shows the concept**; ours has no wait at all, since the pour is the loading.
12. **Jesper Landberg.** A curved filmstrip that bends with input speed. **Input velocity deforms the medium and the type, then it settles**, over a fully server-rendered page.
13. **Oryzo AI.** A deadpan luxury launch for a cork coaster. **One hero object carried through every section, changed by optical state rather than cuts.** Humour through contrast.
14. **Why Zero.** You draw a zero to enter, and your stroke melts a frosted hole that reveals the story. **The visitor's own stroke uncovers what is underneath**, but never as a gate (it adds a second "tap and hold" gate later).
15. **Lama Lama.** Everything, the cursor included, seen through a halftone screen. **One medium applied to everything**; nav microcopy changes per section.
16. **Ponpon Mania.** A hand-drawn comic animated in code with print misregistration, at 591 KB. **A material artefact (print, paint) is warmer than photoreal 3D.**
17. **Tracing Art.** Scroll is time across 300 years of one painting's owners, on a visible year scale. **Bind motion to a real axis with visible units.** This is the closest precedent for "the paint is the data", and it has the set's best content score (8.09).
18. **Igloo Inc.** One continuous flight where the igloo changes state: built, shattered, crystal, particles. **One substance changing state across all rooms**: wet, flowing, pooled, dry.
19. **Ascension, Pegassi.** The site *is* the record sleeve, at 1.4 MB with a real h1 and visible focus. **The hero is the artefact itself**, already driven by real data.
20. **Cartier, Le Chœur des Pierres.** "Choose a stone": the stone you tap bleeds its colour into white silk like watercolour into paper, then names its collection. **The raw material is the star; a chosen project bleeds its pigment into the surface**, with grain, not glow. Its chapter navigator keeps the long scroll navigable (a11y 8.00, the set's best), though keyboard focus lands on an empty custom element.
21. **Anime.js.** The library demos itself: each motion sits beside the code that made it. **Show the behaviour, then the source.** Number and README line sit beside the paint they drive.
22. **GQ & AP Extraordinary Lab.** An R&D lab drawn as a white-line blueprint. **Draw a technical world as a technical drawing**: our vessels, walls and channels are chalk line art the paint fills.

## 4. What is now common, and how we differ

| now common (2+ examples) | where | how we differ |
|---|---|---|
| Cursor dye-trail fluid heroes, fluid mask reveals | Lando, Unseen, 14islands, and off-the-shelf components (Pavel Dobryakov's sim and clones, Paper Shaders, React Bits) | Our cursor pushes **paint that persists, dries and accumulates**. The fluid encodes **real measurements** with a caption naming them; no surveyed fluid site takes data as input. |
| Liquid or gooey blobs, liquid glass and chrome | Slosh Seltzer, Cynx, many SOTDs | Paint with a **tide line when dry**, layered over its own history; no glass refraction or chrome. |
| Liquid warping of type | Oaksun, Mat Voyce (masked type) | **Type is an obstacle**: paint flows around reading areas and never distorts body text. Display type is poured, then *settles crisp*. |
| One persistent object changing state | Igloo, Oryzo, Anime.js ring | Ours changes state **because of data** (a clog, a scheduler toggle, a limit), not only scroll position. |
| Ink-pour and watercolour-bleed transitions | Sleep Well (cobalt ink flood), Cartier Chœur (stone colour bleeds into silk), Cartier W&W (brush strokes orbiting a watch) | Paint here is **one continuous substance that carries the visitor between rooms and encodes data** (pour timing, stream speeds, separation). It dries and accumulates into the visitor's own painting; theirs are one-off reveals. |
| Gates and loaders (click to enter, sound prompt, 000→100 counters, 8–14 s loaders) | Bruno, Why Zero, Sleep Well, Razorpay, Mat Voyce, GQ & AP, Pegassi | **No gate, no loader.** The name is server-rendered from byte one and paint is moving at first paint. |
| Smooth-scroll takeover or ignored wheel | Messenger, Cartier, Fluid Glass, Why Zero, Lama Lama, Ponpon, Igloo | **Native scroll, never intercepted.** Sticky stages and scroll progress only. |
| Blank no-JS pages, canvas-only headings | Most of the set | **Fully readable with JS off** (styled, every figure and link), one h1, real h2 per room. |
| Chapter indexes with numbers or numerals | Renaissance, Razorpay, Floema | Wayfinding through a "Work" menu and room names, never numbers. |

## 5. Principles adopted, and where they land

1. **One transition grammar: wet → flowing → pooled → dry.** Every room boundary is a change of paint state. *(Renaissance, Igloo, Oryzo.)* → EXPERIENCE_MAP exits and entrances.
2. **Motion bound to a real axis, units visible.** *(Tracing Art, Anime.js.)* → every room's caption names its numbers and links the README line.
3. **Type is architecture.** Paint flows around, into and against letters and text blocks. *(Messenger, GQ & AP.)* → PAINT_ENGINE §5 (obstacles).
4. **The cursor paints, and it decays to calm; touch gets its own verbs.** *(Lando.)* → cursor and touch rows per room; tap splashes; tilt optional.
5. **Input velocity deforms paint and the width axis, then everything settles.** *(Landberg, Mat Voyce.)* → scroll-velocity stretch, headline ripple.
6. **One palette and one type system; a new technique per room** (diffusion, line art, chromatography). *(Sleep Well, ASTRODITHER.)* → presets table.
7. **A material artefact over photorealism.** *(Ponpon, ASTRODITHER.)* → tide line, pigment grain, matte drying.
8. **No gate, no loader, native scroll, real DOM.** *(Fluid Glass, Pegassi, Chœur: the set's best usability and accessibility profiles.)* → BUILD_PLAN Step 1 exit tests.

## 6. New clichés observed: extend the banned list
These appeared on several winners and would make us look like them, so they join `CLAUDE.md`'s design defaults to avoid:
- Entry gates: "click to enter", "enable sound", gesture gates.
- Counting loaders (000→100) and any loader longer than the server-rendered first paint.
- Word-by-word grey-to-white scroll text reveals.
- Scramble or decode text effects on labels.
- Chromatic aberration, RGB-split type, bloom.
- Cursor dye-trail fluid heroes (the commodity fluid look).
- Roman-numeral or numbered chapter indexes (extends "numbered section labels").

## 7. Mockup critique vs The Renaissance Edition
Files: `mockups/compare/<intro|artc|contact>-<1440|390>.jpg` (Renaissance top-left or first, then A, B, C).

**Where we are stronger already**
- **Legibility and hierarchy.** Every mockup reads in one glance: name, role and one sentence; the ARTC headline, sentence, prompt and two real figures. Renaissance's chapter list at 390 is a dense stack of 12 words beside Roman numerals over a painting.
- **Content honesty is visible.** The ARTC caption names p50/p95/p99 and links the README line; the strip shows the soak headline. Renaissance's paintings decorate; ours encode.
- **Contrast is guaranteed by design**, not luck: copy sits on an island the paint flows around (intro), and the only paint behind text is indigo at 5.2:1.
- **The intro idea is strong.** The name standing in wet paint with its reflection is ownable and reads instantly as paint, not as a generic fluid effect.

**Where Renaissance is still ahead, honestly**
- **Richness per square inch.** Its frames are dense with photographic texture, layered depth and props; ours have large areas of single-colour paint (the pool, the ARTC field) that look flat in a still. The engine has to supply internal variation: marbling that actually folds, thickness variation and flow streaks, more than the mockup shows.
- **Iconic hero image.** The flying figure with a pink bag is a poster. Our intro is strong typographically, but the *paint* in it is not yet a memorable image.
- **ARTC reads as a diagram.** The streams are clear but tube-like, and the request drops look like rivets. They need to be beads riding *inside* the flow, catching highlights.
- **The visit painting is naive.** The mock "one mark per room" composition looks like a child's doodle. The real one will be actual dried paint from the visit, which is better, but its framing needs art direction (crop, scale, a gentle layout pass) so every visit's painting looks intentional.
- **Contact desktop composition** leaves the bottom-left third empty. The form needs to sit lower, or the painting needs to be larger.
- **Static frames undersell us.** Renaissance's score is mostly animation (9.40). Our case only exists in motion, so the Phase 2 recordings, not these stills, are the real comparison.

**Defects found and fixed during mockup iteration:** the pour crossing body copy (rerouted; paint now avoids text), the nav overlapped by the pour, scalloped island edges that looked like a cookie, the name overflowing at 390 in B and C, and inline [DRAFT] tags breaking headline layout (now small dashed tags).
**Still open (to fix in the build):** in B and C, the half-filled Send button puts its dark label over the dark ground. The paint-fill button needs a dual-colour label clipped at the paint line.

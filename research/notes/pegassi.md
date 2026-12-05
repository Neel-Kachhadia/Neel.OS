# Ascension, Pegassi (Jesper Landberg)
https://ascension.pegassi.be/ · SOTD Oct 2026 per sites.json; no Awwwards page found (tried /sites/ascension, /sites/ascension-pegassi; search found nothing) · scores unavailable

## The one idea
The website is the record. You land on the EP sleeve in the dark, the vinyl slides out under your cursor, and you click to "drop the needle": the sleeve art zooms up to fill the screen and becomes the hero. After that the page plays like liner notes: tracklist, per-track stories and festival footage, with a persistent now-playing bar.

## Techniques
- Nuxt + Lenis smooth scroll + Three.js r185. One fixed full-viewport canvas (1425×900) on desktop renders the sleeve/vinyl gate and the hero; at 390 there is no canvas after entering (the hero is image/video). Native scroll is kept (scrollHeight 5398, wheel not ignored).
- Static fine film grain over the whole page (per-pixel noise on the near-black ground, visible in every scroll frame).
- Gate: the sleeve plus a half-out white vinyl. On hover the vinyl slides further out and rotates. A cursor-follow "Click to enter" label trails the pointer on desktop; on mobile it is a static caption under the sleeve.
- Hero: the "ASCENSION" wordmark as an arched, extruded chrome 3D mesh (side walls visible) with star-glint sparkles on its corners, over a lit doorway with a silhouetted figure on stairs (the cover photo). Header: PEGASSI, Listen, Sequencer, About, Buy, and a stepped-indent credits block top right.
- Body copy is large, heavy grotesk (sans, bold, about 34px on a 390 viewport, about 44px at 1440) in mid-grey on near-black. Paragraphs reveal by line with a hard bottom mask tied to scroll: lines are cut mid-glyph in the frames.
- Sparse asymmetric editorial grid: one portrait video or image per screen, small captions far across the gutter, lots of empty black.
- Inline autoplaying muted videos with an "Unmute" control. A record-style side index ("A:", "B:", "1", "2") sits in the gutter.
- A persistent bottom "now playing" bar ("Ascension – Pegassi®" with an EQ icon, plus "Menu") stays across the scroll.

## Transitions
- The click-to-enter gate is the only hard transition: the vinyl slides out (0.5 s), the sleeve dissolves and the cover scales up into the full-bleed hero (about 1.5 s total), and the header and credits fade in.
- Sections use no page transitions. Text blocks use masked line reveals and videos scale in.

## Interaction feel (desktop cursor; mobile touch)
- Desktop: the gate is tactile. The vinyl reacts to hover and the cursor label is soft and lagged. After entering it is plain Lenis scroll through a quiet, dark page: 240 fps idle / 218 scroll.
- Mobile: tap enters, then native-feeling Lenis scroll at 240/221 fps. The sticky player bar sits at the thumb. Text is huge and readable at 390.

## Usability strengths
- Light: 2.7 MB desktop / 1.4 MB mobile, 59-85 requests. It is the fastest site in my set.
- Real DOM: h1 = 1, main = 1, images with alt (imgsNoAlt 0), focus-visible CSS present. After entering, the first 3 tab stops ("Spotify", "Spotify ↗", "Watch ↗") show a visible blue focus box.
- noJsTextChars 2919: all copy is server-rendered (Nuxt SSR).
- Native scroll is preserved.
- Strong voice: first-person artist copy and a real tracklist. It has content, not just spectacle.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- Gate: "Click to enter" on the sleeve, shown from 1.5 s; one click and a 1.5 s zoom. It is not a focusable button: before entering, the first tab stop was "Spotify", a link hidden behind the gate.
- The no-JS frame is solid black even though 2919 chars are in the DOM. Content is hidden by CSS until JS runs.
- No `prefers-reduced-motion` CSS.
- No nav landmark.
- Grey body text on near-black, read with grain over it, is low contrast (about #777 on #171717, inferred AA-borderline).
- On desktop, scrolling before clicking moves an invisible page.

## Principle we take
Make the site literally the artefact it describes, and earn the gate. The sleeve/vinyl metaphor tells you what this is before you read a word, and the cover then becomes the hero, so the gate and the page are one object. For us, the hero should look like the paint engine itself, with the owner's numbers already driving it, and with no "click to enter". Also: stay light and SSR-first. Landberg gets craft out of 1.4 MB with a real DOM, and that is our usability bar.

## What we avoid
- A click-to-enter gate that hides SSR content and traps keyboard users behind it.
- Grain over low-contrast grey body text.
- Banned-list hits: none of the colour bans (pure black ground). The "B1"/"A:" gutter labels are close to the numbered-label pattern. A persistent rounded bottom bar is pill-adjacent. Star-glint sparkles on the chrome wordmark are decorative glow. Font reported as generic "sans" (looks like a Helvetica Now/Neue Haas-style grotesk, inferred).

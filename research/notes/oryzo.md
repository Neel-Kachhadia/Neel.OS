# Oryzo AI (Lusion)
https://oryzo.ai/ · SOTD 13 Apr 2026, SOTM Apr 2026 · D 7.90 / U 7.51 / C 8.35 / Co 7.76; dev: anim 8.6 / a11y 7.0 / WPO 8.6 / resp 7.8

## The one idea
A deadpan luxury-product launch for a cork coaster "Powered by AI*" (*Adobe Illustrator). A studio sells its craft by over-producing a trivial object: "If we can sell a coaster, imagine what we can do for your brand."

## Techniques
- three.js r178 ("modified by Lusion"), 6 canvases on desktop. One real-time PBR coaster model (cork normal/roughness maps) composited over a photographic hero (cutting mat, pencil, knife). The coaster lifts off the photo into WebGL (inferred).
- Scroll-scrubbed 3D: the coaster rotates through about 180° across a 56,691 px tall scroll track with pinned sections. Copy ("ISN'T JUST A COASTER.") sits beside it and swaps from dim grey to bright as it scrubs.
- Depth-of-field blur as a section wipe: the scroll16 frame shows the coaster and the next headline ("P...") heavily defocused before resolving to "Powered by AI".
- A rigged 3D hand model holds the coaster in the "Powered by AI" section.
- Loader: an Illustrator-style vector of the coaster with bezier anchors and handles, filling in as a progress pie. The loader itself is the punchline setup.
- SplitText per character with duplicated glyph layers for hover roll (tab stop text reads "LLUUSSIIOONN..").
- Fonts: halyard-display-variable (headline), Literata, DM Mono.

## Transitions
Loader pie → flash to the hero photo with "ORYZO" fading in. Then a scrubbed crossfade from the warm photo to a near-black brown stage (27,22,20) while the coaster stays continuous: the object is the thread through every section. Section changes are DOF blur in and out, not cuts. Text enters with an opacity ramp tied to scroll.

## Interaction feel (desktop cursor; mobile touch)
Desktop: the cursor frame shows no visible change on the hero. Motion is almost entirely scroll-driven, and it feels heavy (47 fps while scrolling on a 240 Hz display). Mobile: the same story stacked vertically with "MENU" in a pill. The coaster crops large and dramatic. 80 fps, so lighter than desktop.

## Usability strengths
- 6,685 chars of real text in the DOM with JS off (SSR'd copy), even though it is invisible.
- One h1, a nav landmark, and visible outlines on the first 3 tab stops.
- One continuous object makes the narrative trivially easy to follow. There is very little copy per screen.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- Weight: 15.1 MB / 144 requests on desktop, 9.2 MB on mobile.
- fps: 53 idle / 47 scroll on desktop, against a 240 Hz ceiling.
- No reduced-motion CSS and no :focus-visible CSS. No `main` landmark. 38 of 39 images have no alt. 2 unnamed buttons.
- Split-char links expose garbage accessible names ("L L U U S S..."), and the first tab stops jump to the Lusion footer links.
- No-JS frame is only the green loader: the text exists but is never revealed.
- Mobile tab3 frame went to an empty dark screen.

## Principle we take
One persistent hero object carried through every section (for us: the paint body itself), with section changes done as optical state changes of that object (blur, light, rotation) rather than cuts. Also: humour by contrast. Extreme production value on a deliberately modest subject reads as confidence.

## What we avoid
15 MB payloads and sub-60 fps scroll. A JS-gated reveal of SSR text (reveal by default, enhance with JS). Split-char DOM that corrupts accessible names: use aria-label on the parent and aria-hidden on the glyph spans. Banned-list hits: cream/off-white headline text on dark, a pill "MENU" button (mobile), monospace small labels (DM Mono), an orange accent ("ORYZO-1") on a dark ground, which is allowed by our rules only because the ground is dark.

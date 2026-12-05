# GQ & AP The Extraordinary Lab (Immersive Garden)
https://www.gq.com/sponsored/story/the-extraordinary-lab · SOTD 26 Mar 2026 (7.74), SOTM Mar 2026 per sites.json · D 7.85 / U 7.24 / C 8.18 / Co 7.96; dev 7.18: anim 8.60 / a11y 6.00 / WPO 7.40 / resp 7.00 (semantics 6.80, markup 7.00)

Capture caveat: the experience waits for "Click anywhere to enable sound". The re-capture got past it at 390 only. At 1440 the clicks landed while the loader was still running (the title appears about 13 s in), so desktop still ends on the title screen. Post-gate notes come from the 390 frames and video.

## The one idea
A watchmaker's R&D lab drawn as a blueprint: the whole space (benches, sketches, handwritten notes, a pocket watch, a factory building) is a white-line architectural drawing floating in black 3D. When you enter, the camera dives into the drawing and it turns solid: a real tabletop, then a dusk horizon, where GQ's watch editor starts narrating ("I am Cam Wolf."). A sponsored editorial turned into a guided, voiced exhibition.

## Techniques
- Nuxt + Three.js r172 single full-viewport canvas. Native scroll is disabled (`wheelIgnored: true`, scrollHeight = viewport), with a gesture/scroll-driven camera (Awwwards tags "Gestures / Interaction").
- Blueprint world: thin white line geometry (room edges, benches as wire boxes) plus textured planes carrying handwriting, engravings and photos as white-on-black alpha cutouts. A slow camera drift with depth fade.
- Line-to-solid: the same bench reappears as a lit, shaded white tabletop with photos and black squares on it. The drawing is the wireframe of a real scene.
- Atmosphere: a soft, out-of-focus dusk sky (blue to pink to orange) over a dark sea plane, with grain. It reads as a blurred photo or volumetric sky dome, not hard 3D.
- Narration subtitles in Adobe Garamond Pro ("I am Cam Wolf.") with a small caps credit line above ("CAM WOLF GQ'S WATCH EXPERT"), a "SKIP INTRO" control and a "SOUND" toggle.
- Title "THE EXTRAORDINARY LAB" is light-weight GT America caps rendered in WebGL. DOM textChars = 103 to 107 and h1 = 0, and faint per-glyph quads are visible around the letters, so it is MSDF text in WebGL (inferred). There is RGB-split chromatic aberration on the glyph edges.
- Title reveal: per-glyph flicker/glitch-on in random order ("HE", "EXTRA_ORDIN_RY A_B" mid-states), a staggered random per-char reveal. On entering, it flickers off the same way.
- Loader: a line grows between the "GQ" and "AP" marks of the co-brand lockup. The progress bar is the "×" of the partnership (about 9 s on desktop).
- Chapters: the first stop after entering is a chapter button "I AUDEMARS PIGUET DNA".
- Fonts: Adobe Garamond Pro + GT America. 250 requests and about 3 MB.

## Transitions
- Loader → scene: the lockup shrinks to the top while the wireframe world fades up from black, then the title glyphs flicker on.
- Gate → story (390, about 4 s): the title and lockup flicker away, the camera flies down into a wire bench, cuts to the solid tabletop seen from above, then tilts up past the horizon to the dusk sky. The first subtitle fades in as narration starts.

## Interaction feel (desktop cursor; mobile touch)
- Desktop: the scene idles with slow parallax drift. The click-anywhere gate means the entire viewport is one button. 154 fps idle / 126 scroll (still on the title screen).
- Mobile: the same composition, with the title hyphenated "EXTRA-ORDINARY" to fit 390 (deliberate type set per breakpoint). After the tap it plays like a film: you watch and listen, with "SKIP INTRO" as the only control. 229/212 fps after entering.

## Usability strengths
- `prefers-reduced-motion` and focus-visible CSS are present.
- The loader is meaningful (the co-brand line) and short on mobile.
- Moderate weight for a 3D piece: about 3 MB at both widths. Mobile fps is smooth.
- Typography is restrained: one light grotesk for display, Garamond for the spoken lines, tiny caps for the byline, no decorative clutter.
- After entering there is a real "SKIP INTRO" button and named chapter buttons.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- Gate: "CLICK ANYWHERE TO ENABLE SOUND" appears only after a 9–13 s loader and title reveal; one click starts a 4 s camera move into narration. It is a real `<button>` (the first tab stop), but its focus has `outline: false`.
- Tab stops before entering: the gate button, an unnamed link, then "BACK", all with `outline: false`. After entering (390): "I AUDEMARS PIGUET DNA", "SKIP INTRO", "SKIP INTRO", still with `outline: false`. Focus is invisible despite the focus-visible CSS.
- h1 = 0, no main/nav landmarks. Title and story are in canvas and audio. 4 of 6 images lack alt on desktop.
- noJsTextChars = 72; the no-JS frame is black.
- The wheel is hijacked (`wheelIgnored: true`) and there is no scrollbar.
- The forced sound gate delays all content. 250 requests, and about 13 s to the clickable gate on desktop.
- The lowest jury a11y (6.00) and usability (7.24) in my set.

## Principle we take
Draw a technical world as a technical drawing. The blueprint line language makes "engineering" legible and elegant without literal UI chrome. For a systems/engineering portfolio, the paint can flow along line-drawn architecture diagrams of the owner's systems (pipes, queues, nodes), with the diagram lines as channels the paint fills. The post-gate move strengthens this: the drawing turns into the real, solid thing as you go in. Ours: a line diagram that fills with paint becomes the working system. Also: make the loader carry the concept (their line between GQ×AP; ours could be the first stroke of paint, with real progress).

## What we avoid
- A whole-screen "click to enable sound" gate, and a story that only exists as narration.
- Canvas-only title text with no h1.
- Invisible focus.
- A 10 s intro before any content.
- Banned-list hits: chromatic-aberration RGB split on type (a decorative glitch/glow effect), a numbered chapter index ("I AUDEMARS PIGUET DNA"), and an outlined rectangular CTA (not a pill). The background is pure black, so the colour bans do not apply. Fonts (GT America, Adobe Garamond) are not on the banned list.

# ASTRODITHER (Robert Borghesi)
https://astrodither.robertborghesi.is/ · SOTD 5 May 2026 + Dev Award · 7.35 overall: D 7.31 / U 7.19 / C 7.91 / Co 6.85; dev 7.72: anim 8.60 / a11y 7.20 / WPO 8.40 / resp 7.60 (SEO 7.00, markup 7.40)

## The one idea
A 3D hand rendered entirely through a glyph-dither shader. Each screen cell becomes a square, plus, dot or filled pink/violet block depending on luminance. The hand dances to an "Astro"-named drum machine in a starfield, and on each hit the dither cracks open to show the raw mesh underneath.

## Techniques
- three.js r180, a single full-screen canvas, Astro build.
- Glyph/ASCII dither post-process: the scene renders to a render target and is then quantised per cell into a small glyph atlas (□ + ● ■) in 3 tones (grey outline, pink, violet). The hand mesh is visible only through this filter.
- Beat-synced glitch: on some hits the dither pass is blended out and the hand shows as a motion-smeared, RGB-split render with a white wireframe overlay, under a burst of rainbow lens-flare streaks and bloom.
- Skinned hand animation: the hand cycles through poses (open palm, pointing, pinch, claw) on the beat.
- Loader at 1.5 s: a full-screen RGB subpixel/CRT dot grid.
- Cursor trail: a dithered comet. Glyph squares are laid along the pointer path inside a soft grey smoke ribbon that fades behind it.
- A GPU particle starfield warps toward the camera, with coloured dart/pin-shaped particles (streak trails with a glyph head) and bloom.
- HUD in Azeret Mono: "@dghez_ LAB | LEARN MORE", the current sample name (ASTRO CLAP / THUMP / DITHER / CLICK / BANG / POP / SNAP), an elapsed timer "00:12:920", and "HOLD FOR SPEED | 1.00x" on desktop ("CLICK FOR SPEED" on mobile).
- Audio: an enter gate ("[:: CLICK TO ENTER + ENABLE AUDIO ::]"). The sample name changes about every 0.5–1 s with the beat.
- 2.4 MB, 27 requests.

## Transitions
- CRT dot-grid loader, then a black screen with the gate text and a small dithered hand.
- On click (desktop and mobile alike): the gate text vanishes, the hand rises and grows as the camera pushes in (about 1.5 s), and the starfield starts streaming past. From then on the only "transitions" are beat hits: a bloom flash with lens-flare streaks and the glitch to raw mesh, then back to dither. No page or section transitions: one scene.

## Interaction feel (desktop cursor; mobile touch)
- Desktop: the pointer drags a dithered glyph trail through grey smoke, and the hand reacts subtly. Holding speeds up the loop. Nothing scrolls; it is a toy, not a page. 74 fps idle / 73 while scrolling after entering.
- Mobile: tap enters immediately. Motion is fast and dense, and the hand and particles hit with the beat (170/180 fps).

## Usability strengths
- Lean: 27 requests, 2.4 MB, one canvas.
- Strong single concept, explained by its title tag "[SIGNAL. LOST. BEAUTY. FOUND. DIGITAL. CHAOS.]".
- After entering, tab stops reach the 3 links (an unnamed link, "@dghez_", "robertborghesi.is") with outline: true at both widths. h1 = 1.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- Gate: "[:: CLICK TO ENTER + ENABLE AUDIO ::]" appears after the CRT loader (by 5 s); one click enters in about 1.5 s. It is a `<div>`, not a button: before entering, desktop tabStops were null x3.
- No `main`/`nav` landmarks; 1 image without alt; the first tab stop is a link with no text.
- reducedMotionCSS false, focusVisibleCSS false. The beat flashes are full-screen and frequent, with no way to calm them.
- wheelIgnored true: a single non-scrolling screen.
- After entering: fpsIdle 74 / fpsScroll 73 desktop (170/180 mobile): heavy for one hand.
- noJsTextChars 991, but the no-JS screenshot is solid black (the text is hidden).
- Audio gate. Content score 6.85 is the lowest here: there is little to read.

## Principle we take
A post-process that remaps luminance into a small, fixed vocabulary of marks gives instant identity. Our version: the paint engine's "dry" pass could quantise glossy metaballs into a matte, limited-palette finish. The rendering method is the brand. Restrict the palette (3 tones) so the effect reads as designed, not noisy. Seeing it after the gate adds one thing: dropping the filter for a moment to reveal the raw render underneath is a strong beat. For us, wet paint could dry into the quantised finish and briefly turn wet again on interaction.

## What we avoid
- Gating the experience behind a non-focusable click-to-enter, and audio-required gates.
- A single screen with no content or wheel scroll.
- Black no-JS output.
- Frequent full-screen flashes with no reduced-motion fallback.
- Banned-list hits: monospace labels (Azeret Mono HUD, bracketed "[:: ::]" mono strings); bloom, lens-flare streaks and chromatic aberration as ornament; neon pink/violet on black (not banned, but generic "cyber").

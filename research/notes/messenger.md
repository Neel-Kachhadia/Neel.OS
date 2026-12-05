# Messenger (abeto)
https://messenger.abeto.co/ · SOTD 10 Nov 2025, Site of the Year 2025, Developer Award · 7.92 (D 8.04 / U 7.46 / C 8.23 / Co 8.15; dev 8.21: anim 9.00 / a11y 7.60 / WPO 8.80 / resp 8.40; SEO 7.60, markup 7.60)

## The one idea
A tiny walkable planet-town where you play a messenger. The logo itself is architecture on the planet: blocky letterforms built as 3D buildings among streets, trees and houses. It is a cosy browser game (multiplayer via WebSockets per Awwwards tags; gameplay after "Begin" not captured).

## Techniques
- Fully WebGL three.js (r180) scene; no DOM content at all (textChars 0, links 0, images 0).
- Cel/toon shading with ink outlines and flat painted textures, a hand-drawn comic look (outline pass plus stepped lighting, inferred).
- Logo as extruded 3D block letters ("MES/SEN/GER") placed on the sphere, so the planet rotating also animates the type.
- Ocean: flat teal plane with drifting lighter-teal noise patches and specks (animated noise on a flat colour).
- Intro: a white "loading" card with a small envelope icon. The white card then tilts and slides off as a skewed plane, revealing teal. The planet scales up from a dot to full size while spinning in.
- 3D "BEGIN" button (yellow extruded slab) rendered in WebGL.

## Transitions
One continuous camera. Loader card skew-wipe, then planet scale-in and spin. After that the title screen idles: slow planet rotation, letters turning with it. No scroll at all (wheelIgnored; scrollHeight 900 = viewport).

## Interaction feel (desktop cursor; mobile touch)
Title screen: the planet rotates slowly on its own. The cursor frame shows only slight changes, so cursor parallax is minimal. Mobile shows the same composition scaled down, smoother (198 idle / 174 fps at 390 vs 92 / 90 at 1440). The interaction is the game after "Begin" (not captured).

## Usability strengths
- Instant, legible art direction: one image explains the whole thing.
- Fast first paint: DOMContentLoaded 313 ms. Mobile composition holds up.
- High WPO jury score (8.8) despite 5.7 MB (3.5 MB at 390), so the assets are well compressed.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- Zero accessibility surface: tab stops null ×3 (nothing focusable; "Begin" is pixels, not a button), 0 h1, 0 landmarks, no focus-visible CSS, no reduced-motion CSS.
- No-JS: 0 chars (white/black screen).
- Wheel ignored and the page does not scroll.
- 5.7 MB / 111 requests at 1440. fps about 90 at 1440 even on a static title screen.
- No DOM canvas was detected by the fingerprint, which is odd for a WebGL scene (likely created late or nested, inferred). Screen readers get nothing.

## Principle we take
Make the type part of the world, not a label on it. Their letters are buildings on the planet; our letters should be vessels, channels and dams the paint actually flows through and pools in. A strongly stylised, illustrated (non-photoreal) shading model reads as authored and holds up on mobile.

## What we avoid
Canvas-only UI with no DOM equivalent (no buttons, headings or text). Ignoring wheel/scroll. Treating a portfolio like a game you must "Begin". Spending GPU on an idle title screen.
Banned-list hits: none. Teal ground, cream letter blocks, yellow 3D button; no mono, pills, gradients or banned fonts (no web fonts at all).

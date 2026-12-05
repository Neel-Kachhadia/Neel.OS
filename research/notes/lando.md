# Lando Norris (OFF+BRAND)
https://landonorris.com/ · SOTD 17 Nov 2025, SOTM Nov 2025, Site of the Year 2025 + Developer SOTY, Dev Award · 8.18 (D 8.12 / U 7.90 / C 8.71 / Co 8.18; dev 7.58: anim 8.60 / a11y 7.00 / WPO 7.60 / resp 7.40; SEO 7.40, markup 7.40)

## The one idea
The driver's face, with his helmet hiding inside it: wherever the cursor goes, slices of the real 3D helmet (livery, visor, sponsor decals) appear over the portrait. It is identity as a mask you uncover.

## Techniques
- Hero: a front-facing portrait photo with a three.js (r174) helmet model rendered on top, shown only inside a cursor-trail mask. The trail is a fluid/blob texture: soft grey smoke blobs visibly drift over the white background. Fluid-sim mask (inferred). The helmet appears in horizontal bands and fragments that follow and decay with the trail.
- A topographic contour-line pattern (track-map lines) as faint background texture.
- Preloader: flat lime (#D2FF00) screen with the L4 monogram drawing in, then a hard cut to the hero.
- Kinetic type: giant marquee rows ("WE DID IT AT HOME / BRITISH GP WEEKEND I WILL REMEMBER") with a mix of light serif (Brier) and heavy sans (Mona Sans Variable) inside the same line. A lime signature is drawn as an SVG stroke over a grey portrait.
- Stepped/pixelated lime block wipes (staircase rectangles) between dark sections.
- Scattered photo collage with per-image parallax and tiny caption labels ("MIAMI GP, 2024"); background tone shifts dark → grey → off-white with scroll.
- "On track / Off track" split: handwritten lime "ON" scribble over the headline.
- Helmet archive grid: dark card grid of 3D-looking helmet renders (image sequences/renders, inferred).
- Webflow + GSAP + Lenis. 21 canvases (several tiny 60/36 px ones: icon animations, Rive/Lottie inferred).

## Transitions
Lime preloader to white hero is a hard cut. Between sections: stepped lime block wipes, colour-ground cross-fades on scroll, marquee type entering laterally. Lime returns at the end (footer/loader), closing the loop.

## Interaction feel (desktop cursor; mobile touch)
Desktop is tactile: every movement paints helmet fragments onto the face and they decay, which invites scrubbing around. Mobile replaces hover with a "TAP TO LOCK" button (hand icon, bottom right), so the reveal plays and a tap freezes it. Honest adaptation instead of a fake hover.

## Usability strengths
- Light: 214 KB / 94 requests measured in the capture window (lazy-loaded assets probably add more, inferred), DOMContentLoaded 401 ms.
- Native scroll respected (no wheelIgnored); 1 h1, main landmark, 0 images missing alt, 0 nameless buttons.
- :focus-visible CSS present; the first 2–3 tab stops show an outline on both widths.
- Mobile-specific interaction (tap-to-lock) rather than a broken hover.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- First tab stop is an `<a>` with empty text (logo link with no accessible name) on both widths; at 390 the first two stops are nameless.
- 0 nav landmarks.
- No prefers-reduced-motion CSS, despite the constant fluid mask and marquees.
- No-JS: 1,854 chars in the DOM, but the frame shows only the lime "LOAD NORRIS" loader.
- fps: about 94 idle / 84 scroll at 1440 and 92 / 101 at 390, so the fluid mask keeps the GPU busy even when idle.
- Small caption text (10–11 px) on mid-grey photo grounds.

## Principle we take
The hero is a direct manipulation of one material: the cursor paints and the paint decays. That is the closest analogue to our wet→dry paint, and it shows an idle trail decaying back to calm reads as premium. Ship a touch-native equivalent (tap to lock / tap to drop paint), not a hover fallback.

## What we avoid
Nameless logo link as the first focus stop. Loader-only no-JS. No reduced-motion path. Constant GPU work when idle (it should settle and stop).
Banned-list hits: off-white ground on the hero/collage (#F5F5F0); serif/sans accent-word mixing inside headlines (serif lime "REDEFINING", "WINS", "LEGACY"), the cousin of the italic-accent tic; near-pill rounded "STORE" button. No mono labels, no banned fonts (Brier, Mona Sans).

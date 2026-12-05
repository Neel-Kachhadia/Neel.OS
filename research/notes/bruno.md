# Bruno Simon
https://bruno-simon.com/ · SOTD 21 Jan 2026 (8.11); SOTM Jan 2026 per our list and the Awwwards listing · D 8.05 / U 7.83 / C 8.62 / Co 8.18; dev 7.65: anim 8.60 / a11y 6.60 / WPO 8.20 / resp 8.20 (SEO 7.00, markup 6.80)

## The one idea
The portfolio is a drivable toy world: you steer a small off-road car around an isometric night-time diorama. Projects and links are places you drive to.

## Techniques
- three.js r183, one full-screen canvas. Fonts: Amatic SC (hand-drawn "CLICK TO START" label), Nunito, Pally.
- Loader: a neon ring on an infinite isometric grid of × markers draws itself clockwise as the progress bar (stroke-dashoffset style, in WebGL).
- Reveal: the diorama (tree, bench, lamp post, car) materialises inside the ring with a glowing dissolve edge. A noise-threshold dissolve shader with an emissive rim; the sparkle edges on the trees are visible in the 8 s frames.
- Stylised low-poly models with baked lighting, emissive headlights and lamp, bloom. Tree foliage is made of instanced leaf cards (inferred).
- A purple-to-blue gradient sky/ground plane with a grid.
- Physics driving and audio after start (inferred from the site's known design: the capture's click and tap did not start the experience).
- 7.3 MB, 115 requests.

## Transitions
- The progress ring closes, then the world grows out of the ring with a glowing dissolve. No page transitions: everything is in one world, and you travel instead of navigating.

## Interaction feel (desktop cursor; mobile touch)
- Desktop: "CLICK TO START" with a sound icon. Driving is keyboard (WASD/arrows), with mouse camera control (inferred, not captured).
- Mobile: the same gate. Touch controls are virtual (inferred). fpsIdle 46 on mobile.

## Usability strengths
- Instantly understandable metaphor and joyful. The highest creativity (8.62) and content (8.18) of my set.
- WPO 8.20 despite 3D.
- Dev responsive score 8.20: it adapts to portrait.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- h1: 0, landmarks: none, 41 of 44 images without alt, 14 unnamed buttons.
- The first 3 tab stops are unnamed BUTTONs with outline: false. Keyboard users cannot tell where focus is.
- reducedMotionCSS false, focusVisibleCSS false.
- noJsTextChars 3,203, but the no-JS screenshot is an empty dark gradient.
- wheelIgnored true (no document scroll).
- 7.3 MB / 115 requests; DOMContentLoaded 3.7 s desktop.
- fpsIdle 79 desktop / 46 mobile; fpsScroll 59 / 41.
- textChars 5 in the rendered DOM: the content is effectively invisible to screen readers.

## Principle we take
Make the loading moment part of the world. The progress ring is the stage the scene grows from, so waiting already shows the concept. For us, the paint engine's first stroke could be the progress indicator, and the hero could dry into place from it. Also: a single, clearly signposted affordance ("CLICK TO START" with an arrow) beats instructions.

## What we avoid
- Experience-only content with no DOM equivalent (0 h1, 41 alt-less images, unnamed buttons).
- Invisible focus.
- A heavy payload for the first paint.
- Banned-list hits: decorative gradient background (blue to magenta); neon glow/bloom rings as decoration; handwritten novelty display font (Amatic SC; not on the list but a cliché).

# Ponpon Mania (Patrick Heng)
https://ponpon-mania.com/ · SOTD 22 Oct 2025, SOTM Oct 2025 · D 7.76 / U 7.12 / C 8.12 / Co 7.78; dev: anim 9.0 / a11y 7.2 / WPO 8.2 / resp 7.6

## The one idea
A web-native interactive comic (BD interactive) in which hand-drawn illustration is animated in code: the cover is a living, breathing panel, and you "read now" chapter by chapter instead of scrolling.

## Techniques
- One full-viewport canvas (2160×1350 at DPR 1.5, 780×1688 mobile) on Nuxt. Awwwards tags: WebGL, GSAP, Parallax, Unusual Navigation.
- Illustration cut into layered sprite planes (sky, clouds, city, three characters, foreground clouds) with depth parallax. Idle "breathing" loops on the characters (inferred: mesh or vertex deformation).
- Print-misregistration shader: a slight RGB/chromatic offset on line art (pink and green ghosts on outlines at 1440), like offset printing.
- Floating balloons and props drift through the scene across frames (spring or physics bob, inferred). Twinkle particles in the sky.
- Cover framed by an organic cloud/burst-shaped mask that expands from a blob (mask reveal in shader, inferred).
- Rotating circular text badge ("YOUR INTERACTIVE COMIC / TA BD INTERACTIVE").
- Loader: a mascot face icon that swaps expressions (sunglasses, wink) on a cream ground.
- Per-letter title entrance: "ponpon mania" letters drop and bounce in individually.
- Font: Libre Franklin. Payload: 591 KB / about 230 requests at capture (chapter assets presumably lazy-loaded).

## Transitions
Cream loader with face expressions → ground floods purple → a brown blob swells and splits into the burst-shaped frame → the scene pops in with layered spring overshoot → title letters bounce in. Chapter navigation is click-paged and was not captured.

## Interaction feel (desktop cursor; mobile touch)
Desktop: the scene is alive without input (balloons, twinkles, breathing). The cursor adds parallax (inferred), and you never scroll: wheelIgnored = true and scrollHeight = viewport. There is a fullscreen toggle bottom-left. Mobile: the portrait crop keeps the characters and the big "read now". The language toggle EN/FR shows a visible focus box in the tab3 frame. 118 to 124 fps.

## Usability strengths
- Very light first load (591 KB). The one CTA ("read now") is unmistakable.
- Mobile tab focus is visible (outlined FR toggle).
- Illustration has character and warmth. Motion is continuous but small, so it is not disorienting.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- No `lang` attribute, 2 h1s, no `nav` landmark, 1 unnamed button. The first desktop tab stop is an unnamed link (logo).
- No reduced-motion CSS, no :focus-visible CSS.
- No-JS: 112 chars, so the comic is entirely canvas and has no text alternative visible.
- Desktop canvas renders at 1.5× DPR full-screen: 63 idle / 70 scroll fps on a 240 Hz display. The wheel is ignored.
- The cookie bar overlays the bottom of the cover on every frame.

## Principle we take
Drawn-in-code beats rendered-3D for warmth. Layered 2D planes, small idle loops and a print-texture shader (misregistration) give a crafted, physical medium at a tiny payload. That is directly relevant to a 2D paint engine: add a material "print/paint" artefact rather than chasing photorealism.

## What we avoid
A canvas-only story with no text alternative. Banned-list hits: cream loader ground (255,246,240), pill buttons ("read now", cookie "accept"/"decline"), a decorative radial sun glow behind the title, and per-letter bounce entrances that every word shares.

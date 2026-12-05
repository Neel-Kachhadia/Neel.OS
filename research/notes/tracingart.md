# Tracing Art (Resn for Getty)
https://www.getty.edu/tracingart/ · SOTD 22 Jul 2025, SOTM Jul 2025 · D 7.83 / U 7.25 / C 7.83 / Co 8.09; dev: anim 8.0 / a11y 7.4 / WPO 7.8 / resp 7.8

## The one idea
Follow one painting (Willem Kalf, "Still Life with a Chinese Porcelain Jar", 1669) through 300 years of owners. Scroll is time, and a constellation of hundreds of related artworks drifts around it, explaining what the Getty Provenance Index does.

## Techniques
- three.js r167 + GSAP ScrollTrigger + Lenis smooth scroll on Nuxt. One full-screen canvas under DOM text. 81,450 px scroll track.
- Instanced textured planes for hundreds of artworks in a 3D field with depth. Far or unloaded ones show as pale grey cards, which read as atmospheric depth (LQIP placeholders, inferred).
- Intro: artwork thumbnails strung along an animated sine-wave ribbon between the words "Tracing ~ Art". The ribbon collapses into a dense cluster, then explodes outward into the field.
- The hero painting is pinned centre (DOM image with caption and credit line). Other artworks fly past at different parallax depths.
- Year scrubber at the bottom (1669 → 1700 → 1806 → 1940) bound to scroll progress.
- Scroll-scrubbed word-by-word opacity on narrative sentences (half-lit sentences in scroll frames).
- Font: Bardford (serif) for narrative; small sans for captions.

## Transitions
No page changes; everything is continuous camera movement through the field. The intro ribbon morph (wave → cluster → scatter) is the signature. Later chapters swap which artworks are near the camera while the anchor painting stays fixed.

## Interaction feel (desktop cursor; mobile touch)
Desktop: the field drifts subtly with the cursor (inferred). "Click on an artwork to learn more" makes the field explorable. 175 idle / 124 scroll fps. Mobile: "Tap on an artwork to learn more", painting full-width, year scrubber bottom-left. Very smooth at 227 to 229 fps and 1.8 MB.

## Usability strengths
- Native scroll (Lenis on top of real scroll; wheel works). Clear scroll affordance ("Scroll down" button) and a persistent progress and time indicator.
- Content is the star: real provenance data, credit lines, "No copyright" rights links. Highest Content score of the five (8.09).
- Has `main` + 2 `nav` landmarks. Smooth on both tiers. Mobile weight is reasonable (1.8 MB).

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- Desktop's first 3 tab stops are unnamed buttons with no visible outline. On mobile, "Scroll down" is focused with no outline. 4 unnamed buttons, 4 of 16 images without alt.
- 8 h1s. No reduced-motion CSS, no :focus-visible CSS.
- No-JS: 560 chars and a blank frame. 5.3 MB / 250 requests on desktop.
- Narrative text at partial opacity during the scrub is low-contrast grey on white for most of each step.

## Principle we take
Bind scroll to a meaningful real-world axis (here, time, with a visible scale) and keep one anchor fixed while context moves around it. For us: each section's paint behaviour is bound to a real benchmark axis, with a visible scale and units, so motion is data and not decoration.

## What we avoid
Unlabelled icon buttons and invisible focus. Multiple h1s. Scrubbed-opacity text that sits unreadable mid-scroll. Text should become fully readable, not hover at 40%. Banned-list hits: pill buttons ("Scroll down", "Tap on an artwork to learn more" hint bar), and a uniform scrubbed fade-in on every sentence. The ground is pure white, not cream (OK).

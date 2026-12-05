# The Renaissance Edition (Shopify)
https://www.shopify.com/editions/winter2026 · SOTD 9 Feb 2026, SOTM Feb 2026, Dev Award · 7.92 (D 8.03 / U 7.51 / C 8.24 / Co 8.09; dev 8.05: anim 9.40 / a11y 7.00 / WPO 8.40 / resp 7.80; SEO 7.80, markup 7.60)

## The one idea
A product changelog (150+ updates, 12 chapters) told as a Renaissance painting come alive: generated old-master figures in modern props (skateboard, pink shopping bag, purple VR mask), one painting per chapter, product UI sitting on top of the canvas.

## Techniques
- Intro: black screen with a thin-line golden-ratio/construction-grid drawing (SVG stroke draw); the wordmark builds "The ai Edition" then fills in to "Ren**ai**ssance", with "ai" set in a contrasting italic.
- Burn reveal: the painting appears through an irregular hole whose edge glows like a burning ember (noise-thresholded alpha mask with an emissive edge band, three r181, inferred). The same burn/torn-paper edge is reused as the section transition into Sidekick and from the starfield into the stone-colored product pages.
- Hero is layered cutouts (figures, skateboard, bag) floating on a slow idle loop with parallax over the background plate. Depth-separated PNG layers on WebGL planes (inferred). 4 canvases at 1440.
- Kinetic type: words scattered across the page ("/retention-check", "/brand-image", "/product-deep-dive") drift at different scroll speeds (depth-parallax word cloud). Section heads use a swash script initial cap (ImperialScript) followed by a light serif ("Insights, proactively delivered").
- Product UI: fanned 3D card stacks (Pulse cards) and prompt boxes that type themselves (typewriter prompt demo), shown over painted plates.
- Lenis smooth scroll on native scroll; the page is 54,042 px tall at 1440.
- Persistent left chapter index (Sidekick…Developer with Roman numerals I–XII) works as a scrollspy.

## Transitions
Ember-burn mask (loader to hero, hero to chapter). Torn-paper edge wipe from a dark painted chapter into a stone-colored content band. Inside a chapter, layout is a plain vertical stack with parallax and fade/slide-in UI cards. No page transitions: everything is one long page.

## Interaction feel (desktop cursor; mobile touch)
Desktop: the cursor barely affects the scene. The figures idle-float and scroll drives parallax and reveals. Mobile: the same painting is cropped to portrait, the index moves into the hero frame, and a tap does nothing special (03-tap matches the idle frames). Scrolling at 390 is smoother (152 fps) than at 1440 (84 fps).

## Usability strengths
- Real document: 1 h1, a main landmark plus 2 navs, 0 images without alt, 0 nameless buttons at 1440, a skip link as the first tab stop, and wheel/native scroll respected.
- With JS off, 35,162 chars of text are in the DOM, the most of any site in this set.
- The chapter index gives constant orientation and jumps through 12 chapters on a very long page.
- Content is substantive: every chapter has headline, description and "Read help doc" links.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- Focus: the first two tab stops (skip link and logo) show no visible outline. Only the third ("Editions" button) does. No :focus-visible CSS was detected.
- No prefers-reduced-motion CSS, even though the burn, parallax and idle float run constantly.
- No-JS: the text exists, but the no-JS frame is a black screen with grid lines, so the loader hides it.
- Weight: 8.3 MB / 158 requests at 1440 (7.3 MB at 390), and DOMContentLoaded takes 1.75 s.
- fps: 227 idle but 84 while scrolling at 1440, so scroll is the heavy path.
- Mobile: 1 nameless button at 390. Thin light-serif white text sits directly on busy painting ("A new world of commerce") with weak contrast.

## Principle we take
Give one strong, specific visual metaphor (painting) a different subject in every chapter, and keep a plain readable product layer on top. Pair the spectacle with a persistent chapter index so 12 sections never feel lost. Their transition grammar is one material event (burn), reused everywhere. Ours is paint: wet edges, drying.

## What we avoid
Hiding real DOM text behind a JS loader. Invisible focus on the first stops. No reduced-motion path. Thin text on busy imagery. 8 MB payloads. Scroll fps that collapses on desktop. A content band that turns into generic SaaS cards on a beige background halfway down.
Banned-list hits: stone/beige content ground (#DDDDD1); italic accent in the headline ("Ren*ai*ssance") and swash italic initials; Roman-numeral numbered labels I–XII; pill buttons ("Start for free"); Inter-Variable + NeueMontreal; decorative glows (ember edge, glowing purple/pink gradient UI cards); fade/slide-up entrances for most cards.

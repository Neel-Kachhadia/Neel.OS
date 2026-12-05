# Jesper Landberg
https://jesperlandberg.com/ · SOTD 29 Sep 2026 + Portfolio Honors Aug 2026 + Dev Award · 7.73 overall: D 7.72 / U 7.52 / C 8.04 / Co 7.77; dev 8.17: anim 9.00 / a11y 7.00 / WPO 8.60 / resp 8.40 (SEO 7.60, markup 8.00)

## The one idea
The work is a ribbon: an endless, curved filmstrip of live project videos standing on a dark grid floor. Wheel or drag spins it, and the faster it spins the more the strip bends into a wave.

## Techniques
- three.js r185 + Nuxt, a single 1440x900 canvas (mobile 780x1688).
- Infinite carousel of video textures on planes, wrapped onto a gently curved (cylindrical) path in perspective above a line-grid floor.
- Velocity-driven vertex displacement: during fast movement the planes ripple into an S-wave along their length and twist in depth. Captured at t ≈ 13–15 s ("Client Confessions", "Dogelon Mars" frames). At rest they settle back to a gentle arc.
- Text inside the projects (e.g. "My design style is rooted in typography…") is rendered on the curved planes and bends with them: kinetic type that comes for free from the deformation.
- DOM chrome is minimal: four corner labels (JESPER LANDBERG / PROFILE / FEATURED / FULL / NEWSLETTER) in small uppercase sans. Font reported as "sans".
- Loader: three white dashes.
- 7.6 MB / 96 requests (videos).

## Transitions
- Dashes loader, then the ribbon fades in already moving.
- Wheel input doesn't scroll the page (wheelIgnored true). It is captured and fed into the carousel's virtual scroll with inertia, so the transition is motion itself.
- Mobile: a vertical stack of cards. A tap opens a project sheet that slides up as a white rounded panel with a close ×, showing a description, tags and an embedded video gallery.

## Interaction feel (desktop cursor; mobile touch)
- Desktop: wheel and drag both spin the ribbon with momentum and elastic bend. Cursor hover over a card shows an arrow button. Feels physical and heavy in a good way.
- Mobile: a native vertical feed of cards with a smooth sheet overlay on tap. Readable and conventional.

## Usability strengths
- Best semantics after Floema: 1 h1, `main` + `nav`, 0 images without alt, 0 unnamed buttons, `lang=en`.
- Tab stops go straight to the project links ("Nathan Riley", "Casa Di Solare", "The Lookback") with outline: true. On mobile they get descriptive labels ("Previous project: Nathan Riley").
- noJsTextChars 2,697, equal to the JS text count, so the content is all server-rendered (Nuxt SSR).
- Highest dev score of my set (8.17).

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- No-JS: the text is present, but the screenshot is fully black, so it is visually hidden.
- reducedMotionCSS false, focusVisibleCSS false. The Tab3 frame shows the carousel shifting but no visible focus ring on the canvas card.
- wheelIgnored true: the wheel is hijacked into the carousel.
- 7.6 MB of video.
- fpsIdle 94 / fpsScroll 68 desktop, 70/71 mobile.
- The project titles on the cards are small, and the carousel never stops, so content can only be read in motion.

## Principle we take
Let input velocity deform the medium. The faster you move, the more the surface (and the type on it) bends, then settles. For us: scroll velocity can raise paint viscosity and flow and stretch the variable-font axes, then everything relaxes ("dries") at rest. Keep a fully SSR'd, labelled DOM underneath, as he does.

## What we avoid
- Hijacking the wheel: we keep one native scroll.
- Video-heavy payload.
- Motion with no reduced-motion fallback.
- Banned-list hits: pill tags on the mobile project sheet ("UNSEEN", "2024"). Otherwise clean: dark ground, small uppercase sans corner labels, no gradients. The italic serif "Solare" is client work, not his headline.

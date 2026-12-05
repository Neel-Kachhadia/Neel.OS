# Mat Voyce
https://matvoyce.tv/ · SOTD 30 Jan 2025, Typography Honors + Dev Award (Jan 2025), HM Aug 2025 · 7.59 (D 7.60 / U 7.33 / C 7.95 / Co 7.59; dev 7.36: anim 8.40 / a11y 6.40 / WPO 7.40 / resp 7.40; SEO 7.40, markup 6.80)

## The one idea
A type animator's portfolio where the name is the stage. A giant cyan "MAT / VOYCE" splits apart and a tilted video card of his work grows between the two words until it fills the screen. It is kinetic typography as the frame for kinetic typography.

## Techniques
- Preloader counter 000→100 in huge condensed italic-ish caps (F37 Judge). Each digit rolls vertically in its own mask (odometer digit roll, per-digit stagger). At 100 the digits slide up out of the mask and "MAT" / "VOYCE" slide up in (masked line reveal).
- React Three Fiber (three r167) + GSAP (per the Awwwards case study), Next.js, Lenis smooth scroll.
- Scroll-scrubbed WebGL video plane: a small rotated card between the words scales to fullscreen as you scroll, keeping a slight tilt and a black keyline. At the end the card bends into a curved, pillow-like surface mosaic of project thumbnails (vertex-displaced plane, inferred).
- "FEATURED WORK" lockup with sticker-style badges ("GO!", wavy TV icon). Project titles (OLIPOP TV, FRIENDS 30TH, LET'S DO LUNCH) run in a horizontal-scrolling row with an RGB/chromatic offset shadow on the type. Hovering a title spawns a video preview and a cyan "View project" tag that follow the cursor (cursor-follow hover preview).
- Sparkle (four-point star) glyphs scattered on the hero that drift with the cursor.
- Mobile: no canvas (0 canvases at 390). The hero card and projects become a DOM carousel with arrow buttons, and the menu is a full-screen cyan panel with huge stacked links.

## Transitions
Counter → name masked line reveal. Scroll-scrubbed scale of the video card (hero → reel). Pinned horizontal scroll for project titles. The footer returns to the MAT/VOYCE hero with the card cycling projects (loop back to the start, inferred). The menu opens as a full-bleed colour panel.

## Interaction feel (desktop cursor; mobile touch)
Desktop is playful and cursor-led: hover previews snap to the pointer, sparkles react, titles shudder with RGB offset. Scroll fps drops to 60 at 1440 (idle 194), so you feel it when the video plane scales. Mobile is calmer and faster (211 / 184 fps) and uses explicit prev/next arrows plus "View project" pill buttons instead of hover.

## Usability strengths
- Clear personality in 2 seconds: the name, the craft and the work are all in the hero.
- Mobile gets a deliberate non-WebGL layout with tappable controls rather than a scaled-down desktop.
- Native scroll respected (Lenis, wheel not ignored).

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- Weight: about 65 MB transfer / 162 requests at 1440 (64 MB at 390, so mobile pulls the same video payload). That is the heaviest in the set by far, and DOMContentLoaded is 1.75 s.
- 0 h1; no nav landmark; no :focus-visible and no reduced-motion CSS.
- Tab stops: none of the first 3 shows an outline. The first desktop stop is a nameless link. On mobile the first stops are 3 identical "View project" links (ambiguous link text). 2 nameless buttons at 390.
- No-JS: 811 chars in the DOM but a blank white frame.
- fps 60 while scrolling at 1440.
- Only 1,008 chars of text: almost no written content about the projects.

## Principle we take
Let the type itself carry the transitions: a counter that rolls into the name, and a name that parts to let the work through. Variable/condensed display type set huge, with motion in masked lines and per-glyph stagger, is the identity. Their mobile proves that dropping WebGL on small screens can still feel designed.

## What we avoid
Shipping 65 MB of video to phones. No h1 or alt-quality link text ("View project" ×N). No focus styles. Hover-only meaning on desktop. Thin written content.
Banned-list hits: near-cream ground (#FFFEF8); pill buttons ("CONTACT MAT", "View project", "SCROLL" tag); decorative gradients on display type ("MOVE" with a cyan-to-lime gradient fill); chromatic-offset glow-ish shadows on titles. No mono, no banned fonts (F37 Judge).

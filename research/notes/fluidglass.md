# Fluid Glass (Exo Ape)
https://fluid.glass/ · SOTD 30 Mar 2026, Dev Award · 7.77 (D 7.96 / U 7.60 / C 7.63 / Co 7.88; dev 8.00: anim 8.20 / a11y 7.60 / WPO 8.20 / resp 8.20; SEO 7.80, markup 7.80)

## The one idea
Architectural calm: let large photographs of glazed buildings carry the brand, and keep the motion as precise as the joinery. Masked reveals, a floating dock nav and an image-led project index. No WebGL at all.

## Techniques
- Loader: a small black 3D cube icon (CSS 3D cube, inferred) tumbles and resolves into the "Fluid Glass" wordmark. The hero photo then rises from the bottom in a growing clip-path rectangle until it is full-bleed (clip-path expand reveal).
- Headlines and paragraphs reveal line by line through masks (SplitText-style line split + y-translate; partly clipped lines are visible mid-reveal in the frames).
- Floating bottom-centre dock nav (dark rounded bar: logo, "HOME", menu toggle) persists over all content.
- Lenis smooth scroll on an inner scroll container (document scrollHeight = 900, wheelIgnored true at the document, inferred wrapper). Nuxt + GSAP.
- Image collage with per-image parallax and labels set on the images ("Structural", "Doors", "Additional").
- Project index list (Orchard House, Ashmead Barn…) with hover image reveal and tag rows.
- Thin-line architectural outline drawings behind the "Every great build begins with understanding" section (SVG line art).
- Aeonik Pro + Aeonik Mono; uppercase mono labels with ◆ bullets.

## Transitions
Clip-path rectangle grow for the hero. Masked line reveals for text. Dark/light band switches between sections (Showroom section goes charcoal). Images slide/parallax into place. Consistent and quiet; no page-level effects captured.

## Interaction feel (desktop cursor; mobile touch)
Desktop: hover states on list rows (image preview, arrow icon) and buttons with a ↳ arrow glyph; otherwise scroll-led. Mobile: same content in a single column, the dock stays bottom-centre and thumb-reachable, list rows become large tap targets. Smoothest site in the set: 240 / 190 fps at 1440 and 240 / 229 at 390.

## Usability strengths
- Visible focus outline on all of the first 3 tab stops at both widths (cookie ACCEPT/DENY, then Home / nav links).
- 1 h1, main + nav landmarks, 0 images without alt, 0 nameless buttons.
- Light: 617 KB / 110 requests, DOMContentLoaded 593 ms.
- Lots of real text: 7,559 chars rendered and 7,298 present with JS off.
- Thumb-reachable dock nav on mobile.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- Scroll lives in a JS wrapper: wheel on the document is ignored (wheelIgnored true, scrollHeight 900), so native scroll behaviours depend on Lenis.
- No prefers-reduced-motion CSS; no :focus-visible rule detected (outlines appear to be browser defaults).
- No-JS: the text is in the DOM but the frame is a blank off-white screen (content hidden pending reveal animations).
- The cookie card sits over content bottom-right (desktop) and bottom-sheet (mobile) for the whole visit, and it is first in tab order on desktop.
- Uniform reveal grammar: every block enters the same way, so nothing is emphasised.

## Principle we take
Performance and accessibility basics are compatible with an Awwwards SOTD. Real text, landmarks, visible focus, under 1 MB and 240 fps scored 7.6 usability, above Renaissance and Messenger. Keep the DOM the source of truth and the motion subordinate to it. A persistent, thumb-reachable nav is a good mobile pattern.

## What we avoid
Hiding no-JS text behind reveal states. A scroll wrapper that swallows document wheel events. One identical masked fade-up for every element. A template-y "agency minimal" look with no idea beyond photography.
Banned-list hits: warm off-white ground (#F3F0EC); monospace uppercase labels with ◆ bullets ("◆ ABOUT FLUID GLASS", "◆ CLIENT STORIES"); uniform masked fade-up entrances; Aeonik Pro (same neo-grotesk family as Neue Montreal/Inter); amber star ratings on the light ground (minor).

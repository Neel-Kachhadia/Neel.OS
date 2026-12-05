# Cartier Watches & Wonders 2026 (Immersive Garden)
https://www.cartier.com/en-fr/watchesandwonders · SOTD 25 May 2026, Dev Award (2025 edition was SOTM Aug 2025) · 7.53 (D 7.73 / U 7.05 / C 7.84 / Co 7.60; dev 7.85: anim 9.00 / a11y 7.20 / WPO 7.40 / resp 7.80; SEO 8.00, markup 7.60)

Capture caveat: the re-capture got past both modals at 1440 only. At 390 the cookie sheet stayed up for the whole run, so mobile notes are still from behind the modal.

## The one idea
A dark exhibition space you move through chapter by chapter: each chapter is a staged 3D installation of craft, lit like a museum vitrine. It opens in a warm, sepia atelier ("WATCHES & WONDERS / Watchmaker of shapes, master of crafts") with light pouring through hanging lattice screens, then moves to "TAILORED CRAFTS SERVING ONE FORM" (curved brushed-metal sheets), "SHAPING MOVEMENT" (a Crash watch floating above craftspeople at workbenches, ringed by hand-drawn strokes) and "THE EYE OF THE JEWELLER" (carved stone blocks before a blue backdrop).

## Techniques
- Single fullscreen three.js (r183) canvas (2160×1350 backing at 1440, DPR 1.5) inside Nuxt, with Blender-baked assets and custom GLSL (Awwwards tags).
- Low-key lighting with volumetric light shafts and heavy bloom (the hero atelier), spotlit metal with anisotropic-looking reflections, ground fog/vignette, slight chromatic fringing.
- "Shaping Movement": dozens of dark, tapered brush-stroke ribbons (hand-drawn strokes mapped onto curved 3D planes) orbit the watch in concentric arcs. The craftspeople are soft, low-detail figures with contact shadows on a pale cyclorama.
- Virtual scroll: the wheel advances chapters inside the canvas while the document never scrolls (wheelIgnored). A 5-dot vertical pager on the right edge shows the current chapter.
- Titles: thin, high-contrast serif caps (Fancy Cut / Brilliant Cut, FancyCutCondProWW2026 for chapters) in white or low-contrast grey, centred under the Cartier script logo. A "SOUND" toggle top-left and an underlined "EXPLORE" CTA bottom-centre.
- A Cartier accessibility layer: "Skip to main content" and an "Enable accessibility for low vision" toggle as the first focusable controls.

## Transitions
- Shell to experience: the white cartier.com header and a beige placeholder fade to the experience, and the header collapses to "SOUND / Cartier".
- Hero: the light shafts slowly breathe (bloom intensity pulses) behind the title.
- Chapter change: a camera dolly/cross-fade from the atelier to the next installation (the cut to the dark metal-sheets chapter takes under 2 s), with chapter titles fading in and out. The page footer also scrolls into view under the canvas when the document is scrolled programmatically, so the canvas and the shell footer share one document.

## Interaction feel (desktop cursor; mobile touch)
Desktop: wheel-stepped, cinematic, slow; the camera responds to the cursor only slightly. Calm and warm in the hero, but heavy: 38 fps idle / 34 fps scroll at 1440 after entering. Mobile behind the cookie sheet runs at 123 / 98 fps with a cropped composition and a large title.

## Usability strengths
- Inherits the cartier.com shell: main landmark plus 2 navs, :focus-visible and prefers-reduced-motion CSS both present. Before entering, the tab3 frame showed a clear red focus ring on "ALLOW ALL".
- After entering at 1440 the first focusable controls are "Skip to main content" and "Enable accessibility for low vision", both with visible outlines.
- Clear chapter pager and an explicit "EXPLORE" CTA per chapter; sound is opt-in.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- Gate: two stacked modals, a geo "Welcome" ship-to modal and the cookie policy, both up from about 1.5 s. They are real buttons ("ALLOW ALL", "CONTINUE IN FRANCE") with a visible focus ring, and passing both takes two clicks and a few seconds, but at 390 the cookie sheet survived the click and covered the whole run.
- Before entering, the first desktop tab stop was a link inside the cookie text ("Google's Privacy & Terms site") with no visible outline.
- fps after entering: 38/34 at 1440 (28/27 behind the modals): the worst in the set.
- Weight: 9.7 MB / 180 requests before entering (the post-gate desktop figure of 39 KB is a measuring artefact); 2.9 MB / 136 requests at 390. DOMContentLoaded 2.4 s.
- 0 h1; 68 images without alt at 1440 after entering (53 at 390).
- Wheel ignored (virtual scroll), so no native scrollbar, keyboard PgDn or scroll restoration.
- No-JS: 1,679 chars, a blank beige page under the shell.
- Grey-on-black condensed titles have low contrast.

## Principle we take
Treat each section as a lit installation with one material and one camera move: restraint, darkness and a single hero object per chapter make heavy 3D read as luxury. Keep sound opt-in and labelled. New after the gate: hand-drawn strokes placed in 3D around the object ("Shaping Movement") read as craft and motion at once. Our paint strokes can do the same around each project's hero object, as real geometry rather than an overlay.

## What we avoid
Virtual-scroll hijack. 28–38 fps on a desktop GPU. Missing h1 and alt text. Low-contrast grey titles. Letting consent/geo modals block the art for the whole first visit (ours: no third-party cookies, so no banner).
Banned-list hits: beige placeholder ground (#86705F-ish fill) before the experience loads; bloom and volumetric glow in the hero atelier; otherwise none (black ground, serif caps, no pills, mono or banned fonts; Helvetica Neue in the shell).

# Anime.js (Julian Garnier)
https://animejs.com/ · SOTD 6 May 2025 (7.62) and SOTM May 2025 · D 7.63 / U 7.51 / C 7.75 / Co 7.63; dev 7.84: anim 9.00 / a11y 7.40 / WPO 7.80 / resp 8.00 (semantics 7.40, markup 7.40)

## The one idea
The product demos itself. Every visual on the page is the library running live: the hero is a stagger/easing showcase, and each feature section pairs a running animation with the exact code snippet that produced it. The page's motion is the content.

## Techniques
- Hero: a field of about 40 horizontal red bars inside a circular "instrument" (rainbow segmented ring, tick ring, inner sweep arc) continuously morphs between silhouettes (diamond, hourglass, waveform, square). Red dots trace an easing curve through it. The shapes come from per-element staggered tweens with different easings (anime.js `stagger` grid/from-centre).
- Three.js r172 3D model of a mechanical "engine" part (canvas 2848×1800 at DPR 2). It scroll-rotates and switches render style between sections: dark metallic PBR → line-art/outline rendering on a light ground ("The complete animator's toolbox") → rim-lit metallic. This is an edge-detection or toon-outline post-process swapped per section (inferred).
- Callout leader lines from the model to the module names (`waapi`, `timeline`, `stagger`, `svg`, `spring`, `scroll`, `draggable`…).
- Feature sections ("Intuitive API" red, "Enhanced transforms" orange, "Scroll Observer" green) each recolour the ring segment and run a live demo object. A code card bottom-right shows the snippet.
- A fixed bottom "timeline" ruler with a red playhead is the scroll-progress indicator, styled as an animation timeline.
- Five extra 800×800 canvases, for small live demos (inferred).
- Fonts: a DIN-style display grotesk plus a mono. Copy-to-clipboard `npm i animejs` chip.
- Native scroll; scrollHeight 21,142 px.

## Transitions
- Scroll-scrubbed: the model rotates continuously across sections. The background flips dark (#232221) ↔ light warm grey (#DAD5D0) as a hard theme swap at section boundaries.
- Section titles and demos change state on the scroll observer's enter/leave events. The ring is a persistent element whose colour segment and contents change, so it acts as the "object constancy" between sections.
- The loader is a red tick ring drawing itself on black (mobile t1.5).

## Interaction feel (desktop cursor; mobile touch)
- Desktop: no cursor gimmick, normal pointer. The hero animates autonomously, and the cursor frame equals the idle frame. Scroll is native and crisp. fps 87 idle (the heavy hero plus a 2848px canvas) and 175 on scroll.
- Mobile: 234/233 fps. The same sections reflow to a single column with the ring under the text. The timeline scrubber stays fixed at the bottom.

## Usability strengths
- Real document: h1 = 1, main + nav landmarks, 126 links, 0 images without alt, 0 unnamed buttons.
- noJsTextChars 3867 (all copy SSR'd in the HTML), though the no-JS frame renders black: content is CSS-hidden until JS.
- Desktop tab stops all show an outline, and the nav is keyboard-usable.
- Light: 1.24 MB over 111 requests at both widths.
- Content is honest and functional: real API names, real code, a docs link in the nav.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- No `prefers-reduced-motion` CSS on a page that never stops moving, and no focus-visible CSS rule. Outlines are browser defaults.
- Mobile first tab stop "LEARN MORE" has `outline: false`. The tab3 mobile frame shows the header overlapping section text ("Scroll Observer" over "All-in-one") after a focus jump.
- Desktop idle fps of 87 means the always-on hero costs a lot even when nobody is looking.
- DOMContentLoaded takes 4.1 s on desktop.
- The no-JS view is blank black.

## Principle we take
Let the subject prove itself on screen: show, then show the source. Every section's motion is the evidence, with the code/number beside it. That maps directly onto our concept: each section's paint behaviour is driven by the real benchmark, and the number sits next to the motion it produces. Also: one persistent "instrument" object (their ring, our paint body) that changes parameters per section gives continuity without page transitions. And the scroll-progress bar can be styled as the domain object (their timeline; ours could be a drying-paint swatch or a benchmark axis).

## What we avoid
- Always-on hero animation with no reduced-motion path.
- A theme flip to a warm light grey.
- Banned-list hits: warm off-white/beige ground (#DAD5D0) in the toolbox section, monospace labels (nav DOCS/EASINGS/LEARN, module callouts, LEARN MORE), a decorative rainbow glow ring, and a red-on-dark pill "SPONSOR" button (on a dark ground, so not the light-ground accent ban).

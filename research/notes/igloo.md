# Igloo Inc (abeto, Bureaux)
https://www.igloo.inc/ · Site of the Year 2024 per sites.json (Awwwards page shows SOTD 23 Jul 2024, 7.92) · D 8.05 / U 7.50 / C 8.31 / Co 7.91; dev 7.66: anim 9.60 / a11y 6.60 / WPO 8.00 / resp 8.40 (semantics 6.60, markup 6.40)

## The one idea
A company manifesto told as one continuous camera flight through a frozen world. The igloo (the brand mark) is built, falls apart, turns into ice crystals and is rebuilt as a portal ring and a point cloud, so scrolling reads as one material changing state.

## Techniques
- Three.js r165 full-screen scene. The page is a single 900px canvas page with a virtual scroll: native scroll never moves (`wheelIgnored: true`, scrollHeight = viewport), and wheel/touch deltas drive a camera timeline (inferred).
- Wireframe build-in intro. Line segments draw the igloo's bricks, then the solid mesh and the snow terrain fade in (video 3-6s).
- Physically lit snow terrain with heavy distance fog and a height-fog band. Bricks are bevelled meshes with a strong inner emissive glow (bloom post-process).
- Ice crystals with refraction or chromatic dispersion. The rainbow fringing on the edges is visible in scroll8/12 (dispersion post-process, inferred).
- HUD callouts: thin leader lines plus scrambled-letter labels ("KJVXBKIN", "D 01.02") that decode in place (text scramble effect).
- End state: a GPGPU-style particle point cloud that forms a shape inside concentric rings (scroll20/24).
- All UI type is monospace and rendered in WebGL. DOM textChars = 0, links = 0, no fonts detected, so it is MSDF text in WebGL (inferred).
- Positional/ambient sound toggle ("Sound: Off/On").

## Transitions
There are no cuts. Each scene hands off to the next through camera moves: a dolly into fog whiteout, crystals passing the lens, then a top-down drop into the ring. Fog and bloom whiteout hide the scene swaps. The loader is a thin progress bar in the centre of flat grey (#A0A5B1) that dissolves into the wireframe build.

## Interaction feel (desktop cursor; mobile touch)
- Desktop: cursor proximity pushes igloo bricks outward along their normals and raises their glow (cursor frame vs t8). It feels physical and responsive. The scroll is inertial and eased, with no snapping.
- Mobile: the same scene recomposed for portrait (the igloo is cropped larger and the manifesto stays top-right). Tap toggles sound. It runs smoothly at 147-158 fps rAF on the test device, but the 15 MB payload is identical to desktop.

## Usability strengths
- One idea, one material, a continuous camera. The user always knows where they are.
- The "Scroll down to discover" hint and the sound state are always visible bottom-left.
- The portrait recomposition is designed for mobile, not shrunk.
- Desktop fps holds up for a heavy scene: 93 idle / 81 scroll.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- Keyboard: tabStops are null ×3. There is nothing focusable at all: 0 links, 0 buttons.
- Semantics: h1 = 0, no main/nav landmarks, textChars = 0, so a screen reader gets nothing. No-JS text = 0 (the no-JS frame is pure white).
- No `prefers-reduced-motion` CSS and no focus-visible CSS.
- Wheel hijacked (`wheelIgnored: true`): there is no native scrollbar, no position, and no deep linking.
- Weight: 15,041 KB over 95 requests, the same on 390px mobile.
- Desktop fps of 81 on scroll is below the 240 Hz display rate, so it is GPU-bound at 1440.
- Monospace body text in small sizes over a bright, busy background is hard to read.

## Principle we take
Treat the whole site as one material going through state changes (built → shattered → crystallised → particles) along one continuous camera or flow. For us, that means paint that stays one substance across all 8 sections: wet → flowing → pooling → drying matte. The section change becomes a change of state, not a page cut. Also: cursor as a physical force on the material, with local displacement, not a decorative trailer.

## What we avoid
- An all-WebGL UI with zero DOM text, zero focus stops and zero no-JS fallback.
- A virtual scroll that ignores native wheel and has no scrollbar.
- 15 MB shipped to phones.
- Banned-list hits: monospace labels everywhere ("// Copyright", "////// Manifesto"), decorative bloom glows, chromatic-aberration rainbow fringes. The ground is a cool grey (#A0A5B1), not cream, so it is fine.

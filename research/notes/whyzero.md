# Why Zero (Sindhur Dutta)
https://why.zero.university/ · SOTD 7 Sep 2026, SOTM Sep 2026 · D 7.70 / U 7.46 / C 8.16 / Co 7.75; dev: anim 8.4 / a11y 6.6 / WPO 8.0 / resp 7.0

## The one idea
You have to draw a zero to get in, and the stroke you draw is the reveal: your path melts a hole through the ice and the story pours out of it. The brand's name becomes the entry gesture. Behind it is a gamified, stage-by-stage myth about getting hired ("You Believed / College would / land You / JOB"), told as a Creation-of-Adam pastiche, where each stage ends on another gesture ("TAP HOLD") and pays out XP.

## Techniques
- three.js r160 on one full-screen canvas. Tags: Blender, Sound-Audio, Gestures.
- Water or ice surface shader with animated caustics and cracked-ice normals as the gate backdrop.
- A 3D hand model (pointing finger) rising out of the water, shaded with a hypsometric (elevation-map) colour ramp from green to cyan, so it reads like a topographic island.
- Gesture recognition: a pointer-path circle detector. An animated hint arc loops around "DRAW A ZERO".
- Stroke-as-mask reveal: the pointer path is rasterised into a mask as you draw (a thick white frosted stroke), and on success the closed loop becomes a hole with a glowing, frosty, noise-displaced rim that expands until the screen whites out.
- Reward beat: a gold four-point star with "+100 XP", then an XP counter pill (top right) that ticks up (59 → 87 → 98 → 100).
- Post-gate scenes: the same green 3D hand, now smooth and glossy, reaching toward a photographic human hand between Ionic columns in a soft-focus meadow, with drifting 3D rose petals, god rays and heavy depth-of-field haze (a layered 2.5D plate plus 3D props).
- Display type: STK Bureau Serif with oversized swash caps ("Believed", "College", "JOB"), which crossfades and slides between stages. Fonts also include Supply Sans, PP Supply Mono, Google Sans Flex/Code.
- HUD: a top "BZ" timeline ruler (-100 BZ counting toward 0, "before zero"), a "SCROLL" hint, and a persistent bottom bar ("Beta is open to everyone. Start now", a black "Join Beta" pill, a menu button).
- Loader: a big counter running 99 → 00 over a teal radial gradient.

## Transitions
Countdown → ice clears → "DRAW A ZERO" → your stroke melts the ice open (about 1 s) → white-out with "+100 XP" (about 3 s) → "You Believed" on white → virtual-scroll stages crossfade on a white-to-sky gradient ("College would" with tumbling petals and the hand, "land You", "JOB"), then the camera settles on the two hands, where the story stops at a second "TAP HOLD" ring. Everything happens inside one WebGL scene, with no DOM page changes. The timeline ruler advances with each stage (-100 → -81 BZ).

## Interaction feel (desktop cursor; mobile touch)
Desktop: the cursor becomes a grab-hand. The gate feels like it is waiting on you; passing it is a satisfying burst. After that the wheel drives stages (no native scroll), the hand follows the pointer loosely, and the story halts again at "TAP HOLD", so it reads as a game level, not a page. Mobile: the same, by finger, which is natural on touch. Fast after entering: 137/152 fps desktop, 208/196 mobile.

## Usability strengths
- The only site of the five with prefers-reduced-motion CSS (and focus-visible CSS is present after entering).
- The gesture is the brand name, so the instruction is self-explanatory and memorable. Very little copy to parse.
- Smooth (137 to 152 fps desktop, about 200 mobile after entering) for a full-screen 3D scene.
- After entering there is a real "Continue to next stage" button, a keyboard path past the stage gestures.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- Gate: "DRAW A ZERO" appears about 5 s in, after the countdown. Drawing takes 1 to 2 s, then a 3 s reward animation. It is a pointer gesture only, with no focusable button before entering (the pre-gate tab stops were hidden timeline buttons), so keyboard users cannot pass it.
- wheelIgnored = true before and after entering. The wheel drives a stage timeline and the story stalls at a second gesture gate ("TAP HOLD").
- After entering, tab stops are "Toggle audio", "Continue to next stage", "-100 BZ" with outline: true reported, but no ring is visible in the tab3 frame (only the timeline jumps).
- No-JS: 2 characters of text. h1 = 0, no `main` or `nav` landmarks, only 129 to 161 chars of text in the DOM after entering.
- Weight after entering: 10.0 MB / 64 requests (6.1 MB before the gate).

## Principle we take
Make the core verb of the site literal and physical: their verb is "zero", ours is "paint flows through systems". The best idea here is that the visitor's own stroke becomes the mask that reveals the next layer. Ours: the pointer leaves glossy paint, and that paint can uncover what is underneath. But it must never be a gate. Native scroll must work from frame one.

## What we avoid
Gates of any kind, and chained gesture gates (draw, then tap-and-hold). Gamified XP rewards. Hidden focusable controls behind a WebGL layer. An empty DOM (no h1, no landmarks, 2 chars no-JS). Banned-list hits: monospace label ("DRAW A ZERO", "TAP HOLD", PP Supply Mono), a counting loader (99 → 00) on a decorative teal radial gradient, a glow ring, the "Join Beta" pill bar, and decorative god rays/haze.

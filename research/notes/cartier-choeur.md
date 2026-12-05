# Cartier, Le Chœur des Pierres (makemepulse)
https://www.cartier.com/en-fr/lechoeurdespierres · SOTD 20 Oct 2026 (7.51), also HM 15 Sep 2026 and a Product Honors nominee · D 7.33 / U 7.51 / C 7.71 / Co 7.79; dev 7.84: anim 8.60 / a11y 8.00 / WPO 8.00 / resp 7.80 (semantics 7.40, markup 7.40)

Capture caveat: the re-capture got past the geo "Welcome" modal, the cookie modal and the sound prompt at both widths, but the wheel did not advance past the Chapter II opening, so only its first scene was seen. Deeper chapters are still from the makemepulse case study ("Real-Time 3D", folded into cartier.com and localised to about 20 languages).

## The one idea
"A chorus of stones" (chœur/cœur pun): the gemstone, not the jewel, is the protagonist. Loose coloured stones roll across a soft white silk surface and the collection title settles in among them. Then you are asked to "CHOOSE A STONE": the stone you pick bleeds its colour into the ground like pigment into paper, and names the collection it leads to ("DISCOVER STELLARA" for the sapphire, "DISCOVER PANTHÈRE TUNYA" for the emerald).

## Techniques
- The experience runs inside the Cartier.com Nuxt shell (two nav landmarks, the full e-commerce header) as a `<cartier-choeur-pierres>` custom element. The intro mode collapses the header to "Menu / Cartier / Sound".
- The intro sequence is: a "Cartier presents" lock-up, then gems traverse over a blurred grey shadow-play ground, then the title "Le Chœur des Pierres / Chapter II" fades in.
- Chapter II opening: two sugarloaf cabochons (sapphire, emerald) float up from below the title and settle side by side (stacked vertically at 390), on a white silk ground whose soft folds and light ripples move slowly (a looping video or animated displacement, inferred).
- Gem rendering: still no canvas and no three.js after entering, and 200 `<img>` elements (196 without alt). The stones are pre-rendered image sequences or per-gem sprites with baked refraction, coloured caustic shadows and specular highlights.
- Selection bloom: a tapped stone gets a grainy, soft-edged halo in its own colour, like watercolour bleeding into paper (a noisy radial mask, not a smooth glow), and a small white ring marker on the stone.
- A cursor-follow "CHOOSE A STONE" label with a small outlined circle on desktop.
- Custom Cartier typefaces: Brilliant Cut Pro and Fancy Cut Pro (a high-contrast didone/serif for display), plus Helvetica Neue for UI.
- A right-edge chapter navigator with circular "I" and "II" buttons.

## Transitions
Visible: soft cross-fades from logo → gems → title, and gems entering with motion blur and a soft depth-of-field background. After the gate, the stones glide up from behind the title into place over about 1.5 s while the silk keeps moving. Selecting a stone fades the colour bloom in around it and crossfades the label above the title. Chapter switching through the I/II roundels is presumably a scene cross-fade (not captured).

## Interaction feel (desktop cursor; mobile touch)
Quiet and tactile. On desktop the "CHOOSE A STONE" label trails the pointer and the stones sit still until chosen. On mobile a tap on a stone answers at once with the colour bloom and the new label. The wheel does not move the document (`wheelIgnored: true`, scrollHeight = viewport), and in the capture it did not move the scene either. After entering: 73/73 fps desktop, 111/107 mobile.

## Usability strengths
- `prefers-reduced-motion` CSS and focus-visible CSS are both present. It has a main landmark, and the highest jury a11y score in my set (8.00).
- noJsTextChars 1166: the shell and some copy survive without JS (though the no-JS frame renders as a near-blank white page with only the header).
- Chapter navigation (I / II) gives explicit, non-scroll wayfinding.
- The choice is a clear, single question with two answers, and the feedback is immediate.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- Gate: a geo "Welcome" modal and a cookie modal (real buttons), then "Click anywhere to enable sound" under the logo, which is not a focusable button (before entering, the first 3 tab stops were hidden header links). With the modals answered, entry takes one click and the stones arrive within about 2 s.
- After entering, all 3 tab stops land on the `<cartier-choeur-pierres>` element itself, with no text and `outline: false`, so keyboard users cannot reach the stones or tell where focus is.
- h1 = 0. The title is not a heading (likely an image/SVG). 196 of 200 images lack alt.
- The wheel is hijacked: `wheelIgnored: true` at both widths.
- Weight after entering: 10.6 MB / 222 requests desktop, 4.4 MB / 187 mobile (10.2 MB and 2.5 MB before the gate). DOMContentLoaded takes 1.5-1.8 s.
- fps after entering dropped to 73/73 desktop and 111/107 mobile (99/106 and 228/211 behind the modal).

## Principle we take
Make the hero subject the raw material, not the finished product: stones before jewellery. For us, that means the paint itself (and the numbers driving it) is the star, and the projects are what the paint "sets into". New after the gate: selection is shown by the object bleeding its own colour into the ground. That is our exact language: hovering or choosing a project should let its pigment bleed into the surface around it, with grain, not a glow. Also: explicit chapter navigation on the side, so a long single scroll stays navigable without scrolling.

## What we avoid
- Wrapping the experience inside a heavy parent shell with stacked modals before anything plays.
- Headline as image (no h1) and mass alt-less images.
- A custom element that takes focus but exposes nothing inside it.
- Banned-list hits: italic accent words in the headline ("*Le* CHŒUR *des* PIERRES", with italics on the small words), Roman-numeral chapter roundels (I / II), a light grey / near-white ground (palette #fafafa), and a soft decorative shadow blur. Fonts are custom (not on our banned list).

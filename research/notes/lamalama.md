# Lama Lama
https://lamalama.com/ · SOTD 20 Jul 2026, SOTM Jul 2026 · D 7.64 / U 7.36 / C 7.52 / Co 7.39; dev: anim 7.8 / a11y 6.6 / WPO 7.6 / resp 7.2

## The one idea
An agency site that runs the whole page through a dot-matrix screen. Video, imagery and even the cursor trail are rendered as halftone pixels, and the UI microcopy scrambles like a terminal. The voice is "all in or not at all": loud, fast, cheeky.

## Techniques
- Canvas/WebGL halftone (dot-matrix) post-process over full-bleed video. The cursor leaves a fading dot-matrix trail (the cursor frame shows a halftone brushstroke arc). No three.js detected; the stack is custom canvas + GSAP per Awwwards.
- Hero is a rapid-cut video reel (lightning, red ink, mountain, X-ray skeleton) with RGB-split/chromatic offset on some clips. Mobile shows a reaction-diffusion-like blob texture behind it.
- Scramble text on mono labels and button captions ("$+0#_$0_>>##$" resolving to words).
- Line-by-line masked text reveal on paragraphs. Lines are caught half-clipped mid-reveal at scroll8.
- Contextual nav microcopy changes per section ("LOOKING SHARP TODAY" → "OUR PARTY TRICKS" → "SLIDE INTO OUR INBOX"). The pixel logo morphs into a pixel smiley per section.
- Live Amsterdam clock in the footer. A floating stacked side dock (Get in touch / This is us / Pitchdeck / Awwwards talk) with expandable previews.
- Virtual scroll: wheelIgnored = true and scrollHeight = 900 (viewport), so content moves by transform. Highway.js-style page transitions (the older site was tagged Highway.js; inferred carried over).
- Fonts: SuisseBPIntl + Sometype (mono).

## Transitions
Pixel-logo loader on black → full-screen pixel-block dissolve (coarse square grid → finer dot grid → organic blob halftone) → hero. Between clips: hard cuts with RGB split. Sections enter with masked line reveals plus scramble-in labels.

## Interaction feel (desktop cursor; mobile touch)
Desktop: the cursor paints a halftone trail over the video, the most tactile part of the site. The dock items expand on hover. Speed is capped at about 60 fps (60 idle / 58 scroll). Mobile: the reel becomes a large organic halftone blob. Work rows become tappable cards with tag chips. 157 to 224 fps.

## Usability strengths
- 0 of 131 images missing alt. One h1, a `main` landmark, and a first tab stop with a real name ("Go to Lama Lama homepage").
- 7,561 chars of text in the DOM with JS off. Light for a video site: 2.1 MB desktop, 2.8 MB mobile.
- Microcopy with personality turns chrome (nav, clock, dock) into content.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- Native wheel scroll is hijacked (wheelIgnored = true, scrollHeight = viewport). Scrollbar, find-in-page anchors and keyboard paging behave as the custom scroller decides.
- No reduced-motion CSS. Rapid video cuts plus RGB split are a photosensitivity risk.
- No :focus-visible CSS. The 3rd desktop tab stop is "Work" inside the closed menu: there is no visible focus in the tab3 frame. On mobile, tab goes straight into work cards.
- 4 unnamed buttons. No `nav` landmark. No-JS frame is a black "0%" loader, so the text is present but hidden.
- Scrambled labels are unreadable mid-animation, and screen readers may catch the glyph soup (inferred).

## Principle we take
A single post-process "medium" applied to everything, including the cursor, unifies a lot of disparate content. Our equivalent: everything is seen through the paint (the wet-to-dry state is our halftone). Also, contextual nav microcopy that changes per section is cheap, accessible personality.

## What we avoid
Scroll hijack. Strobing hard cuts without a reduced-motion path. Focus trapped in hidden menus. Banned-list hits: monospace bracket labels everywhere ("[ GET IN TOUCH ]", "[ WE ARE LAMA LAMA ]"), scramble-text mono captions, an off-white/cream headline colour, a warm grey/taupe hero ground (146,141,138) on some clips, uniform masked line-reveal entrances, and outlined rectangular buttons with arrow glyphs (not pills, but the same stock look).

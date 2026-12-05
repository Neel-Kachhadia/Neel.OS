# Floema (Bürocratik)
https://floema.com/en · SOTD 13 May 2026 (our list says SOTM May 2026; the Awwwards page shows only the SOTD) · 7.65 overall: D 7.77 / U 7.38 / C 7.82 / Co 7.64; dev 7.67: anim 8.20 / a11y 7.00 / WPO 7.60 / resp 7.60 (SEO 7.80, markup 7.60)

## The one idea
Street furniture shown as objects floating in space. The intro autoplays a field of product cut-outs drifting in depth around a single sentence ("Spaces for people, made for life."). Scrolling then turns into stacked full-bleed photos of the products in use.

## Techniques
- three.js r181 + Nuxt + Lenis smooth scroll (detected). Several page-sized canvases (1440x900, 1425x1048, ...), so the photography is drawn as WebGL image planes, not plain `<img>`.
- Intro (0–8 s, no scrolling): the headline fades out, then about 20 product cut-out PNGs on planes at different z-depths drift slowly (a parallax particle field of images).
- Scrolled sections: full-bleed photo panels pinned and stacked. Each new panel slides over the last (sticky stacking). Each has a "0N / Made to Last" index rail on the left and a floating "Catalogue / Download Now" card at bottom right.
- One font throughout: Zimula. A geometric sans at large size for the headline, small caps in the nav.
- Weight: 3.3 MB / 136 requests desktop, 3.6 MB mobile.

## Transitions
- Hero to product field: crossfade, then the planes drift in on z.
- Section to section: the next photo panel slides up over the pinned one. The index number changes and the old panel stays partly visible above, like a deck of cards.
- Catalogue card: swaps content per section (Urban, then Golf, then Details) with a short fade.

## Interaction feel (desktop cursor; mobile touch)
- Desktop: we saw no cursor-follow effect in the cursor frame. The motion is ambient (autoplay drift) or driven by scroll.
- Mobile: the Cookiebot modal covers the whole 390 viewport from 2 s until the capture ends, so the site cannot be judged on touch without consenting. This is the dominant mobile experience.

## Usability strengths
- Native-feeling scroll (Lenis, wheel works). Measured fpsScroll 138 desktop and 212 mobile, fpsIdle 206–213: the smoothest of my six sites.
- Clean semantics: 1 h1, `main` + `nav` landmarks, 0 images without alt, 0 unnamed buttons, `lang=en`.
- reducedMotionCSS: true. It is the only one of my six that ships a prefers-reduced-motion rule.
- Real text in the DOM: 2,874 chars, and noJsTextChars 2,632.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- No-JS: 2,632 characters are in the DOM, but the screenshot is a blank cream page. The text is hidden until JS reveals it.
- Tab stops: the first 3 go into the Cookiebot dialog (Consent link, then the toggles). On mobile the first stop is the dialog DIV with outline: false. focusVisibleCSS: false.
- A horizontal scrollbar is visible at 1440: an overflow-x bug.
- A consent modal blocks the whole first impression on mobile.
- 136 requests is a lot for a mostly photographic page.

## Principle we take
Let the objects carry the opening: one quiet sentence, then the actual "things" (for us, paint blobs carrying the real numbers) drift in on their own before the user does anything. Also, a stable section index rail tells you where you are inside a long scroll.

## What we avoid
- Hiding SSR text behind a JS reveal (no-JS gives a blank page).
- Any overlay that blocks the first viewport on mobile.
- Horizontal overflow.
- Banned-list hits: cream/off-white background (#F1EEE9-like); pill nav buttons (PRODUCTS / ABOUT / ...); numbered 01–05 section labels.

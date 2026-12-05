# Razorpay Sprint 26
https://razorpay.com/sprint/26 · SOTD 26 May 2026 · 7.42 overall: D 7.25 / U 7.21 / C 8.10 / Co 7.40; dev 7.23: anim 7.80 / a11y 6.80 / WPO 7.20 / resp 7.20 (SEO 7.40, markup 6.80)

## The one idea
A product-launch event as one long scroll: "The Agentic Era". More than 100 launches grouped into 6 numbered chapters, each told through real product UI mock-ups (Claude/ChatGPT chat windows, phone checkouts) plus blue wireframe 3D objects.

## Techniques
- Webflow + GSAP ScrollTrigger + three.js r160 (detected). Several small canvases (595x594, 423x...) hold per-section 3D props.
- Blue wireframe/halftone 3D objects (bread, bottle, fruit spilling out of a phone) as section illustrations. They render as a triangle-mesh wireframe in a single cobalt (#0038FF-ish).
- Hero (seen on mobile): "SPRINT 2026 / THE AGENTIC ERA" in large caps, with a dither/halftone blue band behind the "Ask Anything" input.
- Scroll-scrubbed text reveal: body copy fills from grey to white word by word ("AI-led shopping that lets customers…" is half-lit in captures).
- Sticky chapter nav, "01.AGENTIC STACK … 06.BUSINESS BANKING", in Geist Mono with the active tab in blue. A fixed vertical "GET ACCESS" tab sits on the right edge.
- Fonts: Inter Tight, Geist Mono, Tasa. Light: 405 KB / 40 requests desktop.

## Transitions
- Loader: logo plus a blue progress bar on black for about 14 s on desktop. In the 1440 capture the first real content appears around t = 16 s.
- Then a full-viewport cobalt field holds for several seconds (scroll frames 4–12 are solid blue). It works as a colour wipe into the content (inferred: a blue WebGL hero/intro panel that never resolved in headless).
- Chapter changes: the background flips between light grey, black and cobalt as hard section cuts. The sticky nav highlights the current chapter.

## Interaction feel (desktop cursor; mobile touch)
- Desktop: no visible cursor effect. The interaction is all scroll scrubbing.
- Mobile: the content renders well as a stacked card feed, but scroll drops to 25 fps (fpsScroll 25 at 390 vs 238 desktop). The ScrollTrigger scrubs plus the canvases are heavy on a phone.

## Usability strengths
- The content is substantial and concrete: 12.7 K characters, real product names, a named executive video.
- Light payload (405 KB) and desktop fps 233/238.
- 0 images without alt, 0 unnamed buttons. Tab stops are real links with outline: true.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- noJsTextChars 0: the page is blank without JS (Webflow interactions hide everything).
- 11 h1 elements, `lang` missing, no `nav` landmark even though there is a sticky nav.
- reducedMotionCSS false, focusVisibleCSS false.
- Mobile fpsScroll 25.
- About 14 s of loader plus a blank blue screen before any content on desktop.
- Copy fades in to near-invisible grey until it is scrubbed, so whatever you scroll past quickly stays low-contrast.

## Principle we take
Prove claims with the real artefact: they show the actual checkout and chat UIs instead of abstract art. For us, each paint section should be anchored by the real benchmark number and a real excerpt (log line, terminal output) the paint is reacting to. A sticky chapter index is also good wayfinding for 8 sections.

## What we avoid
- Long loaders and blank colour screens.
- Zero no-JS text.
- Scrubbed grey-to-white copy, which harms contrast.
- Multiple h1s.
- Banned-list hits: numbered labels (01.AGENTIC STACK, 01/A); monospace labels (Geist Mono nav); Inter Tight + Geist Mono; pill CTA ("SCROLL TO SEE 100+ UPDATES"); decorative blue gradient glows behind UI cards.

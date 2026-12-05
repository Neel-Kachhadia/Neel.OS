# Sleep Well Creatives (Victor Work)
https://sleep-well-creatives.com/ · SOTD 28 Jan 2026 (our list notes 8.03) · 8.03 overall: D 8.03 / U 7.80 / C 8.35 / Co 8.07; dev 7.42: anim 9.00 / a11y 6.40 / WPO 7.60 / resp 7.40 (SEO 7.20, markup 6.60)

## The one idea
A sleep-science essay told as a two-colour (cobalt on cream) illustrated journey. You enter through a flood of cobalt ink, and every section after is a different hand-built 3D or 2D vignette (a woman on night dunes, a pill tunnel, an ink-pool silhouette, a clock orbit), so the medium changes while the palette never does.

## Techniques
- Webflow + three.js r180 + Lenis on desktop (detected), GSAP (Awwwards tags). One full-screen canvas behind the DOM.
- Strict 2-colour system: cobalt #0A1A8C-ish and lighter blue on cream, with a grain/noise overlay on both cream and cobalt.
- Entry: a liquid ink-flood wipe. Organic cobalt shapes stretch and smear across the cream like poured ink (flat 2D blobs with hard edges, then pulled into vertical drips) until the screen is cobalt, revealing the hero.
- Hero: a stippled-coat woman standing on toon-shaded, cow-print dunes (a 3D terrain with flat cream and black organic spots and a hard shadow terminator) under a cobalt night sky with twinkling stars and a soft horizon glow. The title "SLEEP WELL CREATIVE" is very wide-tracked serif caps that resolve with a per-letter random flicker.
- 3D toon-shaded scenes: a stepped zig-zag tunnel (a ring-extruded mesh, the camera dollying in on scroll) with glossy pills and capsules tumbling through it. A pill-shaped DOM button ("Don't Pill Up", then "Sleep Well") sits fixed at the vanishing point, and its label swaps as you go deeper.
- Arch/capsule mask reveal: a cobalt arch rises from the bottom carrying "Rebooting / The system." and a ring of dithered cloud particles (a clock "00:00" sits in the ring).
- Ink-blob vignette: a silhouetted woman standing in a pool of morphing cobalt blobs (flat 2D metaball-like shapes reflecting her). On desktop the blobs first appear as scattered flecks that grow into the pool as you scroll. The closest thing to our paint idea.
- Kinetic type: per-character opacity scrub. "The importance…", "WE OVERCLOCK OUR M…" and "Your heart sets the tempo…" are captured half-revealed left to right.
- Fonts: Editorial (New) serif for headlines, Neue Montreal (NM_Medium/NM_Regular) for UI. 187 KB / 55 requests (assets lazy-load after the gate).

## Transitions
- "Loading ···" on the moon badge, then the "Enter Site" gate (about 5 s on desktop, 7–8 s on mobile).
- Click → cobalt ink-flood wipe (about 2 s) → night-dunes hero, with the title flickering in over a further 1.5 s.
- Arch-shaped mask wipe from cream into the cobalt section.
- Scroll-driven camera dolly through the tunnel.
- Hard colour flips between cream and cobalt sections, with a sky-blue band before the footer.
- Footer: a 3D zebra-pattern book flipping open.

## Interaction feel (desktop cursor; mobile touch)
- Desktop: after the click, smooth Lenis scroll with long scrubbed scenes (scrollHeight 41,338 px at 1440). It feels like a picture book, but heavy: 77 fps idle, 59 fps scrolling.
- Mobile: after the tap, smooth native-feeling scroll with scrubbed 3D (107/93 fps). The wavy "scroll" squiggle at bottom right animates as a progress hint.

## Usability strengths
- Rich readable content: 6.4 K chars, and noJsTextChars 7,475 (the highest of my sites).
- Tiny initial payload (187 KB).
- Tab stops are real links ("LEARN CREATIVE ANIMATION", "LINKEDIN") with outline: true on desktop.
- Strong art direction: the 2-colour constraint makes every scene feel like one book.

## Usability weaknesses (cite measured data: tab stops/outline, reduced-motion CSS, no-JS text, weight, fps, wheel handling, mobile)
- Gate: "Loading ···", then "Enter Site" under the moon badge after about 5 s (7–8 s on mobile); one click, then a 2 s ink flood. "Enter Site" is not a named button: the first tab stop is an empty-text link.
- No-JS: 7,475 characters in the DOM, yet the no-JS screenshot is plain cream. Everything is hidden by CSS.
- 3 h1s, `lang` missing, no `main`/`nav` landmarks.
- reducedMotionCSS false, focusVisibleCSS false.
- After entering: fpsIdle 77 / fpsScroll 59 desktop, 107/93 mobile: the heaviest scroll of the non-game sites.
- DOMContentLoaded 2.96 s plus a mandatory Enter gate.
- At 390 the first tab stop ("LEARN CREATIVE ANIMATION") has no outline.
- Grey/blue half-revealed copy has poor contrast while scrubbing.
- a11y sub-score 6.40 is the lowest of my set.

## Principle we take
One strict palette, many techniques. Each section can switch medium (3D tunnel, flat ink blobs, line orbit) as long as the colour system and the type stay fixed. For us: each of the 8 sections gets its own paint behaviour, but one pigment set and one variable font. Also, flat 2D ink can do the big moves: their entry is a full-screen pour of flat cobalt shapes, and their ink pools read as paint without any 3D. A pour like that is a strong section transition for us, as long as it runs on scroll and not behind a gate.

## What we avoid
- An Enter gate before content.
- CSS-hidden no-JS text.
- 59 fps desktop scroll.
- Grey-scrub copy.
- Banned-list hits: cream/off-white background with grain; pill buttons ("Don't Pill Up", "LEARN CREATIVE ANIMATION"); Editorial New + Neue Montreal; uniform per-word opacity reveals on almost every heading; a per-letter flicker-on hero title (close to the scramble/decode ban).

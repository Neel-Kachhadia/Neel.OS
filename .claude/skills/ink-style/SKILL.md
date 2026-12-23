---
name: ink-style
description: Draw, colour or judge any artwork on this site - SVG, canvas, shader, Gemini picture, prop, person, building, texture, icon. Use it before drawing the first shape, when choosing a colour, and when looking at a picture and deciding if it belongs here. Covers brush line, shadow shapes, halftone, exact inks, 1950s Bombay detail and what must never be drawn.
---

# Ink style

The standard: **the comic film's page 1** (`public/film/1-*.svg`, drawn by `scripts/film-art.py`) and **the BharatTerminal ring** (`lib/ring.ts`, `lib/broker.ts`). Open both before judging anything. PALETTE.md and TYPE.md hold the site's colours and type; CLAUDE.md lists the defaults to avoid.

Why those two: page 1 holds together because its darks join into one mass, light sits on **one** street, and every roof is a clear shape. The ring works because each man has a pose, an outline and one colour of his own.

## Inks (from `scripts/film_kit.py`; use these names)
| INK | DEEP | TEAL | SKY | GREEN | OX |
|---|---|---|---|---|---|
| #13231C | #16353A | #1F4B55 | #3E7A80 | #175C39 | #7B1F24 |

| BRASS | LIT | LAMP | DUSK | CEL | PAPER |
|---|---|---|---|---|---|
| #A9853F | #D9C48B | #F4DFA0 | #B56A40 | #C3D1BC | #D5DFCE |

Also from page 1: stone #D0AE6C / #B99552 / #7F6536, tiles #7C3A33 / #64302E, evening band #C98A55.
- Black is INK (green-black), never #000. White is PAPER or LAMP, never #FFF.
- Four or five inks a frame plus INK. Name the dominant one; it covers about half. OX is an accent: under 8 % of the frame.
- A colour in shadow becomes another ink from the list (BRASS to #7F6536, PAPER to SKY, SKY to TEAL). It is never the same colour made darker or see-through.

## Line
- A brush: it swells and tapers. 2 to 3 px on far things, 4 to 7 on the subject, 8 to 14 on near shapes at 1440. Same width everywhere looks like a diagram.
- Outline the silhouette; inside, draw only where a form turns or a fold starts. Let the line break on the lit side and close up on the dark side.
- Edges are cut, not ruled: about 1.6 px of drift every 46 to 70 px (`cut()` in film_kit.py). Machine-straight lines and perfect circles look dead; wobble you notice looks fake.

## Shadow
- Two steps: lit and shadow, with a hard edge that describes the form. The shadow **shapes** are the drawing: if the picture doesn't read in two values, no detail will save it.
- One light a scene. Every cast shadow agrees with it. Shadows join up with other darks.
- Rim: one thin LAMP or LIT line on the side facing the light, broken, never all round. (A full bright halo round a person is the ring's hover light and nothing else.)

## Halftone
- Only where light turns into shadow, inside the shadow, or in a light's glow (page 1: the evening sky's bands). Never over a whole picture, never on faces or hands.
- Round dots, 30°, 8 to 9 px apart at 1440, radius 0.6 to 4.2 px growing towards the dark. Colour: the neighbouring ink. Hatching instead of dots on walls and cloth, following the form, 7 px apart at −35°.

## Test it in this order
Run `python scripts/ink-check.py out.jpg <pictures>`: it lays out steps 1 and 2 and measures them. Measured inside the picture's own panel (no page margin), page 1 reads dark 22 %, light 8 %, brown mid-tone 16 %. InferScale's room, which looks muddy, reads 20 / 25 / **33 %**. Aim for brown mid-tone under 18 %, and the light in one place.
1. Shrink to 160 px wide. What is it? Where does the eye go?
2. Squint, or turn it grey: is there one dark mass and one light?
3. Count inks. Find anything not in the table.
4. Look for the line that never changes width.
5. Look at hands, feet, wheels, and anything with a horizon.

## 1950s Bombay, at ground level
Leather chappals with a toe loop, two-tone Oxford shoes, white canvas shoes, dhoti hems, turned-up trousers with a crease, sari borders · black roadster bicycles with rod brakes, a chain case and a rear stand · basalt kerbs, cast-iron gratings, tram rails in stone setts, hand-cart wheels · brass weights, a steel-nibbed pen, red cloth ledgers, tin cash boxes, a wooden till · hand-pasted cinema bills in layers, torn edges · Art Deco and Gothic stone, cast-iron stair rails, teak doors, chequered floor tiles · green enamel lamp shades, ceiling fans, telegraph insulators.
Monsoon: black umbrellas (one stick, eight ribs), rolled trousers, wet setts, jute sacks over the head, drips from awnings. Signs: English first, Devanagari second, painted by hand.
Vehicles: only shapes checked against a dated source (list in STORY.md). No auto-rickshaws in south Mumbai.
Money: "Rs.", never ₹. A coin's design is invented: no lion capital, no king's head, no real denomination.

## Never
The Defaults to avoid in CLAUDE.md, and: jointed cut-out people (Neel chose whole poses) · a hand sign with one middle finger raised (it happened once, in the "sell" sign: count the fingers) · painterly brown texture instead of shape · glow, bloom, soft gradients, glossy highlights · sepia, grain, scratches · a brown or grey mid-tone over everything.

## Lessons (add the exact value each time)
- 23 Dec 2026, InferScale: people outlined at 1.5 px beside furniture with no outline reads as two artists. One line rule for everything in the frame.
- 23 Dec 2026, page 1: forty roofs of one size and three colours read as a pattern. Join about a third of any repeated thing into one dark shape.
- A 3D *tube* never becomes a hand, a shoe or a trouser leg. Either draw it flat in vectors on a card (`gloveArt`, `shoeArt` in public/film/), when the camera hardly turns round it, or sculpt it as one skin (`scripts/sculpt.mjs`: soft-joined solids, then one mesh) when we walk past it. Separate solids that only touch look like a wooden doll.
- Beams of light in the air above alpha 0.1 turn the blacks olive: 0.085.
- 23 Dec 2026, from Neel: nobody may look cut in half or headless. A dark head against a black umbrella vanishes: rim at 174 cm (not 158), a SKIN neck and ears, and a PAPER cap. Sleeves need cuffs and hands. Only the edge of the frame may crop a body.
- Faces: the crowd has them (brow, nose, moustache, a clear expression in the *pose* first). Only the Investigator's stays in shadow.
- 23 Dec 2026: a hat or an umbrella the same dark as what is behind it needs a rim, or the head is lost. In rain, a large black umbrella near the lens is a hole in the picture: use another figure.

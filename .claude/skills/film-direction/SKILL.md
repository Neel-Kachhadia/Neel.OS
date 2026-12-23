---
name: film-direction
description: Plan or build any film shot, camera move, scene change, title moment or storyboard for this site (the opening film "The Runaway Rupee", the comic film, room transitions, title cards). Use it BEFORE writing camera, layout or timing code, when a shot feels flat, confusing or like a slideshow, and whenever Neel says shot, scene, camera, cut, framing, key frame or storyboard.
---

# Film direction

CLAUDE.md wins on any conflict (Film language, Defaults to avoid, Experience rules). The current plan is at the top of PROGRESS.md. Pair this with `film-motion` (how things move) and `ink-style` (how they are drawn).

## Before any code: the shot card
Write these eight lines. A shot that can't fill one of them isn't ready.
1. **Story:** what the viewer knows at the end that they didn't at the start, in one sentence. The project's idea must be *seen*: ARTC = the light jumps to another wire; KavachPay = the limit holds. If you have to explain it, stage it again.
2. **Subject:** the one thing the eye follows, and where it is in frame at the start, middle and end.
3. **Camera:** height, distance, lens (vertical field of view), what it does, why.
4. **Light:** one source, its direction and colour, what it leaves dark.
5. **Colour:** one dominant ink, one shadow ink, one accent.
6. **Near / middle / far:** something real at each depth. The near one is dark and cut by the frame edge.
7. **In and out:** the real object that hides the change of place, both sides.
8. **Phone:** the tall framing, planned on its own.

## Camera
- Units are centimetres. The coin's radius is 2.4 (a little big, so it reads at 390 px). Chase height 4 to 7, distance 16 to 26 behind, lens 46° vertical at 1440, 62° on a phone. At this height a shoe is a wall and a doorway is a cathedral. **Above 12 the city stops being enormous.**
- Rise only for a reason: the staircase, the final flip.
- Keep the horizon low (38 to 46 % from the bottom) so things tower. Look slightly up at buildings, slightly down only when the coin is alone.
- Offset the coin from the centre by a tenth of the frame, towards where it came from, so there is room ahead. Centre it only when it is stopped or facing us.
- Roll the camera a little into turns (up to 5°), never as decoration.
- The camera reacts to the coin, never the other way round. It is late, passes it, comes back (values in `film-motion`).

## Light
| Shot | Light | Dominant / shadow / accent |
|---|---|---|
| 1 counter | one hard beam from above, everything else black | ink / ink / coin |
| 2 street | noon, almost overhead, short black shadows, ground nearly white | paper / teal / oxblood |
| 3 press | rows of green-shaded lamps, pools on the floor | ticker green / ink / paper |
| 4 lodge | low golden sun through the stairwell; each floor lights when hit | brass / deep teal / oxblood |
| 5 bank | tall windows, long columns across cold marble | celadon / dusk teal / brass |
| 6 ring | dusty dusk from high behind, legs in silhouette | dusk orange / ink / paper slips |
| 7 man | one warm lamp in black | ink / ink / lamp yellow |

The coin is the brightest thing in every frame. Check it: blur the frame until you can't read anything; the coin must still be where the eye lands. On the white street it holds by being *framed in shadow*, not by being brighter than noon.

## Hiding a change of place
- Hide it in something that is already in the scene and has its own reason to pass: a wheel, a falling sheet, the dark under a grating, the vault's shadow. A black frame with no cause reads as a cut.
- The object must cover the whole frame for at least 0.10 s and at most 0.25 s at phone width *and* at 21:9. Test both.
- Both sides share the direction and speed of the camera, or the join is felt even when it can't be seen.
- The coin's sound-less "voice" carries across: its spin rate never jumps at a join.
- These dark moments are also the only places the film may wait for the network. Never wait on an open frame.

## Rhythm
Still, fast, faster, **sudden stop**, silence, flip. After the fastest second comes the longest hold. If two neighbouring shots have the same average speed, one of them is wrong. CLAUDE.md: never two peaks back to back.
- The shoe stop is the film's most important moment: everything else has already slowed before it, nothing competes for 0.7 s after it.
- The comic film first ran 22 s against a planned 14.5: time each shot against the plan before drawing it.

## Words
- Painted on a real surface with that surface's perspective, dirt and light. Never in a box, never floating.
- Reading time: 0.35 s to find it, plus 0.28 s a word, at rest or nearly so. "One rupee went missing." needs 1.5 s. Words that rush by must repeat (posters: at least three of the same, each legible 0.25 s).
- At 390 px no letter shorter than 14 px of x-height.
- Type: Rozha One for painted lettering, Kalam (public/fonts/kalam-ledger.woff2) for ink and chalk by hand. Every line is [DRAFT] and goes in COPY_REVIEW.md.

## The phone
Not a crop. Tall frames show height: wires, columns, the board and the legs are better there than at 1440. Widen the lens, come closer to the coin, raise the look by a few degrees. In the comic film the phone framing lost both the bay and the clock tower on page 1, and one figure's back hid the whole street on page 6: list what each frame must show and check it at 390x844.

## Mistakes already made here
- A figure's shadow left its panel once its move ended (page 2): hold every end pose.
- A dark shape crept in behind a caption and read as a black lump (page 3): every near shape must be recognisable in silhouette or be cut by the frame edge.
- A pen came to rest over a case's name (page 5): check where moving things *stop*.
- Flat layers sliding sideways look like a website. Use one real camera and real depth.

## Lessons (add the exact value each time)
- Pin the coin's *screen position*, not only its world path: solve the camera so the coin stays inside the middle 60 % of the frame at both shapes.
- A word in the world needs 0.7 s *whole* in frame. A poster at the side of a 33 degree phone lens never is: put it ahead of the lens and move it aside as you arrive, or hang it across the street.
- The coin went missing three times without anyone noticing in the code: under the sheet it rode on (10.5 to 11.7 s), behind the camera after the vault (18.8 s), above the frame in the flip (29.8 s). Step through every 0.2 s and point at it.
- Open on the coin alone in a 5 cm pool of light, then widen the beam: it explains itself and it is the loader.

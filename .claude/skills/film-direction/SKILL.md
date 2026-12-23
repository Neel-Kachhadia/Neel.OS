---
name: film-direction
description: Plan or build any film shot, camera move, scene change, title moment or storyboard for this site (the opening film "10:31", room transitions, title cards). Use it BEFORE writing camera, layout or timing code, when a shot feels flat, confusing or like a slideshow, and whenever Neel says shot, scene, camera, cut, framing, key frame or storyboard.
---

# Film direction

CLAUDE.md wins on any conflict. The story is STORY.md; what is being built now is at the top of PROGRESS.md. Pair this with `film-motion` (how things move), `ink-style` (how they are drawn), `set-piece` (who is where) and `investigator` (him).

## Before any code: the shot card
Eight lines. A shot that can't fill one of them isn't ready.
1. **Story:** what the viewer knows at the end that they didn't at the start, in one sentence. A project's idea must be *seen*. If you have to explain it, stage it again.
2. **Subject:** the one thing the eye follows, and where it is in frame at the start, middle and end.
3. **Camera:** height, distance, lens (vertical field of view), what it does, why.
4. **Light:** one source, its direction and colour, what it leaves dark.
5. **Colour:** one dominant ink, one shadow ink, one accent.
6. **Near / middle / far:** something real at each depth. Near is dark and cut by the frame edge, the subject is lit, the far is simple.
7. **In and out:** what the camera was doing before and does after. In one continuous shot there is no cut to save you.
8. **Phone:** the tall framing, planned on its own.

## Camera
- One screen direction for the whole film. In "10:31" we look **north** (within 60 degrees), so the bus is always right, the taxi always left, the bridge always ahead. A turn away from north is a story event, shown as a pan, and comes back.
- Low is big: 0.4 to 1.1 m high for speed and danger, 1.5 m beside a person, above 6 m only for the map view and the end.
- Lens (vertical): 34 to 40 degrees with people, 50 to 58 when rushing. On a phone add 14 to 18.
- The camera reacts to the subject: a little late, passes it, comes back. Roll into turns, at most 5 degrees.
- It must be able to *stop*. After a fast move, hold still for at least as long as the move's last third.
- Never through a solid thing. Check the path against the map (`set-piece`).

## Depth: a place we are inside
Neel, 23 Dec 2026: as important as the drawing. The full list is in `frozen-world`; in every shot:
- The camera moves *through* the space, not across it: under, between, past, up. Four depths, always overlapping.
- Near things move faster and hide and reveal what is behind. If nothing crosses in front of the subject during a move, add something that does.
- Rain (dust, paper, smoke) at every distance, in front of him and behind him.
- Lens as feeling: low and wide for scale, close and longer (28 to 34 degrees) for a face or hands. Shift focus by drawing far things more simply.
- He turns and overlaps himself. Never one flat drawing moving along.

## Changing place or time
In one continuous shot, change by passing close behind something real, or by the light. The cover fills the frame 0.10 to 0.25 s at phone width *and* 21:9, and both sides share direction and speed. A black frame with no cause reads as a cut. Wait for the network only where the picture is allowed to hold (the hanging drop).

## Rhythm
Chaos, silence, precision, panic, release. After the fastest second comes the longest hold. If two neighbouring parts have the same average speed, one is wrong. Never two peaks back to back. Time every part in grey before drawing: the comic film ran 22 s against a planned 14.5.

## Words
- They belong to the world: hanging raindrops, a painted board, a page. Never in a box.
- 0.35 s to find, plus 0.28 s a word, nearly at rest. On a phone no letter under 14 px of x-height.
- Keep the area behind them calm: one flat ink, nothing crossing.
- Rozha One for painted lettering, Kalam for ink by hand. English first, Devanagari second. Every line is [DRAFT] and goes in COPY_REVIEW.md.

## The phone
Not a crop. Tall frames show height: towers, wires, the bridge above, a whole man from hat to shoe. List what each frame must show and check it at 390x844.

## Mistakes already made here
- Flat layers sliding sideways look like a website. One real camera, real depth.
- A dark shape crept in behind a caption and read as a lump: a near shape must be recognisable or cut by the frame edge.
- A shadow left its frame when its move ended; a pen came to rest over a name. Check where moving things *stop*.
- The subject went missing three times without anyone noticing in the code. Step through every 0.2 s and point at it.

## Lessons (add the exact value each time)
- Solve the camera from the subject's *screen position*: the subject stays inside the middle 60 % at both shapes.
- A camera spring at 8 rad/s starts too late for something thrown at 2 m/s across the lens: use 13 and a head start.
- 23 Dec 2026: over 200 degrees a second at a 40 degree lens, nobody knows where they are. Measure it for the whole path (degrees a second divided by the lens = frame heights a second); above 6 needs a reason, such as passing through something dark.
- A 2:1 picture on a desktop, 3 % bars on a phone. The one thing allowed over the edge is the hero, close to us.
- Words on a phone: one line of three words above a hat, not a block beside it.
- 23 Dec 2026: check every shot for the thing it is *about* by asking the film where that thing is. "The danger, a second before" had the bus 2 m outside the frame, and nobody would have known from the sheet's label.
- When he goes from one place to the next, he must be in the picture as the camera turns. One second of empty arcade read as a mistake.
- On a phone frame the raised palm, the faces and the words by hand: half of the shots needed their own angle.

---
name: set-piece
description: Choreograph many moving things that nearly collide - the junction in the opening film, a crowd in a room, any chain of cause and effect. Use it before moving a vehicle, person or camera in a shared space, when a payoff feels random or unclear, and always to test in plain grey shapes before anything is drawn.
---

# Set piece

STORY.md holds the junction map and the numbers in use. This is how to make and check them.

## One world, one clock
- Metres, north is −z, east is +x, y is up. Every vehicle is a function of **world time** `w`; the freeze is w = 0. Film time decides w, never the other way round.
- Two functions per vehicle: `before(w)` for w < 0 and `after(w)` for w > 0. At w = 0 they agree in position. Also write `without(w)`: what would have happened. If `without` is not a clear crash on the map, the move has no stake.
- Real speeds: cycle 5, hand cart downhill 6 to 8, tram 6, bus 7, taxi 13, trains 12 to 16 m/s. Braking no harder than 8 m/s², except the joke that is meant to be impossible.

## The map
Drawn from above, to scale, both states: paths before (what they were about to do) and after, each with its time marks every half second. Check on it, by number and not by eye:
1. No two solids overlap at any w (oriented boxes, every 1/60 s): `node scripts/second-map.mjs clash`.
2. The smallest gap of each near miss, and *when*. Write it in the table.
3. The camera's path never enters a solid.

## Setup and payoff table
| Setup (what we see is wrong) | His move | Payoff | Seen again as |
|---|---|---|---|
One row per vehicle. The same object, from the same side, in the same screen half, in all three columns. If the payoff needs a word to explain it, simplify the move. One move changes one thing.

## Reading it
- At any frame a stranger can point at each vehicle: fixed sides of the frame, one colour each, one height each.
- Show the danger before the solution, and the cause within 1.2 s before its effect.
- One event at a time takes the eye. Start the next as the last one *settles*, 0.15 to 0.3 s of overlap. Chain them by touch, sight line or path: the last one's end points at the next.
- Misses get closer and closer. The last is the closest and gets the slowest clock.
- After the last miss, nothing for 0.7 s.

## Grey first
Plain solids, final camera, final timing, no texture, one light. It must already be exciting with no drawing at all. Then the depth test: move the camera 2 m sideways at five moments; everything must turn and hide and reveal like a solid. Fix here; a drawing never saved a staging.

## In the rooms
The same table, smaller: what is wrong, what the visitor does, what changes, the same thing seen again.

## Lessons (add the exact value each time)
- 23 Dec 2026: a payoff seen from behind and far away is no payoff. Fly to each one, fill the frame with it for about a second, and show his move again in the same picture (umbrella, chain, meter, lever, pole).
- Two strangers in turn did not believe a bus that rights itself all at once. Show the cause in steps: each passenger who climbs brings it down one notch (0.075 rad of roll here).
- A train that passes a red signal looks like a mistake: turn the signal before it moves.

---
name: frozen-world
description: Build a stopped moment as a real place we walk through - the frozen junction in the opening film, and any still, deep scene in the rooms. Use it when placing frozen people, rain, spray or birds, when a scene looks like flat cards or feels empty, and when checking depth, detail or frame rate of a big scene.
---

# Frozen world

One huge, detailed picture with real depth, that we are inside. Neel, 23 Dec 2026: as important as the drawing itself.

## Real depth
- Everything has true size, position and volume. Vehicles are solids with ink on their surfaces: sides, undersides, insides.
- Painted images only as surface detail on a form or for the far distance. Never a flat card near the camera, or where the camera turns enough to show it.
- People within 14 m are sculpted. Flat figures only beyond 30 m, in the far crowd, and never where the camera turns more than 10 degrees round them.
- Four depths in every shot: something dark and close to the lens, the subject, the street, the far city.
- Things overlap; near ones pass faster and hide and reveal.
- One strong light. True shadows across ground, vehicles and people. Every object has a dark contact shadow where it touches.
- Wet ground mirrors what is really above it (a second drawing from below the road), broken by rings, never a blur.
- Distance: fewer lines, paler ink, less inside detail. Heavier lines close by. No depth-of-field blur.
- During the freeze the view shifts with the cursor: at most 0.22 m sideways, 0.10 m up, through a slow spring (ω 3). Not on touch, not on reduced motion.
- It must still look like a drawing: two values and a hard edge. No plastic, no smooth grey shading.

**Card test:** at five moments move the camera 2 m sideways. Anything that looks like a card is rebuilt.

## A small story for each person
Give each one: who, what they were doing at 10:31, what has just gone wrong for them, one thing in the air (tea, hat, letter, sandal, umbrella, coin). Write it in one line in the figures table (`scripts/figures.mjs`) *before* the pose. No two share a pose, a silhouette or a combination of clothes. Reactions are funny or tender, never hurt or in terror. No children in danger.
They look at something real: eye lines join people to each other and lead to the next move.

## Things in the air
Rain fills the whole space: a few huge drops within 1.5 m of the lens, medium to 8 m, fine beyond. Drops hang as short leaning streaks, not balls, except the near ones. Spilled tea is one ribbon with three drops leaving it. Splashes are crowns. Pigeons have six different wing poses. Sparks are short strokes from one point.

## Keeping 60 fps
Budget on a phone: 250k triangles, 60 draw calls for each of three passes. When it is too slow simplify in this order: far city, reflections' detail, far crowd, rain count. **Never the space near the camera.** One mesh for all things that never move.

## In the rooms
Same rules: a room is a place, not a painting with layers.

## Lessons (add the exact value each time)
- 23 Dec 2026, from Neel: falling drops with an outline look like boats or knives. Moving rain is thin fast streaks; frozen rain is small round lenses, radius never over 0.0105 of their distance, none within 0.55 m of the lens.
- An empty street gives a film away. At rush hour: about 34 groups in the middle and far distance, walking on their own clocks, plus cycles and hand carts; phones get 60 % of the walkers.
- A lamp near the lens that is not part of him must fade with distance, or a tiny figure hangs below the picture frame (`env.out`: whole under 4.8 m, gone beyond 6.4 m).

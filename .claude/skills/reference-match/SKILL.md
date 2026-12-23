---
name: reference-match
description: Compare our drawing with its reference side by side, list what was lost, and put it back. Use it whenever a picture is redrawn from a reference (Gemini, photo, period design), before calling a drawing finished, and when something looks poorer than the picture it came from.
---

# Reference match

Our drawings lose detail on the way from the reference. This finds it and puts it back. References are looked at, never machine-traced, and never shipped if they carry a visible mark.

## Do it
1. Same size, same crop, side by side: `python scripts/side.py reference ours out.jpg`. It adds a second row in two values (dark and light only) and prints dark, light and line density for each.
2. Look at the two-value row first. Are the big shadow shapes as few, as joined and as bold as the reference's? Fix this before any detail.
3. Go over it in a 3 x 3 grid. In each cell write what the reference has that ours lacks. Name things ("the second row of rivets", "the fold behind the knee"), not qualities ("more detail").
4. Sort: **shape** (silhouette, pose, proportion), **shadow**, **line** (weight, where it breaks), **things** (missing objects), **surface** (seams, folds, wear, lettering).
5. Put back at least the first ten, in that order. New side-by-side. Stop when a cell-by-cell look finds nothing you would miss at normal size.

## Numbers to come near
Dark share within 5 points of the reference; light share within 5; line density at least 0.8 of it in the subject, and *less* than it in the far background. More line everywhere is not more detail.

## What we usually lose
- Joined shadows: ours come out as separate patches.
- Overlap: things standing in a row instead of in front of each other.
- The small third thing: rivets, stitches, a folded newspaper, a hem with weight.
- Hands. Always look at them alone.
- Line that swells. Ours is even.
- Wear: chips at corners, mud at the hem, a patched sleeve.

## Period things
For a vehicle, sign or uniform the reference is a dated photograph or drawing. Note maker, model and year, and the source, in STORY.md. Match proportions by number (wheelbase to height, window count) before surface.

## Lessons (add the exact value each time)

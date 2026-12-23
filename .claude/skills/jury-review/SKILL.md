---
name: jury-review
description: Judge visual work strictly before Neel sees it - a film, shot, room, page, transition, key frame or recording. Use it at the end of every visual round, before sending any picture, video or preview link, and whenever someone asks "is this good enough". Gives seven scores out of 10, the five weakest things, fixes, and scores again.
---

# Jury review

The aim is in CLAUDE.md (Goal: Awwwards targets, weights, the benchmark). This is how to see your own work honestly. You made it, so you will want to like it. Assume the first version is a 5 and make it prove otherwise.

## 1. Look at the real thing
- Film: record it at 1440x900 and 390x844 at normal speed, then make a contact sheet with a frame every 0.5 s, *and* look at single full-size frames from every shot. A contact sheet hides bad drawing; single frames hide bad rhythm. Do both.
- Motion you can't watch must be read from numbers and strips: 8 frames 40 ms apart around each hit, and the subject's screen position over time. Say in the report that this is how it was judged.
- Page or room: first screen at both widths, then after its main interaction.
- Never judge from the code, from memory, or from the frame you tuned.

## 2. First-time viewer
You know nothing about the project, you are on a train, you have given it four seconds. Write one line for each:
- What did I just see? What is it about?
- Where did my eye go first, and was that the subject?
- When did I want to skip?
- What do I remember a minute later?
If the answers don't match the shot cards, the story score can't be above 6.

## 3. The jurors
**The animation-festival juror** has seen a thousand student films: is there weight, is there a point of view, does any frame look like a poster? **The Awwwards juror** opens it next to the Shopify Renaissance Edition: is it as finished, does it load, is it in the way?
They don't give credit for difficulty, technology, intention or "for a website".

## 4. Scores
| | 4 | 6 | 8 | 10 |
|---|---|---|---|---|
| Story | needs explaining | clear if you try | a stranger can retell it | they would retell it |
| Picture | placeholder shapes | consistent, forgettable | any frame could be a poster | a new look people copy |
| Depth | cards sliding | layers with gaps | solids, true shadows, things hide and reveal | you feel you could walk in |
| Motion | things slide | eases, no weight | weight, reaction, silence | you feel the hit |
| Rhythm | one speed | faster and slower | tension, stop, release | you hold your breath |
| Phone | cropped | fits | framed for tall | better than desktop |
| Speed | late or jerky | starts under 2 s, drops frames | starts in about 1 s, steady at its level | instant, unnoticed |

Speed is measured (`ship-check`), never guessed. Half points are allowed. Never average the scores into one. Rough versions are scored as rough and said to be rough, with only story, depth, motion and rhythm counting.

## 5. The five weakest things
Each needs: **where** (second, or position in the frame), **what is wrong** in terms of what the viewer sees, **why** it is wrong, the **fix** with a value. Rank by how much the fix would move a score.
- Bad: "The scene lacks depth." Good: "Room, 1440: the counter, the machine and all three people stand on one line at 565 px, so nothing overlaps and it reads as a shelf. Bring the typewriter to twice its size, cut by the bottom edge, in INK."
- At least one must be something you are proud of. At least one must be about the phone.
- If the five would fit any other picture, you haven't looked. Start again.

## 6. Fix, then score again
Fix the five, make *new* recordings, repeat from step 1. The target is **9.5, and only Neel gives it**: your scores are for finding the next thing to fix. Go on while a round still moves something. When it doesn't, report the scores as they are and what stands in the way. Then `fresh-eyes`: where it disagrees with you, it is right. A score only moves if you can name the change that moved it.

## What pulls scores down here (from past rounds)
- A shadow left its frame; no landmark on phones; a black lump behind a caption; a back hiding the street; a pen resting on a name. All were visible in one careful look at the *end* of each move.
- InferScale, ARTC: small people on a wide floor in brown mid-tones. No dark mass, no near shape, nothing cut by the frame.
- Sizes and frame rates called fine without being measured.

## Lessons (add the exact value each time)
- Two worked reviews with the expected sharpness: `art/film-rupee/SKILL_TESTS.md`.
- Pause test: pick five frames at random (not the ones you tuned). Each must be printable as a poster.
- `python scripts/ink-check.py` first: it shows at once whether a picture has a dark mass and one light.

---
name: investigator
description: The Investigator, hero of the site - his model sheet, silhouette, poses, walk, hands and behaviour. Use it before drawing, sculpting, posing, animating or writing a line for him anywhere (the film, the six rooms, the end card), when choosing his gesture for a moment, and when checking that he is still the same man.
---

# The Investigator

He is the hero of the whole site and the visitor is his partner. STORY.md has his rules. `ink-style` says how he is inked.

## Who he is
Never named, never explained. Calm when everything else is not. Dry: the joke is in what he does, never in a face he pulls. Kind to people who will never know. He is not Neel's likeness. No weapon, no cigarette, no badge.

## Model sheet (metres; he is 1.80 without the hat)
| Part | Value |
|---|---|
| Heads tall | 7.6; shoulders 0.50 wide, a little sloped |
| Hat | fedora, crown 0.13 high pinched at the front, brim 0.062, dipped 8 degrees over the left eye; oxblood band |
| Coat | to 0.38 above the ground, belt tied not buckled, collar up at the back, one deep fold from belt to hem each side, flares when he turns |
| Colours | coat TEAL in light and DEEP in shadow; hat UMBER / INK; band OX; gloves UMBER; shoes BLACK with an OX welt; shirt a sliver of PAPER; no other light colour on him |
| Face | in shadow always. Two small points of LAMP for eyes, 9 mm, 64 mm apart. They narrow, widen, look; nothing else of the face shows. Jaw and nose only as an edge against light |
| Left hand | the watch: brass, 5 cm, on a chain from the second button |
| Right hand | the lamp: brass hand lamp, round lens 7 cm, ring handle on top |
| Inside left pocket | the ledger: red cloth, 11 x 17 cm, a pencil in its spine |

**Silhouette test:** fill him flat black at 60 px high. Hat brim, collar and coat hem must all show, and the action must be readable. If an arm is lost against the body, move the arm or turn him.

## Pose rules
- Start from the line of action: one curve from the hat to the standing foot. Straight only when he is waiting.
- Three quarters or side on for doing, from behind for looking with us, straight to the lens **only** when he speaks to the visitor. That look is the film's most valuable shot: once per film, once per room at most.
- He is economical: one hand works, the other holds the watch or the hat. Never both arms out.
- He touches things with two or three fingers, as if they might wake.

## Walk (all by world distance, so feet never slide)
Calm: step 0.72 m, 1.65 steps a second, hips drop 2 cm at contact, shoulders turn against hips by 6 degrees, the coat hem follows 0.12 s late, hat level. Hurried: step 0.95, 2.4 a second, leans 9 degrees, one hand on the hat. Run: step 1.45, both feet off the ground for a quarter of it, coat flat out behind, hat held. Slide: rear knee almost down, front heel leading, a wall of water from the shoe.
The heel lands, the toe follows 0.08 s later, a ring of water leaves the sole.

## Hands
Four fingers of different lengths (middle 1, ring 0.94, first 0.92, little 0.76 of 8 cm) and a thumb that opposes. They wrap what they hold: finger pads touch, the thing is *in* the hand. A dark contact line where they meet. Look at the hand alone, full screen, before accepting a pose.

## With the visitor
He notices the visitor by what they do (the drops moving near the cursor), not by magic. He asks once, in few words. He thanks with the hat. He never scolds, never explains the site, never blocks the way out.

## In the rooms
Same man, same measurements, same lamp. Pressed, he raises the lamp onto the key evidence and opens the ledger. He gets the same silhouette test in both centuries.

## Lessons (add the exact value each time)
- 23 Dec 2026: he is sculpted as one skin (`scripts/sculpt.mjs` and `scripts/hero.mjs`, packed by `scripts/cast.mjs`) in whole poses, never a flat drawing moving along and never a jointed doll.
- 23 Dec 2026: seen from outside he has no reason to be anywhere. Every move is framed from the side or front, with the hand, the object and the result in one picture; a back view only while he walks.
- His face for the look at us: lamp below him, two clear eyes under the brim, a cut shadow on the cheek. A hollow cheek drawn too deep reads as a beard in profile.
- Hands holding a small thing near the lens need their own sculpt (`heroes.watchL`): thumb and finger pads on the rim, the glove between them. A general "gripping" hand reads as a lump.

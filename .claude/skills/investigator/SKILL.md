---
name: investigator
description: The Investigator, hero of the site - his model sheet, silhouette, poses, walk, hands and behaviour. Use it before drawing, sculpting, posing, animating or writing a line for him anywhere (the film, the six rooms, the end card), when choosing his gesture for a moment, and when checking that he is still the same man.
---

# The Investigator

He is the hero of the whole site and the visitor is his partner. STORY.md has his rules. `ink-style` says how he is inked.

## Who he is
**He is 20, and he is drawn from Neel** (Neel, 23 Dec 2026; replaces the older man in shadow). Someone who knows Neel should smile and recognise him; a stranger just sees a great character. A confident ink drawing: not a traced photo, not a caricature. Never thinner, sharper, older or lighter-skinned "to look heroic".
Never named, never explained. Bright, curious, a little tired, like someone who stays up solving things. Confident with problems, shy with people. Quick and precise, a bit clumsy when he runs. Kind to people who will never know. Never a hardened detective, a superhero or a comic sidekick. No weapon, no cigarette, no badge.
The photos are in `art/film-second/ref/him/`: **out of git, off the site**, used only to make his model sheet (done: `raw/painted/him-turn-a.png`, 24 Dec 2026). Every later picture uses the painted sheet, never a photo.

## Model sheet (metres; he is 1.80 without the hat)
| Part | Value |
|---|---|
| Heads tall | 7.6; shoulders 0.50 wide, a little sloped |
| Hat | fedora, a size too big, sitting low; crown 0.13 high pinched at the front, brim 0.062; **oxblood band, his signature colour**. He pushes it back to see |
| Hair | thick, untidy, black, the fringe falling to one side out from under the hat |
| Glasses | a real 1950s browline shape: dark top edge, thin lower rims |
| Coat | to 0.38 above the ground, belt tied not buckled, collar up at the back, **a little too big: sleeves past the wrist, shoulders not quite filled**. It was clearly someone else's once; never explain it. One deep fold from belt to hem each side, flares when he turns |
| Colours | coat TEAL in light and DEEP in shadow; hat UMBER / INK; band OX; gloves UMBER; shoes BLACK with an OX welt; white shirt (PAPER), sleeves rolled under the coat, a pen in the pocket; **dark tie, loose** (not red); red ledger |
| Face | soft, rounded, smooth, clean-shaven; full brows, calm eyes, a slight closed smile; Neel's natural build and skin tone. Shadow hides it at first. We see it properly for the first time when he looks up at the cyclist (THE WALK): that is a story moment, give it time |
| Left hand | the watch: brass, 5 cm, on a chain from the second button |
| Right hand | the lamp: brass hand lamp, round lens 7 cm, ring handle on top |
| Inside left pocket | the ledger: red cloth, 11 x 17 cm, a pencil in its spine |

**Silhouette test:** fill him flat black at 60 px high. Hat brim, collar and coat hem must all show, and the action must be readable. If an arm is lost against the body, move the arm or turn him.

## The glasses act
- Far away or in shadow: **two small lens glints under the brim**, everywhere. They replace the old "eye lights".
- Close: his eyes, clearly, through the lenses. A reflection never hides an important expression.
- At the click the ring and the freezing city are reflected in them. Rain gathers on them; he wipes them with his tie once, in THE WALK, before he sees the cyclist's face clearly.
- When he runs they slip, and he pushes them up with one finger: his habit, once in the film, later once in each room.
- When the watch cracks, one lens gets a small crack. On the hoarding it is mended with a tiny piece of tape.
- He sets the other man's lost spectacles straight gently, like someone who knows.

## What the minute costs
Each move ages him a little and we must see it: tired, then hollow under the eyes, then one streak of grey in the dark hair. By the failure he could pass for 35. When the visitor holds, the years go back and he is 20 again, except **the one grey streak, which stays for good** (on the hoarding too). In MORNING, from behind, a few grey hairs already show under the hat: he has done this before.

## Small human touches
Blows rain off the watch · half smiles when a fix works · out of breath after the run · the coat drags behind him.

## Pose rules
- Start from the line of action: one curve from the hat to the standing foot. Straight only when he is waiting.
- Three quarters or side on for doing, from behind for looking with us, straight to the lens **only** when he speaks to the visitor. That look is the film's most valuable shot: once per film, once per room at most.
- Quick and light, never heavy or heroic. He is economical: one hand works, the other holds the watch or the hat. Never both arms out.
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
- 23 Dec 2026, cloth on a sculpted person: sculpt anyone the film will pose with the arms held 40 cm out from the body. With arms hanging, a long kurta stuck to the forearms and was pulled up with them.
- Faces we see close: a head mesh for each mood (calm, fear, joy) on the head bone alone, the neck as its own piece. Lines laid on a face that partly follows the neck float off it.
- 24 Dec 2026: his face is B on the model sheet (A to check he is still Neel, C on the hoarding), dark tie, bare hands with nails. A face is drawn with `line: -1` (no outline between inks inside it), or the eyes turn black two metres away.
- What the minute costs him shows only within about 1.5 m of the lens (he fills half the height). At 2 m, hollow eyes and a grey lock were there and nobody could have seen them. The brim hides the forehead: grey must fall out below it, past the brow, and sit at the temples.
- His watch must be filmed from over his own shoulder; from in front it is upside down and 10:31 reads about four.
- Face, hand and something high above in one picture: camera low beside the hand, about 1 m from his face, lens 80 to 86 degrees (48.2 s, the signal arms).
- Nobody near the lens in an ink close to skin (BAND, TILE, OX in low light): it reads as no clothes.

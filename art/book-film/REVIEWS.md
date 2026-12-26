# The Book That Wouldn't Shut: what the critics said, and what was done

Two critics on the web: ChatGPT (model 6.3 Astra, Medium, shown in its picker each time) and Gemini (Neon). A new chat each time. Their words are copied as they stand. ChatGPT's chats were ordinary new chats, so its memory of earlier chats may have helped it: its temporary chats do not offer 6.3 Astra, and the model was not to be changed.

## 1. Before building: the plan and the timing

**ChatGPT, art director**

> Three likely misreads, worst first
> 1. The pole falls because the director wants it to. Nothing connects the successful delivery to the collapse. Make the pole's foot sit in a brass catch mechanically linked to the stamp. The stamp strikes, the catch slides visibly sideways, the pole buckles, the page loses support. Keep all four events in one uninterrupted shot.
> 2. The original telegram escaped. Half a second is dangerously short to establish duplication. Hold both identical red seals vertically aligned for six frames before the ruler strikes. Keep the original visibly straining while the copy travels. The eye shifts downward to follow the copy.
> 3. Both telegrams were accepted. The original folding could read as another successful delivery. Give the winning telegram a large black circular stamp across its red seal. The original crumples inward into a tiny, unmistakably rejected paper wad. Hold both outcomes together for eight frames before releasing the pole. Borrow time from the second strain.
>
> Strongest composition
> Desktop — 1440 × 900: Low, three-quarter view from inside the spine. The descending page occupies the upper third. Knot at 35% width, stamp at 75%, pole immediately behind the stamp. The enormous eye fills the distant opening between them. Flora and tram remain subdued silhouettes. Both wires cross uninterrupted cream negative space.
> Phone — 390 × 844: Compose vertically from scratch. Eye in the upper quarter, knot directly beneath it, parallel wires descending diagonally towards the lower-right stamp. Pole runs up the right edge. Keep both telegrams at least 48 px wide. The falling page progressively erases the composition from above.

**Gemini, motion critic**

> Too fast to read (at 24 fps): 3.0–3.5s (12f) crams token drop and telegram peel-out together; the eye misses the swap. 4.2–4.5s (7f) turns the hinged stamp into a blink, and 4.5–4.9s (10f) crushes the twitch-and-fold into a glitch.
> Wait or overlap:
> Wait: Hold 4 frames after the token drops before peeling out the new telegram (steal 8 frames from the 0.9–2.5s straining).
> Overlap: Start the stuck telegram's twitch on the stamp's impact so it reads as a verdict. Don't sequence the pole and sky—overlap them, letting the paper sky lag 3 frames behind the pole so it drags like heavy cardstock catching air.
> Weight (easing & frames):
> Pole: 6 frames snaps like a mousetrap. Use 10 frames with a steep cubic ease-in (5f tipping past balance, 3f accelerating, 2f slamming) and a 1-frame deadened bounce.
> Paper sky: 12 frames, ease-in-out—slow peel, fast sweep, then a 3-frame cushioned settle as the cardstock flexes flat into the hold.

**Decided.** Taken: a brass wedge at the pole's foot that the stamp pulls out; both seals held in line for 6 frames; a black ring and tick on the winner; a paper wad for the loser; a hold before the pole goes; the twitch on the stamp's blow. Not taken: a longer pole or page, and any overlap of the two. The 18 frames (6, 8, 4) are fixed, and the page may not move before the pole is down: that is the story's rule.

## 2. The page fall, two versions, shown blind as A and B

**A was made by GPT-6.3 Astra (Codex CLI). B was made by Claude.** The letters were given at random, neither maker saw the other's, and the critics were not told who made them. Same book, camera, size and 18 frames.

**ChatGPT**

> A feels heavier.
> A: The edge barely moves at first, then covers progressively larger distances. The red lines spread apart as the page accelerates, and continue shifting slightly after contact. That gives it inertia, impact and a sense of the paper settling under its own weight.
> B: The edge moves farther initially, then slows before the final drop. The red lines open up earlier and are almost perfectly stationary after impact. It feels more mechanically controlled.
> What I'd steal from B: Its decisive stop. Keep A's acceleration and delayed movement of the red lines, but tighten the settling to make the landing more brutal.

**Gemini**

> Version A feels heavier. Its edge clusters tightly across frames 5 to 7 before accelerating sharply into frame 8 and slamming down by frame 9, conveying real inertia and gravitational pull. Version B's edge drops more evenly across frames 5 to 8, which reads as lighter and more linear. From B, I would take its snappier initial drop on frame 6 so the page reacts immediately once the pole clears, while keeping A's accelerating finish.

**Kept: A, with B's stop.** A hangs for a moment and then drops harder and harder, as a heavy thing does; B went down too evenly. From B: the last bend runs out in under 3 frames instead of 4, and the ground takes a deeper blow. Gemini's quicker start was not taken: the hanging is what makes it heavy.

## 3. What Astra made, and what was changed

2 Codex messages of the 15 allowed. Model checked in its session logs: gpt-6.3-astra. It worked in its own worktree and committed nothing.

| Piece | File | Changed afterwards |
| --- | --- | --- |
| Page fall A | `blender/ab/fall_a.py` | in the film as `blender/fall.py`: tighter stop, deeper blow to the ground |
| Cover jolt, 8 frames | `blender/jolt.py` | nothing |
| The press that pushes back | `lib/book/press.ts` | nothing in the spring; the film turns the page's bend upwards (we are under it, and it may not go down through its pole) and lets the shut cover give less |

Everything else is Claude's: the book's model, clock, times, story rules, wires, telegrams, stamp, eye, city, cameras, phone picture, page and tests.

## 4. The clear-story check: ChatGPT passed, Gemini did not

Eight frames in order and one question: "What happens here?" Wanted: (a) one telegram is stuck, (b) a copy was sent, (c) only one counted, (d) the pole fell and the page came down.

| Round | ChatGPT | Gemini |
| --- | --- | --- |
| 1 | a b c d | b c; **a missed**, d half (pole yes, page a "shutter") |
| 2 | not asked, the picture was changing again | b c d ("page/shutter"); **a missed** |
| 3 | a b c d | b c; **a missed**, d half (pole yes, page "blinds") |

**Round 1, ChatGPT**

> Reading left to right, top to bottom:
> 1. A sealed telegram travels along a red wire, watched by a giant eye.
> 2. The telegram gets stuck. A ruler enters from the left.
> 3. A duplicate telegram appears and takes the lower route.
> 4. The duplicate reaches the destination first. The eye follows it.
> 5. A brass stamp swings down and approves it.
> 6. The original telegram crumples into a ball.
> 7. The supporting pole buckles and falls.
> 8. The enormous ruled ledger page crashes down, crushing the miniature city and leaving the stamped telegram visible.
>
> My interpretation: One message, two attempts, one accepted result. The losing attempt is cancelled. The problem is resolved, allowing the ledger to close further.
> The duplication, winner and cancellation read clearly. The ruler's purpose and why the pole collapses are less immediately obvious.

**Round 1, Gemini**

> This 8-frame sequence shows a document being duplicated, stamped, and closed away on a pop-up ledger desk while a large eye watches from behind:
> Frame 1 (top-left): A sealed document slides in from the left along a red wire as the eye looks on.
> Frame 2: The document stops at the small stand on the left-center; the eye tracks it.
> Frame 3: A wooden ruler slides in from the left, and a second copy of the sealed document splits off below the first.
> Frame 4: The ruler pushes the second document across to the right tray, positioning it under the raised stamp while the first document stays on the stand.
> Frame 5 (bottom-left): The ruler retracts, and the stamp slams down onto the document on the right, marking a dark ring over its seal.
> Frame 6: The stamp lifts back up to reveal the stamped document, while the original document on the left stand crumples into a paper ball.
> Frame 7: The crumpled ball drops onto the desk, and the vertical pole in the center tips over to the left.
> Frame 8: A dark shutter drops down (or the pop-up flattens), blocking out the eye and background and leaving only the crumpled ball, tangled red wire, and stamped document along the bottom strip.

Changed: the fountain (the "stand") moved from under the telegram; the knot became a tangle that has the telegram's clip; it hangs crooked; the fallen page stays paper-coloured in its shadow; one of the eight frames now shows the page halfway down.

**Round 2, Gemini**

> An eight-panel sequence plays out across a desk or ledger under a giant watching eye:
> Entry: A document with a red seal enters from the far left, clipped to a taut red line running across the frame. A vertical post stands to the right of the eye, next to a raised stamp/gavel.
> Advance: The sealed document slides rightward along the red line toward the center.
> Duplication & Ruler: A wooden ruler slides in from the left as a second sealed document appears directly beneath the first.
> Positioning: The ruler pushes further in, moving the lower document past the vertical post and directly under the gavel, while the upper document remains clipped to the line.
> Approval: The ruler retracts and the gavel swings down, stamping a bold checkmark onto the lower document as the eye looks down.
> Collapse: The gavel lifts off the stamped document. The upper document is replaced by a crumpled paper ball on the left, the vertical post tips over to the left, and the red line goes slack.
> Closing: The top lined page/shutter begins sliding down, partially covering the eye. The slack red line, crumpled ball, and stamped document rest along the bottom.
> Shutdown: The lined shutter drops all the way down, hiding the eye completely and dimming the scene to a dark strip holding the slack line, crumpled paper, and stamped document.

Changed: the snagged wire winds round the telegram itself.

**Round 3, ChatGPT**

> A giant eye watches a letter travel along a red telegraph wire. The letter gets tangled and stuck. A second copy appears, takes another route, reaches the destination and gets stamped.
> The original crumples into a paper ball, the supporting pole collapses, and the enormous ruled ledger page comes crashing down, flattening the miniature city and shutting out the eye.
> What reads clearly: One message succeeds, the other is discarded, and the page finally closes.
> What remains ambiguous: Why the second copy appears, what triggers the pole's collapse, and whether closing the page is a victory or a disaster.

**Round 3, Gemini**

> Across the eight frames, a document is inspected, stamped, and approved under a watching eye while a rejected one is discarded, before the blinds close on the desk:
> Entry: A document with a red seal enters from the left as a large eye watches from behind a desk with a vertical post, a taut red thread, and a poised gavel-stamp on the right.
> Rejection: A document with a red "X" across it hangs near the left side of the eye.
> Inspection: A yellow ruler slides in from the left while a second, clean sealed document appears beneath the crossed-out one.
> Transfer: The clean document moves across the desk toward the stamp tray on the right as the eye tracks it.
> Approval: The ruler disappears and the gavel-stamp comes down on the clean document, leaving a dark stamp ring over the seal.
> Collapse & Discard: The stamp lifts off the approved document, the crossed-out paper is replaced by a crumpled paper ball on the desk, and the central vertical post tips sharply to the left.
> Closing: The post is down, the red thread lies slack across the desk, and the blinds roll halfway down over the eye.
> Shutdown: The blinds shut completely and the lighting dims, leaving only the crumpled paper, slack thread, and stamped document on the desk.

**Changed after the last round, and so not tested by anyone:** the wire is wound all one way, like thread on a spool, because crossed it made a red X.

## 5. After building: real frames of the final picture

**ChatGPT, art director** (wide and phone, 8 frames each)

> Phone is weaker. The tighter crop sacrifices the geography that makes the mechanism understandable.
> 1. The copy appears from nowhere. Two telegrams are visible, but their relationship is unclear. Have the duplicate peel directly off the trapped original, briefly matching its exact position before dropping onto the clear wire.
> 2. The eye steals the entire film. Its enormous iris, contrast and movement overpower the telegrams. Darken the face by 35% and let the cream paper carry the brightest values.
> 3. The pole's collapse feels arbitrary. Nothing visibly connects successful delivery to structural failure. Make the stamp strike release a brass locking pin at the pole's foot.
> 4. The phone journey is practically nonexistent. The copy barely travels horizontally before arriving. Recompose the clear wire diagonally from upper left to lower right, exploiting portrait height.
> 5. The page resembles a descending shutter. Its perfectly straight edge and parallel ruling undermine the illusion of enormous, heavy paper. Introduce a shallow bow around the supporting pole that releases progressively as it falls.
>
> Verdict: The visual identity is strong. The causal storytelling needs another pass before investing in finished paintings.

**Gemini, motion critic** (wide, 8 frames)

> First, the six-frame pole fall at 5.13 seconds is far too fast for its height, making it read like a weightless toothpick snapping instead of a heavy post toppling. Stretch it to ten or twelve frames with a strong ease-in so it hesitates at the tilt before accelerating into the desk.
> Second, the eight-frame page drop followed by a four-frame thud fights its own weight. Eight frames is too abrupt for a large sheet to feel massive, while a four-frame thud feels mushy rather than solid. Give the drop twelve frames with a heavy ease-in, then tighten the thud to a crisp two-frame settle.
> Third, the dead gap between the crumple ending at 4.8 seconds and the pole moving at 5.13 seconds breaks physical momentum. Overlap them by starting the pole's lean at 4.7 seconds so the crumple visibly triggers the collapse.

**Decided.** Nothing was changed after these. The peel (1) and the wedge pulled from the pole's foot (3) are in the film already, but both are too small and too quick to be noticed: they need to be made bigger, not added. A bowed page edge (5) is the best next fix, since both critics saw a shutter. The frame counts are Neel's to change.

## Paintings

3 of the 10 allowed, all by ChatGPT (6.3 Astra), one try each: the eye and brow without its iris; one sheet of props (telegram, wad, iris, token, stamp, ruler); the cover cloth. Cut up by `scripts/book-art.py`; the originals stay out of git. The ring and tick, the city, wires, pole, desk and all lettering are drawn in code.

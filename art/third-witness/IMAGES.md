# "The Third Witness": the painted pictures
Made by GPT Images through the official Codex CLI (its built-in image tool, Neel's own ChatGPT Plus plan; no key, no credits bought), by `scripts/second-paint.mjs gen`. **14 pictures, of the 15 allowed; every one the first try.** One open question about a possible mark: see the end. No photo of Neel was used: his face comes from the painted model sheet, and the 2026 face from the 1958 portrait painted from that sheet. The full pictures are in `raw/` (not in git); what the page loads is cut and packed from them by `scripts/witness/kit.py` into `public/lab/witness/`. Credit on the credits page: "Illustrations made with AI tools, art-directed by Neel Kachhadia".

Code does the rest: camera, rain, drops, mist, wiping, his turning head, eyes, blink, lantern light, all lettering. The two still pictures (reduced motion) are drawn by the page itself (`node scripts/witness/lab.mjs stills`).

| # | File | Prompt | References, in order | Where it appears |
|---|---|---|---|---|
| 1 | place-58-a.png | [place-58.txt](prompts/place-58.txt) | 10:31's street-25.6-a and test-29.4-a | the street, 1958 |
| 2 | place-26-a.png | [place-26.txt](prompts/place-26.txt) | place-58-a | the street, 2026, after `scripts/witness/line-up.py` laid it exactly over 1958 |
| 3 | near-58-a.png | [near-58.txt](prompts/near-58.txt) | his model sheet (10:31's him-turn-a); place-58-a | 1958, close, to us |
| 4 | near-58-aside-a.png | [near-58-aside.txt](prompts/near-58-aside.txt) | near-58-a; his model sheet | 1958, lost in thought |
| 5 | near-58-other-a.png | [near-58-other.txt](prompts/near-58-other.txt) | near-58-a; his model sheet | 1958, looking the other way |
| 6 | near-58-speaks-a.png | [near-58-speaks.txt](prompts/near-58-speaks.txt) | near-58-a | only his mouth and brows |
| 7 | hands-58-a.png | [hands-58.txt](prompts/hands-58.txt) | near-58-a | the arm with the lantern; its fist is not used (it read as a protest) |
| 8 | walk-58-a.png | [walk-58.txt](prompts/walk-58.txt) | walk-ref.png (our own figure, moved by recorded movement CMU 91_18, MOTION.md of 10:31); near-58-a | 1958, walking, eight drawings |
| 9 | near-26-a.png | [near-26.txt](prompts/near-26.txt) | near-58-a | 2026, close, to us |
| 10 | near-58-aside-sees-a.png | [near-58-aside-sees.txt](prompts/near-58-aside-sees.txt) | near-58-aside-a; near-58-a | 1958, head still down, eyes on us |
| 11 | near-26-aside-a.png | [near-26-aside.txt](prompts/near-26-aside.txt) | near-26-a; near-58-aside-a | 2026, looking down the street |
| 12 | near-26-other-a.png | [near-26-other.txt](prompts/near-26-other.txt) | near-26-a; near-58-other-a | 2026, looking the other way |
| 13 | walk-26-a.png | [walk-26.txt](prompts/walk-26.txt) | walk-58-a; near-26-a | 2026, walking; the eighth drawing is faulty (denim like a skirt), the seventh is shown twice |
| 14 | knock-58-a.png | [knock-58.txt](prompts/knock-58.txt) | near-58-a; hands-58-a | the knocking hand |

All made 24 Dec 2026.

**The cheek shapes.** Two tiny pale shapes on his cheek in 3, 6 and 9 were raised as a possible mark. Neel's decision, 24 Dec 2026: they are raindrops; leave them. (The heads painted since, 26, have one plain drop there.)

## Second round, 24 Dec 2026: the fixes (12 pictures of the 12 allowed; every one the first try)
Everything the page loads now also goes through one press, `scripts/witness/ink.py`: few inks (PALETTE.md), stepped shadows with dry-brush edges, a loose dark line; faces half as hard. The paper grain is put on by the page.

| # | File | Prompt | References, in order | Where it appears |
|---|---|---|---|---|
| 15 | place-26-shock-a.png | [place-26-shock.txt](prompts/place-26-shock.txt) | place-26-a laid over 1958; place-58-a | the street, 2026 (replaces 2); laid over 1958 by `line-up.py ... gentle`, 95 of 100 places within 1.4 of 1536 pixels |
| 16 | traffic-26-a.png | [traffic-26.txt](prompts/traffic-26.txt) | none, words only | scooters, cars, a taxi, 2026 |
| 17 | people-26-a.png | [people-26.txt](prompts/people-26.txt) | traffic-26-a | people under umbrellas, 2026 |
| 18 | near-26-worried-a.png | [near-26-worried.txt](prompts/near-26-worried.txt) | near-26-a | 2026, close (replaces 9) |
| 19 | near-26-other-worried-a.png | [near-26-other-worried.txt](prompts/near-26-other-worried.txt) | near-26-other-a; near-26-worried-a | 2026, listening the other way (replaces 12) |
| 20 to 23 | walk-58-big-0..3-a.png | [0](prompts/walk-58-big-0.txt) [1](prompts/walk-58-big-1.txt) [2](prompts/walk-58-big-2.txt) [3](prompts/walk-58-big-3.txt) | our own moved figure (`walk-ref.mjs`, BIG=0..3); walk-58-a for the first, the first sheet for the other three | 1958, walking: sixteen drawings (replace 8) |
| 24 | walk-26-half-a.png | [walk-26-half.txt](prompts/walk-26-half.txt) | our own moved figure (HALF=1); walk-26-a | 2026, walking: seven of its eight, and one more bent between each two by code (replaces 13) |
| 25 | near-58-flat-a.png | [near-58-flat.txt](prompts/near-58-flat.txt) | near-58-a; near-26-worried-a | his coat, tie and lantern hand, 1958 |
| 26 | heads-a.png | [heads.txt](prompts/heads.txt) | the six first heads on one sheet; near-26-worried-a | all his heads of 1958 and the 2026 one looking down (replace the heads of 3, 4, 5, 6, 10, 11) |

## Third round, 25 Dec 2026: the cast and the tram (14 pictures of the 14 allowed; 13 the first try, the knocking hand the second)
None of them is on the site or in the film yet: rough cut 2 uses only sketches and the pictures above. `scripts/witness/cast.py` puts them through the same press as the two men and lays them on one sheet, `raw/cast-sheet.jpg` (not in git).

| # | File | Prompt | References, in order | For |
|---|---|---|---|---|
| 27 | girl-sheet-a.png | [girl-sheet.txt](prompts/girl-sheet.txt) | near-58-flat-a | the girl, about seven: front, side, back, three faces. Her own detail: old tram tickets wound round her wrist like bangles |
| 28 | girl-draws-a.png | [girl-draws.txt](prompts/girl-draws.txt) | near-58-flat-a; girl-sheet-a | she draws the flower |
| 29 | girl-sees-a.png | [girl-sees.txt](prompts/girl-sees.txt) | the same two | she notices us |
| 30 | girl-waves-a.png | [girl-waves.txt](prompts/girl-waves.txt) | the same two | she waves |
| 31 | tram-side-a.png | [tram-side.txt](prompts/tram-side.txt) | near-58-flat-a; place-58-a | the tram, side. Its driver came in our hero's hat, glasses and tie; painted over by hand in `scripts/witness/driver.py` (tram-side-b.png) |
| 32 | tram-front-a.png | [tram-front.txt](prompts/tram-front.txt) | near-58-flat-a; tram-side-a | the tram, front |
| 33 | tram-window-a.png | [tram-window.txt](prompts/tram-window.txt) | the same two | a lit window, close |
| 34 | tram-footboard-a.png | [tram-footboard.txt](prompts/tram-footboard.txt) | the same two | footboard, pole and door |
| 35 | signalman-a.png | [signalman.txt](prompts/signalman.txt) | near-58-flat-a; heads-a | the signalman, 1958, three poses |
| 36 | officer-a.png | [officer.txt](prompts/officer.txt) | near-26-worried-a; people-26-a | the traffic officer, 2026, three poses |
| 37 | knock-first.png | an earlier wording of knock.txt | near-58-flat-a; heads-a | not used: it reads as a raised fist |
| 38 | knock-a.png | [knock.txt](prompts/knock.txt) | the same two | his knocking hand |
| 39 | two-hands-a.png | [two-hands.txt](prompts/two-hands.txt) | near-58-flat-a; near-26-worried-a | the two hands on the glass |
| 40 | place-26-mumbai-a.png | [place-26-mumbai.txt](prompts/place-26-mumbai.txt) | place-26-shock-a; place-58-a | the street, 2026, as Mumbai. The shop boards are blank: invented names come from code |

## Fourth round, 25 Dec 2026: the painted film (24 pictures of the 30 allowed, each the first try)
`scripts/witness/film-kit.py` cuts them out, presses all of them the same way and packs them into `public/lab/witness/`. The `guide-` pictures are our own: plain figures posed by recorded movement (`scripts/witness/move-ref.mjs`; art/film-second/MOTION.md).

| # | File | Prompt | References, in order | For |
|---|---|---|---|---|
| 41 | girl-reach-a.png | [girl-reach.txt](prompts/girl-reach.txt) | near-58-flat-a; girl-sheet-a | the girl, bored, glad, and reaching out of the open window to draw |
| 42 | tram-bays-a.png | [tram-bays.txt](prompts/tram-bays.txt) | near-58-flat-a; tram-window-a | the side of the tram, window by window |
| 43 | tram-cut-a.png | [tram-cut.txt](prompts/tram-cut.txt) | near-58-flat-a; tram-side-b; tram-window-a | the tram sliced open by rain |
| 44 | run-back-a.png | [run-back.txt](prompts/run-back.txt) | guide-run-back; near-58-flat-a | he runs away from us, scene 1 |
| 45 | passengers-a.png | [passengers.txt](prompts/passengers.txt) | near-58-flat-a; tram-window-a | the sleeping clerk, the woman with vegetables, the man with a newspaper, the student and others |
| 46 | tram-inside-a.png | [tram-inside.txt](prompts/tram-inside.txt) | near-58-flat-a; tram-window-a | the lit inside: benches, straps, lamps |
| 47 | tram-end-a.png | [tram-end.txt](prompts/tram-end.txt) | near-58-flat-a; tram-footboard-a; tram-window-a | the end of the tram, with its platform |
| 48 | turn-a.png | [turn.txt](prompts/turn.txt) | guide-turn; near-58-flat-a; near-26-worried-a | both men turning round |
| 49 | run-1-a.png | [run-1.txt](prompts/run-1.txt) | guide-run-1; walk-58-big-0-a | the catch: run |
| 50 | run-2-a.png | [run-2.txt](prompts/run-2.txt) | guide-run-2; walk-58-big-0-a | the catch: slip |
| 51 | run-3-a.png | [run-3.txt](prompts/run-3.txt) | guide-run-3; walk-58-big-0-a | the catch: up again |
| 52 | run-4-a.png | [run-4.txt](prompts/run-4.txt) | guide-run-4; walk-58-big-0-a | the catch: jump and pole |
| 53 | back-58-a.png | [back-58.txt](prompts/back-58.txt) | guide-back; walk-58-big-0-a | the man of 1958 from behind, walking |
| 54 | back-26-a.png | [back-26.txt](prompts/back-26.txt) | guide-back; near-26-worried-a | the man of 2026 from behind, walking |
| 55 | men-low-a.png | [men-low.txt](prompts/men-low.txt) | walk-58-big-0-a; near-26-worried-a | the man of 2026 kneeling; the man of 1958 sitting by the rails |
| 56 | heads-2-a.png | [heads-2.txt](prompts/heads-2.txt) | heads2-ref | six more faces: joy, surprise, a small smile, the real grin |
| 57 | backs-close-a.png | [backs-close.txt](prompts/backs-close.txt) | walk-58-big-0-a; near-26-worried-a | over his shoulder, for the passing windows |
| 58 | hands-2-a.png | [hands-2.txt](prompts/hands-2.txt) | walk-58-big-0-a; near-26-worried-a; two-hands-a | hands: slip, glasses, the offered hand |
| 59 | signalman-b.png | [signalman.txt](prompts/signalman.txt) | walk-58-big-0-a | the signalman, repainted with the proportions of the two men |
| 60 | officer-b.png | [officer.txt](prompts/officer.txt) | walk-58-big-0-a | the traffic officer, the same; no badge |
| 61 | signals-a.png | [signals.txt](prompts/signals.txt) | near-58-flat-a | the signals of both years |
| 62 | side-58-a.png | [side-58.txt](prompts/side-58.txt) | near-58-flat-a; place-58-a | the side street, 1958 |
| 63 | side-26-a.png | [side-26.txt](prompts/side-26.txt) | side-58-a; place-26-mumbai-a | the same house, 2026 |
| 64 | footboard-a.png | [footboard.txt](prompts/footboard.txt) | near-58-flat-a | he stands on the footboard, close |

No new picture: `place-26-mumbai-g.png` is number 40 laid exactly over 1958 by code. `door-w.webp` and `door-t.webp`, behind the opening door, are our own site without its words (`scripts/witness/door.mjs`). The drop on the man's cheek was painted out by code (`film-kit.py dry`).

## The new opening (`/lab/third-witness/petal`), 25 Dec 2026
Tools: GPT Images through the Codex CLI (Neel's ChatGPT Plus plan) and the Gemini web app (Neel's own Pro plan, in his browser; Neel allowed it the same day). Nothing bought. Only our own paintings were attached; no photo. Raw pictures: `raw/sheets/` and `raw/film-*.png`, not in git.

**Reference sheets** (not in the film; asked of both tools separately; at most 2 tries a sheet a tool)

| Sheet | GPT | Gemini | Chosen | Why | Rejected, and why |
|---|---|---|---|---|---|
| The girl, six feelings ([prompt](prompts/sheet-girl.txt)) | girl-gpt-1 | girl-gemini-1 | **girl-gpt-1** | the same narrow face, ribbons, dress and bangles on the same wrist; true three-quarter turns; right hands | girl-gemini-1: drawings 3 and 6 are flat front views, the face is rounder, the style softer; it carries Gemini's mark, so it is a reference only |
| The petal, four states ([1](prompts/sheet-petal.txt), [2](prompts/sheet-petal-2.txt)) | petal-gpt-1, petal-gpt-2 | petal-gemini-1 | **petal-gpt-2** | soft beaded edge, no outline, the gap is plain, the 2026 petal is different at a glance. Its one fault: the ticket's change is drawn like a torn edge; the code follows the petal's edge instead | petal-gpt-1: a dark ring reads as an outline. petal-gemini-1: raised heart shapes with outlines, 2026 outside the fifth petal too, a glow, a mark |
| The investigator's face ([prompt](prompts/sheet-investigator.txt)) | man-gpt-1 | man-gemini-1 | **man-gpt-1** | one face in all eight drawings; light and wet paint match the film | man-gemini-1: a good face, but flatter and plainer painting; a mark |

**Blind cross-check of the two girl sheets.** Both tools called both sheets the same child, read the feelings rightly, and said the flower was drawn with a finger. They disagree about the better one: GPT says the GPT sheet "keeps the child's distinctive face better"; Gemini prefers its own sheet, for the loose end of the ticket ribbon, and says the GPT sheet lacks the bangles in drawing 5 (it does not: they are there). Decision: GPT's sheet; the loose end was added to every film picture.
**"Which of these are the same person?"** (the investigator, the conductor, the man of 2026, numbered, no story). GPT: "1 and 3 appear to be the same person. I'm fairly sure ... while 2 looks older and has a mustache." Gemini: "1 and 3 are very likely the same person, and I am very sure of this ... 2 is clearly a different person." 1 is the man of 2026, 3 the conductor, 2 the investigator: right, both times.

**Film pictures: 7, each the first try** (all by GPT Images; `scripts/witness/paint.mjs`; cut and packed by `scripts/witness/petal-kit.py` into `public/lab/witness/petal/`, 1.3 MB)

| # | File | Prompt | References | Where |
|---|---|---|---|---|
| 65 | film-girl-draw-1.png | [film-girl-draw.txt](prompts/film-girl-draw.txt) | girl-gpt-1 and our paintings of her | she draws; her arm is a separate layer |
| 66 | film-girl-waits-1.png | [film-girl-waits.txt](prompts/film-girl-waits.txt) | the same | she waits; finger raised |
| 67 | film-girl-feels-1.png | [film-girl-feels.txt](prompts/film-girl-feels.txt) | the same | unimpressed; the grin |
| 68 | film-man-asks-1.png | [film-man-asks.txt](prompts/film-man-asks.txt) | man-gpt-1; near-58-flat-a with the face taken out | "You drew that?" |
| 69 | film-man-ticket-1.png | [film-man-ticket.txt](prompts/film-man-ticket.txt) | the same | with the ticket; looking at the petal |
| 70 | film-man-soft-1.png | [film-man-soft.txt](prompts/film-man-soft.txt) | the same | "Then you remember her too." |
| 71 | film-conductor-1.png | [film-conductor.txt](prompts/film-conductor.txt) | our paintings of the man of 2026 | the conductor, 1958 |

His turn and his walk are the old paintings with the new head laid on by code (`petal-kit.py`), no new picture. Running away, from behind, is unchanged. The petals, the fog, both tickets and the ticket in his hand are drawn in code.

**Where only a new painted angle would cure the flatness** (not painted; for Neel to decide)
1. The investigator turning his head: front, a third, two thirds, side. Now one painting takes the place of the next behind shut eyes (40.4, 41.8, 50.3 s).
2. His hand lowering the ticket. Now it is gone when his head comes up (40.3 s).
3. The girl between sitting and leaning out, and between drawing and pulling back (6.9, 17.6 s).
4. Her drawing arm in two more bends of the elbow. Now it is one arm, turned and stretched a little (8 to 14 s).
5. The conductor turning his head towards us, seen from the angle of the leaving tram (23.0 s).
6. The investigator bending down, from the front (32.4 s). Now he sinks out of the picture.
7. The run seen from the side, for the one step he is short (24 to 25 s).

## The new opening, round 2 (`/lab/third-witness/petal`), 25 Dec 2026
Limits: 22 finished pictures, 39 tries, no money. **Used: 9 finished, 13 tries (GPT 9, Gemini 4).** Tools and plans as above; nothing bought, no limit reached, no new agreement accepted. Only our own paintings were attached. Raw pictures: `raw/petal2/`, not in git. Both tools painted the four important ones; one person has one painter, and that is GPT for all of them, because **every Gemini picture carries its visible sparkle and so is a reference only**.
Each sheet is a set of cut-out pieces. `scripts/witness/petal2-kit.py` cuts them, paints in what lay behind a lifted piece, works out which way each surface faces, and packs them into `public/lab/witness/petal2/` (84 pieces, 2.4 MB with what they reuse).

| # | File | Prompt | References | GPT / Gemini tries | Where |
|---|---|---|---|---|---|
| 72 | man-c-1.png | [prompt](prompts/petal2-man-c.txt) | ref-man-brown (our film-man picture, hat recoloured brown); man-gpt-1 | 1 / 1 | the investigator, three-quarters: the one-pose test, then "You drew that?" |
| 73 | man-front-1.png | [prompt](prompts/petal2-man-front.txt) | man-c-1; ref-man-brown | 1 / 0 | he rises with the ticket, "She was real." |
| 74 | man-turns-1.png | [prompt](prompts/petal2-man-turns.txt) | man-c-1; man-gpt-1 | 1 / 0 | he bends; he turns to the opening |
| 75 | man-heads-1.png | [prompt](prompts/petal2-man-heads.txt) | man-gpt-1; man-c-1 | 1 / 0 | his eyes and mouth |
| 76 | girl-body-1.png | [prompt](prompts/petal2-girl-body.txt) | film-girl-draw-1; girl-gpt-1 | 1 / 1 | her body, both arms, hands, ribbons |
| 77 | girl-heads-1.png | [prompt](prompts/petal2-girl-heads.txt) | girl-gpt-1; film-girl-waits-1 | 1 / 0 | her six heads |
| 78 | conductor-1.png | [prompt](prompts/petal2-conductor.txt) | film-conductor | 1 / 1 | the conductor at the bell cord |
| 79 | cut-empty-1.png | [prompt](prompts/petal2-cut-empty.txt) | tram-cut | 1 / 1 | the cut tram without people |
| 80 | cut-people-1.png | [prompt](prompts/petal2-cut-people.txt) | girl-gpt-1; tram-cut | 1 / 0 | our girl standing in the aisle; passengers |

The street, the tram outside, the riders, the lamps, puddles and the young man of 2026 are older paintings (above), cut into layers and set in depth. Marks, fog, breath, both tickets, rain, shadows and reflections are code.

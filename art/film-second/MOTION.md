# "10:31": where the movement comes from
Recorded movement, fitted to our own skeleton by `scripts/mocap.mjs` (feet locked, our proportions). Downloaded and licence pages read on 24 December 2026. The originals are in `raw/mocap/` (never in git); only the converted clips the film uses are in `public/film/second/moves.bin` (22 KB). Hands, faces and eyes are not in the data: they are done by hand.

| Source | Got from | Licence, as its own page says | Credit we show |
|---|---|---|---|
| CMU Graphics Lab Motion Capture Database | BVH conversion by Bruce Hahne (cgspeed.com, the 2010 "MotionBuilder-friendly" release, its MediaFire links) | mocap.cs.cmu.edu, "This dataset of motions is free for all uses"; may be used in products, the data itself may not be resold, "even in converted form". The site did not answer that day; its page was read in the Internet Archive's copy. The conversion adds no restriction. | "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." |
| 100STYLE, Ian Mason | the official Zenodo record 8127870 (the page's Google Drive was over its quota) | ianxmason.com/100style: CC BY 4.0 | "The 100STYLE Dataset - Ian Mason" (required), with the licence |
| Quaternius, Universal Animation Library 1 and 2, free Standard versions | quaternius.itch.io | CC0 1.0 (License.txt in both packs) | none required |

Nothing from Mixamo, Bandai Namco, LaFAN1, films or videos.

## In the film now (`moves.bin`)
| Where | Clips | Changed by us |
|---|---|---|
| His walk, 29 to 33 s | CMU 91_22, 3.1 to 7.35 s | played 1.5 times as fast; eased out of the pose before it |
| A slower, curious walk (packed, not placed yet) | CMU 91_18 | |
| Run, slip, save, 69.9 to 75 s | CMU 127_03, 127_08 (four strides), 90_17, 104_13 | joined; turned left for right, so he skids in to the cart |

## In "The Third Witness"
| Where | Clips | Used as |
|---|---|---|
| His run, slip and catch | the "slip" above: CMU 127_03, 127_08, 90_17, 104_13, from 2.0 to 4.8 s | guides for the paintings run-1 to run-4 and run-back (12 drawings a second); his arms in the last drawings, on the pole, are posed by hand |

## The choices for every move (all moving: `mockups/film/moves.html`)
| Move | Pick | Also shown |
|---|---|---|
| His calm, curious walk | CMU 91_18 (2.4-9 s) | CMU 91_22 (3.1-7.35 s); CMU 93_07 (0-5 s) |
| A sprint, a slip on wet ground, and catching himself | CMU 127_03 + 127_08 + 90_17 + 104_13 | CMU 90_17 (1.2-5 s); Quaternius Sprint_Loop |
| Pulling a heavy lever | CMU 81_09 (1.7-6 s) | CMU 79_25 (0-5 s); CMU 81_07 (1-6 s) |
| Reaching up and pulling a rope or pole | CMU 13_10 (0.9-5.5 s) | CMU 14_07 (0-5 s); 100STYLE ArmsAboveHead (8.5-12 s) |
| Bending to lift something awkward | CMU 111_17 (0-3.3 s) | CMU 115_01 (0-4 s); CMU 115_06 (0-4 s) |
| Ducking past something | CMU 107_11 (1-4 s) | CMU 127_29 (0-3 s); CMU 108_21 (0-4 s) |
| Standing tired, catching his breath | 100STYLE BentForward (7-12 s) | 100STYLE Depressed (7-12 s); 100STYLE Old (9.4-14 s) |
| Crowd walks | 100STYLE Old man (8-12.5 s); 100STYLE Tired worker (10.5-15 s); 100STYLE Someone hurrying (5-9 s); 100STYLE Load on the head (8.5-12 s) | nothing better found |
| Running after a cart; hurrying up stairs | CMU 127_08 (the cart) (0.1-1.2 s); CMU 113_19 (the stairs) (0.5-2.9 s) | CMU 104_54 (the cart) (0-3 s); CMU 83_27 (the stairs) (3-7 s) |
| A relaxed wave and a laugh | CMU 113_27 (the wave) (0.3-2.2 s); CMU 79_70 (the laugh) (0.7-5.2 s) | CMU 106_16 (the wave) (0-3 s); CMU 14_17 (the laugh) (0-4 s) |

**Not good enough anywhere, so keyed by hand:** visible breathing when he is tired; real hurry up the stairs (113_19 is played faster and leaned forward); one unbroken sprint, slip and save (four clips joined).

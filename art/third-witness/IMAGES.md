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

**Open question for Neel: a mark or a raindrop?** In the three portraits that face us (3, 6, 9; the last two were painted from the first) there are two tiny pale shapes on his cheek, about 6 pixels each, at (580, 335). They can be read as "A" over "0". In 11, painted from 9, the same spot is plainly a run of rain ending in a drop, so a raindrop is likely, but not certain. Nothing was erased or covered. Painting the three again needs three pictures; one of the 15 is left.

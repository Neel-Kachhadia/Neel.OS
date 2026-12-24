# "10:31": the painted pictures
Made by GPT Images through the official Codex CLI (its built-in image tool, signed in with Neel's own ChatGPT Plus plan; no key, no credits bought), by `scripts/second-paint.mjs gen`. Each one repaints a frame of ours; layout, poses and all lettering are ours. The prompts, in full, are in `prompts/`. The pictures are in `raw/painted/` (not in git until Neel has chosen a look). None has a visible mark. Credit on the credits page: "Illustrations made with AI tools, art-directed by Neel Kachhadia".

Neel's photo was used for two pictures only, the test image and the model sheet. Every later picture uses the painted model sheet.

| # | File | Prompt | References, in order | Date | Where it appears | |
|---|---|---|---|---|---|---|
| 1 | test-29.4-a.png | [test-29.4.txt](prompts/test-29.4.txt) | our frame at 29.4 s; its line drawing; one photo of Neel | 24 Dec 2026 | the test image; style reference for all the others; not in the film itself | kept, 1st try |
| 2 | him-turn-a.png | [him-turn.txt](prompts/him-turn.txt) | our figure from three sides; test-29.4-a; one photo of Neel | 24 Dec 2026 | his model sheet; his head in look C | kept, 1st try |
| 3 | street-25.6-a.png | [street-25.6.txt](prompts/street-25.6.txt) | our frame at 25.6 s; test-29.4-a | 24 Dec 2026 | style sheet | kept, 1st try |
| 4 | crowd-a.png | [crowd.txt](prompts/crowd.txt) | our crowd in the arcade; test-29.4-a | 24 Dec 2026 | style sheet | kept, 1st try |
| 5 | b/28.4-a.png | [b-28.4.txt](prompts/b-28.4.txt) | our frame at 28.4 s; its line drawing; test-29.4-a; him-turn-a | 24 Dec 2026 | looks B and C, around 28.4 s | kept, 1st try |
| 6 | b/29.2-a.png | [b-29.2.txt](prompts/b-29.2.txt) | our frame at 29.2 s; its line drawing; test-29.4-a; him-turn-a | 24 Dec 2026 | looks B and C, around 29.2 s | kept, 1st try |
| 7 | b/29.5-a.png | [b-29.5.txt](prompts/b-29.5.txt) | our frame at 29.5 s; its line drawing; test-29.4-a; him-turn-a | 24 Dec 2026 | nowhere | replaced: our shirt had a gap in it |
| 8 | b/29.5-b.png | [b-29.5.txt](prompts/b-29.5.txt) | our frame at 29.5 s; its line drawing; test-29.4-a; him-turn-a | 24 Dec 2026 | looks B and C, around 29.5 s | kept, 2nd try |
| 9 | b/29.8-a.png | [b-29.8.txt](prompts/b-29.8.txt) | our frame at 29.8 s; its line drawing; test-29.4-a; him-turn-a | 24 Dec 2026 | looks B and C, around 29.8 s | kept, 1st try |
| 10 | b/30.5-a.png | [b-30.5.txt](prompts/b-30.5.txt) | our frame at 30.5 s; its line drawing; test-29.4-a; him-turn-a | 24 Dec 2026 | looks B and C, around 30.5 s | kept, 1st try |
| 11 | b/31.2-a.png | [b-31.2.txt](prompts/b-31.2.txt) | our frame at 31.2 s; its line drawing; test-29.4-a | 24 Dec 2026 | looks B and C, around 31.2 s | kept, 1st try |
| 12 | b/31.8-a.png | [b-31.8.txt](prompts/b-31.8.txt) | our frame at 31.8 s; its line drawing; test-29.4-a | 24 Dec 2026 | looks B and C, around 31.8 s | kept, 1st try |

**How a picture gets into the film:** `second-paint.mjs plate` renders the frame a little wider than the film shows it; the painting's outlines are pulled back onto ours by `scripts/second-fit.py` (usually 1 or 2 pixels of 1536); `public/film/second/paint.js` then projects it from the same camera onto the 3D shapes, so the camera can move.

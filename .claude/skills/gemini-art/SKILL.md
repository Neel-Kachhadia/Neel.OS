---
name: gemini-art
description: Make, choose, cut out or compress any AI image for this site through Neel's Gemini window - style frames, key frames, scene layers, props, textures, hands, shoes, people. Use it for every image prompt, before touching the Gemini tab, when an image has to match others, and when deciding whether to accept, retry or redraw a picture.
---

# Gemini art

> **For "10:31" this is the second choice** (Neel, 24 Dec 2026): its pictures come from GPT Images through the Codex CLI (`scripts/second-paint.mjs`; list in art/film-second/IMAGES.md). Use Gemini there only if GPT can't keep his face after 3 tries, and ask Neel first. The rules below on marks, matching and cut bodies hold for both.

What may be AI-made is decided in CLAUDE.md (Imagery): people anywhere; scenes, props and textures only in the opening film. Camera, light, shadows, rain, paper and all lettering stay code.
A picture with **no visible mark** may be used directly in the film. One with a mark is a reference: redraw it, then run `reference-match`.

## The window
- Only the Gemini tab this session has open. No second window, never to the front. If it is gone, tell Neel before opening another.
- Leave other tabs, chats and account settings alone. One new chat per film, and stay in it: it remembers the style.
- Stop and ask on any sign-in, CAPTCHA, payment or upgrade. On a usage limit: tell Neel, go on with code.
- Upload only pictures made for this film and screenshots of the site. Keep only what was generated there, in `art/<film>/raw/` (gitignored).

## The prompt
Six parts, in this order. Long is fine; vague is not.
1. **What it is:** "Flat ink illustration, like a hand-inked frame of an animated feature film."
2. **The camera:** height in centimetres, lens, where the horizon sits as a fraction of the height. "The camera is 60 cm above the wet road, looking level. The horizon is at 40 % of the height from the bottom."
3. **The subject:** shape, material, where it stands in the frame, where the frame cuts it. One subject.
4. **The light:** one source, a clock direction, hard edge. "One hard light from the upper right, behind. Shadows fall towards us and to the left."
5. **The inks:** the six to eight hexes for this shot from `ink-style`, and "no other colours, no gradients".
6. **What not to draw:** the reject list as plain sentences, always ending "No writing, letters, numbers or signs anywhere."

If a new chat has to match an old one, attach the master frame once with: "Match the attached frame exactly: same brush line, same flat inks, same shadow shapes, same halftone. Do not copy its subject."

## Layers
- Ask for each layer on its own, **complete**: "Draw the whole shoe and trouser leg, nothing hidden, nothing cut except by the top of the frame."
- Background "one plain flat magenta #FF00FF, no shadow on it, no floor line". Magenta appears nowhere in the palette, so it keys cleanly. White backgrounds leave the white edges Neel rejects.
- Far background, middle, floor, dark foreground: same sentence for camera height, horizon and light in all four. Floors are asked for from straight above, evenly lit, so code can lay them in perspective.
- No shadows cast by a layer: code casts them.

## Reject, don't repair
Writing of any kind · wrong fingers, toes, laces, heels · warped wheels, windows, columns · anything after the 1960s · logos, real currency · white or magenta fringe · soft gradients, glow, 3D render look, photo texture · a light from another side · a horizon off by more than 3 %.
About five tries for one idea. Then simplify the subject, or draw it in code.

## Watermark
Look at every corner at 100 %, bottom right first. If there is a visible mark, the picture is a **reference only**: never erase, crop, paint over or cover it, and never ship it. Redraw it by hand from looking (vectors, or a sculpted figure); never machine-trace the pixels. Say so in the report. Invisible provenance data is left as it is.

## Cutting out and compressing
1. Key on distance from #FF00FF in Lab; feather 1 px; pull the edge colour in from 2 px inside so no pink stays.
2. Look at the cut on ink **and** on paper at 200 %.
3. Trim to the subject, note the box and the scale in centimetres.
4. AVIF (Pillow, quality 50 to 62) with WebP only if AVIF fails; wide at most 1920 px, phone at most 1080 px. Flat ink compresses well: over 120 KB means there is texture in it that shouldn't be.
5. Look at the compressed file, not the source, before accepting.

## Log
Keep one line per accepted picture: file, tries, the sentence that made the difference. Newest first.
| File | Tries | What worked |
|---|---|---|
| style-4-lamp (MASTER) | 4 | "everything else has gone dark, one lamp left on, its hard-edged pool under the disc and the toe" |
| hand, counter, street, press (wide) | 1 to 2 each | text only, in the *same chat* as the master: "exactly the same drawing style as the lamp-and-shoe picture", then camera height, light, one near object, "no writing" |

## Lessons (add the exact value each time)
- 23 Dec 2026: every picture came with a visible sparkle at the lower right, so all of them are references and everything on screen is redrawn. Plan the drawing time.
- Attaching the master each time made requests hang or fail; the same chat remembers it. One picture takes 1 to 5 minutes. On "an error" use its Try again; on "tool isn't available" send "Please try again now: generate that image."
- A new chat starts without the image tool: choose Create image first.
- Chrome asks where to save each download. The finished file is already in Downloads under a `.tmp` name: copy it, leave the box and the setting alone.
- Best use: ask for the frame, put it beside your own, and list what it has that yours lacks. The press frame gave real blacks, red gears and pools of light on the paper.
- 23 Dec 2026, from Neel ("why only half body"): "No faces" made Gemini slice people off at the waist, wide and tall street alike. Reject any cut body. Ask for: "everyone is a complete person from head to foot, seen from behind, hats and umbrellas, walking away", and let only the frame's edge crop someone close to the lens.
- 23 Dec 2026, model sheets: one attached photo, then text only in the same chat, kept the likeness over five sheets. "The service is overloaded" came on about half the requests: use the arrow, then Try again. Long requests (over about 150 words) were refused or timed out; 70 to 90 words went through. "Tool limit for this request": send it as a new message.
- Say what must stay ("same round soft face, full cheeks, browline glasses") in every request, or he grows thinner and sharper each time.

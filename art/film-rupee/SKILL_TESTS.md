# Skill test, 23 Dec 2026: ink-style + jury-review on two pictures
Shot windowless on the real GPU, 1440x900 and 390x844. Both judged as finished work.

## 1. The comic film, page 1 (Bombay at dusk)
**First look:** a city at sunset with one lit street and a red tram. The eye goes sun, then street, then tram: right order, though the sun wins by a second. Remembered later: the clock tower and the bay.
**Ink:** dominant TEAL, shadow INK/DEEP, accents OX tiles and DUSK sky. Dark 22 %, light 8 %, brown mid-tone 16 %. Reads in two values at 160 px. Halftone only in the sky's bands: correct.
| Story | Picture | Motion | Rhythm | Phone | Speed |
|---|---|---|---|---|---|
| 7 | 8 | 5.5 | 6 | 7.5 | 7 (0.8 s at 1440, 1.6 s on a phone, 4G) |

Five weakest:
1. **Right half, y 280 to 780:** about forty roofs of nearly the same size and the same three colours, evenly spaced. It reads as a pattern, not a city. Join a third of them into one DEEP shadow mass running from the chimneys to the lower right.
2. **The crowd on the street:** identical pegs at every distance; at 200 % each is a rounded rectangle with a dot. Give the nearest twenty a stride and a load on the head; let the far ones merge.
3. **Motion:** one slow push-in and a tram; nothing else in a living city moves (smoke, lamps, the sea are fixed). Light the bay's lamps one after another along the curve, 40 ms apart.
4. **The caption box, lower left:** covers the foreground roofs and is brighter than the lit street, so it takes the eye third, before the tram. This is what painted-in words solve.
5. **Phone:** the domed buildings, the best drawing in the frame, are cut in half at x 375. Move the focus 4 % right.

## 2. The InferScale room (newspaper office, 1950s)
**First look:** three people in a big brown room. The eye goes to the blank sheet in the typewriter, which does nothing; the teleprinters, the subject, come third. I would not guess "who gets the first line".
**Ink:** no dominant ink: olive floor, olive counter, olive desk. Dark 20 %, light 25 % (an empty wall), brown-olive mid-tone **33 %**. In two values the machine survives and everything else falls apart. Outline 1.5 px on people, none on furniture: two drawing styles in one picture. Dabbed texture where there should be shadow shapes.
| Story | Picture | Motion | Rhythm | Phone | Speed |
|---|---|---|---|---|---|
| 5 | 4.5 | 5 | 4.5 | 4 | 8 (room live 1.0 s at 1440 on 4G) |

Five weakest:
1. **One shelf:** both counters and all three people stand on the line y 565, at one size. No overlap, no depth. Drop the camera to desk height and put the nearest teleprinter at the right edge, 60 % of the frame high, in INK, cut by the frame.
2. **No light:** two green lamps hang there and light nothing. Turn the wall down to TEAL and let each lamp cut a hard LIT pool: one on the paper being printed, one on the queue.
3. **The race can't be seen:** four sheets of similar length on one machine. Four machines, four strips running to the floor, the short one crossing a painted line first.
4. **The floor's pale oval (x 465 to 1220):** camouflage-like dabs that explain nothing (it is a paper-strewn floor). Replace it with drawn slips that have shadows, or remove it.
5. **Phone:** the room is a strip 230 px high between a dark ceiling and 340 px of empty desk. The machine is 110 px wide. Frame the phone on one teleprinter, tall, with its strip coming towards us.

## Did the skills do their job?
Yes: no point fits the other picture. Page 1 is held back by movement and sameness, InferScale by light, depth and staging. Improved after the test: the two-value and brown mid-tone check had been a matter of opinion, so it is now measured (`scripts/ink-check.py`), and `ink-style` names the numbers.

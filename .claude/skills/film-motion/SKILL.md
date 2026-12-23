---
name: film-motion
description: Animate anything on this site - vehicles, people, cameras, paper, doors, cloth, hands, panels, buttons, transitions. Use it whenever writing or tuning a duration, easing, spring, bounce, shake, delay, loop or particle, when something feels floaty, stiff, weightless, jerky or cheap, and when making the 60 / 30 fps, reduced-motion or Still version of a movement.
---

# Film motion

CLAUDE.md (Frame rates, Experience rules) wins. Springs live in `lib/spring.ts`, the levels in `lib/tier.ts`, sampled easings in `app/globals.css` (`--spring`, `--ink-in`, `--stamp`). Reuse those before inventing a curve.

## Every action has five parts
Anticipation, action, contact, reaction, settle. Cheap motion has only the second. Give each part its time, and make neighbours unequal.

| Thing | Values that worked |
|---|---|
| Panel or card landing | spring ω 14, ζ 0.7: 0.55 s, 4.6 % overshoot (`--spring`) |
| Stamp, slap, shutter | k 400, ζ 0.62: 0.55 s, 8 % overshoot (`--stamp`) |
| Ink, light arriving | k 170, ζ 1: 0.67 s, no overshoot (`--ink-in`) |
| Page turned by hand | 640 ms, `cubic-bezier(.45,.05,.3,1)`, a shadow under it for 80 % of the time |
| Cover slammed | 380 to 460 ms, accelerating all the way in (`cubic-bezier(.5,0,.75,.35)`), stop dead, then 260 ms of settle at 1.035 |
| A person turning round | 0.35 s, arms behind by 0.08 s |

## Weight (metres and seconds)
- **Rolling:** rotation is distance / radius, always. A wheel that slides without turning looks pasted on; a locked wheel that slides needs a skid mark and spray.
- **Falling:** 9.8 m/s² for people and vehicles. Small things seen close (a coin, a drop) fall at 0.6 of it, or they are too quick to read and make the world look small.
- **Heavy things** start late, speed up slowly, stop with a nod: the body goes on 0.12 s after the wheels, dips 2 to 4 degrees, comes back once. The heavier, the *less* it bounces and the more everything round it shakes.
- **Righting (the bus):** slow to leave its balance point, fast through the middle, a hard landing on the raised wheels, one sway back of a fifth, still.
- **Stopping dead (the taxi):** the back lifts 6 degrees in 0.1 s, hangs 0.12 s, drops. Hat, load and water go on without it.
- **Anticipation:** hang 0.18 s past the balance point before it goes. That is the joke; don't trim it.
- **People:** weight over the standing foot, hips before shoulders before arms. A planted foot does not move by a millimetre.

## Camera as a body
- Keys through a spring: ω 6.5, ζ 0.62 for position (about 0.2 s late, passes by 9 %), ω 9, ζ 0.8 for aim. Aim settles first. For a whip or a sudden stop: ω 13.
- Integrate at a fixed 1/240 s step **once, before playing**, and look it up by time: the same at any frame rate, and any moment can be shot, sought or held.
- Idle drift: 1 cm at 5 m, two sines at 0.31 and 0.47 Hz. More looks like a phone video.

## Hits
1. Contact frame: the two things actually touch. No gap, no overlap.
2. Freeze the subject: 50 ms for a light hit, 110 ms for a heavy one.
3. Shake: `A·e^(−7t)·sin(2π·11t)`, along the hit's direction, A = 0.5 % of frame height (light) to 1.6 % (heavy). Never random jitter: random reads as a bug.
4. Dust leaves from the contact point, sideways, fast then hanging: speed falls by e^(−5t), life 0.5 to 1.1 s.
5. Quiet. 0.35 s after a heavy hit; **0.7 s in which nothing new starts** after the film's biggest stop.

## Slowing the world
When time slows, everything in it slows by the same clock (world time is one function of film time): vehicles, rain, sparks, cloth, light. Slow by a curve (0.6 s in, 0.25 s out), lowest 0.22 of real time. Never slow one thing and leave another at speed. The one exception is the story: when time *stops*, it stops within one frame, and only he, his lamp and what he touches move.

## Crowds, paper, cloth
- Offset everything: phase by a seeded hash, rate ±12 %. In the ring, identical timing made people look like one machine.
- A falling slip swings side to side (0.9 Hz, ±22 cm), falls at 55 to 85 cm/s, tilts with the swing and leads it by a quarter turn.
- Cloth follows by 0.08 to 0.15 s and stops last.

## Frame rates
- Motion is a function of time. Nothing may count frames, use `x += k` per frame, or use lerp without `1 − e^(−k·dt)`.
- 144: no cap. 60: nothing small and bright crosses more than 4 % of the frame a frame (about 58 px at 1440) without a drawn streak. Even 30: hold to every second frame, never "as fast as it can"; keep fast crossings behind near shapes.
- `dt` is clamped to 0.064 s (`lib/spring.ts`). After a stall, continue; don't jump to catch up.
- A change of place, shader or texture upload never lands in a moving frame: warm it up while hidden.

## Reduced motion and Still
Stills are composed, not paused frames: pick the pose with the clearest story, usually just *before* contact or just *after* the settle. Each stands 2 to 2.6 s, hard cuts, no moves. Together they tell the whole story, the visitor's part too. Words and Skip stay.

## Mistakes already made here
- A finished move under a newer one was dropped by the browser and the layer jumped home: `animation.persist()`, or one function of time.
- Unnamed people were redrawn 120 times a second and the ring fell to 14 fps: cache what hasn't changed.
- A test read "wrong" because its own clock slowed on a slow machine: read time from the film, never from a wait.

## Lessons (add the exact value each time)
- Dust: solid flat puffs that shrink in 0.6 s plus ink specks. Puffs that break into halftone dots looked like cobbles.
- Check a thrown or turning thing's *face*, not only its path: edge-on it vanishes. Look at 12 frames across the move, both sizes.
- 23 Dec 2026: wheels are built standing up and turned about the axle (x). Look at a wheel from the side *and* the front before believing it: ours lay flat for a day.

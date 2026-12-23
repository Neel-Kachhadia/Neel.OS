---
name: film-motion
description: Animate anything on this site - coins, cameras, paper, doors, cloth, hands, panels, buttons, transitions. Use it whenever writing or tuning a duration, easing, spring, bounce, shake, delay, loop or particle, when something feels floaty, stiff, weightless, jerky or cheap, and when making the 60 / 30 fps, reduced-motion or Still version of a movement.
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

## Weight (The Runaway Rupee; centimetres and seconds)
- **Rolling:** rotation is distance / radius, always. A coin that slides without turning looks pasted on. Lean into a turn by `atan(v² / (r·g))`, at most 28°.
- **Falling:** g = 620, not 981. At coin height true gravity is too quick to read and makes the world look small.
- **Bouncing:** each bounce keeps 0.42 of the height and 0.65 of the time. On stairs vary by ±15 % so it isn't a metronome. Squash nothing: metal doesn't.
- **Spinning on edge, then settling:** as it leans over, the wobble gets *faster* while the coin turns *slower* (Euler's disk). Tilt falls as `(T−t)^0.45`; wobble rate rises as `tilt^-0.5`, capped at 9 turns a second.
- **Tipping (the anticipation):** hang for 0.18 s past the balance point before it goes. This is the shot's joke; don't trim it.
- **Something heavy (vault door):** starts late, accelerates slowly, stops in under 40 ms. The heavier it is, the *less* it bounces and the more everything else shakes.

## Camera as a body
- Follows a point 0.12 s ahead of the coin through a spring: ω 6.5, ζ 0.62 for position (late by about 0.2 s, passes by about 9 %), ω 9, ζ 0.8 for aim. Aim settles first, body second.
- Integrate at a fixed 1/240 s step **once, before playing**, and store it; playing only looks the path up by time. So it is the same at any frame rate, and any moment can be shot, sought or held.
- Idle hand-held drift: 0.12 cm, two sines at 0.31 and 0.47 Hz. More looks like a phone video.

## Hits
1. Contact frame: the two things actually touch. No gap, no overlap.
2. Freeze the subject: 50 ms for a stair, 110 ms for the vault, 0 for the shoe (it is the stop).
3. Shake: `A·e^(−7t)·sin(2π·11t)`, along the hit's direction, A = 0.6 % of frame height (stair), 1.6 % (vault), 0.5 % (shoe). Never random jitter: random reads as a bug.
4. Dust leaves from the contact point, sideways, fast then hanging: speed falls by e^(−5t), life 0.5 to 1.1 s.
5. Quiet. After the vault 0.35 s; after the shoe **0.7 s in which nothing new starts**.

## Slowing the world
When time slows, everything in it slows by the same clock: coin, slips, dust, legs, light. Slow by a curve (0.6 s in, 0.25 s out), lowest 0.22 of real time. Never slow one thing and leave another at speed.

## Crowds, paper, cloth
- Offset everything: phase by a seeded hash, rate ±12 %. In the ring, identical timing made people look like one machine.
- A falling slip swings side to side (0.9 Hz, ±22 cm), falls at 55 to 85 cm/s, tilts with the swing and leads it by a quarter turn.
- Cloth follows by 0.08 to 0.15 s and stops last.

## Frame rates
- Motion is a function of time. Nothing may count frames, use `x += k` per frame, or use lerp without `1 − e^(−k·dt)`.
- 144: no cap. 60: check that nothing small and bright crosses more than 4 % of the frame a frame (about 58 px at 1440) without a smear; the coin gets a drawn speed streak above that. Even 30: hold to every second frame, never "as fast as it can"; keep fast crossings behind near shapes.
- `dt` is clamped to 0.064 s (`lib/spring.ts`). After a stall, continue; don't jump to catch up.
- A change of place, shader or texture upload never lands in a moving frame: warm it up while hidden.

## Reduced motion and Still
Stills are composed, not paused frames: pick the pose with the clearest story, usually just *before* contact or just *after* the settle. The comic film: six pages of 2 s, cut, no moves. The Rupee: seven stills, 2.4 s each, hard cuts. Words and Skip stay.

## Mistakes already made here
- A finished move under a newer one was dropped by the browser and the layer jumped home: `animation.persist()`, or one function of time.
- Unnamed people were redrawn 120 times a second and the ring fell to 14 fps: cache what hasn't changed.
- A test read "wrong" because its own clock slowed on a slow machine: read time from the film, never from a wait.

## Lessons (add the exact value each time)
- A camera spring at 8 rad/s starts too late to follow something thrown back at 205 cm/s: the coin passes the lens. Use 13 and give it 12 cm of head start.
- Dust: solid flat puffs that shrink in 0.6 s plus ink specks. Puffs that break into halftone dots looked like cobbles.
- 23 Dec 2026, thrown coin: check its *face*, not only its path. After the vault hit (18.4 s) it flew edge-on and vanished into the dark door for 0.3 s. Now `psi` turns to the camera within 0.14 s, flutters by 0.45 rad through the arc, and lands at PI + 0.95, so the bright side always shows. Strip to look at: 12 frames from 18.35 to 19.8 s, both sizes.

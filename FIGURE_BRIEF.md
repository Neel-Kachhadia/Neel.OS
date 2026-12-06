# Figure brief: painted cut-outs for The Dalal Street Ledger

This brief asks for about 18 painted figures, 1950s–60s Bombay, delivered as separate transparent cut-outs. The site places them in the scenes and animates them: breathing, walking, joining a queue. It goes alongside ILLUSTRATOR_BRIEF.md and uses the same palette (PALETTE.md) and the same hand.

## The look
- **Hand:** the same hand as the scenes, in flat poster inks. Shape comes from two or three tones per cloth (light side, shadow side, crisp core shadow) and a thin rim on the lit edge. No soft airbrush, no glow, no outline stroke around the whole figure.
- **People:** real people, not mannequins.
  - Faces: readable at small sizes (brow, nose, ear, hair; moustaches on some men).
  - Hands: with fingers grouped, not mitts.
  - Bodies: weight on one leg, shoulders and hips counter-tilted, a little character in each (a clerk's slump, a peon's patience).
- **Dress:** period Bombay.
  - Men: kurta and Gandhi cap; bush shirt and trousers; jacket and felt hat for office men.
  - Women: sari (Maharashtrian nauvari for one, nivi drape for others).
  - Messenger boys: shorts and a satchel.
  - Avoid costume clichés, saffron-everything and caricature.
- **Mood:** playful whodunit; nobody is a victim or a villain. No weapons, no blood.

## Format
- **Files:** one transparent PNG or WebP per figure (lossless or quality 90), cropped tight.
  - The **feet touch the bottom edge**, centred, unless noted.
  - For seated figures, the feet are where the stool or bench meets the floor.
- **Size:** 600 px tall at full height. The site scales them from 60 to 260 px on screen, so keep detail legible at 70 px: big shapes, few small marks.
- **Facing:** paint every figure facing **right**. The site mirrors them as needed, so avoid lettering on clothes and right-handed props that read wrong when flipped.
- **Walk cycles:** 6 frames in one strip, left to right, equal frame widths, feet on the same baseline, one full stride (contact, down, pass, up, contact, down).
- **Still view:** also send each scene's figures in their resting poses composited on one transparent layer (`cast@1x/@2x.webp`), so the still and no-JS views show them. We can composite this for you if you prefer.

## Light per scene (the sun or lamp position, as the scene is painted)

| scene | key light | rim |
|---|---|---|
| Intro poster (Dalal Street at dusk) | low sun far down the street, behind the people (backlit) | warm brass rim on both edges, faces in shade |
| Case 1, ARTC (telegraph exchange street, day) | from the left and in front of the figures | thin rim on the right |
| Case 2, InferScale (newsroom) | tall windows on the left, high and slightly behind | rim on the left shoulder, warm lamp pool on the face |
| Case 3, FleetRight (street, late afternoon) | from the right and in front | thin rim on the left |
| Case 4, KavachPay (banking hall) | upper left windows, slightly behind; green-shaded lamps overhead | brass lamp rim on top planes |

## The figures

Each name is the key the site looks up. "Role" is the person's job in the scene. Sizes are the on-screen height at 1440 px wide, to show how much detail survives.

| # | key | scene | who | pose | on screen |
|---|---|---|---|---|---|
| 1 | `clerk.A1` | ARTC | counter clerk in bush shirt, sleeves rolled | seated behind the sill, writing (cut at the waist is fine) | 84 px |
| 2 | `clerk.A2` | ARTC | the stalled clerk, same counter style | seated; **second pose**: buried under slips, one hand waving a slip up out of the pile | 78 px |
| 3 | `clerk.A3` | ARTC | counter clerk, older, spectacles | seated, stamping | 70 px |
| 4 | `queue.0` … `queue.5` | ARTC | the queue at the counters: a woman in a sari with a bag, a man in a kurta watching, a clerk reading a telegram, an office man in jacket and hat, two talking | standing, each with weight shifted; **plus a 6-frame walk** for joining and leaving | 70–135 px |
| 5 | `walk.a1` | ARTC | office man in jacket and felt hat | 6-frame walk | 99 px |
| 6 | `boy` | ARTC, InferScale | telegram / copy messenger boy with satchel and an envelope | 6-frame walk, and standing | 85–225 px |
| 7 | `subeditor` | InferScale | night sub-editor, shirt, pencil behind ear | seated on a tall stool, turned to the rack | 150 px |
| 8 | `reporter` | InferScale | reporter in jacket, hat pushed back | standing, reading a long teleprinter strip held in both hands | 200 px |
| 9 | `guest.kurta`, `guest.shirt`, `guest.sari`, `guest.jacket` | FleetRight | lodge guests with luggage (tin trunk, bedroll, cloth bag, suitcase) | 6-frame walk each, and standing | 70–100 px |
| 10 | `inspector` | FleetRight | the inspector in his booth, khaki, peaked cap | seated, leaning to the window, holding up a plan | 75 px |
| 11 | `manager` | FleetRight | the lodge manager at reception, ledger open | seated behind the counter (waist up) | 70 px |
| 12 | `teller` | KavachPay | teller behind the brass grille, waistcoat | seated, counting notes (waist up) | 90 px |
| 13 | `agent` | KavachPay | the "agent": an office man in a jacket and hat carrying a chit | 6-frame walk, and standing with the chit held out | 200 px |
| 14 | `runner` | KavachPay | the agent's two runners: messenger boys | 6-frame walk, and standing | 160 px |
| 15 | `peon` | KavachPay | the bank peon by the strong room, kurta and cap | seated on a stool, patient, hands on knees | 165 px |
| 16 | `bench.0` | KavachPay | a woman in a sari waiting, a passbook in hand | standing | 195 px |
| 17 | `bench.1` | KavachPay | a man on the waiting bench reading a newspaper | seated (bench is painted) | 157 px |
| 18 | `walk.c` | KavachPay | a customer crossing the hall in a kurta | 6-frame walk | 250 px |

The inspector, the manager and the teller (rows 10–12) sit behind glass or a grille, so they are painted into the scene layer itself, not placed as cut-outs. Paint them in the same hand. The silhouettes in FleetRight's lit windows stay code-drawn as flat ink shapes, so they need no art. Scenes 5 and 6 (BharatTerminal, NeuroFin) will add 3–4 figures once their scenes are fixed.

## How they plug in (for whoever integrates the art)
Add a `figures` block to the scene's variant in `public/scenes/<scene>/manifest.json`. Paths are relative to the scene folder.

```json
"figures": {
  "clerk.A1": { "src": "figures/clerk-a1.webp" },
  "queue.3":  { "src": "figures/office-man-walk.webp", "frames": 6 },
  "agent":    { "src": "figures/agent-walk.webp", "frames": 6, "foot": [0.5, 0.98] }
}
```

The site looks a figure up by its key: a person in the scene's `anchors.people` uses its `fig` field, or its role if there is no `fig`. KavachPay's agent and runners and FleetRight's guests use the keys in the table.
- `frames` is the number of walk frames in the strip.
- `foot` is where the feet touch, as a share of one frame (default bottom centre).
- `face` is set to `-1` if a figure was painted facing left.

A figure with no entry keeps its code-drawn placeholder, so art can arrive one figure at a time.

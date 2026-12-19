# CAST: every person on the site, for the illustrations

Measured on this branch (window.__census, production build, tier High): heights are on screen, in CSS px, feet to the top of the
head (hat included), at 1440 × 900 and 390 × 844. "Off" means that person is out of frame at 390. Facing: R = toward screen right.
Clickable people are buttons (the cue is light and framing; see the pipeline below). Everyone else is background.
Only ARTC has its 2026 story so far. For the other rooms, the 2026 casts below are proposals: Neel approves each room's Story 2 subject
first [DRAFT]. The street and the tram exist only in 1950 (Then / Now flips rooms, not the ride).

## Reusable types

Art file per pose: `art/cast/<type>/<pose>.png`. A "person" is one face and body; recolouring the clothing (masks) gives each
person 2–3 looks, so one type covers a crowd without clones. Export size = 2 × the type's largest on-screen height.

### 1950 types
| type | costume | poses (2–4) | people | largest on screen | used in |
|---|---|---|---|---|---|
| `jobber-kurta` | white or ivory kurta, dhoti or pyjama, Gandhi cap optional | stand · shout with hand signal raised · walk · write on pad | 8 | 310 | ring, street, FleetRight, NeuroFin |
| `broker-jacket` | dark bandhgala or black suit, Parsi cap, pheta or bare head | stand · hand signal raised · walk · read paper | 6 | 295 | ring, street, FleetRight, KavachPay |
| `clerk-shirt` | half-sleeve shirt, trousers, pencil behind ear | sit writing · sit buried in slips · stand chalking or handing over | 5 | 307 (seated) | ARTC counters, ring bench and board, InferScale, KavachPay |
| `pedestrian-shirt` | full-sleeve shirt, trousers, sandals | stand · walk · read newspaper | 4 | 367 | street, ARTC queue, FleetRight, NeuroFin |
| `woman-sari` | cotton sari, blouse, bag or bundle | stand · walk · hold bag · hand over | 4 | 200 | street, tram, ARTC queue, FleetRight, KavachPay |
| `boy` | short kurta or shirt and shorts (errand, telegraph and copy boys) | stand · walk/run · carry tray or slip | 3 | 245 | street, ARTC, InferScale, KavachPay, NeuroFin (child) |
| `conductor` | khaki tunic and cap, ticket bag, punch | lean out gripping the pole · stand punching a ticket | 1 | 139 | tram |
| `newsvendor` | kurta, at the kiosk | read paper · hold a paper out | 1 | 227 | ARTC kiosk |
| `investigator` | fedora, long coat, case file, lamp (art/investigator/, his own brief) | stand · raise the lamp · open the notebook · walk | 1 | 150 street, 83 ARTC | everywhere |

### 2026 types (ARTC built; the rest follow the approved subjects)
| type | costume | poses (2–4) | people | largest on screen | used in |
|---|---|---|---|---|---|
| `office-worker` | shirt or kurti, lanyard, laptop bag | stand on phone · walk · look up | 3 | 161 (390) | ARTC, others as proposed |
| `rider` | delivery jacket (no brand), helmet, insulated box | stand with phone · sit on scooter · hand over the bag | 3 | 145 | ARTC |
| `kitchen-staff` | T-shirt, apron, cap | stand at counter · hand over a parcel · cook (back turned) | 3 | 76 | ARTC kitchens |
| `stall-keeper` | T-shirt, phone | stand on phone · hand over | 1 | 227 | ARTC kiosk (recharge stall) |
| `young-kurti` | kurti, jeans, sling bag | walk · stand | 2 | 86 | ARTC street |

## By scene

### Street (1950; seen during the ride and at every stop)
| who | type | clickable | poses | 1440 | 390 | faces |
|---|---|---|---|---|---|---|
| 7 pavement walkers (2 shirts, sari, jacket, boy, kurta, +1) | pedestrian, woman-sari, broker-jacket, boy, jobber-kurta | no | walk | 137–142 | 40–42 | mixed |
| passer-by, clerk, newsboy, runner (at the stops) | jobber-kurta, pedestrian-shirt ×2, boy | no | stand · walk | 127–147 | 37–48 | L |
| the Investigator (saloon, then the building's door) | investigator | yes (in rooms) | stand · walk | 150 | 50 | R |

### Tram (1950)
| who | type | clickable | poses | 1440 | 390 | faces |
|---|---|---|---|---|---|---|
| conductor on the open platform | conductor | no | lean out gripping the pole | 139 | 41 | R |
| standing passenger on the strap | broker-jacket | no | hold strap (`broker-jacket/strap`) | 150 | 49 | R |
| passengers in the windows (sari, man in topi) | woman-sari, broker-jacket | no | stand · read | 134–147 | 44–48 | R |

Note: at 390 the street people are 40–50 px tall; the art must read at that size (clear silhouette, one flat fill per garment).

### ARTC, telegraph office (1950)
| who | type | clickable | poses | 1440 | 390 | faces |
|---|---|---|---|---|---|---|
| counter clerks A1, A2 (buried in slips when stalled), A3 | clerk-shirt | no | sit writing · sit buried | 64–76 | 54–56 | R, L, L |
| A2's queue: woman with bag, man in kurta, man reading | woman-sari, jobber-kurta, pedestrian-shirt | yes (3) | stand · hold bag · read · hand over | 66–79 | 54–69 | L |
| routing boy | boy | no | stand · run with carbon copy | 77 | 81 | L |
| runners | boy | no | walk with tray · walk | 73–79 | 67–92 | R, L |
| passer-by | broker-jacket | no | walk | 90 | off | L |
| newsvendor at the kiosk (in front of it or beside it, never behind) | newsvendor | no | read · hold paper out | 227 | 117 | L |
| the Investigator | investigator | yes | stand · raise lamp · notebook | 83 | 70 | R |

### ARTC (2026)
| who | type | clickable | poses | 1440 | 390 | faces |
|---|---|---|---|---|---|---|
| kitchen staff at the three counters | kitchen-staff | no | stand at counter · hand over | 64–76 | 54–56 | R, L, L |
| riders waiting at the slow kitchen | rider | yes (3) | stand with phone · stand | 68–80 | 56–70 | L |
| the office worker who ordered twice | office-worker | no | stand on phone | 138 | 161 | L |
| stall-keeper (recharge stall) | stall-keeper | no | stand on phone | 227 | 117 | L |
| rider on the scooter | rider | no | sit on scooter | 145 | 103 | R |
| passer-by | young-kurti | no | walk | 86 | off | R |
| the Investigator | investigator | yes | as 1950 | 83 | 70 | R |

### InferScale, newsroom (1950) · 2026 proposed: a newsroom with screens, same three
| who | type | clickable | poses | 1440 | 390 | faces |
|---|---|---|---|---|---|---|
| teleprinter operator | clerk-shirt (2026: office-worker) | no | sit typing | 155 | 70 | R |
| sub-editor reading the first line | broker-jacket (2026: office-worker) | no | read · look up | 207 | 93 | L |
| copy boy | boy (2026: young-kurti or rider) | no | walk with copy | 228 | 99 | R |

### FleetRight, hotel (1950) · 2026 proposed: office workers and travellers with wheeled bags
| who | type | clickable | poses | 1440 | 390 | faces |
|---|---|---|---|---|---|---|
| travellers asking for a room (jacket, sari, with bag) | broker-jacket, woman-sari, pedestrian-shirt | yes (3) | stand · walk · hold bag | 145–157 | 40–44 | L |
| guests walking up the street | jobber-kurta, pedestrian-shirt | yes (walking up, waiting at the door) | walk · stand | 142–157 | 40–41 | L |
| guests in the windows (rooms filling) | all 1950 types, upper body in the window | no | stand | 77–86 | 22 | L |
| manager at reception, inspector | broker-jacket, pedestrian-shirt | no | read · stamp | 147–151 | 38–42 | L |

Note: the window guests are 22 px at 390. Use one simple standing silhouette per type here, not detail.

### KavachPay, bank (1950) · 2026 proposed: a bank counter and the agent's runners as office workers
| who | type | clickable | poses | 1440 | 390 | faces |
|---|---|---|---|---|---|---|
| the agent (queue, first) | broker-jacket | yes | stand · hand chit through the window | 295 | 173 | R |
| runner 1, runner 2 | boy | yes (2) | stand · walk · watch | 220–245 | 125–155 | R, L |
| teller in the cage | jobber-kurta | no | sit · pay out · stamp the receipt | 166 | 72 | L |
| clerk behind the cage | broker-jacket | no | sit writing | 94 | off | R |
| customer, passer-by | woman-sari, jobber-kurta | no | stand · walk | 200–258 | 90 | L |

### BharatTerminal, trading ring (1950) · 2026 proposed: a dealing room (office workers at screens)
| who | type | clickable | poses | 1440 | 390 | faces |
|---|---|---|---|---|---|---|
| 24 brokers, three of them key brokers (pheta and jacket; mustard kurta and Gandhi cap; green shirt and felt hat) | jobber-kurta, broker-jacket, pedestrian-shirt | yes (all on screen; key three lit) | stand · shout with signal · walk · handshake | 164–292 | 62–96 | mixed |
| 3 jobbers at their pitches | jobber-kurta (one broker-jacket, Parsi cap) | no | stand · quote back with signal · write on pad | 192–247 | 67–79 | mixed |
| 2 cloth dealers (hands under a cloth) | jobber-kurta, pedestrian-shirt | no | stand, hands under cloth | 200–218 | 75–77 | facing each other |
| 3 at the kerb door, quiet | jobber-kurta, broker-jacket | no | stand · talk | 175–203 | 64–85 | mixed |
| 2 bench clerks | clerk-shirt | no | sit writing in the red book | 307–310 | 101–102 | R |
| board clerk | clerk-shirt | no | stand chalking | — | — | R |
| errand boy crossing | boy | no | walk | — | — | R |

The ring needs the most variety: 8 jobber-kurta people × 3 recolours + 6 broker-jacket × 2 + 4 pedestrian-shirt × 2 gives 44 distinct
looks for ~33 on screen.

### NeuroFin, merchant's shop (1950) · 2026 proposed: a kirana shop with a phone-payment counter
| who | type | clickable | poses | 1440 | 390 | faces |
|---|---|---|---|---|---|---|
| merchant at the register | jobber-kurta (2026: stall-keeper) | no | stand · sort coins | 399 | 225 | R |
| two customers | pedestrian-shirt, broker-jacket (2026: office-worker) | no | stand · pay | 367 | 207 | L, R |
| two children passing | boy (2026: young-kurti) | no | walk | 379 | off | L |

## Totals
1950: 9 types, 33 people (incl. the Investigator), 2–4 poses each, about 90 pose drawings.
2026: 5 types, 12 people, about 30 pose drawings (ARTC alone needs 4 types, 10 people, about 12 drawings).

## The pipeline (what the art must be)
- One PNG per pose, whole body, upright, feet on the ground line, on flat grey #808080 (no shadow, no floor, no gradient).
  `art/cast/<type>/<pose>.png`, any size above 2 × the type's largest on-screen height. Loose items (a cloth end, a paper) as
  separate PNGs in `art/cast/<type>/loose/`, hanging from their top.
- Recolourable clothing painted pale (white or a light tint), each garment in one flat colour plus its ink and hatching: the masks
  are made from those colours (type.json `regions`), and the person's colour is multiplied in.
- Run `node scripts/cast-art.mjs <type>`; it writes `public/cast/<type>/` (WebP and AVIF at 2× and 1×, masks, manifest.json).
- Placeholder: `node scripts/cast-placeholder.mjs` then `node scripts/cast-art.mjs placeholder`; see it with `?cast=placeholder#bharatterminal`.

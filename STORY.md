# Story

The whole site is one movie. **The Investigator** is its hero, and the visitor is his partner. All words here are [DRAFT] (COPY_REVIEW.md).

## Him
Never named. Face in shadow, two small points of light for eyes. Fedora, long coat, pocket watch, hand lamp, red ledger. Calm, dry, kind to people who will never know he helped.
**His rules.** (1) Time stops only when he clicks the watch, and only for one minute. (2) He changes one small thing at a time, never pushes anything big. (3) He never explains. (4) He never takes credit; he writes it in the ledger. (5) What he moves was always the real reason. (6) Only the visitor can see him.

## The opening: "10:31" (58.4 s of film, one continuous shot, `?film=second`; the wait for the visitor is not counted)
| Time | Part | What we know at the end of it |
|---|---|---|
| 0-3 | **The drop.** Bombay upside down in a hanging raindrop: the picture that is there while the film loads. When the film is ready, it falls. | It is raining, and something is about to happen. |
| 3-11 | **The rush.** Low and fast up the street: cart, bicycle, bus, taxi, tram, trains, the painter on his hoarding, 10:31 on the clock. | Six things are about to go wrong at one crossing. |
| 11-14 | **Click.** Everything stops an inch from impact. His shoes. The watch: one minute. | He stopped it. |
| 14-34 | **Five small moves**, his lamp showing the fault inside each. | What was really wrong. |
| 34-43 | **It fails.** The watch cracks, a glimpse of 2026, the cart too far away. He looks at us. "You're not frozen. Hold it." | We are in this too. |
| 43-51 | **The payoff**, one chain. | Every move was the reason. |
| 51-60 | **The title.** "Nobody noticed." Six ticks. "Except you." The wet cloth falls from the hoarding; the painter makes the one stroke that was missing. The rupee, to us: its dial at 10.31 becomes the hero's clock. | Whose site this is. |

### Setup and payoff
He goes round the crossing once, clockwise, so nobody loses their way (your list had the bus second; from the lane it is the farthest point, and a zigzag hid where things were). The payoff keeps your order.
| # | Vehicle, project | What we see is wrong | The lamp shows | His move | Payoff |
|---|---|---|---|---|---|
| 1 | Telegraph man's bicycle, **ARTC** | He is under the falling bus. The one way out, a side lane, is blocked by a fallen umbrella | the lane behind it is empty | lifts the umbrella away and holds it over a soaked clerk | he swerves into the open lane |
| 2 | Taxi, **KavachPay** | Racing in, driver asleep at the pedal, meter running | the meter's wheels, and a stop pin nobody reached | turns the meter up to its limit | it clicks to LIMIT and the taxi stops dead |
| 3 | Two trains, one bridge, **InferScale** | The long goods train has the signal; the short one is alongside | the wire from lever to signal | pulls the lever: long waits, short goes | the short train is across and gone |
| 4 | Tram, **BharatTerminal** | Its feed is failing: sparks at the wire, lamps flickering, still being driven | the broken current in the pole | lifts the pole off the wire | lights out; it rolls to rest an inch away. No feed, no guess |
| 5 | Double-decker, **FleetRight** | Packed below, nobody above, tipping | the bent springs under the full side | unhooks the chain across the stairs | people climb, and the bus comes down a notch for each one, until it is level |
| 6 | Mango cart, **NeuroFin** | All the mangoes in one basket; it leans and runs away | three baskets, one overfull | moves one mango to the right basket | runs straight through the middle of it all |

On the way: he slides a man's lost spectacles from forehead to nose, puts a dropped membership card back in its owner's pocket, and leans in to hear two frozen brokers gossip.

**The visitor.** Drops near the cursor move from the click on. Held (mouse, finger or Space): time holds, he runs. Not pressed in 2 s: he jams the watch with a rupee and only just makes it. Let go early: time slips, he still makes it. Nobody can fail, and Skip is there throughout.
**Coming back.** The next time, the rain says "You came back. Hold it.", the sun comes through it, and the hat the wind took last time is on the street dog.

### The junction
![Before and after](art/film-second/junction.jpg)

Made from the numbers the film uses (`public/film/second/map.js`); `node scripts/second-map.mjs clash` checks that no two solids ever touch. Closest gaps: bus to the telegraph man's cap 3 to 9 cm at the freeze; tram to bus 15 cm; cart between taxi and bus **7 cm** (the last and closest).
We always look north: taxi left, bus right, bridge ahead, hoarding above it.

### Period checks (honest)
| Thing | Modelled on | Checked? |
|---|---|---|
| Bus | British half-cab double-decker of the 1940s-50s (AEC Regent / Leyland Titan type) | Double-deckers in Bombay from 1937, 242 by 1947: [Wikipedia, BEST](https://en.wikipedia.com/wiki/BEST_Bus), [Autocar India](https://www.autocarindia.com/auto-features/75-years-on-the-8216double8217-348587). Open rear platform with a chain: **not confirmed for Bombay** |
| Taxi | small 1950s saloon of the Fiat 1100 kind, black and yellow | Fiat 1100 made under a 1952 licence; Hillman Minx, Austin A40, Morris Minor before it: [Autocar India](https://www.autocarindia.com/auto-features-amp/remembering-the-iconic-padmini-taxi-with-one-last-drive-429723). Meter on the outside: **not confirmed** |
| Tram | single-deck electric car with a trolley pole | Electric from 1907, closed 31 March 1964: [Live History India](https://www.livehistoryindia.com/story/amazing-india/bombays-tryst-with-trams/). Colours and sizes: **not confirmed** |
| Short train | electric suburban coaches | Electric local trains from 3 February 1925: [Free Press Journal](https://www.freepressjournal.in/mumbai/mumbais-iconic-local-trains-complete-100-years-first-emu-ran-between-csmt-kurla-on-feb-3-1925) |
| Signal | semaphore worked by lever and wire | general practice, **not checked for this line** |
| Telegraph man | khaki, cap, black roadster bicycle, a grown man | bicycle messengers: general practice; uniform **not confirmed** |
No auto-rickshaws. No real operator's name or badge on anything.

## The six cases
Each room opens on the thing he touched. ARTC: the message that found another way. InferScale: the short one first. FleetRight: how many rooms are just enough. KavachPay: the limit that held. BharatTerminal: the empty row nobody guessed at. NeuroFin: where each rupee went. In each he is met once, and helps once.

## The finale
Case closed: the same junction in the evening, dry, the hoarding lit. He shuts the ledger with one line left blank, and it is the visitor's: the poster their visit made. He clicks the watch, and this time he is the one who stays still.

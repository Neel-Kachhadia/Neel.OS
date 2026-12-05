# Copy review

These are all the strings on the site that still carry a DRAFT badge. Reply with each id and either **OK** or your new text. For example:

```
artc.question: Who stalled / request #4,812?
artc.headline: OK
```

Once you reply, I'll apply your edits and remove every badge.

Text in `{braces}` is a figure quoted verbatim from a README; it can be moved or dropped but not reworded, and the build checks it. Limits are what the layout holds at 390 px without crowding.

Layer 1 (headline, sentence, cards, controls, live line) now uses plain words. The technical label sits on a smaller line under it, for example "the slowest 1 in 100" with "p99 latency" below.

## Hero (the poster)

| id | current text | limit |
|---|---|---|
| hero.summary | Neel Kachhadia, a B.Tech student in Mumbai (2024–2028), builds low-latency systems and payment software. Six projects below; every figure links to the line it came from. | 180 |
| hero.tagline | Six cases where milliseconds and money matter | 48 |
| links.confirm | Confirm: email neel1234kachhadia@gmail.com · résumé /resume (PDF from June 2026) · LinkedIn: the résumé has /in/neel-kachhadia, the site /in/neelkachhadia; which is right? | — |

## Case No. 1 · ARTC

Each question line holds 16 characters. It is lettered on the case's sign, and a longer line shrinks the lettering.

| id | current text | limit |
|---|---|---|
| artc.question | Who held up / request #4,812? | 2 lines × 16 |
| artc.headline | Traffic that routes around trouble | 36 (3–5 words) |
| artc.sentence | When one server stalls, ARTC sends a backup request to another and keeps whichever answer arrives first. | 130 |
| artc.caption | Time on screen is compressed so that 1 ms and 154 ms both fit. Healthy counters answer on the timing of the one-hour run; the stalled counter replays the one exploratory trial. | 280 |
| artc.live.healthy | All three counters healthy. Slips are answered as they arrive. | 180 |
| artc.live.stalledCopies | A2 stalled. A slip that waits too long is copied down the tube to another counter; the first answer back is used. | 180 |
| artc.live.stalledNoCopies | A2 stalled, no copies. Every slip sent to A2 waits in the pile. | 180 |
| artc.verdict.1 | Counter A2 held up request #4,812. | 90 |
| artc.verdict.2 | A copy sent to A3 answered first. | 90 |

## Case No. 2 · InferScale

| id | current text | limit |
|---|---|---|
| inferscale.question | The case of the / late first word | 2 lines × 16 |
| inferscale.headline | First word sooner, at a cost | 36 |
| inferscale.sentence | InferScale decides which AI request the GPU serves next; one policy starts answers sooner but finishes fewer of them. | 130 |
| inferscale.caption | Time on screen is compressed. The queue follows each policy's rule and turns away that policy's measured share of requests; the machine prints at one speed in both, so the measured drop in output shows only in the figures. Measured on {TinyLlama-1.1B Chat Q4_K_M and an RTX 4060 Laptop GPU}. | 280 (now 289: please shorten) |
| inferscale.live.fifo | In order. Every request waits its turn, so a chat request can sit behind a long batch job. | 180 |
| inferscale.live.sawds | Chat first. Chat requests go ahead of batch jobs in the queue, and more requests are turned away. | 180 |
| inferscale.verdict.1 | Putting chat first got the first word out sooner. | 90 |
| inferscale.verdict.2 | The price: less printed, more turned away. Serving in order stays the default. | 90 |

## Case No. 3 · FleetRight

| id | current text | limit |
|---|---|---|
| fleetright.question | How many rooms / is just enough? | 2 lines × 16 |
| fleetright.headline | Just enough servers, checked twice | 36 |
| fleetright.sentence | FleetRight plans how many servers a service needs, and a separate checker refuses any plan that breaks the rules. | 130 |
| fleetright.caption | Time on screen is compressed. Rooms take a while to open, as servers do: "{startup, readiness and node activation take tens of seconds}". Against reactive baselines the README finds FleetRight {often cheaper but frequently by taking more SLO-violation windows}. {It has never run in production and its cost figures are synthetic.} | 280 (now 324: please shorten) |
| fleetright.live.steady | The plan holds: enough rooms for the crowd, in both wings, with spare to lose any one floor. | 180 |
| fleetright.live.more | The crowd grew, so the desk planned more rooms. New rooms take a while to open, so some guests wait outside until they do. | 180 |
| fleetright.live.fewer | The crowd thinned, so the desk planned fewer rooms. Rooms it no longer needs close once their guests have left. | 180 |
| fleetright.live.floorOut | Floor 3 is closed. Its guests moved into spare rooms on the other floors, and the desk opens new spare there. | 180 |
| fleetright.live.floorBack | Floor 3 is open again. The desk spreads the plan back over all four floors, and rooms it no longer needs close once empty. | 180 |
| fleetright.live.refused-beds | A bad plan was slipped in: too few beds for the crowd. The inspector refused it, and the lodge keeps the last plan that passed. | 180 |
| fleetright.live.refused-n1 | A bad plan was slipped in: no spare, so closing any floor would leave guests without beds. The inspector refused it, and the lodge keeps the last plan that passed. | 180 |
| fleetright.live.refused-wings | A bad plan was slipped in: every room in one wing. The inspector refused it, and the lodge keeps the last plan that passed. | 180 |
| fleetright.verdict.1 | Just enough: the crowd, plus the spare to lose any one floor. | 90 |
| fleetright.verdict.2 | And the inspector checks every plan before a room opens. | 90 |

## Case No. 4 · KavachPay

The simulation line "What the README guarantees is below." is approved and not listed.

| id | current text | limit |
|---|---|---|
| kavachpay.question | The overspending / agent | 2 lines × 16 |
| kavachpay.headline | Spending only what was signed for | 36 |
| kavachpay.sentence | KavachPay lets AI agents spend only inside signed limits, and every decision comes with a signed receipt. | 130 |
| kavachpay.caption | Time on screen is compressed and the amounts are made up: here the limit rolls over a few seconds; KavachPay's limits roll per {TRANSACTION, DAILY, WEEKLY, or MONTHLY} interval. "Check, then pay" shows the problem the README says KavachPay solves, the {multi-agent double-spend vulnerability}. The README gives no load-test figure, so nothing here is measured. | 280 (now 356: please shorten) |
| kavachpay.live.steady | Reserve first. Each chit holds its amount against the limit before it is paid, so the dial can reach the red line but never pass it. Every decision is sealed on a receipt. | 180 |
| kavachpay.live.naive | Check, then pay. One chit at a time this looks the same: each checks what has been paid, then pays a moment later. Send a burst to see the gap. | 180 |
| kavachpay.live.burst-wall | A burst of chits arrived at once. Each held its amount in turn, and the ones that would pass the limit were refused at the limit. Nothing past the limit was paid. | 180 |
| kavachpay.live.burst-naive | A burst of chits arrived at once. Every chit checked the same balance before any was paid, so all of them paid and the dial is past the limit. This is the double spend that reserving first prevents. | 180 (now 198) |
| kavachpay.live.burst-full | A burst arrived while the limit was already used, so every chit was refused. The limit rolls over in a few seconds; then the burst is ready again. | 180 |
| kavachpay.live.stepup | A chit over the automatic cap went to a person to confirm first; only then does the teller decide it. | 180 |
| kavachpay.live.revoked | The mandate is revoked. Held reservations were released, and every chit after it is refused, from the agent and from both runners. | 180 |
| kavachpay.live.restored | The mandate is signed again, and chits are decided against the limit as before. | 180 |
| kavachpay.verdict.1 | The agent could spend only what its mandate allowed: chits that arrive together are held one at a time, so none is paid past the limit. | 90 (now 135) |
| kavachpay.verdict.2 | And every decision, yes or no, is sealed on a receipt. | 90 |

## Case No. 5 · BharatTerminal (case file; its scene comes next)

| id | current text | limit |
|---|---|---|
| bharatterminal.question | The vanishing / data | 2 lines × 16 |
| bharatterminal.sentence | BharatTerminal is a desktop research terminal for Indian markets that keeps your data and keys on your own machine. | 130 |

## Case No. 6 · NeuroFin (case file; its scene comes next)

| id | current text | limit |
|---|---|---|
| neurofin.question | Follow the / money | 2 lines × 16 |
| neurofin.sentence | NeuroFin sorts your spending, savings and goals and suggests what to do next. | 130 |
| neurofin.closed | NeuroFin follows the money by sorting each expense into its kind, and builds its budgeting, saving and goal advice on that. | 130 |

## Ending

| id | current text | limit |
|---|---|---|
| ending.note | Thank you for investigating. | 40 |

## Still open beyond copy
- Positioning, role and bio in your words. The hero summary above is the only one on the site.
- Three résumé lines have no source and stay marked CHECK on /resume. Please fix them in the résumé.

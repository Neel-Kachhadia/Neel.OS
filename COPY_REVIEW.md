# Copy review: done (C4, 2026-12-06)

Neel reviewed every string below: each is either OK as written or replaced with his text, and every DRAFT badge is gone from the site. tests/copy.spec.ts fails if a DRAFT badge or [DRAFT] marker is rendered, checks every string against its limit (every live state included), and checks at 390 and 1440 that limited lines stay inside their boxes and each case question line holds on one line.

Text in `{braces}` is a figure quoted verbatim from a README (the build checks it). Limits are what the layout holds at 390 px.

Still open: the résumé PDF (hidden until Neel supplies a new one) and the three résumé lines marked CHECK on /resume, which Neel fixes in the résumé itself.

## Hero (the poster)

| id | current text | limit |
|---|---|---|
| hero.summary | Neel Kachhadia, a B.Tech student in Mumbai (2024–2028), builds backends that stay correct under load: schedulers, payment limits, market data. Every figure links to its source. **Moved (Neel, 2026-12-10, branch hero-credits): no longer on the poster; it is the site's meta description and share text (/, every section URL, /ledger) and the first paragraph of /ledger.** | 180 |
| hero.tagline | Six cases where milliseconds and money matter | 48 |
| links.confirm | Email neel1234kachhadia@gmail.com · résumé is the /resume web page; the PDF stays hidden until Neel supplies a new one · LinkedIn /in/neelkachhadia | — |

## Case No. 1 · ARTC

Each question line holds 16 characters. It is lettered on the case's sign, and a longer line shrinks the lettering.

| id | current text | limit |
|---|---|---|
| artc.question | Who held up / request #4,812? | 2 lines × 16 |
| artc.headline | Traffic that routes around trouble | 36 (3–5 words) |
| artc.sentence | When one server stalls, ARTC sends a backup request to another and keeps whichever answer arrives first. | 130 |
| artc.caption | Time on screen is compressed so that 1 ms and 154 ms both fit. Healthy counters answer on the timing of the one-hour run; the stalled counter replays the one exploratory trial. | 280 |
| artc.live.healthy | All three counters healthy. Slips are answered as they arrive. | 180 |
| artc.live.stalledCopies | A2 stalled. A slip that waits too long gets a carbon copy, and the boy carries it to another counter; the first answer back is used. [DRAFT] (J12: the boy carries the copy, as the scene shows) | 180 |
| artc.live.stalledNoCopies | A2 stalled, no copies. Every slip sent to A2 waits in the pile. | 180 |
| artc.verdict.1 | Counter A2 held up request #4,812. | 90 |
| artc.verdict.2 | A copy sent to A3 answered first. | 90 |

**The queue you can call on** (living rooms, step 2, 2026-12-11: content/artc.ts `cast`; all [DRAFT]. The scene follows the room's controls (in the case file): A2 healthy, A2 stalled with copies on, A2 stalled with copies off. No figures in it.)

| id | current text |
|---|---|
| artc.cast.group (the queue's group name) | [DRAFT] The queue at counter A2: pick someone to hand in a telegram form |
| artc.cast.label (each person's button) | [DRAFT] Person {n} of {total} in the queue: hand in a form |
| artc.cast.start (announced) | [DRAFT] A form is handed in at counter A2. |
| artc.cast.lines.healthy (the three still frames, A2 healthy) | [DRAFT] The form goes on A2’s sill. / A2’s clerk takes it and sends it at once. / Sent: the next in the queue steps up. |
| artc.cast.lines.hedged (A2 stalled, copies on) | [DRAFT] The form goes on A2’s sill, but A2 is stalled. / The routing boy makes a carbon copy and runs it to A3. / A3 sends it first; A2’s copy goes on the spike. |
| artc.cast.lines.waits (A2 stalled, copies off) | [DRAFT] The form goes on A2’s sill, but A2 is stalled. / Copies are off, so nobody takes it anywhere else. / It waits in A2’s pile until A2 recovers. |
| artc.cast.captions.healthy | [DRAFT] All three counters are healthy: A2 sent the form as soon as it came in. |
| artc.cast.captions.hedged | [DRAFT] A2 was stalled, so a copy went to A3, which sent it first; A2’s copy was cancelled on the spike. That is hedging. |
| artc.cast.captions.waits | [DRAFT] A2 is stalled and copies are off: the form waits in A2’s pile. Turn copies on to see it routed round. |
| sign.artc (the hoarding on the exchange's roof, painted; also in the room's alt text) | [DRAFT] TELEGRAMS · TRUNK CALLS / DAY & NIGHT |
| artc.cast.link | [DRAFT] How it works ↓ |

**Then / Now: Story 2, Mumbai today** (two-stories, 2026-12-15: content/artc.ts `now`, painted in mockups/dalal.html; all [DRAFT]. The README's terms: a backup request after a wait ("bounded hedging"), the first answer kept, the other cancelled best effort ("Cancellation is best effort."). No real brands; the kitchens' names are invented.)

| id | current text |
|---|---|
| artc.now.then (announced on turning back) | [DRAFT] 1950s Bombay: the Central Telegraph Exchange, a queue at counter A2. |
| artc.now.now (announced on turning) | [DRAFT] Mumbai today: the same building is a row of food kitchens. One office worker ordered the same meal from two apps because one kitchen was slow; the first rider to arrive wins, and the other order is cancelled if it can be. |
| note.artc (handwritten, taped to the street light) | [DRAFT] Ask twice, keep the first answer. |
| stall.artc (lettered on today's kiosk, replacing समाचार · NEWS; a phone-recharge and snacks stall, no brands) | [DRAFT] रिचार्ज · RECHARGE |
| slip.artc (pinned in A2's window) | [DRAFT] CANCEL / if it can be |
| sign.artc.now (the building and the hoarding) | [DRAFT] EXCHANGE KITCHENS / रसोई घर · HOT MEALS · DELIVERED / DAY & NIGHT |
| sign.artc.now (the three kitchens, invented) | [DRAFT] TIFFIN HOUSE (A1) · TAWA CORNER (A2, the slow one) · THALI POINT (A3) |

**The Investigator** (content/artc.ts `investigator`; [DRAFT]; one figure through part(): artc.trial.hedged "9.063 ms", shown with its class "one exploratory trial")

| id | current text |
|---|---|
| artc.investigator.label | [DRAFT] The Investigator: open his notebook |
| artc.investigator.finding | [DRAFT] With A2 slowed, a copy sent after a short wait kept the slowest requests (p99) to 9.063 ms. · one exploratory trial |
| artc.investigator.link | [DRAFT] Read the case file ↓ |

## Case No. 2 · InferScale

| id | current text | limit |
|---|---|---|
| inferscale.question | The case of the / late first word | 2 lines × 16 |
| inferscale.headline | First word sooner, at a cost | 36 |
| inferscale.sentence | InferScale decides which AI request the GPU serves next; one policy starts answers sooner but finishes fewer of them. | 130 |
| inferscale.caption | Time on screen is compressed. Each policy orders the queue by its own rule and turns away its measured share of requests. Print speed is the same in both, so the measured drop in output shows only in the figures. Measured on {TinyLlama-1.1B Chat Q4_K_M and an RTX 4060 Laptop GPU}. | 280 |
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
| fleetright.caption | Rooms open slowly, as servers do: "{startup, readiness and node activation take tens of seconds}". Against reactive baselines it is {often cheaper but frequently by taking more SLO-violation windows}. {It has never run in production and its cost figures are synthetic.} | 280 |
| fleetright.live.steady | The plan holds: enough rooms for the crowd, in both wings, with spare to lose any one floor. | 180 |
| fleetright.live.more | The crowd grew, so the desk planned more rooms. New rooms take a while to open, so some guests wait outside until they do. | 180 |
| fleetright.live.fewer | The crowd thinned, so the desk planned fewer rooms. Rooms it no longer needs close once their guests have left. | 180 |
| fleetright.live.floorOut | Floor 3 is closed. Its guests moved into spare rooms on the other floors, and the desk opens new spare there. | 180 |
| fleetright.live.floorBack | Floor 3 is open again. The desk spreads the plan back over all four floors, and rooms it no longer needs close once empty. | 180 |
| fleetright.live.refused-beds | The inspector was handed a wrong plan: too few beds for the crowd. He refused it, and the lodge keeps the last plan that passed. | 180 |
| fleetright.live.refused-n1 | The inspector was handed a wrong plan: no spare, so closing any floor would leave guests without beds. He refused it, and the lodge keeps the last plan that passed. | 180 |
| fleetright.live.refused-wings | The inspector was handed a wrong plan: every room in one wing. He refused it, and the lodge keeps the last plan that passed. | 180 |
| fleetright.verdict.1 | Just enough: the crowd, plus the spare to lose any one floor. | 90 |
| fleetright.verdict.2 | And the inspector checks every plan before a room opens. | 90 |

## Case No. 4 · KavachPay

The simulation line "What the README guarantees is below." is approved and not listed.

| id | current text | limit |
|---|---|---|
| kavachpay.question | The overspending / agent | 2 lines × 16 |
| kavachpay.headline | Spending only what was signed for | 36 |
| kavachpay.sentence | KavachPay lets AI agents spend only inside signed limits, and every decision comes with a signed receipt. | 130 |
| kavachpay.caption | Time is compressed and the amounts are made up; real limits roll per {TRANSACTION, DAILY, WEEKLY, or MONTHLY} interval. "Check, then pay" shows the {multi-agent double-spend vulnerability} KavachPay solves. The README gives no load-test figure, so nothing here is measured. | 280 |
| kavachpay.live.steady | Reserve first. Each chit holds its amount against the limit before it is paid, so the dial can reach the red line but never pass it. Every decision is sealed on a receipt. | 180 |
| kavachpay.live.naive | Check, then pay. One chit at a time this looks the same: each checks what has been paid, then pays a moment later. Send a burst to see the gap. | 180 |
| kavachpay.live.burst-wall | A burst of chits arrived at once. Each held its amount in turn, and the ones that would pass the limit were refused at the limit. Nothing past the limit was paid. | 180 |
| kavachpay.live.burst-naive | A burst arrived at once. Every chit checked the same balance before any was paid, so all paid and the dial passed the limit: the double spend that reserving first prevents. | 180 |
| kavachpay.live.burst-full | A burst arrived while the limit was already used, so every chit was refused. The limit rolls over in a few seconds; then the burst is ready again. | 180 |
| kavachpay.live.stepup | A chit over the automatic cap went to a person to confirm first; only then does the teller decide it. | 180 |
| kavachpay.live.revoked | The mandate is revoked. Held reservations were released, and every chit after it is refused, from the agent and from both runners. | 180 |
| kavachpay.live.restored | The mandate is signed again, and chits are decided against the limit as before. | 180 |
| kavachpay.verdict.1 | Chits that arrived together were held one at a time, so none was paid past the limit. | 90 |
| kavachpay.verdict.2 | And every decision, yes or no, is sealed on a receipt. | 90 |

| kavachpay.cast.group | [DRAFT] The queue at the cage: pick someone to hand in a chit | — |
| kavachpay.cast.label (each person's button) | [DRAFT] {who}, with a chit for {amount}: hand it in | — |
| kavachpay.cast.who | [DRAFT] The agent / Runner 1 / Runner 2 | — |
| kavachpay.cast.start (announced) | [DRAFT] {who} hands in a chit for {amount}. | — |
| kavachpay.cast.lines (still frames, per outcome) | [DRAFT] see content/kavachpay.ts (allow, naive, stepup, limit, runner, revoked) | — |
| kavachpay.cast.captions.allow | [DRAFT] {who}’s {amount} was held against the limit first, then paid, and the decision sealed on a receipt. | — |
| kavachpay.cast.captions.naive | [DRAFT] Paid after checking what was already paid. One chit alone looks the same; send a burst to see why KavachPay holds first. | — |
| kavachpay.cast.captions.stepup | [DRAFT] {amount} is over the automatic cap, so a person confirmed it before it was held and paid. | — |
| kavachpay.cast.captions.limit | [DRAFT] Refused at the limit: paying {amount} would pass what the mandate allows. Even a refusal gets a sealed receipt. | — |
| kavachpay.cast.captions.runner | [DRAFT] Refused: {amount} would pass this runner’s own limit, which sits inside the agent’s. | — |
| kavachpay.cast.captions.revoked | [DRAFT] The mandate is revoked, so the chit was refused at once, and the refusal sealed on a receipt. | — |
| kavachpay.cast.stamps (still frames) | [DRAFT] PAID / REFUSED | — |
| kavachpay.cast amounts (chit tags, invented) | [DRAFT] Rs. 400 (the agent) / Rs. 200 / Rs. 300 | — |
| sign.kavachpay (the hanging sign, painted; also in the alt text) | [DRAFT] KAVACH BANK · कवच बैंक / BANKING HOURS 10.30 TO 3.30 | — |
| fleetright.cast.group | [DRAFT] Travellers on the pavement: pick one to ask the desk for a room | — |
| fleetright.cast.label (each traveller's button) | [DRAFT] {who}: ask the desk for a room | — |
| fleetright.cast.who | [DRAFT] The traveller in the jacket / The traveller in the sari / The traveller with the bag | — |
| fleetright.cast.street (the guests the street sends up) | [DRAFT] The traveller {kind}, walking up the street / The traveller {kind}, waiting at the door; {kind}: in the kurta / in the shirt / in the sari / in the jacket | — |
| fleetright.cast.start (announced) | [DRAFT] {who} asks the desk for a room. | — |
| fleetright.cast.lines (still frames, per outcome) | [DRAFT] see content/fleetright.ts (key, opened, full) | — |
| fleetright.cast.captions.key | [DRAFT] A spare key was on the board, so {who} took it: the plan already had room for one more guest, and nothing new opened. | — |
| fleetright.cast.captions.opened | [DRAFT] The board was empty, so the desk planned {rooms} more: enough that every guest, the newcomer too, keeps a bed even if any one floor closes. The inspector checked the plan before it opened. | — |
| fleetright.cast.captions.full | [DRAFT] Every room is already planned, so there was nothing more to open: {who} waits for one to free up. | — |
| fleetright.cast.stamps (still frames) | [DRAFT] KEY / ROOM OPENED / NO ROOM | — |
| sign.fleetright (the hoarding, painted; also in the alt text if added) | [DRAFT] BOARDING & LODGING / ROOMS FOR TRAVELLERS | — |

## Case No. 5 · BharatTerminal

| id | current text | limit |
|---|---|---|
| bharatterminal.question | The vanishing / data | 2 lines × 16 |
| bharatterminal.headline | Missing data stays missing | 36 (3–5 words) |
| bharatterminal.sentence | BharatTerminal is a desktop research terminal for Indian markets that keeps your data and keys on your own machine. | 130 |
| bharatterminal.caption | [DRAFT] Time runs 6 times faster and every price is invented. The README keeps the latest NIFTY tick for {15–60 s} (here, the shortest) and an option chain for {15 s}. {BharatTerminal does not place live broker orders and is not financial advice.} | 280 |
| bharatterminal.live.live | [DRAFT] The feed is live. The top row is chalked up by hand from the ticks, and the other rows are fetched again before their time runs out. Every price here is invented. | 180 |
| bharatterminal.live.live-guess | Guessing is on, but nothing has run out yet: every price on the board still came from a source. | 180 |
| bharatterminal.live.cut-wait | [DRAFT] The feed is cut. The top row’s last prices stay up only until their time runs out; then the clerk wipes them off. | 180 |
| bharatterminal.live.cut-blank | [DRAFT] The feed is cut and its last prices have run out, so the top row is blank. Nothing is guessed in their place. | 180 |
| bharatterminal.live.cut-guess | The feed is cut and its last prices have run out. The board now shows guesses that look like prices, each stamped GUESSED. This is what BharatTerminal's rule forbids. | 180 |
| bharatterminal.live.limited-blank | [DRAFT] The exchange is refusing option-chain requests. The board’s other rows ran out and stay blank until a request succeeds. | 180 |
| bharatterminal.live.limited-guess | [DRAFT] The exchange is refusing option-chain requests. The board’s other rows ran out, and the board fills them with guesses, each stamped GUESSED. | 180 |
| bharatterminal.live.back | The feed is back. Prices from the simulated feed fill the blanks. | 180 |
| bharatterminal.live.back-guess | The feed is back. Prices from the simulated feed replace the guesses, which had drifted from them. | 180 |
| bharatterminal.verdict.1 | When the feed went quiet, the board went blank: no price was guessed. | 90 |
| bharatterminal.verdict.2 | Missing data stayed missing, and the keys never left the machine. | 90 |

**Tags in the scene** (shown under the lamp; the first line is the big one, `/` separates lines; 3 lines, ~32 characters each):

| id | current text |
|---|---|
| bharatterminal.tag.rule | {must not become plausible-looking values} / a price that has run out / is left blank |
| bharatterminal.tag.blank | Left blank / the price ran out / not guessed |
| bharatterminal.tag.guessed | Guessed / plausible-looking values / what the rule forbids |
| bharatterminal.tag.tick | {15–60 s} / each NIFTY tick is kept, / then dropped, not reprinted |
| bharatterminal.tag.cut | Feed cut / no new ticks / {15–60 s}, then gone |
| bharatterminal.tag.chain | {15 s} / the option chain is kept, / then fetched again |
| bharatterminal.tag.limited | Refused / the exchange {may rate-limit} / rows run out |
| bharatterminal.tag.keys | {remain on the user's machine} / keys locked in / {Windows Credential Manager / DPAPI} |

**Cards** (the big line is a README figure or a short heading; the label is one plain sentence, ~110 characters):

| id | current text |
|---|---|
| bharatterminal.card.1.heading | Left blank, not guessed |
| bharatterminal.card.1.label | when a price runs out and no new one comes, the board shows nothing rather than a price that looks right |
| bharatterminal.card.2.label | how long the latest NIFTY tick is kept before it is dropped |
| bharatterminal.card.3.label | how long a fetched option chain is kept before it is fetched again |
| bharatterminal.card.4.heading | Keys stay on your machine |
| bharatterminal.card.4.label | broker and API keys are kept in the operating system's own store, {not intended to be} passed through the interface |

**How it works** (term, then one or two plain sentences; each links its README line):

| id | current text |
|---|---|
| bharatterminal.how.feed | The feed: Live NIFTY prices arrive over one connection into a short-lived local cache. Here, the ticker machine. |
| bharatterminal.how.tick | Tick cache: The latest NIFTY tick is kept for {15–60 s}, then dropped; it is never shown again as if it were new. |
| bharatterminal.how.chain | Option chain: The option chain is fetched from the exchange and kept for {15 s}. If the next fetch fails, the rows run out and go blank. Here, the clock. |
| bharatterminal.how.failclosed | Fail closed: Missing or unverified data is shown as missing, never filled with a value that looks right. Here, the quote board. |
| bharatterminal.how.ratelimit | Rate limits: The exchange may refuse requests for a while; the rows then run out instead of showing old prices. |
| bharatterminal.how.localfirst | Local-first: Market data, analysis, credentials and saved state stay on your own machine. Here, the steel cupboard. |
| bharatterminal.how.creds | Credentials: Broker keys go into the operating system's credential store, not into files, the interface or messages between the parts. |
| bharatterminal.how.loopback | Loopback only: The terminal's own services listen only on the machine itself. |
| bharatterminal.how.history | History and alerts: A history database keeps past prices; a small local store keeps alerts. |
| bharatterminal.how.scope | Scope: A research terminal: it does not place orders and is not financial advice. |

**Lamp texts** (what each object shows under the lamp; also read out by screen readers and printed under "What the lamp shows"):

| id | current text |
|---|---|
| bharatterminal.lamp.quotes | The quote board, X-rayed: the back office behind it. One slot per price, each slip marked with how long it may be kept. When a slip runs out and no new one comes, its slot stays empty and the board shows nothing. Under "Guess a price", empty slots get a made-up slip, stamped GUESSED. |
| bharatterminal.lamp.ticker | The ticker machine, opened: its type wheel prints each NIFTY tick onto the tape, and each tick is marked with how long it may be kept. A tick past its time is torn off, never printed again. |
| bharatterminal.lamp.wallclock | The clock's movement: a wheel that turns once for each option-chain fetch. When the exchange refuses a fetch, the wheel runs down and the option rows go blank. |
| bharatterminal.lamp.almirah | The steel cupboard, X-rayed: three drawers for the three local stores (live prices, history, alerts) and a locked box for the broker keys. Nothing in it leaves the room. |

**Scenery: the trading ring** (bazaar-atmosphere, 2026-12-10; painted into the scene; all new, all [DRAFT]):

| where | current text |
|---|---|
| scene description (alt text) | [DRAFT] Painted trading hall of a Bombay share bazaar by day, seen from a gallery … (components/BharatTerminalRoom.tsx `ALT`; describes the ring, the jobbers, the one board clerk, the bench clerks with red books, the kerb traders, the bhav copy) |

No dates, trading hours or historical claims appear on any new sign. The handshake under a cloth (two brokers by the ring's far corner) is painted but not yet pointed to; it is a Phase 3 easter-egg candidate.

**The brokers you can call on** (living rooms, step 1, revised 2026-12-11 after Neel's review: every broker, a sauda slip; content/bharatterminal.ts `cast`; all [DRAFT]. {scrip} {side} {qty} are the visitor's order; {n} {total} the broker's place):

| id | current text |
|---|---|
| bharatterminal.cast.group (the brokers' group name) | [DRAFT] Brokers in the ring: pick one to give him an order |
| bharatterminal.cast.label (each broker's button) | [DRAFT] Broker {n} of {total}: give him an order |
| bharatterminal.cast.slip.title | [DRAFT] Sauda slip |
| bharatterminal.cast.slip.head / no (the printed head and its serial, a new four-digit number each slip) | [DRAFT] SAUDA · No. 4317 |
| bharatterminal.cast.slip.scrip / side / buy / sell / qty | [DRAFT] Scrip · Buy or sell · Buy · Sell · Quantity (shares) |
| bharatterminal.cast.slip.give / close | [DRAFT] Give the order · Close the slip (the × button's name) |
| bharatterminal.cast.slip.note | [DRAFT] For show: prices invented, nothing is traded. |
| bharatterminal.cast.start (announced) | [DRAFT] The broker reads your slip: {side} {qty} {scrip}. |
| bharatterminal.cast.frames (still frames, announced) | [DRAFT] He signals your order to the jobber: {side} {qty} {scrip}. · They shake on it, and the bench clerk enters it in his red book. · The board clerk chalks what the terminal is sent for {scrip}. |
| bharatterminal.cast.captions.feed | [DRAFT] Your {side} of {qty} {scrip} came through the feed, so the board moved (prices invented). |
| bharatterminal.cast.captions.sheet | [DRAFT] Your {side} of {qty} {scrip} came in on the exchange’s sheet at its next fetch, so the board moved (prices invented). |
| bharatterminal.cast.captions.sheet-cut | [DRAFT] The feed is cut, but {scrip} comes off the exchange’s sheet, which still arrives: your {side} of {qty} moved the board (prices invented). |
| bharatterminal.cast.captions.blank | [DRAFT] Your {side} of {qty} {scrip} was struck, but the feed is cut: the terminal never saw it, so the row stays blank. |
| bharatterminal.cast.captions.guess | [DRAFT] Your {side} of {qty} {scrip} was struck with the feed cut: the board shows only a guess, stamped GUESSED. |
| bharatterminal.cast.captions.stale | [DRAFT] Your {side} of {qty} {scrip} was struck, but the feed is cut: the board keeps its last price only until that price runs out. |
| bharatterminal.cast.captions.refused | [DRAFT] Your {side} of {qty} {scrip} was struck, but the exchange is refusing fetches: the row stays blank until one succeeds. |
| bharatterminal.cast.captions.late | [DRAFT] Your {side} of {qty} {scrip} was struck; the board clerk has not reached its row yet. |
| bharatterminal.cast.link | [DRAFT] How it works ↓ (opens the case's How it works) |
| bharatterminal.cast.panel (branch prototype-feel) | [DRAFT] The hand says it all: {palm} to {side}, {fingers} for {qty} {scrip}. ({palm}: "palm in" / "palm out"; {fingers}: "one finger" … "four fingers"). The comic close-up of the broker's hand as he signals, under the panel and read out. |

## Case No. 6 · NeuroFin

Figures in {braces} are README words through `part()`, kept verbatim.

| id | current text | limit |
|---|---|---|
| neurofin.question | Follow the / money | 2 lines × 16 |
| neurofin.headline | Every rupee sorted first | 36 (3–5 words) |
| neurofin.sentence | NeuroFin sorts your spending, savings and goals and suggests what to do next. | 130 |
| neurofin.sim (house line) | A simulation of how NeuroFin works. Every rupee and bill is invented; what the README states is below. | fixed |
| neurofin.caption | A month of the shop passes in 48 seconds. The bills, amounts, kinds and the split into tins are invented, and NeuroFin's own classifier is not run here. The README lists {budgeting, saving, goals} and {expense classification}. | 280 |
| neurofin.live.sorted | Each bill is written in the ledger with its kind, and paid from its tin: spending, or goals for the festival. | 130 |
| neurofin.live.sorted-payday | Payday. The salary is written in, then split three ways: savings, spending and goals. | 130 |
| neurofin.live.sorted-low | The spending tin is running low before payday, and the merchant says so: the advice comes from the kinds. | 130 |
| neurofin.live.sorted-festival | {festival} is near. Its gifts were set aside in the goals tin from payday on. ({festival} = next on the fixed list by the IST date) | 130 |
| neurofin.live.sorted-short | A bill was bigger than its tin; the rest came out of savings, and the advice says so. | 130 |
| neurofin.live.drawer | One drawer: the same bills, written with no kind and paid from one pile. The tins sit aside; nobody can say where the money went. | 130 |
| neurofin.live.drawer-payday | Payday. The salary goes into the one drawer, with nothing set aside. | 130 |
| neurofin.live.drawer-short | The drawer ran short. With no kinds and no tins, nothing showed it coming. | 130 |
| neurofin.verdict | Every rupee was sorted into its kind before any advice was given. / Sorted money can be followed; one drawer can't. | 2 × 70 |
| neurofin.tag.classify | {expense classification} / each entry gets its kind / and the tin it is paid from | 3 lines × 28 |
| neurofin.tag.unsorted (One drawer) | Unsorted / no kind in the ledger / nothing to follow | 3 lines × 28 |
| neurofin.tag.budget | {budgeting, saving, goals} / one till, / three chutes to three tins | 3 lines × 28 |
| neurofin.tag.drawer (One drawer) | One drawer / every rupee in one pile | 2 lines × 28 |
| neurofin.tag.festive | {festive financial planning} / the goals tin is filled / before the festival | 3 lines × 28 |
| neurofin.tag.empty (One drawer) | Empty tins / nothing set aside | 2 lines × 28 |
| neurofin.tag.roles | {role-based intelligence} / a clerk, a cashier, / a merchant: one role each | 3 lines × 28 |
| neurofin.card.1 | Every expense sorted into its kind · {expense classification} · each expense is given its kind, and the budgeting and the advice are built on the kinds | 90 |
| neurofin.card.2 | {budgeting, saving, goals} · money kept apart for spending, saving and goals, with advice on each | 90 |
| neurofin.card.3 | {festive financial planning} · the next festival is planned for ahead of time, alongside forecasting | 90 |
| neurofin.card.4 | {role-based intelligence} · the work is split between AI agents, each with its own role | 90 |
| neurofin.card.cls | Feature, as the README lists it · no measured figures | fixed |
| neurofin.how | What it is · Agents with roles · Expense classification ("the clerk writes the kind in the ledger's first column") · Budgeting, saving, goals · Insights ("the merchant's card on the spike") · Tax optimisation · Forecasting ("not shown in this scene") · Festive planning · Watch it run (youtu.be/e44duKUrC7k) | 1 line each |
| neurofin.lamp.ledger | The ledger, X-rayed: under each inked entry, the clerk's pencil note of its kind and the tin it was paid from; under one drawer, a question mark where the kind should be. | 200 |
| neurofin.lamp.register | The cash register, opened: a wheel turns to the right chute for each rupee, and three chutes run up the wall to the savings, spending and goals tins on the ledge. | 200 |
| neurofin.lamp.tins | The three tins under ultraviolet: each note carries a mark for what it is set aside for, such as the next festival. | 200 |
| neurofin.lamp.edition | The evening paper under infrared: the print fades and the line from NeuroFin's README shows through. | 200 |
| neurofin.sign (painted) | ACCOUNTS & ADVICE, with હિસાબ પેઢી ("accounts house") small beneath; tins SAVINGS / SPENDING / GOALS | set dressing |
| neurofin.ledger (painted live) | columns Kind · Particulars · Rupees · Paid from; paid from: "spending tin", "goals tin", "savings (short)", "split 3 ways" (salary), "drawer", "into the drawer" (salary, one drawer) | 16 |
| neurofin.advice card (painted live) | Advice: "Salary split three ways" · "Most spent on {kind}" · "Spending low: {n} days to payday" · "{festival}: the goals tin is ready" · "Short: the rest paid from savings"; under one drawer the card is stamped UNSORTED | 36 |

## BharatTerminal's painted quote board: period scrips [DRAFT]

The board in the scene lists real companies that traded in Bombay before 1965 and are still listed today, chalked under period short names. Prices are invented (the plate says so); no logos. Each name needs both (a) a period source showing it quoted in Bombay and (b) a current listing. The four live lines and the caption marked [DRAFT] above changed with the board ("NIFTY row" and "option rows" became "top row" and "other rows"; the README's option chain stays in the case text).

| on the board | period company | today | (a) traded in Bombay before 1965 | (b) listed today |
|---|---|---|---|---|
| TISCO | Tata Iron & Steel Co. (Ordinary and Deferred shares) | Tata Steel Ltd | Economic Weekly, 13 Oct 1951, "Stock Exchange" column: "Tata Deferreds have dropped from Rs. 1,880 to Rs. 1,850" ([PDF](https://www.epw.in/system/files/pdf/1951_3/40/gorwalacommitteereport_0.pdf)); Economic Weekly, 26 Jan 1955, "A Year of Relief", Tata Ordinary in its table of shares ([PDF](https://www.epw.in/system/files/pdf/1955_7/4-5/ayearofrelief.pdf)) | BSE 500470, NSE TATASTEEL ([Tata Steel, stock exchange information](https://www.tatasteel.com/investors/stock-exchange-compliances/stock-exchange-information/)) |
| BOM. DYEING | Bombay Dyeing & Mfg. Co. | same name | Economic Weekly, 26 Jan 1955 (above): "Bombay Dyeings" in the table of shares; also quoted ex-dividend in the 16 Apr 1949 column ([PDF](https://www.epw.in/hi/system/files/pdf/1949_1/16/shadows_of_deflation.pdf)) | BSE 500020, NSE BOMDYEING ([TradingView](https://se.tradingview.com/symbols/BSE-BOMDYEING)) |
| A.C.C. | Associated Cement Companies | ACC Ltd | Economic Weekly, 16 Apr 1949, "Stock Exchange Trends" table: "A.C.C. Old"; text: "Associated Cements touched a new low at Rs. 140" (above) | BSE 500410, NSE ACC ([Wikipedia](https://en.wikipedia.org/wiki/ACC_(company))) |
| TATA POWER | The Tata Power Co. (founded 1919) | Tata Power Co. Ltd (absorbed Tata Hydro-Electric and Andhra Valley in 2000) | Economic Weekly, 16 Apr 1949, "Stock Exchange Trends" table: "Tata Power", beside "Tata Hydro" (above) | BSE 500400, NSE TATAPOWER ([Tata Power, stock exchange information](https://tatapower.com/investor-relations/stock-exchange-information.aspx)) |
| BOM. BURMAH | Bombay Burmah Trading Corporation | same name | Economic Weekly, 13 Oct 1951 (above): "Bombay Burmas are firmer"; 16 Apr 1949 table: "Bombay Burma Old" | BSE 501425, NSE BBTC ([stockanalysis.com](https://stockanalysis.com/quote/bom/501425)) |
| MAHINDRA | Mahindra & Mahindra | same name | Listed on the Bombay Stock Exchange in 1956 (Mahindra & Mahindra, [Integrated Annual Report 2022-23](https://www.mahindra.com/annual-report-FY2023/6)); a company source, not a period one | NSE since 1996 ([Business Today](https://businesstoday.in/auto/story/mahindra-mahindra-completes-25-years-on-nse-317691-2022-01-03)); BSE |

Dropped, not confirmed both ways: Century Spinning (no period source before 1965 found), Indian Hotels, Tata Chemicals, Voltas and L&T (no source for a Bombay listing before 1965 found; L&T became a public company in 1950 but its listing date is unconfirmed), Indian Iron and Scindia (quoted in 1951-55 but not listed today), Premier Automobiles (not listed today).

Period details on the board: columns SCRIP, PREV, LAST, CHANGE, AT; prices to two decimals in quarter rupees (25 naye paise, after decimal coinage in 1957); times like "10.45". The rupee sign ₹ dates from 2010, so the board writes no currency sign: the hanging sign reads "QUOTATIONS · IN RUPEES".

## The tram's advertising board (one per stop) [DRAFT]

Invented period ads matching each case (never a real brand), on a board fixed to the red lower panel of the tram's saloon at that stop, in its own colour: name and slogan on one line with a diamond between them, two lines on phones. The full text is also in the page for screen readers. Source: `ADS` in lib/street.ts.

| id | current text | limit |
|---|---|---|
| ad.artc | [DRAFT] CENTRAL TELEGRAPH · Never Held Up | — |
| ad.inferscale | [DRAFT] THE EVENING EDITION · First Word, First | — |
| ad.fleetright | [DRAFT] FLEET LODGE · Just Enough Rooms | — |
| ad.kavachpay | [DRAFT] KAVACH BANK · Spend Only What's Signed | — |
| ad.bharatterminal | [DRAFT] BHARAT QUOTATIONS · No Guesswork | — |
| ad.neurofin | [DRAFT] ACCOUNTS & ADVICE · Every Rupee Sorted | — |

## Ending

| id | current text | limit |
|---|---|---|
| ending.note | Thank you for investigating. | 40 |
| ending.title | Case closed (with समाप्त beneath; your decision 2026-12-06) | fixed |
| roll.heading | The cases | 20 |
| roll.lines | Every figure quoted from the projects' READMEs at pinned commits · Lettering: Rozha One and Kalam (Indian Type Foundry), Mukta and Mukta Vaani (Ek Type), all SIL Open Font License 1.1 · Paintings: placeholders drawn in code · Illustrations made with AI tools, art-directed by Neel Kachhadia (Neel's exact line, 2026-12-19) · Movement in the opening film: the data used in this project was obtained from mocap.cs.cmu.edu; the database was created with funding from NSF EIA-0196217 · The 100STYLE Dataset - Ian Mason, CC BY 4.0 (the words the two sources ask for) · Built with Next.js · WebGL · TypeScript | factual |
| roll.kavachpay | NASHG80 (Razorpay payments layer): GitHub handle until the teammate agrees to a real name | your call |
| roll.thanks | none (add names if you want a thank-you line) | your call |
| poster.heading | The poster your visit made | 32 |
| poster.note | Drawn in your browser from what you did on this visit. Nothing is uploaded, and it is forgotten when this tab closes. | 140 |
| poster.default | The Investigator (shown when no name is typed after "Starring") | 24 |
| poster.footer (painted) | Made in your browser from this visit · nothing uploaded | 60 |
| poster.invite (empty visit, painted and listed) | No case opened yet: open the cases on Dalal Street and this poster fills in | 80 |
| poster.billing (painted) | starring · in <cases> · with <techniques> · and <controls> · special appearances by <eggs> | — |

## Jury round, 16 Dec 2026 [DRAFT] (finding IDs from review/jury-2026-12-16)
| Key | Text | Limit |
|---|---|---|
| artc.cast.hint (screen readers, J01) | Start with the person in the warmest light: press to hand in a telegram form. | 100 |
| bharatterminal.cast.hint (J01) | Start with the broker in the warmest light: press to give an order. | 100 |
| fleetright.cast.hint (J01) | Start with the traveller in the warmest light: press to ask the desk for a room. | 100 |
| kavachpay.cast.hint (J01) | Start with the person in the warmest light: press to hand in their chit. | 100 |
| inferscale.hint (J01) | Start with Queue order in the case file below the scene: switch it and watch which copy prints first. | 110 |
| neurofin.hint (J01) | Start with Hand in a bill in the case file below the scene: pick one and watch where the money goes. | 110 |
| intro.role (hero, under the title, J02) | Backend engineer · systems that stay correct under load | 60 |
| lost.no (404, J08) | No. 404 · Dalal Street Tramways | 40 |
| lost.title (404) | Lost ticket | 16 |
| lost.say (404) | This ticket is punched for a stop the tram never makes. Take one of these instead. | 100 |
| lost.go (404, three tickets) | Back to the start / the film, from the poster · Open the ledger / every case on one page · Contact / case closed: write to Neel | — |
| case pages' description (J05, built) | Case No. N, <question> <the project's one sentence> | — |
| effects names (J17) | Full motion · Calmer · Still pictures (Auto shows the one it chose: "Auto (Full motion)") | 21 |
| roll.register.say (J20) | The Stock Register lists every tool Neel used, each with the case and the README line that prove it. | 110 |
| roll.register.link (J20) | Open the Stock Register | 28 |

## The opening film, 22 Dec 2026 [DRAFT] (first visit only; limits are what the caption box holds at 390 px)
| Key | Text | Limit |
|---|---|---|
| film.1 | In Bombay, every rupee leaves a trail. | 45 |
| film.2 | Everyone watched the board. / He watched what happened behind it. | 30 / 40 |
| film.3 | A trade that came late. / A payment made twice. / A request that never came back. | 25 / 24 / 34 |
| film.4 | Nobody asked why. / So he did. | 20 / 14 |
| film.5 | Six cases. Every figure traced to its source. | 50 |
| film.art (painted) | RECEIPT · PAID · TELEGRAM · REPLY · REPLY? · Cases · Source · Six cases (phone) · The Dalal Street Ledger | — |
| film.5.artc (artc.soak.ok, "one-hour soak" added by hand) | 900,000 of 900,000 scheduled requests succeeded (one-hour soak) | 2 lines |
| film.5.inferscale (is.default) | FIFO remains the recommended default. | 2 lines |
| film.5.fleetright (fr.measures) | It measures how much load a service shape can carry | 2 lines |
| film.5.kavachpay (kp.motto) | Authority is not access. It is a bound contract. | 2 lines |
| film.5.bharatterminal (bt.scope) | BharatTerminal does not place live broker orders | 2 lines |
| film.5.neurofin (nf.tax) | Tax optimization and expense classification | 2 lines |

The six ledger lines are verbatim from content/evidence.json; scripts/film-art.py stops if one no longer matches.
## "The Runaway Rupee" (?film=rupee; public/film/rupee*.js), all [DRAFT]
| Where | Text |
|---|---|
| the counter's ledger, 1 s | One rupee went missing. |
| street posters and a cloth banner, 4 to 6 s | Nobody noticed. |
| the lamplit wall, 27 s | One man did. |
| region name (screen readers) | The Runaway Rupee |
| still pictures, spoken 1 | One rupee went missing. A coin stands on a shop counter in a beam of lamplight, before an open ledger. |
| spoken 2 | Nobody noticed. The coin rolls down a street at noon, between sandals and bicycle wheels. |
| spoken 3 | The coin rides a sheet of newsprint towards the giant rollers of a press. |
| spoken 4 | The coin bounces down a staircase; behind it the windows of each floor light up. |
| spoken 5 | The coin races towards a round bank vault as its door swings shut. |
| spoken 6 | In a crowded trading ring, a polished shoe stops the coin. |
| spoken 7 | One man did. A gloved hand holds the coin up in the lamplight, under the brim of a hat. |

## "10:31" (?film=second; public/film/second/*.js), all [DRAFT]
| Where | Text |
|---|---|
| in the rain, 66 s and 67 s | I’m out of time. · Lend me yours. |
| the same, for whoever has seen it before | You came back. · Lend me yours. |
| in the rain, 81 s to 102 s | Now. · Nobody noticed. · Except you. |
| the small line while he waits | Press and hold (with a keyboard: Press and hold, or hold Space) |
| the same, for screen readers | He looks at you. I’m out of time. Lend me yours. Press and hold anywhere, or hold the Space key. |
| the hoarding's wet cloth | TODAY · आज |
| the hoarding | NEEL KACHHADIA · in THE DALAL STREET LEDGER · दलाल स्ट्रीट का बही-खाता · BACKEND ENGINEER |
| the invented rupee | ONE MINUTE · एक मिनट |
| his ledger, 11 s and 99 s | 1 minute · borrowed (a long column) · 1 minute, borrowed from you · PAID |
| on the vehicles | ARTC · KAVACHPAY · INFERSCALE · इनफ़रस्केल · BHARATTERMINAL · भारत · FLEETRIGHT · फ़्लीटराइट · NEUROFIN · आम |
| signals, meter, chain, baskets | LONG · SHORT · FARE · LIMIT · CLOSED · SAVINGS · SPENDING · GOALS |
| shop and street boards | DALAL STREET · दलाल स्ट्रीट · SIDE LANE · गली · TEA · चाय · UMBRELLAS · छाते · LODGE · लॉज |
| the price board (every number invented) | PRICES · भाव · COTTON · JUTE · SPICE · TIMBER · SILK · SALT · PRICES INVENTED · NOT MARKET DATA |
| hero, after the film | Watch the film |
| button | Skip |
| region name (screen readers) | 10:31 |
| spoken, by how the visitor held | You lend him your minute. Time holds. / You let go. Time slips, but he makes it. / He spends the last of his own, and only just makes it. |
| spoken 1 | A monsoon morning in Bombay. A whole street hangs upside down in one raindrop. |
| spoken 2 | The drop falls. |
| spoken 3 | A mango seller polishes a mango and sets it on top of his cart. |
| spoken 4 | A telegraph man tucks a letter inside his coat. |
| spoken 5 | A bus conductor hooks a chain across the stairs. |
| spoken 6 | A taxi driver rubs his tired eyes. |
| spoken 7 | The wind takes a clerk’s umbrella into a side lane. |
| spoken 8 | A sign painter stirs his red under a hoarding still wrapped in wet cloth. |
| spoken 9 | At a tea stall a man, seen from behind, shuts a red ledger: a long column of “1 minute, borrowed”. |
| spoken 10 | The rain grows heavier and everything goes wrong at once: the mango cart runs away, a bus tips over the telegraph man, a taxi will not slow down, two trains head for one bridge, a tram’s wire throws sparks. |
| spoken 11 | In the middle of it one young man stands still. He opens a pocket watch. |
| spoken 12 | He presses it. Click. Everything stops, outwards from the watch: the rain, a splash, a spark, the bus, a pigeon, the eyes of the telegraph man. |
| spoken 13 | Silence. One footstep. |
| spoken 14 | He touches one hanging drop. |
| spoken 15 | He looks up at the telegraph man’s frightened face. |
| spoken 16 | The bicycle points at a side lane, and the lane is shut. He lifts the umbrella away and gives it back to the clerk. The lane is open. |
| spoken 17 | He slides a man’s lost glasses back onto his nose. |
| spoken 18 | He turns the taxi’s meter up to its limit. |
| spoken 19 | He pulls the signal, so the short train goes first. |
| spoken 20 | He lifts the tram’s pole off its bad wire. The spark dies. |
| spoken 21 | He unhooks the chain on the bus. The stairs to the empty deck are open. |
| spoken 22 | The watch cracks. For a moment the same street shows through it, in 2026. |
| spoken 23 | The mango cart is too far away, and he has nothing left. |
| spoken 24 | He looks at you. “I’m out of time.” |
| spoken 25 | He runs, and slips. |
| spoken 26 | He moves one mango, from Spending to Savings. The cart sits level. |
| spoken 27 | “Now.” The minute is over. Time starts again. |
| spoken 28 | The bicycle swerves into the open lane. |
| spoken 29 | The passengers run up the stairs, and the bus comes back onto its wheels. |
| spoken 30 | The meter hits its limit. The taxi stops dead. |
| spoken 31 | The short train clears the bridge first. |
| spoken 32 | The tram’s lamps go out. It glides to rest an inch away. |
| spoken 33 | The mango cart runs straight through the middle of it all. |
| spoken 34 | The letter arrives dry. The clerk stares at the umbrella in his hand. The taxi driver pats his meter. The seller laughs and bites a mango. |
| spoken 35 | Behind them, he walks away. “Nobody noticed.” |
| spoken 36 | In his ledger he writes: 1 minute, borrowed from you. Paid. |
| spoken 37 | He tips his hat. “Except you.” |
| spoken 38 | A wet cloth falls from the hoarding, and the painter makes the last stroke: Neel Kachhadia, in The Dalal Street Ledger. Backend engineer. |
| spoken 39 | He flicks you a coin. It says: one minute. |
| still picture 1 (reduced motion) | A monsoon morning in Bombay. A whole street hangs upside down in one raindrop. |
| still picture 2 (reduced motion) | 10:31. He presses his watch, and borrows one minute. The street stops in mid air: a bus tipping over, a telegraph man on a bicycle under it, a tram a breath away. |
| still picture 3 (reduced motion) | Only the Investigator still walks. He lifts an umbrella out of a doorway, and opens a lane for the bicycle. |
| still picture 4 (reduced motion) | He turns the taxi’s meter up to its limit. |
| still picture 5 (reduced motion) | He pulls the signal, so the short train goes first. |
| still picture 6 (reduced motion) | He lifts the tram’s pole off its bad wire. |
| still picture 7 (reduced motion) | He unhooks a chain on the bus. The stairs to the empty deck are open. |
| still picture 8 (reduced motion) | You lend him your minute. He runs. His watch has cracked, and he is out of time. He looks at you and asks: lend me yours. |
| still picture 9 (reduced motion) | He moves one mango, from Spending to Savings. The cart sits level. |
| still picture 10 (reduced motion) | Now. The bus is back on its wheels, the taxi has stopped, the tram has rolled to rest, and the cart runs through the middle of it all. |
| still picture 11 (reduced motion) | Nobody noticed. Except you. In his ledger he writes: 1 minute, borrowed from you. Paid. He tips his hat to you. |
| still picture 12 (reduced motion) | A hoarding above the street: Neel Kachhadia, in The Dalal Street Ledger. Backend engineer. |

## "The Third Witness" (/lab/third-witness; components/ThirdWitness.tsx), all [DRAFT]
| Where | Text |
|---|---|
| he says (subtitle) | You saw that, didn’t you? |
| hint, mouse | Wipe the glass |
| hint, touch | Wipe the glass with your finger |
| hint, keyboard | Wipe the glass: arrow keys, or Space |
| buttons (reduced motion) | 1958 · 2026 |
| spoken, he sees you | He has seen you. He leans in, lifts his lantern and knocks twice on the glass: “You saw that, didn’t you?” Wipe the glass with the arrow keys, or press Space. |
| spoken, first wipe | Where the glass is wiped it is 2026: the same street, and a young man in a hoodie with the same face, on the same spot, looking for the same thing. The rain slowly covers it again. |
| spoken, you leave | You are out of sight. He looks around for you. |
| spoken, you come back | He has found you again. |
| spoken, reduced motion | A wet window. Bombay, 1958, at night, in the rain. A young man in a coat and hat raises a lantern to the glass and looks at you: “You saw that, didn’t you?” Two buttons change the year. |
| the glass (label) | A wet window. Arrow keys wipe the glass, Space wipes right across it. |
| still picture 1958 | Bombay, 1958, at night in the rain: a young man in a coat and hat holds a lantern up to the window and looks at you. |
| still picture 2026 | The same street in Mumbai, 2026: a young man in a hoodie with a laptop bag stands on the same spot, with the same face. |
| no JavaScript | A test for a new story: a wet window with Bombay, 1958, on it, and Mumbai, 2026, where the rain is wiped away. It needs JavaScript. |

## "The Third Witness", the new opening (/lab/third-witness/petal; lib/witness/petal/script.ts, components/ThirdWitnessPetal.tsx), all [DRAFT]
The spoken lines are Neel's, from his brief; the ones marked * are ours. "The man of 1958" is now "The investigator".
| Who | Text |
|---|---|
| card | Bombay, 1958. The last tram of the night. |
| The investigator | She was real. |
| The investigator | You drew that? |
| The investigator, if she drew it | You saw her draw that? |
| The investigator | Then you remember her too. |
| 2026 | I can hear a tram. There are no trams here. |
| hint * | Wipe the glass / Wipe the glass with your finger / Press Space to wipe the glass |
| on both tickets * | 19580831 (an invented serial number); on the paper 1 ANNA, on the phone VALID |
| the end | Again |
| buttons * | Sound: off / on · Pause / Play · Skip |
| the glass (label) * | Your window, wet with rain. Press Space to draw on the glass, and to wipe it. |
| spoken, she waits * | A girl leans out of the tram and has drawn four petals on your glass. There is room for a fifth. She looks at you. Press Space to draw it. |
| spoken, after * | You drew the fifth petal. Through it you see the same street in 2026. She grins. / She draws the fifth petal herself, and grins. |
| spoken before a line * | The man at your window: / Mumbai, 2026. A young man kneels and listens to the road: |
| still version, 11 pictures * | the texts in `STILLS` (components/ThirdWitnessPetal.tsx); buttons Draw the fifth petal · Wait · Wipe the glass · Go on |
| no WebGL * | This test needs WebGL. The film is told in pictures here. |
| `?notes` only, for the test of five * | First touch: N seconds after she began to wait. / They did not touch the glass. / First touch: before she had asked. |

## "The Third Witness", the film (/lab/third-witness/film; lib/witness/film/script.ts, components/ThirdWitnessFilm.tsx), all [DRAFT]
The lines are Neel's, from his brief, but for the ones marked *.
| Who | Text |
|---|---|
| card | Bombay, 1958. The last tram of the night. |
| 1958 | You saw that, didn’t you? |
| 1958 | Good. Then I’m not mad. |
| 1958 | That’s hers. She was on it. |
| card * | The same street. 2026. |
| 2026 | I can hear a tram. There are no trams here. |
| 1958 | Who are you looking at? |
| signalman, 1958 | I can’t send it till they clear the line. |
| traffic officer, 2026 | I can’t clear the line till it comes. |
| 1958 | You can see them both. |
| the slip, and the phone | TRAM WAITING. CLEAR THE LINE? |
| small, under the message on the phone | 68 years ago |
| 1958 | Take it across. |
| 1958 | Now. |
| 1958 | You look familiar. |
| the bell * | Ting. Ting. |
| 2026 | There are no trams here. |
| 1958 | Come on. There are other cases. |
| 1958, nobody helped | Then I’ll wait. |
| names over the lines * | 1958 · 2026 · Signalman, 1958 · Traffic officer, 2026 |
| hints * | Tap the glass · Wipe her flower away (with your finger) · Drag the slip across to 2026 · Press the glass |
| hints, keyboard * | Press Space to tap the glass · Press Space to wipe her flower away · Press Space to carry the slip across · Press Space |
| spoken after each * | `done` in lib/witness/film/script.ts, four sentences |
| ledger | The last tram, 1958 * · Witnesses: 3 · 1958 · 2026 · you * |
| board and line | Neel Kachhadia · Backend engineer · Two worlds that couldn’t see each other. Someone had to carry the message. |
| the hanging tram (label) * | Half a tram still hangs over the street, and he is waiting. Go back and help. |
| buttons * | Sound: off · Sound: on · Pause · Play · Skip · Watch the film; in the still version: Go on · Tap the glass · Wipe the flower away · Carry the slip across · Press the glass · Open the site |
| still version * | the ten captions and descriptions in `STILLS`, components/ThirdWitnessFilm.tsx |

## The Book That Wouldn't Shut, `/lab/book` (28 Dec 2026)
The cover's words are Neel's. Everything below is [DRAFT]. The only word inside the book is BOMBAY, on the postmark (no date).

| Where | Words |
| --- | --- |
| cover | NEEL KACHHADIA · Backend and AI Engineer · Bombay |
| buttons * | Skip · Replay · Press the book (label only) |
| spoken at the end * | The film has ended. One telegram was stuck, one blue copy was sent and stamped, and the page came down. The clerk is looking in under it. |
| still version * | the six descriptions in `STILLS`, components/BookFilm.tsx |
| tab and share text * | The Book That Wouldn't Shut: a test · Neel Kachhadia, Backend and AI Engineer, Bombay. A short test of a new opening. |

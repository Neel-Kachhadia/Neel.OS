# COPY.md: layer-1 copy, all [DRAFT]

Everything here is a draft for Neel to rewrite in his own voice. **Positioning, role and bio must be his words**; mine are placeholders that show length and tone. Nothing marked [DRAFT] ships (Phase 3 adds a build check that fails on the string).
Rules: headline 3–5 words; one plain sentence; one link. No jargon in layer 1. A technical term appears only in brackets after a plain phrase, e.g. "the slowest 1 in 100 requests (p99)". Every number comes from `content/evidence.json` (ids in brackets) and is quoted exactly.
For each room I give a headline plus two alternates, so you can pick by letter.

## Global
- **Site title** [DRAFT]: Neel Kachhadia: systems that hold under pressure
- **Meta description** [DRAFT]: Neel Kachhadia builds systems software where milliseconds and money matter. Six projects, each shown as paint driven by its real measurements.
- **Nav:** Work · Résumé · Contact · Sound
- **Sound toggle:** "Sound off" / "Sound on" (aria-pressed)
- **Display menu:** "Paint quality: Auto · High · Medium · Still"
- **Skip link:** "Skip to the work"

## 1. Intro
- **Name:** Neel Kachhadia
- **Role** [DRAFT, Neel to write]: Systems engineer, Mumbai
- **Positioning** [DRAFT, Neel to write]: I build software where milliseconds and money matter, then measure it honestly.
- **Bio for layer 2** [DRAFT, Neel to write, 2–3 sentences]: B.Tech student (2024–2028) in Mumbai. I like problems where the slow path is the interesting one: tail latency, schedulers, capacity, payments. Every number on this site links to the line of the README it came from.
- **Hint:** "Move the cursor across the paint. It moves." (touch: "Touch the paint. It moves.")

## 2. ARTC
- **Headline** [DRAFT]: (a) **Traffic that routes around trouble** · (b) When one server stalls · (c) The slow request, handled
- **Sentence** [DRAFT]: When one server stalls, ARTC sends a backup request to another and keeps whichever answer arrives first.
- **Link:** "How it works" (opens layer 2)
- **Prompt:** "Click a stream to clog it" (touch: "Tap a stream to clog it") · toggle "Backup requests: on / off"
- **Simulation line:** A simulation of how ARTC works. Real results below.
- **Live region** (clog, backups on) [DRAFT]: "A2 clogged. Slow requests are re-sent to another server. In the one trial, the slowest 1 in 100 dropped from 154.111 ms to 9.063 ms." (`artc.trial.unhedged`, `artc.trial.hedged`)
- **Live region** (clog, backups off) [DRAFT]: "A2 clogged. Without backups, the slowest 1 in 100 waited 154.111 ms in the trial."
- **Caption** [DRAFT]: Drops arrive on the timing measured in a one-hour run: half within 1.123 ms, 95 in 100 within 1.529 ms, 99 in 100 within 1.732 ms. Time is drawn on a log scale. Clogging replays one exploratory trial. Source ↗
- **Real results strip:** **900,000 of 900,000** requests succeeded in a one-hour run · **1.732 ms** for the slowest 1 in 100 (p99) · **zero** rejections, zero missed deadlines · *One machine, test environment. Verdict: pass with limitation.* Source ↗

## 3. InferScale
- **Headline** [DRAFT]: (a) **First word sooner, at a cost** · (b) Answers that start faster · (c) A scheduler's honest trade
- **Sentence** [DRAFT]: InferScale decides which AI request the GPU serves next; one policy starts answers sooner but finishes fewer of them.
- **Link:** "How it works"
- **Prompt:** toggle "Serve in order (FIFO) / Prioritise chat (SA-WDS)"
- **Simulation line:** A simulation of how InferScale works. Real results below.
- **Live region** (SA-WDS) [DRAFT]: "Prioritising chat: first word in 442 ms instead of 471 ms; 218.07 tokens per second instead of 258.23; 43 of 240 requests turned away instead of 25." (`is.ttft`, `is.throughput`, `is.rejections`)
- **Caption** [DRAFT]: Small-sample development evidence on one laptop GPU (TinyLlama-1.1B, RTX 4060 Laptop). Serving in order stays the default. Source ↗
- **Real results strip:** **20.26 minutes, 2,462 offered requests**, zero broken invariants in the resource soak · *memory growth not ruled out* · Source ↗

## 4. FleetRight
- **Headline** [DRAFT]: (a) **Fewer servers, same promise** · (b) Capacity that checks itself · (c) Plans that prove they're safe
- **Sentence** [DRAFT]: FleetRight plans how many servers a service needs, and a separate checker refuses any plan that breaks the rules.
- **Link:** "How it works"
- **Prompt:** "Drag the load" (keyboard: slider with arrow keys)
- **Simulation line:** A simulation of how FleetRight works. Real results below.
- **Live region** [DRAFT]: "Load rose past capacity, so a new server was planned and checked. Measured at 1000 workloads on 500 nodes, 95 in 100 plans take under 196.9 ms and 95 in 100 checks under 20.7 ms." (`fr.planner.p95`, `fr.verifier.p95`)
- **Caption** [DRAFT]: Planning and checking times are measured. The cost result, a median of −8.6% against a standard autoscaler, comes from 15 simulated scenarios with synthetic costs. Source ↗
- **Real results strip:** planner **196.9 ms** (target 250 ms) · checker **20.7 ms** (target 25 ms) · **360/360** broken plans caught · *never run in production* · Source ↗

## 5. KavachPay
- **Headline** [DRAFT]: (a) **Money that knows its limit** · (b) Agents can't overspend · (c) A wall money can't cross
- **Sentence** [DRAFT]: KavachPay lets AI agents spend only inside signed limits, and every decision comes with a receipt anyone can verify.
- **Link:** "How it works"
- **Prompt:** "Hold to spend" · second spout: "Add a second agent"
- **Simulation line:** A simulation of how KavachPay works. Real results below.
- **Receipt** (signed in your browser): Decision `ALLOW` / `STEP_UP` / `DENY` · amount · limit · time · signature (RSA-PSS SHA-256) · [Verify]
- **Live region** [DRAFT]: "Limit reached. The request was refused whole, with nothing spent past the limit. Receipt signed." (`kp.overdraft`)
- **Real results** [DRAFT]: "KavachPay's README describes design guarantees, not measured results. What you see is the mechanism." (`kp.nooverdraft.claim` shown as a design statement)
- **Team credit:** A team project. Neel built the interface and experience layer. Authorization core, Attack Lab isolation and child mandates: Arnav Bhandari. Razorpay payments layer: NASHG80. Dashboard, Mandate Studio and Attack Lab page: Kalp Rambhia.

## 6. BharatTerminal
- **Headline** [DRAFT]: (a) **A market day, kept local** · (b) Research that stays home · (c) Missing data stays missing
- **Sentence** [DRAFT]: BharatTerminal is a desktop research terminal for Indian markets that keeps your data and keys on your own machine.
- **Link:** "How it works"
- **Prompt:** "Drag through the day"
- **Simulation line:** A simulation of how BharatTerminal works. The price path is invented, not market data.
- **Gap label:** "Feed unavailable: left blank, not guessed" (`bt.failclosed`)
- **Real results** [DRAFT]: "No measured figures in the README; this shows how it works." Refresh rhythm: the option chain refreshes every 15 s (`bt.chain.ttl`).

## 7. NeuroFin
- **Headline** [DRAFT]: (a) **Where the money goes** · (b) Spending, sorted · (c) Every rupee finds its place
- **Sentence** [DRAFT]: NeuroFin sorts your spending, savings and goals and suggests what to do next.
- **Link:** "How it works"
- **Prompt:** "Drag to stir" (touch: "Stir with your finger") · toggle "Plan for a festival month"
- **Simulation line:** A simulation of how NeuroFin works. Its README has no measured results.

## 8. Contact
- **Headline** [DRAFT]: (a) **Write to Neel** · (b) Build something with me · (c) Let's talk
- **Fields:** "Your email" · "What are you building?" · button "Send" · link "or email directly"
- **Sent** [DRAFT]: "Sent. I read everything and reply within a few days."
- **Error:** "That didn't send. Your message is still here. Try again, or email directly."
- **Links:** GitHub ↗ · LinkedIn ↗ · Résumé ↗
- **Reveal:** **This is the painting your visit made** · "Painted in your browser from where you scrolled, clicked and lingered. Nothing is uploaded." · [Download] [Share]

## Layer 2 template (every room)
"How it works" panel: what it is (README description, quoted) · how it works in 3–5 plain steps · every figure with its class badge (measured / development / simulated / design / disclosure) and README link · what it does not claim (disclosures) · credits · repository link.

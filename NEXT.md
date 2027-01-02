# NEXT: the big round (branch `site-next`, from `site-full-world` 64cadfc, 1 Jan 2027)

Neel's prompt, word for word, below the line. Read it again before every stage. Tick a stage only when its tests, push and preview link are done.
`site-phone` and `site-atmosphere` were never started, so there was nothing of them to keep.

## Progress (2 Jan 2027, evening)

- [x] **Stage 1, bugs: done** (2 January 2027; green on GitHub: [run 53292952054](https://github.com/Neel-Kachhadia/Neel.OS/actions/runs/53292952054) on `a1d9759`). See below.
- [ ] Stage 2, the last old figures: open
- [x] Stage 3, festival calendar and the first two days: **built, green on GitHub** ([run 53296484818](https://github.com/Neel-Kachhadia/Neel.OS/actions/runs/53296484818) on `4067e05`, 2 January 2027). **Not live: waits for Neel's OK** (PROGRESS.md, top). Stage 2 comes after that
- [ ] Stage 4, entering a room: open (the growing circle is still there, lib/engine.ts `stop()`, `--iris`)
- [ ] Stage 5, atmosphere: open
- [ ] Stage 6, "How it works" is a page that turns: open
- [ ] Stage 7, Neel's office: open
- [ ] Stage 8, the House Rules: open
- [ ] Stage 9, small reactions: open
- [ ] Stage 10, easter eggs: open
- [ ] Stage 11, the other festivals: open
- [ ] Stage 12, phone: open
- [ ] Done when: open
Nothing was left out.

### Stage 1 in detail

Done and pushed (`8cd92e9` to `451115d`):
- A. One speed limit (`lib/pace.ts`). The scroll decides when somebody starts, time decides how fast. Measured: table in PROGRESS.md, "CHECKPOINT". The errand boy really runs (CMU movement). The tram starts and brakes heavily. The page's own scrolling takes time by distance and stops at any wheel, touch or key.
- B. Newest price on the paper = LAST on the board, with a test. No line through PRICES INVENTED, and the line test now checks painted words in every room. State, note and board agree after "Refuse the next fetch". The clerk has one hand on the ladder's rail.
- C. The last screen says: "the people are traced from MakeHuman figures".

Finished on 2 January (`f860477`, `a1d9759`):
1. The three red tests. The walker tests now say: whoever is on screen is never missing in the next picture. The phone queue: the people do walk (0.87 body heights); the meter mixed up two who crossed, so it now follows each one by who they are. The limit in the test is the same as before.
2. BharatTerminal: the clerk rests at the edge with his ladder; every number is readable. After "Refuse the next fetch" a whole row always goes blank before the next fetch succeeds (1,416 presses tried in the simulation, none without); the clock is unchanged; tests added.
3. FleetRight on a phone: with floor 1 closed the sign hangs on two boards, the inspector stands between them.
4. KavachPay on a phone: the PAID slip is whole.
5. The tram: at a normal scroll it now stands and its sign is read about 1 to 1.9 s before the room opens (test added). At a very fast scroll it stays behind, as ordered in A.
6. The still pictures are baked again and looked at. All six stops recorded at three speeds on both sizes and watched as strips of pictures.
7. Found on the way: an error when the power was cut while a room was still loading. Repaired, with a test.

## Asked for later (Neel, after the big prompt)

- 2 January 2027: "CHECKPOINT: SAVE EVERYTHING, THEN STOP". A new session that knows nothing can continue, using only the repo. Save the work, the plan, the state, the jury, the pictures and the rules, prove it with a fresh clone, then stop and wait. Done; the result is at the top of PROGRESS.md. **After a checkpoint, go on only when Neel says so.**

- 2 January 2027, the OK to go on, word for word:

  > CONTINUE FROM THE CHECKPOINT (you are a new session and know nothing yet)
  >
  > START
  > - Work only in D:\Neel.OS-site on branch site-next. D:\Neel.OS is the old film branch: do
  >   not work there.
  > - Read CLAUDE.md, the CHECKPOINT at the top of PROGRESS.md, all of NEXT.md and the end of
  >   JURY.md. Run git fetch. The last commit should be 166b826 and the folder clean. If not,
  >   tell me first and overwrite nothing.
  > - This message is my OK to go on after the checkpoint. Save it word for word in NEXT.md
  >   under "Asked for later", so it is not lost.
  > - Tell me in at most 8 lines where we are and what comes next, then start without waiting.
  >
  > MY ANSWERS TO YOUR QUESTIONS
  > 1. Merge site-next into main: YES, one time, after stage 1 is finished and every test on
  >    GitHub is green. Normal merge, no force-push.
  > 2. First screen: the new one.
  > 3. Stage 3 before stage 2: yes.
  > 4. Both draft lines are fine. Remove the [DRAFT] marks.
  > 5. The film waits until after the big round.
  >
  > FINISH STAGE 1
  > 1. Repair the three red tests. The two old walker tests should check: a walker who is on
  >    screen is never missing in the next picture. For the phone queue, first look at what
  >    really happens. Never make a test weaker only to get it green.
  > 2. BharatTerminal, new fault: the clerk and his ladder stand in front of the LAST prices, on
  >    desktop and phone. He may pass in front of a number only while he works on that row or
  >    walks by. When he rests, the ladder stands at the edge and every number is readable.
  > 3. BharatTerminal on the phone: after "Refuse the next fetch" at least one row must go blank
  >    before the next fetch succeeds. Do not change the clock. Add a test.
  > 4. FleetRight on the phone: the inspector never covers the sign, whichever floor is closed.
  > 5. KavachPay on the phone: fix the cut PAID slip now, not in stage 12. It is the result of
  >    the whole room and must not go live like this.
  > 6. The tram may be too slow now: the street went from 1.7 to 0.3 screen widths a second.
  >    Record all six stops at real speed with slow, normal and fast scrolling, desktop and
  >    phone, and watch them. At normal scrolling the tram must arrive and the sign must be
  >    readable before the room opens. If not, make the distance shorter or the tram a little
  >    faster. People keep their speed limit.
  > 7. Bake the still pictures again and look at them (/?tier=lite).
  > 8. Push, wait for green on GitHub, tick stage 1.
  >
  > GO LIVE
  > - Merge. Then check the live site itself on desktop and phone size: first screen, six stops,
  >   six rooms before and after a press, /ledger, /resume, Save as PDF, all links, power cut.
  > - If anything is broken, undo it with a normal revert and tell me.
  > - Send me the live link, the recordings of the six stops and the list of what is still weak.
  >
  > THEN
  > - Stage 3 (ready by 10 January), then stage 2, then 4 to 12 in order.
  > - After stage 3 stop and ask me for the OK to go live with the festivals.
  > - Everything in NEXT.md and CLAUDE.md stays the same. No other merge without my OK.

---

THE DALAL STREET LEDGER: THE BIG ROUND

START
- First save this whole prompt as NEXT.md in the repo and tick off each stage, so nothing
  gets lost when your memory is cleared. Read it again before every stage.
- New branch site-next from the newest site-full-world. If you already started site-phone
  or site-atmosphere, build on that work and keep what is good.
- This prompt replaces my earlier prompts for site-phone, atmosphere, festivals, small
  reactions, the speed fix and the bigger start.

HOW YOU WORK
- Round table: ChatGPT, Gemini and you. Everyone thinks alone first, then every idea goes to
  every model without names. Nobody forces an idea or votes for their own. The ideas below
  are only suggestions and may lose. At most 2 rounds per stage. No jury for plain bugs
  (stage 1).
- Judge real screenshots and recordings next to today's version, never words or reports.
  Every word of the jury goes into JURY.md.
- After each stage: tests, push, send me the preview link and what is still weak. Then go on
  without waiting for me.

=== STAGE 1: BUGS FIRST ===
A. People and scrolling move too fast. Causes found in the code, check them yourself:
- lib/engine.ts, stop(): the arrival is only 0.7 screens of scroll and can play in 0.6 s.
- lib/street.ts, cast(): people's positions hang directly on the scroll, and gaitOf() turns
  the legs by distance, so they race.
- lib/telegraph.ts: the boy crosses the room in 640 ms with a walking cycle.
- Check also: the queue in lib/pressroom.ts, all other rooms, the clerk's ladder, "Ride the
  tram" in components/IntroLife.tsx.
Fix:
- One shared speed limit: walking about 0.8 body heights a second, hurrying at most 1.4,
  running at most 2.5 with a real running cycle from the allowed movement data. About 1 full
  stride a second walking, at most 1.6 running.
- Scroll decides WHEN a person starts, time decides HOW FAST. Make the walks shorter: the
  Investigator needs 2 to 4 steps to the door, the passer-by is already near.
- If the visitor scrolls faster than the people: never speed them up, never block the
  scroll. They stay behind with the street. Scrolling back, nobody races backwards.
- Street and tram: slow enough to recognise the houses, heavy start and braking.
- Automatic scrolls: time depends on distance, soft start and end, no room flashes past. Any
  wheel, touch or key stops them at once.
- Same speed at 30, 60, 120 and 144 Hz. Nothing catches up in fast motion after a stutter.
B. BharatTerminal:
- The newest price on the paper strip must be the LAST price on the board. Add a test.
- The line from "Refuse the next fetch" runs through "PRICES INVENTED". No line may cross
  words, in any room.
- After "Refuse the next fetch" the state still says "fetched". State and paper must agree.
- The clerk holds the ladder with one hand and the chalk or duster with the other.
C. Last screen: "Everything painted here is drawn in code" is not the whole truth. Say in one
  short line that the people are drawn from MakeHuman outlines.

=== STAGE 2: THE LAST OLD FIGURES ===
- Tram passengers, conductor and the brokers on the balcony get real bodies like everybody
  else. Conductor: cap, khaki uniform, ticket rack, leather bag, hand on the brass pole.
  Passengers: different ages, men and women, readable faces. One reads, one sleeps, one
  looks out at you.

=== STAGE 3: FESTIVAL CALENDAR, FIRST TWO DAYS (ready by 10 January) ===
RULE: festival today = festival street. No festival today = normal street, no decoration, no
line, no "coming soon".
- Check today's date in India (Asia/Kolkata) at the moment of the visit, in the browser.
  Never use the build date. The live site changes by itself, without a new deploy.
- lib/festivals.ts is the one source for the whole site. No outside service.
- One date per festival: the day Mumbai celebrates it. First the Government of Maharashtra
  list for 2027, then the central DoPT list, then a Mumbai panchang. Check every date
  yourself and write its source in the table. Keep the test that warns 60 days before the
  table ends. After the end: normal street, no error.
- If the page stays open past midnight, it changes on the next visit.
- For testing: ?day=2027-10-29. A wrong value shows the normal street.
- Build now: Makar Sankranti (kites over the roofs) and Republic Day, 26 January (flags).
- A small line on the paper by the tram names the festival in one true sentence.

=== STAGE 4: ENTERING A ROOM ===
Today a circle grows and shows a half-painted room with floating buttons.
- Idea: you walk in. The painted doors open, the street's light falls inside, you move
  through in one go. Leaving works the other way round.
- The room is complete behind the doors. It follows the scroll both ways. Clicking a stop in
  Cases takes under half a second. No circle is left anywhere.

=== STAGE 5: ATMOSPHERE ===
Look at real photos and films of Bombay from 1945 to 1965 first. Only look, never copy.
- BharatTerminal: today people sit as in a cinema. Show a trading hall: brokers push, shout,
  give hand signs, hold up slips, write. Paper in the air, ceiling fans, dust in the light,
  heat. The picture must look loud without sound.
- Idea: the mood tells the truth. Feed live: loud. Feed cut: hands stop, heads turn to the
  gap, silence. "Guess a price": some believe it, some protest. Prices back: noise returns.
- The board stays the biggest thing. Nothing moves in front of a number or button.
- Every other room gets ONE strong piece of its own air, quiet, never a second show beside
  its event. Each of the six tram stops gets its own hour and its own life.

=== STAGE 6: "HOW IT WORKS" IS A PAGE THAT TURNS ===
- Each room's own sheet lifts at the corner, bends and turns with weight and shadow in about
  0.7 s. The back carries the text and may grow to a full page. Turning back shows the room
  exactly as it was.
- Close with "Turn back", Escape or a press outside. Focus moves correctly.
- A recruiter gets it in 20 seconds: the problem, how it is solved, what is proven, what is
  only a simulation, link to the code. Deeper terms below. Only facts from the README and
  evidence.json.

=== STAGE 7: NEEL'S OFFICE (replaces the ledger on the front page) ===
The ledger is the weakest screen: a résumé on flat paper, no place, no person, no event, cut
off by the sill, and it repeats the first screen.
GOAL: after 10 seconds you know what I do, where I worked, what I study and one proven
number.
- A full-screen room above Dalal Street, evening, tram outside the window, one lamp as the
  real light. One person at work, for example a clerk. Nobody is presented as me.
- My facts are on things that belong there. Ideas: framed degree, letter of appointment for
  the internship, two newspaper cuttings for the achievements, adding machine with a paper
  strip for the two proven numbers, six files that lead to the six rooms, the open ledger on
  the desk with about me, languages and contact.
- One real event. Idea: pull the adding machine's handle, it prints the number and its
  README source line.
- The important facts are readable without touching anything. Nothing is cut off.
- /ledger and /resume stay plain, fast reading pages. Make /ledger look better. Do not show
  the same sentence on three screens.

=== STAGE 8: THE HOUSE RULES ===
GOAL: show how I think as an engineer.
- A full-screen Irani café with a big painted rules board. The rules are for backends, short,
  with dry humour. Each has one line of proof and leads to its room. Starting points:
  - No guessing. Missing data stays blank. (BharatTerminal)
  - No spending the same money twice. (KavachPay)
  - No more than three tries. (ARTC)
  - No marking your own homework: a second checker decides. (FleetRight)
  - No long job waits forever. (InferScale)
  NeuroFin gets a rule only if its README truly supports one.
- Press a rule and something short in the café shows it. Example: the waiter goes to the
  kitchen door three times, then stops.
- Check furniture, clothes and wording with period sources. Do not copy a real café, its
  name or its rule board.
- Order: first screen, office, house rules, tram to ARTC. The jury may find a better place
  for the rules. "Ride the tram" still goes straight to ARTC.
- If stage 7 or 8 is not as good as BharatTerminal, leave it out and tell me.

=== STAGE 9: SMALL REACTIONS ===
- Everything you touch answers like its material (wood, paper, chalk, brass, cloth) in 80 to
  300 ms, never delays the click, one thing at a time.
- One shared family of hover, press, focus and release for links, boards, sill and Cases.
  "Copy" answers with a rubber stamp: COPIED.
- In every room 2 or 3 things besides the buttons react. Ideas: ARTC, the telegraph key
  sends a pulse along the wire. InferScale, the hand wheel spins. FleetRight, a guest waves
  from a window. KavachPay, the vault wheel turns a little, the seal can be pressed.
  BharatTerminal, chalk dust falls, a broker looks at you. NeuroFin, slips can be picked up,
  the coin spins.
- They never look like a main button and never change a simulation's result.

=== STAGE 10: EASTER EGGS ===
At most 7 on the whole site. Each says something true about me or my work. Nobody needs them.
- Ideas: the conductor punches a ticket for every room, and six punches show "You have seen
  all six. Want to talk?" with my email · ARTC, tap N-E-E-L in Morse and a telegram arrives ·
  InferScale, type a word and it is printed as the headline · KavachPay, open the vault with
  a number hidden in the room and find the link to the code · FleetRight, press the
  inspector's cap and he salutes · a greeting for developers in the console.
- Everything stays in the visitor's browser, nothing is sent. No pop-ups, no confetti. All
  work by keyboard. List them in EASTER-EGGS.md.

=== STAGE 11: THE OTHER FESTIVALS ===
Diwali first, then one by one: Eid al-Fitr, Holi, Gudi Padwa, Maharashtra Day, Independence
Day, Parsi New Year, Id-e-Milad, Ganesh Chaturthi, Navratri, Dussehra, Christmas, New Year's
Eve.
- Only festivals that really last several days (Ganesh Chaturthi to immersion, Navratri,
  Diwali) count on each real day. All others count for one day.
- Festivals on the same day are shown together: on 15 August 2027 there are three.
- Eid follows the moon: correct the table when the official date is announced.
- The first screen, the street and one or two fitting rooms change. Layout, words and
  simulations stay. Ideas: Diwali in BharatTerminal is the special evening trading hour with
  lamps, in NeuroFin a new account book is opened with flowers.
- NeuroFin's calendar may always name the next real festival, as a word only.
- Every community gets the same care. Gods, holy texts and prayer are never a button, joke
  or easter egg. Muharram and Good Friday get no decoration. Check customs with photos from
  1945 to 1965.

=== STAGE 12: PHONE ===
- KavachPay: PAID slip and both Rs. 600 slips fully visible. InferScale and NeuroFin: bigger
  words, fewer and bigger people. No empty paper under notices. ARTC and InferScale must not
  feel alike. In the rain, the man with the sack never comes close to the newspaper boy.
- New scenes get their own phone composition, not a shrunken one.
- No stutter in the first 5 seconds on a slowed-down processor.
- Aim: 8 or more from both judges on the phone.

DONE WHEN
- A test measures every walking person at slow, normal and very fast scrolling, at 30, 60 and
  144 Hz. Nobody is over the limit, no planted foot slides. I get a table: before, after.
- Festival tests with a set clock: one minute before midnight in India is normal, one minute
  after is the festival. Same result for visitors in Mumbai, London and New York. An ordinary
  day looks exactly like the site without festivals.
- I get recordings at real speed of every stop, room and new scene, and screenshots of every
  room and festival, desktop and phone (390x844 and 360x740). You watched them all yourself.
- All facts are real text, work without JavaScript and by keyboard, and match content/facts.ts
  and content/evidence.json. With reduced motion, everything changes simply and stands still.
- New scenes and festival pictures load only when needed. First load under 190 KB, smooth,
  tests green on GitHub.
- At the end: a list of what still looks weak, and what felt like too much and was removed.

DON'T TOUCH
- The painted style, colours, fonts, sill menu, the desktop layout of the six rooms, the
  first screen's painting (except festival days), simulation results and clocks, my facts.
- No invented facts or numbers. Internship exactly: "Software Development Intern, Infotech
  Financials, June to August 2026", nothing more. KavachPay: "Built by a team of four", never
  who built what. Nothing about availability, no phone number, no private photos, no secrets,
  no real market data.
- No AI pictures on the site, no sound, no new library, no tracking, no spending. Movement
  data only from CMU, Quaternius and 100STYLE. Never ask strangers for tests.
- Never take over the visitor's scrolling. Your windows stay on Desktop 2, without focus.
- Commits as Neel Kachhadia <kachhadianeel155@gmail.com>, no AI attribution. No force-push,
  no push to main and no merge without my OK.

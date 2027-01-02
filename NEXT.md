# NEXT: the final work order (branch `site-next`, 2 January 2027)

Below the line is Neel's order, word for word. **It is the only valid one.** It replaces the big round of 12 stages and everything before it (those texts: `git show 1d2259a:NEXT.md`). Read it again before every part. Tick a part only when its tests, push and preview link are done.

## Progress

- [x] Part 1, repair the live site: **done and live** since 2 January 2027, merge `a2c3e49` (the one merge Neel allowed unasked; every other one: ask first)
- [ ] Part 2, me (Neel as the Investigator): open. His looks are in "Asked for later", point 3
- [ ] Part 3, the quality bar: **in work**. Done: A, the study (JURY.md; the hard flick and the way back not looked at yet); D, the desk corner in both ways, at `/studio` (Claude's choice: way 2, waits for Neel). **Take `app/studio` and `public/studio` out before any merge to main**
- [ ] Part 4, the intro: open
- [ ] Part 5, walking from case to case: open
- [ ] Part 6, me in every room: open
- [ ] Part 7, "How it works": open
- [ ] Part 8, the tram ride and the tea break: open
- [ ] Part 9, festivals (finished by 11 January): open. Built before this order, not live: Makar Sankranti and Republic Day (`4067e05`)
- [ ] Part 10, later: open

From the old round, done and live since 2 January 2027: its stage 1 (speeds, boards, last screen), merge `56a67a2`.

## Asked for later

Neel's order of 2 January 2027, after part 1 went live, word for word:

```
ORDER: FIRST THE FIXES, THEN THE INTRO
Save this word for word in NEXT.md under "Asked for later".

1. Do the whole list "FIX NOW: THE INVESTIGATOR, AND THE CUTS BETWEEN SCENES", A to E. Start with
   A, then C, D, B, E. Push after each letter, so I can see progress.
2. When all five are done and every test is green: put the picture sheets into git under
   jury/investigator and jury/between, send me the preview link and STOP. My reviewer tests it
   again. Nothing goes live before I say yes.
3. While you wait for my answer, start the intro:
   - the desk corner in both ways (part 3 D), only this one corner
   - 3 drawings of me (part 2). My looks: long hair, glasses, no beard, no moustache, broad and
     heavy build, light brown skin, about 20. Calm and friendly, never a joke about my body.
4. Then one rough intro I can walk through, simple shapes, flat colours, from the first picture
   to the office: only timing, way, door and lamp. Then the 3 versions, I choose, then you paint
   and build it.
5. Festivals are finished by 11 January, in between.

After every point write me 4 lines: what is new, where I can see it, what I must decide, what is
next. If you need an answer, ask at once and go on with something else meanwhile.
No merge without my OK. All other rules in NEXT.md stay the same.
```

**Open:** the list "FIX NOW: THE INVESTIGATOR, AND THE CUTS BETWEEN SCENES" (A to E) did not arrive with this order and is nowhere on this PC or on GitHub. Neel was asked for it at once. Put it here word for word when it comes; it goes before everything else.

---

THE DALAL STREET LEDGER: FINAL WORK ORDER, 2 JANUARY 2027

START
- Work only in D:\Neel.OS-site, branch site-next (last known commit 1d2259a). D:\Neel.OS is
  the old film branch. Read CLAUDE.md, PROGRESS.md and the end of JURY.md.
- Save this word for word in NEXT.md as the only valid order. It replaces everything I sent
  before. Update CLAUDE.md to match. If you are in the middle of something, finish that step,
  push it, then start here.

THE STORY (everything follows from this)
The Investigator is ME, Neel Kachhadia. A young engineer in the Bombay of the 1950s with his
own office on Dalal Street. The visitor follows me: to my office, then from door to door,
through six cases. In every room I collect the proof and stamp the file. Walking is the main
way. The tram is only a part of the street.

HOW YOU WORK
- Round table: ChatGPT, Gemini and you. Everyone thinks alone first, then every idea goes to
  every model without names. Nobody forces an idea or votes for their own. My ideas may lose,
  the story above may not. At most 2 rounds per part, no jury for bugs (part 1).
- Judge real screenshots and recordings next to today's version. Every word goes into JURY.md.
- After each part: tests, push, preview link, what is still weak. Go on without waiting,
  except where I say "ask me". Read this order again before every part.

=== PART 1: REPAIR THE LIVE SITE ===
Small repair in today's design. Do not polish what later parts replace.
A. Pacing. Measured at all six stops: street and opening take 1.5 screens, the finished room
   stands still for only 0.15 (.hold 165vh in globals.css; RIDE, ARRIVE, IRIS in
   lib/engine.ts). At 700 px a second you see the room for 0.2 s.
   - Finished room at least 1.5 screens, street and opening together at most 1.
   - The room's event plays once by itself when the room is open and scrolling has been calm
     for half a second. Any press takes over at once. Same simulation, same results.
   - Wherever somebody stops, the picture is complete. After a hard flick a flat sketch with
     other houses shows first: prepare earlier, and a sketch must match the painting.
   - First screen: in 1 of 4 loads the painting was missing after 4 s and the words were
     unreadable. Find the cause. Dark ground until the picture is there. Test 30 fresh loads.
B. Characters. Filmed frame by frame at ARTC:
   - The governor in lib/tier.ts went high -> mid -> lite in the middle of a scene: the man
     jumped into the door and everybody froze for the rest of the visit. Save extras first,
     then sharpness. Change to still pictures only off screen. It may get better again.
   - Only 8 poses per stride, so bodies glide and legs jerk. At least 24 poses, and the DRAWN
     foot that carries the weight is pinned to the ground. The test measures drawn outlines.
   - People walk through each other. They keep their distance, wait or walk around.
   - Getting off the tram needs a real step down. The arrival takes at most 3 s.
   - Nobody stands like a statue. Check everybody in all rooms and stops.
   - Limits: walking 0.8 body heights a second, hurrying 1.4, running 2.5.

=== PART 2: ME ===
The man in the blue coat gets a complete rework.
- He is me: a young man, about 20, clever, calm, friendly. Not a hard detective. No trench
  coat, no magnifying glass, no gun, no pipe.
- Looks: [NEEL: hair, glasses or not, beard or not, build, skin tone, in one line]. If this
  line is empty, ask me once and go on with other parts. Never guess from a photo on the
  internet. If I give you a photo, it stays outside git and is never shown.
- Clothes of a young professional in Bombay, 1950 to 1960: for example light shirt with rolled
  sleeves, high trousers, leather sandals or shoes, pen in the pocket, wristwatch, and one
  thing that makes me recognisable from far away. The case file is always with me.
- 3 different designs: front, side, back, walking, writing, looking at you, small in the
  street and big in the office. Send me the pictures. I choose.
- The best figure on the site: face, hands and eyes readable, own way of walking, real small
  gestures: key, lamp switch, opening a file, stamping, a short look back to see if you follow.
- He speaks as "I", in short handwritten notes. Only true facts. Every sentence he says is
  marked [DRAFT] until I have read it.
- The last screen says in one short line that this man is a drawing of me.

=== PART 3: THE QUALITY BAR ===
A. STUDY THIS SITE BEFORE YOU DRAW ANYTHING
- Site: https://ayaanbagawan.in  Code and how he made it:
  https://github.com/Ayaan2316/the-case-file
- Open it at 1920x1080 with the graphics card on (GPU=1), sound off, wait until it is loaded.
  Also once at 390x844. Scroll slowly, normally, with a hard flick, and backwards. Look at
  these places (share of the page scrolled):
  0 to 8 % corridor and closed door · 8 to 14 % the door opens, you go in · 14 to 26 % the
  whole office · 27 to 36 % the desk, folder opens, page turns · 37 to 58 % one project after
  the other · the end, phone and drawer with the résumé.
- Write into JURY.md, each in one or two sentences: where the light comes from and bounces
  back; how you can tell wood, metal, paper and plaster apart; how many layers of depth; which
  things tell something about him; why it feels like going in and not like zooming; where it
  stands still to read; what is weak and we do better. Then: how do WE do each point?
- Learn the method from README.md, docs/DEVELOPMENT.md, lib/cameraPath.ts (walking and standing
  still) and lib/quality.ts (saving power). Copy the repo to a folder outside D:\Neel.OS-site
  and do not run its scripts.
- The repo has no licence: take the quality and the method, not the work. No code, text,
  layout, camera path or look. His screenshots stay outside git.

B. OLD BOMBAY, NOT HIS OFFICE. Check everything with real photos from 1945 to 1965:
- limewash in green, blue or cream, damp and peeling near the floor, painted dado line; exposed
  stone in the arcade; patterned cement floor tiles; teak doors and window frames, coloured
  glass over the door, louvred shutters, wooden partition with frosted glass, iron grille
- ceiling fan, enamel lamp, round black switches, wires on the wall, teak desk with leather top,
  cane chair, shelves with cloth-bound ledgers tied with string, pigeonholes, steel trunk,
  typewriter, heavy black telephone, ink bottles, blotter, brass paperweight, rubber stamps,
  clay water pot, glass of tea, calendar, wall clock, umbrella and bag on a hook, plant
- No brand logos, no gods as decoration, nothing later than the 1960s.

C. FREE 3D ASSETS ARE ALLOWED NOW
- For common things like tables, chairs, lamps, books, fans, doors, pots, and for wood, stone,
  plaster, metal and cloth. Best sources: Poly Haven and ambientCG (CC0), Quaternius and Kenney
  (CC0). Other sources only if the page of that single file clearly says CC0, or CC BY with the
  author's name. Nothing with NC, ND, "editorial", "personal use" or no clear licence. Nothing
  ripped from games or films.
- No payment, no new account, no accepting terms for me. If a good one needs a login, give me
  the link and go on with another.
- Each file goes into SOURCES.md: name, author, link, licence, date, where used. CC BY authors
  also get a small credits list on the site. Raw files stay outside git, only what the site
  really needs goes in, small.
- Never use one as it comes. Put it into our world: our colours, correct for the time and for
  Bombay, worn, painted, same light as everything else. Things that make it Bombay, like the
  clay pot, cloth ledgers, door, grille, signboards and tram, you build yourself if no free one
  is right.
- No AI-generated models, textures or pictures.

D. HOW IT GETS ON THE SITE: TEST TWO WAYS
Build the desk corner (lamp, desk, wall, chair) once in Blender and bring it to the site in both
ways:
  1. painted layers: perspective, light and shadow come from Blender, colours, brush strokes and
     paper grain are ours
  2. real small 3D in the browser with OGL, which the site already uses: light baked in Blender,
     brush strokes and grain on top, so it looks painted
- Compare: richness of light and material, our painted style, how well you can walk through it,
  speed on a slowed-down processor and on a phone, size. Arcade, doors and office may use way 2
  if it clearly wins. The people stay our drawn figures and must stand correctly in the light,
  with a real shadow. The six rooms keep their painting.
- Three questions before you go on: as rich as the other site? Still our painted style? Clearly
  Bombay? All three must be yes. Send me: his office, both tests, and one honest sentence on
  what is still missing.

=== PART 4: THE INTRO: FOLLOW ME TO MY OFFICE ===
1. FIRST PICTURE, without scrolling: an old stone arcade on Dalal Street in the evening, at eye
   level. Left: wall with painted signboards. Above: a row of hanging lamps. Right: open arches
   to the street. At the end: a double door, a lamp above it, my name on the board and painted
   on the glass. The office behind it is still dark. In the nearest arch only the FRONT of the
   tram, lamp on. My name big on the left as real text, "Backend and AI engineer, Mumbai".
   Internship, degree, Résumé and "Ride the tram" can be reached at once.
2. WALKING: the whole tram rolls past behind the arches, so you see it in pieces. I get off,
   step into the arcade with my file, look back at you for a moment and walk ahead. Arches,
   lamps and signs pass at different speeds, light falls in stripes on the floor.
3. MY DOOR: I take out the key, unlock it and go in. It is dark. I switch on the lamp, and warm
   light comes through the glass and onto the floor of the arcade. This is the big moment.
4. GOING IN: you follow. The frame passes you left and right, then the office opens up.
5. MY OFFICE: I hang up my bag and go to the desk. My facts are on real things: framed degree,
   letter of appointment for the internship, two newspaper cuttings for the achievements, adding
   machine with paper strip for 900,000 of 900,000 and 360 of 360 with README links, six case
   files on the desk, a small book with about me, languages, contact. One event: I pull the
   handle, the machine prints number and source. After 10 seconds you know what I do, where I
   worked, what I study and one proven number.
6. I take file No. 1 and go out. You follow me to ARTC.
- The open book under the first screen is gone. /ledger and /resume stay plain, fast reading
  pages. /ledger gets better looks. Not the same sentence on three screens.
- At most 1.5 screens from the first picture to the open door, 0.5 to 0.7 for the door, then the
  office stands still for at least 1.5. No loading screen: the first picture is there at once as
  a finished painting, and anything heavy loads quietly behind it.
- Phone: its own upright picture, door bigger and in the middle, my name on top.
- 3 versions of light and composition as rough moving tests. Send me recordings, I choose.

=== PART 5: WALKING FROM CASE TO CASE ===
- Scrolling = walking on the pavement at eye level, me a few steps ahead. Each case is a
  building with its question. I open the file, you read the question, I open the door and go
  in, you follow.
- Through the door must feel like walking, not zooming: door frame, threshold, then the room
  with its own light; several depths; a very small rise and fall for 3 or 4 steps; a short
  slowing down before the door. No circle, no blur, no half-painted room.
- Six different doors: shutter, press-room gate, hotel door, bank grille, big exchange doors,
  shop door with a bell. Same material quality as part 3.
- From room to room at most 0.7 screens, door included. Finished room at least 1.5 screens.
- It follows the scroll in both directions, at every speed. Who scrolls very fast finds me
  already inside. Nobody races, jumps or is blocked. No snapping, never take over the scroll.
- A file in the office, a signboard in the arcade or Cases takes you to a room in under 0.5 s.
- Build ARTC completely first: street, door, room, stamp, out again. Send me the preview. I say
  yes, then you do the other five.

=== PART 6: ME IN EVERY ROOM ===
- I come in with you and go to my place, in every room another one, a little hidden but fair:
  ARTC in the waiting line with my watch; InferScale at the press, a fresh page against the
  light; FleetRight counting beds; KavachPay at the writing desk, comparing two slips;
  BharatTerminal in the crowd, all look at the board and only I look at you; NeuroFin needs a
  clever idea, because there is only a book and a hand: maybe it is MY hand.
- Press me: I look up, point at the key evidence, and my notebook comes closer with the FINDING
  in my handwriting: one line on what this case proves, one true number if there is one, and the
  link to "How it works".
  - ARTC: 900,000 of 900,000 answered, slowest 1 in 100: 1.732 ms.
  - InferScale: 2,462 requests offered, zero invariant or hard-capacity violations, and what
    was given up for the faster first word.
  - FleetRight: 360 of 360 corrupted plans refused by a second checker.
  - KavachPay, BharatTerminal, NeuroFin: what the design makes sure of. Say that it is a design
    rule, not a measurement. KavachPay and NeuroFin are team work, so I say "we" there.
- After the room's event I stamp the file ANSWERED. This also happens when nobody presses
  anything. In the office and on the last screen the files show their stamps.
- I never hide a number, sign, button or the event. Who never finds me misses no fact.

=== PART 7: "HOW IT WORKS", A REAL PAGE ===
- The room's own paper lifts, bends and turns over with weight and shadow in about 0.7 s. "Turn
  back", Escape or a press outside turns it back.
- Aged warm paper, fibres, worn edges, ruled lines, red margin, ink darker where the pen
  stopped. Each room its own kind: telegram form, newspaper proof, hotel register, bank ledger,
  bazaar slip, household account book.
- Headings like a Bombay sign painter, numbers and short answers like a ledger clerk. Test 3 or
  4 free fonts (OFL), for example Kalam and Yatra One, licences in SOURCES.md, loaded with the
  page. Long text stays easy to read: at least 18 px, strong contrast, no handwriting.
- First, in 20 seconds: the problem, how it is solved, what is proven, what is only a
  simulation, link to the code. Details below.

=== PART 8: THE TRAM RIDE AND THE TEA BREAK ===
- The tram otherwise only passes by. "Ride the tram" starts THE RIDE: the good painted stops,
  weather, skylines and passengers we have now live here. The conductor punches a ticket, you
  get off, go in, get on again. "Get off and walk" always works.
- Halfway, between case 3 and 4, I take a tea break in an Irani café with a big painted board of
  MY HOUSE RULES, short, with dry humour, each with one line of proof and a way to its room:
  No guessing, missing data stays blank (BharatTerminal). No spending the same money twice
  (KavachPay). No more than three tries (ARTC). No marking your own homework, a second checker
  decides (FleetRight). No long job waits forever (InferScale). Press a rule and something short
  happens in the café. Invent the café, do not copy a real one.
- If the café is not as good as BharatTerminal, leave it out and tell me.

=== PART 9: FESTIVALS (finished by 11 January, do it in between) ===
- Festival today in India = festival street. No festival = normal street, nothing extra. Checked
  in the browser at the moment of the visit.
- Makar Sankranti, 14 January: 8 to 12 kites per dry scene, 4 to 6 on a phone, different sizes,
  people on 2 or 3 roofs, never in front of a name, sign or button, none in the rain.
- Republic Day: lights instead of flags where it is evening. Phone, BharatTerminal stop: a dark
  line cuts the festival paper in two, fix it. Festivals must also fit the new arcade.

=== PART 10: LATER, IN THIS ORDER ===
1. Atmosphere: BharatTerminal as a loud trading hall, silent when the feed is cut. One strong
   piece of air for every other room. Real bodies for conductor, passengers, balcony brokers.
2. Small reactions: everything you touch answers like its material in 80 to 300 ms.
3. Easter eggs, at most 7, listed in EASTER-EGGS.md: tram ticket with six punches and my email,
   Morse N-E-E-L, your word as the headline, the vault, the saluting inspector, console greeting.
4. The other festivals, Diwali first. Maharashtra list, then DoPT, then a Mumbai panchang, with
   sources. Equal care for every community. Gods, holy texts and prayer are never a button or a
   joke. No decoration on Muharram and Good Friday.
5. Phone: bigger words in InferScale and NeuroFin, STOP must not hide A2, no empty paper.

DONE WHEN (every part)
- A test scrolls everything forwards and backwards at 300, 700, 1500, 3000 and 8000 px a second,
  with wheel, trackpad, finger, Page Down, End, Home, scroll bar and sudden turns, desktop and
  phone, also with a processor slowed down 4 times. At 700 a finished room stands still for at
  least 2 s, at 1500 at least 0.9 s. No incomplete picture, jump, freeze or sliding foot, and no
  two people on the same spot.
- You film every person frame by frame and look yourself. I get recordings at real speed and
  screenshots, desktop and phone (390x844, 360x740), and a table before and after.
- All facts are real text, work without JavaScript, by keyboard and with reduced motion, and
  match content/facts.ts and content/evidence.json.
- First load under 190 KB of code. 3D and big pictures load only when needed: arcade and office
  together at most 4 MB on desktop and 2 MB on a phone. Weak devices and "save data" get the
  painted still version, which looks finished too.
- Tests green on GitHub, never made weaker to get green. You list honestly what still looks weak.

GOING LIVE
- Part 1: YES, merge once when finished, green and checked. Then test the live site. If it is
  broken, normal revert and tell me. Every other merge: ask me first.

DON'T TOUCH
- Our painted style and colours, the sill menu, the desktop layout of the six rooms, simulation
  results and clocks, my facts. Internship exactly: "Software Development Intern, Infotech
  Financials, June to August 2026". KavachPay: "Built by a team of four", the four names only
  under "How it works", never who built what. Nothing about availability, no phone number, no
  private photos in git, no secrets, no real market data.
- No cork board, red string, polaroids, police tape, blood or murder. Nothing dark and noir. No
  sound, no AI pictures on the site, no new library, no tracking, no spending. Movement data
  only from CMU, Quaternius, 100STYLE. Never ask strangers for tests. Your windows stay on
  Desktop 2, without focus.
- Commits as Neel Kachhadia <kachhadianeel155@gmail.com>, no AI attribution. No force-push, no
  push to main and no merge without my OK.

# PROGRESS

## PART 1 OF THE FINAL ORDER, 2 January 2027, night (branch `site-next`; order and ticks: NEXT.md)
What the visitor notices, measured on the live site of the day before and on this version (1440x900; phone 390x844 in brackets):

| | Before | Now |
|---|---|---|
| A finished room stands still, scrolling 700 px/s | 0.06 to 0.08 s (0.17) | 2.2 s (2.3) |
| ... at 1500 px/s | 0 s (0 to 0.04) | 0.96 to 1.02 s (1.06) |
| Street and opening, at 700 px/s | 2.0 s (1.8) | 1.2 s (1.1) |
| The room's event | only after a press | plays once by itself when the page rests; a press takes over at once |
| Drawings in a stride | 8 | 24 |
| A standing shoe moves, at most | not measured on the drawing | 0.5 px |
| From the standing tram to the door | 8.0 s (7.6) | 2.6 s (2.4) |
| 30 fresh loads, slow connection: painting missing after 4 s | 1 of 4 in Neel's test | 0 of 30 (0 of 30); there after 0.9 s, worst 2.0 s |
| Saving power | dropped to still pictures in the middle of a scene | fewer extras, then a softer picture; still pictures only off the screen; comes back |

**Live since 2 January 2027**, merge `a2c3e49` of the tested commit `9dfbc6d` (464 tests green, [run 53313589329](https://github.com/Neel-Kachhadia/Neel.OS/actions/runs/53313589329)). Checked afterwards on the live address: `live-check` all well on both sizes, 120 fresh loads with no painting missing after 4 s, a room stands 2.2 s at 700 px/s and 1.06 s at 1500 (phone), no festival shows. From the tram to the door on the live site in real time: 2.95 to 3.08 s desktop, 2.4 to 2.5 s phone (2.58 on the stepped clock).
- All scroll distances are in `lib/pace.ts` (RIDE, ARRIVE, IRIS) and `.hold` in globals.css. The six streets and room paintings are made ready after the first move of the visitor; whoever is faster waits at the shut door until the room is there.
- New tests: visit.spec (whole visit, every speed and input, 4x slower processor), feet.spec, firstload.spec. GitHub now runs eight parts.
- The Still version loads `public/people/still/` and is at 1.9 MB of its 2 MB.
- **The festivals are NOT live:** `WAITS` in lib/festivals.ts keeps the two published addresses ordinary until Neel says yes. Previews show them. To go live: empty the list.
- Pictures and films (this PC only): review/part1-2027-01-02. Tools: visit-record, film-stop, film-room, first-load.
- Weak: at a normal scroll the room opens before the Investigator has reached the door (he needs 2.6 s, the scroll 0.7 s); the growing circle stays until part 5; passengers in the tram are old simple figures; on the phone people and the smallest words are small; no real phone has been tried; with other heavy work on this PC the first rooms ran at 43 pictures a second and two saving steps.

## STAGE 3: BUILT, WAITS FOR NEEL'S OK TO GO LIVE (2 January 2027, evening, branch `site-next`, not on `main`)
- On 14 January (Makar Sankranti) kites fly over the first screen and the stops, two boys on a roof hold one; in the rain (InferScale) nobody flies one. On 26 January (Republic Day) the flag flies on the first screen and the stops, a mother and a child with a paper flag stand on the pavement; at the hotel, after dark, the building has bulbs instead of a flag. One true sentence stands on the paper by the tram, on the street only, never in the rooms.
- `lib/festivals.ts` is the one table (dates with sources); `lib/festive.ts` draws, and is fetched only on the day. Look at it with `/?day=2027-01-14` and `/?day=2027-01-26`. Tests: tests/festivals.spec.ts (midnight in India seen from Mumbai, London and New York; an ordinary day loads nothing).
- **Question for Neel: 14 or 15 January?** The Government of Maharashtra's list does not name Makar Sankranti. The central list for offices in Maharashtra says 14 January; by his order that one counts, so it is 14. The Mumbai panchang (drikpanchang.com) says 15 January, because the sun crosses at 9.14 in the evening of the 14th. Changing it is one date in two places of lib/festivals.ts.
- Pictures: jury/festivals. Every word of the jury: end of JURY.md. Recordings (this PC only): review/festivals-2027-01-02.
- Weak: on a phone only one kite or one flag at a stop; BharatTerminal's stop runs at about 29 pictures a second on full motion while recording on this PC.

## MERGED TO MAIN ONE TIME, 2 January 2027
`56a67a2`, a normal merge with Neel's OK, live at https://neelkachhadia.vercel.app. The live site was checked on both sizes with `scripts/live-check.mjs`: all well, all pictures looked at. Recordings of the six stops (this PC only): review/stops-2027-01-02.

## STAGE 1 IS DONE, 2 January 2027, evening (branch `site-next`)
Newer than the checkpoint below; where they differ, this counts.
- Stage 1 is finished and green on GitHub ([run 53292952054](https://github.com/Neel-Kachhadia/Neel.OS/actions/runs/53292952054), `a1d9759`). What was repaired: NEXT.md, "Stage 1 in detail".
- Neel's answers (word for word in NEXT.md, "Asked for later"): merge to `main` one time after stage 1 is green; the new first screen; stage 3 before stage 2; both lines OK; the film after the big round; **no other merge without his OK**.
- Decided by Claude, Neel may overrule: the clerk wipes a row in 2.6 s; the tram's last run is 0.17 of a screen (phone 0.24), at most 0.62 of the street's measure a second; 8 walkers on a street instead of 11.
- `scripts/live-check.mjs <address> <folder>` looks at the whole published site on both sizes (first screen, stops, rooms before and after a press, /ledger, /resume, PDF, links, power cut). `scripts/stops-record.mjs` records the stops at three speeds.
- Still weak: a growing circle opens the rooms (stage 4); at normal speed the Investigator is still on his way when the room opens; passengers, conductor and balcony brokers are old simple figures (stage 2); the ledger is flat (7); small words, crowded people and empty paper on phones (12); the clerk's ladder passes other rows while he works; nobody has tried it on a real phone.

## CHECKPOINT, 2 January 2027, 00:25 IST (branch `site-next`)

### 1. Where we are
The site is one painted world: first screen, ledger, six tram stops, six full-screen rooms, last screen. Neel's big work order of 12 stages is in NEXT.md, and only stage 1 (bugs) has been started. Stage 1 is written and pushed, but not ticked: a few points are missing (NEXT.md, "Stage 1 in detail"). Nothing of this is on the live site, which still shows the much older version of 14 December 2026. Work has stopped here because Neel asked for a checkpoint; go on when he says so.

### 2. Branches
All are pushed, and GitHub has the same last commit as this PC. There are no stashes. Worktrees: `D:\Neel.OS` (`anime-film`), `D:\Neel.OS-site` (`site-next`), `D:\Neel.OS-bazaar` (`bazaar-atmosphere`, old).

| Branch | Last commit | What is in it | Merged | Tests | Preview |
|---|---|---|---|---|---|
| **`site-next`** | newest: `git log -1`; last code commit `451115d` | the big round, stage 1 | no | **red**: 341 passed, 5 failed (3 tests), [run 53181126288](https://github.com/Neel-Kachhadia/Neel.OS/actions/runs/53181126288) on `451115d` | https://neel-ek3kkgg8x-kachhadianeel155-9935s-projects.vercel.app (same code as `451115d`) |
| `site-full-world` | `64cadfc` | six full-screen rooms, real bodies, rain. Contained in `site-next` | no | green, [run 53143396880](https://github.com/Neel-Kachhadia/Neel.OS/actions/runs/53143396880) | https://neel-24vq46t3r-kachhadianeel155-9935s-projects.vercel.app |
| `site-portfolio-2` | `caa1330` | the round before. Contained in `site-next` | no | green, run 53019661803 | https://neel-5lw2c0617-kachhadianeel155-9935s-projects.vercel.app |
| `main` | `1e41d5f` | the live site, 14 Dec 2026 | is main | red, run 49334869814 | live, see 3 |
| `anime-film` | `cc4f827` (only a signpost to `site-next`; the last film commit is `fe5c3dc`) | opening film "The Stamp That Stopped", one shot of ten; its own checkpoint is in its PROGRESS.md | no | not run | https://neel-ciu6f5g7y-kachhadianeel155-9935s-projects.vercel.app |
| `book-film-free` | `7b5b756` | nine film ideas, two rough films. In `anime-film` | no | not run | not checked |
| `book-film` | `e289530` | the film "The Book That Wouldn't Shut" (`/lab/book`) | no | not run on GitHub | not checked |
| `film-second` | `dea4171` | the film before that (`/lab/third-witness`) | no | not run on GitHub | not checked |
| `film-rupee` | `8d154cb` | an older film | no | red on `072984f`, the last run | not checked |
| `film-loader` | `8d2c44b` | an older film and loader | no | red on `1a1ce3d`, the last run | not checked |
| `two-stories`, `prototype-feel`, `loader` | `6ea76fc`, `19b1948`, `e8af602` | December trials (1950 and today side by side, and others) | no | red, green, green | not checked |
| `bazaar-atmosphere`, `cast-artc`, `cast-bharatterminal`, `cast-fleetright`, `cast-kavachpay`, `fix-tram-door`, `hero-credits`, `hero-fit`, `tram-platform` | see `git branch -v` | old work | yes, in `main` | not checked | not checked |

A preview link asks for a Vercel login (answer 302 without one): Neel can open it, strangers can't.

### 3. The live site right now
https://neelkachhadia.vercel.app (https://neel-os.vercel.app leads there), from `main`, `1e41d5f`. Opened and looked at on 2 January: the old film poster ("in THE DALAL STREET LEDGER"), dark menu at the top right, rooms as a picture beside a pale panel, Stock Register, credits, "Case closed". No error on the page. /ledger and /resume answer. **It still names the KavachPay team members one by one; the new branch says only "Built by a team of four".**

### 4. What works, what is broken or weak
**Works** (seen in pictures and tests on `451115d`): first screen, ledger, résumé, all six stops, all six rooms with their events, the last screen. All walking people keep the speed limit.

Speeds on a desktop, the highest of slow, normal and very fast scrolling at 30, 60 and 144 Hz (body heights a second; full tables in jury/checkpoint-2027-01-02/speed-*.txt):

| Who | Before (`64cadfc`) | After (`451115d`) |
|---|---|---|
| The Investigator to the door | 63.2 | 0.7 |
| The Investigator inside the tram | 5.8 | 0.7 |
| Passer-by | 29.5 | 0.7 |
| Runner (BharatTerminal) | 28.0 | 0.8 |
| Porter (FleetRight) | 18.7 | 0.7 |
| Telegraph clerk (ARTC) | 6.9 | 0.7 |
| Boy (NeuroFin) | 4.3 | 0.7 |
| People on the pavement | 0.3 | 0.6 |
| The street, screen widths a second | 1.7 | 0.3 (phone 0.5) |
| Planted foot slides, px in one picture | 0.3 | 0.0 |

Strides a second: before up to 113, now at most 1.4 (limit in the order: about 1 walking). Phone: table for ARTC and BharatTerminal only, same values.

**Broken or weak, most important first**

| Fault | Where | How to see it | Tried | Best guess |
|---|---|---|---|---|
| "Refuse the next fetch" can pass without one blank row | BharatTerminal, phone | `#bharatterminal` at 390x844, press it, wait 6 s | nothing yet | lib/bharatterminal-sim.ts `createBoard`: the clerk is slower now and busy with the top row; the refusal lasts only 4 s. Let him take run-out rows first after a refusal; leave the clock alone |
| The inspector covers the word PASSED | FleetRight, phone, when floor 1 is closed | press "Inspect the plan" first thing | nothing yet | lib/lodge.ts puts the sign on the closed floor; on floor 1 it should hang one floor higher |
| PAID is cut off | KavachPay, phone | press "Send both payments" | left for stage 12 | the phone painting ends too high |
| A circle opens the rooms | every stop | scroll past the arrival | left for stage 4 | lib/engine.ts `stop()`, `--iris` |
| Still pictures are older than the code | reduced motion and no WebGL | `/?tier=lite` | not baked again | `scripts/export-placeholders.mjs` |
| The ledger is flat and cut by the sill | first page, /ledger | look | left for stage 7 | |
| People overlap, signs hidden, small words | InferScale and NeuroFin, phone | look | left for stage 12 | |
| Old simple figures | tram passengers, conductor, balcony brokers | look at any stop | left for stage 2 | |
| Nobody has watched the new movement as a recording at real speed | all stops | | only stills were looked at | |
| A phone on its side makes room text small | all rooms | | | |

### 5. Tests
- **GitHub, whole suite:** run [53181126288](https://github.com/Neel-Kachhadia/Neel.OS/actions/runs/53181126288) on `451115d`: **red**, 341 passed, 20 or so skipped, 5 failed. Three different tests, none of them chance:
  1. doors.spec "a walker passing behind the tram shows in the platform opening...", both sizes, and 2. motion.spec "walkers behind the tram are never left out...", both sizes: they expect exactly 7 pavement walkers in every picture. Since stage 1 there are 11 along the whole street, and those off screen are not drawn (lib/street.ts, the `continue` after `gaitOf(P, `walker...`)`). On this evidence the tests are old, not the street: change them to "a walker who is on screen is never missing in the next picture". Check by eye that nobody vanishes on screen.
  3. pace.spec "inferscale's room", phone only: "somebody walked" got 0.06 body heights, the test wants 0.3. Best guess: in the narrow phone queue people stand so close that the meter mixes them up, or a place in the queue is that short. Look first, then lower the number for the phone.
  The later commits change only text and pictures and were pushed without a run.
- **On this PC, on the code of `451115d` (1 and 2 January):** bharatterminal-sim.spec: 13 of its 14 old tests in one run, then after a repair to the clerk 5 of them again and the 3 new ones, all passing; not all 17 in one run here · pace.spec: the four rooms, the page's own scrolling, ARTC's street on both sizes · motion.spec, the four rewritten tests, on both sizes · lines.spec for 1440 wide, 390 and 360 · press.spec BharatTerminal. Not run here: pace.spec for the other streets to the end (my own time limit stopped them), everything else.
- **Sometimes fail without reason** (slow graphics on GitHub): motion.spec and tram.spec, doors.spec where they wait for a frame; containment.spec lite on a phone (from older rounds; none of them did so in the last run). Look at the message before running again.

### 6. Decisions
**Neel:** full screen for all six rooms; the wooden sill as the menu; MPFB 2.0.18 and the MakeHuman assets may be downloaded, nothing else; movement data only from CMU, Quaternius, 100STYLE; no AI pictures on the site; no sound; KavachPay only "Built by a team of four"; the internship line word for word; stage 7 or 8 is left out if it is not as good as BharatTerminal; no jury for plain bugs.
**The jury:** people as cut outlines of real bodies; the order of the five rooms; all votes in JURY.md.
**Claude alone, Neel may overrule:** walking at 0.68 and never over 0.8 heights a second; the tram waits while the Investigator steps down; the exchange clerk takes 2.8 s to wipe a row (1.1 before), because he has to hold on; the note after a refusal, "A fetch succeeded. The clerk chalks the prices back in." (OK by Neel, 2 January); the credit "the people are traced from MakeHuman figures" (OK by Neel, 2 January).
**Rejected by Neel, don't suggest again:** the terminal desktop, the observatory, glossy paint or dye looks, marble and gold, white or indigo palettes, a picture beside a form, pop-ups, the circle transition, the ledger as the front page, a 3D look, an entry gate or loader, asking strangers for tests.

### 7. Questions waiting for Neel
1. **Merge `site-next` to the live site?** Recommendation: yes, once stage 1 is ticked and its run is green. The live site is weeks old and names KavachPay's team members.
2. **Which first screen?** Both judges give the new one 8.5 or more on a desktop. Recommendation: keep the new one (it is what the branch shows).
3. **Stage 3 before stage 2?** Recommendation: yes, because of 10 January.
4. **The two new sentences marked [DRAFT] in 6.** Recommendation: keep both.
5. **The opening film** has its own questions in PROGRESS.md on `anime-film`. Recommendation: after the big round.

### 8. Only on this PC, not in git
| Path | Size | What for | How to get it again |
|---|---|---|---|
| `C:\people-work\` | 760 MB | workshop for the people: `dl\` (MPFB 2.0.18, MakeHuman assets, 312 MB), `blender-user\` (370 MB, both installed), `people\out\` (renders of the 8 newest people), my meter results and test pictures. All scripts are in git, `scripts/people` | download both again (links in SOURCES.md), install into Blender, run `scripts/people/run.sh` |
| `D:\Neel.OS\art\film-second\raw\mocap\` | 603 MB | movement data: CMU, and what the films used | mocap.cs.cmu.edu and the links in art/film-second/MOTION.md (branch `film-second`) |
| `D:\Neel.OS\art\*\raw\`, `film\pictures\`, `film\work\`, `film\out\` | about 3.3 GB | films: painted pictures, recordings, frames | list with "can it be made again" at the end of film/README.md, branch `anime-film`. **The painted pictures can't be made again** |
| `D:\Neel.OS\review\`, `mockups\tmp\`, `mockups\shots\`, `.shots\` | 700 MB, 5.5 GB, 239 MB, 21 MB | old recordings and test pictures | not needed; contents not checked |
| `D:\Neel.OS\neel-os\`, `neel-os.zip` | 719 MB, 193 MB | the old project, kept private by .gitignore | private archive repo Neel.OS-archive; not checked that it is complete |
| `D:\Neel.OS-site\.shots\` | 68 MB | pictures and briefs of the last rounds | not needed, words are in JURY.md |
| `C:\Users\Neel\AppData\Local\Temp\claude\s\470461677439` and `...\182082855335` | 43 MB, 1.2 GB | the jury's picture sheets and briefs as sent | Windows may clear them; words are in JURY.md, final pictures in jury/final |
| `D:\Neel.OS\.claude\skills\` | 7 MB | borrowed skills for films | by hand; not needed for the site |
| Programs | | Blender 5.2, Node 24 on GitHub, Python 3.14 with numpy and Pillow, Codex CLI 0.180.0, gh | their own pages |

### 9. How to start
```
git clone https://github.com/Neel-Kachhadia/Neel.OS.git && cd Neel.OS && git switch site-next   # on this PC: cd /d/Neel.OS-site
npm ci
npm run build && npx next start -p 3100        # the site on http://localhost:3100 (npm run dev while writing)
npx tsc --noEmit -p .
npx playwright install chromium                # once
npx playwright test tests/press.spec.ts --project=desktop-1440 --workers=1
gh run list --branch site-next --limit 3 ; gh run watch <id>
GPU=1 node scripts/checkpoint-shots.mjs http://localhost:3100 .shots/now            # every screen, both sizes
GPU=1 node scripts/room-shot.mjs http://localhost:3100 .shots/bt bharatterminal phone "Refuse the next" 3 6
GPU=1 node scripts/arrival-shot.mjs http://localhost:3100 .shots/artc artc desktop 2 5 8
node --experimental-strip-types --no-warnings scripts/pace-table.mjs http://localhost:3100 .shots/pace.json artc phone
```
Recording: scripts/record.mjs is older than these rooms, not checked. Playwright's `recordVideo` in a headless context works without a window.
**ChatGPT for the jury:** brief in a file, pictures as JPG, then
`codex exec --skip-git-repo-check --sandbox read-only -c model_reasoning_effort=high -o answer.md -i 1.jpg -i 2.jpg - < brief.md` (uses Neel's own sign-in; never touch the login; a new call for every step).
**Gemini for the jury:** the Claude in Chrome tools, https://gemini.google.com/app, one tab of our own, "Turn on temporary chat", choose "Deeper analysis", attach brief and pictures with the file tool, send, wait about a minute, copy the answer word for word. Never accept terms, never change settings. No video there, only stills.

### 10. Traps
- The worktree at `D:\Neel.OS` is the film branch. The site is in `D:\Neel.OS-site`.
- Don't put a time limit around Playwright: it kills the browser and the message says "page crashed".
- A comment with `//` inside one of the long one-line functions swallows the rest of the line (cost one wrong measurement).
- `scripts/export-placeholders.mjs` strips imports: in lib files it loads, never rename an import.
- `pack.py` writes into `D:/Neel.OS-site/public/people`; without `+` it replaces the whole room.
- `bvh.py` would overwrite the boy's new run in `walks.json`.
- `C:\people-work\before\node_modules` is a link to the real node_modules: never delete that folder with everything in it before removing the link.
- Each push cancels the running tests of the same branch; commits that change only text get `[skip ci]`.
- Graphics without a real card misrepresent the look: take pictures with `GPU=1`.
- The preview needs a Vercel login; test against localhost.

### 11. The first 3 steps of the next session
1. `cd /d/Neel.OS-site`, read CLAUDE.md, NEXT.md and this checkpoint, then `gh run list --branch site-next --limit 3`. The run on `451115d` is red: repair the three tests named in 5, run only doors.spec, motion.spec and pace.spec here (`--workers=1`, one project at a time), push, wait for green.
2. Repair the two phone faults at the top of the table in 4: in `lib/bharatterminal-sim.ts` (after a refusal, run-out rows first) with a test that at least one row is blank before the fetch succeeds, and in `lib/lodge.ts` (the sign one floor higher when floor 1 is closed). Bake the still pictures again. Look at both on 390x844.
3. Push, wait for green, tick stage 1 in NEXT.md, send Neel the preview link with the speed table, and start stage 3: check the dates for 2027 (Makar Sankranti, Republic Day) against the Government of Maharashtra list. `lib/festivals.ts` already holds a small table used by NeuroFin's calendar; grow that one. The text for the jury is ready at the end of JURY.md.

## One living world (branch `site-full-world`, from `site-portfolio-2`, 1 Jan 2027)

Neel's brief: the site must feel like one world, not a picture beside a form. Every idea, comment, vote and score of the round table (ChatGPT, Gemini, Claude): JURY.md. Not merged.

- **Neel's answers, 1 Jan 2027:** full screen for all six rooms; the wooden sill as the menu; MPFB 2.0.18 and the MakeHuman system assets may be downloaded, nothing else.
- **Fixed first (done):** the sill on desktop and phone, every room painted above it; Cases opens the tram's route, Ledger goes to /ledger; the menu test is on for every scene and size; /resume says only "Built by a team of four", the PDF has 18 mm margins and stays one page; the bank is whole at 1024x740; How it works stands once per room, and opens on the bank's own counter; the clerk has shoulders, arms and hands (lib/clerk.ts).
- **The five rooms:** ideas and votes in JURY.md ("The five rooms"). Order: BharatTerminal, FleetRight, ARTC, InferScale, NeuroFin. Done so far: BharatTerminal (lib/exchange.ts draws the hall for the room and its still picture; the old trading ring and its pop-up order slip are gone: no pop-ups), FleetRight (lib/lodge.ts draws the whole front; any lit window can be pressed), ARTC (lib/telegraph.ts; the slate counts in minutes, one for each normal answer), InferScale (lib/pressroom.ts; the first word is the headline).
- **All six rooms are full-screen** (pushed one by one; scores in JURY.md).
- **Start and ledger (done):** the tram's lit windows pass over the big name, then the lamps come on; the ledger lies on the lit sill with cloth tabs. The jury is split on the first screen: both versions go to Neel.
- **People (done):** real MakeHuman bodies dressed for 1950 to 1960, drawn from their outlines in our own code (lib/person.ts, public/people, scripts/people). ChatGPT chose the outlines; Gemini named the small pictures but for the outlines' reason. In all rooms, the street, the first screen and the stills.
- **Rain (done):** lib/rain.ts: one wind, three distances, awning with a dry strip, puddles, the red tram given back by the road; everybody covered. Reduced motion: a still wet street. The street stands a little higher, so the whole tram shows above the sill at every stop.
- **Part 5, faults (done before):** KavachPay's needle starts empty; InferScale's peg reads FULL ROLL whichever order is chosen; BharatTerminal's CHANGE is worked out from the LAST on the board; FleetRight's line keeps clear of PASSED; /resume has what is hard, built with, proven number, and Save as PDF.
- **Final scores (1 Jan 2027), desktop / phone:** whole site ChatGPT 8.8 / 8.3, Gemini 8.0 / 7.0. All screens in JURY.md, pictures at five sizes in jury/final. The aim (8.5 from both) is not reached by Gemini, nor on phones.
- **Waits for Neel:** which first screen (both judges now score the new one 8.5 or more on desktop); the merge.
- **Still weak:** phones (small words on InferScale's signs and NeuroFin's slips, empty paper under the notices on tall phones); hands at small size; the conductor, the seated passengers in the tram and the brokers on the balcony are still the old simple figures; only the walks are recorded movement, every gesture is posed; the sack carrier can pass close to the newspaper boy; the first stop runs at about 35 frames a second just after loading on a wide screen; no test on a real phone.
- **Known and open:** a phone on its side makes the room's text small.

## Portfolio interface, six room events, the power cut (branch `site-portfolio-2`, 31 Dec 2026)

Built from Neel's two briefs of Dec 2026. Not merged: waits for Neel's OK. The jury (ChatGPT through the Codex CLI, Gemini on the web) invented and attacked; three rounds, all used.

**What it is now**
- Every board points at what it moves (lib/ui.ts, components/Board.tsx). Menu: Cases as the tram's route, Ledger, Résumé, Contact; on a phone Cases, Ledger, More at the bottom. The Effects setting sits in the Cases menu.
- First screen with name, role, promise, internship and degree; then the ledger lies open (components/OpenLedger.tsx, facts in content/facts.ts). /ledger and /resume carry the same facts.
- One event per room: FleetRight, the inspector darkens a floor; InferScale, short questions walk past long jobs; ARTC, a stuck shutter and a boy with a copy; KavachPay, two runners and one limit; BharatTerminal, the clerk wipes stale prices; NeuroFin, the goals jar and the festival day.
- Six tram arrivals with their own hour, weather and skyline. Last screen: "Cut the power" really loses the WebGL context (tests/power.spec.ts).
- Gone from the page: the Stock Register, the credits roll, the visit poster, the old buttons, segments, sliders and cards with their CSS.
- People (until 1 Jan 2027): drawn by lib/actor.ts after grey Blender guides (never shipped, never committed). Ten checked sources and what each changed: SOURCES.md.

**Last jury scores, desktop/phone (round 3; given before the last fixes below)**

| Part | ChatGPT | Gemini |
|---|---|---|
| First screen, menu, ledger | 8.4 / 8.6 | 7.5 / 7 |
| FleetRight | 8.8 / 8.2 | 8 / 7.5 |
| InferScale | 7.6 / 7.2 | 6.5 / 6 |
| ARTC | 8.1 / 7.3 | 8.5 / 8 |
| KavachPay | 9.1 / 8.6 | 8.5 / 8 |
| NeuroFin | 7.5 / 7.0 | 6 / 5.5 |
| BharatTerminal | 8.8 / 7.8 | 7.5 / 6.5 |
| Tram arrivals | 8.3 | 7.5 |
| Last screen | 8.9 / 8.4 | 7 / 6.5 |
| People | 7.4 | 7 |

Both would interview Neel after 15 seconds; both see six different places and no 3D-looking figure. The aim (both 8 or more) was reached only by KavachPay, and on desktop by FleetRight and ARTC.

**Fixed after round 3 (not scored again):** contact links above the switch; NeuroFin's pop-up sheet replaced by bunting, a sweets box and a sum painted on the counter; InferScale's long jobs trail a long sheet and short questions step out to pass; the second PAID strip gone; the quotation board's header in the phone frame; proven numbers before achievements in the ledger; darker contact shadows; knees and ankles for the boys in shorts (they had gaps); wider boards.
**Refused:** removing About me, moving or hiding the power cut (Neel asked for both); REFUSED inside the dark floor (it would hide the guests); a new BharatTerminal skyline (its clock starts the brokers' event); the shop's big balance moved indoors (it is that stop's landmark).
**Still weak:** ARTC on a phone shows only the edge of counter A3 (the painting ends there); InferScale needs its labels to be understood; hands are simple.

**Facts with no source in content/evidence.json** (they stand on Neel's word): the internship, degree, both achievements and their numbers; languages and skills: C, Java, SQL, ClickHouse, CI/CD, Amazon Bedrock, fuzzing, mutation testing, fault-injection tests (a whole-word search on 31 Dec).

**Waits for Neel:** the merge; whether walking data from Zenodo 4454570 may be used.

## Checkpoint — 14 Dec 2026

Tag `checkpoint-2026-12-14` on main. Nothing is running locally (no servers, test runs or CI watchers); CI runs on GitHub were left to finish.

**Live on main and production** (https://neelkachhadia.vercel.app):
- BharatTerminal living room: merge `7a53a14`.
- ARTC living room: fast-forward to `6d82d57`.
- KavachPay living room: merge `ac451a0`.
- FleetRight living room: fast-forward to `7ef332b` (CI run 49297060076 green; production deploy 8537238099).
- Hero credits: merge `47b5e5f`; the fix where the case names printed over "Written, directed and built by": `344ee2a`.
- Main's last commit before this checkpoint: `94c2037` (PROGRESS: FleetRight merged; Neel's notes for InferScale and NeuroFin).

**Open branches** (neither is merged; both wait for Neel):
- `prototype-feel` (BharatTerminal only). Last commit `61195a4`. CI: run 49328999311 running at checkpoint time. The run before it, on `8764c2e`, had shards 2 and 4 green and one test failure (a race in feel.spec, fixed in `61195a4`); its shard 1 had not finished. Preview: https://neel-8dnra8nlc-kachhadianeel155-9935s-projects.vercel.app (add `?lamp` for the room as on main).
  - Built:
    - hover light in place of the lamp (warm light ~150 px, relief on the paint on High, 0.6 s trail, touch glow, light rests on keyboard focus; X-ray only on click or focus; heads turn toward the light; warm edge on the broker under it);
    - motion: the room glides after the scroll (~1.4 s), tilts 2.5° toward the pointer with parallax by depth (2–15 px), dollies out as its iris opens; living loops: a tea boy crossing the back wall, slips stirring, dust in the beams;
    - woodcut hatching on the painting's darker tones (lib/feel, loaded with the room, never on first load; off on software GL);
    - the illustrated test broker (lib/broker: bone rig, IK, three-quarter head with features, jointed fingers for the bid signs, kurta and dhoti with folds, form-following hatching) as broker 10;
    - the comic close-up of his hand during the order's signal (scene slows under it; Esc closes; announced in the live region, no sound);
    - narration-box captions (oxblood rule runs to the key words and inks them); slip, caption and close-up pop on a ζ 0.7 spring.
  - Costs: first-load JS 189.9 KB gzip (limit 190, unchanged); per visit 279.2 KB on a branch-only cap of 290 KB (was 275); images +0; frames on the RTX 4060 (headed, 240 Hz) sweeping the light: median 4.2 ms, p95 8.4 ms, worst 12.7 ms. The Mid tier was not measured.
  - Honest assessment: at room size the broker holds up as an illustrated figure, but up close the hands look stylised (squarish palms, sausage fingers), about the limit of code drawing; and his detail clashes with the block crowd around him.
  - Left: Neel's review; then whatever the art decision implies; then, if adopted, CLAUDE.md updated for the hover light.
- `loader`. Last commit `d494dae`. CI: run 49314973909 red. Shards 2 and 4 passed; shard 3 passed on re-run; shard 1 failed on re-run with two timing failures in tests the branch does not touch (cast-fr camera push 0.837 < 0.9; cast.spec "placed over their figures"). Its first attempt hit the 45-min job limit while both branches shared runners. Preview: https://neel-4af8s7r2t-kachhadianeel155-9935s-projects.vercel.app (the loader shows on `/` on a first, uncached visit).
  - Built: a title card with a flip counter of the first screen's real downloads, opening on an iris into the held title sequence; CLAUDE.md names the exception; PRIVACY.md audit.
  - **The concept has changed.** The title card is to be replaced by "How the Investigator began" (below). Plan only: do not build until Neel decides the people-art question. Keep the branch as the base (its real progress tracking, held title sequence and iris carry over).

**"How the Investigator began" (Neel, 2026-12-14; plan only, [DRAFT] text, Neel rewrites).** A comic-book backstory opening for the main character (the Investigator is Neel) that plays while the site loads, in the new ink/woodcut style: comic panels that slide in with weight, narration boxes (small caps, one key word in red), like santionispirits.com's story pages.
1. Wide: Bombay, Dalal Street, crowds, trams, the share bazaar. "In Bombay, every rupee passes through one street."
2. Close-up: a young man's eyes with the price board reflected in them. "Everyone watched the board. He watched what happened behind it."
3. Three quick inset panels: a clock past its hour, a receipt stamped twice, a telegram never answered. "A trade that came late. A payment made twice. A request that never came back."
4. He reaches for the forensic lamp; its warm light clicks on (the same hover light used on the site). "Nobody asked why. So he did."
5. He opens a red ledger and writes the first entry. "Six cases. Every figure traced to its source."
6. Title: he puts on his hat and walks toward the tram stop; "NEEL KACHHADIA in THE DALAL STREET LEDGER" with the Devanagari line; the iris opens into the site.

Rules (Neel's):
- About 12–15 s on a first visit, one panel at a time, never cut short when loading finishes. If loading is slower, the last panel idles (he waits at the tram stop, checks his watch) until done.
- Real loading progress shown quietly as a comic page number ("PAGE 1 … 6"), with an accessible name for screen readers.
- "Skip" (Enter/Esc) appears only once loading is done.
- First visit only; returning visitors, /ledger and case URLs go straight in (strictly necessary storage flag, no consent needed).
- Silent. Reduced motion: the panels as stills, ~2 s each, no camera moves.
- No invented achievements; the backstory stays true to Neel's real interest (backends that stay correct under load).

Points raised with the storyboard (sent 14 Dec), for Neel to settle before the build:
- Skip only after loading vs WCAG 2.2.2 (moving content over 5 s needs a way to stop it): the recommendation was Skip visible from the start.
- A "seen it" flag is not clearly strictly necessary under ePrivacy: the recommendation was the loader branch's cache detection (nothing stored), or a visitor-set "Don't show this again".
- Panel 3's "a payment made twice" does not match KavachPay's case (an overspending agent stopped by a hard limit); check against the README.
- Panel 4 depends on adopting the hover light.
- His look: Neel's likeness or a generic investigator; fedora or Gandhi cap.
- The panel 2 eyes and panel 4–5 hands need the illustrator.
- Story art must load first and stay small (~300 KB).

**Decisions made:**
- No cookie banner. PRIVACY.md (on `loader`): no cookies, no analytics, no third-party requests; one localStorage key (the visitor's own tier choice) and two sessionStorage keys (the end poster).
- Scroll stays native; only the room (camera, layers, light) glides after it.
- The travelling red highlight in captions is within the rules (not scroll-driven, full contrast from the start).
- Quality over cost: budgets may rise; first-load JS stays ≤ 190 KB.
- Controls live in the case files, not in the scenes.
- Recorded for after the rooms: the BSE membership card easter egg, Bombay time / My time, Bombay seasons (section "After the six living rooms" below).

**Open decisions waiting for Neel:**
1. People art: code-drawn illustrated, illustrator-drawn, or a mix (code crowds + illustrated close-ups).
2. Adopting the hover light in place of the lamp site-wide.
3. His real "why" for the backstory narration.

**Remaining work, in order:**
1. Neel's prototype review (prototype-feel preview).
2. The art decision.
3. Convert the rooms to the new feel.
4. InferScale room, including its empty-foreground note (bottom ~40% empty floor: a type case or a desk with galley proofs, or a tighter frame).
5. NeuroFin room, including the Christmas calendar (Diwali or month only), period-scale amounts (a salary of a few hundred rupees, fares in rupees and paise) and the cut-off customer.
6. The backstory loader.
7. Time of day, seasons, settings panel, membership card.
8. Copy review of all [DRAFT] text.
9. Performance polish.

**Worth knowing:**
- Known flaky under CI load: cast-fr.spec "a scene: the camera pushes in…" (camera push and ease-out thresholds); cast.spec's BharatTerminal tests at "placed over their figures"; cast.spec "reduced motion: an order plays as three still frames"; motion.spec "a wheel tick glides" (phone). Re-run the failed shards before treating them as real.
- The long rooms and tram specs need generous CI time limits (rooms.spec 180 s × SLOW; tram.spec 900 s on CI); runner speed varies from 3.4 to over 6 min for the same spec. Two branches' runs at once slow every shard; a shard can hit the 45-min job limit.
- CI has no GPU (SwiftShader). Anything per pixel must stay off on software GL (lib/tier `software()`), or the page stops answering.
- ogl sets an array uniform only from a plain Array, never a Float32Array.
- `gh run watch` on two runs at once tripped GitHub's secondary rate limit; check runs with single calls.
- Local test servers: stop the `next start` node process as well as its npx wrapper, or port 3100 stays taken.

**Next step to resume with:** check CI run 49328999311 (prototype-feel, `61195a4`) and re-run loader's failed shard 1 (run 49314973909). Fix any real failures. Send Neel both preview URLs when green, then wait for his prototype review and the people-art decision. Do not merge without his OK.

## Checkpoint — 12 Dec 2026

**Live on main** (tag `checkpoint-2026-12-12` = `ac451a0`; production https://neelkachhadia.vercel.app, deploy of ac451a0 confirmed, /kavachpay 200):
- BharatTerminal living room: merge `7a53a14`.
- ARTC living room: fast-forward to `6d82d57` (no merge commit).
- KavachPay living room: merge `ac451a0`. All three review fixes are done and merged: the STRONG ROOM / तिजोरी sign is now lettered light (paper / brass-paper on the dark board); the control card reads "Hold the money first" / "Check, then pay" / "Rush at the window", with the screen-reader labels in step; captions are placed clear of the acting person, every chit tag, the teller and the cage, at 1440 and 390, with a test in cast-kp.spec.ts. CI was green on run 48994579604 before the merge.

**14 Dec 2026: FleetRight living room merged.** Neel approved Part 1 of review 3. `cast-fleetright` was fast-forwarded into main at `7ef332b` (CI run 49297060076 green on that sha). Production deploy 8537238099 succeeded; the live site serves the new hero credits; /fleetright returns 200. Next: Part 2 (branch `prototype-feel`, BharatTerminal only). Its plan goes to Neel first.

**Open branches** (history; cast-fleetright is now merged)
- `cast-fleetright`, last commit `422fca0` (2026-12-12). The FleetRight living room is built: travellers, key board, the inspector's stamp, push-in, in-scene controls, captions, tests and docs. CI run 49000693106 on 422fca0 was in progress at the checkpoint, left to finish on its own; result not yet seen. The earlier run on 73658ba failed one test (artc.spec FleetRight room on mobile: duplicate "Slip in a bad plan" name), which 422fca0 fixes; that test passes locally. Run locally with 1 worker against a production build: cast-fr, fleetright-sim, budget, cast and fleetright specs passed (budget after the manifest fix: Still 1941 / 1962 KB desktop / phone; JS first load 189.8 KB of 190, tight). The local run of the room-wide specs (rooms, tags, readability, firstclick, mobile-band, copy, doors, motion) was stopped at the checkpoint before it reported; it has not been run. Not reviewed by Neel. No preview URL sent yet.
- 2026-12-14: CI run 49001568548 on c070f56 failed one test, containment.spec lite on mobile (scrolled to #fleetright, the stage 0.2 px off). Cause: the phone band's translateY on the stage, which depends on load timing; the test now measures stages without their runtime transform (likely also the earlier #neurofin flake).
- 2026-12-14, CI green on ddea800 (run 49227055185), preview sent; Neel's review asked for four fixes, done on this branch:
  1. Every guest the street sends up (walking up, or waiting at the door) is a button too (data-role="street"), named by dress and where he is; pressed, the cast takes him from the sim (`take`) and he acts the same scene; with no room he goes back to wait at the door (`give`). A person always beats the object behind him: lib/cast checks what is under the lamp each frame (people move under a still pointer), and a press that starts on a person and is let go near where it started is his even if he has walked on. A press on someone gone in since his button moved is ignored, and a scene that fails to start never leaves the room stuck busy.
  2. Caption when the board is empty says why that many rooms: "planned {rooms} more: enough that every guest, the newcomer too, keeps a bed even if any one floor closes" (the planner's N-1 rule; [DRAFT]).
  3. A scene closes any reveal open in the room as it starts (unpinned, Reveal all off; lib/cast, every room); new ones stay hushed until it ends. The reception tag was covered by the in-scene controls card: the card now keeps clear of every X-ray tag; tags size to their longest line (`width: max-content`).
  4. "Slip in a bad plan" → "Hand the inspector a wrong plan" (plate, card, live lines; [DRAFT]).
  Tests in cast-fr.spec.ts at both widths.
  CI: the street-guest test holds the street's clock (test hook on `__frSim.advance`) once a guest is on screen; chasing walkers failed on CI's slow frames and starved the other worker. The cast's per-frame lamp check and the controls card's tag check skip rooms off screen. The lamp check was first an elementFromPoint per frame, which dropped the BharatTerminal room (26 brokers) to ~2 fps on CI; it is now geometry against the people's button boxes.
  Neel's review 3 (2026-12-14), Part 1 on this branch: (1) hero credits: the case names' class `cast` matched the living rooms' overlay rule (absolute, out of flow) and printed over "Written, directed and built by"; renamed `billing-cases`; hero-fit checks the lines' order and overlap at nine desktop sizes (650/700/750 high too). (2) FleetRight guests leaving were drawn in image px, not stage px (sign height off 1440x900); fixed; tests/people.spec.ts checks walkers' feet on their lanes (FleetRight, crowd 0-100%) or on the floor (other rooms) via a test hook (window.__feet, lib/sprites). (3) the clerk and the inspector are life size for their depth, behind their counters (people anchors with a clip at the counter top), the read pose's paper held in both hands; people.spec checks height against depth (+-10%, children and seated aside). (4) the in-scene controls cards are gone (FleetRight, ARTC, KavachPay; the case file has the same controls), and BharatTerminal's BHAV COPY notice. (5) a walker under the pointer (not a touch) or focus stops in an idle pose (lib/cast idle, Cast.pause; FleetRight street guests, BharatTerminal brokers), buttons wider while walking. (6) every prop's top is made from its own box (dalal.html lid/lip, listed in anchors.props; tests/props.spec.ts: tops meet sides within 1 px); RECORDS cupboard rebuilt with a cornice and floor shadow; the six rooms' cameras are upright (pitch becomes a lens shift, so verticals never lean). Part 2 (prototype-feel, BharatTerminal) starts only after Part 1 is merged.
  Then (Neel): a name placed mid-sentence in a caption starts lowercase ("so the traveller in the jacket took it"), every room: lib/fill.ts, tests/fill.spec.ts. Local runs skipped while memory is low; CI only.
- The other branches still in the local clone (`cast-artc`, `cast-kavachpay`) are fully merged into main.

**Remaining work, in order**
1. ~~FleetRight~~ merged 2026-12-14 (`7ef332b`).
2. InferScale living room (lib/cast, same way: push-in if the action is small, hush, visual cues, captions clear of people, tags and key objects, tests, docs; preview, stop before merging). Controls stay in the case file only; no floating cards (review 3).
   - Neel (2026-12-14): the bottom ~40% of the frame is empty floor. Add a foreground element (a compositor's type case, a desk with galley proofs) or tighten the frame.
3. NeuroFin living room (same).
   - Neel (2026-12-14): (1) the wall calendar reads "Christmas". Make it a Diwali calendar, or show just the month. (2) The ledger amounts are at modern scale (salary +30,000, rent 7,000, train fare 370). Keep them invented but at 1950s-60s scale: a monthly salary of a few hundred rupees, small fares in rupees and paise, consistent with "Rs." and the period. (3) The customer at the front is cut off by the bottom edge; reframe.
4. The "after six rooms" phase (section below): first-visit loader; time of day with Bombay / My time; Bombay seasons; settings folded into one panel; BSE membership card egg (its figure added to evidence.json first).
5. Copy review of all [DRAFT] text (COPY_REVIEW.md) by Neel.
6. Performance polish (parked section below). The JS per-visit budget is to be set to the measured size + 10% once all six rooms have their cast.

**Known issues and flaky tests** (each has passed on a re-run; none is from the FleetRight work)
- NeuroFin ledger contrast (readability): failed once, passed on re-run.
- Scroll containment to #neurofin (containment.spec): failed once, passed on re-run.
- BharatTerminal hover lamp (cast.spec broker test): the brokers move under a still mouse; fixed in 008dd30 by re-aiming each poll; watch it.
- BharatTerminal reduced-motion caption: failed once on CI; passed 3/3 locally.
- Mobile intro timing test: listed by Neel; no failure details in my notes from this session. Check the CI logs when it recurs.
- The placeholder lettering fix on cast-fleetright (faceText accepted a colour array) also changes InferScale's EVENING EDITION and KavachPay's PAYMENTS sign colours to what the mockup meant. Neel should see these in the preview.

**Resume with**
`gh run view 49000693106 --json jobs -q '.jobs[] | "\(.name): \(.conclusion)"'` (on cast-fleetright). If green: `npm run build && npx next start -p 3100`, then the room-wide specs with `--workers=1` (`npx playwright test tests/rooms.spec.ts tests/tags.spec.ts tests/readability.spec.ts tests/firstclick.spec.ts tests/mobile-band.spec.ts tests/copy.spec.ts tests/doors.spec.ts tests/motion.spec.ts --workers=1`). Then get the preview URL (`gh api "repos/{owner}/{repo}/deployments?sha=<sha>"` → statuses → environment_url), send it to Neel and stop before merging. If red: `gh run view 49000693106 --log-failed`, fix as a new commit, push, watch.

## Done before this direction (kept)
- Next 16.4.2 + TypeScript + Playwright scaffold; content system (evidence.json, 139 figures, prebuild quote check, CONTENT_SOURCES.md, credits verified); RESEARCH.md (22 sites); COPY.md layer-1 drafts (copy rules still apply; paint wording to be recast as cases).
- Paint direction (superseded 2026-11-04): tag `archive/paint` in the private Neel.OS-archive repo.

## Step 1 — Dalal Street Files: look and feel (no production build)
- [x] 1. CLAUDE.md and PROGRESS.md updated; branch `dalal`
- [x] 2. MOODBOARD.md (refs in research/moodboard/, images gitignored)
- [x] 3. PALETTE.md
- [x] 4. TYPE.md (three display + body pairings)
- [x] 5. Style frames at 1440 and 390: intro poster; ARTC with lamp reveal (mockups/dalal.html → mockups/shots/)
- [x] 6. ILLUSTRATOR_BRIEF.md
- [x] GATE: feel APPROVED 2026-11-04, type pairing A

## Step 1b — fixes from Neel's review
- [x] ARTC reveal as a painted X-ray cutaway (clerks, tubes, buried A2 clerk, copy slip to A3, figures as tags/stamps; shape-following wipe)
- [x] Evidence cards: one figure, label, class, Source ↗
- [x] People: fewer, varied posture/clothing/grouping
- [x] Painting: perspective, depth layers, low key light with rim, asymmetry, form-following strokes
- [x] Intro: billing block, ticker fits
- [x] Copy: "Who held up request #4,812?" [DRAFT]; UV is a forensic device
- [x] Illustrator brief: one-painting-per-scene option
- [x] Re-render intro + ARTC (surface + reveal) at 1440 and 390 → reviewed 2026-11-04: look LOCKED; the code painting is now placeholder/fallback only
- [x] Quick fixes: camera closer to the counters; street with neighbours, pavement and wires; X-ray keeps cornices/windows/sign, larger interior, smaller tags
- [x] ILLUSTRATOR_BRIEF.md finalised for Option 1 (one painting per scene, desktop/phone crops; separate compositions for scene 1 and the scene-8 poster)

## Phase 2 — production build (code placeholders until the paintings arrive)
- [x] 1. Tiers (lib/tier.ts: hints → high/mid/lite, frame governor steps down, never below a visitor's manual choice; footer "Effects" control, `?tier=`) and springs (lib/spring.ts)
- [x] 2. Per-object reveal masks + forensic lamp (lib/engine.ts: one WebGL canvas, the object's own silhouette grows from the lamp point; touch tap, focus/Enter, Reveal all; Lite = CSS mask reveal)
- [x] 3. Title card + iris (CSS, scroll-linked, interruptible; JS off = plain sections)
- [x] 4. ARTC interaction: A2 stalled/healthy, Backup copies on/off, Reveal all; lib/artc-sim.ts driven by evidence.json (soak p50/p95/p99, stall, 5 ms copy delay, attempt limits); live region; cards; "How it works"
- [x] 5. Reduced motion: GL off, surface and reveal side by side, everything as text
- [x] GATE: ARTC passed review 2026-11-04 (external score 7/10)
- [x] Review fixes, ARTC: verdict beat [DRAFT]; Case No. 1; text >= 12 px, solid copy column, automated contrast check (tests/readability.spec.ts); phone bench sticky only after the heading, phone crop on A2; four objects (A1, A2, A3, routing desk) with Reveal all in sync; plain How it works; clock hint; shorter ink band before the title card
- [x] Review fixes, site: nav (Cases, Résumé, Contact, Effects); hero summary [DRAFT] + links; Auto caps at Reduced under OS reduced motion; OG/Twitter tags, a URL and share image per section (/artc ... /contact; scripts/share-images.mjs); end card; case files for unbuilt cases (question, sentence, role, credits, source)
- [x] 6a. InferScale, Case No. 2 (newsroom teleprinter room): objects press / rack / tray / board; FIFO vs SA-WDS toggle; lib/inferscale-sim.ts (queue order per policy, turned-away share from evidence; one print speed in both, the measured output drop shown as figures only); 4 cards, verdict, How it works; shared components/Room.tsx, lib/sprites.ts
- [x] GATE: InferScale approved 2026-11-05 (review 2: 8.3/10; design 8.8, usability 7.6, creativity 9.0, content 7.0, animation 8.4)
- [x] Review 2 fixes (2026-11-05):
  1. hydration: `suppressHydrationWarning` on <html> only (the head script adds `js` before hydration)
  2. metadataBase = NEXT_PUBLIC_SITE_URL, else https://neelkachhadia.vercel.app; no localhost in the built HTML
  3. Next: 16.4.2 (2026-10-15) is already the newest stable release at least two weeks old (16.4.3 is 2026-10-23); no upgrade. Build re-measured (recordings below)
  4. Still budget: masks stored as white + 16-level alpha (scripts/optimize-scenes.mjs, run by export-placeholders; 472 KB -> 32 KB); Still loads a reveal image only when its object is first revealed. tests/budget.spec.ts: whole visit and an eight-scene projection both < 2 MB (uncompressed bytes)
  5. Effects switch: a load in flight for the old tier is dropped (it could hide the painting while WebGL was off: a blank scene); old textures freed. tests/tier-switch.spec.ts (Auto -> Full -> Still -> Full, slow and fast; headless and headed)
  6. Easing: spring curves sampled from lib/spring.ts as CSS linear() (--ink-in critical, --stamp 8% overshoot); ticker steps and settles; no linear or bezier easing left
  7. InferScale: In order -> Chat first pairs on every card; two-option segmented control; SA-WDS in plain words beside it
  8. ARTC: trial figures carry the README's column heading (p50 / p95 / p99, line 115), shown in the source line and checked by the source check
  9. Case files: no repeated lines (solo role and "what it is" quote dropped); one-line "Case closed" each: KavachPay, BharatTerminal, NeuroFin on a design statement labelled so
  10. Nav: active case named beside "Cases" and marked in the list; Effects label shown on phones. End card: "Email Neel" primary; no empty screen below. KavachPay credits stack on phones
  11. Web résumé option at /resume (not linked, noindex): the PDF's text without the phone number; lines with no README source flagged CHECK
- [x] 6b. FleetRight, Case No. 3 (the Fleet Lodge: rooms = servers, floors = machines, wings = zones): objects lodge / reception / booth / tariff; lib/fleetright-sim.ts (planner, separately written inspector, spoiled plans, floor closing; tests/fleetright-sim.spec.ts); crowd slider, Close floor 3, Slip in a bad plan; one measured figure (planner 196.9 ms), three simulated cards; evidence fr.planner.scale and fr.scenarios added
- [x] GATE: FleetRight approved 2026-11-05 (review 3: 8.7/10; design 9.0, usability 8.2, creativity 9.2, content 7.8)
- [x] Review 3 fixes (2026-11-06):
  1. Phone rooms: as the panel rises the scene keeps the top 40% (slid to keep its objects in view; engine `bandOf`), the panel is cut at the band's edge, and the controls sit right under it; nothing is pinned over the copy (tests/mobile-band.spec.ts)
  2. Cold-scroll stalls: scenes load a screen early and prepare in idle time (mask packing, compositing and each texture upload in its own idle callback); images decode off the main thread (createImageBitmap); Still pre-decodes its painting. scripts/profile-scroll.mjs (long tasks over a steady scroll, cold then warm): before 3 × 104-131 ms on desktop High; after 0 on every tier and width, cold and warm
  3. README markdown stripped wherever a line is quoted (`plain()` in content/index.ts; tests/plain.spec.ts, and a page test for `**`, backticks, link syntax)
  4. FleetRight: the live line names the change made (crowd grew/thinned, floor closed/reopened, plan refused) until the lodge settles; "Slip in a bad plan" stamps once and stays pressed while the verdict shows; the 6/3/6 card is a tally across the full row
  5. Case files: title cards measured at 50-60% of the screen (test); body widened to two columns; "Solo project" tag (GitHub contributors: only Neel, checked 2026-11-05); NeuroFin closes on expense classification (README line 9) plus one plain sentence [DRAFT]
  6. Easing: the spring curve now sits inside every keyframe (ink, stamp, press, hint-in, ticker run) and the clock ticks with a spring each second (no steps()); checked in the built CSS
  7. Nav keeps the last case reached lit between cases; canonical link on / and /resume; bundle: 182.2 KB JS gzip per visit (all chunks 215 KB), CSS 6.4 KB gzip; Effects switching re-tested headed
  8. Re-recorded with no other browser busy (table below)
  Résumé: nav, hero and end card link /resume (no phone number, indexed, "Download PDF" button, back link); the three unsourced lines stay marked CHECK
- [x] 6c. KavachPay, Case No. 4 (the payments hall: teller's cage with the limit dial, strong room, receipt desk, mandate on an easel): objects cage / vault / seal / mandate; lib/kavachpay-sim.ts (reserve first vs check-then-pay, runners' limits inside the agent's, step-up over a cap, cascading revocation, a receipt per decision; tests/kavachpay-sim.spec.ts); controls: Limit check (Reserve first / Check, then pay), Send a burst (one-shot), Revoke the mandate; no measured figure anywhere: four design-statement cards labelled so; team credits in the room
- [x] GATE: KavachPay approved 2026-11-06 (review 4: 6.84 as is, 7.27 with final copy, vs 7.92 for the Renaissance Edition), and its simulation line "What the README guarantees is below."
- [x] Review 4, P0 (2026-11-06, commit 641c826):
  1. Auto quality: the governor gets the raw frame gap (it was given the clamped 64 ms step) and ignores gaps over 200 ms and frames while the tab is hidden or unfocused; it never steps down for a lost focus; every step down is logged with its reason (`[effects] high -> mid: ...`, `engine.downgrades`); tests/spring.spec.ts
  2. Touch targets >= 44 px on every link, button, summary, select and input (tests/targets.spec.ts); captions, source lines, tags and labels >= 15 px (readability test floor 15 px); case titles wrap; toggles name the action ("Stall A2" / "Recover A2", "Turn copies off", "Reopen floor 3", "Restore the mandate", "Cover all") with the state shown beside them
  3. Type: Rozha One only on lettered titles; Mukta for decks, cards and body; letter-spaced caps only on case numbers and the ticker
- [x] Review 4, P1 (2026-11-06), all four rooms:
  4. Events as motion: a camera push (~15% for ~0.6 s on a spring, then a drift back) toward each change. ARTC: A2's lamp flickers out over 300 ms, the slip jams in its tube with squash and stretch, the copy springs to A3 (overshoot), A3 brightens as it lands, the queue at A2 grows. InferScale: rack slips on springs, the scale tips with overshoot. FleetRight: the door, floor 3, a refused plan slapped on the booth window (squash). KavachPay: needle on a loose spring, shutter slams down with a bounce, step-up bell swings, burst
  5. Scroll camera in every scene (engine `camera`): ~4% dolly and ~2° orbit across the scroll on springs, per-depth parallax (sky, scene, fore props); DOM tags and buttons ride the same transform; off under reduced motion and on Still
  6. Reframed so the subject fills ~60-70% of the frame; fore layers of props (ARTC news stand, lamp post, bicycle; InferScale desk edge, typewriter, spike, hanging lamp; FleetRight handcart, lamp post; KavachPay writing desk with inkwell, passbook, slips, and a near lamp); neighbours repainted with cornices, shutters, balconies and signboards; ARTC facade windows no longer shear (hidden faces skipped); people are period figures at ~1.35x life, ~2x their old size
  7. Idle life, cheap enough for Reduced: breathing people, walkers, ceiling fans, dust in lamp light, paper fluttering, birds, the intro tram leaving and the next arriving (`tramAt`, tested)
  Still views: figures the site animates are baked on a small transparent "cast" layer (~9 KB per scene at 1x) shown by the Still tier, reduced motion and JS off; WebGL skips it
## Completion (branch per phase from main, preview on Vercel, never merged without Neel)
Part 1, complete the portfolio: **done** (C1–C4 merged into main 2026-12-06; branches deleted). Open: only the résumé items under "Open inputs needed from Neel".
- [x] C1. Audit of everything unfinished + BharatTerminal, Case No. 5 (branch `complete-1-bharatterminal`)
  - [x] Audit (Step 0), Neel's answers 2026-12-05: board = NIFTY spot + option strikes, prices invented and labelled so; "Guess a price" as the contrast, stamped GUESSED every time it shows; evidence for README lines 146-152, 160, 355-363 (class design); drop "Drag through the day"
  - [x] Scripts run on Windows: Chrome path and display from `CHROME_PATH` / `DISPLAY` (Linux defaults), scripts/browser.mjs
  - [x] Evidence: 9 new `bt.*` entries; 150 figures verified
  - [x] Simulation (lib/bharatterminal-sim.ts, 12x time, tick kept for the README's longest 60 s, chain 15 s, refused fetches, blank vs guessed) + tests/bharatterminal-sim.spec.ts
  - [x] Placeholder painting: quote hall with a 30-tile board (NIFTY row + 4 strikes), brass plate "PRICES INVENTED · NOT MARKET DATA", wall clock, steel cupboard, ticker on a pedestal, chalk boy on a rolling ladder, clerks' desk, fore desk; 4 objects with `lamp` (ticker mechanism, quotes xray, wallclock mechanism, almirah xray); Still 98 KB at 1440 / 34 KB at 390 (1x)
  - [x] Room (components/BharatTerminalRoom.tsx): prices chalked on, wiped with a smear when they run out, guessed tiles in oxblood stamped GUESSED; the boy's ladder rolls to the wiped column; feed lever on a spring, ticker wheel and tape; a REFUSED card swings under the clock; camera pushes on cut, first blank, refusal and mode change. Reveal: slips with time left (UV bars), NO DATA slots, GUESSED slips, the fetch wheel running down with a cross per refused fetch, the cupboard's drawers filling
  - [x] Tests: room test, mobile band, readability; all 89 pass (1 skip is the phone-only band test on desktop)
  - [x] Engine: room load no longer a long task (textures uploaded and masks packed in strips across idle moments)
  - [x] C1 fix round (Neel's review 2026-12-06):
    1. Board lettering chalked: Kalam Bold (OFL, ITF) subset to 7 KB, each character off its line and grain-rubbed (lib/chalk.ts, sprites cached, at most 8 new per frame); headings painted on the slate (no white strips); the live line, ALT and readability test unchanged
    2. A price that runs out is wiped into a haze at once (never left up stale); the chalk boy then chalks a small dash in it; NO DATA stays in the reveal
    3. Board in three panels with aisles; four fixed ladders in the aisles and at the ends; the boy walks the floor (head below the plate), climbs beside the column and never covers a cell, heading or the plate (plate now two lines under the middle panel); hidden behind the clerks' desk and the feed's pedestal
    4. Sign lowered and the Devanagari leads on the left; the sign belongs to the board's object, so the phone band keeps it below the nav; fully visible at 1440 and 390
    5. Reframe: board ~11% wider; a street view in the window (clipped to the window), a second clerks' desk and a broker reading by the window fill the left third. Still at 1440: 93.5 KB (was 97.9 KB): lighter wall/floor dabs, cast and scene encoded a little harder, cast prices without grain
    6. Tags, card labels, How it works entries and lamp texts marked DRAFT; all BharatTerminal drafts listed in COPY_REVIEW.md
    LinkedIn: /in/neelkachhadia everywhere (site, web résumé). Long tasks: the 59 ms one is gone (it was the board's first frame lettering everything at once); 0 at both widths, cold and warm
  - [x] GATE: Neel approved C1 (2026-12-06); merged into main, production deploy Ready, branch deleted
- [x] C2. NeuroFin, Case No. 6 (branch `complete-2-neurofin`)
  - [x] Before NeuroFin: revealed tags never overlap each other or the nav (engine `declutter`: tags pushed apart from their anchors only as needed, below the nav, inside the phone band; a crowded phone band shows each tag's big and last line); tests/tags.spec.ts on every room at 390 and 1440 (it caught ARTC, InferScale, FleetRight, KavachPay and BharatTerminal)
  - [x] scripts/evidence-gen.py holds every hand-added entry (`fr.planner.scale`, `fr.scenarios`, ARTC `cols`, the `bt.*` entries) and reproduces content/evidence.json byte for byte; `--check` compares, tests/evidence-gen.spec.ts fails on any diff
  - [x] Step 0: plan (read only); Neel approved 2026-12-06 with answers: README-only (no new NeuroFin README commit exists; still pinned at `1bbc81c`), festival = next on a fixed list by the IST date (lib/festivals.ts, dated table 2026 to Jan 2028 from the DoPT 2027 holiday list, officeholidays.com and hindu-blog.com; Eid dates depend on the moon sighting), Gujarati in Mukta Vaani for the shop board and the ledger's margin kinds, layer-1 link GitHub, demo video as "Watch it run" in How it works
  - [x] Step 1: the room. A Kalbadevi accounts shop: clerk's ledger (X-ray: pencilled kind under each entry, a forecast line), cash register (mechanism: wheel and three chutes), three tins (UV: each note marked for what it is set aside for), evening paper (infrared: README line). Sim (lib/neurofin-sim.ts, all invented): a month in 48 s, two errand boys bring slips, payday splits the salary 20/70/10 into tins; "Sorted by kind (NeuroFin)" vs "One drawer"; hand in a bill; Payday. Ledger in Kalam (subset 8,100 B), Gujarati margin kinds and board in Mukta Vaani Bold (subset 8,416 B), loaded only near the room. Cards and tags: features as the README lists them (`nf.tax`, `nf.budget`, `nf.festive`, `nf.agents`, new `nf.insights`, `nf.guidance`), no measured figure anywhere. Engine: `push` ignores an anchor that is not a point (a list anchor blanked the camera). Tests: NeuroFin room flow, sim (6), tags and phone band on neurofin, readability on the room and cards; site test now checks all six rooms are built. Still: 91 KiB at 1440 / 84 at 390; scroll profile 0 long tasks; recordings below
  - [x] Fix round (Neel's review, 2026-12-06): the camera brought down to a seated customer's height and in close, so the counter fills about 60% of the frame; the ledger in the middle, large (rows about 30 px at 1440, 18 px at 390 on a taller page), four columns in Kalam Bold, all English (kind in oxblood, particulars, rupees, paid from); tins moved to a ledge behind; a push into the book as entries are written (every handed-in bill); One drawer on the surface: kinds struck through in oxblood, "drawer" in the paid-from column, the tins shoved aside and leaning, the register's drawer open on a heap of coins, the advice card stamped UNSORTED; Sorted springs it all back. Errand boys come in from the street door at the right along the counter's front, below its top edge in the frame, never over an object; two distinct boys (shirt and satchel, shorter; kurta, taller, hands the slip up). Language: English labels everywhere, Gujarati only as the sign's small second line, painted in (Mukta Vaani no longer served; phones leave the sign unlettered because the nav covers it). New test: the ledger's painted rows measured in a screenshot of the live room (lettering ≥ 20 px at 1440, ≥ 13 px at 390, ink and kind 4.5:1 on the page, both modes)
  - [x] Neel: review on the preview, rewrite the [DRAFT] copy (COPY_REVIEW.md, Case No. 6), gate (copy done in C4)
- [x] C3. Film language (branch `complete-3-film`). Step 0 approved by Neel 2026-12-06 with these decisions:
  - Transition = A, the tram down Dalal Street, shortened to ~50% of a screen per stop (~3 screens in all). The Cases menu and every section URL jump straight into the room, never riding the tram.
  - Poster memory: this tab only (sessionStorage), gone when the tab closes. The effects phases may revisit this for the case notebook.
  - Poster name: optional "Starring ___" input, this tab only (sessionStorage), max 24 characters, plain text (escaped, never rendered as HTML), default "The Investigator".
  - Credits: KavachPay payments layer credited as NASHG80 (real name only if the teammate agrees; ask Neel); add "Built with Next.js · WebGL · TypeScript"; thank-yous: none unless Neel names some; keep "समाप्त" as a small second line under "Case closed".
  - Sound: out of scope by Neel's decision (not in C3, not planned later).
  - Order: fix the four flaky-test causes, then items 1-5, a commit after each; same verification and report as C1/C2; stop; don't merge.
  - [x] Flaky tests (commits 859679d, a ledger follow-up; then 5 full-suite repeats: 540 passed, 0 failed; a fifth cause found on the way: under load the camera's push moved the book between reading the row boxes and the screenshot, so the test measures only frames where the boxes held still) (20 full-suite repeats: 20 of 2,200 failed, four causes):
    a. NeuroFin ledger readability (16/40): fixed 5 s wait, live painter never reported the ledger under six workers (maybe no WebGL; log engine state to confirm). Fix: wait for the ledger report up to 20 s; with no WebGL fail with that reason.
    b. Every view readable (2/40): KavachPay "Send a burst" 3.18:1 once, probably caught disabled mid-burst. Check the disabled style; below 4.5:1 = real bug, fix CSS; else wait for controls to settle.
    c. Tags (1/40): FleetRight phone showed no tags; "Reveal all" clicked before the room loaded. Wait for the room first.
    d. Phone band (1/40): `net::ERR_NETWORK_CHANGED` on load (Windows network). Retry the load once on that error only.
  - [x] 1. Poster title sequence (0ac5438; the billing plate goes down with its first line, not empty for 2.8 s): letters painted like a sign painter (outline, brush-edged face sweep, drop shadow slides in). NEEL KACHHADIA 0-0.7 s, "in" 0.75 s, THE DALAL 0.8-1.4 s, STREET FILES 1.3-1.95 s, Devanagari 2.2-2.7 s in three word strokes (joined letters can't split), billing block 2.8-3.4 s line by line like letterpress. Scene alive behind (tram, birds, ticker); no loader, nothing to click. Reduced motion / JS off: finished poster at once (delay only with JS on and motion allowed). CSS only (~1.2 KB gzip, +0.6 KB HTML). Profile; LCP stays ~400 ms.
  - [x] 2. Transitions, the tram (b2a2914; tests/tram.spec.ts; a page loaded inside a room had its iris shut, fixed): between rooms a short street stretch on native scroll; the tram stays put while code-drawn building fronts slide past on two depths (one canvas, drawn only while that stretch is on screen, no images). Each case is a building: telegraph exchange, newspaper office, hotel, bank, Stock Exchange, accounts shop. The title card is lettered on its signboard (real text, SR-readable), the iris opens centred on its doorway, the room paints in stroke by stroke by scroll position (shader brush strokes over a plain underpainting, no textures; reverses on scroll back). Optional: sky darkens a little per stop. Still tier: building front drawn once, then a cut. Reduced motion: building and sign still, then a crossfade. ~6 KB JS + ~0.6 KB shader.
  - [x] 3. Credits ending (e86df5b; #credits roll, then #contact with CASE CLOSED and समाप्त; tests/credits.spec.ts JS on and off): ink section after Case No. 6, server-rendered, readable with JS off; the visitor's scroll is the roll (no auto-scroll). Six cases with number, question ([DRAFT]) and project; Neel on all six; KavachPay also Arnav Bhandari (authorization core, Attack Lab scenario isolation, child mandates), NASHG80 (Razorpay payments layer), Kalp Rambhia (dashboard, Mandate Studio, Attack Lab page) (only KavachPay has other contributors on GitHub); "Every figure quoted from the projects' READMEs at pinned commits"; lettering: Rozha One and Kalam (ITF), Mukta and Mukta Vaani (Ek Type), SIL OFL 1.1; "Paintings: placeholders drawn in code; no AI imagery"; "Built with Next.js · WebGL · TypeScript"; "Written, directed and built by Neel Kachhadia". Then "Case closed" (small "समाप्त" below) with the contact links, replacing "The End". ~1.2 KB, no JS.
  - [x] 4. The visit poster (ccf6709; tests/poster.spec.ts; a case skipped past by a jump is not counted as opened): records in sessionStorage only (nothing uploaded, no tracking): cases reached (iris fully open), objects revealed + technique, controls tried, IST time-of-day bucket (morning/afternoon/dusk/night), an easter-egg list (one call for later phases). Never: identity, IP, fingerprint, pointer paths, exact timestamps or durations. 1080x1350 canvas in the palette: ground follows the bucket; title lettered with the site's shadow and outline; skyline of the six case buildings reusing the street drawings, opened ones lit; billing block "starring <name>" (input above), cases opened, techniques and controls, "CASES CLOSED n OF 6" stamp, "Special appearances by..." for eggs. Download PNG; Share where files can be shared. Text alternative + visible list from the same facts. ~0.8 KB always-loaded recorder; poster code (~6 KB) loads near the credits; drawn only on the button press (30-80 ms).
  - [x] 5. Rhythm (80b8525: busy streets before ARTC, InferScale, KavachPay, NeuroFin; quiet after InferScale and after KavachPay; street buildings seeded each, far row slides the right way) (intensity 1-5): title 4 · poster held 2 · street 2 · ARTC card 3 · ARTC room 4 · ARTC panel 2 · street 2 · InferScale 3 · street 1 · FleetRight drag 5 · street 2 · KavachPay burst 4 · street 1 · BharatTerminal blank 3 (held, tense) · street 2 · NeuroFin 4 · credits 1 · case closed 2 · visit poster 4. Peaks always separated by a street or reading section; heights vary.
  - Budget: ~16 KB gzip total (13-14 KB JS), no new images; counts in the Still budget (~16 of the 42 KB left on phones). Scroll profile cold and warm, target 0 long tasks; street canvas ~1-2 ms/frame only while on screen.
  - [x] Verification: full suite 122 passed (2 skips are phone-only tests on desktop) after every item; 5 full-suite repeats after the flaky fixes 540/540; scroll profile 0 long tasks cold and warm at 1440 and 390 (two runs); recordings below (0 errors); Still: whole visit 1761-1770 KB, projected 1910-1925 KB for the intro and six rooms (the budget test had projected seven rooms at the heaviest's cost; Contact is unpainted, so six)
  - [x] Fix round (Neel's review of the preview, 2026-12-06):
    1. Street repainted in the code painter's language (lib/street.ts): form-following dabs on paper grain, the intro's dusk palette (sky deepening a little per stop, lit cloud undersides), low sun from behind-left with warm rims on cornices and the sunlit side faces, side faces toward the vanishing point, a three-quarter tram, period figures from lib/sprites walking the busy streets. Panoramas (sky, far row, near row, tram) painted once per stop in idle slices of ≤ 9 ms from 2.5 screens away, two stops cached; each frame only places them and walks the figures. Still code-drawn, no images; JS per visit 216.5 → 218.8 KB gzip.
    2. Devanagari: the subset already kept every glyph and GSUB/GPOS (893 glyphs); the broken समाप्त was Rozha One's own प्त ligature, which reads as ब. Spelled with a joiner (प्‍त) so the font draws the half form. tests/devanagari.spec.ts renders every Devanagari font string with the site subset and the full font (fixture) and requires a match, and rejects the misreading conjunct. भाव, केंद्रीय तार घर and समाचार are painted into images from the full fonts; हिसाब पेढी is Gujarati, painted (not a font).
    3. Visit poster composed like the intro poster: the intro's own painting (phone layers @2x), title lettered as on the site, the six case buildings painted in the street's dabs with windows lit for the cases opened (unopened ones dimmed, name plates greyed), a one-sheet billing block (starring, name at 64 px, "in" cases, techniques, controls, special appearances) set right under the buildings. Empty visit: no stamp, an invitation line instead; the stamp appears from 1 case. Test: empty-visit poster.
    4. /contact title "Case closed".
    5. Budgets: tests/budget.spec.ts gate is the measured full visit (Still < 2 MB), projection logged only; new JS test: every script the visit loaded (performance entries, fetched and gzipped), ceiling 225 KB; LCP annotated against 500 ms (1440) and 600 ms (390).
    Verification: full suite 128 passed (2 phone-only skips); scroll profile 0 long tasks cold and warm at 1440 and 390; budget test JS 218.8 KB both widths, LCP 352 / 360 ms; recordings below (0 errors) with LCP 504 ms at 1440 (ceiling 500) and 672 ms at 390 (ceiling 600). The LCP element is the hero summary text, so LCP is first paint; it swung 216-672 ms between back-to-back batches on this laptop with other apps busy (a try with inlined CSS was no steadier and was reverted). Over the ceilings only in the loaded recording runs.
  - [x] Two more fixes (Neel, before merging): (1) no blank street frames: the street's layout is decided at once and a flat sketch of the same street (the Still language) is drawn until the painting is ready, then the painting crossfades over it in 0.4 s (a cut under reduced motion and on Still); the stop is also prepared while its room is open, after the room has loaded, so scrolling back after a jump finds it painted; tests/tram.spec.ts "fast scroll and jumps" (straight to four stops with no approach, then a Cases jump and back up: every first frame has detail; at least one stop reached before its painting). (2) Poster painting from the intro's desktop layers, cropped tight around the clock tower (no sliver of a building at either edge), the clock under the title, the stamp moved left. Also: an early "Reveal all" is kept for objects the engine already knew; the Still tram test polls instead of a fixed wait. Suite 130 passed twice (2 phone-only skips); scroll profile 0 long tasks (one 50 ms task in one of four 1440 cold runs).
  - [x] Neel's gate: approved and merged into main 2026-12-06 (with C4).
- [x] C4. Copy (branch `complete-4-copy`, based on `complete-3-film`, merged after it into main 2026-12-06; C4 needs C3's ending and poster copy). Neel's review applied to COPY_REVIEW.md (marked done): hero summary, links confirmed, captions for InferScale, FleetRight, KavachPay and BharatTerminal, KavachPay burst-naive live line and verdict 1, NeuroFin drawer live line; every other id OK as written. Every DRAFT badge and flag removed (the résumé's CHECK lines kept, as their own `Check` mark). tests/copy.spec.ts: no DRAFT badge or [DRAFT] marker rendered (/, /resume, /contact, /artc, /neurofin, both widths); every string within its limit, every live state included; limited lines inside their boxes and each case question on one line at 390 and 1440. It found the room panels' questions wrapping at 1440 ("How many rooms", "The overspending"): the panel heading now sizes clamp(36px, 3.8vw, 56px), one line from 1024 to 1920. Without the badges NeuroFin's tags got narrower and on the phone two (expense classification, budgeting) were pushed sideways into each other against the screen edges; the declutter now separates a pair up and down when they cannot stand side by side (tags test 10/10). Verification: source check passes, full suite 142 passed (2 phone-only skips).
  - [x] /resume leaves out the lines without a source entirely (no CHECK mark on the public page); test in tests/copy.spec.ts. There are four such lines (two share the "fine-tuned" flag), listed below for Neel to fix in the résumé.

2026-12-06: Site renamed to The Dalal Street Ledger by Neel's decision.

Part 1.5 (Neel, 2026-12-06) — DONE 2026-12-07 (A, B and C merged into main): three parts, each on its own branch from main, in this order. Rules as Part 1: authored by Neel Kachhadia <kachhadianeel155@gmail.com>, no AI attribution, no force-push, main only through merges Neel approves, every figure from evidence.json via fig(id), no invented copy ([DRAFT] and listed).
- [x] A. Rename to "The Dalal Street Ledger" (branch `rename-ledger`, merged a3155d1, production confirmed, branch deleted; title lines set to one width, share images regenerated without the hero card; suite 146 passed). Case vocabulary stays (Case No., Case closed, the Investigator, the lamp).
  - Intro lettering THE DALAL / STREET LEDGER, balanced at 1440 and 390; title-painting sequence re-timed for the new letters.
  - Devanagari subtitle दलाल स्ट्रीट का बही-खाता (painted or subset font, every glyph and conjunct correct); in tests/devanagari.spec.ts, old string removed.
  - Page titles, meta, Open Graph/Twitter, all share images regenerated; visit poster title; credits; end card; alt and SR text.
  - README.md, CLAUDE.md, COPY.md, TYPE.md and other docs. PROGRESS.md keeps history plus one dated line "Site renamed to The Dalal Street Ledger by Neel's decision."
  - package.json name dalal-street-ledger. Do NOT rename the GitHub repo, Vercel project or domain.
  - Grep (case-insensitive) "street files", user-facing "files", "फ़ाइल्स": nothing user-facing left.
  - Build, all tests, push; if all pass, merge into main (normal merge), confirm production, delete the branch; report frames of the intro at 1440 and 390 and the poster. Then Part B Step 0.
- [x] B. Two paths from the hero + full portfolio (branch `complete-5-ledger`, merged 2026-12-07, production confirmed, branch deleted). Explorers take the film, recruiters a classic portfolio in one click; no entry gate, scrolling still rides the tram.
  1. Two tickets on the intro poster (in-world, lettered like the billing block, 44 px targets, keyboard reachable): "Ride the tram · six cases" (scrolls into Case No. 1, as scrolling does) and "Open the ledger · the quick read" (/ledger).
  2. /ledger: complete classic portfolio, server-rendered, no WebGL, no animation beyond a subtle fade, readable with JS off, prints cleanly, clean ledger paper in the site's palette and type (Rozha headings, Mukta body, Kalam only for small handwritten touches). Sections: About (hero summary; roles sought; availability; Mumbai and relocation/remote) · Toolkit (grouped: languages · backend and data · AI and agents · frontend and graphics · infra; each tool links to the project that proves it; no skill bars, percentages or self-ratings) · Projects (all six: one plain line, strongest sourced figure with its class label or "Feature, as the README lists it", KavachPay credits as verified, repo link, "See the case →" into the room) · Experience and achievements (only what the résumé backs) · Education (DJSCE Mumbai, B.Tech Electronics & Telecommunication, 2024–2028, Honours in VLSI; confirm against the résumé) · Contact (email neel1234kachhadia@gmail.com with Copy button, GitHub, LinkedIn /in/neelkachhadia, résumé: PDF hidden until supplied, link /resume). Own share image and meta.
  3. Unified navbar on every screen (film and /ledger): Cases ▾ · Ledger · Résumé · Contact, plus Effects in the film; active state; works at 390 (collapse into a menu if needed, 44 px targets).
  4. The Stock Register: a short ledger page in the film after Case No. 6, before the credits, Kalam on ledger paper like NeuroFin's ledger; rows tool · case(s) · Source link; toolkit grouping; quiet beat; readable as text with JS off.
  5. Sources: tool list only from the six repos' manifests (package.json, requirements.txt, pyproject.toml, Cargo.toml) and READMEs at the pinned commits, in evidence.json as class "stack". No tool without proof.
  Budgets: JS under 225 KB gzip (/ledger almost none); Still under 2 MB; 0 long tasks on scroll.
  Step 0 (read only, then STOP and ask Neel): proposed tool list with proof; project card figures; every experience/achievement line in the résumé (public/resume source, content/resume.ts) quoted, and whether it backs Mumbai Hacks 2024, Amazon 10,000 AI Ideas Challenge (Top 300 semi-finalist), Odoo Hackathon; layout of /ledger and the tickets at 1440 and 390, byte costs; questions: (1) roles sought, (2) availability and relocation/remote, (3) which achievements, (4) anything missing (internships, roles, open source).
  Built on `complete-5-ledger`, not merged (Neel reviews the preview). Neel's Step 0 answers (2026-12-06): no roles or availability anywhere; Achievements = the Amazon line only (content/ledger.ts ACHIEVEMENTS, add entries there); KavachPay lists only Neel's layer, the team's AWS/DynamoDB/Razorpay apart; toolkit Core / Also used, FAISS, Weaviate, TensorFlow, MongoDB dropped; /ledger static HTML with < 1 KB inline script; tickets replace the hero's Résumé/Contact buttons.
  Done: 62 stack entries in evidence.json (manifests in research/manifests, checked by the source check); tickets (ride glides to Case No. 1's street, a jump under reduced motion); /ledger (app/ledger/route.ts + lib/ledgerPage.ts: 6.6 KB gzip HTML, 0 JS files, 0.6 KB inline script, fonts 58 KB, share image public/share/ledger.png); navbar components/Nav.tsx on the film, /resume (NavBar) and /ledger, ☰ under 600 px; Stock Register (#register, Kalam, 47 rows, ~2.5 screens at 1440). Tests: tests/ledger.spec.ts (+ site, targets, tier-switch, copy updated); 167 passed. JS: film 219.1 KB, /resume 131.7 KB, /ledger 0. Scroll profile: 0 long tasks at 390 and 1440.
  New lines for Neel to check (written from the rooms' approved wording): the six card labels and class lines (content/ledger.ts CARD); "Every tool, with the line that proves it: the Stock Register" (/ledger); "The KavachPay team's"; "Skip to the ledger"; "More" (☰, screen readers).
  Fixes from Neel's preview review (2026-12-07): lettered headings carry their text once (the extrusion and outline copies are CSS generated content with empty alt text, every Letter on the site and /ledger; test "every heading's name is read once" on /, /ledger, /resume); Stock Register's Also used is one line per group (tool, case, ↗ to the source line, file and line in its tooltip and accessible name) plus the KavachPay team's line, ~1.65 screens of paper at 1440 (was ~2.75); "Amazon 10,000 AI Ideas Challenge" with the comma (content/resume.ts); fonts served from fixed paths in public/fonts for the film and /ledger, cached a year (Rozha split into rozha-latin 9.6 KB + rozha-deva 36.3 KB by unicode-range, so /ledger never loads the Devanagari; next/font dropped, its Arial fallback metrics kept); the navbar's Cases label reads "Stock Register" there. Suite 177 passed.
  - [ ] Neel: the résumé PDF still reads "Amazon 10000 AI Ideas Challenge"; add the comma there too (10,000).
- [x] C. The tram arrival (branch `complete-3-1-arrival`, merged 2026-12-07, production confirmed, branch deleted; Neel's last change: the Investigator 1.3x on phones and 1.15x wider, drawn over the crowd). At every stop before the iris opens: the tram slows and stops, its door folds open; the Investigator steps down (one recurring period figure, hat, case file under the arm, nothing from the detective-cliché list, built from lib/sprites, same character at every stop); crosses the pavement (a passer-by steps aside), pushes the building's door open, warm light spills out; the iris opens from that lit doorway; at most one small per-case touch per stop (proposed, e.g. BharatTerminal: a runner hurries out; NeuroFin: the errand boy holds the door). Scroll-scrubbed and reversible, never time-driven, never hijacking scroll, no extra scroll length; Cases menu, /ledger "See the case" and section URLs skip it; reduced motion and Still show one frame at the open door; no new images; JS under 225 KB (else propose per-room code loading first); no blank frames; tests: reverse on scroll up, jump skips, reduced motion.
  Step 0 (read only, then STOP): beat-by-beat plan for one stop, scroll mapping, per-case touches, byte estimate.
  Neel's Step 0 answers (2026-12-07): iris kept at ~0.6 screens and 0.2 screens of scroll added per stop (1.2 in all); no passer-by on the quiet stops (FleetRight, BharatTerminal); the six touches approved; the Investigator's jacket in aged brass (palette --brass) to stand out on the teal street, hat and manila case file kept. Also: words kept apart in the page text where lettered lines meet.
  Built on `complete-3-1-arrival`, not merged (Neel reviews the preview). Per stop, in screens after the stage pins: ride ends 0.2 · arrival 0.2-0.9 (lib/street.ts arrive: the tram settles, its door folds open, the Investigator steps down, crosses, a passer-by steps aside on busy streets, the door is pushed and warm light spreads on the pavement) · iris 0.9-1.5 (engine RIDE/ARRIVE/IRIS; .panel 250vh, scroll-margin -150vh; Room focusRoom 1.5). Touches: ARTC the doorman hands over a telegram slip · InferScale a newsboy raises the evening edition, the sheet flapping by scroll · FleetRight a window lights · KavachPay the brass grille slides aside · BharatTerminal a runner hurries out with a chit · NeuroFin the errand boy holds the door. Reduced motion and Still: the open-door frame. Letter keeps a space at each end (not rendered inside the grid) so "KACHHADIA in THE", "held up request" read apart. Tests: tests/tram.spec.ts (new lengths; the arrival moves by scroll and gives the same frame on the way back up; Cases jump and section URL draw no arrival frame; reduced motion holds the open-door frame), heading page text = accessible name (tests/ledger.spec.ts). Suite 183 passed. JS 222.9 KB gzip per visit (+1.6 KB). Still 1834-1844 KB now, 1979-1998 KB projected. Scroll profile (headed, this Windows laptop): 1-2 tasks of 53-65 ms at NeuroFin's room, the same on main (pre-existing), none > 100 ms. Recordings review/phase2/arrival{,2}.
  - [x] Pre-existing, found while recording (not from Part C; main is the same): at 390 the ARTC panel coming in over the open room drops to ~50 fps, frames growing to 60-90 ms as the panel covers the screen. Fixed in the Performance phase (below).
- After Part C: STOP.

## Performance phase (Neel, 2026-12-07; branch `perf-foundation`, before any effects work; same rules)
1. ARTC panel slowdown at 390 (~50 fps, frames 60-90 ms as the panel slides over the open room): find the cause (bisect main if needed), fix the cause, add a recording-based check for that moment.
2. Per-room code loading: each room's sim, component and room-only code loads as the room approaches (idle prefetch of the next), shared engine in the main bundle. Initial JS well under 225 KB (before/after for first load and a full visit), no blank frames, no long tasks, no new layout shift.
3. Lighthouse (mobile and desktop) on the production URL after merging, numbers here labelled as Lighthouse lab data.
- [x] Step 0 (read only, then STOP): the cause or leading hypotheses and how to test them, the splitting plan with expected bytes, risks. Don't start the effects phases.
  Neel's Step 0 answers (2026-12-07): ARTC fix approved without a bisect (cause found, covered by a test); the street cache keyed by stop id + rounded size, sized for every stop near at once; per-room loading as planned; a first-load budget test at 190 KB beside the 225 KB visit test; risk checks green (no-JS markup in raw HTML, painter before every iris, layout shift 0, no new long tasks, clicks right after a Cases jump); after merging, PageSpeed Insights (else local Lighthouse) on the production URL, mobile and desktop, 3 runs each, median, each number labelled with its source.
- [x] Built on `perf-foundation`; approved by Neel 2026-12-07 with four additions (below), merged into main:
  1. ARTC at 390. Cause: the stop's height read 844, 844.0001 and 843.9999 in turn as the panel slid over the open room; the street cache key held the raw size, so each value was a new painting (prepare() nearly every frame) and the two-entry cache thrashed. Fix (lib/engine.ts stop): size and signboard rounded once, the board measured only when a stop is first prepared (after the fonts); cache keyed by stop + rounded size, an entry kept while its stop is near (2.5 screens before to the section's end). Tests: tests/tram.spec.ts "no stop prepared twice"; scripts/check-artc-390.mjs (headed, Pixel 7 at 390, Auto, the panel slide; passes at p95 <= 20 ms). Headed, this Windows laptop: before: p95 over 20 ms in 6 of 7 runs (20.9-37.5 ms, frames up to 113 ms); after p95 8.3-8.4 ms, 0-2 frames over 20 ms of ~850, 5 runs.
  2. Per-room code loading (lib/rooms.tsx, components/RoomIsland.tsx). Each room is server-rendered in place inside an island the page's React tree never compares, and hydrates as its own root once its code arrives: 2.5 screens ahead, at once on a jump (hash, section URL, Cases menu link, a tap or focus inside it); the next room's code prefetched in idle time; a control pressed before its room is live is held and pressed once it is. Content resolved on the server and passed as props (evidence.json off the client; plain() in content/plain.ts). React.lazy + Suspense was tried first and dropped: React moves completed boundaries over its 12.8 KB chunk size to the end of the document behind a script (Next has no setting), so rooms vanished with JS off. The room shell (Room, Letter, Painting, Segs) rides in the main bundle; the street canvas sits in a leaf React never compares (.iris > .street); the door holds closed while the iris is opening until the room's painter is registered (3 s at most); a jump into a room skips the arrival as before. Poster code still loads near the credits; chalk/ledger lettering ride in the rooms that use them.
     JS gzip (scripts/bytes.mjs, production build, high tier, both widths): first load 220.8 -> 176.2 KB; + next room prefetched 220.8 -> 179.1 KB; full visit (to the end, poster made) 223.0 -> 207.5 KB.
     Layout shift: 0, the navbar included. Pre-existing shifts fixed: KavachPay's live line changed length on its own and moved the cards (the live line now keeps its longest message's height, invisible copies in the same cell); the phone band's line moved by `top` (now a transform); the navbar (anchored at the right) grew when the Effects control appeared and as the case name changed (now the name slot is sized by its longest label, "Stock Register", and the Effects control is there from the first paint, hidden until ready, 8.7em wide; with JS off it takes no space).
     Long tasks (scripts/profile-scroll.mjs, headed): 1-2 tasks of 59-67 ms at NeuroFin's room at both widths, the same on the commit before the split (pre-existing, noted under Part C); none > 100 ms.
     Tests: tests/rooms.spec.ts (rooms inline in raw HTML on / and /neurofin; no iris opening before its painter, on scroll and on jumps; islands adopt the server's nodes, no errors, layout shift 0 outside the navbar; a press right after a Cases jump, the room's code held back 1.5 s, is pressed once live); tests/budget.spec.ts first load <= 190 KB. Suite 193 passed, 5 skipped.
  Neel's additions before merging (2026-12-07), done: a room with any part on screen when scrolling stops opens at once (scrollend, or 120 ms without a scroll event), since a fling can carry a room through its approach zone between two checks; rooms flung past load in idle time after, nearest first; the navbar reserves its width (above); "direct jumps land in the opened room" waits for the room's ready state (URL, room live, iris open; reads during the menu's navigation retried), 40/40 runs (20 per width). New tests: flung into each room and stopped (its code at once, its painter within 1.5 s), flung past (nearest first). Suite 207 passed, 5 skipped. Budgets (alone): first load 176.4 KB, visit 207.7 KB, LCP 316 ms at 1440 / 352 ms at 390; Still 1842-1852 KB now, 1992-2006 KB projected. ARTC at 390 (headed): p95 8.3 ms, 0 frames over 20 ms, 3 runs.
  3. After merging (merged 6744d7b, pushed, Vercel deploy succeeded, production https://neelkachhadia.vercel.app/ serves the islands and the navbar slots, branch deleted). PageSpeed Insights API refused every call (HTTP 429: the keyless daily quota was used up), so per Neel's fallback:
     Source: local Lighthouse 12.8.2, lab data (simulated throttling, headless Chrome on this Windows laptop, software GL), production URL, 3 runs each, median (2026-12-07). Mobile runs warned the CPU is slower than Lighthouse expects.
     | Lighthouse lab (local) | score | FCP | LCP | TBT | CLS | Speed Index |
     |---|---|---|---|---|---|---|
     | mobile, median of 3 | 51 (47, 53, 51) | 1231 ms | 4610 ms | 3196 ms | 0 | 4729 ms |
     | desktop, median of 3 | 68 (68, 67, 68) | 424 ms | 672 ms | 1228 ms | 0 | 1742 ms |
     | PageSpeed Insights, run from Neel's browser (Google's servers, 2026-12-07 17:24 IST) | score | FCP | LCP | TBT | CLS | Speed Index |
     |---|---|---|---|---|---|---|
     | mobile | 67 | 1.2 s | 1.2 s | 2,170 ms | 0 | 5.4 s |
     | desktop | 73 | 0.4 s | 0.4 s | 770 ms | 0 | 1.1 s |
     Mobile also: Accessibility 100, Best Practices 100, SEO 100.
     Blocking time is the weak point: one task of 2.56 s (mobile, 4x CPU) / 1.27 s (desktop) attributed to React's chunk (hydration of the page and what runs in its effects at load: engine start, WebGL set-up, the intro's painter); script evaluation 7.8 s mobile / 2.3 s desktop. LCP element: the intro's summary line. JS transfer 186 KB. To rerun with PageSpeed Insights when the quota resets, or with an API key.

## Startup performance (Neel, 2026-12-07; branch `perf-startup`, before the effects phases; same rules)
Goal: PageSpeed TBT under 600 ms on mobile and under 200 ms on desktop, the site looking and behaving exactly the same.
- [x] Step 0 (read only, then STOP): trace, the long task split into parts, fixes with expected TBT, the title sequence's share of Speed Index.
  Method: local Lighthouse 12 (simulated throttling: the page runs unthrottled and Lighthouse multiplies main-thread time by 4 on mobile) on a local production build, traces saved; temporary user-timing marks around each start-up phase, a CPU profile mapped through source maps (all temporary code reverted; the tool stays: scripts/trace-startup.mjs). In these local runs Auto chose a WebGL tier (headless Chrome found a usable GPU path; the line above saying "software GL" for the earlier runs is unverified), and Neel's PageSpeed numbers suggest Google's servers also take a WebGL tier (with software GL forced, Speed Index is 2.7 s, not PageSpeed's 5.4 s). Run-to-run TBT noise on mobile is about ±500 ms; every A/B below is a median of 3.
  **The long task (PageSpeed's 2.56 s; here 2.5-2.8 s simulated, 1,414 ms measured) is the engine starting, not React.** It is the passive-effects flush in which Engine calls engine.start():
  | part (mobile run; measured, x4 = simulated) | measured | share of the task |
  |---|---|---|
  | hints(): a throwaway WebGL context made only to read the GPU's name for the tier choice | 1,189 ms | 84% |
  | initGL(): the real WebGL context, shader program, mesh | 211 ms | 15% |
  | the rest of start() (stages, listeners) | 4 ms | <1% |
  Most of the context time the main thread is waiting on the GPU process (samples show it idle inside getContext). Desktop: 1,197 ms task = probe 836 + initGL 347.
  The other parts asked about:
  - React hydration + Next start-up: a separate earlier task, 98 ms measured (~400 ms simulated, ~350 ms of TBT on mobile): main chunk compile 8 ms, then 90 ms of module start-up (~45%), hydration (~30%), parsing the inline RSC payload (~10%; 228 KB of text, 41 KB gzip, over half the HTML, mostly the rooms' props) and site components (~10%). Then effect tasks of 13-31 ms.
  - First style + layout of the whole page: 273 ms measured (2,670 layout objects: all eight rooms laid out at once). Native work, before first paint in the trace, but Lighthouse's simulation places it after FCP: a ~550 ms long task, ~500 ms of mobile TBT.
  - The engine's first frames after WebGL starts (first draws, shader compile, a 38 ms re-layout that is probably the fonts swapping in): 15-60 ms measured each, ~480 ms of mobile TBT.
  - Intro painter: registers a function (<1 ms); its work runs inside frames. Sprites and street sketch: built in idle slices of 10-15 ms measured, never in the long task. Fonts: no main-thread cost of their own besides that re-layout.
  - Still tier only (no WebGL): the first paint of the large pictures blocks the main thread up to 858 ms measured while the GPU process rasterises them.
  A/B with temporary switches (local Lighthouse, median of 3 each; baseline mobile TBT 2,603 ms, desktop 1,106 ms):
  | variant | mobile TBT | desktop TBT |
  |---|---|---|
  | no probe (tier from the real context) | 3,052 | 996 |
  | probe made in a worker first ("warm" the GPU connection) | 3,511 | 1,133 |
  | no WebGL at load (Still tier) | 4,318 (1,749-4,319, the picture raster) | 359 |
  | rooms below the first screen `content-visibility: auto` (rough 900 px size) | 2,850 | 1,235 |
  | no WebGL + content-visibility | 2,551 (964-4,140) | 572 |
  Removing the probe alone or warming in a worker does not help: the first context in the page pays the GPU connection, whichever it is. Only no main-thread context removes the cost (desktop 1,106 -> 359).
  Proposed fixes, in order, with expected local-Lighthouse TBT after each (mobile / desktop; on production PageSpeed read ~30-40% lower than local Lighthouse: 2,170 vs 3,196 mobile, 770 vs 1,228 desktop):
  1. WebGL off the main thread: the canvas handed to a worker (transferControlToOffscreen); the worker creates the context, reads the GPU name for the tier, owns ogl, textures (ImageBitmaps transferred) and drawing; the main thread keeps the DOM side (stage rects, scroll, lamp, hit-test masks) and posts a small state per frame. Fallback where OffscreenCanvas WebGL is missing (Safari < 17): today's path, but the tier chosen without a probe. Removes the long task and the first-frame tasks. Expected: ~500-700 / ~100-200 ms. Risk: the painted layer could trail the DOM text by a frame while scrolling; test headed on the GPU at 1440 and 390 before anything else, and stop if it shows.
  2. Room props out of the RSC payload (sent with each room's code, which is when they're needed) and the below-the-fold client parts (poster, register, credits) made islands like the rooms, so the first hydration covers the navbar, intro and engine only. Expected: ~350-500 / ~80-150 ms.
  3. Rooms below the first screen skip layout until near (`content-visibility: auto` with each room's exact size so nothing shifts or mis-jumps). Inconclusive in the rough A/B (noise, and a guessed size); to test properly with exact sizes. Expected if it holds: ~150-350 / unchanged.
  4. Still tier: decode and paint only the pictures near the viewport (the intro's at load), so the raster stops blocking. Matters only where Still is chosen (no GPU, or chosen by hand).
  The suggested "start WebGL after first paint in small steps" can't work as such: creating the context is one blocking call that can't yield, and TBT counts a long task whenever it happens before the page goes quiet. Deferring other first-screen work to idle is already done (rooms, sprites, street, textures).
  **Speed Index and the title painting** (?notitle showed the title finished at once; local Lighthouse, median of 3): mobile 4,227 -> 3,632 ms (the sequence is ~595 ms, 14%); desktop 1,531 -> 1,179 ms (~352 ms, 23%). Neel decides.
  Neel's decisions (2026-12-07): no worker yet (come back with it if PageSpeed mobile TBT is still over 600 ms after fixes 1-4); fix 1 as "no probe + WebGL deferred to the first interaction"; fixes 2, 4 approved; fix 3 only if exact; title sequence kept as is. Order 1-4, a commit and local Lighthouse (median of 3, mobile and desktop) after each, all tests passing; push and STOP with the per-fix table.
- Step 1, per fix. Local Lighthouse, CPU normalised (scripts/lighthouse.mjs: the CPU multiplier is scaled to a reference benchmark of 1,000, because this laptop's CPU swings ~4x with its power state; PageSpeed's runs matched its slow state), local production build, median of 3, one run at a time. For comparing fixes only; final numbers come from PageSpeed Insights. Step 0's own numbers (above) were measured in the slow state without normalising.
  | after | CPU state | mobile score | mobile TBT | mobile SI | desktop score | desktop TBT | desktop SI |
  |---|---|---|---|---|---|---|---|
  | base (6e819e5) | slow | 47 | 2,961 ms | 4,385 ms | 68 | 1,105 ms | 1,608 ms |
  | fix 1 (8e9b265) | slow | 54 | 2,064 ms | 4,278 ms | 94 | 169 ms | 1,245 ms |
  | fix 2 (fa8beac) | slow | 49 | 5,296 ms | 5,103 ms | 74 | 564 ms | 1,548 ms |
  | fix 3 (aa34493) | slow | 61 | 1,262 ms | 3,494 ms | 73 | 619 ms | 1,576 ms |
  | fix 3, measured again | fast | 63 | 1,059 ms | 2,251 ms | 97 | 137 ms | 717 ms |
  | fix 4 (= fix 3's build; fix 4 changed no code) | fast | as fix 3 | | | | | |
  Normalising does not make the two states equal (fix 3: desktop 73 slow vs 97 fast), so compare rows of the same state only. Runs vary widely (fix 3 slow, desktop TBT 92-672 ms).
  - [x] Fix 1. lib/tier.ts: hints() reads cores, memory, save-data and pointer only (no probe context); rendererOf()/software() check the real context. lib/engine.ts: start() picks the tier from hints and makes no context; the first scroll, wheel, pointer move or press, touch or key (WAKE) makes the context, Auto drops to Still on a software renderer, and the near stages are prepared on the GPU in place (the tier switch's own path); a visitor landing more than half a screen down (section URL, hash) wakes at once. engine.whenGpu() for the chalk and ledger fonts (they used to check once at idle). The painting dissolves into the WebGL scene over 0.5 s (it used to cut; going back to the painting stays instant, so never blank), and the intro's clock starts at its first live frame, so the tram is where the painting has it. Before WebGL is drawing a stage, the Still tier's reveal serves it (CSS).
    Opening vs Still (scripts/check-opening.mjs, headed, real GPU): 390 identical (0 pixels); 1440 identical below the navbar except the lamp ring of a stray pointer in the Still window; the navbar differs only in the Effects label ("Auto (Full)" vs "Still"). The upgrade changes 1.8% (1440) / 2.6% (390) of pixels in all: 1 px edge sampling, the clouds (far layer overscan) and the tram's live drawing, now dissolved, not cut (largest change between back-to-back screenshots 0.7% at 1440). Images in review/opening/.
    Cost of the upgrade (scripts/check-wake.mjs, headed, RTX 4060, 3 runs each): a context costs 4-11 ms on this GPU; longest frame 16.5-37.5 ms at 1440 (mouse move), 8.3-20.6 ms at 390 (touch), no long tasks, intro on the GPU 156-258 ms after the interaction. PASS (limit 100 ms).
    Tests: 207 passed, 5 skipped (the tier unit test rewritten for the new hints).
  - [x] Fix 2. Each room's props come with its code: app/props/[file]/route.ts serves them statically (/props/<id>.json, built from content/island-props.ts), and lib/rooms.tsx fetches code and props together; the page no longer embeds them. The end card (poster) loads like a room (components/EndCard.tsx); the Stock Register and credits stay server HTML that is never hydrated, so they send nothing. Rooms' manifests are fetched in idle time or by their scene's first load (lib/manifests.ts); the page brings only the intro's.
    HTML 416,146 -> 222,862 bytes (gzip 65,274 -> 30,194; brotli 45,021 -> 24,084); the embedded RSC payload 203,650 -> 29,489 characters.
    Found on the way: text typed into a room before it is live was lost when it hydrated (the poster's name field). Fixed in lib/rooms.tsx: the visitor's typing is noted (on the window, ahead of React, which stops an input into a room mid-hydration at the document) and given back once the room is live, through the field's own handler (so the name is cleaned as usual).
    Tests: the fling tests are timed on the page's own clock (the runner's polling missed 400 ms under load) and the bottom-of-page order check counts the rooms within the approach zone as opened together; the suite runs 4 workers (the default 8 starved software-GL pages on this laptop). Fling tests 140/140 alone (2 workers, 20 repeats); poster test 320/320; full suite twice in a row: 207 passed, 5 skipped.
  - [x] Fix 3, partly: the rooms' stages skip style, layout and paint until near (content-visibility: auto; app/globals.css). Exact: a stage is one screen tall by CSS, as wide as the grid, and already clips, so containment changes no geometry; tests/containment.spec.ts compares every element's box with the rule on and off, at the top and scrolled into four rooms, in Still, Mid and reduced motion, at 390 and 1440: identical. Dropped: the panels, the Stock Register and the credits are sized by their text (fonts, width), so no intrinsic size is exact for them; they still lay out at load.
    Where the time goes now (trace, 4x CPU, mobile): after Fix 1 the longest task is the page's first layout (~2.3 s measured at 4x), not script; layout measured 1,170-1,235 ms at 4x with everything, 420 ms with every section below the intro hidden, ~1,075 ms with this rule (style 476 -> ~330 ms). The text-sized blocks are most of the rest.
    Tests: 213 passed, 5 skipped.
  - [x] Fix 4: no code needed. After fixes 2 and 3, at load and before any interaction (Auto and Still) only the intro's and ARTC's pictures are fetched (ARTC is the next scene, prepared a screen ahead); far rooms' stages are skipped and their manifests come in idle time. Image decoding runs off the main thread (~177 ms on workers, none on the main thread in a 4x trace). tests/startup-images.spec.ts keeps it so. Also: tests/containment.spec.ts leaves out the Still tier's reveal overlays, which show and hide with the reveal state (a flake in reduced motion).
    Tests: full suite 217 passed, 5 skipped.
  - [x] Merged into main (Neel, 2026-12-07: performance tuning moves to the final polish phase; no more Lighthouse now).

## Fix: tram door and building doors (Neel, 2026-12-07; branch `fix-tram-door`)
- [x] Tram (lib/street.ts): the doorway is cut into the side wall in the body painting (lit inside, a tread inside the opening; the fifth window dropped); its two leaves are painted once like the body (dabs, grain, rim; a lit pane; a shaded state as they fold) and fold back into the opening, never past it. The step that hung below the body is gone. Wheels at axles clear of the door (0.2 and 0.62 of the long side), on the near rail, their tops tucked under the body's bottom edge and drawn behind it (the sketch stand-in matches). The angled end face stands on a base down to the rail.
- [x] Building doors: back to front, the building and doorway, the leaves (painted once: wood dabs, two raised panels lit on top and hinge side, a shaded state as they open), the light (in the opening between the leaves, then the spill on the pavement), the Investigator while he steps in (after the leaves, the wall hiding what of him is past the jambs), then everyone on the pavement (passers-by were drawn under the doors before), then the tram. Brass handles keep a highlight. The doorway's painted seam is gone (the leaves close over it). Before a stop's painting is ready, the sketch's flat inks stand in for the leaves too.
- Checks: scripts/shoot-doors.mjs (headed, real GPU): every stop at 390 and 1440, at stopped, door open, stepping down, at the door and stepping in → review/doors/ (sheets sheet-390.png, sheet-1440.png). tests/doors.spec.ts: from each frame's draw log (window.__streetLog), every stop at 12 arrival points: no pedestrian drawn under a building door layer; the tram door's leaves inside the body and clear of the wheels; each wheel's top under the body's bottom edge (fails as it should with the walkers drawn before the doors). Full suite 219 passed, 5 skipped.

## Tram rebuild (Neel, 2026-12-08; branch `fix-tram-door`, not merged; GATE: Neel's review)
- [x] References: three public-domain BEST tram photos on Commons (MOODBOARD.md 15–17), used for proportions and parts only
- [x] Body (lib/street.ts `tramGeo`): long side about 2.6× the body's height, running off the left edge; front end and doorway where they were. Roof deck with an eave overhang and the trolley pole's base, a cream window band, a thin waist rail, oxblood panels and a dark valance along the bottom. All painted with dabs, grain and rim light
- [x] Front end, in shade, every edge toward the street's vanishing point, with no wedge below it: a destination box lettered "DALAL STREET" (Rozha One, in perspective), a two-pane windscreen, a dash with one round brass headlamp and a route plate ("7", invented), and a lifeguard tray near the rail on two brackets
- [x] Running gear: two trucks (frame, axle box over each axle, leaf spring, shadow under the body), the rear one near the far end, the front one under the platform end, clear of the door. Solid wheels with no spokes; only their lower arcs show, rimmed by the low sun. Six bolts, one of them bright, turn with the distance run and stop when the tram stops
- [x] Settling: the body bobs on its springs (decaying, over the first 16% of the arrival) on top of the existing sway; the trucks stay on the rail
- [x] tests/doors.spec.ts also checks two trucks, every wheel and truck on the rail (±0.5 px), and each truck clear of the door's box. Full suite 219 passed (4 workers)
- Frames: review/tram/ (before-after-1440.png, before-after-390.png, full-stop-1440.png, full-stop-390.png; old frames in review/tram/before/)

## Tram, round 2 (Neel, 2026-12-08; branch `fix-tram-door`, not merged; GATE: Neel's review)
- Conflict found and decided (Neel): with the front end and doorway fixed and the whole car in frame, the body could only be ~1.1x its height at 1440 and ~0.8x at 390 (wheels overlapping). Decision: the tram (and the Investigator while he rides it) is 0.65x on phones; he grows to his pavement size as he walks to the door
- [x] Running gear (lib/street.ts `tramGeo`, `truckArt`): one truck under the saloon (Brill 21E style), clear of the door; wheelbase max(a third of the length, 1.25 wheel diameters); wheels a third of the body's height across, solid discs with a darker tyre, a small hub, six bolts turning with the run; 96% of each wheel below the body; side frame bar at axle height, an axle box on each wheel, a leaf spring over each box on two shackles
- [x] Lifeguards: a short slatted tray under each end, just above the rail, nearly level, reaching 0.12 body heights past the end, on two iron hangers (the long diagonal tray is gone)
- [x] Whole tram in frame: the far end (hood and lifeguard included) at 6.5% of the width; front end and doorway where they were
- [x] One roof: a single top line the full length, the raised centre deck under it, rounded into a hood at the far end; on the front end the hood's top starts at exactly that height and runs toward the vanishing point
- [x] Crossfade: the tram (painted, or the sketch's flat inks before it is ready), the walkers and the trolley pole are drawn fully opaque; only the street crossfades
- [x] tests/doors.spec.ts: one truck, two wheels, on the rail, clear of the door, at least two-thirds of each wheel below the body; the whole tram, truck and wheels inside the stage with a 5-8% left margin; one roof line meeting the front end's top at the corner and pointing at the vanishing point (every stop, 12 arrival points, both widths). New: the fade midpoint check (tram pixels unchanged, the street mid-fade). tests/tram.spec.ts: the arrival's motion threshold 0.4% -> 0.25% of pixels (the smaller rider on phones; still above the 0.2% same-frame noise limit)
- Frames: scripts/shoot-tram.mjs -> review/tram/r2-before/, review/tram/after/ (full stop + tram, end, truck crops at 390 and 1440); pairs review/tram/r2-<width>-<crop>.png
- Note: photo 15 (1952) looks to have two bogies under a long double-decker; the single truck follows Neel's call (21E-style cars)

## Tram, round 3 (Neel, 2026-12-08; branch `fix-tram-door`, not merged; GATE: Neel checks the preview)
- Decided (Neel): a five-window car that fits needs a much smaller tram, so on wide screens the front end and doorway move 6.6% of the width right (the walk to the building's door ~80 px at 1440) and the car is sized to fit: ~170 px tall at 1440 (0.53x), ~37 px at 390. The Investigator rides at its scale and grows to pavement size on his walk
- [x] lib/street.ts `tramGeo`: body 2.6x its height (never larger than before), five or six saloon windows spaced evenly to the doorway; wheels a quarter of the body's height; the skirt 0.035 body heights above the wheel tops (the frame and springs between); lifeguard hangers short (tray 0.07-0.11 body heights above the rail)
- [x] tests/doors.spec.ts: wheel diameter 0.22-0.28 of the body's height, at least its lower half below the body, the skirt-to-wheel gap 0-0.06 body heights, five or more windows (plus round 2's framing and roof checks), every stop, both widths
- [x] tests/tram.spec.ts: the arrival's motion read from the draw log (body, door leaves, Investigator move > 1 px; the frame changes), and on the way up the same frame (pixels < 0.2%) with everything in the same place; replaces the share-of-pixels threshold, which the small phone tram fell under. tests/doors.spec.ts fade check samples wheels inside 0.6 of their radius (a 9 px wheel's anti-aliased edge blends with the rail). Full suite 221 passed, 5 skipped (4 workers)
- Open: the front end follows the street's vanishing point (H/2), far above the now-lower car, so its hood climbs steeply (a tall fin at 1440); left as asked, flagged for review
- Frames: review/tram/r3/ (full stop + tram, end, truck crops at 390 and 1440)

## Tram, round 4 (Neel, 2026-12-08; branch `fix-tram-door`, not merged; GATE: Neel checks the preview)
- [x] Sized against the people (lib/street.ts `tramGeo`, `PED` = 0.155 U, a standing pedestrian): rail to roof edge 1.78 pedestrians at both widths; walkers 0.98-1.02 PED, their feet a little forward (0.042 U), so nobody behind the tram shows above its roof. Six windows at 2.6x the body's height (down to 2.2x and five where the screen is narrow; 390 keeps six). The Investigator rides, steps down and crosses at his pavement size (1.15x desktop, 1.3x phone, as before)
- [x] The case building's door moves right of where the tram stops (room to step down and walk), within its building (`Bld.door`; the window and arcade gaps follow it); the iris opens on it as before
- [x] Front end: its own gentle three-quarter angle (top edge 11 degrees; a vanishing point of its own, gentler than the street's); the face 0.55 body heights wide
- [x] The roof seen from above: a slightly curved plane receding at the same angle (darker than the sides, a soft highlight along the crown, a rim on the near edge, a hood over the far end); a clerestory most of the length with a row of vent windows; the trolley pole's plinth and spring housing (the pole drawn from it); a thin roof rail on posts. A solid base under the whole silhouette, so no anti-aliased seam between bands shows the street
- [x] Advertising board (ADS, invented, [DRAFT] in COPY_REVIEW.md): on the roof's near edge on wide screens; on phones lettered on a deepened letterboard along the side (Neel's choice: a roof board would hide the roof there); the name alone where the full line would letter under 10 px (NeuroFin on phones). The text in the page for screen readers (components/Room.tsx)
- [x] tests/doors.spec.ts: rail-to-roof / pedestrian 1.6-1.8; no pedestrian drawn behind the tram above the outline's top; front face top edge <= 12 degrees; the Investigator one size until he steps into the building; windows >= 5; whole tram in frame. New test: with everything behind the tram replaced by a flat fill (window.__streetPlain, test only), nothing inside the tram's outline (side, roof plane, front face) changes, every stop, three arrival points, both widths; the ad lettered at >= 10 px; its screen-reader text present
- Frames: review/tram/r4/

## Tram, round 5 (Neel, 2026-12-08; branch `fix-tram-door`, not merged; GATE: Neel checks the preview)
- [x] The ad lettered on the saloon's red lower panel at every width (lib/street.ts `adText`): a painted panel with a thin double lined border inset from the panel's edges, the name in Rozha (cream), the slogan smaller (0.85) in Mukta (gold), centred along the saloon; one line where the slogan letters at >= 10 px, else two lines (name, then slogan), else the name alone. All six fit in full at 390 (two lines) and 1440 (one line). The roof board and the deepened letterboard are gone; the window band has its full height everywhere; the red panel is a little taller (0.47-0.88 of the body) for the two lines
- [x] The entrance: one window bay wide (0.35 body heights) on the platform before the front end; a darker open doorway with a little warm light at its top, the two leaves folding back into it, a brass grab pole at its saloon-side edge, a step board on two hangers below the bottom rail. The Investigator rides in it with room either side; his step-down and walk start from its centre (the building's door placement accounts for it)
- [x] The truck centred under the saloon (from the far end to the doorway)
- [x] tests/doors.spec.ts: the truck's centre within 3% of the saloon's; the doorway >= 1.4x the Investigator's shoulders (0.26 of his height: torso, arms, case file); the ad inside the red panel and centred on it; the ad painted, at >= 10 px, in full (name and slogan) at every stop and both widths
- Frames: review/tram/r5-artc/, r5-inferscale/, r5-neurofin/

## Tram, round 6 (Neel, 2026-12-08; branch `fix-tram-door`, not merged; GATE: Neel checks the preview)
- [x] The entrance open whenever the tram is stopped (the leaves fold back over the last moment of the ride; closed while it moves): dark interior, warm light from the saloon lamp at its top, the leaves folded against the frame, the brass grab pole clear of them on the saloon side, the step board below
- [x] The ad a separate board fixed to the red panel (lib/street.ts `adBoard`, `BOARDS`): 78% of the saloon x 66% of the panel at 1440; on phones (Neel's choice) 94% x nearly the whole of a slightly taller panel, red still showing all round. Its own colour per stop from the palette (cream, deep green, mustard, ink teal; neighbours differ), a thin darker frame, a soft shadow below and to the right, brass rivets at the corners, an enamel texture with light edge wear. Lettering at 4.5:1 or more against the board, name and slogan centred as one group with a diamond between them (two centred lines on phones, >= 10 px), a cap height of padding all round
- [x] tests/doors.spec.ts: the doorway's centre dark at every stop after he steps down, the door red mid-ride; the board inside the panel with red on all sides, unlike the red, neighbours different, contrast >= 4.5:1, left and right text gaps within 2 px
- Frames: review/tram/r6-artc/, r6-inferscale/, r6-fleetright/

## Tram, round 7 (Neel, 2026-12-08; merged into main)
- [x] "Ride the tram" glides to the end of Case No. 1's ride (it stopped 2% short of the end, the doors still shut): the tram stopped, its doors open, the Investigator inside; his step-down plays on scroll (components/IntroLife.tsx)
- [x] Section URLs, the Cases menu and reloads land in the opened room as before (Neel's choice; tests/tram.spec.ts)
- [x] tests/doors.spec.ts: Ride the tram lands with the doorway's centre dark (window.__streetNoRider, test only, leaves the Investigator out) and, with him in, no closed-door red across it, his step-down still to come; every stop's URL and Cases menu link open its room

## Tram, open platform (Neel, 2026-12-08; branch `tram-platform`, not merged; GATE: Neel checks the preview)
- [x] References: two photos of a BEST open-platform single-decker (MOODBOARD 18-19; kept local in mockups/, gitignored: source and licence unknown, the repo is public). No fleet lettering copied
- [x] No doors: an open end platform from the saloon's bulkhead (two narrow windows, teak below) to the front; a waist-high oxblood dash wrapping round the front corner (headlamp, route plate); brass grab poles at the open side's edge and by the bulkhead (and at the front corners); the canopy over it with DALAL STREET at its front; open both sides, so the street shows through its front. A step plate painted IN under the open side; slatted lifeguards in dark iron. All door and leaf code gone
- [x] The Investigator rides standing on the platform behind the dash, one hand on the grab pole (a new 'hold' pose, lib/sprites), seen above the dash and through the open side; he steps along the floor to the open side, onto the step, then the road. Ride the tram still lands with him there
- [x] Running gear: a long dark brown-grey truck frame (82% of the saloon, centred) with leaf springs, axle boxes and brake rigging; wheels a fifth of the body's height, dark iron, only their lower ~45% below the frame; a dark solebar along the body's foot. No brass on any of it
- [x] Tests: no tram door; grab poles from floor to canopy; the Investigator on the platform until he steps down (and after Ride the tram); the platform's open side not body red, the street through its front; wheels 0.33-0.5 visible below the frame; no gold/brass pixels on the truck; the whole tram in frame (390, 1440). scripts/shoot-tram.mjs takes an arrival point
- Frames: review/tram/p3-artc/ (riding, a 0.05), p3-fleet/ (stepping down, a 0.36)

## Tram, open platform round 2 (Neel, 2026-12-08; branch `tram-platform`, not merged; GATE: Neel checks the preview)
- [x] Running gear open and skeletal like MOODBOARD 18: two separate frame members with the street showing between them, end posts, at each axle a distinct axle box and a stack of five leaf-spring leaves, brake rigging below; mid brown-grey iron with darker shadow edges, no brass. Wheels with a lit rim edge, web and hub, about half showing below the lower member
- [x] Nobody walking behind the tram shows in the platform's open front (people are clipped out of it, 2 px wider than the opening for its anti-aliased edges): the Investigator is the only figure on the platform
- [x] First clicks: the hero card inked in with a clip-path, and a clipped element takes no clicks, so for ~2-3 s after load (longer on a slow machine) a click on either ticket fell through. Now a mask (takes clicks); and a Ride the tram click before its script is wired is held by the head script and rides once it is
- [x] Tests: the truck's frame box at least 25% open (the flat fill shows through); wheels 40-55% showing; no pedestrian pixels in the opening (walkers' clock stepped through a lap, with and without people; people do pass behind); tests/firstclick.spec.ts: cold load (cache off, CPU 4x), mouse clicks at once on Ride the tram, Open the ledger and the Cases menu (fails on the old clip-path: ride and ledger)
- Frames: review/tram/p4-artc/

## Tram, open platform round 3 (Neel, 2026-12-08; branch `tram-platform`, not merged; GATE: Neel checks the preview)
- [x] The bulkhead door (MOODBOARD 20, crop kept local): tall, narrow, oxblood with a glazed upper panel, at the bulkhead's corner; it slides into the saloon (never onto the platform), shut on arrival, open 0.18-0.24 to 0.38, shut after him by 0.44
- [x] The conductor (a new 'conductor' kind in lib/sprites: khaki tunic and trousers, belt, ticket bag on a strap, peaked cap) on the platform at every stop and while riding, behind the dash, one hand on the grab pole at the open side; he stays with the tram
- [x] The Investigator rides inside the saloon, a silhouette through the lit window by the bulkhead; from 0.1 he walks to the bulkhead door, then: in the doorway (0.24), onto the platform (0.3), down onto the IN step (0.36), the road (0.41), and on to the case building; beside the conductor, never through him. Ride the tram lands with him in the window, the door shut
- [x] Tests: the bulkhead door shut / open / shut; the conductor on the platform with his hand on a grab pole (every stop, every point, and while riding); the Investigator in the saloon window on arrival, not on the platform; his way out in order door -> platform -> step -> road, his body clear of the conductor's
- Frames: review/tram/p6-0.05/ (riding), p6-0.3/ (coming out)

## Tram, open platform round 4 (Neel, 2026-12-08; branch `tram-platform`, not merged; GATE: Neel checks the preview)
- [x] First click (lib/engine.ts start, components/IntroLife.tsx): the engine no longer starts inside a press or tap. A pointerdown/touchstart wakes it only after its click has been delivered (or the gesture is cancelled; 1.5 s for a long press), in a later task; keys, wheel and scroll wake it in a later task too. "Ride the tram" sees its glide through: if it stops short with no wheel, touch or key from the visitor, it resumes toward a freshly measured target (the third time, directly). The no-op itself did not reproduce here (bundled Chromium, installed Chrome, headed on the RTX 4060, the preview in Neel's Chrome, no-hover and human-length presses, 0-8 s waits): the fix removes the suspected cause and makes the glide self-correcting
- [x] Walking (lib/sprites.ts feetAt, STRIDE; lib/street.ts gaitOf): a stance/swing gait whose planted foot sweeps back exactly as far as the body moves (one cycle per 0.56 body heights), the cycle advanced by ground distance walked; everyone faces the way they move (scrolling back, the Investigator turns and walks back); stopped, they settle to standing, feet together, in ~0.12 s. Same for the walkers, the passer-by, the runner and the errand boy; the conductor does not walk (his weight shift never moves his feet). Stepping out of the bulkhead door and down the step (toward us) he steps down whole, no stride
- [x] Trouser legs: the far leg is the near leg's cloth a little darker (shade() returned rgb(), which the leg code did not darken, so it fell back to navy)
- [x] Glide (lib/engine.ts follow): the ride and the arrival follow the scroll on a critically damped spring (omega 18, ~0.25 s), at most 1.6 arrivals/s and 1.5 screen widths/s of street, and no further per frame than a 60 Hz frame would go; snapped under reduced motion, on Still, and when a stop comes on screen
- [x] Passengers (lib/street.ts saloon, paxOf): 5-8 per tram in the windows but the Investigator's, seeded per stop (always the same at a stop), seated and standing, varied heights, kinds and headwear (pheta, topi, felt hat); one reads a newspaper (a page turns now and then on busy stops), one holds a ceiling strap (new 'strap' pose); dimmed toward the saloon's shade under a faint sheen of glass, swaying with the run and the settle. The Investigator rides in the window by the bulkhead in full colour, a little brighter; gets up at 0.03 and walks to the bulkhead door by 0.2. Only he gets off
- [x] Walkers: anyone on the pavement whose box comes within 10 px of the platform's opening is left out for that frame (no slivers at the dash)
- [x] Tests: tests/firstclick.spec.ts no-hover press/release (desktop) and touch tap (phone) on both tickets, at once and after 2.5 s, cold load, CPU 4x; checks the action and that the engine had not started inside the click. tests/motion.spec.ts: planted feet move <= 1 px, facing matches movement, both directions, standing after the scroll stops; three wheel ticks with no frame-to-frame move over 3% of the width (Investigator and street); >= 5 passengers in the windows at every stop, the same on a new visit, varying between stops, exactly one figure off the tram; nobody drawn within 10 px of the opening over a lap of the walkers. doors/tram specs set window.__streetSnap (test only: no glide). Against main (758cb26) the new no-hover tests fail: the engine started inside the click in every case, and at 1440 the immediate no-hover Ride the tram and Open the ledger did nothing. Full suite 249 passed, 5 skipped
- Frames: review/tram/p7-0.02/ (riding, passengers), p7-0.6/ (walking to the door), p7-neurofin/ (another stop's passengers)

## Tram and Case 5 board, round 5 (Neel, 2026-12-08; merged into main 2026-12-10)
- [x] Ride pace (lib/engine.ts follow, components/IntroLife.tsx): the glide only closes on where the scroll is (never past it, never carried away from it, so it can only trail the scroll); "Ride the tram" never falls back to an instant jump (it resends the same smooth glide); the walkers back to their earlier pace (0.05 U/s). Tested on wheel input: the drawn ride and arrival never ahead of where the scroll puts them. Measured against main (headed Chrome, 1440x900, the same scripted input; .shots/pace2.mjs): 20 wheel ticks of 54 px every 100 ms, hero to Case No. 1's stop, 1080 px: the tram stops there at 2.32 s on main, 2.88 s here, never ahead of the scroll; Ride the tram, 1082 px: 0.76 s on main, 1.40 s here (the page scrolls in 0.71 s; the tram glides in after it). Not faster in either case, so left as is
- [x] The Investigator faces out of the bulkhead door toward the step and the road; at the building's door he faces right with a slight lean (0.1 rad, a little more as he reaches)
- [x] Walkers behind the tram are drawn every frame and show through the open platform (the evenodd clip and the 10 px rule are gone); only the dash, poles, conductor and bulkhead hide them
- [x] Handover at the telegraph office (lib/street.ts cast, paced): the clerk steps over, holds the slip out, hands meet, the slip passes to the Investigator's hand and into his case file, the clerk steps back; paced to ~1 s however fast the scroll, the slip always in a hand
- [x] Held papers: person() returns its hands and papers (lib/sprites.ts Drawn; new `grip`, `lean`, `tuck`); the newsboy holds his paper up by its foot, readers hold theirs by the lower edge, slips sit between finger and thumb; the back office's slips stand on their pigeonhole floors with a contact shadow
- [x] Case 5's board, period-correct: six scrips under period short names (TISCO, BOM. DYEING, A.C.C., TATA POWER, BOM. BURMAH, MAHINDRA; sources in COPY_REVIEW.md [DRAFT]), columns SCRIP, PREV, LAST, CHANGE, AT, prices in quarter rupees to two decimals, times like 10.45, the sign "QUOTATIONS · IN RUPEES" (no ₹: 2010); nothing from options. Figures change by hand (lib/bharatterminal-sim createBoard): two clerks on the right-hand ladders climb to the row, dust off the old figures and chalk the new stroke by stroke (lib/chalk drawChalking, 0.6-1 s); one or two at once; a figure past its time is still wiped at once; reduced motion crossfades. The sim runs 6x (was 12x) and keeps a tick for the shortest of 15-60 s so the clerks can keep up
- [x] Awning: the shop's striped awning stops short of its doorway (NeuroFin's stop; ARTC's awnings sit over its counter windows)
- [x] Conductor: faces right, his near hand on the open side's grab pole, leaning out 10-15 deg (12.5 riding with a little sway, 10.5 stopped, 14 as the Investigator passes), feet planted
- [x] Period check: NeuroFin's painted cash register writes "Rs." (₹ dates from 2010); CLAUDE.md content rules updated (real period company names allowed on scenery boards; no logos, no real prices)
- [x] Tests: motion.spec (conductor pose at every stop riding and stopped, Investigator facing and lean, papers within 2 px of a hand, the handover paced ~1 s with the slip always in a hand, no awning over a doorway, the glide never ahead of the scroll, walkers drawn every frame); doors.spec (walkers visible through the opening); bharatterminal-sim.spec (period board, by-hand changes, never past their time, reduced motion); artc.spec (the room's board changes by hand, slips on their floors)

## Hero fit (Neel, 2026-12-10; checked by Neel at 1280x633, one-line billing on short windows kept; merged into main 2026-12-10)
- [x] Bug: at 1280x633 (and 1024x600, 1366x633) the billing sat on the hero card, both tickets hidden and unclickable; at 360x640 the card fell below the first screen
- [x] Title, card and billing are one column (components/Intro.tsx: the billing moved into .intro-title, at its foot), so they cannot overlap; the title is set in a unit that shrinks on a short window (never under 60%; 88% at 1280x633, full size from 1440x900 up)
- [x] Billing: one line ("Written, directed and built by Neel Kachhadia") on a short window; the full block where it fits with the title at 85% or more (unchanged at 1440x900, 1920x1080, 2560x1440)
- [x] Phone: the gap before THE DALAL gives way on a short phone so the card stays on the first screen (unchanged at 390x844)
- [x] tests/hero-fit.spec.ts: at 1024x600, 1280x633, 1366x768, 1440x900, 1920x1080, 2560x1440, 390x844, 360x640 both tickets inside the viewport, elementFromPoint at each centre is the ticket, no hero boxes overlap (on main 4 of the 8 fail, among them 1024x600, 1280x633 and 360x640). Swept 60 desktop sizes 1024-2560 wide, 600-1440 tall: no overlap, tickets clickable, billing never clipped

## Hero credits (Neel, 2026-12-10; merged into main 2026-12-10)
- [x] The intro paragraph and its dark card left the hero: the title and the two tickets stand on their own over the painting, a soft drop shadow under them. The paragraph is the meta description and share text (/, every section URL, /ledger) and opens /ledger (already its first paragraph); COPY_REVIEW.md marks the move
- [x] The full credit block at every size, the one-line version gone. Order always title, tickets, credits directly below. Title (--u, not under 60%) and block (--b, not under 75%) scale with the window's height together (app/globals.css .intro-title): at 1280x633 title ~90%, block 87%; full size from 1366x768 up. Phone: title and tickets fill the first screen; the same block follows the stage (rendered twice, one displayed)
- [x] tests/hero-fit.spec.ts at the eight sizes: tickets inside the viewport and clickable at their centres; the full block (six cases, KavachPay line, tagline) present once, below the tickets, overlapping neither title nor tickets; fully on the first screen at desktop sizes; summary gone from the hero, present in the meta tags and opening /ledger
- [x] The phone credit block keeps whole-pixel line heights, so the sections after the intro stay on the pixel grid (the tram's arrival test caught a 0.0012 offset)
- [x] Full suite, three batches at 2 workers: 91 + 102 + 88 passed, 13 skipped by design, 0 failed
- [x] Neel's review: tickets back to full size and more (24 / 16 px at 1440, 20 / 15 px on phones; fixed size, the title gives way first), shadow kept; the gap to the credit block tightened (160 to 99 px at 1440x900). hero-fit, ledger, site, targets, tram, mobile-band, containment pass
- [x] Merged into main (Neel, 2026-12-10)

## Bazaar atmosphere (Neel, 2026-12-10; branch `bazaar-atmosphere`, not merged; GATE: Neel checks the preview)
- [x] Navbar: compact (44 px, the touch-target floor), 74% dark with a 6 px blur (keeps 4.5:1); every painting's signs are exported as `anchors.signs`; the desktop crop slides down to keep them clear of the bar, and the phone band caps its slide so a sign is never carried under it. ARTC, NeuroFin and KavachPay repainted with headroom above their top signs (camera centre lowered 30-50 px). tests/navbar.spec.ts: every stop and room at both widths, plus five desktop window shapes. Hide-on-scroll not done: optional in the brief, and a bar that leaves on scroll down fights the menu's keyboard focus and the tests' jumps; can follow if wanted
- [x] Case 5 repainted as a share bazaar's trading ring by day, seen from a gallery: tall windows with daylight shafts, two slow fans, dust; a railed ring below the board with 26 brokers (16 on phones) around three jobbers, signalling palm in/out with fingers, mouths open while the arm is up, leaning in; clusters form and break (brokers leave after 9-22 s and walk to another jobber, legs driven by distance); deals scribbled on pads; two clerks on a bench copying into red books; three kerb traders by the door; a hidden handshake under a cloth (Phase 3 candidate); badges on everyone in the ring; Gandhi caps, a few Parsi caps and dark coats, dhotis
- [x] Board: one exchange clerk on a ladder, one figure in hand at a time; routine changes every 20-40 s. Nothing leaves the board on its own (Neel): a figure stays up until the clerk wipes it; a run-out figure (or a guess once guessing is off) is his first job, wiped by hand within seconds and left blank, never chalked again from a stale source; reduced motion: one fade at a time, same rules
- [x] Bhav copy on a notice board by RECORDS, invented and labelled; PRICES INVENTED plate kept and tested clear of raised hands
- [x] Reduced motion and Still: the crowd frozen as one tableau (baked into the cast layer from the same code)
- [x] Image budget: the scene grew by ~20 KB at 1x (crowd baked into cast for Still); no new images
- [x] JS per visit went 221.9 -> 225.9 KB gzip (the ring, the board clerk), over the 225 KB guardrail: every room's alt text moved from its code into its content (it reaches the client in /props/<id>.json, not the JS), ~0.8 KB gzip off this room alone (to be measured)
- [x] Navbar at 44 px, no hide-on-scroll; bhav copy and alt text approved as drafts (Neel, 2026-12-10)
- [x] Alt-text move measured: JS per visit 224.2 KB gzip (225 limit), first load 188.5 KB (190); no ring trim needed. tests/rooms.spec.ts: every room's painting is announced by its alt text (read from /props/<id>.json) in the server HTML, once live, and in reduced motion, both widths
- [x] Navbar case name 4.07:1 on the translucent bar (readability, 1440): the bar's greens are a lighter board rise, nav rise #B0DFC0, 4.69:1 with the bar over white (PALETTE.md)
- [x] Phone band: the sign cap held ARTC's band at 0 slide while its tags were laid out for the centred band, so under Reveal all no ARTC tag showed (tags.spec, phone). Tags now use the band as slid; signs at rest are either clear below the bar or wholly off the top, at the slide nearest the one that centres the objects (ARTC, KavachPay, NeuroFin centre on their objects again)
- [x] Full suite on the final build, three batches at 2 workers (all 35 spec files; navbar and ring added to batch 2): 93 + 153 + 90 passed, 18 skipped by design, 0 failed; hero tests (hero-fit) all passed
- [x] Neel checked the desktop preview (2026-12-11): ring, board, bhav copy and navbar right; nav rise #B0DFC0 kept; the brief sign-under-bar moment on phones while the panel moves is fine. Three fixes, then merge:
  1. Unchanged price: CHANGE shows a plain "—" in the neutral chalk (no sign, no green or red) when LAST equals PREV (it read "+0.00" in green); the board's Kalam subset gained the em dash (7,088 -> 6,836 B, re-subset from Kalam Bold); sim test checks rise, fall and unchanged over eight seeds
  2. Daylight: soft beams (lib/ring `beam`, shared with the Still bake): the window's outline swept out into the hall toward a floor patch in front of and right of the window, feathered by a third of the window's width (a canvas shadow, so Safari too), clear of the glass, strongest at the sill, gone by 82% of the way down; painted once per painting variant and blitted, breathing; the dust turns only inside the beams. The windows are glazed in small panes (they had read as flat panels in front of the opening)
  3. Crowd: every broker has his own height (0.91-1.03), tempo (arm spring and bid timing, 0.7-1.35x) and way of working the dealer, from the seed: arm high, arm half up, pointing at the dealer, a hand on a neighbour's shoulder, writing on his pad, or arms down, turned from the dealer to talk it over with the man behind him. Same sprites (lib/sprites person: raise, grip, pad, talk), no new images. tests/ring.spec.ts: all six ways present, heights and tempos vary, seeded, and no two standing neighbours' arms correlate above 0.6 over a minute
  Verification: affected tests + budget at 2 workers (12 spec files): 147 passed, 6 skipped by design, 1 failed under load (motion.spec "a wheel tick glides", mobile; the intro, untouched here), 3/3 alone. Budgets: JS per visit 225.0 KB gzip (limit 225; the fixes first took it to 225.2, trimmed back: beam geometry precomputed in the painting's anchors, unused ring fields dropped), first load 188.5 KB, Still 2,006 / 2,012 KB (limit 2,048; glazing +11 KB on the desktop scene, beams baked into the cast)

## After the six living rooms (Neel, 2026-12-12; recorded, NOT to be built until all six rooms are done; all new copy [DRAFT])
1. First-visit loader. A real 0-100 counter tracking the actual downloads (paintings, fonts, room code), period-styled (chalked or flipping numbers over a dark title card "NEEL KACHHADIA in THE DALAL STREET LEDGER"), opening straight into the title sequence at 100. First visit only (skipped once cached). After ~4 s an "Enter now" link appears and loading continues in the background. /ledger never shows it. Reduced motion: a plain counter. With the loader in place the Full tier's image and code budgets may be raised; the Still tier and /ledger budgets stay as they are. (Neel's decision; it overrides the "no loader" / "no counting loader" defaults in CLAUDE.md for this one first-visit case: update CLAUDE.md when it is built.)
2. Time of day. Default follows Bombay time (IST); a setting "Bombay time / My time" switches to the visitor's clock (localStorage, wrapped in try/catch). When the visitor's time differs, a small personal line, e.g. "It's 8.30 pm in Bombay — the ring has closed for the day." Each room gets a night version that changes its story, not just the light:
   - BharatTerminal: after hours the ring is empty, a sweeper, the board covered; a click makes a kerb deal under a lamp that only reaches tomorrow's bhav copy.
   - ARTC: thinner night shift ("DAY & NIGHT"), lamps lit, hedging still works.
   - InferScale: night is the newsroom's peak; presses running.
   - FleetRight: late arrivals, keys run out, rooms open.
   - KavachPay: bank closed, a watchman; a chit is held till morning.
   - NeuroFin: the accountant closes his books by lamplight.
   Also dawn and dusk light between.
3. Weather and seasons, Bombay only, from the date: monsoon rain June-September, Diwali lamps October/November, winter haze December-January, clear otherwise. No visitor location ever used. (Bombay's real daily weather: a possible later extra.)
4. Settings: folded into the existing "Effects" button: Time (Bombay / Mine / Day / Dusk / Night), Season (Auto / Clear / Monsoon / Festival / Winter), plus the existing motion/quality setting.
5. BSE membership card: every broker's badge shows a small card number; a hidden easter egg where the lamp on the RECORDS cabinet reveals a framed membership card with a one-line note on how valuable these cards became (a sourced figure only, added to content/evidence.json first, e.g. the Business Standard figure Neel cited for 1914 to 1921; period-correct lettering in the scene: "Rs.", never the rupee sign).

## Final polish: performance (parked; Neel, 2026-12-07)
- [ ] Desktop regression after Fix 2 (94 / 169 ms -> 74 / 564 ms in the slow state). Hypothesis: the next room's props and code are fetched and hydrated at idle right after load, inside Lighthouse's blocking window; try deferring it to the first interaction. Tried once, then parked: review/perf/approach-gate.patch (rooms in the approach zone and the next-room prefetch wait for the first interaction or 3 s after load; a visitor already scrolled opens it at once). Same fast CPU state: fix 3 mobile 63 / 1,059 ms, desktop 97 / 137 ms; with the gate mobile 68 / 573 ms, desktop 99 / 75 ms (a later batch: desktop 99 / 42 ms). Fix 3 measured again in that state scored 97 on desktop, so most of the "regression" may be the power state, not Fix 2. The headed first-interaction check passed with it (longest frame 41.6 ms); it first broke tags.spec under load (a scroll before hydration missed the gate; fixed in the patch).
- [ ] Text-sized layout Fix 3 could not contain: the room panels, the Stock Register and the credits lay out at load (~1,075 ms of layout at 4x CPU on mobile, 420 ms with everything below the intro hidden).
- [ ] Final PageSpeed Insights runs (Neel's browser), mobile and desktop.
- [ ] Targets: mobile TBT < 600 ms, desktop TBT < 200 ms; LCP within its ceiling.
- Guardrails meanwhile (on through the effects phases; if a phase breaks one, report it, never raise the limit): JS first load <= 190 KB gzip, full visit <= 275 KB (interim from 2026-12-11, Neel: raised from 225 for the living rooms; set to the measured size + 10% once all six are built), the Still budget (< 2 MB), layout shift 0, no blank frames, no long tasks on scroll, stages contained exactly (tests/containment.spec.ts), only near pictures at load (tests/startup-images.spec.ts).

Part 2, effects (later; not built):
1. Lamp modes + movement
2. Shared hover objects
3. Living rooms (replaces per-case eggs; Neel, 2026-12-11; plan approved by Neel 2026-12-11: one room per branch, each reviewed before the next; order BharatTerminal, ARTC, KavachPay, FleetRight, InferScale, NeuroFin): every case room gets its own crowd and atmosphere like Case 5's ring, and ONE click/tap/Enter micro-interaction: a person acts out, in 2-5 s, what the project really does. One shared system (lib/cast: actors, poses and gestures from lib/sprites, distance-driven walking, hand-offs hand to hand, a step sequencer, the interaction controller); each room supplies data only (cast, idle behaviours, props, storyboard steps), lazy-loaded as its own chunk when the room approaches, never on first load. Full-visit JS limit to be raised to the measured size + ~10% (Neel); first load stays <= 190 KB, Still < 2 MB. Storyboards and order: see the plan sent 2026-12-11 (to be copied here on approval)
   - [x] Step 1, BharatTerminal (branch `cast-bharatterminal`, 2026-12-11; merged into main 2026-12-11 after green CI). The shared system: lib/cast.tsx (player: busy, cues, watchdog; `CastUI`: his button over the painted figure from the painting's `cast` anchor, the one-time pencilled hint (also in his button's name until then), still frames on a card for reduced motion and Still (2–3 code-drawn frames, no images), the payoff caption with its link into the case, a live region). The room's cast, lib/cast-bt.tsx, is its own chunk loaded as the room approaches (with lib/ring, moved out of the room's chunk). The scene: a broker in a brown coat at the middle jobber bids (palm and two fingers), the jobber answers, they shake, both write; the board clerk climbs to TISCO. Feed live: the deal is a tick and the clerk chalks it (LAST and CHANGE). Feed cut: the deal moves the price all the same and the board stays blank (or GUESSED in guess mode); caption says which. Clicks during a scene are ignored; it can be replayed. Copy [DRAFT] in COPY_REVIEW.md. Interim JS budget 275 KB per visit; budget.spec checks that no cast code is in the first load. tests/cast.spec.ts.
     Revised after Neel's review (2026-12-11): the ring behind a LOW brass rail (knee high, 0.62 m with the poster's licence) with three wide openings, drawn piece by piece among the people by depth; places in the openings and just outside the sides, so the crowd spills past the rail line. Every broker is a button (one keyboard stop, arrows move along; the lamp's pool of light on the one under the cursor or focused); no single hero. A broker takes an order on a sauda slip (scrip of the six, buy or sell, 50/100/500/1,000 shares; a labelled form, Esc or a tap outside closes it, 44 px targets at 390), steps up to his jobber and signals it (palm in buy, out sell, fingers 1-4 for the quantity), they shake, the bench clerk enters it in his red book; the deal moves that scrip 0.25-1.00 (invented), held 30 s. TISCO comes off the feed (cut: blank); the other five off the exchange's fetched sheet, which a feed cut does not stop, so with the feed cut their deal still reaches the board at the next fetch (its own caption; flagged to Neel). The caption names the order and is chosen from what the board shows, only once its row is chalked (tests record every frame).
     CI (2026-12-11, .github/workflows/test.yml, full suite on every push) found, fixed as new commits: a rushed sheet row lapsed after 0.5 s, before the next fetch brought its price, and waited out the clerk's 20–40 s rest (now the rush holds until the new price comes, 12 s at most); the Still tier's object masks were fetched for every room at load (now on first reveal, like their pictures); brokers' buttons flapped between the live and painted crowd on slow frames (1.5 s grace, placed from their first frame; the Still tier never plays live); the slip stands in screen space on the stage; the cast's announcements in their own polite region. Test hardening for CI's software GL: longer limits on the scroll-throughs, glide steps counted at 60 fps, Devanagari compared with 2 px tolerance plus width.
   - [x] Step 2, ARTC (branch `cast-artc`, 2026-12-11; approved by Neel and merged into main 2026-12-12 after green CI, production deployed). lib/cast-artc.tsx, its own chunk, loaded once the room is on screen (it is the first room: no margin, so it never comes with the first load; first load 188.8 KB, a full visit 240.1 KB). The people in A2's queue are the buttons (as many as the queue holds: 3-6 with A2 stalled, 1 healthy); pressed (no slip: lib/cast's slip is now optional), one hands in a telegram form and the scene follows the room's switches: healthy, A2's clerk takes it and sends it; stalled with copies on, the routing boy runs up, makes a carbon copy, runs it to A3, whose clerk sends it first, then spikes A2's copy (the cancelled attempt) and goes back to his post; copies off, it waits in A2's pile and he checks his watch. No figures in the scene. The street's extras: the queue shuffles and checks pocket watches, a tea boy with a carrier of glasses (stops by the queue), a newsboy calling the evening paper, a cyclist now and then, pigeons pecking on the awnings (still under reduced motion). The lamp over a callable person lights him and X-rays nothing behind him (engine `quiet`); the caption and the still card are kept inside the stage. Still frames per outcome. Copy [DRAFT] in COPY_REVIEW.md. tests/cast-artc.spec.ts.
     - [x] Review fixes (Neel, 2026-12-12): (1) the camera pushes in on the scene: lib/cast `shot` (the box it happens in) -> engine `shoot`/`release`, a critically damped glide in to fit the box (ARTC: A2, A3 and the queue, 2x at 1440, 1.35x on a phone), held through the caption, eased out 3.5 s after it; the living sprites are now drawn through the camera (screen space), so they stay crisp pushed in; the caption and hint keep their size; reduced motion and Still: no camera move, the still-frame card is the close framing at up to 432 x 288. (2) The dark gridded rectangle was A2's X-ray: the person walked out from under the pointer, which was then over A2's counter. Now while a scene plays the room's reveals are hushed (lamp, focus, Reveal all: engine `hush`), and after it the lamp reveals nothing until the pointer moves on (engine `calm`). (3) The switches in the scene, on the wall between A1 and A2 (phone: above the awnings between A2 and A3): a brass lever "A2 stalled" (role switch) and a "Carbon copies" tick box (checkbox), same state as the case file's plates, 44 px rows, step aside while a scene plays. (4) The roof hoarding was a blank board meant for the case title, which the site never lettered (the title card is on the tram stop's signboard): now painted "TELEGRAMS · TRUNK CALLS / DAY & NIGHT" [DRAFT] (mockups/dalal.html, re-exported). Tests in tests/cast-artc.spec.ts
     - [x] Approved by Neel 2026-12-12. Detail fixed: in the hedged scene the routing boy kept the carbon copy after handing it to A3's clerk (a past beat kept re-applying it) until he left; now it leaves his hand as A3 takes it. Test: every frame of the run from A2 to A3 the copy is in his hand and he is on screen; A3's clerk holds it after, the boy does not
   - [x] Step 3, KavachPay (branch `cast-kavachpay`, 2026-12-12; merged into main 2026-12-12 after Neel's review: STRONG ROOM lettered light, "Hold the money first" / "Rush at the window", captions placed clear of every person, tag and the cage). lib/cast-kp.tsx, its own chunk, loaded as the room comes within half a screen. The agent (jacket, Rs. 400) and its two runners (Rs. 200, Rs. 300) queue at the cage with their chits, painted into the placeholder (roles queue.0-2; on a phone the third stands off the frame); each chit's amount is lettered by his hand on a pencilled paper tag, also in his button's name, before he is pressed (lib/cast: `Actor.tag`, `Actor.vars`). Pressed, he walks up and hands it through the window and the teller decides it as the room is set (sim `hand`): paid (held first under Reserve first); over the automatic cap (the agent's) the bell swings while a person confirms, then paid; refused at the mandate's limit or at the runner's own limit inside it (receipt `scope`); refused while the mandate is revoked. The receipt is sealed on the spike, he gets a green or red copy and walks back. With the cast loaded the sim's own stream stops (sim `auto`): the queue brings the chits. No push-in (the people are 220-290 px tall at 1440); reveals hushed during a scene (lib/cast). The room's controls in the scene, left of the mandate above the queue (phone: under the queue): Limit check as two printed choices, "Burst at the window" stamp, "Mandate revoked" lever; step aside during a scene. The hanging sign painted "KAVACH BANK · कवच बैंक / BANKING HOURS 10.30 TO 3.30" [DRAFT] (it was blank too); the ceiling fan moved off it. Still frames per outcome. Copy [DRAFT] in COPY_REVIEW.md. tests/cast-kp.spec.ts, kavachpay-sim.spec.ts
   - [ ] Step 4, FleetRight (branch `cast-fleetright`, 2026-12-12; awaiting Neel's review, not merged). lib/cast-fr.tsx, its own chunk, loaded as the room comes within half a screen. Three travellers wait on the pavement by the Fleet Lodge (roles queue.0-2: jacket, sari, a new one with a bag; the porter stays scenery). Pressed, one walks to the reception window; the manager's key board behind the desk (new in the painting, 2x6 brass hooks) holds the plan's spare beds as keys (sim `keys`: beds kept free even with any one floor closed, after the guests expected; sim `book` adds one expected guest for 60 s). A key on the board: handed over, the plan stands, nothing opens. The board empty: a new plan slip goes along the counter to the inspector's booth, is stamped, and only then applied (exactly the rooms one more guest needs light up as they open, the camera easing back to show them); a key goes up and is handed over. Every room planned: no key, he goes back. He goes in at the door with his key; his place fills again a little later. Push-in on the desk, the door and the pavement (about 2x at 1440); reveals hushed during a scene. The room's controls in the scene, left of the reception above the shopfronts (phone: under the street): crowd slider, "Slip in a bad plan" stamp, "Floor 3 closed" lever; they step aside during a scene. No hint text: cue as in the other rooms. Captions keep clear of the person (also where he was last seen once he has gone in), everyone the visitor can call on, every tag, and the room's avoid boxes (the desk with its key board, the booth): lib/cast `seenAt`. Painting: hoarding lettered "BOARDING & LODGING / ROOMS FOR TRAVELLERS" [DRAFT]; a fix in the placeholder lettering (faceText took colour arrays as invalid fillStyle, so mixed colours fell back to the previous fill) also changes InferScale's EVENING EDITION and KavachPay's PAYMENTS sign colours to what the mockup meant. Still frames per outcome. Still budget: the new paintings and the cast's code took the Still tier to 2050/2071 KB (desktop/phone); the scene manifests are now written compact (scripts/export-placeholders.mjs, sign-anchors.mjs; same content), which saves 115 KB: 1941/1962 KB, no image encoded harder. JS first load 189.8 KB of 190. Copy [DRAFT] in COPY_REVIEW.md. tests/cast-fr.spec.ts, fleetright-sim.spec.ts
     - [x] Cue without words (Neel, 2026-12-12, all rooms now and to come): the "try him / try one" hints are gone. Mouse: the lamp over a clickable person (unchanged). Where nothing hovers (touch, or a visitor on the keyboard): a faint warm rim on each clickable person (sprites `Who.rim`, flat, no glow) and every 8-12 s one of them, never two at once nor the same twice running, glances round, nods or raises a hand (lib/cast `beckon`; no gestures under reduced motion). Screen readers keep each button's name. Kept by Neel: the dial rests until someone presses a person (the queue replaces the sim's stream). On a phone the queue stands closer, all three in the frame.
4. Site-wide eggs
5. Market-hours/night states
   - No real market data anywhere on the site. Public display of NSE prices (spot, options, even delayed index values) needs a paid NSE display licence, and broker APIs (Upstox, Kite) forbid showing their data to third parties. Phase 5 instead: market-hours states following the real IST clock and NSE holidays; the board's simulated prices made realistic (NIFTY range, call/put pricing that moves sensibly with strike, plausible IV); a brass plate linking to NSE's live option chain; and a line that the real BharatTerminal runs on live data on Neel's own machine. Prices stay labelled invented. (Neel, 2026-12-06; replaces the real-NIFTY note.)

- [x] GATE: Neel reviewed P0 + P1, checked on his phone (2026-12-06)
- [ ] Sound: out of scope (Neel, 2026-12-06). Not built yet: tags in reduced motion (hidden; text covers them)

### Swappable paintings
Each scene loads `public/scenes/<scene>/manifest.json` (desktop/phone variants: crop, surface layers with depth, reveal layers, per-object masks, anchors for tags/ticker/slips). Replacing the files changes the painting; no code change. Placeholders come from `DISPLAY=:1 node scripts/export-placeholders.mjs` (renders mockups/dalal.html?export=1).

### Recordings (`DISPLAY=:1 node scripts/record.mjs <label> [tier] [rm]` → review/phase2/, gitignored; video + report.json)
Review 4 (2026-11-06), Auto, 25 phases, 0 errors:

| run | width | tier | min fps | median fps | frames > 20 ms | images KB | LCP ms | JS gzip KB |
|---|---|---|---|---|---|---|---|---|
| p0 | 1440 | high | 223 | 238 | 3/22344 | 580 | 96 | 182.5 |
| p0 | 390 | mid | 238 | 240 | 1/22508 | 553 | 88 | 182.5 |
| p1 | 1440 | high | 212 | 230 | 5/21687 | 676 | 108 | 188.4 |
| p1 | 390 | mid | 239 | 240 | 0/22507 | 685 | 108 | 188.4 |

Still budget after P1: whole visit 1.44 MB at 1440 / 1.42 MB at 390; projected for eight scenes 1.94 MB / 1.91 MB (limit 2 MB). Tight for P2: the last two scenes must come in under ~100 KB each at 1440, or the placeholder paintings get lighter (KavachPay is 131 KB).

Headed Chrome, RTX 4060, 240 Hz panel, production build on localhost. 390 = Pixel 7 emulated on the desktop GPU, so phone fps is NOT a real-phone figure. Earlier runs (2026-11-04/05) were capped near 100 fps by a busy Brave tab; superseded by these.

Review 3 + KavachPay (2026-11-06; no other browser busy; a local Kubernetes and ClickHouse at ~15% CPU). 25 phases through four rooms. JS 182.2 KB gzip, fonts 128.3 KB, 0 errors in every run.

| run | width | tier | min fps | median fps | frames > 20 ms | images KB | LCP ms |
|---|---|---|---|---|---|---|---|
| auto | 1440 | high | 226 | 238 | 4/22292 | 580 | 120 |
| auto | 390 | mid | 236 | 240 | 1/22523 | 553 | 108 |
| still | 1440 | lite | 235 | 240 | 1/22640 | 653 | 116 |
| still | 390 | lite | 240 | 240 | 0/22517 | 579 | 184 |
| reduced motion | 1440 | mid | 239 | 240 | 0/22657 | 580 | 120 |
| reduced motion | 390 | mid | 237 | 240 | 1/22513 | 715 | 184 |

Still budget (tests/budget.spec.ts): whole visit 1.34 MB at 1440, 1.27 MB at 390; projected for eight scenes 1.80 MB / 1.66 MB (limit 2 MB). KavachPay's placeholder is the heaviest scene (116 KB at 1440): the terrazzo floor.

## Step 1 notes
- Frames: `DISPLAY=:1 node mockups/shoot.mjs [frame...]` → mockups/shots/<frame>-<width>.jpg; frames are gitignored (regenerate them). Every shot checks shown figures against evidence.json; none mismatched.
- The code fallback is a small 3D scene (camera, sun, fog) painted with form-following dabs; offscreen layers use CPU raster (`willReadFrequently`) because the GPU canvas stalled 30 s+ on this many dabs. ~1.6 s to paint a 1440 scene: the production build must cache or pre-render (Phase 2).
- Page params: `lamp=<objectId>&lx=&ly=` (point inside the object box), `t=` (reveal progress, for wipe frames), `reveal=all`.
- Frames are stills (`still=1`). The lamp also works live: open mockups/dalal.html?scene=artc and move the cursor. fps and bundle size are not measured yet (Phase 2).
- Not built yet: per-object WebGL masks, tiers, title-card transitions, reduced-motion side-by-side, the other six scenes.

### Windows recordings (C1, 2026-12-06; Windows 11, RTX 4060 Laptop GPU, headed Chrome, production build on :3100; not comparable with the Linux rows above)
30 phases through five rooms, Auto tier, 0 errors in every run. 390 = Pixel 7 emulated on the desktop GPU.

| run (Windows, RTX 4060 Laptop) | width | tier | min fps | median fps | frames > 20 ms | images KB | LCP ms | JS gzip KB |
|---|---|---|---|---|---|---|---|---|
| main before C1 | 1440 | high | 162 | 237.5 | 34/21334 | 686 | 356 | 189.4 |
| main before C1 | 390 | mid | 150 | 239 | 15/20885 | 692 | 476 | 189.4 |
| C1 | 1440 | high | 167 | 234.5 | 22/26982 | 824 | 380 | 197.7 |
| C1 | 390 | mid | 155 | 235 | 14/26317 | 839 | 484 | 197.7 |
| C2 step 1 | 1440 | high | 158 | 234 | 41/31994 | 932 | 400 | 208.2 |
| C2 step 1 | 390 | mid | 152 | 234 | 30/31098 | 931 | 484 | 208.2 |
| C3 | 1440 | high | 125 | 238 | 25/32765 | 938 | 464 | 216.5 |
| C3 | 390 | mid | 152 | 234 | 26/31712 | 956 | 580 | 216.5 |
| C3 fix | 1440 | high | 122 | 228 | 69/30377 | 938 | 504 | 218.8 |
| C3 fix | 390 | mid | 149 | 234 | 30/31604 | 956 | 672 | 218.8 |

Long tasks while scrolling (scripts/profile-scroll.mjs, cold / warm): main 1440 2 (116, 114 ms) / 1 (126 ms), 390 0 / 0; C1 1440 1 (59 ms, BharatTerminal's first painted frame: first upload of its painter canvas and first glyph rasterising) / 0, 390 0 / 0. Neel asked to leave it for C3; the C1 fix round removed it anyway (chalk sprites made at most 8 per frame): C1 fix 1440 0 / 0, 390 0 / 0 (two runs). If it returns, it belongs to C3.
Still budget (tests/budget.spec.ts): 1607 KB now, 1997 KB projected for eight scenes (limit 2048 KB); after the C1 fix round ~1611 KB now, 1935 KB projected (BharatTerminal 92 KiB at 1440 / 86 at 390). NeuroFin must stay at or under KavachPay's 127 KB, or the projection passes 2 MB. C2 step 1: 1741 KB now, 1984 KB projected; NeuroFin 91 KiB at 1440 / 84 at 390. Scroll profile C2 step 1: 1440 0 / 0, 390 0 / 0.

## Open inputs needed from Neel
- Résumé PDF without the phone number (the Download PDF button stays hidden until it exists: set `links.resumePdf` in content/site.ts)
- LinkedIn link in the PDF: it links /in/neel-kachhadia; the site uses /in/neelkachhadia
- The résumé lines without a source, left out of /resume until fixed in the résumé (content/resume.ts `flag`; four lines, two share a flag):
  - Equity Research Platform: "…and fine-tuned LLM behaviour to reduce hallucinations in stock analysis outputs" (fine-tuning: no README source)
  - NeuroFin: "…and fine-tuned chatbot behaviour to reduce hallucinations, enabling reliable conversational forecasting…" (fine-tuning: no README source)
  - NeuroFin: "Implemented an adaptive feedback loop … measurably reducing recommendation drift across sessions" ("measurably": no measurement in the README)
  - NeuroFin: "Containerised with Docker and deployed serverless backend on AWS Lambda … achieving sub-200ms latency under concurrent load" (sub-200ms: no measurement in the README)
- Later, not Part 1: the illustrator (budget and whether to commission)

## Notes
- Next action is always the first unchecked item.

C3 recordings: lowest phase at 1440 is the ARTC ride and iris (125 fps, p95 12.6 ms; the street canvas redrawn per scroll frame plus the iris mask); intro idle 11 frames over 20 ms while the title paints (per-letter clip-path). LCP 464 / 580 ms (was 400 / 484 in C2 step 1).

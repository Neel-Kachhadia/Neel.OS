# The opening film's workshop

Tools and sources for the opening film only. The website never uses this folder, and its own packages are untouched. In git: the sources, the scripts and this note. Not in git: pictures, work files, videos, the tools themselves and the borrowed skills (list at the end).

Look at the result: `film/out/` on this PC. The story and the shot list: `art/book-film/ANIME-PLAN.md`. Every idea, attack and score: `art/book-film/ANIME-DEBATE.md`. The hard shot's judges: `art/book-film/ANIME-JUDGES.md`.

## Tools (pinned in package.json)
HyperFrames 0.10.80 · Remotion 4.0.552 · Three.js 0.188.0 · GSAP 3.15.1 · React 19.3.1. Python 3.14 with OpenCV, NumPy and SciPy. The browser is the one the site's tests already use.

HyperFrames is always run with `HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1`; no sign-in, no cloud, no usage notes.

## The hard shot, step by step
1. **Paint.** `src/hardshot/PROMPTS.md` holds the words every picture starts from. Two poses per picture, on flat magenta.
2. **Cut.** `scripts/cut.py` takes each pose off the magenta. `desk.py` lifts the desk and the scales off the hall. `masks.py` finds the openings of the arches.
3. **Draw in between.** `scripts/drawings.py` runs `src/hardshot/redraw.py` and `last.py`: every pose is put on the same floor and the same two foot marks, then shifted by control points into numbered drawings.
4. **The shot.** `src/hardshot/shot.js`: which drawing shows for how many frames, and everything the story depends on as separate code layers: stamp, drop, ledger, page, shadow, rain, dust, scales, camera.
5. **Render.** `scripts/make-hardshot.sh`: HyperFrames writes PNG frames, Remotion joins them and exports. `src/remotion/timing.js` is the one timing file for the whole film.
6. **Look.** `draw-sheet.py` (all drawings), `shot-sheet.mjs` (chosen frames), `judge-sheet.py` (frames with times), `figure-only.mjs` (the character alone, for counting his drawings).

## The miniature (the newer style, see `art/book-film/STYLE.md`)
`blender/` builds the figure, the hall and the city in code and renders with Blender 5.2 (Cycles). `scripts/mini.sh <wide|tall> <folder> <samples> <scale %> <frames>` renders without a window; `mini-sheet.py` puts frames side by side. `make-miniature.sh wide` or `tall` makes the whole shot at full size. Three parts at a time fill almost all of the 8 GB graphics memory, so not more.

## The rough films
`src/rough/` draws both; `scripts/rough-video.mjs win|stamp out.mp4` renders one.

## Windows
`scripts/guard.ps1` keeps our browser window on Desktop 2. `take.sh` and `savewin.ps1` take a picture Chrome is holding and close its save window.

## Only on this PC, not in git (checked 29 Dec 2026)
"Again?" means: can it be made again exactly. **NO** = if this disk dies, it is gone.

| Path | Size | What it is | Again? |
| --- | --- | --- | --- |
| `film/pictures/` | 19 MB | the 10 pictures GPT painted: `01-sheet` (character), `02`, `04`, `06`, `08`, `09`, `10` (12 key poses), `03`, `05`, `07` (halls) | **NO.** The painter never makes the same picture twice |
| `film/out/round1/`, `film/out/round2/` | 12 MB | the painted shot as juries 1 and 2 saw it, wide and tall | **NO.** The code has moved on |
| `film/work/judges/` | 9 MB | the sheets the judges saw, their questions and answers as they came, the debate's originals | **NO.** The words are also in git (ANIME-JUDGES.md, ANIME-DEBATE.md) |
| `art/book-film/anime-look.jpg`, `gemini-test.mp4` | 0.7 + 8.2 MB | Neel's look reference and movement guide (the guide has a visible mark: never use its frames) | **NO**, unless Neel has them elsewhere |
| `film/out/hardshot-painted-wide.mp4`, `-tall.mp4` | 2.9 + 3.0 MB | the painted shot, last version, no judge saw it | Yes, only with `film/pictures/` |
| `film/out/hardshot-miniature-wide.mp4` | 1.8 MB | the miniature shot, wide. The phone version does not exist at full size | Yes, 10 minutes |
| `film/out/rough-*.mp4` | 2.3 + 3.3 MB | the two rough films, 25 s each | Yes, from `src/rough/` |
| `film/work/mini/` | 230 MB | miniature frames: `wide/` is the full-size shot, `t1` to `t6`, `t4p` and `pv` are tests | Yes |
| rest of `film/work/` | about 395 MB | cut-outs, numbered drawings, painted frames | Yes, only with `film/pictures/` |
| `film/node_modules/` | 644 MB | the tools | Yes, `npm ci` in `film/` |
| `.claude/skills/` (the 25 borrowed ones) | about 7 MB | skills listed in `.gitignore` | Yes, by hand from their repos |
| Video or 3D models downloaded | none | nothing was downloaded; Blender 5.2 was already here | |

The older films keep their own pictures and recordings outside git too: `art/book-film/raw/` (158 MB), `art/book-film/painted-test/` with its zip (24 MB), `art/film-second/raw/` (1.4 GB), `art/third-witness/raw/` (995 MB), `art/film-rupee/raw/` (26 MB). They were not checked one by one for this list; treat their painted pictures as **NO**.

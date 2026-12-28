# The anime film's workshop

Tools and sources for the opening film only. The website never uses this folder, and its own packages are untouched. In git: the sources, the scripts and this note. Not in git: pictures, work files, videos, the tools themselves and the borrowed skills.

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
`blender/` builds the figure, the hall and the city in code and renders with Blender 5.2 (Cycles). `scripts/mini.sh <wide|tall> <folder> <samples> <scale %> <frames>` renders without a window; `mini-sheet.py` puts frames side by side.

## The rough films
`src/rough/` draws both; `scripts/rough-video.mjs win|stamp out.mp4` renders one.

## Windows
`scripts/guard.ps1` keeps our browser window on Desktop 2. `take.sh` and `savewin.ps1` take a picture Chrome is holding and close its save window.

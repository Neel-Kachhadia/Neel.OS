# How the people are made

Real bodies, dressed, posed and lit in Blender; the site gets only their cut outlines (`public/people/<room>.json`, drawn by `lib/person.ts`).

1. `bvh.py` reads the walks and runs of the 100STYLE dataset into `walks.json` (eight steps per cycle, a few joint places each). The boy's `run` in `walks.json` was replaced by hand with one cycle of CMU clip 104_54 (from 1.325 s, stride 1.324 body heights, lean times 0.48), found with `findrun.py` and cut with `runcycle.py`; running `bvh.py` again would put the old one back.
2. `rooms.py` lists everybody: body, age, dress, colours, poses. `cast.py` holds the shared dress and stance.
3. `body.py` (Blender 5.2 with MPFB 2.0.18 and the MakeHuman system assets, all CC0) builds and poses one person and renders which piece is where and what is in the light.
4. `trace.py` turns the pictures into outlines, `draw.py` draws them to check, `pack.py` writes the room's file. `run.sh name...` runs 3 and 4, three people at a time.
5. `pack.py +room person...` adds new poses to the file that is there, `pack.py +room -person` replaces all of his. `ONLY='w[0-7]' python rooms.py room-person` makes a few poses only.
6. Walks have 24 drawings a stride: `gait24.py` fills in between the steps of `walks.json`. `pin.py` then measures the drawn shoe in every drawing and writes `g` (lib/person.ts, `Walk`): where it stands, how long, how far it must be moved so that it stays on its own mark. Run it again after every new drawing of a walk.
7. `node scripts/people/still.mjs`, last: writes `public/people/still/`, the people without their movement for the Still version, and orders the big files so that they pack small.
8. Check: `tests/feet.spec.ts` (two seconds, no browser), then look: `scripts/film-stop.mjs` and `scripts/film-room.mjs`, picture by picture.

Work folder: `C:/people-work` (change it at the top of each file). Nothing rendered is shipped. Licences: SOURCES.md.

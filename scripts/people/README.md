# How the people are made

Real bodies, dressed, posed and lit in Blender; the site gets only their cut outlines (`public/people/<room>.json`, drawn by `lib/person.ts`).

1. `bvh.py` reads the walks and runs of the 100STYLE dataset into `walks.json` (eight steps per cycle, a few joint places each).
2. `rooms.py` lists everybody: body, age, dress, colours, poses. `cast.py` holds the shared dress and stance.
3. `body.py` (Blender 5.2 with MPFB 2.0.18 and the MakeHuman system assets, all CC0) builds and poses one person and renders which piece is where and what is in the light.
4. `trace.py` turns the pictures into outlines, `draw.py` draws them to check, `pack.py` writes the room's file. `run.sh name...` runs 3 and 4, three people at a time.

Work folder: `C:/people-work` (change it at the top of each file). Nothing rendered is shipped. Licences: SOURCES.md.

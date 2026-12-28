# The style: a Bombay you could pick up

**Status, 29 Dec 2026: NOT approved by Neel.** Neel only opened the choice, in these words: "make a style which will give us a SOTY level intro film be it blender 3d 2d anime normal video etc". Claude picked this one alone and tested it on the hard shot. Neel has not seen it yet and no judge has. Everything below is Claude's proposal.

**In one line.** A handmade table-top Bombay, filmed like a feature: carved painted wood, real cotton, thread, brass and red cloth, moved by hand.

**The one rule.** Everything is made of what the story is made of. The clouds are cotton wool. The rain is cut thread. The city and its people are carved from wood. Only three things are what they are in life: water, brass and the red ledger. So a drop of water is an event before anyone knows why.

**Why this and not the painted anime.** The anime shot is 12 paintings bent into 31 drawings. Two juries gave that shot 3 or 4 out of 10 for weight, and Claude's reading is that bending a painting cannot give a body weight. Here the body has joints, the light is real light, and the camera can stand anywhere. Twelve poses a second is the honest speed of this craft, not a saving.

| | Do | Never |
| --- | --- | --- |
| People | Carved again for every pose, knife cuts that stay on the body, paint worn where hands touch | Smooth plastic, toy shine, rubber limbs |
| Faces | Brows, lids and mouth do the acting; pupils small when shocked | Talking, winking at the visitor |
| Movement | On every second frame; on every frame only in a fast action; stops dead, then the cloth and hair arrive | Ease in and out on everything, floating |
| Camera | One real camera, one move for each shot, smooth, with a lens a table-top set would need | Handheld wobble, flying through walls |
| Light | One warm lamp, one cold storm, deep dark between them | Even light, glow, haze |
| Colour | Storm teal, brass, bottle green; red only on the ledger and the stamp | Red anywhere it means nothing |
| World | Late 1950s Bombay, no brand, no figure, no letter that isn't the name | Mumbai today, tourist India |

**What it gives the website.** The same carved models can stand in the live page, so the moment the visitor touches is the same object as in the film. Not built or tested yet.

**How a frame is made.** `film/blender/`: `kit.py` (materials, shapes), `clerk.py` (the figure, from a pose), `hall.py` (hall, city, storm, light), `moves.py` (keys, camera, drop, pages), `shot.py` (Cycles). `sh film/scripts/mini.sh wide test 40 50 0,28`. No downloads, no AI pictures, no paid tool: Blender 5.2 on this PC.

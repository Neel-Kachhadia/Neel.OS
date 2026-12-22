// The people (lib/people), drawn once into images (lib/baked) that lib/figures puts on the canvas, registered with lib/sprites: from
// then on every figure (the street's walkers, the tram's passengers and conductor, the Investigator, each room's cast) comes from them.
// Its own chunk: imported by the engine as the first stop's street is prepared, and by each room's cast; never in the first load.
import { useDrawn } from './sprites';
import { drawPerson } from './people';
import { withImages } from './baked';

export { tune } from './people';

useDrawn(withImages(drawPerson));

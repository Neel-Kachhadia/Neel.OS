// The illustrated people (lib/people), with the idle-person cache in front, registered with lib/sprites: from then on every figure
// marked `drawn` (the street's walkers, the tram's passengers and conductor, the Investigator, each room's cast) is drawn by it. Its own
// chunk: imported by the engine as the first stop's street is prepared, and by each room's cast; never in the first load.
import { useDrawn } from './sprites';
import { drawPerson } from './people';
import { withCache } from './person-cache';

useDrawn(withCache(drawPerson));

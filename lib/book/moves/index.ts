// The three hard movements, in one place.
import { drop } from './drop';
import { jam } from './jam';
import { shot } from './shot';
import type { Moves } from './types';
export const moves: Moves = { jam, shot, drop };

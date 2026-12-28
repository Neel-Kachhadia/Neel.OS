// The camera: it leans in while the telegram strains, gives a little each time the wire wins, goes along with the copy once, and stands
// still for the fall. Two paths: the wide picture's and the phone's own.
import { F, MOVE, T } from '../timing';
import { out, ring, soft, track, type Key } from './keys';
import type { Shot } from './types';

const N = ['x', 'y', 'z', 'cx', 'cy', 'h', 'yaw', 'roll'] as const;
type Pose = [number, ...number[]];
/** poses in time: [time, x, y, z, cx, cy, h, yaw, roll], and how each is reached */
const path = (rows: Pose[], ease: Key[2][] = []) => N.map((_, i) => track(...rows.map((r, j): Key => [r[0], r[i + 1], ease[j]])));
const go = MOVE.from + F, there = MOVE.to;
const wide = path([
  [0, -1.7, 0.12, -0.1, 716, 372, 640, -0.012, 0.012],
  [T.jam, -1.05, 0.06, 0.1, 718, 372, 640, 0, 0.006],
  [T.back1, -0.5, 0, -0.8, 706, 356, 596, 0, -0.004], [T.back1 + 5 * F, -0.55, 0, -0.55, 710, 360, 608, 0, 0],
  [T.back2, -0.3, -0.02, -1.3, 704, 348, 572, 0, -0.006], [T.back2 + 6 * F, -0.4, 0, -0.95, 708, 354, 588, 0, 0],
  [go, -0.4, 0, -1.0, 714, 364, 596, 0, 0], [there, -0.55, 0.12, -0.35, 814, 386, 682, 0, -0.008],
  [T.tip, -0.6, 0.1, -0.5, 808, 382, 668, 0, -0.004], [T.poleDown, -0.6, 0.06, -0.5, 806, 386, 670, 0, 0.004], [T.thud, -0.55, 0.0, -0.6, 808, 398, 668, 0, 0], [T.end, -0.2, -0.1, -1.4, 828, 436, 640, 0, 0],
], [undefined, out, undefined, out, undefined, out, undefined, soft, undefined, undefined, undefined, out]);
const tall = path([
  [0, -0.85, 0.1, 0.2, 431, 905, 1800, 0, 0.01],
  [T.jam, -0.55, 0.05, 0.1, 431, 905, 1790, 0, 0.004],
  [T.back1, -0.25, 0, -0.6, 440, 850, 1670, 0, -0.004], [T.back1 + 5 * F, -0.28, 0, -0.4, 438, 862, 1710, 0, 0],
  [T.back2, -0.2, 0, -0.95, 444, 836, 1600, 0, -0.006], [T.back2 + 6 * F, -0.25, 0, -0.7, 440, 856, 1660, 0, 0],
  [go, -0.25, 0, -0.7, 440, 890, 1670, 0, 0], [4.5, -0.22, 0.06, -0.55, 500, 930, 1710, 0, -0.004], [there, -0.12, 0.12, -0.35, 528, 975, 1760, 0, -0.008],
  [T.tip, -0.12, 0.1, -0.4, 530, 970, 1740, 0, -0.004], [T.poleDown, -0.12, 0.06, -0.4, 530, 976, 1740, 0, 0.004], [T.thud, -0.12, 0, -0.45, 520, 1000, 1740, 0, 0], [T.end, -0.05, -0.05, -0.9, 490, 1036, 1550, 0, 0],
], [undefined, out, undefined, out, undefined, out, undefined, soft, soft, undefined, undefined, undefined, out]);

export const shot = (t: number, isTall: boolean): Shot => {
  const v = (isTall ? tall : wide).map((f) => f(t)), k = isTall ? 2.1 : 1, size = isTall ? 1.5 : 1;
  // a body breathes; a blow goes through it
  const hit = ring(t - T.counted, 7, 8, 9) + ring(t - T.poleDown, 9, 8, 7) + ring(t - T.thud, 17, 7, 6);
  v[0] += 0.035 * Math.sin(1.87 * t); v[1] += 0.014 * Math.sin(2.41 * t); v[4] += hit * k * 0.8;
  return { x: v[0], y: v[1], z: v[2], cx: v[3], cy: v[4], h: v[5], yaw: v[6], roll: v[7] + ring(t - T.thud, 0.004 * size, 6, 6) };
};

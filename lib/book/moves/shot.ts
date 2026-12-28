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
  [0, -1.2, 0.12, -0.1, 716, 372, 640, -0.008, 0.012],
  [T.jam, -0.7, 0.06, 0.1, 716, 368, 632, 0, 0.006],
  [T.back1, -0.45, 0, -0.8, 700, 340, 548, 0, -0.004], [T.back1 + 5 * F, -0.48, 0, -0.55, 704, 348, 568, 0, 0],
  [T.back2, -0.3, -0.02, -1.3, 694, 330, 508, 0, -0.006], [T.back2 + 6 * F, -0.4, 0, -0.95, 702, 346, 556, 0, 0],
  [T.lift, -0.42, 0, -0.95, 706, 356, 566, 0, 0], [T.caught, -0.3, -0.02, -1.35, 706, 368, 528, 0, 0.004], [go, -0.32, 0, -1.3, 708, 368, 534, 0, 0.004], [there, -0.55, 0.12, -0.5, 822, 398, 646, 0, -0.008],
  [T.counted + F, -0.55, 0.1, -0.6, 836, 408, 624, 0, -0.008], [T.wedgeDown, -0.55, 0.1, -0.6, 824, 408, 640, 0, -0.006],
  [T.tip, -0.55, 0.1, -0.5, 816, 398, 656, 0, -0.004], [T.poleDown, -0.55, 0.06, -0.5, 814, 386, 668, 0, 0.004], [T.thud, -0.55, 0.0, -0.6, 806, 398, 668, 0, 0], [T.peek, -0.5, 0, -0.7, 806, 440, 650, 0, 0], [T.peek + 1.1, -0.3, -0.1, -1.1, 838, 570, 520, 0, 0], [T.end, -0.3, -0.1, -1.25, 840, 574, 508, 0, 0],
], [undefined, out, undefined, out, undefined, out, undefined, soft, undefined, soft, out, soft, undefined, undefined, undefined, soft, soft]);
const tall = path([
  [0, -0.85, 0.1, 0.2, 431, 905, 1800, 0, 0.01],
  [T.jam, -0.55, 0.05, 0.1, 431, 905, 1790, 0, 0.004],
  [T.back1, -0.25, 0, -0.6, 462, 850, 1670, 0, -0.004], [T.back1 + 5 * F, -0.28, 0, -0.4, 438, 862, 1710, 0, 0],
  [T.back2, -0.2, 0, -0.95, 476, 836, 1600, 0, -0.006], [T.back2 + 6 * F, -0.25, 0, -0.7, 440, 856, 1660, 0, 0],
  [T.lift, -0.25, 0, -0.7, 448, 870, 1650, 0, 0], [T.caught, -0.2, 0, -0.95, 462, 900, 1540, 0, 0.004], [go, -0.2, 0, -0.95, 462, 900, 1550, 0, 0.004], [4.5, -0.2, 0.06, -0.6, 512, 940, 1680, 0, -0.004], [there, -0.12, 0.12, -0.35, 576, 985, 1740, 0, -0.008],
  [T.counted + F, -0.12, 0.1, -0.45, 600, 1010, 1640, 0, -0.008], [T.wedgeDown, -0.12, 0.1, -0.4, 598, 996, 1690, 0, -0.006],
  [T.tip, -0.12, 0.1, -0.4, 592, 980, 1740, 0, -0.004], [T.poleDown, -0.12, 0.06, -0.4, 584, 980, 1740, 0, 0.004], [T.thud, -0.12, 0, -0.45, 540, 1000, 1700, 0, 0], [T.peek, -0.1, 0, -0.5, 510, 1080, 1500, 0, 0], [T.peek + 1.1, -0.05, -0.05, -0.7, 456, 1292, 1045, 0, 0], [T.end, -0.05, -0.05, -0.8, 456, 1300, 1020, 0, 0],
], [undefined, out, undefined, out, undefined, out, undefined, soft, undefined, soft, soft, out, soft, undefined, undefined, undefined, soft, soft]);

export const shot = (t: number, isTall: boolean): Shot => {
  const v = (isTall ? tall : wide).map((f) => f(t)), k = isTall ? 2.1 : 1, size = isTall ? 1.5 : 1;
  // a body breathes; a blow goes through it
  const hit = ring(t - T.counted, 12, 8, 8) + ring(t - T.poleDown, 19, 8, 7) + ring(t - T.thud, 24, 7, 6);
  v[0] += 0.035 * Math.sin(1.87 * t); v[1] += 0.014 * Math.sin(2.41 * t); v[4] += hit * k * 0.8;
  return { x: v[0], y: v[1], z: v[2], cx: v[3], cy: v[4], h: v[5], yaw: v[6], roll: v[7] + ring(t - T.thud, 0.004 * size, 6, 6) };
};

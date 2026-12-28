// The eight key poses of the hard shot, in body units (a grown man is 100 high, feet on y = 0, he faces right).
// desk: its top is 43 high, its near edge 32 in front of his standing point. c = where both fists hold the stamp.
export const DESK = { x: 34, y: -43 }, PAGE = { x: 54, y: -44 };
export const POSES = {
  A: { hip: [-3, -49], chest: [-4, -76], fn: [-15, 0], ff: [9, 0], c: [15, -64], st: 0, head: { turn: 0.55, g: [0.5, 0.8], tilt: 0.12, brow: 0.3 } },
  B: { hip: [-5, -50], chest: [-15, -74], fn: [-21, 0], ff: [13, -5], c: [-17, -108], st: -0.75, head: { turn: 0.6, g: [0.6, 0.6], tilt: 0.02, brow: 0.9, open: 0.4 } },
  C: { hip: [6, -47], chest: [11, -73], fn: [-23, -3], ff: [22, 0], c: [36, -92], st: 0.55, head: { turn: 0.6, g: [0.6, 0.8], tilt: 0.2, brow: 1, open: 0.5 } },
  D: { hip: [9, -42], chest: [27, -64], fn: [-24, -7], ff: [23, 0], c: [51, -63], st: 0.12, head: { turn: 0.6, g: [0.5, 1], tilt: 0.42, brow: 1, open: 0.5 } },
  E: { hip: [6, -41], chest: [26, -63], fn: [-24, -9], ff: [23, 0], c: [53, -58], st: 0, head: { turn: 0.55, g: [0.7, 0.8], tilt: 0.55, eye: 1.4, brow: -0.6, open: 0.7 } },
  F: { hip: [0, -42], chest: [21, -65], fn: [-22, 0], ff: [22, 0], c: [53, -59], st: 0, head: { turn: 0.55, g: [0.7, 0.8], tilt: 0.3, eye: 1.35, brow: -0.8, open: 0.4 } },
  G: { hip: [-3, -45], chest: [13, -69], fn: [-20, 0], ff: [18, 0], c: [51, -60], st: 0, head: { turn: 0.5, g: [0.7, 0.9], tilt: 0.2, eye: 1.1, brow: -0.5 } },
  H: { hip: [-4, -46], chest: [10, -72], fn: [-20, 0], ff: [17, 0], c: [50, -60], st: 0, head: { turn: 0.5, g: [0.8, -1], tilt: -0.22, eye: 1.15, brow: -0.3 } },
};

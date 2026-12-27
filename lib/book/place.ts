// Where things stand inside the book, for the wide picture and for the phone's upright one. Units: the page is 14 long, the pole 4 tall.
// x right, y up, z towards us; the floor is y 0. The page (the paper sky) is hinged behind the camera at y 2, z 8 and rests on the pole.
export type Vec = [number, number, number];
export type Place = typeof WIDE;
export const POLE = { h: 4.02, z: -1.2 };
export const WIDE = {
  /** telegram: its width; height is 0.7 of it. It hangs from the wire by a clip, `hang` below it */ tw: 1.32, hang: 0.17,
  /** the snagged wire: from the left edge, over the pole, off to the right. The knot is at x `knot` */ up: [[-8.5, 2.5, 3.6], [0.65, 3.2, -0.98], [9, 3.35, -1.6]] as Vec[], knot: -1.55, start: -7.4,
  /** the free wire, straight under the knot; its last point is the brass stop behind the desk */ lo: [[-8.5, 1.3, 3.6], [0.65, 1.74, -0.98], [3.05, 1.64, -0.1]] as Vec[],
  /** the page's one pole */ pole: 0.65,
  /** the sloping desk: the middle of the paper on it, its turn towards us, and its slope */ desk: { at: [3.3, 0.38, 0.86] as Vec, yaw: 0.22, slope: 24 },
  /** the stamp's arm, from the middle of the stamp to the hinge's pin, in telegram widths */ arm: 0.6,
  /** the slot for the token */ slot: [-3, 1.5], token: 0.6, ruler: 3.2,
  /** the clerk's eye: x, y, width; how far he leans over (x) to follow the copy; and his iris */ eye: [0.6, 2.95, 12.2], lean: -2.4, iris: 2.85, /** where he bends down to look through the gap at the end (x) */ peek: 0.2,
};
export const TALL: Place = {
  tw: 1.08, hang: 0.14, up: [[-5, 2.75, 1.6], [-0.05, 3.2, -0.98], [5, 3.3, -1.6]], knot: -1.15, start: -4.4, lo: [[-5, 3.1, -2.3], [-1.15, 2.06, 0.22], [0.6, 1.3, 1.25]],
  pole: -0.05, desk: { at: [0.68, 0.27, 2.15], yaw: 0.24, slope: 16 }, arm: 0.5, slot: [-1.95, 1.2], token: 0.38, ruler: 1.9, eye: [1.7, 3.55, 8.6], lean: -5, iris: 2.05, peek: -0.4,
};
/** On the paper, in telegram widths from its middle: the seal, where the stamp must land */
export const SEAL = [0.292, -0.158];
/** how far the hinge is open when the stamp waits, in degrees */
export const RAISED = 62;
/** a point of a wire at x */
export function wireAt(w: Vec[], x: number): Vec {
  const [a, b, c] = w, [p, q] = x <= b[0] ? [a, b] : [b, c], k = Math.min(1, Math.max(0, (x - p[0]) / (q[0] - p[0]))); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
}

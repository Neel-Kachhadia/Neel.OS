// What the three hard movements must say at any moment t (seconds of film time, lib/book/timing.ts). Pure functions of t: any t, in any
// order, the same answer. The picture (stage.ts) does the rest.

/** a) The first telegram, from the moment its clip meets the knot (T.jam). Everything is at rest and zero before that. */
export type Jam = {
  /** how far the knot is dragged from its rest: right +, up +, in units (the wire makes a V down to it) */ x: number; y: number;
  /** the telegram's turn about its clip, radians: + its foot swings out to the right */ swing: number;
  /** the paper bows like a sail: + its foot is blown on ahead to the right, about -1..1 */ sail: number;
  /** the knot: 0 one loose loop, 1 a fist round the clip */ tight: number;
  /** the knot's own turn, radians */ turn: number;
};
/** b) The camera. */
export type Shot = { at: [number, number, number]; to: [number, number, number]; /** radians, + tips the picture's right side up */ roll: number; /** vertical, degrees */ fov: number };
/** c) The stamp, the wedge, the pole. */
export type Drop = {
  /** how far the hinge is open, degrees: 0 = flat on the seal, RAISED (place.ts) = waiting */ stamp: number;
  /** how far the desk gives under the blow, units, + down */ give: number;
  /** the wedge: units pulled out along the rod (its thin end is under the pole's foot at 0, clear of it at 0.45, 0.8 at most); its small jump off the floor, units; its rattle, degrees */ out: number; jump: number; rattle: number;
  /** the pole: lean in degrees (+ to the left, 90 = lying down) and how far its foot has dropped, units (0.06 at most) */ lean: number; sink: number;
};
export type Moves = { jam: (t: number) => Jam; shot: (t: number, tall: boolean) => Shot; drop: (t: number) => Drop };

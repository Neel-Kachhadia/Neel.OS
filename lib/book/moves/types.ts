// What the three hard movements must say at any moment t (seconds of film time, lib/book/timing.ts). Pure functions of t: any t, in any
// order, the same answer. The picture (inside.ts) does the rest.

/** a) The first telegram, from the moment it meets the knot (T.jam). Everything is at rest and zero before that. */
export type Jam = {
  /** how far the knot is dragged from its rest: right +, up +, for a telegram 1.32 wide (the wire makes a V down to it) */ x: number; y: number;
  /** the telegram's turn about the knot, radians: + its foot swings out to the right */ swing: number;
  /** the paper bows like a sail: + its foot is blown on ahead to the right, about -1..1 */ sail: number;
  /** the knot: 0 one loose loop, 1 a fist */ tight: number;
  /** the knot's own turn, radians */ turn: number;
};
/** b) The camera: where it stands (units, from the painter's own eye) and the window it looks through (pixels of the painted picture, so the
 *  verticals stay vertical): its middle and its height; turn and roll in radians. */
export type Shot = { x: number; y: number; z: number; cx: number; cy: number; h: number; yaw: number; roll: number };
/** c) The stamp, the wedge, the pole. */
export type Drop = {
  /** 0 = waiting high, 1 = flat on the paper */ stamp: number; /** the shudder that runs through everything after the blow, -1..1 */ give: number;
  /** the wedge: along its way, its hop, its turn, each 0..1 */ out: number; jump: number; spin: number;
  /** the pole: degrees (+ to the right, 90 = lying down); how far its foot has dropped onto the street, 0..1 */ lean: number; sink: number;
};
export type Moves = { jam: (t: number) => Jam; shot: (t: number, tall: boolean) => Shot; drop: (t: number) => Drop };

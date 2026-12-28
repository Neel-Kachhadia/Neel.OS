// "The Book That Wouldn't Shut": every time in the film, in seconds of film time. Zero is the first moment inside the book; the shut
// cover plays before it. Nothing else in this folder holds a time. (Frames are at 24 a second.)
export const F = 1 / 24;
/** the cover lies still for 1.4 s, then jolts */
export const COVER = { start: -2.2, jolt: -0.8, joltFrames: { wait: 3, snap: 2, settle: 3 }, push: -0.46 };
/** the page fall in film frames, and in the frames of the clip Blender baked (same shape, played at another speed) */
export const FALL_FRAMES = { tip: 10, fall: 12, thud: 3 }, CLIP_FRAMES = { tip: 6, fall: 8, thud: 4 };
const HIT = 5.3, TIP = 6.12;
export const T = {
  /** the page lifts */ open: 0.42, run: 0.24, jam: 1.02,
  /** two hard pulls, each springing back; the knot is tighter after each */ pull1: 1.36, back1: 1.66, pull2: 2.08, back2: 2.5, still: 2.82,
  /** a blue copy lies on the first one, line for line */ peel: 2.98, /** and comes away */ lift: 3.1, peeled: 3.6, /** it drops and catches the free wire */ caught: 3.86,
  /** its trip */ flick: 4.06, land: 5.02, stampDown: HIT - 4 * F, /** the hit: the postmark, and the wedge jumps */ counted: HIT, stampUp: HIT + 6 * F, stampedUp: HIT + 17 * F,
  /** the wedge is clear of the pole */ wedgeOut: HIT + 3 * F, wedgeDown: HIT + 11 * F,
  fold: 5.58, folded: 5.88, wad: 6.1,
  tip: TIP, poleDown: TIP + 10 * F, thud: TIP + 22 * F, shut: TIP + 25 * F, /** his eyes come to the gap under the page */ peek: TIP + 36 * F, end: 9.6,
};
/** the camera's one move, with the copy */
export const MOVE = { from: 3.9, to: 5.16 };

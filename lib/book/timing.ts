// "The Book That Wouldn't Shut": every time in the film, in seconds of film time. Zero is the first moment inside the book; the shut
// cover plays before it. Nothing else in this folder holds a time. (Frames are at 24 a second.)
export const F = 1 / 24;
/** the cover lies still for 1.4 s, then jolts */
export const COVER = { start: -2.2, jolt: -0.8, joltFrames: { wait: 3, snap: 2, settle: 3 }, push: -0.46 };
/** the page fall in film frames, and in the frames of the clip Blender baked (same shape, played at another speed) */
export const FALL_FRAMES = { tip: 10, fall: 12, thud: 3 }, CLIP_FRAMES = { tip: 6, fall: 8, thud: 4 };
const TIP = 6.67;
export const T = {
  /** the page lifts and the city pops up */ open: 0.42, run: 0.3, jam: 1,
  /** two hard pulls, each springing back; the knot is tighter after each */ pull1: 1.3, back1: 1.58, pull2: 2.02, back2: 2.42, still: 2.72,
  token: 3.02, paid: 3.26, /** the copy lies on the first one, line for line */ peel: 3.32, /** and comes away */ lift: 3.46, peeled: 3.82,
  /** its trip: 0.95 s */ flick: 3.98, land: 4.93, stampDown: 5.03, counted: 5.17, stampUp: 5.34, stampedUp: 5.8,
  twitch: 5.3, fold: 5.62, folded: 5.94, wad: 6.2,
  /** the wedge starts at the stamp's hit and is clear of the pole here */ wedgeOut: 6.58,
  tip: TIP, poleDown: TIP + 10 * F, thud: TIP + 22 * F, shut: TIP + 25 * F, end: 9.4,
};
/** the camera's one move, with the copy */
export const MOVE = { from: 3.9, to: 5.2 };

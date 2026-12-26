// "The Book That Wouldn't Shut": every time in the film, in seconds of film time. Zero is the first moment inside the book; the shut
// cover plays before it. Nothing else in this folder holds a time. (Frames are at 24 a second.)
export const F = 1 / 24;
export const COVER = { start: -1.5, jolt: -0.8, joltFrames: { wait: 3, snap: 2, settle: 3 }, push: -0.46 };
const FALL = 5.13;
export const T = {
  /** the page lifts and the city pops up */ open: 0.42, run: 0.3, jam: 1, strain1: 1.25, strain2: 1.85, still: 2.5,
  token: 2.86, paid: 3.1, peel: 3.14, peeled: 3.36, flick: 3.62, land: 4.08, stampDown: 4.16, counted: 4.29,
  twitch: 4.36, fold: 4.5, folded: 4.8,
  /** the page fall: 18 frames, 6 tip, 8 fall, 4 thud */ tip: FALL, poleDown: FALL + 6 * F, thud: FALL + 14 * F, shut: FALL + 18 * F, end: 7,
};
export const FALL_FRAMES = { tip: 6, fall: 8, thud: 4 };

// The camera: a body at the edge of the desk. It leans in beside the stuck telegram, then goes round with the copy, once, and stays.
import { F, MOVE, T } from '../timing';
import { out, soft, track } from './keys';
import type { Shot } from './types';

// Skew time before easing so the weight can arrive early without a hard stop.
function ease(t: number, from: number, to: number, bias = 0) {
  const u = Math.max(0, Math.min(1, (t - from) / (to - from)));
  const x = u + bias * u * (1 - u);
  return x * x * x * (10 + x * (6 * x - 15));
}

const recoil = (dt: number) => dt <= 0 ? 0 : Math.sin(32 * dt) * Math.exp(-7 * dt);

// It comes close while the telegram strains, gives a little each time the wire wins, and steps back when he pays.
const near = track([T.jam - 0.3, 0], [T.jam + 0.1, 0.3], [T.back1, 0.62], [T.back1 + 0.12, 0.42, out], [T.pull2, 0.5], [T.back2, 1.08], [T.back2 + 0.12, 0.84, out], [T.back2 + 0.2, 0.86], [T.token - 0.06, 0]);
// Then down to the foot of the pole, to see the wedge go; and back for the fall. At the end, in towards the gap and the eye in it.
const foot = track([T.folded, 0], [T.wedgeOut - 6 * F, 1], [T.tip + F, 1], [T.poleDown - 2 * F, 0]), dive = track([T.shut + 0.2, 0], [T.end - 0.35, 1]);

// The phone's own way: nearer the stuck telegram, then lower and further round, so that the free wire runs from upper left to lower right.
type S = { at: number[]; to: number[]; roll: number; fov: number };
const TALL: S[] = [{ at: [-3.2, 1.4, 6.6], to: [-0.4, 2, -1.4], roll: 0.035, fov: 60 }, { at: [-2.7, 1.5, 5.6], to: [-0.35, 2.05, -1.4], roll: 0.03, fov: 60 }, { at: [2.1, 2.3, 6.25], to: [-0.35, 1.6, -0.4], roll: -0.045, fov: 60 }, { at: [2.0, 2.25, 6], to: [-0.35, 1.6, -0.4], roll: -0.04, fov: 60 }];
const mix = (a: number, b: number, k: number) => a + (b - a) * k, lean = track([0, 0], [2.6, 1], [MOVE.from, 1.08]), go = track([MOVE.from - 0.02, 0], [MOVE.to - 0.14, 1.025, soft], [MOVE.to + 0.18, 1]), aim = track([MOVE.from - 0.06, 0], [MOVE.to - 0.2, 1.015, soft], [MOVE.to + 0.12, 1]), creep = track([MOVE.to, 0], [T.end, 1]);
function phone(t: number, down: number): Shot {
  const [a, b, c, d] = TALL, l = lean(t), g = go(t), m = aim(t), p = creep(t), v = (n: 'at' | 'to', i: number, k: number) => mix(mix(a[n][i], b[n][i], l), mix(c[n][i], d[n][i], p), k), arc = Math.sin(Math.PI * Math.min(Math.max(g, 0), 1)), n = near(t), w = foot(t), /* looks ahead of the copy, so that the desk is in the picture before it lands */ ahead = Math.sin(Math.PI * Math.min(Math.max(m, 0), 1)), e = ease(t, T.shut, T.end - 0.35, 0.55);
  return { at: [v('at', 0, g) + n * 0.55 - w * 0.3 - e * 0.1, v('at', 1, g) - down + n * 0.1 - w * 0.1 - e * 0.83, v('at', 2, g) + arc * 0.5 - n * 1.25 - w * 0.7 - e * 0.35], to: [v('to', 0, m) + ahead * 0.55 - n * 0.3 + w * 0.12 + e * 0.21, v('to', 1, m) - down + n * 0.22 - w * 0.4 - e * 0.46, v('to', 2, m)], roll: mix(mix(a.roll, b.roll, l), mix(c.roll, d.roll, p), g), fov: mix(b.fov, c.fov, g) - w * 3 - e * 10 };
}

export const shot = (t: number, tall: boolean): Shot => {
  const push = ease(t, 0, T.still - 3 * F, 0.17);
  const lift = 4 * push * (1 - push);
  const creep = ease(t, MOVE.to, T.end);

  // Load the other foot. Give the copy a frame before following it.
  const start = T.flick + F;
  const travel = ease(t, start, MOVE.to, 0.6);
  const brace = ease(t, MOVE.from, start) * (1 - travel);
  const reach = ease(t, start, T.land);
  const swing = travel - 0.003 * brace + 0.016 * reach * (1 - ease(t, T.land, MOVE.to + 4 * F));
  const arc = 4 * swing * (1 - swing);

  // Let the gaze lead into the bend, then catch the paper as it leaves the wire.
  const bend = T.land - 8 * F;
  const lead = ease(t, start, bend) * (1 - ease(t, bend, T.land + F));
  const dip = reach * (1 - ease(t, T.land, T.counted));
  const sway = Math.sin(1.87 * t), breath = Math.sin(2.41 * t);
  const bank = 0.0012 * sway + 0.005 * lift + 0.003 * brace - 0.007 * dip;

  // Move eye and aim together so a blow has weight without pitching the horizon.
  const down = (0.014 * recoil(t - T.counted) + 0.055 * recoil(t - T.poleDown) + 0.1 * recoil(t - T.thud));
  if (tall) return phone(t, down);
  const dx = 0.014 * sway, dy = 0.009 * breath - down, aim = 0.004 * breath - down;

  const close = near(t), low = foot(t), end = dive(t);
  // Duck under the page at the widest part of the arc.
  return {
    at: [
      -4.6 + 1.1 * push + 0.95 * close + 6.65 * swing - 0.1 * creep - 0.8 * low - 0.9 * end + dx,
      1.35 + 0.15 * push + 0.12 * close + 0.46 * swing + 0.08 * (lift - arc) - 0.35 * low - 0.6 * end + dy,
      7.4 - 1.7 * push - 1.6 * close + 1.15 * swing + arc - 0.27 * creep - 1.5 * low - 0.7 * end,
    ],
    to: [0.2 - 0.1 * push - 0.75 * close + 0.35 * low + 1.15 * end + 0.6 * swing + 0.18 * arc + 0.25 * lead, 1.7 + 0.15 * push + 0.4 * close - 0.45 * low - 0.5 * end - 0.67 * swing - 0.18 * dip + 0.03 * creep + aim, -2],
    roll: 0.035 - 0.005 * push - 0.078 * swing + bank,
    fov: 44 + 1.5 * swing - 6.5 * end,
  };
};

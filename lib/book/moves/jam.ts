// The jam. The clip runs into the knot with all its speed, then it pulls with all it has, twice, and the wire wins both times.
// The wire answers first and the sheet follows late: that is the weight.
import { F, T } from '../timing';
import { out, track } from './keys';
import type { Jam } from './types';

const caught = { x: 0, y: -0.06, swing: 0, sail: 0, tight: 0.15, turn: 0.08 };
const checked = { x: 0, y: -0.09, swing: 0.02, sail: 0, tight: 0.55, turn: 0.32 };
const spent = { x: 0, y: -0.14, swing: 0.07, sail: 0, tight: 1, turn: 0.61 };

const mix = (a: number, b: number, u: number) => a * (1 - u) + b * u;
function ease(f: number, a: number, b: number) {
  const u = Math.max(0, Math.min(1, (f - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const pulse = (f: number, a: number, b: number, c: number) => ease(f, a, b) - ease(f, b, c);

const HIT = T.jam;
const hitX = track([HIT, 0], [HIT + 0.06, 0.13, out], [HIT + 0.24, 0]), hitY = track([HIT, 0], [HIT + 0.07, -0.2, out], [HIT + 0.2, -0.03], [T.pull1, caught.y]);
const hitSwing = track([HIT, 0], [HIT + 0.09, 0.5, out], [HIT + 0.21, -0.14], [T.pull1, 0]), hitSail = track([HIT, 0], [HIT + 0.08, 0.5, out], [HIT + 0.2, -0.16], [T.pull1, 0]);
const hitTight = track([HIT, 0], [HIT + 0.08, caught.tight]), hitTurn = track([HIT, 0], [HIT + 0.07, 0.3, out], [T.pull1, caught.turn]);
const impact = (t: number): Jam => ({ x: hitX(t), y: hitY(t), swing: hitSwing(t), sail: hitSail(t), tight: hitTight(t), turn: hitTurn(t) });

// The wire reverses first. Give the sheet one trip back from the left, no second bounce.
function recoil(f: number, peak: number, left: number, rest: number, start: number, hit: number, end: number) {
  return f < hit ? mix(peak, left, ease(f, start, hit)) : mix(left, rest, ease(f, hit, end));
}

function pull(t: number, hard: boolean): Jam {
  const start = hard ? T.pull2 : T.pull1, back = hard ? T.back2 : T.back1;
  const from = hard ? checked : caught, to = hard ? spent : checked;
  const x = hard ? 0.42 : 0.3, y = hard ? -0.58 : -0.42;
  const swing = hard ? 0.65 : 0.48, sail = hard ? 0.93 : 0.69, turn = from.turn - 0.22;
  const r = (t - back) / F;
  if (r < 0) {
    const f = (t - start) / F, hold = hard ? 4.8 : 4.3, reach = (back - start) / F - hold;
    // Rock back under the clip before hauling. Only tremble at full stretch.
    const brace = pulse(f, 0, hard ? 1.15 : 0.85, 2.25);
    const drag = ease(f, 1, reach);
    const u = Math.PI * Math.max(0, 1 + r / hold);
    const shake = Math.sin(u) * Math.sin(4 * u);
    return {
      x: x * drag - 0.028 * brace + 0.009 * shake,
      y: mix(from.y, y, drag) + 0.018 * brace - 0.012 * shake,
      swing: mix(from.swing, swing, ease(f, 0.65, reach - 0.45)) - 0.085 * brace + 0.021 * shake,
      sail: sail * ease(f, 1.25, reach) - 0.13 * brace + 0.045 * shake,
      tight: from.tight,
      turn: mix(from.turn, turn, drag) - 0.026 * shake,
    };
  }

  const snap = hard ? 2.25 : 2.45;
  return {
    x: recoil(r, x, hard ? -0.165 : -0.115, 0, 0, snap, 5.6),
    y: recoil(r, y, hard ? 0.065 : 0.04, to.y, 0, snap, 6.1),
    swing: recoil(r, swing, hard ? -0.47 : -0.34, to.swing, 0.3, snap + 0.5, 6.65),
    sail: recoil(r, sail, hard ? -0.68 : -0.49, 0, 0.45, 3, 7),
    tight: mix(from.tight, to.tight, ease(r, 0.45, snap)),
    turn: recoil(r, turn, to.turn + 0.1, to.turn, 0.25, snap, 5),
  };
}

export const jam: (t: number) => Jam = (t) => {
  if (!(t >= T.jam)) return { x: 0, y: 0, swing: 0, sail: 0, tight: 0, turn: 0 };
  if (t < T.pull1) return impact(t);
  if (t < T.still) return pull(t, t >= T.pull2);
  if (t >= T.fold) return { ...spent };

  const breath = Math.sin(Math.PI * (t - T.still) / (T.fold - T.still)) ** 2;
  const f = (t - T.twitch) / F;
  const shock = 0.45 * pulse(f, 0.85, 2.2, 4) - pulse(f, 0, 0.85, 2.2);
  return {
    x: 0.022 * shock, y: spent.y + 0.005 * breath - 0.044 * shock,
    swing: spent.swing - 0.006 * breath + 0.095 * shock, sail: 0.15 * shock,
    tight: spent.tight, turn: spent.turn - 0.055 * shock,
  };
};

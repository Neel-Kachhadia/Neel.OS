// The stamp, the wedge, the pole: one blow and what comes of it. The rod drags the wedge out in slips; the pole rocks back once, then goes.
import { F, T } from '../timing';
import { RAISED } from '../place';
import type { Drop } from './types';

const phase = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const smooth = (u: number) => u * u * (3 - 2 * u);
const coast = (u: number) => u * (2 - u);
const arc = (u: number) => 4 * u * (1 - u);

function hinge(t: number) {
  const load = 4;
  if (t < T.stampDown) return RAISED + load * smooth(phase(t, T.stampDown - 0.1, T.stampDown));
  if (t < T.counted) {
    const u = phase(t, T.stampDown, T.counted);
    return (RAISED + load) * (1 - u * u);
  }
  if (t <= T.stampUp) return 0;
  if (t < T.stampedUp) {
    // The wax holds for the first part of the lift.
    const peak = T.stampUp + 5 * F, u = phase(t, T.stampUp, peak);
    return (RAISED + 2) * u * u * u * (4 - 3 * u) - 2 * smooth(phase(t, peak, T.stampedUp));
  }
  return RAISED + (168 - RAISED) * coast(phase(t, T.poleDown, T.thud - 0.1));
}

const clear = T.wedgeOut - 7 * F, knock = clear + F, land = clear + 4 * F;
const clink = land + 1.75 * F;

function draw(t: number) {
  if (t < clear - F) {
    // The rod takes up strain between slips.
    const f = (t - T.counted) / F;
    return 0.24 * coast(phase(f, 0, 2)) + 0.07 * coast(phase(f, 4, 6.75))
      + 0.042 * coast(phase(f, 9.5, 11)) + 0.064 * coast(phase(f, 14, 17.5));
  }
  // Keep the release speed through the flight. Floor friction takes over on landing.
  if (t < clear) {
    const u = phase(t, clear - F, clear);
    return 0.416 + 0.034 * u * u;
  }
  if (t < land) return 0.45 + 0.272 * phase(t, clear, land);
  return 0.722 + 0.058 * coast(phase(t, land, T.wedgeOut));
}

function tilt(t: number) {
  if (t < knock) {
    const u = phase(t, T.counted, T.counted + 5 * F);
    if (u === 0 || u === 1) return 0;
    return -0.56 * (1 - u) ** 2 * Math.sin(3 * Math.PI * u);
  }
  if (t < T.tip) {
    // It rocks the wrong way first, as if it might stand.
    return -0.32 * smooth(phase(t, knock, T.wedgeOut)) + 0.82 * smooth(phase(t, T.wedgeOut, T.tip));
  }
  if (t < T.poleDown) {
    const u = phase(t, T.tip, T.poleDown);
    return 0.5 + 89.5 * u * u * (0.25 + 0.75 * u);
  }
  return 90 - 1.05 * arc(phase(t, T.poleDown, T.poleDown + 2.5 * F));
}

export const drop = (t: number): Drop => {
  if (Number.isNaN(t)) t = 0;
  const give = 0.05 * (coast(phase(t, T.counted, T.counted + F)) - smooth(phase(t, T.counted + F, T.counted + 0.25)));
  const flight = arc(phase(t, clear, land)), skip = arc(phase(t, land, clink));
  const jump = 0.065 * flight + 0.007 * skip;
  const rattle = 0.55 * arc(phase(t, T.counted, T.counted + 2 * F))
    + 3.2 * flight - 1.35 * skip + 0.44 * arc(phase(t, clink, T.wedgeOut));
  const sink = 0.05 * phase(t, clear, knock) ** 2 - 0.004 * arc(phase(t, knock, knock + 1.5 * F));
  return { stamp: hinge(t), give, out: draw(t), jump, rattle, lean: tilt(t), sink };
};

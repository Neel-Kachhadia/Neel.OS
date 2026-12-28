// The hit and what comes of it: the stamp, the wedge that jumps out in the same blow, the pole that wobbles and goes. Pure functions of t.
import { F, T } from '../timing';
import type { Drop } from './types';

const phase = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const smooth = (u: number) => u * u * (3 - 2 * u);
const arc = (u: number) => 4 * u * (1 - u);

/** 0 = waiting high, 1 = flat on the paper; a little above 0 it gathers itself before the blow */
function stamp(t: number) {
  if (t < T.stampDown) return -0.09 * smooth(phase(t, T.stampDown - 7 * F, T.stampDown - F));
  if (t < T.counted) { const u = phase(t, T.stampDown, T.counted); return -0.09 + 1.09 * u * u * u; }
  if (t <= T.stampUp) return 1;
  // the ink holds for a frame, then it lets go
  const u = phase(t, T.stampUp, T.stampedUp), k = 1 - Math.pow(1 - u, 2.4); return 1 - k * (1 + 0.07 * Math.sin(Math.PI * u));
}
/** the wedge: 0 under the pole's foot, 1 where it comes to rest; out fast, then the floor takes it */
const out = (t: number) => { const u = phase(t, T.counted, T.wedgeDown); return 1 - Math.pow(1 - u, 1.9); };
const jump = (t: number) => arc(phase(t, T.counted, T.counted + 8 * F)) + 0.16 * arc(phase(t, T.counted + 8 * F, T.wedgeDown));
const spin = (t: number) => smooth(phase(t, T.counted, T.counted + 8 * F));

/** degrees; + goes over to the right, where the wedge was */
function lean(t: number) {
  if (t < T.counted) return 0;
  const age = t - T.counted;
  // it rocks, a little wider each way, as if it might still stand
  if (t < T.tip) { const u = phase(t, T.counted, T.tip), a = 0.7 + 1.5 * u; return a * Math.sin(age * 13.2) * Math.min(1, age * 14) + 1.6 * u * u; }
  const u0 = phase(T.tip, T.counted, T.tip), start = (0.7 + 1.5 * u0) * Math.sin((T.tip - T.counted) * 13.2) + 1.6;
  if (t < T.poleDown) { const u = phase(t, T.tip, T.poleDown); return start + (90 - start) * Math.pow(u, 2.55) * (0.86 + 0.14 * u); }
  const hit = T.poleDown + F; return 90 - 2.6 * arc(phase(t, hit, hit + 3 * F)) - 0.5 * arc(phase(t, hit + 3 * F, hit + 5 * F));
}

export const drop = (t: number): Drop => {
  if (Number.isNaN(t)) t = 0;
  const age = t - T.counted, give = age > 0 ? Math.exp(-11 * age) * Math.cos(age * 34) * Math.min(1, age / F) : 0;
  return { stamp: stamp(t), give, out: out(t), jump: jump(t), spin: spin(t), lean: lean(t), sink: smooth(phase(t, T.counted, T.wedgeOut)) };
};

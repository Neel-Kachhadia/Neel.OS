/**
 * Damped spring, stepped with semi-implicit Euler in fixed substeps.
 * Retargeting keeps the current velocity, so every animation is interruptible without a jump.
 */
export type Spring = { x: number; v: number; target: number; k: number; c: number };

/** k = stiffness, zeta = damping ratio (1 = critical, no overshoot). Unit mass. */
export const spring = (x = 0, k = 170, zeta = 1): Spring => ({ x, v: 0, target: x, k, c: 2 * zeta * Math.sqrt(k) });

export function step(s: Spring, dt: number): Spring {
  dt = Math.min(dt, 0.064); // a backgrounded tab must not explode the spring
  const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
  for (let i = 0; i < n; i++) { s.v += (-s.k * (s.x - s.target) - s.c * s.v) * h; s.x += s.v * h; }
  if (Math.abs(s.x - s.target) < 1e-4 && Math.abs(s.v) < 1e-3) { s.x = s.target; s.v = 0; }
  return s;
}

export const settled = (s: Spring) => s.x === s.target && s.v === 0;

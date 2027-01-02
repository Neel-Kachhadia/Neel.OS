import { test, expect } from '@playwright/test';
import { spring, step, settled } from '../lib/spring';
import { fromHints, software, governor, STEPS } from '../lib/tier';

const run = (s: ReturnType<typeof spring>, ms: number) => { for (let t = 0; t < ms; t += 16.7) step(s, 0.0167); return s; };

test('critically damped spring settles within 1 s without overshoot', () => {
  const s = spring(0, 170, 1); s.target = 1; let max = 0;
  for (let t = 0; t < 1000; t += 16.7) { step(s, 0.0167); max = Math.max(max, s.x); }
  expect(settled(s)).toBe(true);
  expect(max).toBeLessThanOrEqual(1);
});

test('retargeting mid-flight keeps velocity (no jump)', () => {
  const s = run(Object.assign(spring(0), { target: 1 }), 100);
  const { x, v } = s; expect(v).toBeGreaterThan(0);
  s.target = 0; step(s, 0.0167);
  expect(Math.abs(s.x - x)).toBeLessThan(Math.abs(v) * 0.02 + 1e-6);
  expect(s.v).toBeLessThan(v); // decelerating, not reversed instantly
});

test('a huge frame gap is clamped', () => {
  const s = spring(0); s.target = 1; step(s, 5);
  expect(Number.isFinite(s.x)).toBe(true); expect(s.x).toBeLessThan(1.2);
});

test('tiers from hints (no WebGL needed), then the real context confirms them', () => {
  const base = { cores: 16, memory: 8, saveData: false, coarse: false };
  expect(fromHints(base)).toBe('high');
  expect(fromHints({ ...base, coarse: true })).toBe('mid');
  expect(fromHints({ ...base, cores: 4 })).toBe('mid');
  expect(fromHints({ ...base, memory: 2 })).toBe('lite');
  expect(fromHints({ ...base, saveData: true })).toBe('lite');
  expect(software('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)')).toBe(true);
  expect(software('ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Laptop GPU (0x000028E0) Direct3D11 vs_5_0 ps_5_0, D3D11)')).toBe(false);
});

/** `secs` seconds of pictures that take `ms` each. */
const play = (g: ReturnType<typeof governor>, clock: { now: number }, ms: number, secs: number, active = true, manual = false) => { for (let t = 0; t < secs * 1000; t += ms) g(ms, (clock.now += ms), active, manual); };

test('governor: a slow device saves one thing at a time, extras first, sharpness next, still pictures last of all', () => {
  const to: number[] = [], g = governor((n) => to.push(n)), c = { now: 0 };
  play(g, c, 30, 2.5); expect(to, 'fewer extras').toEqual([1]); play(g, c, 30, 1.6); expect(to, 'a softer picture').toEqual([1, 2]); play(g, c, 30, 1.6); expect(to).toEqual([1, 2, 3]);
  play(g, c, 33.3, 60); expect(to, 'thirty pictures a second are never a reason for still pictures').toEqual([1, 2, 3]);
  play(g, c, 60, 3.1); expect(to).toEqual([1, 2, 3]); play(g, c, 60, 3); expect(to, 'only a device that stays under 24 gets them').toEqual([1, 2, 3, 4]);
  expect(STEPS.map((s) => !!s.still)).toEqual([false, false, false, false, true]); expect(STEPS[1].dpr).toBe(STEPS[0].dpr);
});

test('governor: it gets better again when the device keeps up, and does not swing to and fro', () => {
  const to: number[] = [], g = governor((n) => to.push(n)), c = { now: 0 };
  play(g, c, 30, 4); expect(to).toEqual([1, 2]); play(g, c, 16.7, 11); expect(to, 'not before 12 steady seconds').toEqual([1, 2]); play(g, c, 16.7, 3); expect(to).toEqual([1, 2, 1]);
  play(g, c, 30, 2); expect(to, 'too much after all').toEqual([1, 2, 1, 2]); play(g, c, 16.7, 40); expect(to, 'the next try waits longer').toEqual([1, 2, 1, 2]); play(g, c, 16.7, 12); expect(to).toEqual([1, 2, 1, 2, 1]);
});

test('governor: gaps and a page without the focus change nothing; a level the visitor chose never turns into still pictures', () => {
  const to: number[] = [], why: string[] = [], g = governor((n, r) => { to.push(n); why.push(r); }), c = { now: 0 };
  play(g, c, 16.7, 2); for (let i = 0; i < 50; i++) { g(5000, (c.now += 5000)); g(16.7, (c.now += 16.7)); } play(g, c, 100, 30, false); play(g, c, 16.7, 5); expect(to).toEqual([]);
  g(900, (c.now += 900)); play(g, c, 32, 1.4); g(900, (c.now += 900)); play(g, c, 16.7, 3); expect(to, 'a gap starts the window again').toEqual([]);
  play(g, c, 70, 60, true, true); expect(to).toEqual([1, 2, 3]); expect(why[0]).toMatch(/^14\.\d frames a second$/);
});

test('the intro tram waits at the stop when the poster loads, leaves, is gone a moment, and the next one eases back to the stop', async () => {
  const { tramAt } = await import('../lib/sprites');
  expect(tramAt(0)).toEqual([0, 1]);
  const [p1, a1] = tramAt(16); expect(p1).toBeGreaterThan(0.3); expect(p1).toBeLessThan(0.7); expect(a1).toBe(1);
  expect(tramAt(25)[1]).toBe(0);
  let prev = 1; for (let t = 27; t <= 43; t += 0.5) { const [p] = tramAt(t); expect(p).toBeLessThanOrEqual(prev + 1e-9); prev = p; }
  expect(tramAt(44)).toEqual(tramAt(0));
});

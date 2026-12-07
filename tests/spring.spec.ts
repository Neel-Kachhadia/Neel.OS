import { test, expect } from '@playwright/test';
import { spring, step, settled } from '../lib/spring';
import { fromHints, software, governor } from '../lib/tier';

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

test('governor: slow load benchmark steps down once; a slow 2 s window steps down again', () => {
  let downs = 0; const g = governor(() => downs++); let now = 0;
  for (let i = 0; i < 90; i++) g(30, (now += 30));
  expect(downs).toBe(1);
  for (let i = 0; i < 200; i++) g(16.7, (now += 16.7));
  expect(downs).toBe(1);
  for (let i = 0; i < 200; i++) g(33, (now += 33));
  expect(downs).toBe(2);
});

test('governor: background gaps and unfocused frames never step down; every step down has a reason', () => {
  const why: string[] = []; const g = governor((r) => why.push(r)); let now = 0;
  for (let i = 0; i < 90; i++) g(16.7, (now += 16.7));
  // the tab is hidden or behind another window: rAF stops (multi-second gaps) or is throttled while unfocused
  for (let i = 0; i < 50; i++) { g(5000, (now += 5000)); g(16.7, (now += 16.7)); }
  for (let i = 0; i < 300; i++) g(100, (now += 100), false);
  for (let i = 0; i < 300; i++) g(16.7, (now += 16.7));
  expect(why).toEqual([]);
  // a gap mid-window restarts the window rather than diluting it: 1.9 s of slow frames, a gap, then fast frames
  for (let i = 0; i < 60; i++) g(32, (now += 32));
  g(900, (now += 900));
  for (let i = 0; i < 200; i++) g(16.7, (now += 16.7));
  expect(why).toEqual([]);
  // loading stalls over 200 ms are not counted in the benchmark either
  const why2: string[] = []; const g2 = governor((r) => why2.push(r)); now = 0;
  for (let i = 0; i < 90; i++) { g2(i % 3 ? 16.7 : 400, (now += 16.7)); }
  for (let i = 0; i < 60; i++) g2(16.7, (now += 16.7));
  expect(why2).toEqual([]);
  // a genuinely slow device still steps down, with the reason
  for (let i = 0; i < 120; i++) g(30, (now += 30));
  expect(why).toHaveLength(1); expect(why[0]).toMatch(/sustained: 33\.3 fps over 2 s/);
});

test('the intro tram waits at the stop when the poster loads, leaves, is gone a moment, and the next one eases back to the stop', async () => {
  const { tramAt } = await import('../lib/sprites');
  expect(tramAt(0)).toEqual([0, 1]);
  const [p1, a1] = tramAt(16); expect(p1).toBeGreaterThan(0.3); expect(p1).toBeLessThan(0.7); expect(a1).toBe(1);
  expect(tramAt(25)[1]).toBe(0);
  let prev = 1; for (let t = 27; t <= 43; t += 0.5) { const [p] = tramAt(t); expect(p).toBeLessThanOrEqual(prev + 1e-9); prev = p; }
  expect(tramAt(44)).toEqual(tramAt(0));
});

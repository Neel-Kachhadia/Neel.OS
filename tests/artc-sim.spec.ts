import { test, expect } from '@playwright/test';
import { createSim, display } from '../lib/artc-sim';
import { artcSimInput } from '../content/artc';

test('sim inputs come from evidence.json', () => {
  expect(artcSimInput).toEqual({ p50: 1.123, p95: 1.529, p99: 1.732, stallMs: 154.111, hedgeMs: 5 });
});

test('stalled A2 without copies: the A2 pile grows', () => {
  const s = createSim(artcSimInput); s.set({ stalled: true, hedging: false });
  s.advance(15); const a = s.view().queues[1];
  s.advance(30); const b = s.view().queues[1];
  expect(b).toBeGreaterThan(a); expect(b).toBeGreaterThan(8);
});

test('stalled A2 with copies: the pile stays small and answers come quickly; attempt limits hold', () => {
  const s = createSim(artcSimInput); s.set({ stalled: true, hedging: true });
  s.advance(30);
  expect(s.view().queues[1]).toBeLessThan(6);
  expect(s.recent().worst).toBeLessThan(display(artcSimInput.stallMs));
  for (const r of s.reqs) expect(r.attempts.length).toBeLessThanOrEqual(3);
});

test('healthy counters: nothing piles up and copies are rare', () => {
  const s = createSim(artcSimInput); s.set({ stalled: false, hedging: true });
  s.advance(30);
  expect(Math.max(...s.view().queues)).toBeLessThan(4);
  const copies = s.reqs.flatMap((r) => r.attempts).filter((a) => a.copy).length;
  expect(copies / s.reqs.length).toBeLessThan(0.2);
});

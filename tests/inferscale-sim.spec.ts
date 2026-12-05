import { test, expect } from '@playwright/test';
import { createSim } from '../lib/inferscale-sim';
import { isSimInput } from '../content/inferscale';

const p = (xs: number[], q: number) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length * q)]; };
const run = (policy: 'fifo' | 'sawds') => { const s = createSim(isSimInput); s.set({ policy }); s.advance(60); s.reset(); s.advance(1260); return s.stats(); };

test('inputs come from evidence.json', () => {
  expect(isSimInput.reject).toEqual({ fifo: 25 / 240, sawds: 43 / 240 });
});

test('prioritising chat: chat gets its first line sooner and more offers are turned away', () => {
  const f = run('fifo'), s = run('sawds');
  expect(p(s.first('chat'), 0.99)).toBeLessThan(p(f.first('chat'), 0.99));
  expect(f.turnedAway).toBeGreaterThan(0.07); expect(f.turnedAway).toBeLessThan(0.14);
  expect(s.turnedAway).toBeGreaterThan(f.turnedAway);
  expect(s.turnedAway).toBeLessThan(0.24);
});

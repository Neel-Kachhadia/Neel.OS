// The rooms' events do what the projects do: the rules, in code, without a browser.
import { test, expect } from '@playwright/test';
import { stall } from '../lib/artc-stall';
import { ARRIVED, CAME, printed, served, turned } from '../lib/inferscale-queue';
import { close, count, fewest, inspect, opening } from '../lib/fleetright-lodge';
import { ASKS, LIMIT, send, spent } from '../lib/kavachpay-clamp';
import { BILLS, KINDS, NEED, short, total } from '../lib/neurofin-plan';
import { FESTIVALS, istDate, nextFestival } from '../lib/festivals';
import { artcSimInput } from '../content/artc';
import { isSimInput } from '../content/inferscale';

test('ARTC: a copy sent after the short delay answers first; one answer either way', () => {
  const c = stall('copy', artcSimInput), w = stall('wait', artcSimInput);
  expect([c.by, w.by, c.copies, w.copies]).toEqual(['A3', 'A2', 1, 0]); expect(c.ms).toBeLessThan(w.ms); expect([c.mins, w.mins], 'whole minutes, one for each normal answer').toEqual([Math.floor((artcSimInput.hedgeMs + artcSimInput.p50) / artcSimInput.p50), Math.floor(artcSimInput.stallMs / artcSimInput.p50)]);
});
test('InferScale: chat first serves every chat before any batch job, keeps each kind in order, and its price shows', () => {
  expect(served('fifo')).toEqual(CAME.map((_, i) => i)); const s = served('sawds').map((i) => CAME[i]); expect(s.lastIndexOf('chat')).toBeLessThan(s.indexOf('batch')); expect([...served('sawds')].sort()).toEqual([...served('fifo')].sort());
  expect(turned('sawds', isSimInput)).toBe(Math.round(ARRIVED * isSimInput.reject.sawds)); expect(printed('fifo', isSimInput)).toBe(1); expect(printed('sawds', isSimInput)).toBeCloseTo(isSimInput.print.sawds / isSimInput.print.fifo);
});
test('FleetRight: the desk\'s plan passes; one room fewer and the inspector refuses it, naming who is left out', () => {
  const p = fewest(); expect(count(p.lit)).toBeLessThan(count(opening().lit)); expect(inspect(p).ok).toBe(true);
  for (let i = 0; i < p.lit.length; i++) if (p.lit[i]) { const v = inspect(close(p, i)); expect(v.ok, `without room ${i}`).toBe(false); }
});
test('KavachPay: two payments at once never pass the limit; a revoked mandate pays nothing', () => {
  expect(ASKS.reduce((a, b) => a + b)).toBeGreaterThan(LIMIT); expect(send(false).map((f) => f.ok)).toEqual([true, false]); expect(spent(send(false))).toBeLessThanOrEqual(LIMIT); expect(send(true).map((f) => f.why)).toEqual(['revoked', 'revoked']);
});
test('NeuroFin: every expense lands in one kind; the festival\'s money adds up', () => {
  expect(KINDS.reduce((a, k) => a + total(k), 0)).toBe(BILLS.reduce((a, b) => a + b.amount, 0)); expect([0, 100, 200, 300, 400].map(short)).toEqual([NEED, 200, 100, 0, 0]);
});
test('festivals: the next one by the date in India, and the list does not run out for 60 days', () => {
  expect(nextFestival(Date.parse('2026-11-01T00:00:00Z')).name).toBe('Diwali'); expect(istDate(Date.parse('2026-11-08T19:00:00Z'))).toBe('2026-11-09');
  expect(Date.parse(FESTIVALS[FESTIVALS.length - 1][0]) - Date.now()).toBeGreaterThan(60 * 864e5);
});

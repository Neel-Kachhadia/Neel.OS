import { test, expect } from '@playwright/test';
import { createSim, seconds, SPEED } from '../lib/bharatterminal-sim';
import { bharatterminal } from '../content/bharatterminal';

const make = () => createSim(bharatterminal.simInput);
const feedTiles = (v: ReturnType<ReturnType<typeof make>['view']>) => v.tiles.filter((x) => x.source === 'feed');
const chainTiles = (v: ReturnType<ReturnType<typeof make>['view']>) => v.tiles.filter((x) => x.source === 'chain');

test('the times come from the README cells as quoted', () => {
  expect(seconds('| `tick:NIFTY` | Latest NIFTY tick | 15–60 s |')).toEqual([15, 60]);
  expect(seconds('| `chain:NIFTY:{expiry}` | Cached option chain | 15 s |')).toEqual([15, 15]);
  // the sim keeps a tick for the longest of the README's range, and the chain for its 15 s, both shown SPEED times faster
  expect(bharatterminal.simInput).toMatchObject({ tickTtl: 60, chainTtl: 15 });
  const s = make(); expect(s.tickTtl * SPEED).toBeCloseTo(60); expect(s.chainTtl * SPEED).toBeCloseTo(15);
});

test('leave it blank: once the feed is cut and its last tick runs out, the NIFTY row is empty, never guessed', () => {
  const s = make(); s.advance(5);
  expect(feedTiles(s.view()).every((x) => x.text !== null)).toBe(true);
  s.set({ feed: 'cut' }); const cut = s.t;
  // inside the tick's time the last price is still shown, and it is a price the feed sent
  s.advance(cut + s.tickTtl * 0.5); const prices = new Set(s.ticks().map((k) => k.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })));
  expect(prices.has(feedTiles(s.view())[0].text!)).toBe(true);
  // after it, nothing at all, for as long as the feed stays cut
  for (let i = 0; i < 40; i++) { s.advance(cut + s.tickTtl + 0.05 + i * 0.25); const v = s.view(); expect(v.spotExpired).toBe(true); for (const x of feedTiles(v)) { expect(x.text).toBeNull(); expect(x.guessed).toBe(false); } }
  expect(s.view().guesses).toBe(0);
});

test('every feed price shown came from a tick still inside its time', () => {
  const s = make();
  for (let i = 0; i < 400; i++) {
    if (i === 100) s.set({ feed: 'cut' }); if (i === 250) s.set({ feed: 'live' });
    s.advance(i * 0.1); const v = s.view(), nifty = feedTiles(v)[0];
    if (nifty.text === null) continue;
    const last = s.ticks().at(-1)!; expect(s.t - last.t).toBeLessThanOrEqual(s.tickTtl + 1e-9);
    expect(nifty.guessed).toBe(false);
  }
});

test('guess a price: the gaps fill with plausible values, and every one of them is flagged guessed', () => {
  const s = make(); s.advance(5); s.set({ mode: 'guess', feed: 'cut' }); s.advance(s.t + s.tickTtl + 1);
  const v = s.view();
  expect(v.blanks).toBe(0);
  for (const x of feedTiles(v)) { expect(x.text).not.toBeNull(); expect(x.guessed).toBe(true); }
  expect(v.guesses).toBeGreaterThanOrEqual(6);
  // back to the rule: the guesses go, the gaps come back
  s.set({ mode: 'blank' }); const w = s.view(); expect(w.guesses).toBe(0); expect(feedTiles(w).every((x) => x.text === null)).toBe(true);
  // and with the feed back, real prices return, unflagged
  s.set({ feed: 'live' }); s.advance(s.t + 1); expect(feedTiles(s.view()).every((x) => x.text !== null && !x.guessed)).toBe(true);
});

test('rate-limited: the option rows run out after the chain\'s time and stay blank until a fetch succeeds', () => {
  const s = make(); s.advance(3); s.rateLimit(); const at = s.t;
  s.advance(at + s.chainTtl + 0.05); let v = s.view();
  expect(v.limited).toBe(true); expect(chainTiles(v).every((x) => x.text === null)).toBe(true);
  // the strike labels are the rows' names, not prices: they stay
  expect(v.tiles.filter((x) => x.source === 'label').every((x) => x.text !== null)).toBe(true);
  while (s.view().limited) s.advance(s.t + 0.1);
  s.advance(s.t + s.chainTtl + 0.1); v = s.view();
  expect(v.chainExpired).toBe(false); expect(chainTiles(v).every((x) => x.text !== null && !x.guessed)).toBe(true);
  // the NIFTY row has its own source: cutting the feed does not touch the option rows
  s.set({ feed: 'cut' }); s.advance(s.t + s.tickTtl + 0.5); v = s.view();
  expect(feedTiles(v).every((x) => x.text === null)).toBe(true); expect(chainTiles(v).every((x) => x.text !== null)).toBe(true);
});

test('the invented path is seeded: the same seed gives the same board', () => {
  const a = make(), b = make(); a.advance(12); b.advance(12);
  expect(a.view().tiles.map((x) => x.text)).toEqual(b.view().tiles.map((x) => x.text));
});

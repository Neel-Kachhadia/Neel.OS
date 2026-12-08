import { test, expect } from '@playwright/test';
import { createSim, createBoard, seconds, clock, chalkTime, SPEED, SCRIPS, WIPE, FADE, type Tile } from '../lib/bharatterminal-sim';
import { bharatterminal } from '../content/bharatterminal';

const make = () => createSim(bharatterminal.simInput);
const feedTiles = (v: ReturnType<ReturnType<typeof make>['view']>) => v.tiles.filter((x) => x.source === 'feed');
const chainTiles = (v: ReturnType<ReturnType<typeof make>['view']>) => v.tiles.filter((x) => x.source === 'chain');

test('the times come from the README cells as quoted', () => {
  expect(seconds('| `tick:NIFTY` | Latest NIFTY tick | 15–60 s |')).toEqual([15, 60]);
  expect(seconds('| `chain:NIFTY:{expiry}` | Cached option chain | 15 s |')).toEqual([15, 15]);
  // the sim keeps a tick for the shortest of the README's range, and the chain for its 15 s, both shown SPEED times faster
  expect(bharatterminal.simInput).toMatchObject({ tickTtl: 15, chainTtl: 15 });
  const s = make(); expect(s.tickTtl * SPEED).toBeCloseTo(15); expect(s.chainTtl * SPEED).toBeCloseTo(15);
});

test('the board is period-correct: six scrips, PREV / LAST / CHANGE / AT, two decimals, times like 10.45, nothing from options', () => {
  const s = make(); s.advance(8); const v = s.view();
  expect(SCRIPS.map((x) => x.name)).toEqual(['TISCO', 'BOM. DYEING', 'A.C.C.', 'TATA HYDRO', 'BOM. BURMAH', 'MAHINDRA']);
  expect(new Set(v.tiles.map((x) => x.name))).toEqual(new Set(['PREV', 'LAST', 'CHANGE', 'AT']));
  expect(v.tiles).toHaveLength(SCRIPS.length * 4);
  for (const x of v.tiles) {
    expect(x.name).not.toMatch(/NIFTY|STRIKE|CALL|PUT|IV|EXPIRY/);
    if (x.text === null) continue;
    if (x.name === 'AT') expect(x.text).toMatch(/^\d{1,2}\.\d{2}$/);
    else if (x.name === 'CHANGE') expect(x.text).toMatch(/^[+−][\d,]+\.\d{2}$/);
    else expect(x.text).toMatch(/^[\d,]+\.\d{2}$/);
    expect(x.text).not.toMatch(/₹|%|:/);
  }
  expect(clock(10 * 3600 + 15 * 60 + 42)).toBe('10.15');
});

test('leave it blank: once the feed is cut and its last tick runs out, the top row is empty, never guessed', () => {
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
    s.advance(i * 0.1); const v = s.view(), last = feedTiles(v)[0];
    if (last.text === null) continue;
    const k = s.ticks().at(-1)!; expect(s.t - k.t).toBeLessThanOrEqual(s.tickTtl + 1e-9);
    expect(last.guessed).toBe(false);
  }
});

test('guess a price: the gaps fill with plausible values, and every one of them is flagged guessed', () => {
  const s = make(); s.advance(5); s.set({ mode: 'guess', feed: 'cut' }); s.advance(s.t + s.tickTtl + 1);
  const v = s.view();
  expect(v.blanks).toBe(0);
  for (const x of feedTiles(v)) { expect(x.text).not.toBeNull(); expect(x.guessed).toBe(true); }
  expect(v.guesses).toBeGreaterThanOrEqual(3);
  // back to the rule: the guesses go, the gaps come back
  s.set({ mode: 'blank' }); const w = s.view(); expect(w.guesses).toBe(0); expect(feedTiles(w).every((x) => x.text === null)).toBe(true);
  // and with the feed back, real prices return, unflagged
  s.set({ feed: 'live' }); s.advance(s.t + 1); expect(feedTiles(s.view()).every((x) => x.text !== null && !x.guessed)).toBe(true);
});

test('rate-limited: the sheet\'s rows run out after the chain\'s time and stay blank until a fetch succeeds', () => {
  const s = make(); s.advance(3); s.rateLimit(); const at = s.t;
  s.advance(at + s.chainTtl + 0.05); let v = s.view();
  expect(v.limited).toBe(true); expect(chainTiles(v).every((x) => x.text === null)).toBe(true);
  // yesterday's closes are painted up before the session: they stay
  expect(v.tiles.filter((x) => x.source === 'label').every((x) => x.text !== null)).toBe(true);
  while (s.view().limited) s.advance(s.t + 0.1);
  s.advance(s.t + s.chainTtl + 0.1); v = s.view();
  expect(v.chainExpired).toBe(false); expect(chainTiles(v).every((x) => x.text !== null && !x.guessed)).toBe(true);
  // the top row has its own source: cutting the feed does not touch the other rows
  s.set({ feed: 'cut' }); s.advance(s.t + s.tickTtl + 0.5); v = s.view();
  expect(feedTiles(v).every((x) => x.text === null)).toBe(true); expect(chainTiles(v).every((x) => x.text !== null)).toBe(true);
});

test('the invented path is seeded: the same seed gives the same board', () => {
  const a = make(), b = make(); a.advance(12); b.advance(12);
  expect(a.view().tiles.map((x) => x.text)).toEqual(b.view().tiles.map((x) => x.text));
});

/** Run the sim and its painted board together at 60 frames a second, recording every frame. */
function run(secs: number, script: (s: ReturnType<typeof make>, t: number) => void = () => {}, rm = false) {
  const s = make(); s.advance(6); const board = createBoard(s.view().tiles, rm); const frames: { t: number; tiles: Tile[]; b: { shown: string | null; job: string | null; p: number; until: number }[]; writing: number }[] = [];
  for (let f = 0; f < secs * 60; f++) { const t = 6 + f / 60; script(s, t); s.advance(t); const v = s.view(); board.step(v.tiles, s.t, rm);
    frames.push({ t: s.t, tiles: v.tiles, b: board.tiles.map((x) => ({ shown: x.shown, job: x.job?.kind ?? null, p: x.job?.p ?? 0, until: x.until })), writing: board.tiles.filter((x) => x.job && x.job.kind !== 'fade').length }); }
  return frames;
}

test('the board changes by hand: a figure is wiped and then chalked over 0.6-1 s, never swapped in an instant; at most two at once, a few seconds apart', () => {
  const F = run(40); let changes = 0; const chalks: number[] = [];
  for (let f = 1; f < F.length; f++) for (let i = 0; i < F[f].b.length; i++) {
    const a = F[f - 1].b[i], b = F[f].b[i];
    // what is shown only ever goes from a figure to nothing (wiped) or from nothing to a figure (chalked), never figure to figure
    if (a.shown !== null && b.shown !== null) expect(b.shown, `tile ${i} at ${F[f].t.toFixed(2)}: swapped in an instant`).toBe(a.shown);
    if (a.shown === null && b.shown !== null) { changes++; expect(a.job, `tile ${i}: a figure appeared without being chalked`).toBe('chalk'); }
    if (b.job === 'chalk' && a.job !== 'chalk') chalks.push(f);
  }
  for (const f of F) expect(f.writing, `at ${f.t.toFixed(2)}: more than two figures in hand`).toBeLessThanOrEqual(2);
  // with the feed live, the clerks reach a changed figure and dust it off before its time runs out (the rule's instant haze is rare)
  let hazed = 0; for (let f = 1; f < F.length; f++) for (let i = 0; i < F[f].b.length; i++) if (F[f - 1].b[i].shown !== null && F[f].b[i].shown === null && F[f - 1].b[i].job !== 'wipe') hazed++;
  expect(hazed, `${hazed} of ${changes} changes hazed by the rule before a clerk got there`).toBeLessThanOrEqual(Math.ceil(changes * 0.15));
  expect(changes, 'figures were changed by hand').toBeGreaterThan(5);
  // each chalking takes 0.6-1 s, and the wipe before it 0.3 s
  expect(chalkTime('214.75')).toBeGreaterThanOrEqual(0.6); expect(chalkTime('1,214.75')).toBeLessThanOrEqual(1); expect(WIPE).toBeGreaterThan(0.2);
  // changes come a few seconds apart: the market trades one scrip every 2.5-5 s
  const starts = [...new Set(chalks.map((f) => Math.floor(F[f].t / 2.5)))]; expect(starts.length).toBeLessThan(40 / 2.5 + 1);
});

test('the board never shows a figure past its time, even while a clerk is on his way to it', () => {
  const F = run(30, (s, t) => { if (Math.abs(t - 12) < 1e-9) s.set({ feed: 'cut' }); if (Math.abs(t - 20) < 1e-9) s.rateLimit(); });
  for (const f of F) for (let i = 0; i < f.b.length; i++) { const b = f.b[i]; if (b.shown !== null) expect(f.t, `tile ${i} shown past its time`).toBeLessThanOrEqual(b.until + 1e-9); }
});

test('reduced motion: a figure changes by a quick crossfade, still never past its time', () => {
  const F = run(20, () => {}, true); let fades = 0;
  for (let f = 1; f < F.length; f++) for (let i = 0; i < F[f].b.length; i++) { const a = F[f - 1].b[i], b = F[f].b[i];
    if (a.shown !== null && b.shown !== null && a.shown !== b.shown) expect(a.job).toBe('fade');
    if (b.job === 'fade' && a.job !== 'fade') fades++; }
  expect(fades).toBeGreaterThan(2); expect(FADE).toBeLessThanOrEqual(0.3);
  for (const f of F) expect(f.writing).toBe(0);
});

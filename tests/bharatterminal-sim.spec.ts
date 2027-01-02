import { test, expect } from '@playwright/test';
import { feetOf, HALL, runTape, type Tape } from '../lib/exchange';
import { createSim, createBoard, seconds, clock, chalkTime, SPEED, SCRIPS, WIPE, FADE, PACE, type Tile } from '../lib/bharatterminal-sim';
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

test('an unchanged price shows a plain dash in neutral chalk; a rise is +, green, a fall is −, red', () => {
  let flat = 0;
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const s = createSim({ ...bharatterminal.simInput, seed });
    for (let k = 1; k <= 30; k++) { s.advance(k * 0.5); const v = s.view();
      for (let r = 0; r < SCRIPS.length; r++) {
        const at = (n: string) => v.tiles.find((x) => x.row === r && x.name === n)!, last = at('LAST'), ch = at('CHANGE');
        if (last.text === null) { expect(ch.text).toBeNull(); continue; }
        if (last.text === at('PREV').text) { flat++; expect(ch.text).toBe('—'); expect(ch.up).toBeUndefined(); expect(last.up).toBeUndefined(); }
        else { expect(ch.up).toBe(ch.text!.startsWith('+')); expect(ch.text).not.toBe('—'); }
      } }
  }
  expect(flat).toBeGreaterThan(0); // the case comes up (TISCO showed +0.00 in green)
});

test('the board is period-correct: six scrips, PREV / LAST / CHANGE / AT, two decimals, times like 10.45, nothing from options', () => {
  const s = make(); s.advance(8); const v = s.view();
  expect(SCRIPS.map((x) => x.name)).toEqual(['TISCO', 'BOM. DYEING', 'A.C.C.', 'TATA POWER', 'BOM. BURMAH', 'MAHINDRA']);
  expect(new Set(v.tiles.map((x) => x.name))).toEqual(new Set(['PREV', 'LAST', 'CHANGE', 'AT']));
  expect(v.tiles).toHaveLength(SCRIPS.length * 4);
  for (const x of v.tiles) {
    expect(x.name).not.toMatch(/NIFTY|STRIKE|CALL|PUT|IV|EXPIRY/);
    if (x.text === null) continue;
    if (x.name === 'AT') expect(x.text).toMatch(/^\d{1,2}\.\d{2}$/);
    else if (x.name === 'CHANGE') expect(x.text).toMatch(/^([+−][\d,]+\.\d{2}|—)$/);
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
  const s = make(); s.advance(6); const board = createBoard(s.view().tiles, rm); const frames: { t: number; tiles: Tile[]; b: { shown: string | null; job: string | null; p: number; until: number }[]; writing: number; clerk: { pos: number; up: number } }[] = [];
  for (let f = 0; f < secs * 60; f++) { const t = 6 + f / 60; script(s, t); s.advance(t); const v = s.view(); board.step(v.tiles, s.t, rm, v.refused);
    frames.push({ t: s.t, tiles: v.tiles, b: board.tiles.map((x) => ({ shown: x.shown, job: x.job?.kind ?? null, p: x.job?.p ?? 0, until: x.until })), writing: board.clerk.sweep ? 1 : board.tiles.filter((x) => x.job && x.job.kind !== 'fade').length, // (a pass of the duster is one piece of work)
      clerk: { pos: board.clerk.pos, up: board.clerk.up } }); }
  return { F: frames, log: board.log, clerks: board.clerks.length };
}

test('one exchange clerk chalks the board, a figure at a time, by hand: wiped, then chalked over 0.6-1 s, never swapped in an instant', () => {
  const { F, clerks } = run(150); let changes = 0; const bad: string[] = [];
  expect(clerks, 'one clerk, never several').toBe(1);
  for (let f = 1; f < F.length; f++) {
    for (let i = 0; i < F[f].b.length; i++) {
      const a = F[f - 1].b[i], b = F[f].b[i];
      // what is shown only ever goes from a figure to nothing (wiped) or from nothing to a figure (chalked), never figure to figure
      if (a.shown !== null && b.shown !== null && b.shown !== a.shown) bad.push(`tile ${i} at ${F[f].t.toFixed(2)}: swapped in an instant`);
      if (a.shown === null && b.shown !== null) { changes++; if (a.job !== 'chalk') bad.push(`tile ${i} at ${F[f].t.toFixed(2)}: appeared without being chalked`); }
    }
    if (F[f].writing > 1) bad.push(`at ${F[f].t.toFixed(2)}: ${F[f].writing} figures in hand`);
    // he moves along the floor and up and down the ladders, never jumps
    if (Math.abs(F[f].clerk.pos - F[f - 1].clerk.pos) >= 0.05 || Math.abs(F[f].clerk.up - F[f - 1].clerk.up) >= 0.05) bad.push(`at ${F[f].t.toFixed(2)}: the clerk jumps`);
  }
  expect(bad.slice(0, 5)).toEqual([]);
  expect(changes, 'figures were changed by hand').toBeGreaterThanOrEqual(3);
  // each chalking takes 0.6-1 s, and the wipe before it 0.3 s
  expect(chalkTime('214.75')).toBeGreaterThanOrEqual(0.6); expect(chalkTime('1,214.75')).toBeLessThanOrEqual(1); expect(WIPE).toBeGreaterThan(0.2);
});

test('with the feed live the board is updated rarely: one routine figure every 20-40 s', () => {
  const { log } = run(200); const routine = log.filter((e) => e.routine && e.kind === 'chalk').map((e) => e.t);
  expect(routine.length, 'routine chalkings in 200 s').toBeGreaterThanOrEqual(4);
  expect(routine.length).toBeLessThanOrEqual(Math.ceil(200 / PACE[0]) + 1);
  for (let i = 1; i < routine.length; i++) expect(routine[i] - routine[i - 1], `chalkings at ${routine[i - 1].toFixed(1)} and ${routine[i].toFixed(1)} s`).toBeGreaterThanOrEqual(PACE[0]);
});

test('nothing leaves the board on its own: a run-out figure stays until the clerk wipes it, within a few seconds, and is never chalked again', () => {
  const { F, log } = run(120, (s, t) => { if (Math.abs(t - 12) < 1e-9) s.set({ feed: 'cut' }); if (Math.abs(t - 20) < 1e-9) s.rateLimit(); if (Math.abs(t - 70) < 1e-9) s.set({ feed: 'live' }); });
  const bad: string[] = []; let overdue = 0, wipedByHand = 0;
  for (let f = 1; f < F.length; f++) for (let i = 0; i < F[f].b.length; i++) { const a = F[f - 1].b[i], b = F[f].b[i];
    // a figure only goes under the clerk's duster (or a reduced-motion fade): never by itself
    if (a.shown !== null && b.shown === null) { if (a.job !== 'wipe') bad.push(`tile ${i} at ${F[f].t.toFixed(2)}: vanished without a wipe`); else wipedByHand++; }
    // past its time it is wiped soon: he climbs down, walks over and up (under 10 s even from the far ladder)
    if (b.shown !== null && F[f].t > b.until + 10) bad.push(`tile ${i} at ${F[f].t.toFixed(2)}: left up ${(F[f].t - b.until).toFixed(1)} s past its time`);
    if (b.shown !== null && F[f].t > b.until) overdue++;
    // and a figure is chalked only from a source that vouches for it now
    if (a.job === 'chalk' && a.shown === null && b.shown !== null && F[f].t > b.until) bad.push(`tile ${i} at ${F[f].t.toFixed(2)}: chalked a figure already past its time`);
  }
  expect(bad.slice(0, 5)).toEqual([]);
  expect(wipedByHand, 'the cut feed\'s figures were wiped by hand').toBeGreaterThan(0); expect(overdue).toBeGreaterThan(0);
  expect(log.some((e) => e.kind === 'wipe')).toBe(true);
});

test('reduced motion: a figure changes by a quick crossfade, one at a time, routine ones 20-40 s apart, nothing vanishing on its own', () => {
  const { F, log } = run(100, () => {}, true); let fades = 0; const bad: string[] = [];
  for (let f = 1; f < F.length; f++) for (let i = 0; i < F[f].b.length; i++) { const a = F[f - 1].b[i], b = F[f].b[i];
    if (a.shown !== b.shown && a.job !== 'fade') bad.push(`tile ${i} at ${F[f].t.toFixed(2)}: changed without a fade`);
    if (b.job === 'fade' && a.job !== 'fade') fades++; }
  for (const f of F) { if (f.writing) bad.push(`at ${f.t.toFixed(2)}: chalking under reduced motion`); if (f.b.filter((b) => b.job).length > 1) bad.push(`at ${f.t.toFixed(2)}: two fades at once`);
    for (let i = 0; i < f.b.length; i++) if (f.b[i].shown !== null && f.t > f.b[i].until + 2) bad.push(`tile ${i} left up past its time at ${f.t.toFixed(2)}`); }
  expect(bad.slice(0, 5)).toEqual([]);
  expect(fades).toBeGreaterThanOrEqual(2); expect(FADE).toBeLessThanOrEqual(0.3);
  const routine = log.filter((e) => e.routine).map((e) => e.t); for (let i = 1; i < routine.length; i++) expect(routine[i] - routine[i - 1]).toBeGreaterThanOrEqual(PACE[0]);
});

test('a row whose time has run out goes in one pass of the duster, left to right or back, and the whole row is then blank', () => {
  const { F, log } = run(30, (s, t) => { if (Math.abs(t - 12) < 1e-9) s.set({ feed: 'cut' }); }); const cols = [1, 2, 3];
  const wipes = log.filter((e) => cols.includes(e.tile) && e.kind === 'wipe' && e.t > 12); expect(wipes.map((e) => e.tile).sort()).toEqual(cols); expect(new Set(wipes.map((e) => e.t)).size).toBe(1);
  const gone = F.find((f) => f.t > 12 && cols.every((i) => f.b[i].shown === null))!; expect(gone.t, 'seconds after the cut (the last tick is kept 2.5 s)').toBeLessThan(12 + 5); expect(gone.t).toBeGreaterThan(12 + 2); expect(F.at(-1)!.b[0].shown, 'yesterday\'s close stays').not.toBeNull();
});

test('the numbers of a row always fit: whenever LAST and CHANGE stand together, CHANGE is LAST minus PREV, in every mode, by hand and by crossfade', () => {
  const num = (s: string) => (s === '—' ? 0 : +s.replace(/,/g, '').replace('−', '-'));
  const scripts: [string, (s: any, t: number) => void][] = [
    ['live', () => {}],
    ['guess a price', (s, t) => { if (Math.abs(t - 8) < 1e-9) s.set({ mode: 'guess' }); if (Math.abs(t - 12) < 1e-9) s.set({ feed: 'cut' }); if (Math.abs(t - 20) < 1e-9) s.rateLimit(); if (Math.abs(t - 70) < 1e-9) s.set({ feed: 'live' }); if (Math.abs(t - 90) < 1e-9) s.set({ mode: 'blank' }); }],
    ['leave it blank', (s, t) => { if (Math.abs(t - 12) < 1e-9) s.set({ feed: 'cut' }); if (Math.abs(t - 60) < 1e-9) s.set({ feed: 'live' }); }]];
  for (const [name, script] of scripts) for (const rm of [false, true]) {
    const { F } = run(150, script, rm), bad: string[] = []; let together = 0, values = new Set<string>();
    for (const f of F) for (let i = 0; i < f.b.length; i++) if (f.tiles[i].col === 4) { const c = f.b[i].shown, l = f.b[i - 1].shown, p = f.b[i - 2].shown; if (c === null || l === null || p === null) continue; together++; values.add(c); if (Math.abs(num(l) - num(p) - num(c)) > 1e-6) bad.push(`${name}${rm ? ', reduced' : ''} at ${f.t.toFixed(2)}: PREV ${p}, LAST ${l}, CHANGE ${c}`); }
    expect(bad.slice(0, 5)).toEqual([]); expect(together).toBeGreaterThan(1000); expect(values.size).toBeGreaterThan(2);
  }
});

test('the newest price on the ticker\'s paper is the LAST on the board, whenever the board shows one; it runs like paper and never jumps', () => {
  let seen = 0, changes = 0; const bad: string[] = [];
  for (const [big, script] of [[true, () => {}], [false, () => {}], [true, (s: ReturnType<typeof make>, t: number) => { if (t > 20 && t < 20.02) s.set({ feed: 'cut' }); if (t > 34 && t < 34.02) s.set({ feed: 'live' }); if (t > 50 && t < 50.02) s.rateLimit(); }], [true, (s: ReturnType<typeof make>, t: number) => { s.set({ mode: 'guess' }); if (t > 20 && t < 20.02) s.set({ feed: 'cut' }); if (t > 34 && t < 34.02) s.set({ feed: 'live' }); }]] as const) {
    const s = make(); s.advance(6); const board = createBoard(s.view().tiles), T: Tape = { run: 0, at: [] }, wide = big ? 1440 : 390, i0 = s.view().tiles.findIndex((x) => x.row === 0 && x.col === 3); let was = '';
    for (let f = 0; f < 120 * 60; f++) {
      const t = 6 + f / 60; script(s, t); s.advance(t); const v = s.view(), run = T.run; board.step(v.tiles, s.t, false, v.refused); const b = board.tiles[i0]; runTape(T, big, b, v.tape.map((k) => k.price), 1 / 60, v.feed === 'live' ? (big ? 52 : 26) / 60 : 0);
      if (f && T.run - run > 230 / 60 + 1e-6) bad.push(`at ${t.toFixed(1)}: the paper jumps ${(T.run - run).toFixed(1)} px`);
      if (v.feed !== 'live' || b.shown === null || b.job || b.guessed || v.sinceBack < 1) continue; seen++; if (b.shown !== was) { changes++; was = b.shown; }
      const on = T.at.filter((q) => q.x - T.run < wide - 30); if (on[on.length - 1].price.toFixed(2) !== b.shown) bad.push(`at ${t.toFixed(1)}: ${on[on.length - 1].price} on the paper, ${b.shown} on the board`);
    }
  }
  expect(bad.slice(0, 5)).toEqual([]); expect(seen).toBeGreaterThan(9000); expect(changes, 'prices did change').toBeGreaterThan(5);
});

test('the clerk: no faster than a hurry along the rail, and the figure he works on is always within reach of the hand that is not on it', () => {
  const bad: string[] = [];
  for (const G of [HALL.desktop, HALL.phone]) {
    const px = (pos: number) => (pos < 2 ? G.stand[0] + (G.stand[1] - G.stand[0]) * (pos - 1.5) * 2 : G.stand[1] + (G.stand[2] - G.stand[1]) * (pos - 2)), s = make(); s.advance(6); const board = createBoard(s.view().tiles), C = board.clerk; let x = px(C.pos), up = C.up, worked = 0;
    for (let f = 0; f < 150 * 60; f++) {
      const t = 6 + f / 60; if (f === 60 * 40) s.set({ feed: 'cut' }); if (f === 60 * 60) s.set({ feed: 'live' }); if (f === 60 * 90) s.rateLimit(); s.advance(t); const v = s.view(); board.step(v.tiles, s.t, false, v.refused); const q = px(C.pos);
      const roll = Math.abs(q - x) * 60 / G.clerk, climb = Math.abs(C.up - up) * 60 * (G.foot - G.rail) / G.clerk; if (roll > 1.45 || climb > 0.9) bad.push(`at ${t.toFixed(1)}: rolls ${roll.toFixed(2)}, climbs ${climb.toFixed(2)} heights a second`); x = q; up = C.up;
      const i = C.tile, j = i >= 0 ? board.tiles[i].job : null; if (!j || C.sweep) continue; worked++; const c = G.cols[v.tiles[i].col], at = c[0] + (c[1] - c[0]) * (j.kind === 'wipe' ? 1 - j.p : j.p); if (Math.abs(at - q) / G.clerk > 0.56) bad.push(`at ${t.toFixed(1)}: reaches ${(Math.abs(at - q) / G.clerk).toFixed(2)} (column ${v.tiles[i].col}, ${j.kind} ${j.p.toFixed(2)})`);
    }
    expect(bad.slice(0, 5)).toEqual([]); expect(worked, 'he did work').toBeGreaterThan(200);
  }
});

test('refused is refused until a fetch succeeds: the state and the rows agree', () => {
  const s = make(); s.advance(10); expect(s.view().refused).toBe(false); s.rateLimit(); expect(s.view().refused, 'at once').toBe(true);
  let back = 0; for (let t = 10; t < 30; t += 0.05) { s.advance(t); const v = s.view(); if (v.tiles.some((x) => x.row > 0 && x.text === null)) expect(v.refused, `at ${t.toFixed(2)}: rows are blank`).toBe(true); if (!v.refused) { back ||= t; expect(v.tiles.every((x) => x.text !== null)).toBe(true); } } expect(back).toBeGreaterThan(13);
});

/** A visit at `hz` pictures a second, refused at `at`: what the clerk does, picture by picture. */
function visit(at: number, secs: number, hz = 60, cut = 0) {
  const s = make(); s.advance(6); const board = createBoard(s.view().tiles, false, feetOf(HALL.desktop)), C = board.clerk, out: { t: number; refused: boolean; blank: number; pos: number; up: number; busy: boolean; rolls: boolean; row: number }[] = []; let pressed = false, off = false;
  for (let f = 0; f < secs * hz; f++) { const t = 6 + f / hz; if (!pressed && t >= at) { pressed = true; s.rateLimit(); } if (cut && !off && t >= cut) { off = true; s.set({ feed: 'cut' }); } s.advance(t); const v = s.view(); board.step(v.tiles, s.t, false, v.refused);
    const gone = [1, 2, 3, 4, 5].filter((r) => v.tiles.every((x, i) => x.row !== r || x.col < 3 || board.tiles[i].shown === null)).length;
    out.push({ t, refused: v.refused, blank: gone, pos: C.pos, up: C.up, busy: !!C.sweep || board.tiles.some((b) => b.job), rolls: !!C.going, row: C.sweep?.row ?? (C.tile >= 0 ? v.tiles[C.tile].row : -1) }); }
  return out;
}

test('after "Refuse the next fetch" at least one whole row goes blank before the next fetch succeeds, whatever the clerk was doing', () => {
  // pressed while he rests, and every few hundredths of a second while he changes a figure (each press plays the visit from its start)
  const free = visit(1e9, 62), busy = free.filter((f, i) => i && f.busy && !free[i - 1].busy).map((f) => f.t), ats = [7, 7.13, 7.29, 7.41, 7.58, 7.66]; expect(busy.length, 'he does change figures').toBeGreaterThan(1);
  for (const b of [busy[0], busy[busy.length - 1]]) for (let d = -0.9; d < 7; d += 0.17) ats.push(b + d);
  const bad: string[] = []; let least = 9, k = 0;
  for (const at of ats) { const hz = [60, 60, 20, 60, 144][k++ % 5], after = visit(at, at, hz).filter((f) => f.t >= at), end = after.findIndex((f) => !f.refused), first = after.findIndex((f) => f.blank > 0);
    if (end < 0) { bad.push(`${hz} Hz, pressed at ${at.toFixed(2)}: no fetch succeeded`); continue; } if (first < 0 || first >= end) bad.push(`${hz} Hz, pressed at ${at.toFixed(2)}: no row blank (first ${first < 0 ? 'never' : (after[first].t - at).toFixed(2)}, fetched ${(after[end].t - at).toFixed(2)})`); else least = Math.min(least, after[end].t - after[first].t);
  }
  expect(bad.slice(0, 8), `${bad.length} presses showed nothing`).toEqual([]); expect(least, 'seconds the row is blank, at least').toBeGreaterThan(0.1);
});

test('the clerk rests at the edge: his ladder never stands in front of a figure unless he is working there or rolling past', () => {
  for (const F of [visit(1e9, 150), visit(20, 60), visit(1e9, 60, 60, 15), visit(33, 60, 60, 30)]) {
    // (a moment with the duster up, before a row he is at runs out, is work too)
    let idle = 0, worst = 0, when = 0; for (const [i, f] of F.entries()) { const about = F.slice(i, i + 72).some((g) => g.busy); idle = f.pos < 2.995 && !f.busy && !f.rolls && !about ? idle + 1 / 60 : 0; if (idle > worst) { worst = idle; when = f.t; } }
    expect(worst, `stood idle in front of the figures, until ${when.toFixed(1)}`).toBeLessThan(0.35); expect(F.filter((f) => f.pos > 2.995).length, 'he does rest').toBeGreaterThan(F.length * 0.2);
  }
  // at the edge the ladder and the man on it are clear of every figure
  for (const G of [HALL.desktop, HALL.phone]) expect(G.stand[2] - G.clerk * (G === HALL.phone ? 0.28 : 0.25)).toBeGreaterThanOrEqual(G.cols[5][1]);
});

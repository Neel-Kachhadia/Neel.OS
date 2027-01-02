/**
 * A simulation of how BharatTerminal treats missing data, in display time (seconds on screen). Not market data: the scene's quote
 * board shows real 1950s-60s Bombay scrips under their period names (COPY_REVIEW.md), but every price is invented (a seeded random
 * walk), and the room says so wherever a price shows.
 *
 * Two sources, as in the README: a live feed (ticks; on the board, the top row's scrip off the ticker) and a fetched snapshot (the
 * README's option chain; on the board, the exchange's quotation sheet for the other rows), fetched on a poll.
 * Inputs from evidence.json, through content/bharatterminal.ts: how long a tick is kept (`bt.tick.ttl`, "15–60 s"; the sim keeps
 * each tick for the shortest of that range) and how long a fetched snapshot is kept (`bt.chain.ttl`, "15 s").
 * The rule (`bt.failclosed`): once a price's time runs out and no new one has come, the board shows nothing.
 * "Guess a price" is the contrast the rule forbids: a plausible-looking value, flagged `guessed` every time it is shown.
 *
 * createBoard is the painted board's own layer: what is chalked up, changed by hand (a clerk wipes a figure with a duster and chalks
 * the new one stroke by stroke), never swapped in an instant; a figure whose time runs out is wiped at once (the rule comes first).
 */
export type SimInput = { tickTtl: number; chainTtl: number; speed?: number; seed?: number };
export type Mode = 'blank' | 'guess';
export type Source = 'feed' | 'chain' | 'label';
/** `until`: the sim time this value's source stops vouching for it (Infinity: a label, or a guess, which nothing vouches for) */
export type Tile = { name: string; text: string | null; guessed: boolean; up?: boolean; row: number; col: number; left: number; until: number; source: Source };
export type Tick = { id: number; t: number; price: number };

/** README seconds per second on screen. */
export const SPEED = 6;
/** The session's clock at the sim's start (10.30 in the morning); times are written like "10.45", no seconds. */
export const OPEN = 10 * 3600 + 30 * 60;
/** The board's scrips, in the chalked short names of the period (real companies then and now; COPY_REVIEW.md lists each with its
 *  sources). `prev`: yesterday's close, invented. The first comes off the ticker (the feed), the rest off the exchange's sheet. */
export const SCRIPS = [
  { name: 'TISCO', prev: 212.5 }, { name: 'BOM. DYEING', prev: 487.25 }, { name: 'A.C.C.', prev: 268 },
  { name: 'TATA POWER', prev: 148.75 }, { name: 'BOM. BURMAH', prev: 331.5 }, { name: 'MAHINDRA', prev: 96.25 },
] as const;
/** The board's columns after the scrip's painted name. */
export const COLS = [{ col: 2, name: 'PREV' }, { col: 3, name: 'LAST' }, { col: 4, name: 'CHANGE' }, { col: 5, name: 'AT' }] as const;
const TICK_EVERY = 0.5, LIMITED_FOR = 4, POLL = 0.25; // a tick every 0.5 s; the sheet fetched at a quarter of its time; refused for 4 s
const STEP = 0.25; // prices move in quarter rupees (25 naye paise)

/** "15–60 s" -> [15, 60]; "15 s" -> [15, 15]. Reads the README cell as it is quoted. */
export function seconds(cell: string): [number, number] {
  const m = cell.match(/(\d+(?:\.\d+)?)\s*(?:[–-]\s*(\d+(?:\.\d+)?))?\s*s\b/);
  if (!m) throw new Error(`bharatterminal-sim: no seconds in "${cell}"`);
  const a = +m[1], b = m[2] ? +m[2] : a; return [a, b];
}

// one formatter per precision (toLocaleString with options builds a new one on every call: too slow for every frame)
const NF = new Map<number, Intl.NumberFormat>();
export const fmt = (v: number, dp = 2) => { let f = NF.get(dp); if (!f) NF.set(dp, (f = new Intl.NumberFormat('en-IN', { minimumFractionDigits: dp, maximumFractionDigits: dp }))); return f.format(v); };
/** A time of day as the board writes it: "10.45" (hours.minutes, no seconds, no leading zero). */
export const clock = (secs: number) => { const s = Math.floor(secs) % 86400; return `${Math.floor(s / 3600)}.${String(Math.floor(s / 60) % 60).padStart(2, '0')}`; };
/** A change as chalked: +2.25 or −0.75; unchanged (LAST equals PREV) a plain dash, in neither colour. */
export const signed = (d: number) => (d ? `${d > 0 ? '+' : '−'}${fmt(Math.abs(d))}` : '—');
/** Rise (true), fall (false) or unchanged (undefined: neutral chalk). */
const dir = (p: number | null, prev: number) => (p === null || p === prev ? undefined : p > prev);

export function createSim(inp: SimInput) {
  const speed = inp.speed ?? SPEED, tickTtl = inp.tickTtl / speed, chainTtl = inp.chainTtl / speed;
  let seed = (inp.seed ?? 5) >>> 0;
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // the invented market keeps moving whether or not the terminal can see it: now and then one scrip trades at a new price
  const truth = SCRIPS.map((s) => s.prev + STEP * Math.round((rnd() - 0.5) * 8)), traded = SCRIPS.map(() => -rnd() * 900 / speed);
  let t = 0, nextTrade = 1 + rnd() * 2, nextTick = 0, nextPoll = 0, n = 0;
  let feed: 'live' | 'cut' = 'live', mode: Mode = 'blank', limitedUntil = -1, cutAt = -1e9, backAt = -1e9;
  const ticks: Tick[] = [];
  type Sheet = { at: number; rows: { price: number; traded: number }[] };
  let sheet: Sheet | null = null; const polls: { t: number; ok: boolean }[] = [];

  const trade = () => { const i = rnd() < 0.3 ? 0 : 1 + Math.floor(rnd() * (SCRIPS.length - 1)), d = STEP * (1 + Math.floor(rnd() * 4)) * (rnd() < 0.5 ? -1 : 1);
    truth[i] = Math.max(STEP * 4, truth[i] + d); traded[i] = t; };

  function advance(to: number) {
    const h = 1 / 60;
    while (t < to) {
      const dt = Math.min(h, to - t); t += dt;
      if (t >= nextTrade) { trade(); nextTrade = t + 2.5 + rnd() * 2.5; }
      if (t >= nextTick) { nextTick += TICK_EVERY; if (feed === 'live') { ticks.push({ id: n++, t, price: truth[0] }); if (ticks.length > 60) ticks.shift(); } }
      // the sheet is fetched before its time runs out; a refused fetch leaves the last sheet to run out
      if (t >= nextPoll) { nextPoll = t + chainTtl * POLL; const ok = t >= limitedUntil; polls.push({ t, ok }); if (polls.length > 40) polls.shift();
        if (ok) sheet = { at: t, rows: truth.map((price, i) => ({ price, traded: traded[i] })) }; }
    }
  }

  /** The latest tick still inside its time, or null. */
  const liveTick = () => { const k = ticks.at(-1); return k && t - k.t <= tickTtl ? k : null; };
  const sheetLive = () => !!sheet && t - sheet.at <= chainTtl;
  /** The tick that first brought the latest tick's price (when that price came off the ticker). */
  const since = () => { const k = ticks.at(-1); if (!k) return null; let f = k; for (let i = ticks.length - 1; i >= 0 && ticks[i].price === k.price; i--) f = ticks[i]; return f; };
  // a guess: the last price, carried on along its last move and a drift; looks plausible, is not data
  const guess = (last: number, i: number) => Math.max(STEP, last + STEP * Math.round(Math.sin(t * 0.7 + i * 1.9) * 3));

  function tiles(): Tile[] {
    const out: Tile[] = [];
    const add = (row: number, col: number, name: string, text: string | null, guessed: boolean, left: number, until: number, source: Source, up?: boolean) =>
      out.push({ row, col, name, text, guessed: text !== null && guessed, left, until: text === null ? -Infinity : guessed ? Infinity : until, source, up });
    const sess = (st: number) => clock(OPEN + st * speed);
    // the top row off the ticker
    { const k = liveTick(), f = since(), left = k ? 1 - (t - k.t) / tickTtl : 0, until = k ? k.t + tickTtl : -Infinity;
      const g = !k && mode === 'guess' && ticks.length > 0, p = k ? k.price : g ? guess(ticks.at(-1)!.price, 0) : null, prev = SCRIPS[0].prev;
      add(0, 2, 'PREV', fmt(prev), false, 1, Infinity, 'label');
      add(0, 3, 'LAST', p === null ? null : fmt(p), g, left, until, 'feed', dir(p, prev));
      add(0, 4, 'CHANGE', p === null ? null : signed(p - prev), g, left, until, 'feed', dir(p, prev));
      add(0, 5, 'AT', k && f ? sess(f.t) : g ? sess(t) : null, g, left, until, 'feed'); }
    // the other rows off the sheet
    const live = sheetLive(), left = live && sheet ? 1 - (t - sheet.at) / chainTtl : 0, until = live && sheet ? sheet.at + chainTtl : -Infinity, g = !live && mode === 'guess' && !!sheet;
    for (let i = 1; i < SCRIPS.length; i++) {
      const r = sheet?.rows[i], p = live && r ? r.price : g && r ? guess(r.price, i) : null, prev = SCRIPS[i].prev;
      add(i, 2, 'PREV', fmt(prev), false, 1, Infinity, 'label');
      add(i, 3, 'LAST', p === null ? null : fmt(p), g, left, until, 'chain', dir(p, prev));
      add(i, 4, 'CHANGE', p === null ? null : signed(p - prev), g, left, until, 'chain', dir(p, prev));
      add(i, 5, 'AT', live && r ? sess(r.traded) : g ? sess(t) : null, g, left, until, 'chain');
    }
    return out;
  }

  return {
    get t() { return t; },
    tickTtl, chainTtl, speed,
    set(o: { feed?: 'live' | 'cut'; mode?: Mode }) {
      if (o.feed && o.feed !== feed) { feed = o.feed; if (feed === 'cut') cutAt = t; else { backAt = t; nextTick = t; } }
      if (o.mode) mode = o.mode;
    },
    /** The exchange refuses fetches for a while (`bt.ratelimit`). */
    rateLimit() { limitedUntil = t + LIMITED_FOR; },
    advance,
    view() {
      const ts = tiles(), k = liveTick();
      return {
        t, session: OPEN + t * speed, feed, mode, limited: t < limitedUntil, refused: t < limitedUntil || !polls.at(-1)?.ok, limitedLeft: Math.max(0, limitedUntil - t),
        spotExpired: !k, chainExpired: !sheetLive(), sinceCut: t - cutAt, sinceBack: t - backAt,
        tiles: ts, blanks: ts.filter((x) => x.text === null).length, guesses: ts.filter((x) => x.guessed).length,
        tape: ticks.slice(-14).map((x) => ({ ...x, left: Math.max(0, 1 - (t - x.t) / tickTtl) })),
        chainAge: sheet ? (t - sheet.at) / chainTtl : 1, polls: polls.slice(-6).map((p) => ({ ...p, age: t - p.t })),
        // for the reveal: the store drawers (live slips kept, history lines written)
        kept: ticks.filter((x) => t - x.t <= tickTtl).length, history: Math.floor(t * speed / 60),
      };
    },
    /** For tests: every tick so far (the only source of a feed price), and the invented truth. */
    ticks: () => [...ticks], truth: () => [...truth],
  };
}

/** How long a figure takes to chalk (s): 0.6 s, a little longer for a longer figure, at most 1 s. */
export const chalkTime = (s: string) => Math.min(1, 0.6 + 0.06 * Math.max(0, s.length - 3));
export const WIPE = 0.7, FADE = 0.25;
/** The one board clerk (an exchange employee) on his rolling ladder, and where it stands: 2, between LAST and CHANGE, for both; 3, at the
 *  right end, for AT (and to rest); 1.5, left of LAST, one end of a sweep. PREV is yesterday's close, painted up before the session.
 *  One of his hands never leaves the rail, so the other reaches less than half his height: REACH is where the ladder stands while his
 *  chalk is at a figure's left end and at its right end, and it rolls from one to the other as he writes or dusts. */
export const LADDERS = [{ slot: 2, cols: [3, 4] }, { slot: 3, cols: [5] }] as const;
/** He brings a figure up to date by hand only now and then, as boards were (the busiest prices rewritten every half hour or so):
 *  one figure, then a rest of 20-40 s. A figure that has gone blank (its time ran out) he chalks again as soon as he can. */
export const PACE: [number, number] = [20, 40];
export const REACH: Record<number, [number, number]> = { 3: [1.717, 1.987], 4: [2, 2.31], 5: [2.71, 2.927] };
const CLIMB = 0.38, WALK = 0.52; // ladder shares a second (at most 0.9 of his height); stands a second along the rail (1.3 heights: lib/pace HURRY). He rides, so both at once
/** A row whose time has run out goes in one pass of the duster, from one end to the other (s; 1.36 of his heights a second, lib/pace HURRY);
 *  each column's share of the way. */
export const SWEEP = 2.6; const ENDS = [1.5, 3], SPAN: Record<number, [number, number]> = { 3: [0, 0.31], 4: [0.41, 0.72], 5: [0.75, 1] };
/** The shares of a pass at which the duster touches the row's first figure and leaves its last one. The ladder rolls up to the row first
 *  (a figure is never touched before its time has run out), the hand trails a little, then runs ahead: done before the ladder stands. */
const DUST = { left: [0.19, 0.825], right: [0.1, 0.777] }, WAIT = 1.8; // (WAIT: no fetch or tick came when one was due, s before the time runs out)
/** How far along the row his duster is at share p of a pass. */
export const dusted = (p: number, dir: 1 | -1) => { const [a, z] = dir > 0 ? DUST.right : DUST.left; return Math.max(0, Math.min(1, (p - a) / (z - a))); };

export type BoardTile = {
  /** what is chalked up now (null: blank or a haze); for a guess, its GUESSED stamp shows with it */
  shown: string | null; guessed: boolean; up?: boolean;
  /** the hand's work on it: wiping the old figure (`was`, fading under the duster), chalking the new (`p` 0..1), or a quick crossfade */
  job: null | { kind: 'wipe' | 'chalk' | 'fade'; p: number; was: string | null; to: string | null; guessed: boolean; up?: boolean; dur: number; /** which way the duster goes (1 to our right) */ dir?: 1 | -1 };
  /** until when what is shown is vouched for (sim time) */
  until: number; wiped: number;
};
/** The clerk: at ladder `pos` (a slot index; between two while he walks the floor), `up` the share of the ladder he has climbed. */
export type Clerk = { pos: number; up: number; tile: number; at: number; walked: number; rest: number; routine: boolean; /** the pass he is making */ sweep?: { row: number; p: number; dir: 1 | -1; tiles: number[] } | null; /** which way the ladder is rolling (0 standing) */ going?: number };

/**
 * The painted board's state, stepped with the sim's view each frame. Rules: a figure changes only by hand, one figure at a time (one
 * clerk), wiped and then chalked over 0.6-1 s; reduced motion crossfades instead. Nothing leaves the board on its own: a figure stays
 * up until the clerk wipes it. While its source still vouches for the tile it may lag the latest price (as hand-kept boards did);
 * once its time has run out (or it is a guess and guessing is off) it is his first job, wiped by hand and left blank, never chalked
 * again from a stale source. Price changes are brought up one every 20-40 s; run-out figures and blanks come first.
 * The figures of a row always fit: CHANGE is worked out from the LAST that is up on the board (never from a newer price), and it is
 * wiped before LAST is touched, so PREV, LAST and CHANGE never stand together and disagree.
 */
export function createBoard(tiles: Tile[], rm = false, feet: readonly number[] = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7], seed = 3) {
  // it starts as the sim stands: the board painted up before the visitor arrives
  const B: BoardTile[] = tiles.map((x) => ({ shown: x.text, guessed: x.guessed, up: x.up, job: null, until: x.until, wiped: -1e9 }));
  const clerk: Clerk = { pos: LADDERS[1].slot, up: feet[3], tile: -1, at: 0, walked: 0, rest: 0, routine: false };
  let s0 = seed >>> 0; const rnd = () => { s0 = (Math.imul(s0, 1664525) + 1013904223) >>> 0; return s0 / 4294967296; };
  const log: { t: number; tile: number; kind: 'wipe' | 'chalk' | 'fade'; routine: boolean }[] = [];
  const at = (row: number, col: number) => tiles.findIndex((x) => x.row === row && x.col === col), mate = tiles.map((x) => (x.col === 3 ? at(x.row, 4) : -1)), lastOf = tiles.map((x) => (x.col === 4 ? at(x.row, 3) : -1)), prevOf = tiles.map((x) => (x.col === 4 ? at(x.row, 2) : -1));
  let last = -1, nextFade = 0, then = -1; // (then: the LAST to change once its old CHANGE is off the board)
  const slotOf = (col: number) => LADDERS.find((l) => (l.cols as readonly number[]).includes(col))?.slot ?? LADDERS[0].slot;
  /** `refused`: the exchange refuses the fetches, so the sheet's rows will run out: he goes there at once. */
  function step(sim: Tile[], t: number, reduced = rm, refused = false) {
    const view = sim.map((v, i): Tile => { const l = lastOf[i]; if (l < 0) return v; const b = B[l]; if (b.shown === null || b.job) return { ...v, text: null, guessed: false, until: Infinity, up: undefined };
      const num = (x: string | null) => Number((x ?? '').replace(/,/g, '')), p = num(b.shown), prev = num(sim[prevOf[i]].text); return { ...v, text: signed(p - prev), guessed: b.guessed, until: b.until, up: dir(p, prev) }; });
    const old = (i: number) => mate[i] >= 0 && B[mate[i]].shown !== null; // (its CHANGE still stands beside it)
    const dt = last < 0 ? 0 : Math.max(0, Math.min(0.25, t - last)); last = t;
    if (!clerk.rest) clerk.rest = t + PACE[0] * rnd();
    view.forEach((v, i) => {
      const b = B[i];
      // the source still vouches for this tile: what is up may stay (even if the latest price has moved on since)
      if (b.shown !== null && v.text !== null && !v.guessed && !b.guessed && v.source === view[i].source) b.until = Math.max(b.until, v.until);
      if (v.text === b.shown && v.guessed === b.guessed) { b.until = v.until; b.up = v.up; }
    });
    // run out: up past its time, or a guess with guessing off; it stays until wiped by hand, and wiping it comes first
    const expired = (i: number) => B[i].shown !== null && (t > B[i].until || (B[i].guessed && !view[i].guessed));
    const blank = (i: number) => view[i].text !== null && B[i].shown === null, stale = (i: number) => view[i].text !== null && B[i].shown !== null && !(view[i].text === B[i].shown && view[i].guessed === B[i].guessed);
    // a guess must show as guessed, and guessing switched on or off changes a figure at once: those are urgent too
    const urgent = (i: number) => expired(i) || blank(i) || (stale(i) && view[i].guessed !== B[i].guessed);
    // (a figure he is already chalking may be finished though the price has moved on meanwhile, as long as its source still vouches for the tile)
    const lags = (i: number) => { const j = B[i].job, v = view[i]; return !!j && j.kind === 'chalk' && j.to !== null && !j.guessed && v.text !== null && !v.guessed && v.col !== 4; };
    const wants = (i: number) => expired(i) || blank(i) || stale(i);
    // reduced motion: a quick crossfade in place, one figure at a time, at the same pace
    if (reduced) {
      if (!B.some((b) => b.job)) { const pick = then >= 0 ? then : view.findIndex((_, i) => urgent(i)); let i = pick >= 0 ? pick : t >= nextFade ? view.findIndex((_, k) => wants(k)) : -1;
        if (i >= 0 && old(i)) { const m = mate[i], b = B[m]; then = i; b.job = { kind: 'fade', p: 0, was: b.shown, to: null, guessed: b.guessed, up: b.up, dur: FADE }; log.push({ t, tile: m, kind: 'fade', routine: pick < 0 }); if (pick < 0) nextFade = t + PACE[0] + (PACE[1] - PACE[0]) * rnd(); i = -1; } else then = -1;
        if (i >= 0) { const v = view[i], b = B[i]; b.job = { kind: 'fade', p: 0, was: b.shown, to: v.text, guessed: v.guessed, up: v.up, dur: FADE }; log.push({ t, tile: i, kind: 'fade', routine: pick < 0 }); if (pick < 0) nextFade = t + PACE[0] + (PACE[1] - PACE[0]) * rnd(); } }
    } else if (clerk.sweep) {
      // one pass: the ladder rolls from end to end and every figure it passes goes under the duster
      const c = clerk, w = clerk.sweep, touch = (w.dir > 0 ? DUST.right : DUST.left)[0], ready = w.tiles.length > 0 || view.some((v, k) => v.row === w.row && SPAN[v.col] && expired(k)); w.p = Math.min(ready ? 1 : touch, w.p + dt / SWEEP);
      // (the duster comes down on what has run out by now; if a new price came in the meantime, he lets it be)
      if (!w.tiles.length && w.p >= touch) { w.tiles = view.flatMap((q, k) => (q.row === w.row && SPAN[q.col] && !B[k].job && expired(k) ? [k] : [])); for (const k of w.tiles) { const q = B[k]; q.job = { kind: 'wipe', p: 0, was: q.shown, to: null, guessed: q.guessed, up: q.up, dur: SWEEP, dir: w.dir }; log.push({ t, tile: k, kind: 'wipe', routine: false }); } }
      if (!w.tiles.length && !ready && !view.some((v, k) => v.row === w.row && v.col === 3 && B[k].shown !== null && B[k].until - t < WAIT)) { c.sweep = null; c.tile = -1; return; }
      c.pos = ENDS[0] + (ENDS[1] - ENDS[0]) * (w.dir > 0 ? w.p : 1 - w.p); c.going = w.dir;
      for (const i of w.tiles) { const b = B[i], [a, z] = SPAN[view[i].col], at = w.dir > 0 ? dusted(w.p, 1) : 1 - dusted(w.p, -1); if (!b.job) continue; b.job.p = Math.max(0, Math.min(1, w.dir > 0 ? (at - a) / (z - a) : (z - at) / (z - a))); if (b.job.p >= 1) { b.shown = null; b.wiped = t; b.job = null; } }
      if (w.p >= 1) { c.sweep = null; c.tile = -1; }
    } else {
      const c = clerk; c.going = 0;
      // what he is putting up has changed on the way (or run out): he leaves it (blank rather than stale) and takes the next
      if (c.tile >= 0) { const b = B[c.tile], j = b.job, v = view[c.tile];
        if (!j) { if (!wants(c.tile)) c.tile = -1; }
        // (a figure half chalked when its source changes is dusted off by hand too, never dropped)
        else if ((j.to !== v.text || j.guessed !== v.guessed) && !lags(c.tile)) { if (j.kind === 'chalk') b.job = { kind: 'wipe', p: 1 - j.p, was: j.to, to: v.text, guessed: v.guessed, up: v.up, dur: WIPE, dir: -1 }; else { j.to = v.text; j.guessed = v.guessed; j.up = v.up; } } }
      // a row that has run out, or that will because nothing new comes: it goes before anything else, as soon as the stroke in his hand is done
      const soon = (i: number) => view[i].col === 3 && B[i].shown !== null && !B[i].guessed && (expired(i) || B[i].until - t < WAIT || (refused && view[i].source === 'chain')), run = view.some((v, i) => soon(i)) ? view.flatMap((v, i) => (soon(i) ? [i] : [])) : [];
      // he starts from whichever end lets him touch the row first; when both do, from the right one, where he waits clear of the figures
      let due = -1, from: 1 | -1 = -1, spare = Infinity;
      if (run.length) { let best = Infinity; for (const i of run) for (const dir of [-1, 1] as const) { const there = Math.max(Math.abs(c.pos - ENDS[dir > 0 ? 0 : 1]) / WALK, Math.abs(feet[view[i].row] - c.up) / CLIMB) + (dir > 0 ? DUST.right : DUST.left)[0] * SWEEP, when = Math.max(there, B[i].until - t) + (dir > 0 ? 0.15 : 0) + there * 0.01; if (when < best) { best = when; due = i; from = dir; spare = B[i].until - t - there; } } }
      // (a figure just dusted he still chalks, if that leaves him time to be there)
      if (run.length && c.tile >= 0 && !B[c.tile].job && (then >= 0 || B[c.tile].shown !== null || view[c.tile].text === null || spare + 0.15 < chalkTime(view[c.tile].text!))) { c.tile = -1; then = -1; }
      if (c.tile >= 0) due = -1;
      if (c.tile < 0 && !run.length) {
        // blanks first (nearest), then, once his rest is over, the next figure to bring up to date
        let best = -1, d = Infinity, isRoutine = false;
        const here = (i: number) => Math.abs(slotOf(view[i].col) - c.pos) * 3 + Math.abs(feet[view[i].row] - c.up) * 4;
        view.forEach((v, i) => { if (!LADDERS.some((l) => (l.cols as readonly number[]).includes(v.col)) || B[i].job || !urgent(i)) return; const dd = here(i); if (dd < d) { d = dd; best = i; } });
        if (best < 0 && t >= c.rest) view.forEach((v, i) => { if (!LADDERS.some((l) => (l.cols as readonly number[]).includes(v.col)) || B[i].job || !wants(i)) return; const dd = here(i) - (B[i].until - t < 1 ? 10 : 0); if (dd < d) { d = dd; best = i; isRoutine = true; } });
        if (best >= 0) { c.tile = best; c.at = t; c.routine = isRoutine; }
      }
      const go = c.tile >= 0 ? c.tile : due;
      // (his work done, he rolls back to the right end, clear of the figures)
      if (go < 0) { const far = LADDERS[1].slot - c.pos, m = Math.min(Math.abs(far), WALK * dt); if (m > 1e-4) { c.pos += Math.sign(far) * m; c.walked += m; c.going = Math.sign(far); } }
      else {
        const i = go, b = B[i], v = view[i], foot = feet[v.row], row = view.flatMap((q, k) => (q.row === v.row && SPAN[q.col] && !B[k].job && expired(k) ? [k] : [])), pass = due >= 0 || row.length > 1, way: 1 | -1 = due >= 0 ? from : Math.abs(c.pos - ENDS[0]) < Math.abs(c.pos - ENDS[1]) ? 1 : -1;
        // the ladder rolls along its rail and he climbs as it goes; for a pass he starts from the nearer end
        // (a figure is dusted from its right end to its left, then chalked from its left end to its right)
        // (from the right end, where he rests clear of the figures, he climbs first and sets off so as to be up when he is there)
        const end = way > 0 ? ENDS[0] : ENDS[1], old0 = c.tile >= 0 && !b.job && old(i) ? mate[i] : i, slot = pass ? end : b.job ? c.pos : REACH[view[old0].col][B[old0].shown !== null ? 1 : 0], far = slot - c.pos, rise = foot - c.up;
        if (Math.abs(far) > 1e-3 || Math.abs(rise) > 1e-3) { const hold = !pass && c.pos > ENDS[1] - 1e-3 && Math.abs(rise) / CLIMB > Math.abs(far) / WALK, m = hold ? 0 : Math.min(Math.abs(far), WALK * dt), n = Math.min(Math.abs(rise), CLIMB * dt); c.pos += Math.sign(far) * m; c.walked += m; c.up += Math.sign(rise) * n; c.going = m > 1e-4 ? Math.sign(far) : 0; }
        else if (pass && !b.job) { if (b.until - t <= (way > 0 ? DUST.right : DUST.left)[0] * SWEEP || row.length > 1) c.sweep = { row: v.row, p: 0, dir: way, tiles: [] }; }
        else if (c.tile >= 0 && !b.job && old(i)) { const m = mate[i], q = B[m]; then = i; c.tile = m; q.job = { kind: 'wipe', p: 0, was: q.shown, to: null, guessed: q.guessed, up: q.up, dur: WIPE, dir: -1 }; log.push({ t, tile: m, kind: 'wipe', routine: c.routine }); } // (the old CHANGE comes off first)
        else if (c.tile >= 0 && !b.job && (v.text !== null || b.shown !== null)) {
          b.job = b.shown !== null ? { kind: 'wipe', p: 0, was: b.shown, to: v.text, guessed: v.guessed, up: v.up, dur: WIPE, dir: -1 } : { kind: 'chalk', p: 0, was: null, to: v.text, guessed: v.guessed, up: v.up, dur: chalkTime(v.text ?? '') };
          log.push({ t, tile: i, kind: b.job.kind, routine: c.routine });
        }
      }
    }
    B.forEach((b, i) => {
      const j = b.job; if (!j || clerk.sweep) return;
      if (j.kind !== 'fade' && clerk.tile !== i) { b.job = null; return; }
      j.p = Math.min(1, j.p + dt / j.dur);
      if (j.kind !== 'fade') { const [l, r] = REACH[view[i].col], q = j.kind === 'wipe' ? 1 - j.p : j.p, to = l + (r - l) * q; clerk.going = Math.sign(to - clerk.pos); clerk.walked += Math.abs(to - clerk.pos); clerk.pos = to; }
      if (j.p < 1) return;
      if (j.kind === 'wipe') { b.shown = null; b.wiped = t; b.job = null; if (then >= 0 && mate[then] === i) { clerk.tile = then; then = -1; } return; } // dusted: he chalks it at once (it is a blank now, and he is there)
      b.job = null; if (clerk.tile === i) { clerk.tile = -1; if (clerk.routine) clerk.rest = t + PACE[0] + (PACE[1] - PACE[0]) * rnd(); }
      if (j.to === null) { b.shown = null; b.wiped = t; return; }
      const v = view[i]; if ((v.text === j.to && v.guessed === j.guessed) || (j.kind === 'chalk' && j.to !== null && !j.guessed && v.text !== null && !v.guessed && v.col !== 4)) { b.shown = j.to; b.guessed = j.guessed; b.up = j.up; b.until = v.until; }
    });
  }
  return { tiles: B, clerk, clerks: [clerk], step, log };
}

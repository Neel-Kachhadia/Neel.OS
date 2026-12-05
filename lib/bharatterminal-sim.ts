/**
 * A simulation of how BharatTerminal treats missing data, in display time (seconds on screen). Not market data:
 * the NIFTY path and every option price are invented (a seeded random walk), and the room says so wherever a price shows.
 *
 * Two sources, as in the README: a live NIFTY feed (ticks) and the exchange's option chain (fetched on a poll).
 * Inputs from evidence.json, through content/bharatterminal.ts: how long a tick is kept (`bt.tick.ttl`, "15–60 s"; the sim
 * keeps each tick for the longest of that range) and how long a fetched option chain is kept (`bt.chain.ttl`, "15 s").
 * The rule (`bt.failclosed`): once a price's time runs out and no new one has come, the board shows nothing.
 * "Guess a price" is the contrast the rule forbids: a plausible-looking value, flagged `guessed` every time it is shown.
 */
export type SimInput = { tickTtl: number; chainTtl: number; speed?: number; seed?: number };
export type Mode = 'blank' | 'guess';
export type Tile = { name: string; text: string | null; guessed: boolean; up?: boolean; row: number; col: number; left: number; source: 'feed' | 'chain' | 'label' };
export type Tick = { id: number; t: number; price: number };

/** README seconds per second on screen. */
export const SPEED = 12;
export const OPEN = 9 * 3600 + 15 * 60; // the session opens 09:15:00
export const STRIKES = 4, STEP = 100;
const TICK_EVERY = 0.3, LIMITED_FOR = 4; // a tick every 0.3 s on screen; the exchange refuses fetches for 4 s on screen

/** "15–60 s" -> [15, 60]; "15 s" -> [15, 15]. Reads the README cell as it is quoted. */
export function seconds(cell: string): [number, number] {
  const m = cell.match(/(\d+(?:\.\d+)?)\s*(?:[–-]\s*(\d+(?:\.\d+)?))?\s*s\b/);
  if (!m) throw new Error(`bharatterminal-sim: no seconds in "${cell}"`);
  const a = +m[1], b = m[2] ? +m[2] : a; return [a, b];
}

// one formatter per precision (toLocaleString with options builds a new one on every call: too slow for every frame)
const NF = new Map<number, Intl.NumberFormat>();
export const fmt = (v: number, dp = 2) => { let f = NF.get(dp); if (!f) NF.set(dp, (f = new Intl.NumberFormat('en-IN', { minimumFractionDigits: dp, maximumFractionDigits: dp }))); return f.format(v); };
export const clock = (secs: number) => { const s = Math.floor(secs) % 86400; return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':'); };

export function createSim(inp: SimInput) {
  const speed = inp.speed ?? SPEED, tickTtl = inp.tickTtl / speed, chainTtl = inp.chainTtl / speed;
  let seed = (inp.seed ?? 5) >>> 0;
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // the invented market keeps moving whether or not the terminal can see it
  let t = 0, truth = 22000 + Math.round(rnd() * 400), drift = 0, nextTick = 0, nextPoll = 0, n = 0;
  const open = truth;
  let feed: 'live' | 'cut' = 'live', mode: Mode = 'blank', limitedUntil = -1, cutAt = -1e9, backAt = -1e9;
  const ticks: Tick[] = [];
  let high = open, low = open;
  type Chain = { at: number; spot: number; rows: { k: number; call: number; put: number; civ: number; piv: number }[] };
  let chain: Chain | null = null; const polls: { t: number; ok: boolean }[] = [];

  const walk = (dt: number) => { drift = drift * 0.98 + (rnd() - 0.5) * 0.9; truth = Math.max(1000, truth + drift * dt * speed * 0.6 + (rnd() - 0.5) * 2); };
  // invented option prices from an invented spot: intrinsic value plus a bump of time value near the money
  const price = (spot: number) => { const atm = Math.round(spot / STEP) * STEP, ks = Array.from({ length: STRIKES }, (_, i) => atm + (i - 1) * STEP);
    return ks.map((k) => { const d = (spot - k) / 160, tv = 70 * Math.exp(-d * d) + 8, civ = 12.5 + Math.abs(d) * 0.8, piv = 13.1 + Math.abs(d) * 0.9;
      return { k, call: Math.max(0, spot - k) + tv, put: Math.max(0, k - spot) + tv, civ, piv }; }); };

  function advance(to: number) {
    const h = 1 / 60;
    while (t < to) {
      const dt = Math.min(h, to - t); t += dt; walk(dt);
      if (t >= nextTick) { nextTick += TICK_EVERY; if (feed === 'live') { const p = Math.round(truth * 20) / 20; ticks.push({ id: n++, t, price: p }); high = Math.max(high, p); low = Math.min(low, p); if (ticks.length > 60) ticks.shift(); } }
      // the option chain is polled as its time runs out; a refused poll leaves the old chain to expire
      if (t >= nextPoll) { nextPoll = t + chainTtl; const ok = t >= limitedUntil; polls.push({ t, ok }); if (polls.length > 40) polls.shift(); if (ok) chain = { at: t, spot: truth, rows: price(truth) }; }
    }
  }

  /** The latest tick still inside its time, or null. */
  const liveTick = () => { const k = ticks.at(-1); return k && t - k.t <= tickTtl ? k : null; };
  const chainLive = () => !!chain && t - chain.at <= chainTtl;
  // a guess: the last price, carried on along its last trend; looks plausible, is not data
  const guessSpot = () => { const a = ticks.at(-1), b = ticks.at(-2); if (!a) return open; const slope = b ? (a.price - b.price) / Math.max(1e-3, a.t - b.t) : 0; return Math.round((a.price + slope * Math.min(6, t - a.t) * 0.5) * 20) / 20; };

  function tiles(): Tile[] {
    const out: Tile[] = [], k = liveTick(), spotLeft = k ? 1 - (t - k.t) / tickTtl : 0;
    const spot = k ? k.price : mode === 'guess' && ticks.length ? guessSpot() : null, sg = !k && spot !== null;
    const add = (row: number, col: number, name: string, v: string | null, guessed: boolean, left: number, source: Tile['source'], up?: boolean) => out.push({ row, col, name, text: v, guessed: v !== null && guessed, left, source, up });
    add(0, 0, 'NIFTY', spot === null ? null : fmt(spot), sg, spotLeft, 'feed', spot !== null ? spot >= open : undefined);
    add(0, 1, 'CHANGE', spot === null ? null : `${spot >= open ? '+' : '−'}${fmt(Math.abs(spot - open))}`, sg, spotLeft, 'feed', spot !== null ? spot >= open : undefined);
    add(0, 2, 'HIGH', spot === null ? null : fmt(sg ? Math.max(high, spot) : high), sg, spotLeft, 'feed');
    add(0, 3, 'LOW', spot === null ? null : fmt(sg ? Math.min(low, spot) : low), sg, spotLeft, 'feed');
    add(0, 4, 'OPEN', spot === null ? null : fmt(open), sg, spotLeft, 'feed');
    add(0, 5, 'AS OF', k ? clock(OPEN + k.t * speed) : sg ? clock(OPEN + t * speed) : null, sg, spotLeft, 'feed');
    const live = chainLive(), cLeft = live && chain ? 1 - (t - chain.at) / chainTtl : 0;
    const rows = live && chain ? chain.rows : mode === 'guess' && chain ? price(spot ?? chain.spot) : null, cg = !live && !!rows;
    const ks = (rows ?? chain?.rows ?? price(open)).map((r) => r.k);
    for (let i = 0; i < STRIKES; i++) {
      const r = rows?.[i], row = i + 1;
      add(row, 0, 'STRIKE', fmt(ks[i], 0), false, 1, 'label'); // the row's name: structure, not a price
      add(row, 1, 'CALL', r ? fmt(r.call) : null, cg, cLeft, 'chain');
      add(row, 2, 'PUT', r ? fmt(r.put) : null, cg, cLeft, 'chain');
      add(row, 3, 'CALL IV', r ? `${fmt(r.civ, 1)}%` : null, cg, cLeft, 'chain');
      add(row, 4, 'PUT IV', r ? `${fmt(r.piv, 1)}%` : null, cg, cLeft, 'chain');
      add(row, 5, 'AS OF', live && chain ? clock(OPEN + chain.at * speed) : cg ? clock(OPEN + t * speed) : null, cg, cLeft, 'chain');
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
    /** The exchange refuses option-chain fetches for a while (`bt.ratelimit`). */
    rateLimit() { limitedUntil = t + LIMITED_FOR; },
    advance,
    view() {
      const ts = tiles(), k = liveTick();
      return {
        t, session: OPEN + t * speed, feed, mode, limited: t < limitedUntil, limitedLeft: Math.max(0, limitedUntil - t),
        spotExpired: !k, chainExpired: !chainLive(), sinceCut: t - cutAt, sinceBack: t - backAt,
        tiles: ts, blanks: ts.filter((x) => x.text === null).length, guesses: ts.filter((x) => x.guessed).length,
        tape: ticks.slice(-14).map((x) => ({ ...x, left: Math.max(0, 1 - (t - x.t) / tickTtl) })),
        chainAge: chain ? (t - chain.at) / chainTtl : 1, polls: polls.slice(-6).map((p) => ({ ...p, age: t - p.t })),
        // for the reveal: the store drawers (live slips kept, history lines written)
        kept: ticks.filter((x) => t - x.t <= tickTtl).length, history: Math.floor(t * speed / 60),
      };
    },
    /** For tests: every tick so far (the only source of a feed price), and the invented truth. */
    ticks: () => [...ticks], truth: () => truth,
  };
}

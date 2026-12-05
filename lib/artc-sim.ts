/**
 * A simulation of how ARTC works, in display time (seconds on screen). Not a replay of measured data.
 * Inputs are figures from evidence.json: healthy service times follow the one-hour soak percentiles,
 * a stalled A2 takes the exploratory trial's slowest-1-in-100 time, and copies go out after the trial's hedge delay.
 * Limits from the README design statement: at most 2 active attempts and 3 in total per request.
 */
export type SimInput = { p50: number; p95: number; p99: number; stallMs: number; hedgeMs: number; rateHz?: number; seed?: number };
export type Attempt = { req: number; counter: number; copy: boolean; tSent: number; tArrive: number; tStart?: number; tEnd?: number; state: 'travel' | 'queue' | 'serve' | 'done' | 'cancelled'; tCancel?: number };
type Req = { id: number; t0: number; attempts: Attempt[]; done?: number; tHedge?: number };

/** Milliseconds are drawn on a compressed scale so 1 ms and 154 ms both fit on screen. */
export const display = (ms: number) => 0.25 * Math.sqrt(ms);
export const STAGE = { wire: 1.0, inTube: 0.5, router: 0.25, outTube: 0.6, copyTube: 0.35 };
const CANCEL_LAG = 0.4, MAX_ACTIVE = 2, MAX_TOTAL = 3, COUNTERS = 3;

export function createSim(inp: SimInput) {
  let seed = (inp.seed ?? 7) >>> 0;
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // inverse CDF through the soak percentiles only (flat below the median; nothing invented beyond p99)
  const healthy = () => { const u = rnd() * 0.99; return u < 0.5 ? inp.p50 : u < 0.95 ? inp.p50 + ((inp.p95 - inp.p50) * (u - 0.5)) / 0.45 : inp.p95 + ((inp.p99 - inp.p95) * (u - 0.95)) / 0.04; };
  const rate = inp.rateHz ?? 3;
  const state = { stalled: true, hedging: true };
  const reqs: Req[] = [], queues: Attempt[][] = [[], [], []], serving: (Attempt | null)[] = [null, null, null];
  let t = 0, nextArrival = 0, nextId = 4812 - 40, rr = 0;
  const done: { counter: number; t: number; copy: boolean }[] = [];

  const send = (r: Req, counter: number, copy: boolean, now: number) => {
    const a: Attempt = { req: r.id, counter, copy, tSent: now, tArrive: now + (copy ? STAGE.copyTube : STAGE.outTube), state: 'travel' };
    r.attempts.push(a); return a;
  };
  const active = (r: Req) => r.attempts.filter((a) => a.state === 'travel' || a.state === 'queue' || a.state === 'serve').length;

  function advance(to: number) {
    while (t < to) {
      const dt = Math.min(0.02, to - t); t += dt;
      while (nextArrival <= t) { // round robin across the three counters
        const r: Req = { id: nextId++, t0: nextArrival, attempts: [] };
        const tr = nextArrival + STAGE.wire + STAGE.inTube + STAGE.router;
        const a = send(r, rr++ % COUNTERS, false, tr); r.tHedge = a.tArrive + display(inp.hedgeMs);
        reqs.push(r); nextArrival += (0.6 + rnd() * 0.8) / rate;
      }
      for (const r of reqs) {
        if (r.done === undefined && state.hedging && r.tHedge !== undefined && t >= r.tHedge) {
          if (active(r) < MAX_ACTIVE && r.attempts.length < MAX_TOTAL) {
            const orig = r.attempts[0].counter, alt = [2, 0, 1].filter((c) => c !== orig).sort((x, y) => queues[x].length - queues[y].length)[0];
            send(r, alt, true, t);
          }
          r.tHedge = undefined;
        }
        for (const a of r.attempts) if (a.state === 'travel' && t >= a.tArrive) { a.state = 'queue'; queues[a.counter].push(a); }
      }
      for (let c = 0; c < COUNTERS; c++) {
        const s = serving[c];
        if (s && s.tEnd !== undefined && t >= s.tEnd) {
          const r = reqs.find((x) => x.id === s.req)!;
          if (s.state === 'serve') { s.state = 'done'; if (r.done === undefined) { r.done = t; done.push({ counter: c, t, copy: s.copy }); r.attempts.forEach((o) => { if (o !== s && o.state !== 'done' && o.state !== 'cancelled') o.tCancel = t + CANCEL_LAG; }); } }
          serving[c] = null;
        }
        if (!serving[c]) {
          const a = queues[c].shift();
          if (a) { a.state = 'serve'; a.tStart = t; a.tEnd = t + display(c === 1 && state.stalled ? inp.stallMs : healthy()); serving[c] = a; }
        }
      }
      // best-effort cancellation: losing attempts leave the queue (or the clerk drops them) a moment later
      for (const r of reqs) for (const a of r.attempts) if (a.tCancel !== undefined && t >= a.tCancel && a.state !== 'done' && a.state !== 'cancelled') {
        a.state = 'cancelled'; const q = queues[a.counter], i = q.indexOf(a); if (i >= 0) q.splice(i, 1); if (serving[a.counter] === a) serving[a.counter] = null;
      }
      // forget old requests
      while (reqs.length && reqs[0].done !== undefined && t - reqs[0].done > 3 && reqs[0].attempts.every((a) => a.state === 'done' || a.state === 'cancelled')) reqs.shift();
      while (done.length && t - done[0].t > 0.6) done.shift();
    }
  }

  return {
    state,
    set(s: Partial<typeof state>) { Object.assign(state, s); },
    advance,
    get t() { return t; },
    /** Everything the painters need, as progress values 0..1 along each path. */
    view() {
      const wire: { id: number; p: number }[] = [], inTube: number[] = [], out: { counter: number; p: number; copy: boolean }[] = [];
      for (const r of reqs) {
        const w = (t - r.t0) / STAGE.wire; if (w >= 0 && w < 1) wire.push({ id: r.id, p: w });
        const i = (t - r.t0 - STAGE.wire) / STAGE.inTube; if (i >= 0 && i < 1) inTube.push(i);
        for (const a of r.attempts) if (a.state === 'travel' && t >= a.tSent) out.push({ counter: a.counter, p: (t - a.tSent) / (a.tArrive - a.tSent), copy: a.copy });
      }
      return { wire, inTube, out, queues: queues.map((q, c) => q.length + (serving[c] ? 1 : 0)), copiesWaiting: queues.map((q) => q.filter((a) => a.copy).length), done: done.map((d) => ({ ...d, age: t - d.t })) };
    },
    /** Mean on-screen time to answer over the requests answered in the last 10 s, for tests. */
    recent() { const r = reqs.filter((x) => x.done !== undefined && t - x.done! < 10); return { n: r.length, worst: Math.max(0, ...r.map((x) => x.done! - x.attempts[0].tArrive)) }; },
    reqs,
  };
}

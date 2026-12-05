// InferScale, as a teleprinter room: one machine (the GPU) prints up to four stories at once; a copy desk (the scheduler)
// decides which waiting request gets the next free line. Display time, in seconds.
// Driven by evidence: offers are turned away at each policy's measured rate (25 vs 43 per 240). Queue order follows each policy's rule:
// FIFO serves in arrival order; SA-WDS serves chat first, with bounded aging so batch work never waits forever.
// The machine prints at the same speed under both: the README's measured drop in output is shown as figures, not modelled.
// shortcut: SA-WDS's weighted credits, deadline urgency and decode protection are reduced to "chat first + aging"; upgrade if the scene needs to show them.

export type Policy = 'fifo' | 'sawds';
export type Kind = 'chat' | 'batch';
export type SimInput = { reject: Record<Policy, number> };

const LANES = 4, GAP = 0.62, CHUTE = 0.7, TO_TRAY = 0.55, AGING = 5, QCAP = 14, LINE_RATE = 7;
const JOB: Record<Kind, { prefill: number; lines: number }> = { chat: { prefill: 0.25, lines: 8 }, batch: { prefill: 1.0, lines: 16 } };
const hash = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

type Req = { id: number; kind: Kind; born: number; atDesk: number; lane?: number; start?: number; first?: number; end?: number; reject?: boolean };

export function createSim(inp: SimInput) {
  const s = { policy: 'fifo' as Policy };
  let t = 0, next = 0, n = 0, printed = 0, offered = 0, turned = 0;
  const firsts: { kind: Kind; v: number }[] = [];
  const reqs: Req[] = [], queue: Req[] = [], lanes: (Req | null)[] = Array(LANES).fill(null), done: Req[] = [], tray: Req[] = [];
  const speed = () => LINE_RATE;
  const pick = () => {
    if (!queue.length) return null;
    let i = 0;
    if (s.policy === 'sawds') { const old = queue.findIndex((r) => r.kind === 'batch' && t - r.atDesk > AGING), chat = queue.findIndex((r) => r.kind === 'chat'); i = old >= 0 ? old : chat >= 0 ? chat : 0; }
    return queue.splice(i, 1)[0];
  };
  // one request's progress on its line: prefill (reading the copy in), then printing lines
  const work = (r: Req, now: number) => { const j = JOB[r.kind], el = (now - r.start!) * speed(); const pre = j.prefill * LINE_RATE; return { pre: Math.min(1, el / pre), lines: Math.max(0, Math.min(j.lines, el - pre)) }; };
  function advance(to: number) {
    const h = 1 / 120;
    while (t < to) {
      t = Math.min(to, t + h);
      while (next <= t) { const id = n++, kind: Kind = hash(id, 3) < 0.5 ? 'chat' : 'batch', r: Req = { id, kind, born: next, atDesk: next + CHUTE }; reqs.push(r); next += GAP * (0.6 + 0.8 * hash(id, 7)); }
      for (const r of reqs) if (r.atDesk <= t && r.lane === undefined && !r.reject && !queue.includes(r)) {
        offered++; if (hash(r.id, 11) < inp.reject[s.policy] || queue.length >= QCAP) { r.reject = true; turned++; tray.push(r); } else queue.push(r);
      }
      lanes.forEach((r, l) => {
        if (r) { const w = work(r, t); if (r.first === undefined && w.lines >= 1) { r.first = t; firsts.push({ kind: r.kind, v: t - r.atDesk }); if (firsts.length > 4000) firsts.shift(); } if (w.lines >= JOB[r.kind].lines) { r.end = t; printed += JOB[r.kind].lines; done.push(r); lanes[l] = null; } }
        if (!lanes[l]) { const q = pick(); if (q) { q.lane = l; q.start = t; lanes[l] = q; } }
      });
      // forget what has left the scene
      for (let i = reqs.length - 1; i >= 0; i--) { const r = reqs[i]; if ((r.end !== undefined && t - r.end > 2) || (r.reject && t - r.atDesk > 30)) reqs.splice(i, 1); }
      while (tray.length > 40) tray.shift();
      while (done.length > 400) done.shift();
    }
  }
  return {
    get t() { return t; },
    set(o: Partial<typeof s>) { Object.assign(s, o); },
    advance,
    view() {
      return {
        chute: reqs.filter((r) => r.atDesk > t).map((r) => ({ id: r.id, kind: r.kind, p: 1 - (r.atDesk - t) / CHUTE })),
        toTray: tray.filter((r) => t - r.atDesk < TO_TRAY).map((r) => ({ id: r.id, kind: r.kind, p: (t - r.atDesk) / TO_TRAY })),
        held: tray.filter((r) => t - r.atDesk >= TO_TRAY).length,
        queue: queue.map((r) => ({ id: r.id, kind: r.kind, wait: t - r.atDesk })),
        lanes: lanes.map((r) => (r ? { id: r.id, kind: r.kind, ...work(r, t), total: JOB[r.kind].lines, firstAge: r.first === undefined ? -1 : t - r.first } : null)),
        head: Math.floor(t * speed() * 1.5) % LANES, // the one print head visits each busy line in turn
      };
    },
    /** For tests: time from reaching the desk to the first printed line, per kind; and the share turned away. */
    stats() { return { first: (k: Kind) => firsts.filter((f) => f.kind === k).map((f) => f.v), printed, speed: speed(), turnedAway: offered ? turned / offered : 0 }; },
    reset() { firsts.length = 0; offered = turned = printed = 0; },
  };
}

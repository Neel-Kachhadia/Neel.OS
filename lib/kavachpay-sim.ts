// KavachPay, as the payments hall of a bank. The agent and its two runners bring chits (payment requests) to the teller's cage.
// The mandate sets the agent's limit, and each runner's smaller limit inside it (sub-agent capacity bounded by the parent grant).
// Reserve first (KavachPay's two-phase wall): a chit's amount is held against the limit before it is paid, one chit at a time,
// so chits arriving together can never pass the limit (LIMIT_EXCEEDED). Check, then pay (the double-spend it solves): each chit
// checks what has been paid so far and pays a moment later, so chits arriving together all see the same balance.
// Mechanism only, no figure is modelled: amounts are tenths of the limit, and the limit rolls over a short window so the scene keeps moving.

export const LIMIT = 10, RUNNER_LIMIT = 4, CAP = 3, READY = 4; // a burst waits until no more than READY is used, so it always has room to show something
export type Mode = 'wall' | 'naive';
export type Decision = 'ALLOW' | 'STEP_UP' | 'DENY';
export type Code = 'LIMIT_EXCEEDED' | 'GRANT_REVOKED';
/** scope: which limit refused it, the agent's (the mandate's) or the runner's own (inside it) */
export type Receipt = { id: number; who: number; amount: number; decision: Decision; code?: Code; scope?: 'agent' | 'runner'; t: number };

const WINDOW = 6, WALK = 3.2, PAY = 0.8, CONFIRM = 2.2, FLY = 0.7, EVERY = 3, LINGER = 0.9, BURST = 6, BURST_AMT = 2;
const hash = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

type Chit = { id: number; who: number; amount: number; confirmed?: boolean };
type Visitor = Chit & { born: number; at?: number; until?: number; back?: number };
type Hold = Chit & { payAt: number };
type Paid = Chit & { at: number };

export function createSim() {
  let t = 0, n = 0, next = 0.5, mode: Mode = 'wall', revoked = false, auto = true;
  const visitors: Visitor[] = [], flying: (Chit & { born: number })[] = [], held: Hold[] = [], paid: Paid[] = [], receipts: Receipt[] = [], confirming: (Chit & { until: number })[] = [];
  let lastBurst: { at: number; mode: Mode; allowed: number; denied: number } | null = null, lastStep = -1e9;

  const sum = (xs: Chit[], who?: number) => xs.reduce((a, c) => a + (who === undefined || c.who === who ? c.amount : 0), 0);
  const receipt = (c: Chit, decision: Decision, code?: Code, scope?: 'agent' | 'runner') => { receipts.push({ id: c.id, who: c.who, amount: c.amount, decision, code, scope, t }); if (receipts.length > 400) receipts.shift(); return decision; };

  /** The teller decides one chit, now. Under "reserve first" what is held counts against the limit; under "check, then pay" only what is paid does. */
  function decide(c: Chit): Decision {
    if (revoked) return receipt(c, 'DENY', 'GRANT_REVOKED');
    if (c.amount > CAP && !c.confirmed) { confirming.push({ ...c, until: t + CONFIRM }); lastStep = t; return receipt(c, 'STEP_UP'); }
    const counted = mode === 'wall' ? [...paid, ...held] : paid;
    if (sum(counted) + c.amount > LIMIT) return receipt(c, 'DENY', 'LIMIT_EXCEEDED', 'agent');
    if (c.who > 0 && sum(counted, c.who) + c.amount > RUNNER_LIMIT) return receipt(c, 'DENY', 'LIMIT_EXCEEDED', 'runner');
    held.push({ ...c, payAt: t + PAY });
    return receipt(c, 'ALLOW');
  }

  function advance(to: number) {
    const h = 1 / 60;
    while (t < to) {
      t = Math.min(to, t + h);
      if (!auto) next = Math.max(next, t + 1);
      while (next <= t) { const id = n++, k = id % 5; visitors.push({ id, who: id % 3, amount: k === 4 ? 4 : 1 + (hash(id, 3) < 0.5 ? 0 : 1), born: next }); next += EVERY * (0.6 + 0.8 * hash(id, 7)); }
      for (const v of visitors) if (v.at === undefined && t - v.born >= WALK) { v.at = t; decide(v); v.until = t + LINGER; }
      for (const v of visitors) if (v.until !== undefined && v.back === undefined && t >= v.until) v.back = t;
      for (let i = visitors.length - 1; i >= 0; i--) if (visitors[i].back !== undefined && t - visitors[i].back! > WALK) visitors.splice(i, 1);
      // a burst lands all at once: every chit is decided at the same instant, in the order it arrived
      const landed = flying.filter((f) => t - f.born >= FLY);
      if (landed.length) { let a = 0, d = 0; for (const f of landed) { flying.splice(flying.indexOf(f), 1); if (decide(f) === 'ALLOW') a++; else d++; } lastBurst = { at: t, mode, allowed: a, denied: d }; }
      for (let i = confirming.length - 1; i >= 0; i--) if (t >= confirming[i].until) { const c = confirming.splice(i, 1)[0]; decide({ ...c, confirmed: true }); }
      for (let i = held.length - 1; i >= 0; i--) if (t >= held[i].payAt) { const hd = held.splice(i, 1)[0]; paid.push({ id: hd.id, who: hd.who, amount: hd.amount, at: t }); }
      for (let i = paid.length - 1; i >= 0; i--) if (t - paid[i].at > WINDOW) paid.splice(i, 1);
    }
  }

  return {
    get t() { return t; },
    /** auto: the agent and runners bring chits on their own (off while the room's living cast brings them, lib/cast-kp) */
    set(o: { mode?: Mode; revoked?: boolean; auto?: boolean }) {
      if (o.mode) mode = o.mode;
      if (o.auto !== undefined) auto = o.auto;
      if (o.revoked !== undefined && o.revoked !== revoked) {
        revoked = o.revoked;
        // revoking cascades: every held reservation and every chit waiting for a person is rejected at once
        if (revoked) { for (const c of held.splice(0)) receipt(c, 'DENY', 'GRANT_REVOKED'); for (const c of confirming.splice(0)) receipt(c, 'DENY', 'GRANT_REVOKED'); }
      }
    },
    /** The Attack Lab's burst: both runners push chits through the window at the same moment. */
    /** One chit handed in at the window now, by `who` (0 the agent, 1-2 its runners): decided at once; returns its id. */
    hand(who: number, amount: number) { const id = n++; decide({ id, who, amount }); return id; },
    burst() { for (let i = 0; i < BURST; i++) flying.push({ id: n++, who: 1 + (i % 2), amount: BURST_AMT, born: t }); },
    advance,
    view() {
      const spent = sum(paid);
      return {
        t, mode, revoked, limit: LIMIT, spent, held: sum(held), over: spent > LIMIT, ready: flying.length === 0 && spent + sum(held) <= READY,
        people: visitors.map((v) => ({ id: v.id, who: v.who, amount: v.amount, p: v.back !== undefined ? 1 + (t - v.back) / WALK : v.at !== undefined ? 1 : (t - v.born) / WALK })),
        flying: flying.map((f) => ({ id: f.id, who: f.who, p: (t - f.born) / FLY })),
        heldChits: held.map((c) => ({ id: c.id, who: c.who, amount: c.amount })), paidChits: paid.map((c) => ({ id: c.id, who: c.who, amount: c.amount, age: t - c.at })),
        runners: [1, 2].map((w) => sum(paid, w) + (mode === 'wall' ? sum(held, w) : 0)),
        receipts: receipts.slice(-16), confirming: confirming.length > 0, stepAge: t - lastStep,
        lastBurst: lastBurst && { ...lastBurst, age: t - lastBurst.at },
      };
    },
    /** For tests: every receipt so far, and the most ever paid inside one window. */
    receipts: () => [...receipts],
  };
}

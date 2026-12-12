import { test, expect } from '@playwright/test';
import { createSim, LIMIT, RUNNER_LIMIT, CAP } from '../lib/kavachpay-sim';

// Paid inside the rolling window never passes the limit under "reserve first", however the chits arrive.
test('reserve first: a burst never passes the limit or a runner\'s limit; the rest are refused LIMIT_EXCEEDED', () => {
  const s = createSim(); s.advance(20);
  for (let i = 0; i < 12; i++) { if (i % 2) while (!s.view().ready) s.advance(s.t + 0.25); s.burst(); s.advance(s.t + 1.5); const v = s.view(); expect(v.spent + v.held).toBeLessThanOrEqual(LIMIT); v.runners.forEach((r) => expect(r).toBeLessThanOrEqual(RUNNER_LIMIT)); expect(v.over).toBe(false); }
  expect(s.receipts().some((r) => r.code === 'LIMIT_EXCEEDED')).toBe(true);
});

test('check, then pay: the same burst overdraws, because every chit saw the same balance', () => {
  const s = createSim(); s.advance(20); s.set({ mode: 'naive' }); while (!s.view().ready) s.advance(s.t + 0.25); s.burst(); s.advance(s.t + 2);
  const v = s.view(); expect(v.over).toBe(true); expect(v.lastBurst!.allowed).toBeGreaterThan(v.lastBurst!.denied);
});

test('revoking cascades: held reservations are released and every later chit is refused GRANT_REVOKED', () => {
  const s = createSim(); s.advance(20); s.burst(); s.advance(s.t + 0.75); // landed, still held
  s.set({ revoked: true }); expect(s.view().held).toBe(0);
  const from = s.receipts().length; s.advance(s.t + 30); s.burst(); s.advance(s.t + 2);
  const later = s.receipts().slice(from); expect(later.length).toBeGreaterThan(5);
  for (const r of later) expect(r).toMatchObject({ decision: 'DENY', code: 'GRANT_REVOKED' });
});

test('over the cap: STEP_UP first, then a person confirms and the teller decides; every decision has a receipt', () => {
  const s = createSim(); s.advance(120);
  const rs = s.receipts(), big = rs.filter((r) => r.amount > CAP);
  expect(big.some((r) => r.decision === 'STEP_UP')).toBe(true);
  for (const r of big.filter((x) => x.decision === 'STEP_UP' && x.t < 110)) expect(big.some((x) => x.id === r.id && x.decision !== 'STEP_UP')).toBe(true);
  expect(rs.every((r) => r.decision !== 'DENY' || r.code)).toBe(true);
  expect(s.view().over).toBe(false); // the ordinary flow stays inside the limit
});

// the living room's queue (lib/cast-kp): one chit handed in by a person, decided at once; with the queue in, the sim's own stream stops
test('a chit handed in: under the cap paid, over it a person confirms first; refused at the runner\'s own limit or the mandate\'s, named so; revoked refused', () => {
  const s = createSim(); s.set({ auto: false }); s.advance(30); // (anything from the warm-up rolls out of the window)
  const last = (id: number) => s.receipts().filter((r) => r.id === id).at(-1)!;
  const a = s.hand(1, 2); expect(last(a).decision).toBe('ALLOW');
  const b = s.hand(0, CAP + 1); expect(last(b).decision).toBe('STEP_UP'); s.advance(s.t + 3); expect(last(b).decision).toBe('ALLOW');
  const c = s.hand(1, 3); expect(last(c)).toMatchObject({ decision: 'DENY', code: 'LIMIT_EXCEEDED', scope: 'runner' }); // 2 + 3 > the runner's 4
  const d = s.hand(2, 3); expect(last(d).decision).toBe('ALLOW');                                                      // 2 + 4 + 3 = 9 of 10
  const e = s.hand(0, 2); expect(last(e)).toMatchObject({ decision: 'DENY', code: 'LIMIT_EXCEEDED', scope: 'agent' });  // 11 > 10
  s.set({ revoked: true }); const f = s.hand(1, 1); expect(last(f)).toMatchObject({ decision: 'DENY', code: 'GRANT_REVOKED' });
  // the stream: none of the agent's own walks while the queue brings the chits
  s.set({ revoked: false }); s.advance(s.t + 30); expect(s.view().people).toHaveLength(0);
});

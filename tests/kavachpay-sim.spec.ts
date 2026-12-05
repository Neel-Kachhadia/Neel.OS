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

// KavachPay's event: two payments reach one mandate at the same moment. Each must reserve its amount against the limit before it is paid,
// one at a time, so together they can never pass it; a revoked mandate refuses both. The amounts are invented, the rule is the project's
// two-phase wall (LIMIT_EXCEEDED) and its revocation (GRANT_REVOKED).
export const LIMIT = 1000, STEP = 100, ASKS = [600, 600];
export type Fate = { amount: number; ok: boolean; why?: 'limit' | 'revoked' };
export function send(revoked: boolean): Fate[] {
  let reserved = 0;
  return ASKS.map((amount) => { if (revoked) return { amount, ok: false, why: 'revoked' }; if (reserved + amount > LIMIT) return { amount, ok: false, why: 'limit' }; reserved += amount; return { amount, ok: true }; });
}
export const spent = (f: Fate[]) => f.reduce((a, x) => a + (x.ok ? x.amount : 0), 0);

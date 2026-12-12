import { test, expect } from '@playwright/test';
import { createSim, plan, verify, spoil, RULES, FLOORS, floorOf } from '../lib/fleetright-sim';

const p = (xs: number[], q: number) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length * q)] : 0; };

test('the planner\'s plans pass the inspector for every crowd, with or without a floor closed', () => {
  for (const out of [null, ...Array(FLOORS).keys()]) for (let need = 1; need <= 12; need++) {
    const pl = plan(need, out), v = verify(pl, need, out);
    expect(v, `need ${need}, floor ${out} out`).toEqual({ beds: true, n1: true, wings: true });
    expect(pl.some((on, i) => on && floorOf(i) === out)).toBe(false);
    // just enough: one room fewer breaks a rule
    const fewer = [...pl]; fewer[fewer.lastIndexOf(true)] = false;
    expect(Object.values(verify(fewer, need, out)).every(Boolean), `need ${need}: one fewer room still passes`).toBe(false);
  }
});

test('each spoiled plan breaks the rule it was spoiled in, and is refused', () => {
  for (const out of [null, 2]) for (const need of [2, 6, 12]) for (const r of RULES) expect(verify(spoil(plan(need, out), r, need, out), need, out)[r], `${r}, need ${need}`).toBe(false);
});

test('a refused plan is never applied; closing a floor rehouses its guests; a jump in the crowd waits only for rooms to open', () => {
  const s = createSim(); s.set({ load: 0.4 }); s.advance(60);
  const before = s.view().plan; s.spoil(); s.advance(61);
  expect(s.view().plan).toEqual(before); expect(s.view().verdict.bad).not.toBeNull();
  // steady crowd: nobody waits long
  s.reset(); s.advance(160); expect(p(s.stats().waits, 0.95)).toBeLessThan(0.5);
  // close floor 3 under load: the spare on the other floors takes its guests at once
  s.set({ load: 0.8 }); s.advance(260); s.set({ out: 2 }); const q0 = s.view().queue.length; s.advance(260.2);
  expect(s.view().queue.length).toBeLessThanOrEqual(q0); expect(s.view().rooms.filter((r, i) => floorOf(i) === 2).every((r) => r.state === 'out' && r.guests.every((g) => !g))).toBe(true);
  s.reset(); s.advance(380); expect(p(s.stats().waits, 0.95)).toBeLessThan(0.5);
  // the crowd jumps: some wait while rooms open, then it settles
  s.set({ out: null, load: 0.1 }); s.advance(500); s.reset(); s.set({ load: 1 }); s.advance(520);
  expect(Math.max(...s.stats().waits)).toBeGreaterThan(0.5); s.reset(); s.advance(640); expect(p(s.stats().waits, 0.95)).toBeLessThan(0.5);
});

// the living room's desk (lib/cast-fr): a traveller checks in; a key from the board if there is one, else exactly the rooms he needs
test('a traveller at the desk: a key while the board has one (the plan stands); with the board empty the desk opens only what one more guest needs, the inspector passing it', () => {
  const s = createSim(); s.set({ load: 0.3 }); s.advance(60);
  let sawKey = false, sawOpen = false;
  for (let i = 0; i < 12; i++) {
    const v0 = s.view(), plan0 = v0.plan.join(), r = s.book(), v1 = s.view();
    if (v0.keys > 0) { expect(r).toEqual({ key: true, opened: 0 }); expect(v1.plan.join()).toBe(plan0); expect(v1.keys).toBe(v0.keys - 1); sawKey = true; }
    else { expect(r.key).toBe(false); expect(r.passed).toBe(true); expect(r.opened).toBeGreaterThan(0);
      // only what is needed: the plan is the planner's fewest rooms for the guests now expected, and it has a key to give
      expect(v1.plan.join()).toBe(plan(v1.need, null).join()); expect(v1.plan.filter(Boolean).length).toBe(plan(v1.need, null).filter(Boolean).length); expect(v1.keys).toBeGreaterThanOrEqual(0); sawOpen = true; }
    s.advance(s.t + 0.5);
  }
  expect(sawKey && sawOpen).toBe(true);
  // a while later the bookings are gone, and the plan comes back down
  const n = s.view().plan.filter(Boolean).length; s.advance(s.t + 70); expect(s.view().booked).toBe(0); expect(s.view().plan.filter(Boolean).length).toBeLessThan(n);
});

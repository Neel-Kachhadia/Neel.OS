// FleetRight's event: a lodge with a guest list. The desk's planner finds the fewest rooms that still leave a bed for everyone if any
// one floor closes; you may close more by hand; the inspector (written separately, as the project's verifier is) works every rule out
// again and passes or refuses the plan. Mechanism only: the guests and rooms are invented, the arithmetic is real.
import { BEDS, FLOORS, ROOMS, WINGS, PER_WING, floorOf, needed, plan, verify, type Rule } from './fleetright-sim';

export const GUESTS = 24;
export type Verdict = { ok: boolean; broke: Rule[]; /** the floor whose loss hurts most, and who is left without a bed when it goes dark */ floor: number; homeless: number; rooms: number };
export type Lodge = { lit: boolean[]; plan: 'all' | 'fewest' | 'yours'; last: number };
export const opening = (): Lodge => ({ lit: Array(ROOMS).fill(true), plan: 'all', last: -1 });
export const count = (lit: boolean[]) => lit.filter(Boolean).length;
export const fewest = (): Lodge => ({ lit: plan(needed(GUESTS), null), plan: 'fewest', last: -1 });
/** The room "Close a room" closes next: the lit one nearest the inspector (the right wing, from the ground up), one a press. */
export const nextRoom = (l: boolean[]) => { for (let f = 0; f < FLOORS; f++) for (let s = WINGS * PER_WING - 1; s >= 0; s--) if (l[f * WINGS * PER_WING + s]) return f * WINGS * PER_WING + s; return -1; };
export const close = (l: Lodge, i = nextRoom(l.lit)): Lodge => (i < 0 ? l : { lit: l.lit.map((v, k) => v && k !== i), plan: 'yours', last: i });
export function inspect(l: Lodge): Verdict {
  const r = verify(l.lit, needed(GUESTS), null), on = [...Array(FLOORS).keys()].map((f) => l.lit.filter((v, i) => v && floorOf(i) === f).length), floor = on.indexOf(Math.max(...on));
  const broke = (Object.keys(r) as Rule[]).filter((k) => !r[k]);
  return { ok: !broke.length, broke, floor, homeless: Math.max(0, GUESTS - (count(l.lit) - on[floor]) * BEDS), rooms: count(l.lit) };
}
/** Who sleeps where: the guests fill the lit rooms in order, three to a room; `out`: a dark floor. Beds taken per room. */
export function beds(lit: boolean[], out = -1) { let g = GUESTS; return lit.map((v, i) => { if (!v || floorOf(i) === out) return 0; const n = Math.min(BEDS, g); g -= n; return n; }); }

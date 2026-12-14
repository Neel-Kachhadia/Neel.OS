// FleetRight, as a lodging house: rooms are servers (three beds each: the measured capacity of one server), floors are
// machines, the two wings are zones. The front desk plans how many rooms to open; the inspector at the door re-checks
// every plan with his own rules and refuses one that breaks any; only a plan that passes is applied.
// Mechanism only, no outcome is modelled: the README's results (planner time, simulated costs) are shown as figures.
// Display time, in seconds; rooms take OPEN_T to open (longer than a guest's walk up the street), as new servers take tens of seconds to become ready.

export const FLOORS = 4, WINGS = 2, PER_WING = 3, BEDS = 3, ROOMS = FLOORS * WINGS * PER_WING;
export type Rule = 'beds' | 'n1' | 'wings';
export const RULES: Rule[] = ['beds', 'n1', 'wings'];
export type RoomState = 'dark' | 'opening' | 'open' | 'closing' | 'out';

// BOOKED: how long a traveller checked in at the desk (the living room's cast, lib/cast-fr) counts in the expected guests
const BOOKED = 60, OPEN_T = 6, WALK = 3.4, INSIDE = 1.3, LEAVE = 3, STAY = 9, RATE = [0.35, 4], REPLAN = 0.4, VERDICT = 3.2;
const hash = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

/** Room index, as the painting numbers its windows: floor, then wing, then slot. */
export const roomAt = (floor: number, wing: number, slot: number) => floor * WINGS * PER_WING + wing * PER_WING + slot;
export const floorOf = (i: number) => Math.floor(i / (WINGS * PER_WING)), wingOf = (i: number) => Math.floor(i / PER_WING) % WINGS;

/** The j-th room opened on floor f (the k-th open floor): alternate wings, and start each floor at a different window. */
const pick = (f: number, j: number, k: number) => roomAt(f, (j + k) % WINGS, (Math.floor(j / WINGS) + k) % PER_WING);

/** Rooms needed for an expected number of guests in the house. */
export const needed = (guests: number) => Math.max(1, Math.ceil(guests / BEDS));

/** The planner: the fewest rooms, spread evenly over the open floors and alternating wings, such that any one floor can close. */
export function plan(need: number, out: number | null): boolean[] {
  const floors = [...Array(FLOORS).keys()].filter((f) => f !== out), F = floors.length, open = Array(ROOMS).fill(false);
  let n = need;
  while (n - Math.ceil(n / F) < need && n < F * WINGS * PER_WING) n++;
  floors.forEach((f, k) => { const c = Math.floor(n / F) + (k < n % F ? 1 : 0);
    for (let j = 0; j < c; j++) open[pick(f, j, k)] = true; });
  return open;
}

/** The inspector: written separately from the planner; recomputes every rule from the plan itself. */
export function verify(p: boolean[], need: number, out: number | null): Record<Rule, boolean> {
  const live = (i: number) => p[i] && floorOf(i) !== out, perFloor = Array(FLOORS).fill(0), perWing = Array(WINGS).fill(0); let total = 0;
  for (let i = 0; i < ROOMS; i++) if (live(i)) { total++; perFloor[floorOf(i)]++; perWing[wingOf(i)]++; }
  return { beds: total >= need, n1: perFloor.every((c) => total - c >= need), wings: perWing.every((c) => c > 0) };
}

/** A bad plan, broken on purpose in one rule, for the inspector to catch. */
export function spoil(good: boolean[], rule: Rule, need: number, out: number | null): boolean[] {
  const p = [...good], on = () => p.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
  if (rule === 'beds') { while (on().length >= need) p[on().at(-1)!] = false; }
  else if (rule === 'n1') { // the cheaper plan: exactly enough rooms, no spare, so losing any floor leaves guests without beds
    const floors = [...Array(FLOORS).keys()].filter((f) => f !== out); p.fill(false);
    floors.forEach((f, k) => { const c = Math.floor(need / floors.length) + (k < need % floors.length ? 1 : 0); for (let j = 0; j < c; j++) p[pick(f, j, k)] = true; });
  } else { // every room in the left wing
    const n = on().length; p.fill(false); let k = 0;
    for (let f = 0; f < FLOORS && k < n; f++) { if (f === out) continue; for (let s = 0; s < PER_WING && k < n; s++, k++) p[roomAt(f, 0, s)] = true; }
  }
  return p;
}

type Guest = { id: number; born: number; atDoor: number; room?: number; bed?: number; inAt?: number; until?: number; left?: number; waited?: number };
type Room = { state: RoomState; t: number; beds: (number | null)[] };

export function createSim() {
  const s = { load: 0.45, out: null as number | null };
  let t = 0, next = 0, n = 0, lastPlan = -1e9, badN = 0;
  const rooms: Room[] = Array.from({ length: ROOMS }, () => ({ state: 'dark' as RoomState, t: 0, beds: Array(BEDS).fill(null) }));
  const guests: Guest[] = [], queue: Guest[] = [], waits: number[] = [];
  let current = Array(ROOMS).fill(false), planNeed = 0, planOut: number | null = null, dirty = true;
  let verdict = { rules: { beds: true, n1: true, wings: true } as Record<Rule, boolean>, at: -1e9, bad: null as Rule | null, shown: current };
  const rate = () => RATE[0] + (RATE[1] - RATE[0]) * s.load;
  /** travellers checked in at the desk (times): each one more guest expected, for a while */
  const booked: number[] = [], held = new Map<number, Guest>(); let paused = -1;
  const expected = () => rate() * STAY + booked.length;
  const need = () => needed(expected());
  /** The keys on the manager's board: beds the plan in force keeps free even with any one floor closed, after the guests expected. */
  const keys = () => { const perFloor = Array(FLOORS).fill(0); let total = 0; current.forEach((on, i) => { if (on && floorOf(i) !== s.out) { total++; perFloor[floorOf(i)]++; } });
    return Math.max(0, Math.floor((total - Math.max(...perFloor)) * BEDS - expected() + 1e-9)); };

  function apply(p: boolean[]) {
    current = p;
    rooms.forEach((r, i) => {
      if (floorOf(i) === s.out) return;
      if (p[i] && (r.state === 'dark' || r.state === 'closing' || r.state === 'out')) { r.state = r.state === 'closing' ? 'open' : 'opening'; r.t = t; }
      if (!p[i] && (r.state === 'open' || r.state === 'opening')) { r.state = 'closing'; r.t = t; }
    });
  }
  function replan() {
    const nd = need(), p = plan(nd, s.out), rules = verify(p, nd, s.out);
    verdict = { rules, at: t, bad: null, shown: p }; planNeed = nd; planOut = s.out; lastPlan = t; dirty = false;
    if (RULES.every((r) => rules[r])) apply(p);
  }
  function closeFloor(f: number | null) {
    rooms.forEach((r, i) => { const on = floorOf(i) === f;
      if (on && r.state !== 'out') { r.beds.forEach((g, b) => { if (g !== null) { const G = guests.find((x) => x.id === g)!; G.room = G.bed = G.inAt = G.until = undefined; queue.unshift(G); } r.beds[b] = null; }); r.state = 'out'; r.t = t; }
      if (!on && r.state === 'out') { r.state = 'dark'; r.t = t; } });
  }
  const free = () => { let best = -1, most = -1; rooms.forEach((r, i) => { if (r.state !== 'open') return; const used = r.beds.filter((g) => g !== null).length; if (used < BEDS && used > most) { most = used; best = i; } }); return best; };

  function advance(to: number) {
    const h = 1 / 60;
    while (t < to) {
      const t0 = t; t = Math.min(to, t + h);
      // (a walker the visitor rests the pointer on stands where he is: his arrival moves on with the clock)
      if (paused >= 0) { const g = guests.find((x) => x.id === paused); if (g && g.atDoor > t0) g.atDoor += t - t0; }
      while (booked.length && t - booked[0] > BOOKED) booked.shift();
      if ((dirty || need() !== planNeed || s.out !== planOut) && t - lastPlan > REPLAN) replan();
      rooms.forEach((r) => { if (r.state === 'opening' && t - r.t >= OPEN_T) r.state = 'open'; if (r.state === 'closing' && r.beds.every((g) => g === null)) { r.state = 'dark'; r.t = t; } });
      while (next <= t) { const id = n++; guests.push({ id, born: next, atDoor: next + WALK }); next += (1 / rate()) * (0.5 + hash(id, 7)); }
      for (const g of guests) if (g.room === undefined && g.left === undefined && g.atDoor <= t && !queue.includes(g)) queue.push(g);
      while (queue.length) { const i = free(); if (i < 0) break; const g = queue.shift()!, r = rooms[i], b = r.beds.indexOf(null); r.beds[b] = g.id; g.room = i; g.bed = b; g.inAt = t; g.until = t + INSIDE + STAY * (0.6 + 0.8 * hash(g.id, 3)); if (g.waited === undefined) { g.waited = t - g.atDoor; waits.push(g.waited); if (waits.length > 4000) waits.shift(); } }
      for (const g of guests) if (g.until !== undefined && g.left === undefined && t >= g.until) { const r = rooms[g.room!]; r.beds[g.bed!] = null; g.left = t; }
      for (let i = guests.length - 1; i >= 0; i--) if (guests[i].left !== undefined && t - guests[i].left! > LEAVE) guests.splice(i, 1);
    }
  }

  return {
    get t() { return t; },
    set(o: Partial<typeof s>) {
      if (o.load !== undefined) s.load = Math.max(0, Math.min(1, o.load));
      if (o.out !== undefined && o.out !== s.out) { s.out = o.out; closeFloor(o.out); dirty = true; }
    },
    /** Slip in a plan broken in one rule (cycling through the rules); the inspector refuses it and the lodge keeps the last plan. */
    spoil() { const rule = RULES[badN++ % RULES.length], nd = need(), p = spoil(plan(nd, s.out), rule, nd, s.out); verdict = { rules: verify(p, nd, s.out), at: t, bad: rule, shown: p }; return rule; },
    advance,
    /** A traveller checks in at the desk: one more guest expected. With a key on the board he takes it and the plan stands; with none
     *  the desk replans at once (only the rooms one more guest needs), and the inspector checks that plan before it is applied. */
    book() { const k = keys(), open0 = current.filter(Boolean).length; booked.push(t); if (k > 0) return { key: true, opened: 0 };
      replan(); return { key: false, opened: Math.max(0, current.filter(Boolean).length - open0), passed: RULES.every((r) => verdict.rules[r]) }; },
    /** A guest in the street (walking up or waiting at the door) called on by the visitor: the cast plays him from here, so the street
     *  no longer has him. Returns whether he was there. */
    take(id: number) { const i = guests.findIndex((g) => g.id === id && g.room === undefined && g.left === undefined); if (i < 0) return false;
      held.set(id, guests[i]); guests.splice(i, 1); const q = queue.findIndex((g) => g.id === id); if (q >= 0) queue.splice(q, 1); return true; },
    /** A guest walking up the street stops where he is (the pointer or the keyboard's focus rests on him), until `null`. */
    pause(id: number | null) { paused = id ?? -1; },
    /** Whether a guest is still in the street (not yet in a room): the cast can call on him. */
    inStreet(id: number) { return guests.some((g) => g.id === id && g.room === undefined && g.left === undefined); },
    /** A guest the cast took who found no room: back at the door, waiting with the others. */
    give(id: number) { const g = held.get(id); if (!g) return; held.delete(id); g.atDoor = Math.min(g.atDoor, t); guests.push(g); },
    /** A guest the cast took who went in with a key: the cast's for good. */
    drop(id: number) { held.delete(id); },
    view() {
      return {
        rooms: rooms.map((r) => ({ state: r.state, p: r.state === 'opening' ? Math.min(1, (t - r.t) / OPEN_T) : 1, guests: r.beds.map((g) => g !== null) })),
        walking: guests.filter((g) => g.atDoor > t).map((g) => ({ id: g.id, p: 1 - (g.atDoor - t) / WALK })),
        queue: queue.map((g) => g.id),
        inside: guests.filter((g) => g.inAt !== undefined && g.left === undefined && t - g.inAt < INSIDE).map((g) => ({ id: g.id, room: g.room!, p: (t - g.inAt!) / INSIDE })),
        leaving: guests.filter((g) => g.left !== undefined).map((g) => ({ id: g.id, p: (t - g.left!) / LEAVE })),
        plan: current, verdict: { ...verdict, age: t - verdict.at }, need: need(), out: s.out, keys: keys(), booked: booked.length,
        opening: rooms.filter((r) => r.state === 'opening').length, closing: rooms.filter((r) => r.state === 'closing').length, open: rooms.filter((r) => r.state === 'open' || r.state === 'opening').length,
      };
    },
    /** For tests: how long guests waited at the door. */
    stats() { return { waits: [...waits], verdictShownFor: VERDICT }; },
    reset() { waits.length = 0; },
  };
}
export const VERDICT_SECS = VERDICT;

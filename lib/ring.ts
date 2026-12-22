/**
 * The trading ring of the share bazaar, open outcry, drawn with the shared sprites (lib/sprites person): no sound, the noise is in
 * the motion. Brokers stand packed around a few dealers (jobbers), one arm up signalling (palm in to buy, palm out to sell, fingers
 * for the quantity or the price), mouths open mid-shout, leaning in to read each other; a deal struck, the broker scribbles it on
 * his pad; then he works his way to another dealer, so the clusters form and break up. At the edge two clerks copy deals into small
 * red sauda books; by the door a few men trade quietly on the kerb; and two brokers settle a price with their hands under a cloth.
 *
 * Everything is placed in the painting's world (metres, the floor at Y = 0) and projected with the painting's own camera (`cam`,
 * a 3x4 matrix from the mockup: [sx·z, sy·z, z] = M · [X, Y, Z, 1], image px), so the people stand on the painted floor at the
 * right size wherever the camera is. Seeded: the same seed gives the same crowd. `step(dt)` moves it on; reduced motion never
 * steps it, so the crowd stands as a still tableau (the Still views bake the same tableau: scripts/export-placeholders.mjs).
 */
import { person, hash, dust, STRIDE, SKIN, C, type Who } from './sprites';

export type Cam3 = number[];
/** The ring and its neighbours, from the painting (anchors.ring): the ring's floor (x0..x1 across, z0 near .. z1 far), the door
 *  where the kerb traders stand, the clerks' bench, the people's height in metres (with the poster's licence) and the camera.
 *  `rail`: the low brass rail's height (knee high); `gaps`: its wide openings, each a side (n near, l left, r right, f far) and the
 *  stretch of that side left open (x for n/f, z for l/r). */
export type RingGeo = { x0: number; x1: number; z0: number; z1: number; door: [number, number]; bench: [number, number]; hm: number; cam: Cam3; rail: number; gaps: [string, number, number][] };

export const project = (M: Cam3, X: number, Y: number, Z: number): [number, number, number] => {
  const w = M[8] * X + M[9] * Y + M[10] * Z + M[11];
  return [(M[0] * X + M[1] * Y + M[2] * Z + M[3]) / w, (M[4] * X + M[5] * Y + M[6] * Z + M[7]) / w, w];
};

export type Role = 'broker' | 'jobber' | 'kerb' | 'clerk' | 'cloth';
export type Person = {
  id: number; role: Role; x: number; z: number; face: number; dress: Who;
  // where he is going (walking), how far he has walked (drives the legs), and which dealer he is working
  tx: number; tz: number; walked: number; walking: boolean; jobber: number; slot: number; leaveAt: number;
  // the signal: the arm's spring (raise toward goal), when the next bid or deal comes, the shout, the lean in, the pad
  sx?: number; sy?: number; sh?: number; // where he was last drawn (screen px: feet, height)
  raise: number; rv: number; goal: number; nextBid: number; mouth: number; lean: number; scribbleUntil: number;
  palm: 'in' | 'out'; fingers: number;
  /** his own way of doing it (seeded, so no two neighbours move alike): height (0.92-1.02), how he signals (STYLE), his tempo,
   *  and the neighbour he talks to or leans on */
  hs: number; st: number; tempo: number; mate: number;
  /** a scene playing, or an order slip open on him (lib/cast): what it overrides of how he is drawn (his own behaviour waits
   *  meanwhile); `meet`: the person whose hand his near hand shakes */
  act: (Partial<Who> & { meet?: number }) | null;
  /** the cue that he can be called on (lib/cast beckon): his rim and his part of a gesture, on top of everything else */
  beck?: Partial<Who> | null;
  /** the lamp over him, or his button focused (lib/cast): a pool of light at his feet */
  cue: number;
  /** J03: one of the three key brokers at the rail (his own colour, his own light, his place kept) */
  key?: boolean;
};
/** How a broker works the dealer: arm high, arm half up, pointing at him, a hand on a neighbour's shoulder, writing on his pad, or
 *  arms down, talking it over with the man behind him. The arm's height when he bids, for each. */
const STYLE = [1, 0.68, 1, 1, 0, 0] as const, POINT = 2, SHOULDER = 3, PAD = 4, TALK = 5;

const BROKER_DRESS: Partial<Who>[] = [
  { kind: 'kurta', hat: 'gandhi', dhoti: C.paper }, { kind: 'shirt', hat: 'gandhi', cloth2: '#3B4A44' }, { kind: 'kurta', hat: 'gandhi' },
  { kind: 'shirt', dhoti: '#E0E3D2' }, { kind: 'jacket', hat: 'parsi', cloth2: '#1E2524' }, { kind: 'shirt', cloth2: '#2E3B37', hat: 'gandhi' },
  { kind: 'kurta', dhoti: '#DCE2D0' }, { kind: 'shirt', cloth2: '#45524A' },
];
// (J03: not a white clump: shirts in pale khaki, grey-blue and stone as much as white)
const SHIRT = ['#E3E7D8', '#C9BC92', '#B4C2C3', '#A9B0A4', C.paper, '#BFB49A'];
/** J03: the three key brokers (people ids; 10 is the illustrated one, front centre), where they stand across the rail (0..1), and
 *  what sets each apart: an oxblood bandhgala, a brass-yellow kurta, a ticker-green bush shirt (flat inks of the palette) */
export const KEYS = [5, 10, 15];
const KEY_U = [0.16, 0.5, 0.84];
const KEY_DRESS: Partial<Who>[] = [
  { kind: 'jacket', cloth: '#E3E7D8', cloth2: '#7A2E2A', hat: 'pheta' }, // (a jacket is drawn in cloth2)
  { kind: 'kurta', cloth: '#C99A3E', dhoti: C.paper, hat: 'gandhi' },
  { kind: 'shirt', cloth: '#2F6B4F', cloth2: '#1E2524', hat: 'felt' },
];
const BADGE = '#A9853F';
const SPEED = 0.85; // m/s, picking a way through the crowd

/** A seeded random stream (the same as the painting's). */
function stream(seed: number) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Draws one person in place of the shared sprite (prototype-feel: the illustrated broker, lib/broker), and what the light adds to
 *  him (attend: a turn of the head toward it, his warm rim); both keyed by his id. */
/** (the last argument: who he is, his depth from the camera and where he stands, after `spread`) */
export type Drawer = (x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who, at?: { p: Person; depth: number; wx: number; wz: number }) => unknown;
export function createRing(geo: RingGeo, { brokers = 24, seed = 7, drawers = {} as Record<number, Drawer>, attend, spread }: { brokers?: number; seed?: number; drawers?: Record<number, Drawer>; attend?: (p: Person, X: number, Y: number, h: number) => Partial<Who> | null; /** where each is drawn, offset sideways (screen px) from where he stands (lib/figures separate: nobody merges) */ spread?: (items: { p: Person; X: number; h: number }[]) => Map<number, number> } = {}) {
  const rnd = stream(seed), R = (a: number, b: number) => a + (b - a) * rnd();
  const W = geo.x1 - geo.x0, D = geo.z1 - geo.z0, at = (u: number, v: number): [number, number] => [geo.x0 + u * W, geo.z0 + v * D];
  // the dealers, each with the places around him a broker can stand in (packed: shoulder to shoulder, two deep on the near side)
  const JOB = [at(0.2, 0.55), at(0.5, 0.7), at(0.8, 0.5)].map(([x, z]) => ({ x, z }));
  // J03 (jury 2026-12-16): the crowd stands in depth lanes, so each man reads on his own. At the rail, nearest: the three key brokers
  // only (KEYS), wide apart, each in his own colour and his own pool of light; behind them a middle lane, left open behind each key
  // man so he is framed by clear floor; at the back, behind the dealers, two rows facing out toward us, muted. Every place belongs
  // to its nearest dealer; the lanes run a little past the rail's sides, so the crowd still spills past it.
  const near = (x: number, z: number) => JOB.reduce((b, q, n) => (Math.hypot(q.x - x, q.z - z) < Math.hypot(JOB[b].x - x, JOB[b].z - z) ? n : b), 0);
  const slots: { x: number; z: number; taken: number }[][] = JOB.map(() => []);
  const keyAt = KEY_U.map((u) => at(u, 0.04)), put = (x: number, z: number) => slots[near(x, z)].push({ x, z, taken: -1 });
  const lane = (v: number, step: number, off: number, skip = 0) => { for (let x = geo.x0 - 0.25 + off; x <= geo.x1 + 0.25; x += step) if (!keyAt.some(([kx]) => Math.abs(kx - x) < skip)) put(x, at(0, v)[1]); };
  lane(0.3, 0.72, 0.1, 0.5); lane(0.72, 0.9, 0.45); lane(0.86, 0.58, 0);
  const people: Person[] = [];
  const base = (role: Role, x: number, z: number, dress: Who): Person => ({ id: people.length, role, x, z, face: 1, dress, tx: x, tz: z, walked: 0, walking: false, jobber: -1, slot: -1, leaveAt: 1e9,
    raise: 0, rv: 0, goal: 0, nextBid: R(0, 3), mouth: 0, lean: 0, scribbleUntil: 0, palm: rnd() < 0.5 ? 'in' : 'out', fingers: 1 + Math.floor(rnd() * 4),
    hs: 0.94 + hash(people.length, 33) * 0.08, st: 0, tempo: 0.7 + hash(people.length, 35) * 0.65, mate: -1, act: null, cue: 0 });
  const dressOf = (i: number, extra: Partial<Who> = {}): Who => { const d = BROKER_DRESS[Math.floor(hash(i, 31) * BROKER_DRESS.length)];
    return { ...d, cloth: d.kind === 'jacket' ? '#2A2F2C' : SHIRT[i % SHIRT.length], skin: SKIN[Math.floor(hash(i, 32) * SKIN.length)], seed: 100 + i, ...extra }; };
  // the dealers stand their ground, facing the crowd
  JOB.forEach((j, i) => { const p = base('jobber', j.x, j.z, dressOf(40 + i, { badge: BADGE, pad: C.paper, kind: i === 1 ? 'jacket' : 'kurta', hat: i === 1 ? 'parsi' : 'gandhi', cloth2: '#1E2524' })); p.jobber = i; p.face = i === 2 ? -1 : 1; people.push(p); });
  // the brokers, spread over the dealers' places
  const take = (p: Person, j: number) => { const free = slots[j].map((s, k) => [s, k] as const).filter(([s]) => s.taken < 0); if (!free.length) return false;
    const [s, k] = free[Math.floor(rnd() * free.length)]; if (p.slot >= 0 && p.jobber >= 0) slots[p.jobber][p.slot].taken = -1; s.taken = p.id; p.jobber = j; p.slot = k; p.tx = s.x + R(-0.08, 0.08); p.tz = s.z + R(-0.05, 0.05); return true; };
  for (let i = 0; i < brokers; i++) { const st = (i + Math.floor(i / STYLE.length)) % STYLE.length, k = KEYS.indexOf(people.length);
    const p = base('broker', 0, 0, dressOf(i, { badge: BADGE, pad: st === PAD || rnd() < 0.4 ? C.paper : undefined, ...(k >= 0 ? KEY_DRESS[k] : {}) })); p.st = st;
    people.push(p);
    // a key broker keeps his place at the rail (he deals with the dealer nearest him, and stays)
    if (k >= 0) { const [x, z] = keyAt[k]; p.key = true; p.jobber = near(x, z); p.tx = x; p.tz = z; p.x = x; p.z = z; p.leaveAt = 1e9; continue; }
    if (!take(p, i % JOB.length) && !take(p, (i + 1) % JOB.length)) take(p, (i + 2) % JOB.length);
    p.x = p.tx; p.z = p.tz; p.leaveAt = R(4, 26); }
  // two brokers at the ring's near edge, settling a price with their hands under a cloth (the bazaar's old secret hand language)
  { const [cx, cz] = at(0.07, 0.18), gap = 0.42;
    for (const s of [-1, 1]) { const p = base('cloth', cx + s * gap / 2, cz + s * 0.02, dressOf(60 + s, { badge: BADGE, veil: s > 0 ? '#C9B78A' : undefined, kind: s > 0 ? 'kurta' : 'shirt', hat: 'gandhi' })); p.face = -s; people.push(p); } }
  // the kerb: three men by the door, outside the ring, talking quietly
  [[-0.45, 0.1, 1], [0.35, -0.05, -1], [0.05, 0.45, 1]].forEach(([dx, dz, f], i) => { const p = base('kerb', geo.door[0] + dx, geo.door[1] + dz, dressOf(80 + i, { kind: i === 1 ? 'jacket' : 'kurta', hat: i === 1 ? undefined : 'gandhi', dhoti: i === 2 ? C.paper : undefined })); p.face = f; people.push(p); });
  // the clerks at the edge, copying deals into small red sauda books (seated, an exchange badge each)
  [[-0.32, 1], [0.32, 1]].forEach(([dx, f], i) => { const p = base('clerk', geo.bench[0] + dx, geo.bench[1], dressOf(90 + i, { kind: 'shirt', pose: 'sit', badge: BADGE, pad: C.ox, cloth2: '#2E3B37' })); p.face = f; p.scribbleUntil = 1e9; people.push(p); });

  // the man beside him (in his own place, within arm's reach), for a leaner's hand
  const mateOf = (p: Person) => { let best = -1, bd = 0.75; for (const q of people) { if (q === p || q.role !== 'broker' || q.walking) continue; const d = Math.hypot(q.x - p.x, q.z - p.z) + Math.abs(q.tz - p.tz); if (d < bd) { bd = d; best = q.id; } } return best; };
  let t = 0;
  const arrived = (p: Person) => Math.hypot(p.tx - p.x, p.tz - p.z) < 0.02;
  function step(dt: number) {
    dt = Math.max(0, Math.min(0.1, dt)); t += dt;
    for (const p of people) {
      if (p.act) continue; // a scene has him
      // the arm: a spring toward its goal (eased up and down, a little overshoot, never a snap)
      const k = 60 * p.tempo * p.tempo, c = 2 * 0.7 * Math.sqrt(k); p.rv += (k * (p.goal - p.raise) - c * p.rv) * dt; p.raise += p.rv * dt;
      p.mouth += ((p.goal > 0.5 || (p.st === TALK && p.goal) ? 0.55 + 0.45 * Math.abs(Math.sin(t * 7 + p.id)) : 0) - p.mouth) * Math.min(1, dt * 10);
      if (p.role === 'clerk') continue;
      if (p.role === 'kerb') { // quiet: a hand now and then, a few words
        if (t > p.nextBid) { p.goal = p.goal ? 0 : 0.25; p.nextBid = t + (p.goal ? R(1.2, 2.2) : R(3, 7)); } p.mouth = p.goal ? 0.25 + 0.2 * Math.abs(Math.sin(t * 5 + p.id)) : 0; continue; }
      if (p.role === 'cloth') { p.lean += (0.12 - p.lean) * dt; continue; }
      if (p.role === 'jobber') { // he answers the bids: a hand up to quote back, then writes the deal
        if (t > p.nextBid) { if (p.goal) { p.goal = 0; p.scribbleUntil = t + R(1.2, 2.4); p.nextBid = p.scribbleUntil + R(0.4, 1.5); } else { p.goal = 1; p.palm = rnd() < 0.5 ? 'in' : 'out'; p.fingers = 1 + Math.floor(rnd() * 4); p.nextBid = t + R(0.8, 1.6); } }
        continue; }
      // a broker: in his place he bids and deals; when it is time he picks his way to another dealer
      if (p.walking) {
        const dx = p.tx - p.x, dz = p.tz - p.z, d = Math.hypot(dx, dz), m = Math.min(d, SPEED * dt);
        if (d > 1e-6) { p.x += (dx / d) * m; p.z += (dz / d) * m; p.walked += m; if (Math.abs(dx) > 0.05) p.face = Math.sign(dx); }
        if (arrived(p)) { p.walking = false; p.leaveAt = t + R(9, 22); p.nextBid = t + R(0.3, 1.5); p.mate = -1; }
        p.goal = 0; p.lean += (0 - p.lean) * Math.min(1, dt * 4); continue;
      }
      // he faces his dealer; a leaner faces the man he leans on; a talker, talking, turns from the dealer to the man behind him
      if (p.st === SHOULDER && (p.mate < 0 || people[p.mate].walking)) p.mate = mateOf(p);
      const m = people[p.st === SHOULDER ? p.mate : -1] ?? JOB[p.jobber]; if (Math.abs(m.x - p.x) > 0.05) p.face = Math.sign(m.x - p.x) * (p.st === TALK && p.goal ? -1 : 1);
      p.lean += ((p.goal > 0.5 ? 0.2 : 0.1) - p.lean) * Math.min(1, dt * 3); // leaning in to read the dealer
      if (t > p.leaveAt && p.goal === 0 && t > p.scribbleUntil) {
        const to = (p.jobber + 1 + Math.floor(rnd() * (JOB.length - 1))) % JOB.length;
        if (take(p, to)) { p.walking = true; continue; } p.leaveAt = t + R(2, 5);
      }
      if (t > p.nextBid && t > p.scribbleUntil) {
        if (p.goal) { // the bid ends: a deal (scribbled on the pad) or a lowered arm and another try
          p.goal = 0; if ((p.st === PAD || rnd() < 0.35) && p.dress.pad) p.scribbleUntil = t + R(1.6, 2.8) / p.tempo; p.nextBid = Math.max(t, p.scribbleUntil) + R(0.6, 2.6) / p.tempo;
        } else { p.goal = STYLE[p.st] || 0.01; p.palm = rnd() < 0.5 ? 'in' : 'out'; p.fingers = 1 + Math.floor(rnd() * 4); p.nextBid = t + R(0.9, 2.4) / p.tempo; }
      }
    }
  }

  /** How each one is drawn now: the sprite's options (pose, gesture, walk phase). Breathing and the pen run on `clock`. */
  function who(p: Person, clock: number): Who {
    const writing = t < p.scribbleUntil || (p.st === PAD && p.goal > 0), walk = p.walking, own = p.st === POINT || p.st === SHOULDER || p.st === TALK;
    return { ...p.dress, face: p.face, t: clock, seed: p.dress.seed ?? p.id, pose: p.dress.pose ?? (walk ? 'walk' : (p.role === 'kerb' || p.st === TALK) && p.goal ? 'talk' : 'stand'),
      phase: walk ? p.walked / (STRIDE * geo.hm) : 0, gait: walk ? 1 : 0, lean: p.lean, raise: writing || own ? 0 : p.raise, palm: p.palm, fingers: p.fingers, mouth: p.mouth,
      pad: writing || p.role === 'clerk' ? p.dress.pad : undefined, scribble: writing ? 1 : 0, ...p.act };
  }

  /** The low rail in pieces (each a stretch between two posts, less its openings), to be drawn among the people by depth. */
  const rail = railPieces(geo);
  /** Draw everybody and the rail, far to near, through `P` (image px to screen) at `k` screen px per image px. */
  function draw(x: CanvasRenderingContext2D, P: (p: number[]) => [number, number], k: number, clock: number) {
    const place = (p: Person, wx: number) => { const w = project(geo.cam, wx, 0, p.z), f = p.role === 'clerk' ? 0.8 : 1, head = project(geo.cam, wx, geo.hm * f, p.z), [X, Y] = P([w[0], w[1]]);
      return { p, w, wx, X, Y, h: ((w[1] - head[1]) / f) * k * p.hs }; };
    let at = people.map((p) => place(p, p.x));
    // spread apart on screen, then stood where that is on his own depth's floor (px to world: the floor's scale where he stands)
    const off = spread?.(at);
    if (off) at = at.map((a) => { const d = off.get(a.p.id) ?? 0; if (!d) return a; const s1 = place(a.p, a.wx + 0.05).X - a.X; return place(a.p, a.wx + (s1 ? (d * 0.05) / s1 : 0)); });
    const items: { d: number; i: number }[] = [...at.map((a, i) => ({ d: a.w[2], i })), ...rail.map((r, i) => ({ d: r.d, i: -1 - i }))].sort((a, b) => b.d - a.d);
    for (const { i } of items) {
      if (i < 0) { drawPiece(x, geo, rail[-1 - i], P); continue; }
      const { p, X, Y, h } = at[i], o = who(p, clock), m = at[p.mate], e = Math.max(0, Math.min(1, p.raise)), fc = o.face ?? p.face, a = p.act, n = a?.meet === undefined ? null : at[a.meet];
      p.sx = X; p.sy = Y; p.sh = h;
      // the lamp over him: a pool of light at his feet
      // (a key broker stands in his own, fainter pool, always: J03)
      const pool = Math.max(p.cue, p.key ? 0.6 : 0);
      if (pool) { x.globalAlpha = 0.45 * pool; x.fillStyle = '#F2E8C8'; x.beginPath(); x.ellipse(X, Y, h * 0.32, h * 0.07, 0, 0, 7); x.fill(); x.globalAlpha = 1; }
      // a handshake: the two near hands meet between them, pumping
      if (n) o.grip = [(X + fc * h * 0.2 + n.X + (n.p.act?.face ?? n.p.face) * n.h * 0.2) / 2, (Y + n.Y) / 2 - (h + n.h) * 0.27 + Math.sin(clock * 14) * h * 0.012];
      else
      // pointing at the dealer: the arm swings up from his side to straight out at the shoulder
      if (p.st === POINT && !p.walking && e > 0.05 && !a) o.grip = [X + fc * h * (0.05 + 0.27 * e), Y - h * (0.5 + 0.28 * e)];
      // a hand on the shoulder of the man beside him (only while that man is in his place, within reach)
      else if (p.st === SHOULDER && !p.walking && !a && m && !m.p.walking && Math.hypot(m.X - X, m.Y - Y) < h * 0.45) o.grip = [m.X - m.p.face * m.h * 0.02, m.Y - m.h * 0.8];
      const lit = attend?.(p, X, Y, h), wb = { ...o, ...(p.beck ?? {}) }, wo = lit ? { ...wb, ...lit, rim: Math.max(wb.rim ?? 0, lit.rim ?? 0) } : wb;
      (drawers[p.id] ?? person)(x, X, Y, h, { plain: true, id: `ring.${p.id}`, ...wo }, { p, depth: at[i].w[2], wx: at[i].wx, wz: p.z }); // (flat inks: the ring's thirty people redrawn each frame; hatched they cost ~65 ms a frame, interim until the pose art)
    }
  }

  return { people, step, who, draw, get t() { return t; } };
}
export type Ring = ReturnType<typeof createRing>;

type Piece = { a: [number, number]; b: [number, number]; d: number; post0: boolean; post1: boolean };
/** The ring's low brass rail, knee high: four sides less their wide openings, cut into pieces of a metre or less (posts at the ends
 *  of a run and between pieces), each with its depth for drawing among the people. */
function railPieces(geo: RingGeo): Piece[] {
  const { x0, x1, z0, z1 } = geo, out: Piece[] = [];
  const sides: [string, [number, number], [number, number]][] = [['n', [x0, z0], [x1, z0]], ['r', [x1, z0], [x1, z1]], ['f', [x1, z1], [x0, z1]], ['l', [x0, z1], [x0, z0]]];
  for (const [side, A, B] of sides) {
    const horiz = side === 'n' || side === 'f', u0 = horiz ? A[0] : A[1], u1 = horiz ? B[0] : B[1], lo = Math.min(u0, u1), hi = Math.max(u0, u1);
    // the open stretches of this side, as runs of rail between them
    const cuts = (geo.gaps ?? []).filter((g) => g[0] === side).map((g) => [Math.max(lo, Math.min(g[1], g[2])), Math.min(hi, Math.max(g[1], g[2]))]).sort((a, b) => a[0] - b[0]);
    let from = lo; const runs: [number, number][] = [];
    for (const [c0, c1] of cuts) { if (c0 > from) runs.push([from, c0]); from = Math.max(from, c1); }
    if (hi > from) runs.push([from, hi]);
    const pt = (u: number): [number, number] => (horiz ? [u, A[1]] : [A[0], u]);
    for (const [r0, r1] of runs) { const n = Math.max(1, Math.round((r1 - r0) / 0.9));
      for (let i = 0; i < n; i++) { const a = pt(r0 + ((r1 - r0) * i) / n), b = pt(r0 + ((r1 - r0) * (i + 1)) / n), d = project(geo.cam, (a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2)[2];
        out.push({ a, b, d, post0: true, post1: i === n - 1 }); } }
  }
  return out;
}
/** One piece of the rail: short turned posts and the polished brass top rail on them. */
function drawPiece(x: CanvasRenderingContext2D, geo: RingGeo, r: Piece, P: (p: number[]) => [number, number]) {
  const S = (X: number, Y: number, Z: number) => { const [a, b] = project(geo.cam, X, Y, Z); return P([a, b]); }, H = geo.rail;
  x.fillStyle = '#5A4528';
  for (const [on, [X, Z]] of [[r.post0, r.a], [r.post1, r.b]] as const) { if (!on) continue; const [p0, q0] = S(X, 0, Z), [, q1] = S(X, H, Z), wd = Math.max(1.5, (q0 - q1) * 0.1);
    x.fillRect(p0 - wd / 2, q1, wd, q0 - q1); x.beginPath(); x.ellipse(p0, q1, wd * 0.8, wd * 0.45, 0, 0, 7); x.fill(); }
  // the top rail: brass, lit along its top, a darker underside
  for (const [y, c, th] of [[H, '#A9853F', 0.05], [H - 0.05, '#6B5330', 0.025]] as const) {
    const [a0, b0] = S(r.a[0], y, r.a[1]), [a1, b1] = S(r.b[0], y, r.b[1]), [, c0] = S(r.a[0], y - th, r.a[1]), [, c1] = S(r.b[0], y - th, r.b[1]);
    x.fillStyle = c; x.beginPath(); x.moveTo(a0, b0); x.lineTo(a1, b1); x.lineTo(a1, Math.max(c1, b1 + 1.2)); x.lineTo(a0, Math.max(c0, b0 + 1.2)); x.closePath(); x.fill();
  }
}

/**
 * Daylight from a tall window: a soft beam slanting from the window toward the floor, brightest at the sill and gone before the floor,
 * its sides feathered. `q` is its outline (image px), `l` its axis from the window's top middle to the middle of the floor patch it
 * lights [ax, ay, bx, by] and the window's width (anchors.shafts, from the painting). Painted once into a small canvas (half size,
 * blurred with a canvas shadow, which every browser has) and blitted each frame; the motes turn inside it (`mote`, an ellipse within its lit part).
 */
export function beam({ q, l: [ax, ay, bx, by, ww] }: { q: number[][]; l: number[] }) {
  const s = 0.5, xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), b = ww * 0.35, c = document.createElement('canvas'), x = c.getContext('2d')!, off = 1e4;
  c.width = (Math.max(...xs) - x0 + 2 * b) * s; c.height = (Math.max(...ys) - y0 + 2 * b) * s;
  const U = (a: number) => (a - x0 + b) * s, V = (d: number) => (d - y0 + b) * s;
  // the outline drawn far off the canvas; only its blurred shadow lands on the canvas
  x.shadowColor = '#F2E2B0'; x.shadowBlur = b * s * 0.8; x.shadowOffsetX = off;
  q.forEach(([a, d]) => x.lineTo(U(a) - off, V(d))); x.fill();
  // then faded along the axis: clear of the glass (the street outside stays as painted), strongest at the sill where it enters the
  // hall, nothing left by 82% of the way to the floor
  const g = x.createLinearGradient(U(ax), V(ay), U(bx), V(by));
  [[0.15, 0], [0.44, 0.34], [0.6, 0.16], [0.82, 0]].forEach(([o, al]) => g.addColorStop(o, `rgba(0,0,0,${al})`));
  x.globalCompositeOperation = 'destination-in'; x.shadowColor = '#0000'; x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  return { c, x: x0 - b, y: y0 - b, w: c.width / s, h: c.height / s, mote: [(ax + bx) / 2, (ay + by) / 2, ww / 2, (by - ay) / 5] };
}
export type Beam = ReturnType<typeof beam>;

/** Draw a beam through `P` at `k` screen px per image px, at `a` of its strength, with the dust turning in its light at `t`. */
export function drawBeam(x: CanvasRenderingContext2D, o: Beam, P: (p: number[]) => [number, number], k: number, a: number, t: number) {
  const [X, Y] = P([o.x, o.y]), [cx, cy] = P(o.mote); x.globalAlpha = a; x.drawImage(o.c, X, Y, o.w * k, o.h * k);
  dust(x, cx, cy, o.mote[2] * k, o.mote[3] * k, t, 16, '#F2E8C8', 1.6 * k);
}

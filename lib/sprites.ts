// Small canvas sprites the room painters share: slips of paper, positions along painted paths.
import { cut } from './actor';
import { folk, stand } from './person';
export const C = { paper: '#D5DFCE', ox: '#7B1F24', uv: '#C8EE3F', line: '#D6F1F4', mid: '#7FB3C2', xray: '#0B1521', ink: '#13231C' };
export type Pt = number[];

// position and heading at fraction p along a polyline (image px)
const lens = new WeakMap<Pt[], number[]>();
export function along(path: Pt[], p: number): [number, number, number] {
  let L = lens.get(path); if (!L) { L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])); lens.set(path, L); }
  const d = Math.max(0, Math.min(1, p)) * L.at(-1)!; let i = 1; while (i < L.length - 1 && L[i] < d) i++;
  const t = (d - L[i - 1]) / (L[i] - L[i - 1] || 1), a = path[i - 1], b = path[i];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])];
}
export const hash = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export function slip(x: CanvasRenderingContext2D, X: number, Y: number, a: number, s: number, fill: string, mark: string, al = 1) {
  x.save(); x.translate(X, Y); x.rotate(a); x.globalAlpha = al; x.fillStyle = fill; x.fillRect(-s, -s * 0.65, s * 2, s * 1.3); x.fillStyle = mark; x.fillRect(-s * 0.6, -s * 0.12, s * 1.2, s * 0.24); x.restore();
}


/** Underdamped spring as an easing over t in 0..1: overshoots and settles (zeta 0.45: ~20% overshoot). */
export function springEase(t: number, zeta = 0.45) {
  if (t <= 0) return 0; if (t >= 1) return 1;
  const w = 5 / zeta, wd = w * Math.sqrt(1 - zeta * zeta), T = t; // decays to e^-5 by t = 1
  return 1 - Math.exp(-zeta * w * T) * (Math.cos(wd * T) + (zeta * w / wd) * Math.sin(wd * T));
}

// ---------- period people (Bombay, 1950s-60s), flat inks: kurta and cap, bush shirt, sari, jacket and felt hat, messenger boy ----------
export const SKIN = ['#6B4630', '#7A5236', '#5C3D2A', '#86603F'];
export type Who = {
  /** a child (an errand boy in a kurta): smaller than the grown people at his depth */
  child?: boolean;
  /** off the floor (up a ladder): his feet are not where his depth puts them (the test hook window.__feet) */
  raised?: boolean;
  kind?: 'kurta' | 'shirt' | 'jacket' | 'sari' | 'boy' | 'conductor'; pose?: 'stand' | 'hold' | 'walk' | 'sit' | 'read' | 'watch' | 'bag' | 'talk' | 'buried' | 'strap';
  face?: number; cloth?: string; cloth2?: string; skin?: string; hair?: string;
  t?: number; seed?: number; phase?: number; mono?: string; chit?: string; seat?: boolean; // seat: false when the painting has the bench
  file?: string; // a case file carried under the near arm (the Investigator)
  /** walking: how far into the stride (1 = full stride, 0 = standing, feet together); settles between the two in a few frames */
  gait?: number;
  /** in the rain: under his own umbrella, or a folded sack over his head */
  wet?: 'umbrella' | 'sack';
  /** a hand up to a load carried on the head */
  load?: boolean;
  /** on a bicycle: how far round the pedals are (1 = once) */
  pedal?: number;
  /** headwear over the head: a pheta (turban), a black topi, a white Gandhi cap, or a Parsi broker's dark cap */
  hat?: 'pheta' | 'topi' | 'gandhi' | 'parsi';
  /** the trading ring's hand signals: the near arm raised (0 down .. 1 high over the head), the palm turned in (buy) or out (sell),
   *  and how many fingers are held up (quantity or price) */
  raise?: number; palm?: 'in' | 'out'; fingers?: number;
  /** the mouth open mid-shout (0 shut .. 1 wide) */
  mouth?: number;
  /** a small exchange badge pinned on the chest (its colour) */
  badge?: string;
  /** a small pad held at the chest in the far hand, the near hand writing on it (`scribble` > 0: the pen moving); its colour
   *  (paper for a broker's deal pad, oxblood for a clerk's sauda book) */
  pad?: string; scribble?: number;
  /** a dhoti (its colour) below the kurta or shirt, the shins bare under it */
  dhoti?: string;
  /** hands clasped under a cloth (its colour): the near hand forward at the waist, a cloth hanging over it, stirring as the fingers
   *  talk underneath */
  veil?: string;
  /** the upper body's lean about the hips (radians; + toward `face`): the feet stay where they are */
  lean?: number;
  /** where the near hand goes (screen px): holding a pole, reaching for a paper; the arm bends to it */
  grip?: [number, number];
  /** a held slip goes into the case file under the arm: 0 in the hand, 1 gone into the file */
  tuck?: number;
  /** a faint warm rim of light round the figure (0..1): someone a visitor can call on, where nothing hovers (touch, keyboard) */
  rim?: number;
};
/** The rim's colour: the lamp's warm paper light, flat (no glow). */
export const RIM = '#F4DFA0';
/** Where a drawn person's hands are (screen px), and the papers they hold (each its outline and the hand holding it). */
export type Drawn = { near: [number, number]; far: [number, number]; papers: { poly: [number, number][]; hand: [number, number] }[] };
// '#rrggbb' or 'rgb(r,g,b)' in, '#rrggbb' out: shaded colours stay mixable (a far trouser leg is its near leg's colour, a little darker)
const rgbOf = (h: string) => (h.startsWith('#') ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : (h.match(/[\d.]+/g) ?? ['0', '0', '0']).slice(0, 3).map(Number));
const mixHex = (a: string, b: string, t: number) => { const A = rgbOf(a), B = rgbOf(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
/** One full walk cycle (both feet one step each) covers this many body heights: a planted foot sweeps back exactly as far as the body
 *  moves, so it stays put on the ground. Drive `phase` by distance: phase = face * groundX / (STRIDE * h). */
export const STRIDE = 0.56;
const REACH = STRIDE / 4; // a foot's reach in front of and behind the hips
/** The feet's offsets from the hips (body heights, toward `face`) and lifts at `phase`, and which is planted: the near foot is down for
 *  the first half of the cycle, sweeping back at the body's speed; it swings forward (lifted) in the second. `gait` 0 = feet together. */
export function feetAt(phase: number, gait = 1) {
  const one = (p: number) => { const f = ((p % 1) + 1) % 1; if (f < 0.5) return { u: REACH * (1 - 4 * f), lift: 0, down: true }; const q = (f - 0.5) * 2, e = q * q * (3 - 2 * q); return { u: -REACH + 2 * REACH * e, lift: 0.035 * Math.sin(Math.PI * q), down: false }; };
  const n = one(phase), b = one(phase + 0.5), g = Math.max(0, Math.min(1, gait));
  return { near: { u: n.u * g + 0.02 * (1 - g), lift: n.lift * g, down: n.down && g >= 1 }, far: { u: b.u * g - 0.012 * (1 - g), lift: b.lift * g, down: b.down && g >= 1 } };
}
const HANDS: Record<string, number[][]> = { hold: [[0.19, 0.76], [0.04, 0.5]], strap: [[0.08, 1.1], [0.04, 0.5]], walk: [[-0.1, 0.53], [0.11, 0.55]], stand: [[-0.03, 0.49], [0.05, 0.5]], read: [[0.14, 0.64], [0.16, 0.67]], watch: [[0.13, 0.7], [0.12, 0.66]], talk: [[0.21, 0.7], [0.02, 0.5]], bag: [[0.05, 0.5], [-0.03, 0.51]], sit: [[0.2, 0.52], [0.22, 0.55]], buried: [[0.13, 1.02], [0.2, 0.56]] };

/** Tests only (window.__feet, set by a test; the engine marks a room's surface canvas): where each figure walks, as [room, X, Y, h, walking, seated]. */
const feet = (x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who) => { const t = x as unknown as { __rec?: string; __inv?: DOMMatrix }; if (!t.__rec || !t.__inv) return;
  const m = t.__inv.multiply(x.getTransform()), p = m.transformPoint(new DOMPoint(X, Y));
  (window as unknown as { __feet?: unknown[] }).__feet?.push([t.__rec, p.x, p.y, h * Math.hypot(m.b, m.d), w.pose === 'walk', w.pose === 'sit' || w.pose === 'buried', w.child || w.kind === 'boy' ? 'child' : w.raised ? 'raised' : w.kind ?? '']); };
/** Who he is among the street's real people (public/people/street.json), in which drawing he stands now, and what he carries. Those the
 *  file does not have (seated, seen small behind glass, the conductor at his pole) are drawn below. */
const STEP: Record<string, number> = { boy: 0.767 };
function walker(x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who): Drawn | undefined {
  const S = folk('street'), { kind = 'shirt', pose = 'stand', face = 1 } = w; if (!S || kind === 'conductor' || w.raise || w.veil || ['sit', 'buried', 'strap'].includes(pose)) return;
  const id = w.wet === 'sack' ? 'hood' : w.file ? 'inv' : kind === 'kurta' ? (w.hat === 'pheta' || w.dhoti ? 'dhoti' : 'kurta') : kind, who = S[id]; if (!who) return;
  const moves = pose === 'walk' && (w.gait ?? 1) > 0.4, n = (((Math.floor((w.phase ?? 0) * (STRIDE / (STEP[id] ?? 0.608)) * 8) % 8) + 8) % 8), up = w.wet === 'umbrella' ? 'u' : w.load && id === 'sari' ? 'b' : 'w';
  let p = w.pedal !== undefined ? `k${((Math.floor(w.pedal * 8) % 8) + 8) % 8}` : moves ? `${up}${n}` : w.wet === 'umbrella' ? 'us' : w.grip && kind === 'boy' ? 'p' : w.grip || w.chit || w.file || pose === 'hold' || pose === 'read' || pose === 'talk' ? 'h' : 's';
  if (!who.p[p] && !who.p[p + '~']) p = 's';
  const sari = id === 'sari', plain = id === 'inv' || id === 'hood' || !w.cloth, col: Record<string, string> | undefined = plain ? undefined : sari ? { skirt: w.cloth!, pallu: mixHex(w.cloth!, '#F2F4EA', 0.16), blouse: w.cloth2 ?? '#A9853F' } : { coat: w.cloth!, ...(w.cloth2 && id !== 'kurta' && id !== 'dhoti' ? { legs: w.cloth2 } : {}) }, out: Drawn = { near: [X, Y], far: [X, Y], papers: [] };
  const at = stand(x, who, p, X, Y, h, { face, col, shadow: w.raised ? false : 1, hold: ({ near, far }) => {
    if (w.file) { const [a, b] = far, q = h * 0.085, poly: [number, number][] = [[a - q, b - q * 0.9], [a + q, b - q * 1.1], [a + q * 1.05, b + q * 0.5], [a - q * 0.95, b + q * 0.7]]; cut(x, poly, w.file, h > 90); }
    if (pose === 'read') { const [a, b] = near, q = h * 0.09, poly: [number, number][] = [[a - q, b - q * 1.7], [a + q, b - q * 1.8], [a + q, b + q * 0.2], [a - q, b + q * 0.3]]; cut(x, poly, '#D5DFCE', h > 90); out.papers.push({ poly, hand: near }); }
    const k = 1 - Math.max(0, Math.min(1, w.tuck ?? 0)); if (w.chit && k > 0) { const [a, b] = near, poly: [number, number][] = [[a - h * 0.02 * face, b + h * 0.01], [a + h * 0.09 * face, b], [a + h * 0.09 * face, b - h * 0.065 * k], [a - h * 0.02 * face, b - h * 0.055 * k]]; cut(x, poly, w.chit, h > 90); out.papers.push({ poly, hand: near }); }
  } }); out.near = at.near; out.far = at.far; return out;
}
/**
 * A person standing (or seated) with feet at (X, Y), h px tall. Alive: breathing (shoulders and head rise ~1.2% on a ~3.6 s cycle),
 * and a walk cycle when pose is 'walk' (phase 0..1 drives the legs, the arms swing against them, the body bobs).
 */
export function person(x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who = {}): Drawn {
  if (!w.mono) feet(x, X, Y, h, w);
  const real = w.mono || w.rim ? undefined : walker(x, X, Y, h, w); if (real) return real;
  // the rim: his silhouette in the warm light, a hair to each side and above, under him
  if (w.rim && !w.mono) { const a = x.globalAlpha, d = Math.max(1.2, h * 0.012); x.globalAlpha = a * 0.55 * Math.min(1, w.rim);
    for (const [ox, oy] of [[-d, 0], [d, 0], [0, -d]]) person(x, X + ox, Y + oy, h, { ...w, rim: 0, mono: RIM }); x.globalAlpha = a; }
  const { kind = 'shirt', pose = 'stand', face = 1, cloth = C.paper, cloth2 = '#1F4B55', skin = SKIN[0], hair = '#16302B', t = 0, seed = 0, phase = 0, mono, chit, file, seat = true } = w;
  const walk = pose === 'walk', seated = pose === 'sit' || pose === 'buried', gw = walk ? Math.max(0, Math.min(1, w.gait ?? 1)) : 0, ft = walk ? feetAt(phase, gw) : null;
  // the arms swing against the legs; the body is highest as the feet pass each other
  const breath = 0.012 * Math.sin((t / 3.6 + hash(seed, 3)) * Math.PI * 2), sw = ft ? (ft.near.u / REACH) * gw : 0, bob = ft ? (1 - Math.abs(ft.near.u - ft.far.u) / (2 * REACH)) * 0.012 * gw : 0;
  // standing, the weight moves slowly from leg to leg: the hips shift over the planted feet and the shoulders lean back against them
  const hip = walk || seated || w.grip ? 0 : 0.014 * Math.sin((t / 8.5 + hash(seed, 4)) * Math.PI * 2);
  const U = (u: number, v: number) => u + (v <= 0.5 ? hip * (v / 0.5) : hip * (1 - (v - 0.5) * 1.6)) + (pose === 'read' && v > 0.84 ? 0.012 : 0);
  // everything above the hips rises with the breath
  const V = (v: number) => (v > 0.45 ? 0.45 + (v - 0.45) * (1 + breath) : v) + bob - (pose === 'read' && v > 0.84 ? 0.01 : 0);
  // the lean turns everything above the hips about them (the legs and feet stay put)
  const ln = w.lean ?? 0, lc = Math.cos(ln), ls = Math.sin(ln);
  const S = (u: number, v: number): [number, number] => { let a = U(u, v), b = V(v); if (ln && b > 0.5) { const du = a, dv = b - 0.5; a = du * lc + dv * ls; b = 0.5 + dv * lc - du * ls; } return [X + a * h * face, Y - b * h]; };
  // a point on screen in the body's own (unleaned) coordinates: where a gripping hand goes
  const body = ([px, py]: [number, number]) => { const a = (px - X) / (h * face), b = (Y - py) / h, dv = b - 0.5; return ln ? [a * lc - dv * ls, 0.5 + a * ls + dv * lc] : [a, b]; };
  const col = (c: string) => mono ?? c;
  const shade = (c: string) => mixHex(c, '#13231C', 0.25);
  const poly = (pts: number[][], c: string) => { x.fillStyle = col(c); x.beginPath(); pts.forEach(([u, v], i) => { const [a, b] = S(u, v); if (i) x.lineTo(a, b); else x.moveTo(a, b); }); x.closePath(); x.fill(); };
  const ell = (u: number, v: number, ru: number, rv: number, c: string) => { const [a, b] = S(u, v); x.fillStyle = col(c); x.beginPath(); x.ellipse(a, b, ru * h, rv * h * (v > 0.45 ? 1 + breath : 1), 0, 0, 7); x.fill(); };
  const limb = (a: number[], b: number[], wd: number, c: string) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * wd / 2, ny = (dx / L) * wd / 2; poly([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], c); };
  let [far, near] = HANDS[pose] ?? HANDS.stand; if (walk) { far = [far[0] + sw * 0.09, far[1]]; near = [near[0] - sw * 0.09, near[1]]; }
  // a pad at the chest: the far hand holds it, the near hand writes (the pen's small loops while scribbling)
  const sc = w.scribble ?? 0;
  if (w.pad) { far = seated ? [0.24, 0.6] : [0.15, 0.62]; near = [far[0] + 0.01 + 0.025 * Math.sin(t * 9 + seed) * sc, far[1] + 0.03 + 0.012 * Math.sin(t * 13 + seed * 2) * sc]; }
  if (w.veil) near = [0.2, 0.55];
  // a raised arm: the hand eased from where it was to high over the head, a little in front
  const ra = Math.max(0, Math.min(1, w.raise ?? 0)); if (ra > 0) near = [near[0] + (0.13 - near[0]) * ra, near[1] + (1.15 - near[1]) * ra];
  // V lifts what is above the hips with the breath: undo it so the hand lands on the point (the hand is drawn 0.006 h low)
  if (w.grip) { const [gu, g0] = body(w.grip), gv = g0 - bob; near = [gu, gv > 0.45 ? 0.45 + (gv - 0.45) / (1 + breath) : gv]; }
  // a hand: a palm and a thumb on the side facing forward
  const hand = (u: number, v: number) => {
    // a signalling hand, open and held up: palm out (sell) shows its paler palm, tipped forward; palm in (buy) its back, tipped toward
    // the face; the fingers held up count
    if (ra > 0.6 && (u === near[0] && v === near[1])) {
      const out = w.palm === 'out', tip = out ? 0.012 : -0.012, n = Math.max(0, Math.min(5, w.fingers ?? 5));
      ell(u + tip * 0.5, v, 0.022, 0.024, out ? mixHex(skin, '#E8C9A8', 0.35) : skin);
      for (let i = 0; i < n; i++) { const fu = u + tip - 0.016 + i * 0.008; limb([fu, v + 0.012], [fu + tip, v + 0.05 - Math.abs(i - 1.5) * 0.006], 0.0065, skin); }
      if (n < 5) ell(u - 0.012, v + 0.014, 0.008, 0.01, shade(skin)); // the folded fingers' knuckles
      return;
    }
    ell(u, v - 0.006, 0.021, 0.027, skin); ell(u + 0.016, v + 0.004, 0.009, 0.013, skin); };
  const arm = (hd: number[], c: string, wd = 0.045) => { const sh = [hd[0] > 0 ? 0.03 : -0.03, 0.79], el = w.grip && hd === near ? [(sh[0] + hd[0]) / 2 + 0.02 * Math.sign(hd[0] || 1), (sh[1] + hd[1]) / 2 - 0.05] : hd[1] > 0.95 ? [hd[0] * 0.6 + 0.05, 0.96] : hd[1] > 0.6 ? [hd[0] * 0.35 + 0.04, 0.64] : [hd[0] * 0.5, 0.65]; ell(sh[0], 0.78, wd * 0.62, wd * 0.62, c); limb(sh, el, wd, c); limb(el, hd, wd * 0.85, c); hand(hd[0], hd[1]); };
  const legs = (c: string, top = 0.5, wd = 0.062) => {
    // seated: a stool under the hips, thighs forward to the knee, shins down to the feet (a clerk behind a sill is clipped above them)
    if (seated) { if (pose === 'buried') return; if (seat) poly([[-0.09, 0.43], [0.07, 0.43], [0.07, 0.4], [-0.09, 0.4]], '#3A2A1C'); if (seat) { limb([-0.075, 0.4], [-0.085, 0], 0.016, '#3A2A1C'); limb([0.055, 0.4], [0.065, 0], 0.016, '#3A2A1C'); }
      limb([-0.02, top - 0.03], [0.2, top - 0.02], wd, mixHex(c, '#13231C', 0.2)); limb([0.02, top - 0.04], [0.22, top - 0.03], wd, c);
      limb([0.2, top - 0.02], [0.19, 0.02], wd * 0.9, mixHex(c, '#13231C', 0.2)); limb([0.22, top - 0.03], [0.23, 0.02], wd * 0.9, c);
      poly([[0.18, 0], [0.27, 0], [0.26, 0.025], [0.19, 0.025]], C.ink); poly([[0.21, 0.005], [0.3, 0.005], [0.29, 0.03], [0.22, 0.03]], C.ink); return; } const fF = ft ? [ft.near.u, ft.near.lift] : [0.04, 0], bF = ft ? [ft.far.u, ft.far.lift] : [-0.024, 0];
    // both trouser legs the same cloth, the far one a little in shadow
    limb([-0.025, top], bF, wd, mixHex(c, '#13231C', 0.2)); limb([0.025, top], fF, wd, c);
    poly([[bF[0] - 0.03, bF[1]], [bF[0] + 0.05, bF[1]], [bF[0] + 0.04, bF[1] + 0.025], [bF[0] - 0.02, bF[1] + 0.025]], C.ink); poly([[fF[0] - 0.02, fF[1]], [fF[0] + 0.07, fF[1]], [fF[0] + 0.06, fF[1] + 0.025], [fF[0] - 0.01, fF[1] + 0.025]], C.ink); };
  const torso = (c: string, hem: number, wTop = 0.19, wHem = 0.2) => poly([[-wTop / 2, 0.81], [wTop / 2, 0.81], [wHem / 2, hem], [-wHem / 2, hem]], c);
  // a head in three-quarter profile toward `face`: ear, nose, an eye, and on some men a moustache
  const man = kind !== 'sari' && kind !== 'boy' && hash(seed, 5) < 0.55;
  const head = () => { poly([[-0.022, 0.83], [0.022, 0.83], [0.02, 0.87], [-0.02, 0.87]], shade(skin)); ell(0.012, 0.915, 0.055, 0.064, skin);
    poly([[0.062, 0.93], [0.08, 0.905], [0.062, 0.9]], skin); ell(-0.012, 0.912, 0.011, 0.016, shade(skin));
    poly([[-0.05, 0.93], [0.06, 0.95], [0.06, 0.975], [0, 0.985], [-0.05, 0.965]], hair);
    if (!mono) { ell(0.04, 0.922, 0.0075, 0.006, C.ink); poly([[0.032, 0.936], [0.054, 0.94], [0.052, 0.945], [0.03, 0.942]], hair); if (man) poly([[0.03, 0.886], [0.07, 0.888], [0.066, 0.878], [0.034, 0.877]], hair);
      // mid-shout: the jaw drops and the mouth opens dark under the moustache
      const mo = Math.max(0, Math.min(1, w.mouth ?? 0)); if (mo > 0.05) ell(0.05, 0.87 - mo * 0.008, 0.013, 0.004 + mo * 0.012, '#2A1512'); } };
  // a dhoti: the cloth from the waist to the shins, gathered between the legs, the shins bare below
  const dhoti = () => { if (!w.dhoti || seated) return; const fF = ft ? ft.near.u : 0.04, bF = ft ? ft.far.u : -0.024; poly([[-0.085, 0.52], [0.085, 0.52], [Math.max(fF, bF) + 0.06, 0.13], [(fF + bF) / 2, 0.2], [Math.min(fF, bF) - 0.05, 0.13]], w.dhoti); poly([[-0.02, 0.48], [0.03, 0.48], [0.05, 0.16], [0.0, 0.16]], shade(w.dhoti)); };
  if (kind === 'kurta') { arm(far, shade(cloth)); legs(w.dhoti ? skin : cloth2 === '#1F4B55' ? '#B9C4B0' : cloth2); dhoti(); torso(cloth, 0.3, 0.19, 0.25); arm(near, cloth); head(); if (!w.hat) poly([[-0.055, 0.955], [0.065, 0.955], [0.055, 1.0], [-0.045, 0.995]], C.paper); }
  else if (kind === 'shirt') { arm(far, shade(cloth), 0.04); legs(w.dhoti ? skin : cloth2, 0.5, w.dhoti ? 0.05 : 0.066); dhoti(); torso(cloth, 0.45, 0.2, 0.2); arm(near, cloth, 0.042); head(); }
  else if (kind === 'jacket') { arm(far, shade(cloth2)); legs(shade(cloth2), 0.5, 0.064); torso(cloth2, 0.4, 0.21, 0.21); poly([[-0.012, 0.8], [0.024, 0.8], [0.006, 0.66]], C.paper); if (file) { poly([[-0.03, 0.69], [0.15, 0.67], [0.16, 0.52], [-0.02, 0.535]], C.ink); poly([[-0.02, 0.68], [0.14, 0.66], [0.15, 0.53], [-0.01, 0.545]], file); } arm(near, cloth2); head(); if (!w.hat) { ell(0.012, 0.975, 0.095, 0.016, C.ink); poly([[-0.045, 0.975], [0.07, 0.975], [0.06, 1.04], [-0.035, 1.04]], C.ink); } }
  // the tram's conductor: a khaki tunic buttoned to the neck, belted, khaki trousers; a ticket bag on a strap across him; a peaked cap
  else if (kind === 'conductor') { arm(far, shade(cloth)); legs(shade(cloth), 0.5, 0.064); torso(cloth, 0.42, 0.21, 0.21);
    poly([[-0.105, 0.52], [0.105, 0.52], [0.105, 0.495], [-0.105, 0.495]], '#3A2A1C'); for (const v of [0.76, 0.68, 0.6]) ell(0.012, v, 0.008, 0.008, '#3A2A1C');
    limb([0.07, 0.8], [-0.07, 0.52], 0.016, '#3A2A1C'); poly([[-0.13, 0.55], [-0.04, 0.55], [-0.035, 0.43], [-0.125, 0.43]], '#5E4B2A'); poly([[-0.13, 0.55], [-0.04, 0.55], [-0.045, 0.52], [-0.125, 0.52]], '#3A2A1C');
    arm(near, cloth); head(); poly([[-0.052, 0.965], [0.062, 0.965], [0.07, 1.025], [-0.058, 1.02]], cloth2); poly([[-0.052, 0.965], [0.062, 0.965], [0.062, 0.978], [-0.052, 0.978]], C.ink); poly([[0.055, 0.975], [0.11, 0.968], [0.105, 0.958], [0.05, 0.962]], C.ink); }
  else if (kind === 'sari') { arm(far, skin, 0.038); poly([[-0.1, 0.52], [0.1, 0.52], [0.13, 0], [-0.12, 0]], cloth); torso(cloth2, 0.52, 0.17, 0.17); poly([[0.07, 0.81], [0.1, 0.79], [-0.03, 0.5], [-0.1, 0.52], [-0.09, 0.62]], cloth); poly([[-0.06, 0.8], [-0.015, 0.81], [-0.07, 0.44], [-0.11, 0.46]], shade(cloth)); arm(near, skin, 0.036); head(); ell(-0.05, 0.925, 0.03, 0.03, hair); }
  else { arm(far, skin, 0.04); legs(skin, 0.37, 0.055); poly([[-0.09, 0.5], [0.09, 0.5], [0.1, 0.36], [-0.1, 0.36]], cloth2); torso(cloth, 0.48, 0.18, 0.19); poly([[0.07, 0.8], [0.09, 0.78], [-0.07, 0.5], [-0.09, 0.52]], '#5E4B2A'); poly([[-0.13, 0.55], [-0.04, 0.55], [-0.04, 0.43], [-0.13, 0.43]], '#5E4B2A'); arm(near, skin, 0.04); head(); }
  if (w.hat === 'pheta') { ell(0.0, 0.975, 0.072, 0.042, cloth2); poly([[-0.07, 0.96], [0.07, 0.965], [0.06, 1.0], [-0.06, 1.0]], cloth2); poly([[-0.07, 0.975], [-0.13, 0.9], [-0.1, 0.89], [-0.055, 0.96]], cloth2); }
  if (w.hat === 'topi') poly([[-0.055, 0.955], [0.065, 0.955], [0.055, 1.0], [-0.045, 0.995]], C.ink);
  // the Gandhi cap: white khadi, a boat shape with a crease along its crown
  if (w.hat === 'gandhi') { poly([[-0.06, 0.95], [0.07, 0.952], [0.06, 1.0], [-0.05, 0.998]], C.paper); poly([[-0.05, 0.99], [0.06, 0.992], [0.06, 1.0], [-0.05, 0.998]], shade(C.paper)); }
  // a Parsi broker's cap: tall, dark, its crown sloping back
  if (w.hat === 'parsi') { poly([[-0.058, 0.952], [0.066, 0.952], [0.05, 1.05], [-0.07, 1.035]], '#1B1414'); poly([[-0.058, 0.952], [0.066, 0.952], [0.066, 0.966], [-0.058, 0.966]], '#3A2A24'); }
  // the exchange badge, pinned on the chest's near side
  if (w.badge) { const [bx, by] = [0.045, 0.7]; poly([[bx - 0.018, by + 0.016], [bx + 0.018, by + 0.016], [bx + 0.018, by - 0.016], [bx - 0.018, by - 0.016]], w.badge); ell(bx, by, 0.006, 0.006, C.ink); }
  // the pad or the sauda book, in the far hand at the chest (drawn over the near arm's sleeve, under the writing hand)
  if (w.pad) { const [pu, pv] = far; poly([[pu - 0.035, pv - 0.035], [pu + 0.055, pv - 0.03], [pu + 0.055, pv + 0.05], [pu - 0.035, pv + 0.045]], w.pad); if (w.pad !== C.paper) poly([[pu - 0.035, pv - 0.035], [pu - 0.02, pv - 0.034], [pu - 0.02, pv + 0.046], [pu - 0.035, pv + 0.045]], shade(w.pad));
    for (let i = 0; i < 3; i++) poly([[pu - 0.02, pv + 0.025 - i * 0.018], [pu + 0.04, pv + 0.026 - i * 0.018], [pu + 0.04, pv + 0.022 - i * 0.018], [pu - 0.02, pv + 0.021 - i * 0.018]], w.pad === C.paper ? '#55604F' : '#D9C9A0');
    hand(near[0], near[1]); poly([[near[0] - 0.004, near[1] + 0.03], [near[0] + 0.004, near[1] + 0.03], [near[0] + 0.012, near[1] - 0.01], [near[0] + 0.006, near[1] - 0.012]], C.ink); }
  // hands clasped under a cloth: the cloth hangs over the near hand (and the other's, met at the same place), stirring
  if (w.veil) { const st = Math.sin(t * 2.3 + seed) * 0.008, [cu, cv] = near; poly([[cu - 0.07, cv + 0.06], [cu + 0.08, cv + 0.065 + st], [cu + 0.1 + st, cv - 0.09], [cu + 0.01, cv - 0.11 - st], [cu - 0.08, cv - 0.08]], w.veil); poly([[cu - 0.07, cv + 0.06], [cu + 0.08, cv + 0.065 + st], [cu + 0.075, cv + 0.045], [cu - 0.065, cv + 0.04]], shade(w.veil)); }
  // the paper held at its lower edge, both hands over it
  if (pose === 'read') { poly([[0.1, 0.6], [0.25, 0.615], [0.245, 0.79], [0.095, 0.775]], C.paper); hand(far[0], far[1]); hand(near[0], near[1]); }
  if (pose === 'bag') poly([[0, 0.4], [0.1, 0.4], [0.1, 0.49], [0, 0.49]], '#4A2226');
  const out: Drawn = { near: S(near[0], near[1]), far: S(far[0], far[1]), papers: [] };
  if (pose === 'read') out.papers.push({ poly: ([[0.1, 0.6], [0.25, 0.615], [0.245, 0.79], [0.095, 0.775]] as number[][]).map(([u, v]) => S(u, v)), hand: out.near });
  // a slip between finger and thumb: its corner in the hand; tucked, it slides down into the file
  if (chit) { const k = 1 - Math.max(0, Math.min(1, w.tuck ?? 0)); if (k > 0) { const q = [[near[0] - 0.02, near[1] - 0.01], [near[0] + 0.09, near[1]], [near[0] + 0.09, near[1] + 0.065 * k], [near[0] - 0.02, near[1] + 0.055 * k]]; poly(q, chit); out.papers.push({ poly: q.map(([u, v]) => S(u, v)), hand: out.near }); } }
  return out;
}

/** A ceiling fan seen from below and in front: four blades turning about (X, Y), R px long, flattened by the view. */
export function fan(x: CanvasRenderingContext2D, X: number, Y: number, R: number, t: number) {
  x.fillStyle = C.ink;
  for (let b = 0; b < 4; b++) { const a = t * 5.2 + (b * Math.PI) / 2, c = Math.cos(a), si = Math.sin(a), q = (u: number, w: number): [number, number] => [X + (c * u - si * w) * R, Y + (si * u + c * w) * R * 0.22];
    x.beginPath(); [q(0.12, -0.05), q(1, -0.13), q(1, 0.13), q(0.12, 0.05)].forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill(); }
  x.fillStyle = '#A9853F'; x.beginPath(); x.ellipse(X, Y, R * 0.14, R * 0.08, 0, 0, 7); x.fill();
}

/** Dust in a lamp's light: a few motes drifting up and sideways inside an ellipse, lit as they cross its middle. Flat specks, no glow. */
export function dust(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, t: number, n = 14, col = '#E8E2C4', size = 1.6) {
  x.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const sp = 0.02 + hash(i, 11) * 0.03, u = (hash(i, 12) + t * sp) % 1, v = ((hash(i, 13) - t * sp * 0.6) % 1 + 1) % 1;
    const px = cx + (u * 2 - 1) * rx + Math.sin(t * 0.7 + i) * rx * 0.08, py = cy + (v * 2 - 1) * ry, d = ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2;
    if (d > 1) continue; x.globalAlpha = (1 - d) * (0.45 + 0.4 * Math.sin(t * 1.3 + i * 2.1)); x.fillRect(px, py, size, size);
  }
  x.globalAlpha = 1;
}

/** Now and then (every ~`every` s) a few birds cross the sky band between y0 and y1, wings beating. */
export function birds(x: CanvasRenderingContext2D, t: number, W: number, y0: number, y1: number, k = 1, every = 13, col = '#13231C') {
  const n = Math.floor(t / every), f = (t % every) / 7; if (f > 1) return;
  const dir = hash(n, 21) < 0.5 ? 1 : -1, by = y0 + (y1 - y0) * hash(n, 22), count = 3 + Math.floor(hash(n, 23) * 3);
  x.strokeStyle = col; x.lineWidth = 1.5 * k; x.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const X = dir > 0 ? -40 + (W + 80) * f - i * 22 * k : W + 40 - (W + 80) * f + i * 22 * k, Y = by + (i % 2) * 9 * k + Math.sin(t * 2 + i) * 3 * k - f * 20 * k, s = (5 + hash(i, n) * 2) * k, a = Math.sin(t * 11 + i * 1.7) * 0.6;
    x.beginPath(); x.moveTo(X - s, Y - s * a); x.quadraticCurveTo(X - s * 0.4, Y - s * 0.5, X, Y); x.quadraticCurveTo(X + s * 0.4, Y - s * 0.5, X + s, Y - s * a); x.stroke();
  }
}

/** A sheet of paper under a fan: pinned at its foot, its top edge lifting and falling. */
export function flutter(x: CanvasRenderingContext2D, X: number, Y: number, w: number, h: number, t: number, seed = 0, col = C.paper, mark = C.ink) {
  const a = Math.sin(t * 5.5 + seed * 3) * 0.5 + Math.sin(t * 9.1 + seed) * 0.25, lift = (0.55 + 0.45 * a) * h;
  x.fillStyle = col; x.beginPath(); x.moveTo(X - w / 2, Y); x.lineTo(X + w / 2, Y); x.quadraticCurveTo(X + w / 2 + a * w * 0.2, Y - lift * 0.6, X + w / 2 + a * w * 0.35, Y - lift); x.lineTo(X - w / 2 + a * w * 0.3, Y - lift * 0.95); x.closePath(); x.fill();
  x.fillStyle = mark; x.globalAlpha = 0.5; x.fillRect(X - w * 0.3, Y - lift * 0.5, w * 0.5, Math.max(1, h * 0.06)); x.globalAlpha = 1;
}

export type Anchor = { x: number; y: number; h: number; kind: Who['kind']; pose: Who['pose']; face: number; cloth: string; cloth2: string; skin: string; clip?: number; role?: string; fig?: string };

/**
 * A painted figure cut-out named in the scene manifest (variant.figures; FIGURE_BRIEF.md): a transparent image, or a strip of
 * `frames` equal frames left to right for a walk cycle; `foot` is where the feet touch the ground, as a share of one frame
 * (default bottom centre); `face` is the way the painted figure looks (1 = right).
 */
export type FigSrc = { src: string; frames?: number; foot?: [number, number]; face?: number };
export type Figs = Record<string, FigSrc> | undefined;
const figImgs = new Map<string, HTMLImageElement>();
const figImg = (src: string) => { let i = figImgs.get(src); if (!i) { i = new Image(); i.decoding = 'async'; i.src = src; figImgs.set(src, i); } return i.complete && i.naturalWidth ? i : null; };

/** The manifest's cut-out for `key` when it names one and it has loaded, else the code-drawn placeholder (person). Same feet, same height. */
export function figure(x: CanvasRenderingContext2D, figs: Figs, key: string | undefined, X: number, Y: number, h: number, w: Who = {}) {
  const f = key ? figs?.[key] : undefined, im = f && !w.mono ? figImg(f.src) : null;
  if (!f || !im) return person(x, X, Y, h, w);
  feet(x, X, Y, h, w);
  const n = f.frames ?? 1, fw = im.naturalWidth / n, fh = im.naturalHeight, [ax, ay] = f.foot ?? [0.5, 1];
  const fr = n > 1 && w.pose === 'walk' ? Math.floor((((w.phase ?? 0) % 1) + 1) % 1 * n) : 0, s = h / (fh * ay);
  const breath = 1 + (w.pose === 'walk' ? 0 : 0.006 * Math.sin(((w.t ?? 0) / 3.6 + hash(w.seed ?? 0, 3)) * Math.PI * 2));
  x.save(); x.translate(X, Y); if ((w.face ?? 1) * (f.face ?? 1) < 0) x.scale(-1, 1); x.scale(s, s * breath);
  x.drawImage(im, fr * fw, 0, fw, fh, -fw * ax, -fh * ay, fw, fh); x.restore();
}
/**
 * The painting's people, drawn live so they breathe (lib/sprites person). `each` may move one (dx in image px), change its pose,
 * fade it (alpha) or hide it; a seated clerk is clipped at his counter's sill so the counter stays in front of him.
 */
export function crowd(x: CanvasRenderingContext2D, people: Anchor[] | undefined, P: (p: number[]) => [number, number], k: number, t: number, each?: (a: Anchor, i: number) => (Partial<Who> & { dx?: number; alpha?: number; hide?: boolean }) | void, figs?: Figs) {
  people?.forEach((a, i) => {
    const o = each?.(a, i) ?? {}; if (o.hide || o.alpha === 0) return;
    const [X, Y] = P([a.x + (o.dx ?? 0), a.y]);
    x.save(); if (o.alpha !== undefined) x.globalAlpha = o.alpha;
    if (a.clip !== undefined) { const [, cy] = P([a.x, a.clip]); x.beginPath(); x.rect(X - a.h * k, cy - a.h * k * 2, a.h * k * 2, a.h * k * 2); x.clip(); }
    figure(x, figs, a.fig ?? a.role, X, Y, a.h * k, { kind: a.kind, pose: a.pose, face: a.face, cloth: a.cloth, cloth2: a.cloth2, skin: a.skin, t, seed: i, ...o });
    x.restore();
  });
}

/** Squash and stretch after an impact at time t0: a decaying wobble (sx, sy), area kept. */
export function squash(t: number, t0: number, amt = 0.35): [number, number] {
  const a = t - t0; if (a < 0 || a > 1.2) return [1, 1];
  const s = 1 + amt * Math.exp(-a * 5) * Math.cos(a * 22); return [s, 1 / s];
}

/**
 * Where the tram is in its loop (0 = at the stop, 1 = far up the street) and how visible: it waits at the stop, pulls away
 * (easing in), is lost up the street, and the next one comes down and eases to a stop. Sampled from the painting at a few distances.
 */
export function tramAt(t: number, CYCLE = 44): [number, number] {
  const c = ((t % CYCLE) + CYCLE) % CYCLE, e = (u: number) => u * u * (3 - 2 * u);
  if (c < 8) return [0, 1];
  if (c < 24) { const u = (c - 8) / 16; return [e(u), Math.min(1, (1 - u) / 0.12)]; }
  if (c < 27) return [1, 0];
  if (c < 43) { const u = (c - 27) / 16; return [1 - e(u), Math.min(1, u / 0.12)]; }
  return [0, 1];
}

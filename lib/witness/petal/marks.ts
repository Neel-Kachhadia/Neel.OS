// What fingers have drawn on the fogged glass, kept as data: every line, who drew it, and when. Nothing is ever erased or tidied (STORY.md: the final ticket
// prints the fifth petal exactly as it was drawn). Pure logic, no drawing. Measure: glass heights, x from 0 to the glass's aspect, y from 0 at the top.
export type Who = 'she' | 'you';
export type P = [number, number, /** seconds since the line began */ number];
export type Line = { who: Who; w: number; /** a fingertip, or the wide wipe at the end */ wide: boolean; pts: P[]; done: boolean };
/** water that a finger leaves: sits at the end of a line, stands inside it, or runs down from it */
export type Bead = { x: number; y: number; r: number; long: number; seed: number; /** a drip: how fast now, how far it will go, where it began */ v: number; to: number; from: number; who: Who; wait: number };
export type Seg = { ax: number; ay: number; bx: number; by: number; w: number; who: Who };
export type Flower = { x: number; y: number; /** length of a petal */ len: number; half: number };

const D = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const length = (p: P[]) => { let l = 0; for (let i = 1; i < p.length; i++) l += D(p[i], p[i - 1]); return l; };
/** five places, a fifth of a circle apart; the empty one is at the upper right, clear of her arm and in nobody's way */
export const GAP = -58, TURN = [GAP + 74, GAP + 145, GAP + 215, GAP + 286], /** how much of the fifth she draws before she stops and looks at us */ BEGUN = 0.30;
/** one petal as a child draws it: out from the middle, round, and back, in one stroke; no two alike. u from 0 to 1 */
export function petal(f: Flower, turn: number, seed: number, u: number): [number, number] {
  const r = (k: number) => { const v = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; };
  const a = (turn + r(1) * 8) * Math.PI / 180, len = f.len * (1 + r(2) * 0.16), half = f.half * (1 + r(3) * 0.22), q = u * (1.02 + r(4) * 0.03) - 0.005, t = Math.PI * 2 * q;
  // a drop shape: narrow at the middle of the flower, round outside
  const along = len * (0.5 - 0.5 * Math.cos(t)) + f.len * 0.23, side = half * Math.sin(t) * (0.34 + 0.66 * (0.5 - 0.5 * Math.cos(t))) * -1 + f.len * 0.018 * Math.sin(t * 2.3 + seed * 3) + r(5) * f.len * 0.05 * q;
  return [f.x + Math.cos(a) * along - Math.sin(a) * side, f.y + Math.sin(a) * along + Math.cos(a) * side];
}
/** its stem, from under the lowest petal down to the end of her breath */
export const stem = (f: Flower, u: number): [number, number] => [f.x + f.len * (0.05 - 0.02 * u - 0.20 * u * u), f.y + f.len * (1.27 + 0.46 * u)];
/** the place where the fifth would be */
export const gapAt = (f: Flower): [number, number] => { const a = GAP * Math.PI / 180, r = f.len * 0.78; return [f.x + Math.cos(a) * r, f.y + Math.sin(a) * r]; };

export class Marks {
  lines: Line[] = []; beads: Bead[] = []; /** shapes that closed: their outline, and when */ shapes: { who: Who; pts: [number, number][] }[] = [];
  /** new since the picture was last brought up to date */ fresh: Seg[] = []; private seed = 1;
  private r() { this.seed = (this.seed * 16807 + 11) % 2147483647; return this.seed / 2147483647; }
  constructor(public flower: Flower) { this.seed = 4711; }
  start(who: Who, x: number, y: number, w: number, wide = false): Line { const l: Line = { who, w, wide, pts: [[x, y, 0]], done: false }; this.lines.push(l); this.fresh.push({ ax: x, ay: y, bx: x, by: y + 1e-4, w, who }); return l; }
  /** on to here. Points closer together than a fifth of the line's width add nothing */
  to(l: Line, x: number, y: number, t: number) {
    const a = l.pts[l.pts.length - 1], d = D(a, [x, y]); if (d < l.w * 0.2) return; l.pts.push([x, y, t]); this.fresh.push({ ax: a[0], ay: a[1], bx: x, by: y, w: l.w, who: l.who });
    // a few small drops stay behind in the wiped line
    if (!l.wide && this.r() < d * 13) this.beads.push({ x: x + (this.r() - 0.5) * l.w * 1.1, y: y + (this.r() - 0.5) * l.w * 1.1, r: 0.0016 + this.r() * 0.0018, long: 0, seed: this.r(), v: 0, to: 0, from: y, who: l.who, wait: 0 });
  }
  /** the finger is lifted: a heavier drop where the line ends, and a drip or two from its lowest places */
  end(l: Line) {
    if (l.done) return; l.done = true; const p = l.pts, e = p[p.length - 1]; if (l.who === 'she' && this.lines[0] === l) return; /* the middle of the flower stays plain */ if (l.wide) { this.drip(l, 3); return; }
    this.beads.push({ x: e[0], y: e[1] + l.w * 0.35, r: Math.min(0.0105, l.w * 0.5), long: 0.15, seed: this.r(), v: 0, to: 0, from: e[1], who: l.who, wait: 0 }); if (l.who === 'she' && length(p) > 0.12) { /* two short drips on the whole flower, no more */ this.ran++; if (this.ran === 2 || this.ran === 3) this.drip(l, 1); } else if (length(p) > 0.12) this.drip(l, 1);
  }
  private ran = 0;
  private drip(l: Line, n: number) { const low = [...l.pts].sort((a, b) => b[1] - a[1]); for (let i = 0; i < n && low.length; i++) { const p = low[Math.floor(this.r() * low.length * 0.22) + (i ? Math.floor(low.length * 0.1) : 0)] ?? low[0]; this.beads.push({ x: p[0], y: p[1] + l.w * 0.7, r: 0.0042 + this.r() * 0.0022, long: 0.5, seed: this.r(), v: 0, to: p[1] + l.w + 0.025 + this.r() * 0.04, from: p[1], who: l.who, wait: 0.3 + i * 0.9 + this.r() * 0.8 }); } }
  /** drips run, slower and slower, and leave a thin clean track in the colour of whoever drew the line */
  step(dt: number) { for (const b of this.beads) { if (!b.to) continue; if ((b.wait -= dt) > 0) continue; const left = b.to - b.y; if (left < 0.001) { b.to = 0; b.long = 0.25; continue; } const y = b.y; b.y += left * (1 - Math.exp(-dt * 0.75)); this.fresh.push({ ax: b.x, ay: y - 0.002, bx: b.x, by: b.y, w: b.r * 0.5, who: b.who }); } }

  // ---- what counts
  /** is this place in the gap, or near enough that nobody could mean anything else */
  near(x: number, y: number) { const f = this.flower, g = gapAt(f), d = D(g, [x, y]); if (d > f.len * 1.15) return false; /* nearer to the empty place than to any of the four */ const a = (Math.atan2(y - f.y, x - f.x) * 180) / Math.PI, off = Math.abs(((a - GAP + 540) % 360) - 180), r = Math.hypot(x - f.x, y - f.y); return r < f.len * 0.3 || off < 50 || d < f.len * 0.5; }
  /** a line that goes through the gap, whichever end it began at */
  fifth(l: Line) { const f = this.flower, ok = (x: number, y: number) => this.near(x, y) && Math.hypot(x - f.x, y - f.y) > f.len * 0.22; return l.pts.some((p, i) => { if (ok(p[0], p[1])) return true; if (!i) return false; /* a quick finger: also what lies between two points */ const a = l.pts[i - 1], n = Math.ceil(D(a, p) / (f.len * 0.12)); for (let k = 1; k < n; k++) if (ok(a[0] + ((p[0] - a[0]) * k) / n, a[1] + ((p[1] - a[1]) * k) / n)) return true; return false; }); }
  /** the visitor's lines near the gap */
  get yours() { return this.lines.filter((l) => l.who === 'you' && !l.wide && this.fifth(l)); }

  /** does this line close a shape, alone, against the flower, or together with one drawn before it? Then that shape, or null. The line itself is not touched */
  closes(l: Line): [number, number][] | null {
    const p = l.pts, n = p.length, len = length(p), xy = (q: P[]) => q.map((v) => [v[0], v[1]] as [number, number]); if (n < 5 || len < l.w * 4) return null;
    // it crosses itself: the loop between the two times it was there
    for (let i = 0; i < n - 4; i++) for (let j = n - 2; j > i + 3; j--) if (cross(p[i], p[i + 1], p[j], p[j + 1])) { const q = xy(p.slice(i + 1, j + 1)); q.unshift(meet(p[i], p[i + 1], p[j], p[j + 1])); if (area(q) > l.w * l.w * 1.5) return q; }
    const gap = D(p[0], p[n - 1]), wide = area(xy(p)) > l.w * l.w * 1.5; if (!wide) return null; if (gap < Math.max(l.w * 2.2, len * 0.2)) return xy(p);
    // both ends rest on the flower, as a petal's do
    const rests = (q: P) => D(q, [this.flower.x, this.flower.y]) < this.flower.len * 0.42 || this.lines.some((o) => o.who === 'she' && o.pts.some((v) => D(v, q) < l.w + o.w + 0.012)); if (gap < len * 0.5 && rests(p[0]) && rests(p[n - 1])) return xy(p);
    // two lines, one for each side
    for (const o of this.lines) { if (o === l || o.who !== l.who || !o.done || o.wide || o.pts.length < 3) continue; const a = o.pts[0], b = o.pts[o.pts.length - 1], t = Math.max(0.035, l.w * 2.4); if (D(p[0], b) < t && D(p[n - 1], a) < t) return xy([...o.pts, ...p]); if (D(p[0], a) < t && D(p[n - 1], b) < t) return xy([...[...o.pts].reverse(), ...p]); }
    return null;
  }
  /** what the last ticket will print: the visitor's lines in petal lengths, from the middle of the flower */
  keep() { const f = this.flower, n = (v: number) => +v.toFixed(4); return { v: 1, petal: { len: n(f.len) }, by: this.lines.some((l) => l.who === 'you' && !l.wide && this.fifth(l)) ? 'you' : 'she', lines: this.lines.filter((l) => l.who === 'you' && !l.wide).map((l) => ({ w: n(l.w / f.len), pts: l.pts.map((p) => [n((p[0] - f.x) / f.len), n((p[1] - f.y) / f.len), +p[2].toFixed(3)]) })) }; }
}
const cross = (a: P, b: P, c: P, d: P) => { const o = (p: P, q: P, r: P) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
/** where two crossing strokes cross */
const meet = (a: P, b: P, c: P, d: P): [number, number] => { const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1], t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / (rx * sy - ry * sx || 1e-9); return [a[0] + rx * t, a[1] + ry * t]; };
export const area = (p: [number, number][]) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s / 2); };

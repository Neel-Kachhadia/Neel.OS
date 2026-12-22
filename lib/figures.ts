/**
 * The figure pipeline (CAST.md): people as whole-body pose images, never cut into limbs. Art from scripts/cast-art.mjs
 * (public/cast/<type>/manifest.json and its WebP files); loaded per room when a room asks for its types, never in the first load.
 *
 * - Placement: the pose's feet anchor sits on the floor at (X, Y), the figure `h` tall (the type's reference pose; other poses keep
 *   the same scale), so depth scale comes from whoever projects the floor. A flat contact shadow under the feet, drawn in code.
 * - Motion: a pose swap is a short crossfade or an ink wipe up from the feet; the whole body sways a little about the feet, breathes
 *   (a slight stretch), bobs while talking, hops, and turns by squashing through edge-on. Only loose items (a cloth end, a paper)
 *   have physics: a damped pendulum hung from its point on the pose, pushed by the body's own movement.
 * - Recolour: each clothing region (a mask per pose) is multiplied by the person's colour, so one type dresses several people.
 *   The art paints recolourable clothing light (white or pale), since a multiply only darkens.
 * - The clickable cue is light: a warm pool on the floor and the figure lit warmer. Never an outline.
 * - No merging: `separate` keeps people at one depth a minimum gap apart, nearer people drawn later (in front).
 */
import type { Drawn } from './sprites';
type Src = { webp: string; avif: string; w: number; h: number };
type PoseArt = { w: number; h: number; foot: [number, number]; body: [number, number]; src: Record<'1x' | '2x', Src>; masks: Record<string, string> };
type LooseArt = { src: string; w: number; h: number; pivot: [number, number]; behind: boolean; at: Record<string, [number, number]> };
export type Manifest = { type: string; max: number; head: number; ref: number; regions: string[]; poses: Record<string, PoseArt>; loose: Record<string, LooseArt> };
type Loaded = { m: Manifest; size: '1x' | '2x'; img: Map<string, ImageBitmap>; mask: Map<string, ImageBitmap>; loose: Map<string, ImageBitmap> };

export type Look = Record<string, string | undefined>;
export type Figure = {
  id: string; type: string; pose: string; X: number; Y: number; h: number; face?: number; look?: Look;
  /** 0..1: talking (the body bobs) */ talk?: number; /** 0..1: the clickable cue's light */ cue?: number;
  /** the swap's style */ swap?: 'fade' | 'wipe'; t: number; dt: number; alpha?: number;
};
export type Placed = { box: [number, number, number, number]; body: [number, number]; foot: [number, number]; head: number; near: [number, number]; far: [number, number] };

const BASE = '/cast/', TYPES = new Map<string, Promise<Loaded | null>>(), READY = new Map<string, Loaded>();
const bmp = async (url: string) => { const i = new Image(); i.decoding = 'async'; i.src = url; await i.decode(); return createImageBitmap(i); };

/** Loads a type's poses (and masks, loose items) at the size its largest on-screen height needs on this screen; null if missing. */
export function loadType(type: string): Promise<Loaded | null> {
  let p = TYPES.get(type);
  if (!p) {
    p = (async () => {
      try {
        const m = (await (await fetch(`${BASE}${type}/manifest.json`)).json()) as Manifest, dpr = Math.min(2, globalThis.devicePixelRatio || 1);
        const size: '1x' | '2x' = dpr <= 1.05 ? '1x' : '2x', /* (1 x: the largest on-screen height at 1 px a px) */ img = new Map<string, ImageBitmap>(), mask = new Map<string, ImageBitmap>(), loose = new Map<string, ImageBitmap>();
        await Promise.all([
          ...Object.entries(m.poses).map(async ([k, a]) => { img.set(k, await bmp(BASE + type + '/' + a.src[size].webp)); }),
          ...Object.entries(m.poses).flatMap(([k, a]) => Object.entries(a.masks).map(async ([r, f]) => { mask.set(`${k}.${r}`, await bmp(BASE + type + '/' + f)); })),
          ...Object.entries(m.loose).map(async ([k, l]) => { loose.set(k, await bmp(BASE + type + '/' + l.src)); }),
        ]);
        const L = { m, size, img, mask, loose }; READY.set(type, L); return L;
      } catch { return null; }
    })();
    TYPES.set(type, p);
  }
  return p;
}
export const ready = (type: string) => READY.get(type) ?? null;

// ---- recoloured poses, baked once per look ----
const BAKED = new Map<string, ImageBitmap | OffscreenCanvas | HTMLCanvasElement>();
const canvas = (w: number, h: number) => (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
const WARM = '#FFD98A';
function baked(L: Loaded, pose: string, look: Look | undefined, lit: boolean) {
  const key = `${L.m.type}|${pose}|${L.size}|${L.m.regions.map((r) => look?.[r] ?? '').join(',')}|${lit ? 1 : 0}`;
  let b = BAKED.get(key); if (b) return b;
  const src = L.img.get(pose)!, c = canvas(src.width, src.height), o = c.getContext('2d') as CanvasRenderingContext2D;
  o.drawImage(src, 0, 0);
  for (const r of L.m.regions) { const col = look?.[r], mk = L.mask.get(`${pose}.${r}`); if (!col || !mk) continue;
    const t = canvas(src.width, src.height), q = t.getContext('2d') as CanvasRenderingContext2D;
    q.drawImage(mk, 0, 0, src.width, src.height); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, src.width, src.height);
    o.globalCompositeOperation = 'multiply'; o.drawImage(t, 0, 0); o.globalCompositeOperation = 'source-over'; }
  // the cue: lit warmer (a flat warm wash over the figure, inside its own shape)
  if (lit) { o.globalCompositeOperation = 'source-atop'; o.globalAlpha = 0.2; o.fillStyle = WARM; o.fillRect(0, 0, src.width, src.height); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; }
  b = 'transferToImageBitmap' in c ? c.transferToImageBitmap() : c;
  BAKED.set(key, b); return b;
}

// ---- each person's motion state ----
type Hang = { a: number; v: number };
type St = { pose: string; prev: string; at: number; face: number; from: number; turnAt: number; hopAt: number; x: number; vx: number; hang: Map<string, Hang>; seed: number };
const ST = new Map<string, St>();
const seedOf = (id: string) => { let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return ((h >>> 0) % 1000) / 1000; };
/** A small hop (a step up, a start of surprise). */
export function hop(id: string, t: number) { const s = ST.get(id); if (s) s.hopAt = t; }
const SWAP = 0.14, TURN = 0.18, HOP = 0.28;
const ease = (k: number) => k * k * (3 - 2 * k);
const LOG = () => (globalThis as { __figLog?: Map<string, unknown> }).__figLog;

/** Draws one figure; null until its type has loaded. Returns where it landed (stage px). */
export function drawFigure(x: CanvasRenderingContext2D, f: Figure): Placed | null {
  const L = ready(f.type); if (!L) { void loadType(f.type); return null; }
  const m = L.m, pose = m.poses[f.pose] ? f.pose : Object.keys(m.poses)[0], face = (f.face ?? 1) < 0 ? -1 : 1;
  let s = ST.get(f.id);
  if (!s) { s = { pose, prev: pose, at: -1, face, from: face, turnAt: -1, hopAt: -1, x: f.X, vx: 0, hang: new Map(), seed: seedOf(f.id) }; ST.set(f.id, s); }
  if (pose !== s.pose) { s.prev = s.pose; s.pose = pose; s.at = f.t; }
  if (face !== s.face) { s.from = s.face; s.face = face; s.turnAt = f.t; }
  const dt = Math.max(1e-3, Math.min(0.1, f.dt || 1 / 60)); s.vx += ((f.X - s.x) / dt - s.vx) * Math.min(1, dt * 8); s.x = f.X;
  const k = f.h / m.ref, still = !f.dt; // (no time step: drawn still, as in reduced motion)
  // whole-body motion about the feet
  const ph = s.seed * 6.28, sway = still ? 0 : 0.006 * Math.sin(f.t * 0.9 + ph), breath = still ? 1 : 1 + 0.006 * Math.sin(f.t * 2.1 + ph);
  const talk = still ? 0 : (f.talk ?? 0) * Math.abs(Math.sin(f.t * 9 + ph)), hk = s.hopAt >= 0 ? (f.t - s.hopAt) / HOP : 1, hopY = hk < 1 ? Math.sin(Math.PI * Math.max(0, hk)) * f.h * 0.04 : 0;
  const tk = s.turnAt >= 0 ? Math.min(1, (f.t - s.turnAt) / TURN) : 1, sx = tk < 1 ? (tk < 0.5 ? s.from : s.face) * Math.max(0.08, Math.abs(1 - 2 * ease(tk))) : s.face;
  const head = f.h * m.head * breath, a0 = x.globalAlpha * (f.alpha ?? 1), P = m.poses[pose];
  // the contact shadow: flat ink, a little smaller in the air
  const bw = (P.body[1] - P.body[0]) * k, sh = 1 - Math.min(0.4, hopY / (f.h * 0.05));
  x.save(); x.globalAlpha = a0 * 0.24 * sh; x.fillStyle = '#1E2524'; x.beginPath(); x.ellipse(f.X, f.Y, Math.max(2, bw * 0.62 * sh), Math.max(1, f.h * 0.022 * sh), 0, 0, 7); x.fill(); x.restore();
  // the cue: a warm pool of light on the floor
  const cue = Math.max(0, Math.min(1, f.cue ?? 0));
  if (cue > 0.01) { x.save(); x.globalAlpha = a0 * 0.4 * cue; x.fillStyle = '#F2E8C8'; x.beginPath(); x.ellipse(f.X, f.Y, bw * 1.3, f.h * 0.06, 0, 0, 7); x.fill(); x.restore(); }
  const put = (name: string, alpha: number, clip?: [number, number]) => {
    const A = m.poses[name] ?? P, im = baked(L, name, f.look, false), s2 = A.h / im.height; // (the bitmap's px to the 2 x art's px)
    x.save(); x.translate(f.X, f.Y - hopY - talk * f.h * 0.006); x.rotate(sway + talk * 0.004 * s.face); x.scale(sx * k, k * breath);
    if (clip) { x.beginPath(); x.rect(-A.w, -A.h * clip[1], A.w * 3, A.h * (clip[1] - clip[0])); x.clip(); }
    // the loose items behind the body
    looseAll(x, L, s, name, A, true, still);
    x.globalAlpha = a0 * alpha; x.drawImage(im, -A.foot[0], -A.foot[1], im.width * s2, im.height * s2);
    if (cue > 0.01) { x.globalAlpha = a0 * alpha * cue; x.drawImage(baked(L, name, f.look, true), -A.foot[0], -A.foot[1], im.width * s2, im.height * s2); }
    x.globalAlpha = a0 * alpha; looseAll(x, L, s, name, A, false, still);
    x.restore();
  };
  if (!still) stepLoose(L, s, f, dt, k);
  const sk = s.at >= 0 ? Math.min(1, (f.t - s.at) / SWAP) : 1;
  if (sk >= 1 || still) put(pose, 1);
  else if ((f.swap ?? 'fade') === 'wipe') { const e = ease(sk); put(s.prev, 1, [e, 1.02]); put(pose, 1, [-0.02, e]); } // the new pose inked in from the feet up
  else { put(s.prev, 1 - ease(sk)); put(pose, ease(sk)); }
  const e0 = f.X - sx * k * P.foot[0], e1 = f.X + sx * k * (P.w - P.foot[0]), box: [number, number, number, number] = [Math.min(e0, e1), f.Y - hopY - P.foot[1] * k, Math.max(e0, e1), f.Y - hopY];
  const bx = (u: number) => f.X + s.face * (u - P.foot[0]) * k, body: [number, number] = [Math.min(bx(P.body[0]), bx(P.body[1])), Math.max(bx(P.body[0]), bx(P.body[1]))];
  const out: Placed = { box, body, foot: [f.X, f.Y - hopY], head, near: [f.X + s.face * f.h * 0.12, f.Y - f.h * 0.5], far: [f.X - s.face * f.h * 0.1, f.Y - f.h * 0.5] };
  LOG()?.set(f.id, { ...out, h: f.h, pose, t: f.t });
  return out;
}

// ---- one drawing kept as an image (lib/baked: the drawn people until their pose art arrives) ----
/** A drawing with its feet at (ax, ay) of its own px, made at sx, sy device px per stage px; the hands and papers from the feet. */
export type Baked = { im: ImageBitmap | OffscreenCanvas | HTMLCanvasElement; mono?: ImageBitmap | OffscreenCanvas | HTMLCanvasElement; ax: number; ay: number; sx: number; sy: number; r: Drawn };
const RIM = '#F4DFA0';
/** Puts it on the canvas, feet at (X, Y), with the whole-body motion every figure has (a sway about the feet, a breath) when `t` is
 *  given; `rim` 0..: the warm light at his edge. Held still, it lands on whole device px, pixel for pixel as it was drawn. */
export function drawBaked(x: CanvasRenderingContext2D, b: Baked, X: number, Y: number, h: number, o: { t?: number; seed: number; rim: number; smooth: boolean }): Drawn {
  const m = x.getTransform(), ph = o.seed * 6.28, a = o.t === undefined ? 0 : 0.006 * Math.sin(o.t * 0.74 + ph), br = o.t === undefined ? 1 : 1 + 0.005 * Math.sin(o.t * 1.75 + ph);
  const kx = m.a / b.sx, ky = m.d / b.sy, snap = o.t === undefined && !o.smooth && Math.abs(kx - 1) < 1e-3 && Math.abs(ky - 1) < 1e-3, fx = m.a * X + m.e, fy = m.d * Y + m.f, al = x.globalAlpha;
  x.save(); x.setTransform(1, 0, 0, 1, snap ? Math.round(fx) : fx, snap ? Math.round(fy) : fy); if (a) x.rotate(a); if (!snap) x.scale(kx, ky * br);
  if (o.rim > 0) {
    if (!b.mono) { const c = canvas(b.im.width, b.im.height), g = c.getContext('2d') as CanvasRenderingContext2D; g.drawImage(b.im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = RIM; g.fillRect(0, 0, b.im.width, b.im.height); b.mono = 'transferToImageBitmap' in c ? c.transferToImageBitmap() : c; }
    const d = Math.max(1.2, h * 0.012) * Math.max(1, o.rim) * b.sy; x.globalAlpha = al * Math.min(0.9, 0.55 * o.rim);
    for (const [u, v] of [[-d, 0], [d, 0], [0, -d]]) x.drawImage(b.mono, u - b.ax, v - b.ay); x.globalAlpha = al;
  }
  x.drawImage(b.im, -b.ax, -b.ay); x.restore();
  const at = ([u, v]: [number, number]): [number, number] => [X + u - a * v * br, Y + v * br + a * u]; // (small angles; where the hands are drawn)
  return { near: at(b.r.near), far: at(b.r.far), papers: b.r.papers.map((p) => ({ poly: p.poly.map(at), hand: at(p.hand) })) };
}

/** The loose items' physics, once a frame: each a damped pendulum from its point, pushed by the body's sideways movement. */
function stepLoose(L: Loaded, s: St, f: Figure, dt: number, k: number) {
  for (const [name, l] of Object.entries(L.m.loose)) {
    let g = s.hang.get(name); if (!g) { g = { a: 0, v: 0 }; s.hang.set(name, g); }
    const len = Math.max(1, (l.h - l.pivot[1]) * k), acc = (-s.vx * s.face) / len * 0.9;
    g.v += (-38 * g.a - 5.5 * g.v + acc - Math.sin(f.t * 1.7 + s.seed * 6) * 0.4) * dt; g.a = Math.max(-0.7, Math.min(0.7, g.a + g.v * dt));
  }
}
/** The loose items on this pose, behind the body or in front of it, at their swing. */
function looseAll(x: CanvasRenderingContext2D, L: Loaded, s: St, pose: string, A: PoseArt, behind: boolean, still: boolean) {
  for (const [name, l] of Object.entries(L.m.loose)) {
    if (l.behind !== behind) continue; const at = l.at[pose], im = L.loose.get(name); if (!at || !im) continue;
    x.save(); x.translate(at[0] - A.foot[0], at[1] - A.foot[1]); x.rotate(still ? 0 : s.hang.get(name)?.a ?? 0); x.drawImage(im, -l.pivot[0], -l.pivot[1], l.w, l.h); x.restore();
  }
}

/** Keeps people at one depth apart: items closer than `band` in depth and nearer than their half-widths plus `gap`
 *  are pushed apart sideways, equally (x, r and gap in one unit, the ring's screen px; z and band in the depth's own). Returns each
 *  one's offset; their own positions (the simulation's) are not changed. */
export function separate<T extends { id: string | number; x: number; z: number; r: number }>(items: T[], gap: number, band: number): Map<T['id'], number> {
  const dx = new Map<T['id'], number>(items.map((i) => [i.id, 0]));
  for (let it = 0; it < 40; it++) { // (a crowded row settles in a few dozen passes; it stops when nobody moves)
    let moved = false;
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j]; if (Math.abs(a.z - b.z) >= band) continue;
      const xa = a.x + dx.get(a.id)!, xb = b.x + dx.get(b.id)!, need = a.r + b.r + gap, d = xb - xa;
      if (Math.abs(d) >= need) continue;
      const push = (need - Math.abs(d)) / 2 + 1e-4, sgn = d === 0 ? (String(a.id) < String(b.id) ? 1 : -1) : Math.sign(d);
      dx.set(a.id, dx.get(a.id)! - sgn * push); dx.set(b.id, dx.get(b.id)! + sgn * push); moved = true;
    }
    if (!moved) break;
  }
  return dx;
}

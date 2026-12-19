// Small canvas sprites the room painters share: slips of paper, positions along painted paths.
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
  /** prototype-feel: the light near him, toward the screen's right (+) or left (-), 0..1: he turns his head (and eyes) a little toward it */
  look?: number;
  kind?: 'kurta' | 'shirt' | 'jacket' | 'sari' | 'boy' | 'conductor' | 'coat' | 'tee' | 'office' | 'rider' | 'kurti'; pose?: 'stand' | 'hold' | 'walk' | 'sit' | 'read' | 'watch' | 'bag' | 'talk' | 'buried' | 'strap';
  face?: number; cloth?: string; cloth2?: string; skin?: string; hair?: string;
  t?: number; seed?: number; phase?: number; mono?: string; chit?: string; seat?: boolean; // seat: false when the painting has the bench
  file?: string; // a case file carried under the near arm (the Investigator)
  /** walking: how far into the stride (1 = full stride, 0 = standing, feet together); settles between the two in a few frames */
  gait?: number;
  /** headwear over the head: a pheta (turban), a black topi, a white Gandhi cap, or a Parsi broker's dark cap */
  hat?: 'pheta' | 'topi' | 'gandhi' | 'parsi' | 'fedora' | 'felt' | 'helmet' | 'none';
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
  /** the illustrated people (lib/people), where a room has them: drawn by it instead of this block figure (registered by the room) */
  drawn?: boolean;
  /** lib/people: the person's key for his physics (cloth, weight), the frame's step (s), build (-1 slight .. 1 heavy), age (0..1) */
  id?: string; dt?: number; build?: number; age?: number;
  /** lib/people: what the near hand holds: a phone, a hand lamp (the Investigator's), a tea tray, a cloth bag; `aim`: where the lamp
   *  points (screen px) and `lit` its beam (0..1); `notebook` 0..1: his notebook open in the far hand, the near hand writing */
  hold?: 'phone' | 'lamp' | 'tray' | 'cloth'; aim?: [number, number]; lit?: number; notebook?: number;
  /** lib/person-cache: a walker's stride as this many drawings, each drawn once and reused (hand-drawn animation; the street) */
  cycle?: number;
  /** lib/people: flat inks and outlines, no hatching (the street's walkers and the tram's passengers: small, redrawn every frame) */
  plain?: boolean;
  /** lib/people: a delivery box on the back (a rider's, plain, no marks), a lanyard (an office worker's) */
  box?: string; lanyard?: string;
};
/** The rim's colour: the lamp's warm paper light, flat (no glow). */
export const RIM = '#F4DFA0';
/** Where a drawn person's hands are (screen px), and the papers they hold (each its outline and the hand holding it). */
export type Drawn = { near: [number, number]; far: [number, number]; papers: { poly: [number, number][]; hand: [number, number] }[] };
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
export const HANDS: Record<string, number[][]> = { hold: [[0.19, 0.76], [0.04, 0.5]], strap: [[0.08, 1.1], [0.04, 0.5]], walk: [[-0.1, 0.53], [0.11, 0.55]], stand: [[-0.03, 0.49], [0.05, 0.5]], read: [[0.14, 0.64], [0.16, 0.67]], watch: [[0.13, 0.7], [0.12, 0.66]], talk: [[0.21, 0.7], [0.02, 0.5]], bag: [[0.05, 0.5], [-0.03, 0.51]], sit: [[0.2, 0.52], [0.22, 0.55]], buried: [[0.13, 1.02], [0.2, 0.56]] };

/** Tests only (window.__feet, set by a test; the engine marks a room's surface canvas): where each figure walks, as [room, X, Y, h, walking, seated]. */
export const recordFeet = (x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who) => { const t = x as unknown as { __rec?: string; __inv?: DOMMatrix }; if (!t.__rec || !t.__inv) return;
  const m = t.__inv.multiply(x.getTransform()), p = m.transformPoint(new DOMPoint(X, Y));
  (window as unknown as { __feet?: unknown[] }).__feet?.push([t.__rec, p.x, p.y, h * Math.hypot(m.b, m.d), w.pose === 'walk', w.pose === 'sit' || w.pose === 'buried', w.child || w.kind === 'boy' ? 'child' : w.raised ? 'raised' : w.kind ?? '']); };
/**
 * The people (lib/people: illustrated, with physics), once lib/drawn has registered them: the street fetches them once the first
 * load is over, every room's code brings them. Until then nobody is drawn (the first stop is a screen or more below the poster, so
 * the chunk is in long before anyone is on screen); `drawn: false` asks for nobody. Feet at (X, Y), h px tall.
 */
let DRAWN: ((x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who) => Drawn) | null = null;
export const useDrawn = (f: typeof DRAWN) => { DRAWN = f; };
/** Whether the illustrated people are loaded. */
export const drawnReady = () => !!DRAWN;
export function person(x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who = {}): Drawn {
  // (CAST.md's census: window.__census collects everyone drawn, at his size on screen, CSS px)
  const cen = (globalThis as { __census?: unknown[] }).__census; if (cen) { const t = x.getTransform(), c = x.canvas as HTMLCanvasElement | undefined, dpr = globalThis.devicePixelRatio || 1;
    cen.push({ sec: c?.closest?.('section')?.id ?? '', cv: c?.className ?? '', id: w.id ?? '', kind: w.kind, pose: w.pose, hat: w.hat, child: w.child, hold: w.hold, dhoti: w.dhoti, cloth: w.cloth, face: w.face ?? 1, h: (h * Math.abs(t.d)) / dpr, x: (t.a * X + t.e) / dpr, y: (t.d * Y + t.f) / dpr }); }
  if (DRAWN && w.drawn !== false) return DRAWN(x, X, Y, h, w);
  // not yet loaded: where his hands would be, so a held paper still has a hand (nothing drawn)
  const f = w.face ?? 1, at = (u: number, v: number): [number, number] => [X + u * h * f, Y - v * h];
  return { near: at(0.05, 0.5), far: at(-0.03, 0.49), papers: [] };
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

export type Anchor = { x: number; y: number; h: number; kind: Who['kind']; pose: Who['pose']; face: number; cloth: string; cloth2: string; skin: string; clip?: number; role?: string; fig?: string; grip?: [number, number] };

/**
 * A painted figure cut-out named in the scene manifest (variant.figures; FIGURE_BRIEF.md): a transparent image, or a strip of
 * `frames` equal frames left to right for a walk cycle; `foot` is where the feet touch the ground, as a share of one frame
 * (default bottom centre); `face` is the way the painted figure looks (1 = right).
 */
export type FigSrc = { src: string; frames?: number; foot?: [number, number]; face?: number };
export type Figs = Record<string, FigSrc> | undefined;
const figImgs = new Map<string, HTMLImageElement>();
const figImg = (src: string) => { let i = figImgs.get(src); if (!i) { i = new Image(); i.decoding = 'async'; i.src = src; figImgs.set(src, i); } return i.complete && i.naturalWidth ? i : null; };

/** The illustrated person; before lib/people is in, the manifest's cut-out for `key` when it names one and it has loaded. Same feet, same height. */
export function figure(x: CanvasRenderingContext2D, figs: Figs, key: string | undefined, X: number, Y: number, h: number, w: Who = {}) {
  // (a manifest's cut-out, when the scene has one for this role, in place of the drawn person: the swap for final art)
  const f = key ? figs?.[key] : undefined, im = f && !w.mono ? figImg(f.src) : null;
  if (!f || !im) { person(x, X, Y, h, w); return; }
  recordFeet(x, X, Y, h, w);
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
    // (an id from his place in the painting: idle, he is drawn from his bitmap, lib/person-cache)
    figure(x, figs, a.fig ?? a.role, X, Y, a.h * k, { kind: a.kind, pose: a.pose, face: a.face, cloth: a.cloth, cloth2: a.cloth2, skin: a.skin, t, seed: i, id: `cr.${Math.round(a.x)}.${Math.round(a.y)}`, ...o });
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

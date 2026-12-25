// The film, shot by shot: where the camera is, who stands where, and what the glass is doing, at every moment of the story. Reads the script's two
// clocks; draws through the stage (the glass, the painted street, the two painted men) and the set (the street as a place).
// One lens everywhere (the painting's own): a place in the set and the close painting of a man agree, so he can walk out of the one into the other.
import { LENS, Man, Other, type Hand, type Pose as Him } from '../acts';
import { Stage, type Frame, type Stroke, type Things } from '../stage';
import { Water } from '../water';
import { Director, LINES, WAITS, type Act } from './script';
import { Set3, card, turned, type Cam, type Quad, type V3 } from './set';
import * as Pt from './paint';
import type { Hear, Ring } from './sound';
import { beam, flower, sheet } from './sketch';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, u: number) => a + (b - a) * u, S = (a: number, b: number, t: number) => { const u = clamp((t - a) / (b - a)); return u * u * u * (u * (u * 6 - 15) + 10); };
/** a short act: up at a, down again at b */
const during = (a: number, b: number, t: number, soft = 0.25) => S(a, a + soft, t) * (1 - S(b, b + soft, t));
const G = (h: string): V3 => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16) / 255) as V3, GREEN = G('#2FAE6B'), GOLD = G('#F4DFA0'), PALE = G('#C3D1BC');
/** a curve through (time, value) points, without a corner in it */
const curve = (k: [number, number][], t: number) => { let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++; const [a, A] = k[i], [b, B] = k[i + 1], u = clamp((t - a) / (b - a)), h = b - a, m = (j: number) => (j <= 0 || j >= k.length - 1 ? 0 : (k[j + 1][1] - k[j - 1][1]) / (k[j + 1][0] - k[j - 1][0])) * h, v = u * u, w = v * u; return A * (2 * w - 3 * v + 1) + m(i) * (w - 2 * v + u) + B * (3 * v - 2 * w) + m(i + 1) * (w - v); };
const EYE: Cam = { x: 0, y: LENS.y, z: 0, yaw: 0, pitch: 0, f: LENS.f };

// ---- the last tram's way: from the left, close along our glass, round, and away up the street. Its near side passes about two metres from us
const WAY = (() => { const P: [number, number][] = [], at = 11.3, h0 = 2, h1 = 104, len = ((h1 - h0) * Math.PI * 4.7) / 180; let x = -13, z = 2.05; for (let i = 0; i <= 420; i++) { const u = clamp((i / 10 - at) / len), h = ((h0 + (h1 - h0) * u * u * (3 - 2 * u) - (h1 - 90) * clamp((i / 10 - at - len - 3) / 6)) * Math.PI) / 180; P.push([x, z]); x += Math.cos(h) / 10; z += Math.sin(h) / 10; } return P; })();
const onWay = (s: number): [number, number] => { const q = clamp(s, 0, 41.9) * 10, i = Math.floor(q), f = q - i; return [mix(WAY[i][0], WAY[i + 1][0], f), mix(WAY[i][1], WAY[i + 1][1], f)]; };
/** the tram's front and where it is heading, when its front has come s metres */
export const rides = (s: number) => { const a = onWay(s - 2.2), b = onWay(s - 7.3), l = Math.hypot(a[0] - b[0], a[1] - b[1]), dx = (a[0] - b[0]) / l, dz = (a[1] - b[1]) / l; return { x: a[0] + 2.2 * dx, z: a[1] + 2.2 * dz, dx, dz, /** a place u metres behind the front, o metres out from its middle on our side */ at: (u: number, o: number): [number, number] => [a[0] + (2.2 - u) * dx + o * dz, a[1] + (2.2 - u) * dz - o * dx] }; };
const HERE = 18.05, STOP = 30, CUT = STOP - Pt.CUTAT; // where it stops for her, how far it has come at the flash, and where on its way the curtain hangs
const come = (s: number) => (s < 4.4 ? HERE - 11.6 * Math.pow(1 - clamp((s - 0.5) / 3.9), 2.1) : s < 11.6 ? HERE : HERE + (STOP - HERE) * Math.pow(clamp((s - 11.6) / 4.8), 1.65) + Math.max(0, s - 16.4) * 3.4);
const pace = (s: number) => (come(s + 0.05) - come(s - 0.05)) * 10;
export const RAILS = [-0.7, 0.7].flatMap((o) => Array.from({ length: 62 }, (_, i): Quad => { const p = (s: number, w: number): V3 => { const r = rides(s + 7), q = r.at(4.75, o + w); return [q[0], 0.012, q[1]]; }, a = 1 + i * 0.5; return { p: [p(a, 0.035), p(a, -0.035), p(a + 0.5, 0.035), p(a + 0.5, -0.035)], tex: 'flat', col: PALE, a: 0.5 }; }));

// ---- he runs for it, seconds after the cut: which drawing (twelve a second, painted over recorded movement), and how far he is behind the pole, metres
const RUN = 113, HOP = 7.3, drawing = (q: number) => Math.floor(q < 2 ? (q * 12) % 8 : q < 2.34 ? 8 + (q - 2) * 12 : q < 3 ? 12 + (q - 2.34) * 7.57 : q < 4.75 ? ((q - 3) * 12.5) % 8 : q < 5.02 ? 17 : q < 5.32 ? 18 : q < 5.7 ? 19 : q < 6.95 ? ((q - 5.7) * 13.5) % 8 : q < HOP ? 20 : q < 7.52 ? 21 : q < 7.8 ? 22 : 23);
const BEHIND: [number, number][] = [[0, 3.3], [1.9, 1.7], [2.35, 1.95], [3, 3.1], [4.7, 1.16], [5, 1.05], [5.3, 1.12], [5.7, 1.85], [6.9, 0.98], [HOP, 0.76], [7.5, 0.52], [7.8, 0.47], [8.2, 0.54], [20, 0.54]];
/** the pole in his hand on the footboard painting: metres from its middle */
const POLE_ = (0.9 * 1024 - 512) / 1180;
const LINE = -13.75, FRONT = LINE - Pt.CUTAT; // the line between the years in scenes 4 and 5, where the rain cuts the tram; and where its front stands

export class Film {
  dir = new Director(); t = 0; man = new Man(0); other = new Other(); water: Water; tapped: [number, number, number] = [99, 0, 0]; /** the visitor's first wipe, 0..1 in its own box, as it was drawn */ mark: [number, number][] = []; lines = LINES; phone = false; asp = 1.6; /** when each of the four was done, in world seconds */ did: Partial<Record<Act, number>> = {};
  /** how far the slip has been carried, 0 his side, 1 the other */ carried = 0;
  /** the paper slip on our glass, the board over his head, the door: the page draws these three (shares of the window) */
  slip = { on: 0, x: 0.3, y: 0.66, k: 1, sent: false }; board = { on: 0, roll: 0, role: 0 }; door = { on: 0, open: 0, x: 0, y: 0, w: 0, h: 0 }; zoom = 1;
  private set: Set3; private ink: HTMLCanvasElement; private inkWas = ''; private started = false; private wiped = 0; private queue: Stroke[] = []; private lag = 0; private lagV = 0; private dryAt = -1; private tip: [number, number] = [0, 0]; private flowerK = 0;
  private train: Pt.Tram;
  constructor(public stage: Stage, private K: Pt.FilmKit) { this.train = new Pt.Tram(K); for (const [, n] of Pt.NEEDS) for (const k of n) if (!stage.T[k]) stage.put(k, new Uint8Array(4)); stage.paint('beam', beam());
    this.set = new Set3(stage); this.water = new Water(1.6, 900); this.ink = sheet(8, 8); stage.grip = { lamp: -0.2, fist: 0.7 };
    this.resize();
  }
  /** what is to be heard: now, and what has just rung (the page plays it if the visitor has turned the sound on) */
  rings: Ring[] = []; private knocks = 0; private heardAt = 0;
  hear(hand: Hand): Hear { const s = this.dir.s, b = this.box(), V = this.stage.view, x = ((hand.x - V[0]) / V[2]) * this.asp, y = (hand.y - V[1]) / V[3], over = this.did.wipe !== undefined && s < 52.6 ? (x > b.x - 0.05 && x < b.x + b.w + 0.05 && y > b.y - 0.05 && y < b.y + b.h + 0.05 ? 1 : 0.4) : 0, wild = s >= 16.4 && s < 17.95, there = s >= 54 && s < 94 ? 0.45 : (s >= 94 && s < 97.15) || (s >= 100.25 && s < 103.6) ? 0.7 : s >= 105.8 && s < 111.4 ? 1 : 0;
    const tram = s < 20 ? Math.min(1, Math.abs(pace(s)) / 5) : s >= 92.6 && s < 105.8 ? 0.32 : s >= 111.4 && s < 121.6 ? 0.85 : s >= 121.6 && s < 126.5 ? 0.85 * (1 - (s - 121.6) / 4.9) : 0; return { glass: s < 54 && !wild ? 1 : s < 92.6 && s >= 54 ? 0.45 : this.dir.alone >= 5.2 ? 1 : 0, now: Math.max(over, there, wild ? 1 : 0), wheels: this.dir.alone >= 0 ? 0 : tram, side: s < 4.4 ? -0.8 + 0.7 * S(0.5, 3, s) : s < 20 ? 0.6 * S(12, 16, s) : 0.1, near: s < 13 ? 1 : s < 20 ? 1 - 0.7 * S(13, 18, s) : 1 }; }
  private listen(s: number) { const was = this.heardAt; this.heardAt = s; if (s < was || s - was > 0.5) return; const at = (q: number, k: Ring) => { if (was < q && s >= q) this.rings.push(k); }; at(0.15, 'bell'); at(12, 'bell'); at(90.2, 'crack'); at(92.6, 'burst'); at(106.4, 'far bell'); at(111.5, 'bell'); const n = this.started ? this.man.heard.knocks : 0; if (n > this.knocks) this.rings.push('knock'); this.knocks = n; }
  /** the pictures that are here; the story waits for one rather than show a hole */ here = new Set<string>(); all = false; private have(s: number) { return this.all || Pt.NEEDS.every(([at, n]) => s < at || n.every((k) => this.here.has(k))); }
  resize() { this.asp = innerWidth / innerHeight; this.phone = this.asp < 0.8; if (Math.abs(this.water.aspect - this.asp) > 0.01) this.water = new Water(this.asp, Math.min(innerWidth, innerHeight) < 600 ? 420 : 950); this.ink = sheet(Math.round(512 * this.asp), 512); this.inkWas = ''; }

  // ---- things to stand in the street
  /** one of the painted walk drawings standing in the set, from the front */
  private walker(c: Cam, tex: 'w58' | 'w26', x: number, z: number, step: number, y = 0): Quad { const w = tex.endsWith('58') ? this.stage.kit.walk : this.stage.kit.walk26, [cw, ch] = w.cell, [W, H] = w.size, h = ch / w.scale, i = ((Math.floor(step) % 16) + 16) % 16; return card(c, [x, y - (1 - w.hold[1]) * h, z], (cw / ch) * h, h, tex, [((i % 8) * cw) / W, (Math.floor(i / 8) * ch) / H, cw / W, ch / H]); }
  private thing(c: Cam, k: Things, tex: string, i: number, x: number, z: number, turn = 0): Quad { const q = k.cells[i]; return card(turn ? { ...c, yaw: c.yaw + turn } : c, [x, 0, z], (q[2] / q[3]) * q[4], q[4], tex, [q[0] / k.size[0], q[1] / k.size[1], q[2] / k.size[0], q[3] / k.size[1]]); }
  private people(c: Cam, i: number, x: number, z: number, turn = 0) { return this.thing(c, this.stage.kit.people, 'people', i, x, z, turn); }
  private cars(c: Cam, i: number, x: number, z: number) { return this.thing(c, this.stage.kit.traffic, 'traffic', i, x, z); }
  /** the houses of the side street, seen straight on, both years on the same spot */
  private houses(c: Cam, tex: 'q58' | 'q26', high: number): Quad[] { const w = high * 1.5, i0 = Math.round((c.z - LINE) / w), Q: Quad[] = []; for (let i = i0 - 1; i <= i0 + 1; i++) { const z = LINE + 1.1 + i * w; Q.push({ p: [[5.9, 0, z + w / 2], [5.9, 0, z - w / 2], [5.9, high * 0.9, z + w / 2], [5.9, high * 0.9, z - w / 2]], tex, uv: [0, 0, 1, 0.9], wet: true }); } return Q; }
  /** a camera has weight: it is late, goes a little too far, and settles. After a cut it starts where it should be */
  private heavy: Record<string, { x: number; v: number; at: number }> = {};
  private late(k: string, to: number, w = 5, z = 0.62) { const e = (this.heavy[k] ??= { x: to, v: 0, at: -9 }), dt = this.t - e.at; e.at = this.t; if (dt < 0 || dt > 0.3) { e.x = to; e.v = 0; } else for (let i = 0, h = dt / 4; i < 4; i++) { e.v += (w * w * (to - e.x) - 2 * z * w * e.v) * h; e.x += e.v * h; } return e.x; }
  /** a new expression comes with a blink */
  private face(p: Him, i: number, a: number, b: number) { const s = this.dir.s; if (s >= a && s < b) p.fx = [i, 1]; const q = Math.min(Math.abs(s - a), Math.abs(s - b)); if (q < 0.1) p.lids = Math.max(p.lids, 1 - q / 0.1); }
  /** rain that stands in the place, not on the glass */
  private rain(c: Cam, n = 110): Quad[] { if (this.phone) n = Math.round(n * 0.4); const q: Quad[] = []; for (let i = 0; i < n; i++) { const h = (k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }, sp = 7 + h(4) * 3, x = c.x + ((h(1) * 14 - c.x) % 14 + 14) % 14 - 7, z = c.z + ((h(2) * 16 - c.z) % 16 + 16) % 16 - 8, y = 5 - ((h(3) * 5 + this.t * sp) % 5.2), Z = Set3.see(c, [x, y, z])[2]; if (Z < 0.9) continue; const w = 0.006 + h(5) * 0.006, k = Math.cos(c.yaw) * w, s = -Math.sin(c.yaw) * w; q.push({ p: [[x, y, z], [x + k, y, z + s], [x + 0.03, y + 0.42, z], [x + 0.03 + k, y + 0.42, z + s]], tex: 'flat', col: [0.72, 0.78, 0.70], a: 0.34, last: true }); } return q; }
  /** where something at X, Y metres and Z away is seen in the window */
  private seen(X: number, Y: number, Z: number): [number, number] { const V = this.stage.view; return [(0.5 + (X * LENS.f) / Z / LENS.aspect - V[0]) / V[2], (LENS.h + ((LENS.y - Y) * LENS.f) / Z - V[1]) / V[3]]; }

  // ---- the four things only the visitor can do
  act(a: Act): boolean { const ok = this.dir.act(a); if (ok) { this.did[a] = this.t; if (a === 'wipe') { const b = this.box(), cx = b.x + b.w / 2, cy = b.y + b.h * 0.62; for (let i = 0; i < 26; i++) { const r = b.w * (0.2 + i * 0.045), q = i * 1.9; this.queue.push({ ax: cx + Math.cos(q) * r, ay: cy + Math.sin(q) * r * 0.9, bx: cx + Math.cos(q + 1.9) * r, by: cy + Math.sin(q + 1.9) * r * 0.9, w: 0.085, firm: 1, seed: i }); } } } return ok; }
  tap(x: number, y: number) { this.tapped = [0, x * this.asp, y]; this.water.knock(x * this.asp, y); this.dir.trying(); return this.act('tap'); }
  /** where her flower is on our glass, in glass heights */
  box() { const w = this.phone ? 0.15 : 0.24; return { x: this.phone ? 0.05 : 0.225 * this.asp - w / 2, y: this.phone ? 0.645 : 0.40, w, h: w * 1.5 }; }
  /** a wipe from a to b (glass heights). Before her flower is there to be wiped the hand only moves the drops */
  wipe(s: Stroke): Stroke | null { this.water.push(s.ax, s.ay, s.bx, s.by, s.w, s.firm); const at = WAITS[1].at - WAITS[1].early, d = this.dir; if (d.s < at || d.s > 52.6 || d.alone >= 0) return null; const b = this.box(); if (!d.done.has('wipe')) { d.trying(); const px = clamp(s.bx, b.x, b.x + b.w), py = clamp(s.by, b.y, b.y + b.h); if (Math.hypot(px - s.bx, py - s.by) < s.w) this.wiped += Math.min(b.w * 0.5, Math.hypot(s.bx - s.ax, s.by - s.ay)); if (this.wiped > b.w * 1.8) this.act('wipe'); } const cx = b.x + b.w / 2, cy = b.y + b.h * 0.55, far = Math.hypot((s.bx - cx) / 1.0, (s.by - cy) / 1.35), w = s.w * clamp((b.w * 1.05 - far) / (b.w * 0.3)); if (w < 0.012) return null; const R = b.w * 1.05, o = Math.hypot(s.ax - cx, (s.ay - cy) / 1.35), k = o > R ? clamp((R - far) / (o - far + 1e-4)) : 1; return { ...s, w, ax: mix(s.bx, s.ax, k), ay: mix(s.by, s.ay, k) }; }
  /** carries the slip: how much, in shares of the way */
  carry(k: number) { if (this.dir.wait !== 'carry') return; this.dir.trying(); this.carried = clamp(this.carried + k); if (this.carried >= 0.86) this.act('carry'); }

  private inkDraw() {
    const s = this.dir.s, w = this.dir.alone >= 5.2 ? 0 : this.did.wipe === undefined ? 1 : 1 - S(0, 0.9, this.t - this.did.wipe), fl = s > 7.6 && s < 52 ? w : 0, k = clamp((s - 7.9) / 2.7), crack = S(90.2, 91.6, s) * (s < 94 ? 1 : 0), fog = clamp((s - 7.6) / 0.5), key = `${fl.toFixed(2)} ${k.toFixed(2)} ${fog.toFixed(1)} ${crack.toFixed(2)} ${this.ink.width}`; if (key === this.inkWas) return; this.inkWas = key; this.flowerK = k;
    const c = this.ink, g = c.getContext('2d')!, H = c.height; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, H); g.globalCompositeOperation = 'lighter';
    if (fl > 0) { const b = this.box(), cx = (b.x + b.w / 2) * H, cy = (b.y + b.h * 0.42) * H, q = g.createRadialGradient(cx, cy, 0, cx, cy, b.h * 0.66 * H), n = fl * fog; q.addColorStop(0, `rgba(0,255,0,${n})`); q.addColorStop(0.6, `rgba(0,255,0,${0.9 * n})`); q.addColorStop(1, 'rgba(0,255,0,0)'); g.fillStyle = q; g.fillRect(0, 0, c.width, H); g.strokeStyle = `rgba(255,0,0,${fl})`; if (k > 0) { const e = flower(g, k, (x, y) => [(b.x + x * b.w) * H, (b.y + y * b.h * 0.72) * H], b.w * 0.075 * H); this.tip = [e[0] / H, e[1] / H]; } }
    if (crack > 0) { g.strokeStyle = '#00f'; g.lineJoin = 'miter'; const cx = c.width / 2, cy = H * 0.56; for (let i = 0; i < 15; i++) { let a = i * 0.4189 + Math.sin(i * 7.7) * 0.16, x = cx, y = cy; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); const n = Math.floor(crack * 9); for (let j = 0; j < n; j++) { a += Math.sin(i * 3.1 + j * 5.3) * 0.32; const l = H * (0.05 + 0.03 * ((i * j) % 3)); x += Math.cos(a) * l; y += Math.sin(a) * l; g.lineTo(x, y); } g.stroke(); if (i % 2 === 0 && n > 1) { g.lineWidth = 1.6; const r = H * 0.07 * (1 + (i % 6)) * crack; g.beginPath(); g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(cx + Math.cos(a + 0.42) * r * 0.94, cy + Math.sin(a + 0.42) * r * 0.94); g.stroke(); } } }
    this.stage.paint('ink', c);
  }
  /** the close painting of one of the two, held as the scene needs him */
  private near(more: Partial<Him>, phase = 0): Him { const t = this.t + phase, b = t % 4.3, shut = b > 0.24 ? 0 : b < 0.07 ? b / 0.07 : b < 0.11 ? 1 : 1 - (b - 0.11) / 0.13; return { mood: 'watch', x: 0, z: 1.6, close: 1, step: -1, bob: 0.004 * Math.sin(t * 1.7), sway: 0, turn: 0, tilt: 0.012 * Math.sin(t * 0.5), gaze: [0, 0.02], lids: shut, think: 0, brows: 0, mouth: 0, lean: 0, lamp: 0, fist: 0, hit: 0, breath: 0, ...more }; }
  /** he walks from one place to another (metres across and away from us), the walk drawings first, the close painting when he is near */
  private walks(from: [number, number], to: [number, number], u: number, phase = 0): Partial<Him> { const x = mix(from[0], to[0], u), z = mix(from[1], to[1], u), way = Math.hypot(to[0] - from[0], to[1] - from[1]) * u, close = clamp((2.95 - z) / 0.5), amp = u < 1 ? 1 : 0; return { x, z, close, step: close >= 1 ? -1 : Math.floor((way / 0.68) * 8 + phase) % 16, bob: (0.5 - 0.5 * Math.cos((way / 0.68) * 2 * Math.PI)) * 0.026 * amp, sway: Math.sin((way / 0.68) * Math.PI) * 0.03 * amp }; }
  private talk(at: number, n: number) { const q = this.dir.s - at; return q < 0 || q > n ? 0 : [0.1, 0.6, 0.3, 0.8, 0.45, 0.15, 0.7, 0.3, 0.55, 0.05][Math.floor(q / 0.115) % 10]; }
  step(dt: number, hand: Hand, strokes: Stroke[], draw: boolean) {
    dt = Math.min(dt, 0.1); this.t += dt; const d = this.dir; if (this.have(d.s + dt)) d.step(dt); const s = d.s, t = this.t, ph = this.phone, st = this.stage; this.tapped[0] += dt;
    // ---- the man of 1958 of scenes 2 and 3 is the test's own man; he starts where the run left him
    if (!this.started && s >= 21) { this.started = true; this.man = new Man(ph ? 0.28 : 0, 1958, 4.85); }
    let him = this.man.pose; if (this.started && s < 54.2) him = this.first(dt, hand); const it = this.other.step(dt, him, 0);
    { const a = -him.sway * 900 - this.lag; this.lagV += (a * 60 - this.lagV * 7) * dt; this.lag += this.lagV * dt; }
    this.follow(dt, s < 21 ? (s < 4.4 ? -0.10 * (1 - S(2, 4.4, s)) : (this.phone ? 0.36 : 0.22) * S(11.9, 14.2, s) * (1 - S(15.2, 18.6, s))) : 0, s < 21 ? Math.min(1, Math.abs(pace(s)) / 4) * (1 - S(13, 16, s)) : 0, s < 21 ? (pace(s) - pace(s - 0.25)) * -1.2 : 0);
    for (const q of this.queue.splice(0, 2)) strokes.push(q); this.water.step(dt, 0.7);
    this.listen(s); this.slips(s, dt); this.board = { on: S(131.9, 132.3, s), roll: S(132.5, 133.5, s), role: S(134.2, 134.6, s) }; this.zoom = 1 + 1.9 * S(143, 146.6, s); if (s < 121) this.door.on = 0;
    if (!draw) return; this.inkDraw(); const alone = d.alone;
    const F: Frame = { t, first: him, second: it, water: this.water, strokes, any: false, sinceKnock: this.started ? this.man.sinceKnock : 99, knocked: this.started ? this.man.sinceKnock : 99, hint: 0, swap: 0, fade: 1, heal: s > 51.6, healFor: 0.16, lag: this.lag, belt: this.lag * 1.2, tapped: this.tapped, men: [false, false], glass: 1, quiet: true };
    if (alone >= 5.2) this.sits(F, alone);
    else if (s < 21) this.last(F, s); else if (s < 54) this.glassTalk(F, s, alone); else if (s < 94) this.half(F, s, alone); else if (s < 105.8) this.passing(F, s); else if (s < 111.4) this.grin(F, s); else if (s < 121.6) this.chase(F, s); else this.home(F, s);
    st.draw(F, dt);
  }
  // ---- 1. THE LAST TRAM: all of it through our own wet window
  /** the camera is a person's head: it follows what moves, arrives a little late, goes a touch too far and settles */
  private eye = { yaw: 0, v: 0, dip: 0, dv: 0 }; private swing = 0; private swingV = 0;
  private follow(dt: number, yaw: number, shake: number, pull: number) { const n = 4, h = dt / n; for (let i = 0; i < n; i++) { this.eye.v += (9 * (yaw - this.eye.yaw) - 4.4 * this.eye.v) * h; this.eye.yaw += this.eye.v * h; this.eye.dv += (-220 * this.eye.dip - 9 * this.eye.dv + shake * 40 * Math.sin(this.t * 47 + i) * Math.sin(this.t * 19)) * h; this.eye.dip += this.eye.dv * h; /* the lamps hang from the roof: what the tram does, they do later */ this.swingV += (-30 * this.swing - 1.5 * this.swingV + pull * 5) * h; this.swing += this.swingV * h; } }
  /** water that the wheels throw up beside it */
  private splash(at: (u: number, o: number) => [number, number], v: number, from = 0, to = Pt.LEN): Quad[] { const n = Math.min(26, Math.round(v * 9)), Q: Quad[] = []; for (let i = 0; i < n; i++) { const h = (k: number) => { const q = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return q - Math.floor(q); }, u = (this.t * (1.6 + h(1)) + h(2)) % 1, U = 1.2 + h(3) * (Pt.LEN - 2.4); if (U < from || U > to) continue; const p = at(U + u * 0.5, 1.12 + 0.5 * u * h(4)), y = 0.55 * Math.min(1, v / 4) * (0.4 + h(5)) * 4 * u * (1 - u), w = 0.014 + 0.012 * h(6); Q.push({ p: [[p[0] - w, y, p[1]], [p[0] + w, y, p[1]], [p[0] - w * 0.6, y + w * 4, p[1]], [p[0] + w * 0.6, y + w * 4, p[1]]], tex: 'flat', col: i % 3 ? PALE : GOLD, a: 0.75 }); } return Q; }
  private last(F: Frame, s: number) {
    const ph = this.phone, t = this.t, K = this.K, S12 = Math.floor(s * 12) / 12, r = rides(come(s)), v = pace(s), past = clamp(come(s) - CUT, 0, Pt.CUTAT), blink = s >= 16.4 && s < 17.95, c: Cam = { ...EYE, y: LENS.y + this.eye.dip, z: -1.15 * S(12.1, 13.3, s) * (1 - S(14.6, 17.4, s)), yaw: this.eye.yaw, f: ph ? mix(0.82, LENS.f, S(17.9, 20.8, s)) : LENS.f };
    const lamps = s < 17.95 ? 1 : 0.45 + 0.55 * (Math.sin(s * 31) * Math.sin(s * 12.7) > -0.1 ? 1 : 0), fade = 1 - S(18.3, 19.6, s), lean = S(7.1, 7.7, S12) * (1 - S(10.75, 11.2, S12)), girl: Pt.Girl = s < 5.7 ? 'bored' : s < 6.5 ? 'sees' : lean > 0.12 && s < 11.3 ? 'leans' : 'glad';
    const other = -(c.x - r.x) * r.dz + (c.z - r.z) * r.dx > 0, roll = 0.012 * this.swing + (v > 0.4 ? 0.006 * Math.sin(s * 5.1) * Math.min(1, v / 3) : 0), dip = 0.012 * Math.sin(s * 9.3) * Math.min(1, v / 3) + this.eye.dip * 0.3;
    // he comes running after it, and is one step short of its pole when it is gone
    const chase = clamp((S12 - 12.6) / 3.6), halt = S(16.2, 17, S12), run = r.at(Pt.LEN + 0.9, -0.7), X = mix(-2.1, mix(run[0], ph ? 0.5 : 1.35, S(15.4, 16.6, S12)), chase), Z = mix(1.5, Math.min(run[1], 6.4), S(12.6, 16.6, S12)), turned_ = s > 19.35, back = clamp((S12 - 20.05) / 0.95), hx = mix(X, ph ? 0.3 : 1.0, back), hz = Z - 1.55 * back;
    const who = (): Quad => (turned_ ? (back > 0 ? this.walker(c, 'w58', hx, hz, (s - 20.05) * 16) : Pt.fig(K, c, 'tu', Math.min(3, Math.floor((s - 19.35) * 6)), hx, hz)) : halt > 0.9 ? Pt.fig(K, c, 'tu', 0, hx, hz) : Pt.fig(K, c, 'rb', Math.floor(s * 12) % 8, hx, hz));
    const tear = ((): Quad[] => { const a = S(14.6, 15.2, s) * (1 - S(18.6, 19.6, s)); if (a <= 0) return []; const p = rides(STOP), q: Quad[] = []; for (let i = 0; i < 40; i++) { const o = -1.6 + 3.2 * ((i * 0.618) % 1), h = 0.5 + 0.9 * ((i * 0.37) % 1), y = 3.3 - ((((i * 0.71) % 1) * 3.3 + t * (3 + 2 * ((i * 0.23) % 1))) % 3.3), A = p.at(Pt.CUTAT, o), B = p.at(Pt.CUTAT, o + 0.03 + 0.05 * ((i * 0.51) % 1)); q.push({ p: [[A[0], y, A[1]], [B[0], y, B[1]], [A[0], y + h, A[1]], [B[0], y + h, B[1]]], tex: 'flat', col: PALE, a: 0.55 * a }); } return q; })();
    // its lamp comes first: on the wet road, before there is a tram
    const glare = ((): Quad[] => { const a = S(0.05, 1.1, s) * (1 - S(2.2, 3.2, s)); if (a <= 0) return []; const g = 1 + 0.08 * Math.sin(t * 23) * Math.sin(t * 7), w = S(0, 2.4, s), O: V3 = [mix(-4.6, -1.6, w), 0.015, 2.9], far = mix(5, 17, S(0, 1.7, s)); return [1, 0.72].map((k): Quad => ({ p: [O, [O[0] + 9.5 * k, 0.015, 3.0], [O[0] - 0.1, 0.015, 3.5], [mix(-1.6, 3.4, w) * k, 0.015, 3 + far * k]], tex: 'beam', lit: 1.12, a: a * g * k })); })();
    if (blink) this.sliced(F, s - 16.4); else F.back = (to, old) => { if (!old) return; const q = Pt.LEN, away = past >= Pt.LEN || fade <= 0.01, place = (Q: Quad[]) => turned(Q, r.x, r.z, r.dx, r.dz);
      this.set.draw(to, old, c, [...RAILS, ...glare, ...(away || s < 0.9 ? [] : place(this.train.quads(past, q, { t, far: other,  lit: lamps, fade, girl: other ? 'none' : girl, lean, roll, dip, swing: this.swing }))), ...this.splash(r.at, v * fade, past), ...tear, ...(s > 12.5 ? [who()] : []), ...this.rain(c)]); };
    F.white = (s >= 16.3 && s < 16.4) || (s >= 17.88 && s < 17.95) ? 0.8 : s >= 16.12 && s < 16.18 ? 0.35 : 0; F.fade = S(0, 0.35, s);
    // she reaches out: her arm ends on our side of the rain, at our glass
    if (girl === 'leans') { const b = this.box(), k = this.flowerK, tip: [number, number] = k > 0 ? this.tip : [b.x + b.w * 0.6, b.y + b.h * 0.05], sl = Pt.Tram.sleeve(lean, K.gr.size, 0.19, 0.555), p = ((q: V3): V3 => [r.x - q[0] * r.dz - q[2] * r.dx, q[1], r.z + q[0] * r.dx - q[2] * r.dz])(sl), P = this.set.spot(c, p), on = lean, end: [number, number] = [mix(P[0] - 0.01, tip[0] / this.asp, on), mix(P[1] + 0.12, tip[1], on)]; F.front = (to, old) => { if (old) this.stage.pin(to, 'ga', K.ga.size[0] / K.ga.size[1], [0.885, 0.165], [0.135, 0.53], [P[0], P[1]], end); }; }
  }
  /** the flash: for a second and a half the front half stands in 2026, and nobody there sees it */
  private sliced(F: Frame, q: number) {
    const ph = this.phone, K = this.K, u = q / 1.55, push = 1 - Math.pow(1 - u, 2.2), c: Cam = { ...EYE, x: mix(-0.28, 0.12, push), z: mix(0, 0.45, push), y: LENS.y + this.eye.dip, yaw: 0, f: ph ? 0.74 : LENS.f }, Z = 6.1, b = K.tc.box, m = (b[3] - 60) / 3.55, w = K.tc.size[0] / m, h = K.tc.size[1] / m, x = ph ? 0.75 : 0.25;
    F.back = (to, old) => { if (!old) this.set.draw(to, old, c, [card(c, [x, -(K.tc.size[1] - b[3]) / m, Z], w, h, 'tc'), this.cars(c, 0, -3.5, 9.5), this.cars(c, 4, 3.6, 13), this.cars(c, 3, -1.9, 15), this.people(c, 1, -3.2 + q * 0.75, 4.7), this.people(c, 6, 3.35 - q * 0.6, 4.4), this.people(c, 3, -3.9 + q * 0.5, 7.6), ...this.rain(c, 90)]); }; F.blink = 1; F.only = 'now'; F.glass = 0;
  }

  // ---- 2. HE SEES YOU   3. THE OTHER ONE
  private first(dt: number, hand: Hand): Him {
    const s = this.dir.s, t = this.t, ph = this.phone, b = this.box(), v = this.stage.view, alone = this.dir.alone, fx = v[0] + ((b.x + b.w / 2) / this.asp) * v[2], fy = v[1] + (b.y + b.h * 0.4) * v[3], idle = t - hand.moved > 1.6, him = { ...this.man.step(dt, s > 40 && idle ? { x: fx, y: fy, there: true, moved: t - 1 } : { ...hand, there: true, moved: s < 24 ? -9 : hand.moved }) };
    him.x += (ph ? 0.3 : 1.0) * clamp((this.man.pose.z - 1.9) / 2.95) ** 1.3; him.lamp *= ph ? 0 : 1 - S(29.6, 31.2, s); if (s > 27.2 && s < 29.6) him.gaze = [0.02 * Math.sin(t), 0.02];
    // he is believed: a breath out, and the corners of his mouth
    him.mouth = s < 27.6 ? 0 : Math.max(this.talk(27.8, 1.2), this.talk(29.8, 0.3), this.talk(30.5, 0.9), this.talk(32.3, 0.7), this.talk(33.4, 0.8), this.talk(45.2, 1.2)); him.breath = Math.max(during(28, 29.6, s, 0.6), during(30, 31, s, 0.5) * 0.7); him.brows = Math.max(during(27.7, 29.4, s) * 0.8, during(29.6, 30.2, s) * 0.5, during(32.2, 33, s) * 0.5, during(45, 48.4, s) * 0.8); if (s > 29.6 && s < 31.8) { him.gaze = [0, 0.03]; him.bob += -0.012 * during(30, 31.2, s, 0.5); him.tilt += 0.05 * during(29.9, 31.6, s, 0.4); }
    // "That's hers": his eyes to the flower, then to us. That is the invitation
    if (s > 32 && s < 45 && alone < 0) { const look = (x: number): [number, number] => [x, 0.42], f = look(ph ? -0.6 : -0.95); him.gaze = s < 33.6 ? f : s < 34.4 ? [0, 0.02] : Math.sin((s < 35.01 ? t : s) * 1.5) > 0.1 ? f : [0, 0.02]; him.turn = -0.14; } if (s > 45 && s < 47) { him.gaze = [0, 0.02]; him.turn = 0; }
    if (s > 47.4 && alone < 0) { const u = S(47.4, 48, s) - 2 * S(49.2, 49.9, s) + S(51.2, 51.8, s); him.turn = -u; him.gaze = [-u * 0.8, 0.05]; } // he turns round, one way and then the other. Nothing
    this.face(him, 2, 31.35, 32.2); if (alone >= 0) this.nods(him, alone); return him;
  }
  private nods(him: Partial<Him>, a: number) { him.gaze = [0, 0.03]; him.turn = 0; him.mouth = a > 1.6 && a < 2.8 ? [0.2, 0.6, 0.3, 0.1][Math.floor(a * 8) % 4] : 0; him.tilt = 0.12 * Math.sin(clamp((a - 0.6) / 0.9) * Math.PI); him.lids = Math.sin(clamp((a - 0.7) / 0.6) * Math.PI) * 0.8; if (a > 1) him.fx = undefined; }
  private glassTalk(F: Frame, s: number, alone: number) {
    const ph = this.phone, t = this.t, b = this.box(), V = this.stage.view, z = ph ? 6.6 : 4.6; F.men = [true, false]; F.any = s > 32.4 && this.did.wipe !== undefined;
    if (s < 23.6) F.back = (to, old) => { if (old) this.set.draw(to, old, EYE, [...RAILS.map((q) => ({ ...q, a: 0.55 * (1 - S(21, 23.2, s)) })), ...this.rain(EYE, 60)]); }; // (the street of the first scene, until he is close)
    // the young man of 2026 kneels and listens to the road; then he looks up
    if (F.any) { const up_ = s > 42.9 && s < 48.6, q = Pt.part(this.K, 'lo', up_ ? 1 : 0, 600), X = ((V[0] + ((b.x + b.w * (ph ? 0.80 : 0.56)) / this.asp) * V[2] - 0.5) * LENS.aspect * z) / LENS.f, Y = LENS.y - ((V[1] + (b.y + b.h * (ph ? 0.86 : 0.98)) * V[3] - LENS.h) * z) / LENS.f, br = 1 + 0.006 * Math.sin(Math.floor(t * 12) / 12 * 1.9); F.mid = (to, old) => { if (!old) this.stage.lay(to, 'lo', X + q.off, z, q.w, q.h * br, 1, false, Y, false, 0, q.uv); }; }
    F.mist = S(52.2, 54, s); if (alone >= 0) F.fade = 1 - S(4.4, 5.2, alone);
  }

  // ---- 4. HALF A TRAM   5. CARRY THE MESSAGE
  /** the slip on our glass: he presses it there, the visitor carries it, and then it is a message, flies to the officer's phone and opens there while he reads */
  private slips(s: number, dt: number) {
    const ph = this.phone, x0 = ph ? 0.26 : 0.31, x1 = ph ? 0.74 : 0.69, y = ph ? 0.7 : 0.66, gone = this.did.carry; if (gone !== undefined && this.carried < 1) this.carried = Math.min(1, this.carried + dt * 1.6); const on = S(76.9, 77.2, s) * (s < 86 ? 1 : 0) * (this.dir.alone > 0.8 ? 1 - S(0.8, 1.6, this.dir.alone) : 1), press = S(76.9, 77.35, s), fly = S(80.65, 81.3, s), read = S(81.35, 81.7, s) * (1 - S(84.5, 84.8, s)), to = this.officer, rx = ph ? 0.5 : Math.min(to[0], 1 - 0.13), ry = ph ? 0.2 : to[1] - 0.24;
    this.slip = { on: on * (1 - S(0.85, 1, fly) + read), x: mix(mix(mix(x0, x1, this.carried), to[0], fly), rx, read), y: mix(mix(mix(y + 0.10, y, press), to[1], fly) - 0.1 * Math.sin(fly * Math.PI), ry, read), k: mix(mix(mix(0.6, 1, press) + 0.04 * Math.sin(clamp((s - 77.35) / 0.25) * Math.PI), 0.08, fly), 1, read), sent: s > 81.3 };
  }
  private officer: [number, number] = [0.8, 0.5];
  private half(F: Frame, s: number, alone: number) {
    const ph = this.phone, t = this.t, K = this.K, D = ph ? 13 : 10.6, push = this.late('push', (ph ? 3.2 : 2.6) * (s > 66.6 && s < 70.2 ? 1 : 0), 2.4, 0.8), back = this.late('back', s < 54.05 ? 1.8 : 0, 1.5, 0.85), c: Cam = { ...EYE, x: -(D + back) + push, y: LENS.y + this.eye.dip, z: LINE, yaw: Math.PI / 2 }, away = D - 2.6, wide = ph ? 1.62 : 3.7, off = ph ? 0.72 : 1.5, stand = D - (ph ? 5 : 4.9), S12 = Math.floor(s * 12) / 12;
    if (this.dryAt < 0) { this.dryAt = t; this.stage.dry(); }
    const carried = this.did.carry !== undefined, green26 = s >= 84.8, green58 = s >= 86.4, go = s > 92.6 ? s - 92.6 : 0, open = S(70.4, 72.2, s) * (1 - S(0, 1, this.carried)), dim = go ? 1.2 : green58 ? 1.15 : green26 ? 0.8 : mix(1, 0.72, S(56, 70, s)) * (0.95 + 0.07 * Math.sin(t * 7) * Math.sin(t * 3.1)); this.officer = this.seen(wide - 0.05, 1.32, away);
    // the two of him walk to it, seen from behind, and stand. Later each turns round, and comes to the glass
    const come58 = S(54.4, 58.2, S12), dist = (u: number) => mix(ph ? 2.6 : 1.7, stand, u), X = mix(ph ? 0.8 : 1.75, off, come58), step = Math.floor((dist(come58) / 1.36) * 8), moving = come58 > 0.004 && come58 < 0.997, hx = -(D + back) + dist(come58), man = (y: '58' | '26', turn: number): Quad => { const z = y === '58' ? LINE + X : LINE - X, q = s - turn; return moving ? Pt.fig(K, c, 'b' + y, (step + (y === '58' ? 0 : 3)) % 8, hx, z) : Pt.fig(K, c, 'tu', (y === '58' ? 0 : 4) + clamp(Math.floor(q * 7), 0, 3), hx, z); };
    // passers-by of 2026 walk through its side and don't see it
    const strolls = ([[1, 0.0, 1.05, -3.4, 0.55], [6, 7.5, -0.95, -2.9, 0.5], [3, 3.8, 0.9, -2.6, 0.62], [0, 11.5, -1.15, -3.6, 0.6]] as const).map(([i, at, v, x0, in_]) => { const q = (t * Math.abs(v) + at) % 15, u = q / 15, w = v > 0 ? 6.4 - 13.8 * u : -7.4 + 13.8 * u; return this.people(c, i, x0 + in_ * q * 0.42, LINE + w, 0.4 * Math.sign(v)); });
    const runner = clamp((s - 84.9) / 1.5), rail: Quad[] = s > 84.9 ? (() => { const a = LINE - wide + 0.1, b = mix(a, LINE + wide - 0.1, runner), x = -1.45, one = (z0: number, z1: number, w: number, l: number): Quad => ({ p: [[x - w, 0.03, z1], [x - w, 0.03, z0], [x + w, 0.03, z1], [x + w, 0.03, z0]], tex: 'flat', col: GREEN, lit: l }); return [one(a, b, 0.045, 0.9), ...(runner < 1 ? [one(Math.max(a, b - 1.2), b, 0.13, 1.35)] : [])]; })() : [];
    // the slip is taken and handed over; the officer reads it, looks up, and reads it again
    const sig = green58 ? 2 : s > 74.4 && s < 77 ? 1 : 0, pol = s < 81.2 ? 0 : s < 82.8 ? 1 : s < 83.4 ? 3 : s < 84.6 ? 1 : 2, drive = go * go * 1.7, far = 9.7 + (ph ? 2 : 0), breath = (k: number) => ({ y: 0.004 * Math.sin(t * 1.6 + k) });
    F.back = (to, old) => this.set.draw(to, old, c, [...this.houses(c, old ? 'q58' : 'q26', far), ...turned(this.train.quads(old ? Pt.CUTAT - drive : 0, old ? Pt.LEN : Pt.CUTAT + drive, { t, lit: dim, girl: green58 ? 'glad' : 'bored', ends: false, swing: 0.02 * Math.sin(t * 1.1) + (go ? -0.12 * S(0, 0.5, go) : 0), roll: go ? 0.006 * Math.sin(t * 9) : 0 }), 0, FRONT - drive, 0, -1), ...rail, ...this.rain(c, 80),
      ...(old ? [Pt.stand(K, c, 'sg', green58 ? 1 : 0, -1.75, LINE + (ph ? 1.18 : 2.6), 330), Pt.stand(K, c, 'sm', sig, -2.6, LINE + wide, 535, breath(0)), ...(s > 54.4 && s < 70.6 ? [man('58', 70)] : [])]
        : [Pt.stand(K, c, 'sg', green26 ? 3 : 2, -1.75, LINE - (ph ? 1.18 : 2.6), 330), Pt.stand(K, c, 'of', pol, -2.6, LINE - wide, 545, breath(2)), ...(s > 54.4 && s < 84.8 ? [man('26', 84.2)] : []), ...(s < 91.6 ? strolls : []), this.cars(c, 0, 3.4, LINE - 5.6), this.cars(c, 1, 4.2, LINE - 1.6)])], [-60, 30]);
    const by = ph ? 0.165 : 0.42, z = ph ? 1.95 : 1.42, a = this.near(this.walks([-off, stand], [-by, z], S(70.6, 73.4, s))), o = this.near(this.walks([off, stand], [by, z], S(84.8, 87.8, s)), 1.7);
    if (s > 70.6) { const look = during(72.6, 73.3, s, 0.2), other = during(73.5, 74.2, s, 0.2); a.turn = -0.5 * look + 0.5 * other; a.gaze = look > 0.3 ? [-0.9, 0.05] : other > 0.3 ? [0.9, 0.05] : s < 72.5 ? [0, 0.25] : [0, 0.02]; a.mouth = Math.max(this.talk(74.4, 1.2), this.talk(78.8, 0.9), this.talk(91.4, 0.35)); a.brows = Math.max(during(74.2, 76, s) * 0.9, during(78.6, 80, s) * 0.5); if (s > 75.4 && s < 78.6) a.gaze = s < 76.8 ? [-0.8, 0.4] : [0.1, 0.55]; if (s > 79.6 && !carried) a.gaze = Math.sin(t * 1.4) > 0 ? [-0.55 + 1.3 * this.carried, 0.5] : [0, 0.02];
      if (carried && s < 86.3) { const k = S(80.4, 80.9, s) * (1 - S(85.9, 86.25, s)); a.gaze = [0.9 * k, 0.05]; a.turn = 0.35 * k; } this.face(a, 0, 86.5, 88.3); if (s >= 88.4 && s < 91.2) { a.gaze = [0.8, 0.15]; a.turn = 0.25 * S(88.4, 88.8, s) * (1 - S(90.8, 91.2, s)); } if (alone >= 0) { this.nods(a, alone); F.fade = 1 - S(4.4, 5.2, alone); } }
    o.gaze = s < 88 ? [-0.3, 0.1] : s < 91.2 ? [-0.8, 0.15] : [0, 0.02]; o.turn = -0.25 * S(88, 88.4, s) * (1 - S(90.8, 91.2, s)); this.face(o, 4, 90.3, 91.2);
    F.first = a; F.second = o; F.men = [s > 70.6, s > 84.8]; const g = S(84.8, 85.3, s), gg = S(86.4, 86.9, s); F.tint = [[mix(1.05, 0.96, gg), mix(0.97, 1.05, gg), mix(0.95, 0.97, gg)], [mix(1.05, 0.96, g), mix(0.97, 1.05, g), mix(0.95, 0.97, g)]];
    if (s > 88.2) { const h = S(88.4, 89.8, s), away_ = S(92.4, 93.1, s), hw = ph ? 0.20 : 0.34, zz = 1.25, q = Pt.part(K, 'th', 0, 717 / hw), r = Pt.part(K, 'th', 1, 717 / hw), Xh = -hw / 2 + 0.004 - (1 - h + away_) * 0.6, Y = (ph ? 1.20 : 1.13) - 0.15 * (1 - h); F.front = (to, old) => { if (h <= 0) return; if (old) this.stage.lay(to, 'th', Xh, zz, q.w, q.h, 1, false, Y, false, 0, q.uv); else this.stage.lay(to, 'th', -Xh, zz, r.w, r.h, 1, false, Y, false, 0, r.uv); }; }
    const snap = this.did.carry !== undefined ? Math.exp(-(t - this.did.carry) * 6) * Math.cos((t - this.did.carry) * 30) * 0.005 : 0; F.seam = [0.5, 1, 0.004 + 0.018 * open]; F.slid = [-0.05 * open + snap, -0.03 * open, 0.05 * open - snap, 0.03 * open]; F.mist = 1 - S(54, 55.4, s); F.glass = mix(1, 0.3, S(54.2, 56, s)); F.crack = S(90.2, 91.6, s); F.burst = go ? 0.5 * S(0, 1.4, go) : 0; F.white = go && go < 0.12 ? 0.5 : s > 86.4 && s < 86.5 ? 0.12 : 0; F.any = false;
  }

  // ---- 6. THROUGH THE GLASS: the tram rolls between them, and in each of its windows, as in the frames of a film, the other one
  private passing(F: Frame, s: number) {
    const ph = this.phone, t = this.t, K = this.K, st = this.stage, A = s < 97.15 || (s >= 100.25 && s < 103.6), dir = A ? 1 : -1, tilts = (q: number) => 0.13 * (during(94.7, 95.3, q, 0.28) - during(95.9, 96.5, q, 0.28) + during(97.7, 98.3, q, 0.28) - during(98.9, 99.5, q, 0.28));
    // the first window: exactly together. The second: one of them is a little late
    const lead = tilts(s), after = tilts(s < 97.15 ? s : s - 0.42), up = S(100.95, 101.15, s) * (1 - S(103.9, 104.1, s)), too = S(101.85, 102.2, s) * (1 - S(103.4, 103.5, s));
    const f = this.near({ x: (A ? 1 : -1) * (ph ? 0.13 : 0.17), z: ph ? 2.45 : 1.66, tilt: A ? (s < 97.15 ? lead : 0) : after, mouth: A ? 0 : this.talk(103.9, 1.2), lids: 0, brows: A ? 0 : 0.6 * during(103.7, 105.6, s) }); if (A) this.face(f, 4, 101.25, 103.6); else this.face(f, 2, 105.1, 106);
    F.first = F.second = f; F.men = A ? [false, true] : [true, false]; F.blink = A ? 1 : 0; F.only = A ? 'now' : 'old'; F.seam = undefined; F.any = false; F.glass = s < 94.4 ? 1 - S(94, 94.4, s) : 0; F.crack = 0; F.burst = s < 94.6 ? mix(0.5, 1, S(94, 94.6, s)) : 0;
    const z = ph ? 1.95 : 1.15, B = Pt.BAY, shake = 0.004 * Math.sin(t * 41) + 0.006 * Math.sin(t * 6.1), roll = (s - 95.6) * (B / 3.1), side = (A ? 1 : -1) * (ph ? 0.06 : 0.09), sees = dir * (((roll + B * 40) % B)) + side, near = Pt.part(K, 'bc', A ? (up > 0.5 ? 1 : 0) : s > 103.6 && s < 104.05 ? 3 : 2, 690), h = Pt.part(K, 'h2', 1, 1950);
    // his hand comes up to his glasses, beyond the tram's wall
    if (A && too > 0.01) F.mid = undefined;
    F.front = (to, old) => { if (old === A) return; if (A && too > 0.01) st.lay(to, 'h2', f.x + 0.026 + h.w * 0.33, f.z - 0.08, h.w, h.h, 1, false, 1.668 - h.h - 0.35 * (1 - too), false, 0, h.uv);
      for (let i = -3; i <= 3; i++) st.lay(to, 'tb', sees + i * B, z, B * 1.004, 2.61, 1, false, 0.02 + shake, false, 0, [(((i % 4) + 4) % 4) / 4, 0, 0.25, 1]);
      st.lay(to, 'bc', (A ? -1 : 1) * (ph ? 0.29 : 0.37) + near.off * 0.4, ph ? 1.27 : 1.0, near.w, near.h, 1, false, (ph ? 1.88 : 1.87) - near.h + 0.004 * Math.sin(t * 1.7), false, A ? (s < 97.15 ? lead : 0) : lead, near.uv); };
  }
  /** 2026: a bell, and nobody. He grins */
  private grin(F: Frame, s: number) { const o = this.near({ x: this.phone ? 0 : -0.12, z: (this.phone ? 1.95 : 1.5) - 0.12 * S(108, 111.4, s) }, 0.8), turn = during(106.3, 107.3, s, 0.35); o.turn = 0.7 * turn; o.gaze = turn > 0.3 ? [0.9, 0.05] : s < 107.9 ? [0.4, 0.05] : [0, 0.02]; o.tilt = 0.06 * S(107.8, 108.3, s) - 0.05 * S(109.7, 110.1, s); if (this.talk(108.3, 1.25) > 0.3) o.fx = [5, 1]; this.face(o, 3, 109.7, 200); if (s > 109.8) o.bob += 0.006 * Math.abs(Math.sin((s - 109.8) * 9)) * (1 - S(110.4, 111, s)); F.second = o; F.men = [false, true]; F.blink = 1; F.only = 'now'; F.glass = 0; }

  // ---- 7. THE CATCH: he runs, slips, nearly misses again, and has it
  private chase(F: Frame, s: number) {
    const ph = this.phone, t = this.t, K = this.K, S12 = Math.floor(s * 12) / 12; F.glass = 0; F.only = 'old'; F.men = [false, false];
    if (s < RUN) { // he hears it behind him, and turns round
      const q = S12 - 111.4, at = ph ? -0.35 : -0.75, front = 21 - 8 * (s - 111.4), c: Cam = { ...EYE, y: LENS.y + this.eye.dip }, i = clamp(3 - Math.floor((q - 0.3) * 9), 0, 3), lit = S(111.4, 112.6, s); F.back = (to, old) => { if (old) this.set.draw(to, old, c, [...turned(this.train.quads(0, Pt.LEN, { t, lit: 1.05, girl: 'glad', ends: 'front', swing: this.swing, roll: 0.008 * Math.sin(t * 6) }), ph ? 1.35 : 2.0, front, 0, -1), { p: [[ph ? 0.2 : 0.7, 0.015, 1.2], [ph ? 2 : 3, 0.015, 1.2], [ph ? 1 : 1.6, 0.015, front], [ph ? 1.7 : 2.4, 0.015, front]], tex: 'beam', lit: 1.1, a: 0.8 * lit }, Pt.fig(K, c, 'tu', i, at, ph ? 5.2 : 4.4), ...this.rain(c, 90)]); }; return;
    }
    const q = s - RUN, q12 = S12 - RUN, front = -3.05 * q - 0.05 * q * q, pole = front + Pt.POLE, u = curve(BEHIND, q12), on = S(HOP, HOP + 0.5, q12), i = drawing(q12), lift = q12 < HOP ? 0 : i === 21 ? 0.02 : i === 22 ? 0.08 : 0.13, z = pole + u, hold = q12 > 7.8 ? 0.012 * Math.sin(t * 5.1) : 0;
    const see = ph ? 7.6 : 6.7, c: Cam = { ...EYE, x: -Pt.HALF - this.late('see', see - (ph ? 1.2 : 1.7) * S(5.6, 7.7, q), 4), y: LENS.y + 0.08 + this.eye.dip, z: this.late('go', pole + (ph ? u * 0.8 + 0.35 : u * 0.5 - 0.25) - 0.35, 4.2, 0.6) - 0.9, yaw: Math.PI / 2 };
    const steps = i < 8 && q12 < HOP, drops = [...this.splash((U, o) => [-o, front + U], 3), ...(steps || (q > 2.1 && q < 2.9) ? Array.from({ length: q > 2.1 && q < 2.9 ? 22 : 9 }, (_, k): Quad => { const r = (n: number) => { const v = Math.sin(k * 12.9898 + n * 78.233 + Math.floor(q * 6) * 3.1) * 43758.5453; return v - Math.floor(v); }, v = (q * 6) % 1, big = q > 2.1 && q < 2.9 ? 1.8 : 1, X = -Pt.HALF - 0.62 - 0.2 * r(1), Z = z + 0.1 + (r(2) - 0.5) * 0.9 * v * big, Y = big * (0.1 + 0.32 * r(3)) * 4 * v * (1 - v), w = 0.010 + 0.012 * r(4); return { p: [[X, Y, Z + w], [X, Y, Z - w], [X, Y + w * 3, Z + w * 0.5], [X, Y + w * 3, Z - w * 0.5]], tex: 'flat', col: k % 3 ? PALE : GOLD, a: 0.8 }; }) : [])];
    const girl: Pt.Girl = q > HOP - 0.1 ? 'waves' : 'glad', roll = 0.012 * this.swing + 0.007 * Math.sin(t * 5.3) + 0.012 * Math.exp(-(q - HOP) * 3) * (q > HOP ? Math.sin((q - HOP) * 14) : 0);
    F.back = (to, old) => { if (old) this.set.draw(to, old, c, [...this.houses(c, 'q58', ph ? 10.5 : 9.2), ...turned(this.train.quads(0, Pt.LEN, { t, lit: 1.05, girl, lean: 0.5, ends: false, swing: this.swing + 0.05 * Math.sin(t * 2.1), roll, dip: 0.012 * Math.sin(t * 9.1) + this.eye.dip * 0.3 }), 0, front, 0, -1), Pt.fig(K, c, 'run', i, -Pt.HALF - mix(0.5, 0.12, on), z + hold, lift), ...drops, ...this.rain(c, 90)], [-90, 40]); };
  }

  // ---- 8. THREE WITNESSES: it comes to our window, he on its footboard, and stops
  private home(F: Frame, s: number) {
    const ph = this.phone, t = this.t, st = this.stage, away = 2.9, zm = ph ? 1.72 : 1.45, r = zm / away, xm = ph ? -0.09 : -0.40, pan = this.late('pan', ph && s > 139.6 ? 1.02 : 0, 3, 0.75), P = (xm + POLE_) / r, u = clamp((s - 121.6) / 4.9), v = Math.pow(1 - u, 0.9), stop = s > 126.5 ? 0.03 * Math.exp(-(s - 126.5) * 3.4) * Math.sin((s - 126.5) * 13) : 0, X = P - 7.3 * Math.pow(1 - u, 1.9) + stop - pan, front = -X - Pt.POLE, roll = 0.010 * v * Math.sin(t * 5.3) + stop * 0.5, dip = 0.010 * v * Math.sin(t * 9.1);
    const c: Cam = { ...EYE, x: -Pt.HALF - away, y: LENS.y + this.eye.dip * 0.6, z: 0, yaw: Math.PI / 2 }, open = S(141.3, 142.9, s), D = Pt.DOOR; F.only = 'old'; F.glass = 0; F.lag = F.belt = 0;
    // the door slides away behind the wall; behind it is the site (the page lays it there)
    const leaf = (): Quad[] => { if (open <= 0) return []; const w = (D.b - D.a) * (1 - open), u0 = 1 - (D.b - Pt.TAIL) / 3.76, W = (D.b - D.a) / 3.76, x = -Pt.HALF - 0.01, z0 = front + D.a, y0 = D.low, y1 = D.top, T = 3.325, H = 3.31; return [{ p: [[x, y0, z0 + (D.b - D.a)], [x, y0, z0], [x, y1, z0 + (D.b - D.a)], [x, y1, z0]], tex: 'flat', col: [0.06, 0.09, 0.08], of: [x, 0, z0], turn: 900 }, { p: [[x, y0, z0 + w], [x, y0, z0], [x, y1, z0 + w], [x, y1, z0]], tex: 'te', uv: [u0, (T - y1) / H, W * (1 - open), (y1 - y0) / H], of: [x, 0, z0], turn: 901 }]; };
    F.back = (to, old) => { if (old) this.set.draw(to, old, c, [...this.houses(c, 'q58', 9.2), ...turned(this.train.quads(0, Pt.LEN, { t, lit: 1.05, girl: 'waves', lean: 0.8, ends: false, swing: this.swing, roll, dip }), 0, front, 0, -1), ...leaf(), ...this.rain(c, 70)], [-90, 40]); };
    { const a = this.set.spot(c, [-Pt.HALF, D.top - dip, front + D.b]), b = this.set.spot(c, [-Pt.HALF, D.low, front + D.a]); this.door = { on: s > 141.2 ? 1 : 0, open, x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1] }; }
    const a = this.near({ x: xm + (X - P) * r, z: zm, tilt: 0.012 * Math.sin(t * 0.5) - stop * 0.8, bob: 0.003 * Math.sin(t * 1.7) - dip * 0.5 }); F.body = 'fb'; F.men = [a.x > -1.6 && a.x < 1.6, false];
    a.gaze = s < 126.4 ? [0.35 * v, 0.05] : s > 127.6 && s < 131.6 ? (Math.sin(t * 1.6) > -0.1 ? [0.35, 0.7] : [0, 0.02]) : s > 132.6 && s < 134.4 ? [0.05, -0.7] : [0, 0.02]; this.face(a, 0, 121.4, 125.6); this.face(a, 2, 128.2, 131.9); this.face(a, 2, 134.6, 139.1); a.mouth = Math.max(this.talk(139.3, 0.8), this.talk(140.4, 1.0)); a.brows = during(139.1, 140.8, s) * 0.8; F.first = a;
    const out = S(138.9, 139.7, s) * (1 - S(143.4, 144.2, s)), h = Pt.part(this.K, 'h2', 3, ph ? 2300 : 1750), pv = [0.872, 0, 0.056, 0.012] as [number, number, number, number], px = a.x + POLE_;
    F.front = (to, old) => { if (!old) return; if (F.men![0]) st.lay(to, 'fb', px, zm, 0.056 * (1024 / 1180), 0.9, 1, false, 1.86, false, 0, pv); if (out > 0) st.lay(to, 'h2', a.x * 0.6 + (ph ? 0.10 : 0.12), 1.0, h.w, h.h, 1, false, (ph ? 1.13 : 1.17) - 0.45 * (1 - out) + 0.006 * Math.sin(t * 1.6), false, 0, h.uv); };
  }
  /** nobody helped: he sits down by the rails with his lantern and waits */
  private sits(F: Frame, alone: number) {
    const ph = this.phone, t = this.t, q = Pt.part(this.K, 'lo', 2, 590), z = ph ? 6.2 : 6.6; F.fade = S(5.4, 6.8, alone) * 0.95; F.men = [false, false]; F.glass = 1; F.seam = undefined; F.crack = 0; F.mist = 0;
    F.mid = (to, old) => { if (old) this.stage.lay(to, 'lo', (ph ? -0.1 : -1.3) + q.off, z, q.w, q.h * (1 + 0.004 * Math.sin(t * 1.5)), 1, false, 0, true, 0, q.uv); };
  }
}

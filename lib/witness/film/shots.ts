// Rough cut 2, shot by shot: where the camera is, who stands where, and what the glass is doing, at every moment of the story. Reads the script's two
// clocks; draws through the stage (the glass, the painted street, the two painted men) and the set (the street as a place).
// One lens everywhere (the painting's own): a place in the set and the close painting of a man agree, so he can walk out of the one into the other.
import { LENS, Man, Other, type Hand, type Pose as Him } from '../acts';
import { Stage, type Frame, type Stroke, type Things } from '../stage';
import { Water } from '../water';
import { Director, LINES, WAITS, type Act } from './script';
import { Set3, block, card, turned, type Cam, type Quad, type V3 } from './set';
import * as Pt from './paint';
import { DOOR, HERS, LOOKS, STAND, WINDOW, backs, beam, doorLeaf, finger, flower, girl, hand as handArt, listener, offer, person, platform, reach, shadow, sheet, smiling, tramFront, tramInside, tramOpen, tramSide, type Pose } from './sketch';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, u: number) => a + (b - a) * u, S = (a: number, b: number, t: number) => { const u = clamp((t - a) / (b - a)); return u * u * u * (u * (u * 6 - 15) + 10); };
/** a short act: up at a, down again at b */
const during = (a: number, b: number, t: number, soft = 0.25) => S(a, a + soft, t) * (1 - S(b, b + soft, t));
const LEN = 9.5, HALF = 1.05, TALL = 2.75, G = (h: string): V3 => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16) / 255) as V3, INK: V3 = G('#13231C'), OX = G('#7B1F24'), RED = G('#D9283C'), GREEN = G('#2FAE6B'), GOLD = G('#F4DFA0'), BRASS = G('#A9853F'), PALE = G('#C3D1BC');
const M = 180, CW = 320, CH = 420, FOOT = 410; // the sketched people: pixels a metre, their canvas, where the ground is
const EYE: Cam = { x: 0, y: LENS.y, z: 0, yaw: 0, pitch: 0, f: LENS.f };

// ---- the last tram's way: from the left, close along our glass, round, and away up the street. Its near side passes about two metres from us
const WAY = (() => { const P: [number, number][] = [], at = 11.3, h0 = 2, h1 = 104, len = ((h1 - h0) * Math.PI * 4.7) / 180; let x = -13, z = 2.05; for (let i = 0; i <= 420; i++) { const u = clamp((i / 10 - at) / len), h = ((h0 + (h1 - h0) * u * u * (3 - 2 * u) - (h1 - 90) * clamp((i / 10 - at - len - 3) / 6)) * Math.PI) / 180; P.push([x, z]); x += Math.cos(h) / 10; z += Math.sin(h) / 10; } return P; })();
const onWay = (s: number): [number, number] => { const q = clamp(s, 0, 41.9) * 10, i = Math.floor(q), f = q - i; return [mix(WAY[i][0], WAY[i + 1][0], f), mix(WAY[i][1], WAY[i + 1][1], f)]; };
/** the tram's front and where it is heading, when its front has come s metres */
const rides = (s: number) => { const a = onWay(s - 2.2), b = onWay(s - 7.3), l = Math.hypot(a[0] - b[0], a[1] - b[1]), dx = (a[0] - b[0]) / l, dz = (a[1] - b[1]) / l; return { x: a[0] + 2.2 * dx, z: a[1] + 2.2 * dz, dx, dz, /** a place u metres behind the front, o metres out from its middle on our side */ at: (u: number, o: number): [number, number] => [a[0] + (2.2 - u) * dx + o * dz, a[1] + (2.2 - u) * dz - o * dx] }; };
const HERE = 18.05, STOP = 30, CUT = STOP - Pt.CUTAT; // where it stops for her, how far it has come at the flash, and where on its way the curtain hangs
const come = (s: number) => (s < 4.4 ? HERE - 11.6 * Math.pow(1 - clamp((s - 0.5) / 3.9), 2.1) : s < 11.6 ? HERE : HERE + (STOP - HERE) * Math.pow(clamp((s - 11.6) / 4.8), 1.65) + Math.max(0, s - 16.4) * 3.4);
const pace = (s: number) => (come(s + 0.05) - come(s - 0.05)) * 10;
const RAILS = [-0.7, 0.7].flatMap((o) => Array.from({ length: 62 }, (_, i): Quad => { const p = (s: number, w: number): V3 => { const r = rides(s + 7), q = r.at(4.75, o + w); return [q[0], 0.012, q[1]]; }, a = 1 + i * 0.5; return { p: [p(a, 0.035), p(a, -0.035), p(a + 0.5, 0.035), p(a + 0.5, -0.035)], tex: 'flat', col: PALE, a: 0.5 }; }));

// ---- the tram that comes back: its front, looking down the street, in the sixth scene
const CATCH = 109, BACK = (s: number) => { if (s <= CATCH) { const q = CATCH - s; return -0.6 + 3.4 * q + 1.1 * q * q; } const q = s - CATCH; if (q < 1.2) return -0.6 - (3.4 * q - (2.5 / 2.4) * q * q); if (s < 112) return -3.18 - 0.9 * (s - 110.4); const u = clamp((s - 112) / 4.4), a = -3.18 - 1.44; return mix(a, -10.7, u * u * u * -1.35 + u * u * 1.7 + 0.65 * u); };
const LINE = -13.75; // the line between the years, up the street, in scenes 4 and 5: the middle of the tram

export class Film {
  dir = new Director(); t = 0; man = new Man(0); other = new Other(); water: Water; tapped: [number, number, number] = [99, 0, 0]; /** the visitor's first wipe, 0..1 in its own box, as it was drawn */ mark: [number, number][] = []; lines = LINES; phone = false; asp = 1.6; /** when each of the four was done, in world seconds */ did: Partial<Record<Act, number>> = {};
  /** how far the slip has been carried, 0 his side, 1 the other */ carried = 0;
  /** the paper slip on our glass, the board over his head, the door: the page draws these three (shares of the window) */
  slip = { on: 0, x: 0.3, y: 0.66, k: 1 }; board = { on: 0, roll: 0, x: 0.5, y: 0.1 }; door = { on: 0, open: 0, x: 0, y: 0, w: 0, h: 0 }; zoom = 1;
  private set: Set3; private C: Record<string, HTMLCanvasElement> = {}; private ink: HTMLCanvasElement; private inkWas = ''; private started = false; private wiped = 0; private queue: Stroke[] = []; private lag = 0; private lagV = 0; private dryAt = -1; private head: HTMLCanvasElement | null = null; private tip: [number, number] = [0, 0]; private flowerK = 0;
  private train: Pt.Tram;
  constructor(public stage: Stage, private K: Pt.FilmKit) { this.train = new Pt.Tram(K); for (const [, n] of Pt.NEEDS) for (const k of n) if (!stage.T[k]) stage.put(k, new Uint8Array(4)); stage.paint('beam', beam());
    this.set = new Set3(stage); this.water = new Water(1.6, 900); this.ink = sheet(8, 8); stage.grip = { lamp: -0.2, fist: 0.7 };
    const P: [string, HTMLCanvasElement][] = [['tram', tramSide()], ['tramF', tramFront()], ['tramR', tramFront(true)], ['tramI', tramInside()], ['finger', finger()], ['reach', reach('#2A5660')], ['hand58', handArt('#2F626A')], ['hand26', handArt('#43566B')]]; for (const [k, c] of P) stage.paint(k, c); for (const k of ['b58', 'b26', 'sh58', 'sh26', 'girl', 'listen']) stage.put(k, new Uint8Array(4)); this.resize();
  }
  /** what the second half needs, drawn while the first half plays */
  later: (() => void)[] = [() => this.stage.paint('open', tramOpen()), () => this.stage.paint('platB', platform(false)), () => this.stage.paint('platF', platform(true)), () => this.stage.paint('leaf', doorLeaf()), () => this.stage.paint('offer', offer('#2F626A'))];
  /** a painting has arrived: what is made out of it */
  got(k: string, c: HTMLCanvasElement) {
    const st = this.stage, K = st.kit; if (k === 'w58') st.paint('b58', backs(c, K.walk.cell, true)); if (k === 'w26') this.later.push(() => st.paint('b26', backs(c, K.walk26.cell, false))); if (k === 'a26') this.head = c;
    if (k === 'f58') this.later.push(() => st.paint('smile58', smiling(c, 513, 371, 36, 8)), () => st.paint('sh58', shadow(c, '#5C8790', 1))); if (k === 'f26') this.later.push(() => st.paint('smile26', smiling(c, 502, 377, 36, 11)), () => st.paint('sh26', shadow(c, '#7FA3B4', -1)));
  }
  /** the pictures that are here; the story waits for one rather than show a hole */ here = new Set<string>(); all = false; private have(s: number) { return this.all || Pt.NEEDS.every(([at, n]) => s < at || n.every((k) => this.here.has(k))); }
  resize() { this.asp = innerWidth / innerHeight; this.phone = this.asp < 0.8; if (Math.abs(this.water.aspect - this.asp) > 0.01) this.water = new Water(this.asp, Math.min(innerWidth, innerHeight) < 600 ? 420 : 950); this.ink = sheet(Math.round(512 * this.asp), 512); this.inkWas = ''; }

  // ---- things to stand in the street
  private drawn: Record<string, { at: number; as: string }> = {};
  /** draws a sketch again into its own small canvas, on twos as drawings are, and only if it has changed */
  private sketch(k: string, w: number, h: number, as: string, draw: (g: CanvasRenderingContext2D) => void) { const d = (this.drawn[k] ??= { at: -9, as: '' }), q = this.t - d.at; if ((q >= 0 && q < 0.08) || d.as === as) return; d.at = this.t; d.as = as; const c = (this.C[k] ??= sheet(w, h)); draw(c.getContext('2d')!); this.stage.paint(k, c); }
  private who(k: string, look: keyof typeof LOOKS, p: Pose) { const R = (v: number) => Math.round(v / 3) * 3; p = { ...p, lean: R(p.lean), head: R(p.head), arm: [R(p.arm[0]), R(p.arm[1])] }; this.sketch('p-' + k, CW, CH, JSON.stringify(p), (g) => { g.clearRect(0, 0, CW, CH); person(g, CW / 2, FOOT, M, LOOKS[look], p); }); }
  private stand(c: Cam, k: string, x: number, z: number, y = 0): Quad { return card(c, [x, y - (CH - FOOT) / M, z], CW / M, CH / M, 'p-' + k); }
  /** one of the painted walk drawings standing in the set, from the front or from behind; `wide` below 1 while he turns round */
  private walker(c: Cam, tex: 'w58' | 'w26' | 'b58' | 'b26', x: number, z: number, step: number, wide = 1, y = 0): Quad { const w = tex.endsWith('58') ? this.stage.kit.walk : this.stage.kit.walk26, [cw, ch] = w.cell, [W, H] = w.size, h = ch / w.scale, i = ((Math.floor(step) % 16) + 16) % 16; return card(c, [x, y - (1 - w.hold[1]) * h, z], (cw / ch) * h * wide, h, tex, [((i % 8) * cw) / W, (Math.floor(i / 8) * ch) / H, cw / W, ch / H]); }
  private thing(c: Cam, k: Things, tex: string, i: number, x: number, z: number, turn = 0): Quad { const q = k.cells[i]; return card(turn ? { ...c, yaw: c.yaw + turn } : c, [x, 0, z], (q[2] / q[3]) * q[4], q[4], tex, [q[0] / k.size[0], q[1] / k.size[1], q[2] / k.size[0], q[3] / k.size[1]]); }
  private people(c: Cam, i: number, x: number, z: number, turn = 0) { return this.thing(c, this.stage.kit.people, 'people', i, x, z, turn); }
  private cars(c: Cam, i: number, x: number, z: number) { return this.thing(c, this.stage.kit.traffic, 'traffic', i, x, z); }
  /** the tram, its front at z = 0 looking down the street; only the part from a to b of its length (0 the front). her: which side she looks out of */
  private tram(a: number, b: number, lit: number, her: 1 | -1, fade = 1, step = true): Quad[] {
    const z0 = a * LEN, z1 = b * LEN, y0 = 0.28, y1 = y0 + TALL, q: Quad[] = [], more = { lit, wet: true, a: fade }, side = (x: number): Quad => ({ p: x < 0 ? [[x, y0, z1], [x, y0, z0], [x, y1, z1], [x, y1, z0]] : [[x, y0, z0], [x, y0, z1], [x, y1, z0], [x, y1, z1]], tex: 'tram', uv: x < 0 ? [b, 0, a - b, 1] : [a, 0, b - a, 1], ...more });
    const end = (z: number, tex: string, back: boolean): Quad => ({ p: back ? [[HALF, y0, z], [-HALF, y0, z], [HALF, y1, z], [-HALF, y1, z]] : [[-HALF, y0, z], [HALF, y0, z], [-HALF, y1, z], [HALF, y1, z]], tex, ...more }), solid = (p: V3, r: V3, col: V3) => q.push(...block(p, r, col, lit).map((k) => ({ ...k, a: fade })));
    solid([-HALF - 0.05, y1, z0 - (a ? 0 : 0.1)], [HALF + 0.05, y1 + 0.16, z1 + (b < 1 ? 0 : 0.1)], INK); solid([-0.8, 0.02, Math.max(z0, 1.6)], [0.8, y0, Math.min(z1, LEN - 1.6)], INK); q.push(side(-HALF), side(HALF), end(z0, a ? 'tramI' : 'tramF', false), end(z1, b < 1 ? 'tramI' : 'tramR', true));
    { const g0 = WINDOW(HERS), g1 = g0 + 0.98, x = her * (HALF + 0.03); if (g0 > z0 && g1 < z1) q.push({ p: her < 0 ? [[x, 1.17, g1], [x, 1.17, g0], [x, 2.21, g1], [x, 2.21, g0]] : [[x, 1.17, g0], [x, 1.17, g1], [x, 2.21, g0], [x, 2.21, g1]], tex: 'girl', lit, a: fade }); }
    if (b >= 1 && step) { const e = LEN + 1.75; solid([-HALF, 0.2, LEN], [HALF, 0.34, e], INK); solid([-HALF - 0.05, y1 - 0.12, LEN], [HALF + 0.05, y1 + 0.1, e + 0.1], INK); solid([-0.95, 0.34, e - 0.12], [0.95, 1.2, e], OX); for (const x of [-HALF + 0.05, HALF - 0.05]) solid([x - 0.03, 0.34, LEN + 1.32], [x + 0.03, y1 - 0.1, LEN + 1.38], BRASS); } // the open platform at the back, with its two poles
    // where it is cut the edge isn't clean: rain runs down it, and light
    for (const e of [a ? z0 : null, b < 1 ? z1 : null]) if (e !== null) for (let i = 0; i < 26; i++) { const k = (i * 0.618) % 1, h = 0.25 + 0.6 * ((i * 0.37) % 1), yy = y0 + ((k * TALL + 40 - this.t * (1.6 + 2 * k)) % TALL), w = 0.02 + 0.24 * ((i * 0.77) % 1) ** 2, s = a ? -1 : 1, x = her * (HALF + 0.05), o = i % 4 === 3 ? 0.08 : 0; q.push({ p: [[x, yy, e - s * 0.02], [x, yy, e + s * (w + o)], [x, Math.min(y1 + 0.1, yy + h), e - s * 0.02], [x, Math.min(y1 + 0.1, yy + h), e + s * (w * 0.6 + o)]], tex: 'flat', col: i % 3 ? PALE : GOLD, lit: 0.55 + 0.45 * lit, a: fade * 0.85 }); }
    return q;
  }
  private put(Q: Quad[], z: number): Quad[] { return Q.map((q) => ({ ...q, p: q.p.map(([x, y, w]) => [x, y, w + z]) as Quad['p'] })); }
  private girl(mood: number, wave = 0) { this.sketch('girl', 512, 512, `${mood} ${wave > 0 ? Math.floor(this.t * 12) : 0} ${Math.floor(this.t * 6) % 22}`, (g) => { g.setTransform(2, 0, 0, 2, 0, 0); girl(g, mood, wave, this.t); }); }
  /** rain that stands in the place, not on the glass */
  private rain(c: Cam, n = 110): Quad[] { if (this.phone) n = Math.round(n * 0.4); const q: Quad[] = []; for (let i = 0; i < n; i++) { const h = (k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }, sp = 7 + h(4) * 3, x = c.x + ((h(1) * 14 - c.x) % 14 + 14) % 14 - 7, z = c.z + ((h(2) * 16 - c.z) % 16 + 16) % 16 - 8, y = 5 - ((h(3) * 5 + this.t * sp) % 5.2), Z = Set3.see(c, [x, y, z])[2]; if (Z < 0.9) continue; const w = 0.006 + h(5) * 0.006, k = Math.cos(c.yaw) * w, s = -Math.sin(c.yaw) * w; q.push({ p: [[x, y, z], [x + k, y, z + s], [x + 0.03, y + 0.42, z], [x + 0.03 + k, y + 0.42, z + s]], tex: 'flat', col: [0.72, 0.78, 0.70], a: 0.34, last: true }); } return q; }
  private lampPost(z: number, x: number, on: V3, y = 2.25): Quad[] { return [...block([x - 0.04, 0, z - 0.04], [x + 0.04, y + 0.1, z + 0.04], INK), ...block([x - 0.10, y, z - 0.17], [x + 0.06, y + 0.42, z + 0.17], INK), ...block([x - 0.13, y + 0.08, z - 0.11], [x - 0.10, y + 0.34, z + 0.11], on, 1.2)]; }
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
    const s = this.dir.s, w = this.dir.alone >= 5.2 ? 0 : this.did.wipe === undefined ? 1 : 1 - S(0, 0.9, this.t - this.did.wipe), fl = s > 7.6 && s < 52 ? w : 0, k = clamp((s - 7.9) / 2.7), crack = S(88.6, 90, s) * (s < 92.4 ? 1 : 0), fog = clamp((s - 7.6) / 0.5), key = `${fl.toFixed(2)} ${k.toFixed(2)} ${fog.toFixed(1)} ${crack.toFixed(2)} ${this.ink.width}`; if (key === this.inkWas) return; this.inkWas = key; this.flowerK = k;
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
  /** which of his two faces: the one with the corners of its mouth up */
  private smile(old: boolean, on: boolean) { const T = this.stage.T, y = old ? '58' : '26', k = 'plain' + y; if (!T['smile' + y]) return; T[k] ??= T['f' + y]; T['f' + y] = on ? T['smile' + y] : T[k]; }

  step(dt: number, hand: Hand, strokes: Stroke[], draw: boolean) {
    dt = Math.min(dt, 0.1); this.t += dt; const d = this.dir; if (this.have(d.s + dt)) d.step(dt); const s = d.s, t = this.t, ph = this.phone, st = this.stage; this.tapped[0] += dt; if (draw && this.later.length && s > 1.5 && Math.floor(t * 4) !== Math.floor((t - dt) * 4)) this.later.shift()!();
    // ---- the man of 1958 of scenes 2 and 3 is the test's own man; he starts where the run left him
    if (!this.started && s >= 21) { this.started = true; this.man = new Man(ph ? 0.28 : 0, 1958, 4.85); }
    let him = this.man.pose; if (this.started && s < 54.2) him = this.first(dt, hand); const it = this.other.step(dt, him, 0);
    { const a = -him.sway * 900 - this.lag; this.lagV += (a * 60 - this.lagV * 7) * dt; this.lag += this.lagV * dt; }
    this.follow(dt, s < 21 ? (s < 4.4 ? -0.10 * (1 - S(2, 4.4, s)) : (this.phone ? 0.36 : 0.22) * S(11.9, 14.2, s) * (1 - S(15.2, 18.6, s))) : 0, s < 21 ? Math.min(1, Math.abs(pace(s)) / 4) * (1 - S(13, 16, s)) : 0, s < 21 ? (pace(s) - pace(s - 0.25)) * -1.2 : 0);
    for (const q of this.queue.splice(0, 2)) strokes.push(q); this.water.step(dt, 0.7);
    this.slips(s, dt); this.board = { on: S(117.2, 117.6, s), roll: S(124, 125, s), x: 0.5, y: 0 }; { const Z = this.far + 1.3, a = this.seen(DOOR.x - DOOR.w / 2, DOOR.top, Z), b = this.seen(DOOR.x + DOOR.w / 2, 0.1, Z); this.door = { on: s > 130.6 ? 1 : 0, open: S(130.8, 132.4, s), x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1] }; this.zoom = 1 + 1.7 * S(133, 137.2, s); }
    if (!draw) return; this.inkDraw(); const alone = d.alone;
    const F: Frame = { t, first: him, second: it, water: this.water, strokes, any: false, sinceKnock: this.started ? this.man.sinceKnock : 99, knocked: this.started ? this.man.sinceKnock : 99, hint: 0, swap: 0, fade: 1, heal: s > 51.6, healFor: 0.16, lag: this.lag, belt: this.lag * 1.2, tapped: this.tapped, men: [false, false], glass: 1, quiet: true };
    this.smile(true, during(29.9, 32.1, s) > 0.5 || (s > 84.9 && s < 90) || s > 110 || (alone > 1 && alone < 5)); this.smile(false, (s > 86 && s < 90) || (s > 102.6 && s < 106.4));
    if (alone >= 5.2) this.sits(F, alone);
    else if (s < 21) this.last(F, s); else if (s < 54) this.glassTalk(F, s, alone); else if (s < 92.4) this.half(F, s, alone); else if (s < 100.4) this.passing(F, s); else if (s < 106.4) this.grin(F, s); else this.home(F, s);
    st.draw(F, dt);
  }
  /** how far the tram's side is from our glass in the last scene */
  private get far() { return this.phone ? 2.0 : 1.55; }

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
    if (alone >= 0) this.nods(him, alone); return him;
  }
  private nods(him: Partial<Him>, a: number) { him.gaze = [0, 0.03]; him.turn = 0; him.mouth = a > 1.6 && a < 2.8 ? [0.2, 0.6, 0.3, 0.1][Math.floor(a * 8) % 4] : 0; him.tilt = 0.12 * Math.sin(clamp((a - 0.6) / 0.9) * Math.PI); him.lids = Math.sin(clamp((a - 0.7) / 0.6) * Math.PI) * 0.8; }
  private glassTalk(F: Frame, s: number, alone: number) {
    const ph = this.phone, t = this.t, b = this.box(), V = this.stage.view, z = ph ? 6.6 : 4.6; F.men = [true, false]; F.any = s > 32.4 && this.did.wipe !== undefined;
    if (s < 23.6) F.back = (to, old) => { if (old) this.set.draw(to, old, EYE, [...RAILS.map((q) => ({ ...q, a: 0.55 * (1 - S(21, 23.2, s)) })), ...this.rain(EYE, 60)]); }; // (the street of the first scene, until he is close)
    // the young man of 2026, listening to the road
    if (F.any && this.head) { const X = ((V[0] + ((b.x + b.w * (ph ? 0.72 : 0.52)) / this.asp) * V[2] - 0.5) * LENS.aspect * z) / LENS.f, h = 1.32, up = LENS.y - ((V[1] + (b.y + b.h * (ph ? 0.86 : 0.98)) * V[3] - LENS.h) * z) / LENS.f; this.sketch('listen', 480, 420, `${Math.floor(t * 12)}`, (g) => listener(g, this.head!, t, t * 0.55)); F.mid = (to, old) => { if (!old) this.stage.lay(to, 'listen', X, z, (h * 480) / 420, h, 1, false, up, false); }; }
    F.mist = S(52.2, 54, s); if (alone >= 0) F.fade = 1 - S(4.4, 5.2, alone);
  }

  // ---- 4. HALF A TRAM   5. CARRY THE MESSAGE
  /** the slip on our glass: he presses it there, the visitor carries it, and then it is a message and flies to the officer's phone */
  private slips(s: number, dt: number) {
    const ph = this.phone, x0 = ph ? 0.26 : 0.31, x1 = ph ? 0.74 : 0.69, y = ph ? 0.7 : 0.66, gone = this.did.carry; if (gone !== undefined && this.carried < 1) this.carried = Math.min(1, this.carried + dt * 1.6); const on = S(76.9, 77.2, s) * (s < 83 ? 1 : 0) * (this.dir.alone > 0.8 ? 1 - S(0.8, 1.6, this.dir.alone) : 1), press = S(76.9, 77.35, s), fly = gone === undefined ? 0 : S(0.35, 1.15, this.t - gone), to = this.officer;
    this.slip = { on: on * (1 - S(0.85, 1, fly)), x: mix(mix(x0, x1, this.carried), to[0], fly), y: mix(mix(y + 0.10, y, press), to[1], fly) - 0.1 * Math.sin(fly * Math.PI), k: mix(mix(0.6, 1, press) + 0.04 * Math.sin(clamp((s - 77.35) / 0.25) * Math.PI), 0.08, fly) };
  }
  private officer: [number, number] = [0.8, 0.5];
  private half(F: Frame, s: number, alone: number) {
    const ph = this.phone, t = this.t, D = ph ? 13 : 10.3, push = (ph ? 3.2 : 2.6) * S(66.6, 68.9, s) * (1 - S(70, 71.8, s)), c: Cam = { ...EYE, x: -(D + 1.6 * (1 - S(53.6, 58.4, s))) + push, z: LINE, yaw: Math.PI / 2 }, away = D - 2.6, wide = ph ? 1.62 : 3.5, off = ph ? 0.62 : 1.45, stand = D - (ph ? 5 : 4.9);
    if (this.dryAt < 0) { this.dryAt = t; this.stage.dry(); }
    const carried = this.did.carry !== undefined, green26 = s >= 83.2, green58 = s >= 84.8, go = s > 91 ? s - 91 : 0, open = S(70.4, 72.2, s) * (1 - S(0, 1, this.carried)), dim = go ? 1.2 : green58 ? 1.15 : green26 ? 0.75 : mix(0.95, 0.6, S(56, 70, s)) * (0.95 + 0.07 * Math.sin(t * 7) * Math.sin(t * 3.1)); this.officer = this.seen(wide - (ph ? 0.05 : 0.1), 1.2, away);
    // the two of him walk to it, seen from behind; later each comes to the glass
    const come58 = S(54.4, 58.2, s), dist = (u: number) => mix(ph ? 2.6 : 1.7, stand, u), X = mix(ph ? 0.8 : 1.75, off, come58), step = dist(come58) * 11.8, turnA = clamp((s - 70) / 0.5), turnB = clamp((s - 82.6) / 0.5), sq = (u: number) => Math.max(0.1, Math.abs(1 - 2 * u)), moving = come58 > 0.001 && come58 < 0.999;
    const says58 = s > 58.8 && s < 62, says26 = s > 63 && s < 66.2, gives = S(74.8, 75.6, s) * (1 - S(76.9, 77.3, s)), reads = during(80.7, 82.5, s, 0.3), waves = S(82.8, 83.2, s);
    this.who('sig', 'signal', { ...STAND, face: gives > 0.02 ? -1 : 1, head: says58 ? 5 * Math.sin(t * 9) : green58 ? -14 : -4, arm: gives > 0.02 ? [80 * gives, 6] : green58 ? [150, 10] : [says58 ? 60 + 14 * Math.sin(t * 5) : 14, 24], lamp: gives > 0.02 ? undefined : green58 ? 'green' : 'red' });
    this.who('pol', 'police', { ...STAND, face: -1, head: reads > 0.4 ? 26 : says26 ? 5 * Math.sin(t * 9) : waves ? -10 : 2, arm: reads > 0.4 ? [34, 92] : waves ? [118 + 10 * Math.sin(t * 6), 6] : [says26 ? 84 + 10 * Math.sin(t * 5) : 80, says26 ? 30 : 4], far: reads > 0.4 ? [30, 80] : [-10, 20], lamp: reads > 0.4 ? 'phone' : undefined }); this.girl(green58 ? 3 : 1);
    // passers-by of 2026 walk through its side and don't see it
    const strolls = ([[1, 0.0, 1.05, -3.4, 0.55], [6, 7.5, -0.95, -2.9, 0.5], [3, 3.8, 0.9, -2.6, 0.62], [0, 11.5, -1.15, -3.6, 0.6]] as const).map(([i, at, v, x0, in_]) => { const q = (t * Math.abs(v) + at) % 15, u = q / 15, w = v > 0 ? 6.4 - 13.8 * u : -7.4 + 13.8 * u; return this.people(c, i, x0 + in_ * q * 0.42, LINE - w * -1, 0.85 * Math.sign(v)); });
    const runner = clamp((s - 83.3) / 1.5), rail: Quad[] = s > 83.3 ? (() => { const a = LINE - wide + 0.1, b = mix(a, LINE + wide - 0.1, runner), x = -1.35, one = (z0: number, z1: number, w: number, l: number): Quad => ({ p: [[x - w, 0.03, z1], [x - w, 0.03, z0], [x + w, 0.03, z1], [x + w, 0.03, z0]], tex: 'flat', col: GREEN, lit: l }); return [one(a, b, 0.045, 0.9), ...(runner < 1 ? [one(Math.max(a, b - 1.2), b, 0.13, 1.35)] : [])]; })() : [];
    const drive = go * go * 2.4; F.back = (to, old) => this.set.draw(to, old, c, [...this.put(old ? this.tram(0.5, 1, dim, -1, 1, false) : this.tram(0, 0.5, dim, -1), LINE - LEN / 2 - drive), ...rail, ...this.rain(c, 80),
      ...(old ? [this.stand(c, 'sig', -2.6, LINE + wide), ...this.lampPost(LINE + 0.55, -2.5, green58 ? GREEN : RED, ph ? 3.3 : 2.25), ...(s > 54.4 && s < 70.5 ? [this.walker(c, turnA > 0.5 ? 'w58' : 'b58', c.x - push + dist(come58), LINE + X, moving ? step : 5, sq(turnA))] : [])]
        : [this.stand(c, 'pol', -2.6, LINE - wide), ...this.lampPost(LINE - 0.55, -2.5, green26 ? GREEN : RED, ph ? 3.3 : 2.25), ...(s > 54.4 && s < 83.1 ? [this.walker(c, turnB > 0.5 ? 'w26' : 'b26', c.x - push + dist(come58), LINE - X, moving ? step + 7 : 5, sq(turnB))] : []), ...(s < 90 ? strolls : []), this.cars(c, 0, 3.4, LINE - 5.2), this.cars(c, 1, 4.2, LINE - 1.4)])], [-60, 30]);
    const by = ph ? 0.165 : 0.42, z = ph ? 1.95 : 1.42, a = this.near(this.walks([-off, stand], [-by, z], S(70.5, 73.4, s))), o = this.near(this.walks([off, stand], [by, z], S(83.1, 86.2, s)), 1.7);
    if (s > 70.5) { const look = during(72.6, 73.3, s, 0.2), other = during(73.5, 74.2, s, 0.2); a.turn = -0.5 * look + 0.5 * other; a.gaze = look > 0.3 ? [-0.9, 0.05] : other > 0.3 ? [0.9, 0.05] : s < 72.5 ? [0, 0.25] : [0, 0.02]; a.mouth = Math.max(this.talk(74.4, 1.2), this.talk(78.8, 0.9), this.talk(89.8, 0.35)); a.brows = Math.max(during(74.2, 76, s) * 0.9, during(78.6, 80, s) * 0.5, during(84.8, 87, s)); if (s > 75.4 && s < 78.6) a.gaze = s < 76.8 ? [-0.8, 0.4] : [0.1, 0.55]; if (s > 79.6 && !carried) a.gaze = Math.sin(t * 1.4) > 0 ? [-0.55 + 1.3 * this.carried, 0.5] : [0, 0.02]; if (carried && s < 84.8) { a.gaze = [0.9, 0.05]; a.turn = 0.35; } if (s >= 84.8 && s < 86.4) { a.gaze = [0, 0.02]; } if (s >= 86.4 && s < 89.6) { a.gaze = [0.8, 0.15]; a.turn = 0.25; } if (alone >= 0) { this.nods(a, alone); F.fade = 1 - S(4.4, 5.2, alone); } }
    o.gaze = s < 86.4 ? [-0.3, 0.1] : s < 89.6 ? [-0.8, 0.15] : [0, 0.02]; o.turn = s >= 86.4 && s < 89.6 ? -0.25 : 0; o.brows = during(83.6, 88, s) * 0.8;
    F.first = a; F.second = o; F.men = [s > 70.5, s > 83.1]; const g = S(83.2, 83.7, s), gg = S(84.8, 85.3, s); F.tint = [[mix(1.05, 0.96, gg), mix(0.97, 1.05, gg), mix(0.95, 0.97, gg)], [mix(1.05, 0.96, g), mix(0.97, 1.05, g), mix(0.95, 0.97, g)]];
    if (s > 86.6) { const h = S(86.8, 88.2, s), back = S(90.8, 91.5, s), w = ph ? 0.36 : 0.62, zz = 1.25, Xh = -w / 2 - (1 - h + back) * 0.7; F.front = (to, old) => { if (h > 0) this.stage.lay(to, old ? 'hand58' : 'hand26', old ? Xh : -Xh, zz, w, w * 0.75, 1, !old, (ph ? 1.12 : 1.1) - 0.15 * (1 - h), false); }; }
    const snap = this.did.carry !== undefined ? Math.exp(-(t - this.did.carry) * 6) * Math.cos((t - this.did.carry) * 30) * 0.005 : 0; F.seam = [0.5, 1, 0.022 * open]; F.slid = [-0.05 * open + snap, -0.03 * open, 0.05 * open - snap, 0.03 * open]; F.mist = 1 - S(54, 55.4, s); F.glass = mix(1, 0.3, S(54.2, 56, s)); F.crack = S(88.6, 90, s); F.burst = go ? 0.5 * S(0, 1.4, go) : 0; F.white = go && go < 0.12 ? 0.5 : s > 84.8 && s < 84.9 ? 0.12 : 0; F.any = false;
  }

  // ---- 6. THROUGH THE GLASS: the tram between them, and in its windows, as in the frames of a film, the other one
  private passing(F: Frame, s: number) {
    const ph = this.phone, t = this.t, A = s < 96.4, dir = A ? 1 : -1, went = (s - 92.4) * 5.2, tilt = 0.10 * (during(93, 93.9, s, 0.3) - during(94.5, 95.6, s, 0.3) + during(97, 98.2, s, 0.3) - during(98.7, 99.6, s, 0.3)), late = s > 94.2 ? 0.42 : 0, l = s - late, tilt2 = 0.10 * (during(93, 93.9, l, 0.3) - during(94.5, 95.6, l, 0.3) + during(97, 98.2, l, 0.3) - during(98.7, 99.6, l, 0.3)), last = dir * -1 * (99.9 - s) * 5.2;
    const face = this.near({ x: (A ? 1 : -1) * (ph ? 0.12 : 0.16), z: ph ? 2.3 : 1.72, tilt: A ? tilt2 : tilt, brows: 0.5 + 0.5 * during(A ? 92.6 : 96.6, A ? 94 : 98.6, s), mouth: A ? 0 : this.talk(97.4, 1.1), lids: 0 }); F.first = F.second = face; F.men = A || s < 100.0 ? (A ? [false, true] : [true, false]) : [false, false]; F.blink = A ? 1 : 0; F.only = A ? 'now' : 'old'; F.seam = undefined; F.any = false; F.glass = s < 92.8 ? 1 - S(92.4, 92.8, s) : 0; F.crack = 0; F.burst = s < 93 ? mix(0.5, 1, S(92.4, 93, s)) : 0;
    const z = ph ? 2.05 : 1.45, shake = 0.012 * Math.sin(t * 41), o = ((went % 2.2) + 2.2) % 2.2, mine = A ? 'sh58' : 'sh26', x = (A ? -1 : 1) * (ph ? 0.25 : 0.42), lean = (A ? tilt : tilt2) * 0.5;
    F.front = (to, old) => { if (old === A) return; for (let i = -2; i <= 2; i++) { const X = dir * (i * 2.2 + o); if (A || X < last + 6.4) this.stage.lay(to, 'open', X, z, 2.2, 2.75, 1, false, 0.28 + shake, false); } this.stage.lay(to, mine, x, ph ? 1.15 : 0.98, 1024 / 1180, 1536 / 1180, 1, false, 1.88 - 1536 / 1180, false, lean); };
  }
  /** 2026: a bell, and nobody. He grins */
  private grin(F: Frame, s: number) { const o = this.near({ x: this.phone ? 0 : -0.12, z: this.phone ? 1.95 : 1.5 }, 0.8), turn = during(100.6, 102.2, s, 0.35); o.turn = 0.7 * turn; o.gaze = turn > 0.3 ? [0.9, 0.05] : s < 102.7 ? [0.4, 0.05] : [0, 0.02]; o.brows = during(100.8, 103.4, s) * 0.9; o.mouth = this.talk(103.2, 1.4) * 0.7; o.tilt = 0.05 * S(102.6, 103, s); F.second = o; F.men = [false, true]; F.blink = 1; F.only = 'now'; F.glass = 0; F.fade = s < 100.5 ? 1 : 1; }

  // ---- 6, 1958: he runs, and this time he catches it   7. THREE WITNESSES
  private home(F: Frame, s: number) {
    const ph = this.phone, t = this.t, st = this.stage, TX = ph ? -3.05 : -2.6, still = s >= 109.9, beside = s >= 107.4 && !still, front = BACK(s), pole = front + LEN + 1.35, on = S(CATCH, CATCH + 0.4, s), run = clamp((s - 107.4) / (CATCH - 107.4));
    // alone in the street, the tram coming behind him; then beside it, going along with it, close to him; then our window
    const c: Cam = still ? { ...EYE, yaw: -Math.PI / 2 } : beside ? { ...EYE, x: TX + HALF + (ph ? 0.85 : 1.5), z: pole - (ph ? 3.6 : 3.1), yaw: ph ? -0.16 : -0.2, y: 1.45 + 0.02 * Math.sin(t * 17) * (1 - on) } : EYE;
    const hx = beside ? mix(TX + HALF + 0.62, TX + HALF - 0.12, on) : ph ? -0.1 : -0.15, hz = beside ? pole + mix(2.1 * (1 - run) ** 1.4 + 0.12, 0.02, on) : 6.4, hop = beside ? 0.32 * on + 0.2 * Math.sin(clamp((s - CATCH) / 0.4) * Math.PI) + (on ? 0 : 0.06 * Math.abs(Math.sin(s * 11))) : 0, look = beside ? 0 : during(106.6, 107.05, s, 0.18), wide = Math.max(0.1, Math.abs(1 - 2 * clamp(look)));
    this.girl(3, s > 109.7 ? s - 109.7 : 0); F.glass = 0;
    F.back = (to, old) => { if (old) this.set.draw(to, old, c, [...this.put(this.tram(0, 1, 1, 1, 1, !still), beside || still ? front : front + 3).map((q) => ({ ...q, p: q.p.map(([x, y, z]) => [x + TX, y, z]) as Quad['p'] })), ...(still ? [] : [this.walker(c, look > 0.5 ? 'b58' : 'w58', hx, hz, beside && !on ? s * 30 : 5, wide, hop), ...(beside && s > 108.3 ? [card(c, [hx - mix(0.40, 0.16, on), 1.22 + hop, hz - 0.03], mix(0.72, 0.42, on), 0.36, 'reach', undefined, { wet: false, a: S(108.3, 108.6, s) * (1 - S(109.1, 109.3, s)) })] : [])]), ...this.rain(c, 90)]); };
    if (!still) return; // from here on we look straight at its side: she waves; the platform slides in, and stops at our window with him on it
    const X = front + LEN + 1.2, Z = this.far, stop = s > 116.4 ? 0.012 * Math.exp(-(s - 116.4) * 4) * Math.sin((s - 116.4) * 20) : 0, hold = 0.02 * Math.sin(t * 0.9), a = this.near({ x: X - (ph ? 0.14 : 0.36), z: Z + 0.55, sway: hold * 0.3 }); a.brows = Math.max(during(116.6, 118, s), during(129.6, 131, s)) * 0.8; a.gaze = s < 116 ? [0.3, 0.1] : s > 118 && s < 121.4 ? (Math.sin(t * 1.6) > -0.2 ? [0.1, 0.75] : [0, 0.02]) : s > 124 && s < 125.4 ? [0.05, -0.7] : [0, 0.02]; a.mouth = Math.max(this.talk(129.8, 0.8), this.talk(130.9, 1.0)); a.tilt += 0.05 * during(129.6, 132, s, 0.4); if (s > 124 && s < 125.4) a.tilt = -0.05; F.first = a; F.men = [X < 2.4, false];
    const open = S(130.8, 132.4, s), W = 2.6, H = 2.9; if (X > 3.4) return; F.mid = (to, old) => { if (!old) return; const zb = Z + 1.3; st.lay(to, 'platB', X * 1, zb, W * 1.5, H * 1.0, 1, false, 0, false); st.lay(to, 'leaf', X + DOOR.x + open * DOOR.w * 0.98, zb - 0.02, DOOR.w, DOOR.top, 1, false, 0, false); }; const out = S(129.5, 130.2, s) * (1 - S(134.4, 135.2, s));
    F.front = (to, old) => { if (!old) return; st.lay(to, 'platF', X, Z, W, H, 1, false, stop, false); if (out > 0) st.lay(to, 'offer', (ph ? -0.03 : -0.10) - 0.4 * (1 - out), 1.05, ph ? 0.34 : 0.50, ph ? 0.243 : 0.357, 1, false, (ph ? 1.1 : 1.13) - 0.4 * (1 - out) + 0.006 * Math.sin(t * 1.6), false); };
  }
  /** nobody helped: he sits down by the rails with his lantern and waits */
  private sits(F: Frame, alone: number) {
    const ph = this.phone, t = this.t, st = this.stage; F.fade = S(5.4, 6.8, alone) * 0.9; F.first = this.near({ x: 0, z: 9 }); this.who('sit', 'm58', { lean: 8, head: 6 + 3 * Math.sin(t * 0.4), arm: [50, 60], far: [40, 70], leg: [122, 128], back: [104, 116], down: 0.70, face: 1 }); if (!this.C.lampS) { const c = (this.C.lampS = sheet(64, 96)), g = c.getContext('2d')!; g.fillStyle = '#A9853F'; g.fillRect(8, 20, 48, 70); g.fillStyle = '#F4DFA0'; g.fillRect(15, 32, 34, 46); g.strokeStyle = '#A9853F'; g.lineWidth = 6; g.beginPath(); g.arc(32, 20, 14, Math.PI, 0); g.stroke(); st.paint('lampS', c); }
    F.mid = (to, old) => { if (!old) return; st.lay(to, 'p-sit', ph ? -0.7 : -1.25, 7.5, CW / M, CH / M, 1, false, -(CH - FOOT) / M); st.lay(to, 'lampS', ph ? -0.1 : -0.5, 7.3, 0.24, 0.36); };
  }
}

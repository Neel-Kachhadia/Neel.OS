// The rough cut, shot by shot: where the camera is, who stands where, and what the glass is doing, at every moment of the story. Reads the script's two
// clocks; draws through the stage (the glass, the painted street, the two painted men) and the set (the street as a place).
import { Man, Other, type Hand, type Pose as Him } from '../acts';
import { Stage, type Frame, type Stroke, type Things } from '../stage';
import { Water } from '../water';
import { Director, LINES, WAITS, type Act } from './script';
import { Set3, block, card, type Cam, type Quad, type V3 } from './set';
import { LOOKS, STAND, WINDOW, flower, girl, hand as handArt, person, sheet, stride, tramFront, tramInside, tramSide, type Art, type Pose } from './sketch';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, u: number) => a + (b - a) * u, S = (a: number, b: number, t: number) => { const u = clamp((t - a) / (b - a)); return u * u * u * (u * (u * 6 - 15) + 10); };
const LEN = 9.5, HALF = 1.05, TALL = 2.75, G = (h: string): V3 => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16) / 255) as V3, INK: V3 = G('#13231C'), RED = G('#D9283C'), GREEN = G('#2FAE6B'), GOLD = G('#F4DFA0');
const M = 180, CW = 320, CH = 420, FOOT = 410; // the sketched people: pixels a metre, their canvas, where the ground is
/** the tram's run in the sixth scene: how far its front has come, q seconds after the glass has gone */
const RUN = (() => { const T = [0]; let z = 0, v = 0; for (let i = 1; i <= 2300; i++) { const q = i / 100, want = q < 3 ? 0 : q < 5.9 ? 10 : q < 8.3 ? 1.3 : 15, k = q < 3 ? 0 : q < 5.9 ? 5 : q < 8.3 ? 26 : 12; v += clamp(want - v, -k / 100, k / 100); z -= v / 100; T.push(z); } return (q: number) => T[Math.round(clamp(q, 0, 22.9) * 100)]; })();
const HANG = -18.5; // the front of the hanging tram; its back is at -9
const KNEEL: Pose = { lean: 60, head: -34, arm: [12, 4], far: [-50, 70], leg: [105, 112], back: [-18, 62], down: 0.55, face: 1 }, SIT: Pose = { lean: 8, head: 4, arm: [50, 60], far: [40, 70], leg: [122, 128], back: [104, 116], down: 0.70, face: 1 };
const between = (a: Pose, b: Pose, u: number): Pose => { const two = (p: [number, number], q: [number, number]): [number, number] => [mix(p[0], q[0], u), mix(p[1], q[1], u)]; return { lean: mix(a.lean, b.lean, u), head: mix(a.head, b.head, u), arm: two(a.arm, b.arm), far: two(a.far, b.far), leg: two(a.leg, b.leg), back: two(a.back, b.back), down: mix(a.down, b.down, u), face: u < 0.5 ? a.face : b.face, lamp: u < 0.5 ? a.lamp : b.lamp }; };

export class Film {
  dir = new Director(); t = 0; man = new Man(0); other = new Other(); water: Water; /** 1 while the two years are apart, 0 when they fit */ apart = 1; tapped: [number, number, number] = [99, 0, 0]; /** the visitor's first wipe, 0..1 in its own box, as it was drawn */ mark: [number, number][] = []; lines = LINES; phone = false; asp = 1.6; /** when each of the four was done, in world seconds */ did: Partial<Record<Act, number>> = {};
  private set: Set3; private C: Record<string, HTMLCanvasElement> = {}; private art: Art; private ink: HTMLCanvasElement; private inkWas = ''; private started = false; private wiped = 0; private queue: Stroke[] = []; private lag = 0; private lagV = 0; private dryAt = -1; private turn = 0; private turnV = 0;
  constructor(public stage: Stage, art: Omit<Art, 'cell58' | 'cell26'>) {
    this.art = { ...art, cell58: stage.kit.walk.cell, cell26: stage.kit.walk26.cell }; this.set = new Set3(stage); this.water = new Water(1.6, 900); this.ink = sheet(8, 8);
    stage.paint('tram', tramSide()); stage.paint('tramF', tramFront()); stage.paint('tramR', tramFront(true)); stage.paint('tramI', tramInside()); stage.paint('hand58', handArt('#2F626A')); stage.paint('hand26', handArt('#43566B')); this.resize();
  }
  resize() { this.asp = innerWidth / innerHeight; this.phone = this.asp < 0.8; if (Math.abs(this.water.aspect - this.asp) > 0.01) this.water = new Water(this.asp, Math.min(innerWidth, innerHeight) < 600 ? 480 : 950); this.ink = sheet(Math.round(512 * this.asp), 512); this.inkWas = ''; }
  private drawn: Record<string, number> = {};
  /** a sketched person, drawn again into their own small canvas; on twos, as drawings are, which is also what a slow phone can afford */
  private who(k: string, look: keyof typeof LOOKS, p: Pose) { const q = this.t - (this.drawn[k] ?? -9); if (q >= 0 && q < 0.08) return; this.drawn[k] = this.t; const c = (this.C[k] ??= sheet(CW, CH)), g = c.getContext('2d')!; g.clearRect(0, 0, CW, CH); person(g, CW / 2, FOOT, M, LOOKS[look], p, this.art); this.stage.paint('p-' + k, c); }
  private stand(c: Cam, k: string, x: number, z: number, y = 0): Quad { return card(c, [x, y - (CH - FOOT) / M, z], CW / M, CH / M, 'p-' + k); }
  /** one of the painted walk drawings, standing in the set */
  private walker(c: Cam, old: boolean, x: number, z: number, step: number): Quad { const w = old ? this.stage.kit.walk : this.stage.kit.walk26, [cw, ch] = w.cell, [W, H] = w.size, h = ch / w.scale, i = ((step % 16) + 16) % 16; return card(c, [x, -(1 - w.hold[1]) * h, z], (cw / ch) * h, h, old ? 'w58' : 'w26', [((i % 8) * cw) / W, (Math.floor(i / 8) * ch) / H, cw / W, ch / H]); }
  private thing(c: Cam, k: Things, tex: string, i: number, x: number, z: number, more: Partial<Quad> = {}): Quad { const q = k.cells[i]; return card(c, [x, 0, z], (q[2] / q[3]) * q[4], q[4], tex, [q[0] / k.size[0], q[1] / k.size[1], q[2] / k.size[0], q[3] / k.size[1]], more); }
  /** the tram: its front at z, its floor at y; only the part from a to b of its length (0 the front) */
  private tram(z: number, y: number, a = 0, b = 1, lit = 1, girlOn = true): Quad[] {
    const z0 = z + a * LEN, z1 = z + b * LEN, y0 = y + 0.28, y1 = y0 + TALL, q: Quad[] = [], side = (x: number): Quad => ({ p: x < 0 ? [[x, y0, z1], [x, y0, z0], [x, y1, z1], [x, y1, z0]] : [[x, y0, z0], [x, y0, z1], [x, y1, z0], [x, y1, z1]], tex: 'tram', uv: x < 0 ? [b, 0, a - b, 1] : [a, 0, b - a, 1], lit, wet: true });
    q.push(...block([-HALF - 0.05, y1, z0 - (a ? 0 : 0.1)], [HALF + 0.05, y1 + 0.16, z1 + (b < 1 ? 0 : 0.1)], INK), ...block([-0.8, y + 0.02, Math.max(z0, z + 1.6)], [0.8, y0, Math.min(z1, z + LEN - 1.6)], INK), side(-HALF), side(HALF));
    const end = (at: number, tex: string, dz: number, back: boolean): Quad => ({ p: back ? [[HALF, y0, at + dz], [-HALF, y0, at + dz], [HALF, y1, at + dz], [-HALF, y1, at + dz]] : [[-HALF, y0, at + dz], [HALF, y0, at + dz], [-HALF, y1, at + dz], [HALF, y1, at + dz]], tex, lit, wet: true }); q.push(end(z0, a ? 'tramI' : 'tramF', 0, false), end(z1, b < 1 ? 'tramI' : 'tramR', 0, true));
    if (girlOn && a < 0.1) { const g0 = z + WINDOW(1), g1 = g0 + 0.98; q.push({ p: [[-HALF - 0.03, y0 + 1.34, g1], [-HALF - 0.03, y0 + 1.34, g0], [-HALF - 0.03, y0 + 2.37, g1], [-HALF - 0.03, y0 + 2.37, g0]], tex: 'girl', lit }); }
    // where it is cut the edge isn't clean: light and rain run down it
    for (const e of [a ? z0 : null, b < 1 ? z1 : null]) if (e !== null) for (let i = 0; i < 12; i++) { const k = (i * 0.618) % 1, h = 0.14 + 0.3 * ((i * 0.37) % 1), yy = y0 + ((k * TALL + 40 - this.t * (0.5 + k)) % TALL), w = 0.05 + 0.10 * ((i * 0.77) % 1), s = a ? -1 : 1; q.push({ p: [[-HALF - 0.04, yy, e], [-HALF - 0.04, yy, e + s * w], [-HALF - 0.04, yy + h, e], [-HALF - 0.04, yy + h, e + s * w]], tex: 'flat', col: GOLD, lit: lit * (i % 3 ? 0.9 : 0.5) }); }
    return q;
  }
  private girlArt(draw: number, wave: number, us: number) { const c = (this.C.girl ??= sheet(256, 256)); girl(c.getContext('2d')!, draw, wave, us); this.stage.paint('girl', c); }
  /** rain that the camera goes through */
  private rain(c: Cam, n = 150): Quad[] { const q: Quad[] = []; for (let i = 0; i < n; i++) { const h = (k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }, sp = 7 + h(4) * 3, x = c.x + ((h(1) * 14 - c.x) % 14 + 14) % 14 - 7, z = c.z + ((h(2) * 16 - c.z) % 16 + 16) % 16 - 8, y = 5 - ((h(3) * 5 + this.t * sp) % 5.2), Z = Set3.see(c, [x, y, z])[2]; if (Z < 0.9) continue; const w = 0.006 + h(5) * 0.006, k = Math.cos(c.yaw) * w, s = -Math.sin(c.yaw) * w; q.push({ p: [[x, y, z], [x + k, y, z + s], [x + 0.03, y + 0.42, z], [x + 0.03 + k, y + 0.42, z + s]], tex: 'flat', col: [0.72, 0.78, 0.70], a: 0.34 }); } return q; }
  private lampPost(z: number, x: number, on: V3, y = 2.25): Quad[] { return [...block([x - 0.04, 0, z - 0.04], [x + 0.04, y + 0.1, z + 0.04], INK), ...block([x - 0.10, y, z - 0.17], [x + 0.06, y + 0.42, z + 0.17], INK), ...block([x - 0.13, y + 0.08, z - 0.11], [x - 0.10, y + 0.34, z + 0.11], on, 1.2)]; }

  // ---- the four things only the visitor can do
  act(a: Act): boolean { const ok = this.dir.act(a); if (ok) { this.did[a] = this.t; if (a === 'pull') this.apart = 0; if (a === 'wipe') { const b = this.box(), cx = b.x + b.w / 2, cy = b.y + b.h * 0.62; for (let i = 0; i < 26; i++) { const r = b.w * (0.2 + i * 0.045), q = i * 1.9; this.queue.push({ ax: cx + Math.cos(q) * r, ay: cy + Math.sin(q) * r * 0.9, bx: cx + Math.cos(q + 1.9) * r, by: cy + Math.sin(q + 1.9) * r * 0.9, w: 0.085, firm: 1, seed: i }); } } } return ok; }
  tap(x: number, y: number) { this.tapped = [0, x * this.asp, y]; this.water.knock(x * this.asp, y); this.dir.trying(); return this.act('tap'); }
  /** where her flower is on our glass, in glass heights */
  box() { const w = this.phone ? 0.17 : 0.25; return { x: this.phone ? 0.045 : 0.27 * this.asp - w / 2, y: this.phone ? 0.56 : 0.45, w, h: w * 1.5 }; }
  /** a wipe from a to b (glass heights). Before her flower is there to be wiped the hand only moves the drops */
  wipe(s: Stroke): Stroke | null { this.water.push(s.ax, s.ay, s.bx, s.by, s.w, s.firm); const at = WAITS[1].at - WAITS[1].early, d = this.dir; if (d.s < at || d.s > 79 || d.alone >= 0) return null; const b = this.box(); if (!d.done.has('wipe')) { d.trying(); const px = clamp(s.bx, b.x, b.x + b.w), py = clamp(s.by, b.y, b.y + b.h); if (Math.hypot(px - s.bx, py - s.by) < s.w) this.wiped += Math.min(b.w * 0.5, Math.hypot(s.bx - s.ax, s.by - s.ay)); if (this.wiped > b.w * 1.8) this.act('wipe'); } const cx = b.x + b.w / 2, cy = b.y + b.h * 0.55, far = Math.hypot((s.bx - cx) / 1.0, (s.by - cy) / 1.35), w = s.w * clamp((b.w * 1.05 - far) / (b.w * 0.3)); if (w < 0.012) return null; const R = b.w * 1.05, o = Math.hypot(s.ax - cx, (s.ay - cy) / 1.35), k = o > R ? clamp((R - far) / (o - far + 1e-4)) : 1; return { ...s, w, ax: mix(s.bx, s.ax, k), ay: mix(s.by, s.ay, k) }; }
  /** drags the years: how much, in shares of the window's width */
  pull(k: number) { if (this.dir.wait !== 'pull') return; this.dir.trying(); this.apart = clamp(this.apart - k); if (this.apart <= 0.04) this.act('pull'); }

  private inkDraw() {
    const s = this.dir.s, w = this.dir.alone >= 5.2 ? 0 : this.did.wipe === undefined ? 1 : 1 - S(0, 0.9, this.t - this.did.wipe), fl = s > 20.6 && s < 60 ? w : 0, crack = S(123.6, 125.4, s) * (s < 134 ? 1 : 0), key = `${fl.toFixed(2)} ${crack.toFixed(2)} ${this.ink.width}`; if (key === this.inkWas) return; this.inkWas = key;
    const c = this.ink, g = c.getContext('2d')!, H = c.height; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, H); g.globalCompositeOperation = 'lighter';
    if (fl > 0) { const b = this.box(), cx = (b.x + b.w / 2) * H, cy = (b.y + b.h * 0.42) * H, q = g.createRadialGradient(cx, cy, 0, cx, cy, b.h * 0.66 * H); q.addColorStop(0, `rgba(0,255,0,${fl})`); q.addColorStop(0.6, `rgba(0,255,0,${0.9 * fl})`); q.addColorStop(1, 'rgba(0,255,0,0)'); g.fillStyle = q; g.fillRect(0, 0, c.width, H); g.strokeStyle = `rgba(255,0,0,${fl})`; flower(g, 1, (x, y) => [(b.x + x * b.w) * H, (b.y + y * b.h * 0.72) * H], b.w * 0.075 * H); }
    if (crack > 0) { g.strokeStyle = '#00f'; g.lineJoin = 'miter'; const cx = c.width / 2, cy = H * 0.56; for (let i = 0; i < 15; i++) { let a = i * 0.4189 + Math.sin(i * 7.7) * 0.16, x = cx, y = cy; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); const n = Math.floor(crack * 9); for (let j = 0; j < n; j++) { a += Math.sin(i * 3.1 + j * 5.3) * 0.32; const l = H * (0.05 + 0.03 * ((i * j) % 3)); x += Math.cos(a) * l; y += Math.sin(a) * l; g.lineTo(x, y); } g.stroke(); if (i % 2 === 0 && n > 1) { g.lineWidth = 1.6; const r = H * 0.07 * (1 + (i % 6)) * crack; g.beginPath(); g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(cx + Math.cos(a + 0.42) * r * 0.94, cy + Math.sin(a + 0.42) * r * 0.94); g.stroke(); } } }
    this.stage.paint('ink', c);
  }
  /** the close painting of one of the two, held as the scene needs him */
  private near(base: Him, more: Partial<Him>): Him { const t = this.t, b = t % 4.3, shut = b > 0.24 ? 0 : b < 0.07 ? b / 0.07 : b < 0.11 ? 1 : 1 - (b - 0.11) / 0.13; return { ...base, mood: 'watch', close: 1, step: -1, bob: 0.004 * Math.sin(t * 1.7), sway: 0, turn: 0, tilt: 0.012 * Math.sin(t * 0.5), gaze: [0, 0.02], lids: shut, think: 0, brows: 0, mouth: 0, lean: 0, lamp: 0, fist: 0, hit: 0, breath: 0, ...more }; }
  private talk(at: number, n: number) { const q = this.dir.s - at; return q < 0 || q > n ? 0 : [0.1, 0.6, 0.3, 0.8, 0.45, 0.15, 0.7, 0.3, 0.55, 0.05][Math.floor(q / 0.115) % 10]; }

  step(dt: number, hand: Hand, strokes: Stroke[], draw: boolean) {
    dt = Math.min(dt, 0.1); this.t += dt; const d = this.dir, was = d.s; d.step(dt); const s = d.s, t = this.t, ph = this.phone; this.tapped[0] += dt; const alone = d.alone;
    // ---- the man of 1958, close: scenes 2 and 3 are the test's own man
    if (!this.started && s >= 24.2) { this.started = true; this.man = new Man(ph ? 0.28 : 0); this.man.far(ph ? 3.2 : 3.6); }
    let him = this.man.pose, it = this.other.step(dt, him, 0); const b = this.box();
    if (this.started && (s < 80 || alone >= 0)) {
      // he looks where the visitor is; left alone he looks at her flower
      const idle = t - hand.moved > 1.6, v = this.stage.view, fx = v[0] + ((b.x + b.w / 2) / this.asp) * v[2], fy = v[1] + (b.y + b.h * 0.4) * v[3], h: Hand = s > 46.5 && idle ? { x: fx, y: fy, there: true, moved: t - (Math.sin(t * 0.7) > 0.2 ? 0 : 1) } : { ...hand, there: true, moved: s < 34 ? -9 : hand.moved }; him = { ...this.man.step(dt, h) };
      if (s > 38) { if (s < 41.2 && s > 40.6) him.mouth = 0; him.mouth = Math.max(him.mouth, this.talk(42.6, 1.5), this.talk(67.6, 1.2)); him.brows = Math.max(him.brows, S(42.4, 42.8, s) * (1 - S(44, 45.5, s)) * 0.6, S(67.4, 67.9, s) * (1 - S(70, 71, s))); if (s > 42.6 && s < 46.4 && alone < 0) him.gaze = [0.02 * Math.sin(t), 0.02]; him.tilt += 0.05 * (S(42.5, 43, s) - S(43.4, 44.2, s)); if (s > 66) { him.gaze = s < 70.4 ? [0, 0.02] : him.gaze; } }
      // "Who are you looking at?": he turns round, one way and then the other. Nothing
      const want = s > 70.8 && s < 73.4 ? -1 : s > 73.4 && s < 75.6 ? 1 : NaN; if (!Number.isNaN(want)) { this.turnV += (90 * (want - this.turn) - 16 * this.turnV) * dt; this.turn += this.turnV * dt; him.turn = this.turn; him.gaze = [want * 0.8, 0.05]; him.think = 0; } else { this.turn = him.turn; this.turnV = 0; }
      if (alone >= 0) { him.gaze = [0, 0.03]; him.turn = 0; him.mouth = alone > 1.6 && alone < 2.8 ? [0.2, 0.6, 0.3, 0.1][Math.floor(alone * 8) % 4] : 0; him.tilt += 0.10 * Math.sin(clamp((alone - 0.6) / 0.9) * Math.PI); him.lids = Math.max(him.lids, Math.sin(clamp((alone - 0.7) / 0.6) * Math.PI) * 0.8); }
    }
    { const a = -him.sway * 900 - this.lag; this.lagV += (a * 60 - this.lagV * 7) * dt; this.lag += this.lagV * dt; }
    const go = this.queue.splice(0, 2); for (const q of go) strokes.push(q); this.water.step(dt, s < 21 ? 0.1 : 0.7); if (!draw) return; this.inkDraw();
    const st = this.stage, tr = st.kit.traffic, pe = st.kit.people;
    const F: Frame = { t, first: him, second: it, water: this.water, strokes, any: s > 47 && s < 80, sinceKnock: this.started ? this.man.sinceKnock : 99, knocked: this.started ? this.man.sinceKnock : 99, hint: 0, swap: 0, fade: 1, heal: s > 78.4, healFor: 0.16, lag: this.lag, belt: this.lag * 1.2, tapped: this.tapped };
    const f0 = ph ? 0.82 : 1.25, world = (c: Cam, items: (old: boolean) => Quad[], gap?: [number, number]) => { F.back = (to, old) => this.set.draw(to, old, c, items(old), gap); F.men = [false, false]; };
    const traffic = (c: Cam, list: [number, number, number, number][]) => list.map(([i, x, z0, v]) => { const z = z0 + v * t, w = c.z - 8 + ((((z - c.z + 8) % 70) + 70) % 70); return this.thing(c, tr, 'traffic', i, x, w); });
    const crowd = (c: Cam, z: number) => [this.thing(c, pe, 'people', 7, 4.3, z + 1), this.thing(c, pe, 'people', 2, -4.6 + ((t * 0.5) % 3), z + 5), this.thing(c, pe, 'people', 0, 4.8, z + 9 - ((t * 1.1) % 9)), this.thing(c, pe, 'people', 3, -4.4, z + 11)];

    if (alone >= 5.2) { // nobody helped: he sits down by the rails with his lantern
      F.men = [false, false]; F.fade = S(5.4, 6.8, alone) * 0.9; F.any = false; this.who('sit', 'm58', { ...SIT, head: 4 + 3 * Math.sin(t * 0.4) }); this.who('lamp', 'signal', STAND); const L = (this.C.lamp2 ??= (() => { const c = sheet(64, 96), g = c.getContext('2d')!; g.fillStyle = '#A9853F'; g.fillRect(8, 20, 48, 70); g.fillStyle = '#F4DFA0'; g.fillRect(15, 32, 34, 46); g.strokeStyle = '#A9853F'; g.lineWidth = 6; g.beginPath(); g.arc(32, 20, 14, Math.PI, 0); g.stroke(); this.stage.paint('lampS', c); return c; })()); void L;
      F.mid = (to, old) => { if (!old) return; st.lay(to, 'p-sit', ph ? -0.7 : -1.25, 7.5, CW / M, CH / M, 1, false, -(CH - FOOT) / M); st.lay(to, 'lampS', ph ? -0.1 : -0.5, 7.3, 0.24, 0.36); };
    } else if (s < 25) { // ---- 1. THE LAST TRAM
      const zf = 62 - 7.2 * s, ofs = ph ? WINDOW(1) + 0.49 - 1.1 : 1.25, track = zf + ofs, z142 = 62 - 7.2 * 14.2 + ofs, k = clamp((s - 14.2) / 2.4), cz = s < 14.2 ? mix(0, track, S(5.8, 9.2, s)) : z142 - 8.6 * (1 - (1 - k) * (1 - k)), stop = z142 - 8.6, shake = S(4, 9, s) * (1 - S(15.8, 17.5, s));
      const c: Cam = { x: mix(-1.7, -2.85, S(3, 8.5, s)), y: 1.42 + 0.012 * shake * Math.sin(t * 23), z: cz, yaw: mix(0.09, 1.02, S(6.4, 9.2, s)) - 0.80 * S(13.7, 15.6, s), pitch: mix(0.0, 0.26, S(7, 9.2, s)) - 0.26 * S(13.7, 15.6, s), f: f0 };
      if (s < 20.6) {
        this.girlArt(s < 9.1 ? -1 : clamp((s - 9.3) / 4), 0, 0); const rear = (q: number) => 62 - 7.2 * q + LEN, gap = mix(7, 0.62, S(10.5, 15.5, s)), rz = s < 15.5 ? rear(s) + gap : Math.max(stop + 3.0, rear(15.5) + 0.62 - 7.4 * Math.min(1.66, s - 15.5) * (1 - 0.3 * Math.min(1.66, s - 15.5))), slow = S(15.7, 17.2, s), run = stride(s * 11.5, 1.55, 1), reach: Pose = { ...run, arm: [mix(20, 96, S(14, 15.2, s)), 4] };
        this.who('run', 'm58', slow < 0.98 ? between(reach, { ...STAND, face: 1, lean: 24, head: -20, arm: [30, 10] }, slow) : { ...STAND, lean: mix(24, 2, S(17.4, 18.6, s)), head: mix(-20, 0, S(17.4, 18.6, s)), arm: [mix(30, 4, S(17.4, 18.6, s)), 10] });
        const flash = s >= 19.5 && s < 19.95; world(c, (old) => old && !flash ? [...this.tram(zf, 0), ...(s > 9.5 ? [this.stand(c, 'run', -1.72, rz)] : []), ...this.rain(c)] : [this.walker(c, false, -1.72, stop + 3.0, 5), ...traffic(c, [[0, 2.0, 3, 0], [1, 2.9, 7, 0], [4, -3.0, 13, 0], [2, 1.7, 15, 0], [1, 2.4, 23, 0]]), ...crowd(c, stop + 3), ...this.rain(c)]);
        F.glass = 0; F.blink = flash ? 1 : 0; F.white = s >= 19.44 && s < 19.5 ? 0.85 : 0; F.fade = s < 1.2 ? S(0, 1.2, s) : s >= 19.95 ? 1 - S(19.95, 20.3, s) : 1;
      } else { F.men = [s > 24.2, false]; F.fade = S(21, 22.6, s); F.glass = 1; }
    } else if (s < 81) { // ---- 2. HE SEES YOU   3. THE OTHER ONE
      const up = S(75.5, 78, s), kn = between({ ...KNEEL, head: KNEEL.head + (s > 60 ? 10 : 0) * Math.sin(t * 0.8), arm: [12 + 2 * Math.sin(t * 1.4), 4] }, { ...STAND, head: -6 }, up); this.who('kneel', 'm26', kn); F.men = [true, false]; F.quiet = true;
      const X = ((b.x + b.w / 2) / this.asp) * st.view[2] + st.view[0]; F.mid = (to, old) => { if (!old) st.lay(to, 'p-kneel', ((X - 0.5) * 1.5 * 7.8) / 1.25 - 0.25, 7.8, CW / M, CH / M, 1, false, -(CH - FOOT) / M); }; F.mist = S(79, 80.8, s); if (alone >= 0) F.fade = 1 - S(4.4, 5.2, alone);
    } else if (s < 130) { // ---- 4. HALF A TRAM   5. BRING US TOGETHER
      if (this.dryAt < 0) { this.dryAt = t; st.dry(); }
      const q = s - 81, mz = Math.max(-13.45, 7 - 1.06 * q), far = ph ? 3.9 : 3.1, side = S(8.6, 16.6, s - 81), end: V3 = ph ? [-13.8, 2.0, -13.75] : [-10.3, 1.9, -13.75], push = S(108.6, 111, s) * (1 - S(111.5, 113, s)), th = (Math.PI / 2) * side, R = mix(far, -end[0], side), pz = mix(mz, end[2], side);
      const c: Cam = { x: -Math.sin(th) * R + push * 4, y: mix(1.4, end[1], side), z: pz - Math.cos(th) * R, yaw: th, pitch: (ph ? 0.05 : -0.045) * side + 0.05 * push, f: f0 };
      const green = this.did.press !== undefined, dim = green ? mix(0.55, 1.1, S(0, 0.5, t - this.did.press!)) : mix(1, 0.55, S(98, 112, s)) * (0.96 + 0.06 * Math.sin(t * 7) * Math.sin(t * 3.1)), lamp = green ? GREEN : RED, hangs = 0.72 + 0.05 * Math.sin(t * 0.8), wait = 113;
      // from the side they are sketches in profile, walking down the street to it; close to us, the painted walk
      const sep = 3.85 * S(10.6, 18.4, q), z58 = mz + sep, z26 = mz - sep, w58 = mz > -13.4, w26 = w58, x58 = ph ? -0.42 : -0.78, by = S(9.6, 13, q), loose = this.did.pull === undefined ? 1 : this.apart;
      this.who('a58', 'm58', w58 ? { ...stride(-z58 * 4.6, 0.85), lamp: 'lantern' } : { ...STAND, head: -16, lamp: 'lantern', arm: [30 + 8 * Math.sin(t), 20] }); this.who('a26', 'm26', w26 ? { ...stride(-z26 * 4.6, 0.85), lamp: 'phone' } : { ...STAND, head: -16, arm: [18, 70], lamp: 'phone' });
      const say58 = s > 99.4 && s < 103.4, say26 = s > 104.4 && s < 108.4; this.who('sig', 'signal', { ...STAND, face: -1, head: say58 ? 5 * Math.sin(t * 9) : -4, arm: [say58 ? 60 + 14 * Math.sin(t * 5) : 14, 24], lamp: green ? 'green' : 'red' }); this.who('pol', 'police', { ...STAND, face: 1, head: say26 ? 5 * Math.sin(t * 9) : 2, arm: [say26 ? 84 + 10 * Math.sin(t * 5) : 20, say26 ? 60 : 30], far: [-10, 20] }); this.girlArt(1, 0, 0);
      const flat = c.yaw < 0.5, step = Math.floor((q * 1.06) / 0.68 * 8);
      world(c, (old) => [...(old ? this.tram(HANG + 0.14 * loose, hangs - 0.10 * loose, 0.5, 1, dim) : this.tram(HANG - 0.14 * loose, hangs + 0.16 * loose, 0, 0.5, dim)), ...this.rain(c, 110),
        ...(old ? [flat ? this.walker(c, true, x58, z58, step) : this.stand(c, 'a58', mix(x58, -1.9, by), z58), { ...this.stand(c, 'sig', -2.6, -12.2), a: S(2.2, 4.2, Set3.see(c, [-2.6, 1, -12.2])[2]) }, ...this.lampPost(-13.35, -2.5, lamp)]
          : [flat ? this.walker(c, false, -x58, z26, step) : this.stand(c, 'a26', mix(-x58, -1.9, by), z26), { ...this.stand(c, 'pol', -2.6, -15.4), a: S(2.2, 4.2, Set3.see(c, [-2.6, 1, -15.4])[2]) }, ...this.lampPost(-14.15, -2.5, lamp), this.thing(c, tr, 'traffic', 1, 3.6, -20.5), this.thing(c, tr, 'traffic', 0, 2.6, -17.6), this.thing(c, pe, 'people', 7, 4.8, -15.4), this.thing(c, pe, 'people', 2, 5.2, -18.2)])], [-24, -6]);
      F.seam = [0.5, 1, 0]; F.mist = 1 - S(81.2, 82.6, s); F.glass = mix(1, 0.3, S(82, 84, s));
      if (s > wait - 0.8) { // the two of him step up to the glass, one in each year
        const u = S(wait - 0.8, wait + 1.2, s), x = ph ? 0.165 : 0.40, z = ph ? 1.95 : 1.42, a = this.near(him, { x: mix(-1.5, -x, u), z: mix(2.6, z, u) }), o = this.near(it, { x: mix(1.5, x, u), z: mix(2.6, z, u) }), m = Math.max(this.talk(114.2, 1.5), this.talk(118.2, 1.4), this.talk(126.2, 0.35)); a.mouth = m; o.mouth = 0;
        const ask = s > 117.6, seek: [number, number] = [0.5 + 0.3 * Math.sin(t * 0.9), 0.05]; a.gaze = ask ? [0, 0.02] : seek; o.gaze = ask ? [0.02, 0.02] : [-0.6 + 0.2 * Math.sin(t * 0.8), 0.05]; a.brows = ask ? 0.7 : 0.3; if (this.did.pull !== undefined && s < 126) { a.gaze = [0.7, 0.35]; o.gaze = [-0.7, 0.35]; } if (alone >= 0) { a.tilt += 0.10 * Math.sin(clamp((alone - 0.6) / 0.9) * Math.PI); a.gaze = [0, 0.02]; o.gaze = [0, 0.2]; F.fade = 1 - S(4.4, 5.2, alone); }
        F.first = a; F.second = o; F.men = [u > 0.02, u > 0.02];
        if (this.did.pull !== undefined) { const h = S(0.1, 1.3, t - this.did.pull), back = S(128.6, 129.4, s), w = ph ? 0.36 : 0.62, zz = 1.25, X = -w / 2 - (1 - h + back) * 0.7; F.front = (to, old) => { if (h > 0) st.lay(to, old ? 'hand58' : 'hand26', old ? X : -X, zz, w, w * 0.75, 1, !old, 1.18 - 0.15 * (1 - h), false); }; }
      }
      const slip = (this.did.pull !== undefined ? this.apart : S(119.4, 121.3, s) * this.apart), snap = this.did.pull !== undefined ? Math.exp(-(t - this.did.pull) * 9) * Math.cos((t - this.did.pull) * 40) * 0.006 : 0; F.slid = [-0.085 * slip + snap, -0.05 * slip, 0.085 * slip - snap, 0.05 * slip]; F.seam[2] = 0.055 * slip; F.crack = S(123.6, 125, s); if (s > 128.8) F.burst = S(128.8, 130.6, s) * 0.5; if (this.did.press !== undefined && s < 128) F.white = 0.12 * (1 - S(0, 0.35, t - this.did.press));
    } else { // ---- 6. THROUGH THE GLASS   7. THREE WITNESSES
      const q = s - 130, zf = HANG + RUN(q), camZ = HANG + RUN(6.35) + WINDOW(1) + 0.49 - (ph ? 0.6 : 0.95), mz = camZ + (ph ? 6.4 : 5), out = S(3.9, 5.3, q) * (1 - S(9.4, 11.4, q)), her = S(5.5, 6.5, q) * (1 - S(8.3, 9.5, q)), gz = zf + WINDOW(1) + 0.49, x = -2.55 * out, aim = Math.atan2(-HALF - x, Math.max(0.35, gz - camZ)), drop = q < 0.35 ? 0.72 : q < 0.75 ? 0.72 * (1 - Math.pow((q - 0.35) / 0.4, 2)) : 0.05 * Math.abs(Math.sin((q - 0.75) * 9)) * Math.exp(-(q - 0.75) * 4), rumble = S(3.2, 5, q) * (1 - S(8.8, 10, q));
      const c: Cam = { x, y: 1.45 + 0.016 * rumble * Math.sin(t * 27) * (1 - her * 0.8), z: camZ, yaw: her * clamp(aim, 0, 1.12), pitch: her * 0.26, f: f0 }; this.girlArt(1, q > 5.9 ? q - 5.9 : 0, q > 5.2 ? 1 : 0);
      const X = ph ? 1.3 : 1.55, met = S(1.0, 1.7, q), after = q > 9.4, turn = q > 12.4, home = S(13.6, 16.2, q), hz = mz - 2.4 * S(15, 19.5, q), said = q > 1.8 && q < 3.2, pose = (f: 1 | -1): Pose => ({ ...STAND, face: f, lean: after ? 4 * (1 - S(11, 12.4, q)) : 3 * met, head: -4 + (said ? 4 * Math.sin(t * 9) : 0), arm: [after ? 6 : 26 * met, 14] });
      this.who('f58', 'm58', pose(1)); this.who('f26', 'm26', pose(-1)); const v = this.set.spot(c, [0, 1.5, mz]), idle = 7;
      world(c, (old) => [...(q < 11 ? this.tram(zf, drop) : []), ...this.rain(c, 130), ...(old ? [turn ? this.walker(c, true, mix(-X, 0, S(14.6, 19, q)), hz, q > 15 ? Math.floor((q - 15) * 9.5) : idle) : this.stand(c, 'f58', -X, mz)] : [turn ? this.walker(c, false, X, mz, idle) : this.stand(c, 'f26', X, mz), ...traffic(c, [[1, 2.9, 7, -5], [0, 2.5, 19, -4.6], [2, 2.7, 33, -5.2], [1, 3.0, 50, -5]]).filter((k) => k.p[0][2] > mz + (q > 3 ? 9 : 5)), ...crowd(c, mz + 3)])]);
      F.seam = [mix(clamp(v[2] > 0.4 ? v[0] : -0.2, -0.2, 1.2), 1.3, home), 1, 0]; F.glass = 0; F.burst = q < 1.4 ? 0.5 + S(0, 1.4, q) * 0.5 : 0; F.crack = q < 1.2 ? 1 : 0; if (F.burst) F.glass = 1 - S(0.2, 1.2, q); F.fade = 1 - 0.62 * S(22, 23.4, q);
    }
    if (was < 47 && s >= 47) st.dry(); st.draw(F, dt);
  }
}

// The picture: takes the score's numbers, the two clips from the book's file and the visitor's press, and puts every card in its place.
// It decides nothing about the story.
import { AnimationClip, AnimationMixer, BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, CatmullRomCurve3, PerspectiveCamera, PlaneGeometry, TorusGeometry, TubeGeometry, Quaternion, Scene, Shape, ShapeGeometry, Vector3, WebGLRenderer, LinearFilter, type AnimationAction, type Bone, type Object3D, type Texture } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { box, city, prop, type Card } from './cards';
import { INK, LIGHT, dim, ink } from './ink';
import type { Score } from './score';
import { COVER } from './timing';

export type Quality = 'high' | 'low';
const BASE = '/lab/book/', X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), clamp = (x: number, a = 0, b = 1) => Math.min(Math.max(x, a), b), mix = (a: number, b: number, t: number) => a + (b - a) * t, smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
/** Where things stand, for the wide picture and for the phone's upright one. pole x and the desk are the story's right, the knot its left. */
const WIDE = { fov: 44, cam: [[0.1, 1.22, 7.6], [0.1, 1.2, 6.7]], aim: [[-0.1, 1.95, -2], [0, 1.85, -2]], follow: 0.3, back: [0.05, 0.98, 7.35], backAim: [0, 1.25, -2], knot: -1.62, start: -6.4, pole: 1.55, up: 2.95, lo: 1.78, tw: 1.5, desk: [2.72, 0.5], dw: 1.5, slot: [-2.75, 1.1], eye: [0.4, 3.8, 14], iris: 3.25, token: 0.62, ruler: 3.2 };
const TALL: typeof WIDE = { fov: 60, cam: [[0, 1.42, 5.3], [0, 1.4, 4.5]], aim: [[0, 1.95, -2], [0, 1.85, -2]], follow: 0.1, back: [0, 1.02, 5], backAim: [0, 1.15, -2], knot: -0.5, start: -3.1, pole: 0.98, up: 2.95, lo: 1.86, tw: 1.06, desk: [0.62, 0.35], dw: 0.98, slot: [-0.68, 0.9], eye: [0.2, 4.0, 9.8], iris: 2.3, token: 0.46, ruler: 1.9 };
type Set = typeof WIDE;

const curve = (p: number[][]) => { const s = new Shape(); s.moveTo(p[0][0], p[0][1]); s.lineTo(p[1][0], p[1][1]); for (let i = 2; i < p.length - 1; i++) { const a = p[i - 1], b = p[i], my = (a[1] + b[1]) / 2; s.bezierCurveTo(a[0], my, b[0], my, b[0], b[1]); } const l = p[p.length - 1]; s.lineTo(l[0], l[1]); s.closePath(); return s; };

/** A wire: a flat strip through points, always facing us. */
class Wire extends Mesh<BufferGeometry, MeshBasicMaterial> {
  private n: number; private w: number;
  constructor(n: number, w: number, c: number) { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(n * 4), 2)); const ix: number[] = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix); super(g, ink(c, { takes: 0.7 })); this.n = n; this.w = w; this.frustumCulled = false; }
  set(at: (t: number, o: Vector3) => void) { const p = this.geometry.attributes.position as BufferAttribute, a = new Vector3(), b = new Vector3(); for (let i = 0; i < this.n; i++) { const t = i / (this.n - 1); at(t, a); at(Math.min(t + 0.01, 1), b); if (t >= 0.99) { at(t - 0.01, b); b.subVectors(a, b).add(a); } const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * this.w, ny = (dx / l) * this.w; p.setXYZ(i * 2, a.x + nx, a.y + ny, a.z); p.setXYZ(i * 2 + 1, a.x - nx, a.y - ny, a.z); } p.needsUpdate = true; }
}

export class Stage {
  readonly camera = new PerspectiveCamera(40, 1, 0.08, 70); private r: WebGLRenderer; private outside = new Scene(); private inside = new Scene(); private mixer!: AnimationMixer; private clips: Record<string, AnimationAction> = {}; private bones: Record<string, Bone> = {}; private rest: Record<string, Quaternion> = {};
  private set_: Set = WIDE; private tall = false; private world = new Group(); private made: Object3D[] = []; private cards: Card[] = []; private sky!: MeshBasicMaterial; /** the book's own leaves, seen from outside */ private leaf!: MeshBasicMaterial; private tex!: Record<'eye' | 'props' | 'cloth', Texture>; private o!: ReturnType<Stage['build']>; private w = 1; private h = 1; private q = new Quaternion();
  /** the shut book's height on screen, in CSS pixels, as the page's own CSS lays it out */ book = 600; readonly ready: Promise<void>;
  /** the front board's corners on screen, for the lettering that lies on it */ corners: [number, number][] = [];
  constructor(canvas: HTMLCanvasElement, public quality: Quality, file = 'book.glb') {
    this.r = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false }); this.r.setClearColor(INK.deep); this.ready = this.load(file);
  }
  private async load(file: string) {
    const ktx = new KTX2Loader().setTranscoderPath(BASE + 'basis/').setWorkerLimit(2).detectSupport(this.r), gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), size = this.quality === 'low' ? '-s' : '';
    const [g, eye, props, cloth] = await Promise.all([gl.loadAsync(BASE + file), ktx.loadAsync(`${BASE}eye${size}.ktx2`), ktx.loadAsync(`${BASE}props${size}.ktx2`), ktx.loadAsync(`${BASE}cloth${size}.ktx2`)]); ktx.dispose();
    for (const t of [eye, props, cloth]) { if (!t.mipmaps || t.mipmaps.length < 2) t.minFilter = LinearFilter; t.anisotropy = 4; } this.tex = { eye, props, cloth };
    this.sky = ink(INK.paper, { ruled: 26, fixed: true });
    const tabs = [INK.brass, INK.sky, 0x175c39, INK.lit, INK.teal, INK.red], mats: Record<string, MeshBasicMaterial> = { cloth: ink(0xffffff, { map: cloth, fixed: true }), back: ink(INK.ox, { fixed: true }), paper: (this.leaf = ink(INK.cel, { fixed: true })), sheet: this.sky }; tabs.forEach((c, i) => { mats['tab' + i] = ink(c, { fixed: true }); });
    const rig = g.scene; let sheet: Mesh | null = null;
    rig.traverse((o) => { if ((o as Bone).isBone) { this.bones[o.name] = o as Bone; /* the loader drops the dot: cover0..4, sheet0..7 */ } const m = o as Mesh; if (!m.isMesh) return; m.frustumCulled = false; m.material = mats[/^(front|spine)$/.test(o.name) ? 'cloth' : o.name] ?? mats.paper; if (o.name === 'sheet') sheet = m; });
    for (const n in this.bones) this.rest[n] = this.bones[n].quaternion.clone();
    // one file, two places: the board and its book outside; the page (the paper sky) inside. The page's mesh follows its bones wherever it hangs
    const under = new Mesh(new PlaneGeometry(2.25, 2.78), ink(INK.ink, { fixed: true })); under.position.set(0.12, -0.12, -0.42); this.outside.add(rig, under); const s = sheet as unknown as Mesh; s.removeFromParent(); this.inside.add(s, this.world);
    this.mixer = new AnimationMixer(rig); for (const c of g.animations as AnimationClip[]) { /* each clip moves its own bones only, or the mixer would average the two */ c.tracks = c.tracks.filter((k) => /^cover/.test(k.name) === (c.name === 'Jolt')); const a = (this.clips[c.name] = this.mixer.clipAction(c)); a.play(); a.paused = true; }
    this.o = this.build(); this.resize(this.w, this.h, this.book);
    // both places are drawn once now, so that no shader or picture is made in a moving frame
    this.r.compile(this.outside, this.camera); this.r.compile(this.inside, this.camera); for (const t of [eye, props, cloth]) this.r.initTexture(t);
  }
  /** Everything inside the book that isn't the page. Built again when the picture turns from wide to upright. */
  private build() {
    const s = this.set_, w = this.world, p = this.tex.props, add = <T extends Object3D>(o: T, to: Object3D = w): T => { to.add(o); if (to === w) this.made.push(o); return o; };
    const plane = (pw: number, ph: number, m: MeshBasicMaterial) => new Mesh(new PlaneGeometry(pw, ph), m);
    const floor = add(plane(26, 14.6, ink(INK.paper, { ruled: 13, faint: 0.45 }))); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 1.2);
    // the clerk: skin beyond the gap, the white, the iris behind the lids, a lid that comes down
    const face = add(new Group()), [ex, ey, ew] = s.eye; face.position.set(ex, ey, -10.6); const skin = ink(INK.skin, { fixed: true }); add(plane(60, 40, skin), face).position.z = -0.5;
    add(plane(ew * 0.8, ew * 0.27, ink(INK.paper, { fixed: true })), face).position.set(-0.03 * ew, -0.089 * ew, -0.4); const iris = add(prop('iris', p, s.iris, { fixed: true }), face); iris.renderOrder = 1;
    const lid = add(plane(ew * 0.8, ew * 0.26, ink(INK.skinDark, { fixed: true })), face), lash = add(plane(ew * 0.8, ew * 0.018, ink(INK.ink, { fixed: true })), lid); lash.position.set(0, -ew * 0.13, 0.01); lid.position.z = -0.2;
    const eye = add(plane(ew, ew * 0.668, ink(0xffffff, { map: this.tex.eye, clear: true, fixed: true })), face); eye.renderOrder = 2;
    // the nose, in shadow, covers the picture's left edge
    const nose = add(new Mesh(new ShapeGeometry(curve([[-3, 0.5], [-0.455, 0.5], [-0.475, 0.2], [-0.44, 0], [-0.47, -0.2], [-0.44, -0.5], [-3, -0.5]].map(([x, y]) => [x * ew, y * ew]))), ink(INK.skinDark, { fixed: true })), face); nose.position.z = 0.02; nose.renderOrder = 3; nose.material.transparent = true;
    this.cards = city(this.tall); for (const c of this.cards) add(c.group);
    // the pole: it holds the page and both wires. Its foot is caught by a brass wedge that the stamp pulls out
    const pole = add(new Group()); pole.position.set(s.pole, 0, -1.2); const H = 4.02, grey = INK.g3, k = this.tall ? 1.25 : 1;
    pole.add(box(0.2 * k, H, 0.16, grey, 0, H / 2), box(0.06 * k, H, 0.17, INK.g1, -0.05 * k, H / 2, 0.005), box(0.66 * k, 0.09, 0.3, INK.g4, 0, H + 0.02), box(0.95 * k, 0.1, 0.12, INK.g4, 0, s.up + 0.03, 0.08), box(0.95 * k, 0.1, 0.12, INK.g4, 0, s.lo + 0.03, 0.08), box(0.13, 0.2, 0.13, INK.lit, 0, s.up + 0.02, 0.2), box(0.13, 0.2, 0.13, INK.lit, 0, s.lo + 0.02, 0.2));
    add(box(0.9 * k, 0.1, 0.6, INK.g4, s.pole, 0.05, -1.2)); const wedge = add(box(0.62 * k, 0.24, 0.3, INK.brass, s.pole, 0.22, -0.98)), rod = add(box(1, 0.05, 0.05, INK.brass, 0, 0.2, 0));
    const up = add(new Wire(60, 0.026, INK.red)), lo = add(new Wire(60, 0.026, INK.red)), knot = add(new Group()); /* a tangle: loops of the wire thrown round each other and round the telegram's clip */ const kk = this.tall ? 0.85 : 1;
    for (const [x, y, r, sq, a] of [[0.02, 0.02, 0.2, 0.55, 0.5], [-0.05, -0.02, 0.22, 0.5, -0.6], [0.1, 0.05, 0.16, 0.7, 1.7], [-0.17, -0.02, 0.17, 0.62, 1.25], [0.02, -0.06, 0.12, 0.8, 0]]) for (const [c, tube, z] of [[INK.ink, 0.047, -0.01], [INK.red, 0.031, 0.03]]) { const b = new Mesh(new TorusGeometry(r, tube, 6, 26), ink(c, { takes: 0.7 })); b.scale.set(1.15, sq * 1.15, 0.3); b.rotation.z = a; b.position.set(x, y, z); knot.add(b); }
    knot.scale.setScalar(kk);
    const tele = (takes: number) => { const g = new Group(), hang = new Group(), paper = prop('telegram', p, s.tw, { takes }), clip = box(0.1, 0.2, 0.05, INK.brass, 0, -0.03, 0.02); paper.position.y = -0.12 - (s.tw * 292) / 418 / 2; hang.add(paper, clip); g.add(hang); add(g); return { g, hang, paper, clip }; };
    const copy = tele(0.25), first = tele(1), wad = prop('wad', p, s.tw * 0.62); wad.position.y = -0.12 - s.tw * 0.35; wad.visible = false; first.hang.add(wad); first.paper.renderOrder = 4; copy.paper.renderOrder = 3; wad.renderOrder = 5;
    // the slack of the snagged wire, wound round the first telegram all one way, like thread on a spool (crossed, it read as a red X: rejected)
    const wound = add(new Group(), first.hang); wound.position.set(0, first.paper.position.y, 0.03); const round = [[0.3, 0.17], [0.24, 0.0], [0.33, -0.17]].map(([a, y]) => { const g = new Group(); const half = s.tw * (0.5 / Math.cos(a) + 0.01), line = new CatmullRomCurve3([-1, -0.6, 0, 0.6, 1].map((k) => new Vector3(k * half, -0.07 * s.tw * (1 - k * k), 0))); for (const [c, tube, z] of [[INK.ink, 0.04, 0], [INK.red, 0.025, 0.05]]) { const b = new Mesh(new TubeGeometry(line, 16, tube * kk, 6), ink(c, { takes: 0.7 })); b.position.z = z; g.add(b); } g.rotation.z = a; g.position.y = y * s.tw; wound.add(g); return g; });
    const mark = prop('mark', p, s.tw * 0.5, { takes: 0.25 }); mark.position.set(s.tw * 0.22, -s.tw * 0.12, 0.01); mark.renderOrder = 6; copy.paper.add(mark);
    // the desk: a low grey block, a sloping tray, the stamp on its hinge
    const [dx, dz] = s.desk, desk = add(new Group()); desk.position.set(dx, 0, dz); desk.add(box(s.dw * 1.35, 0.3, 0.9, INK.g4, 0, 0.15), box(s.dw * 1.45, 0.06, 1, INK.g2, 0, 0.32), box(s.dw * 1.18, 0.06, 0.1, INK.brass, 0, 0.4, 0.42));
    const arm = add(new Group()); arm.position.set(dx + s.dw * 0.78, 0.86, dz + 0.25); const stamp = prop('stamp', p, s.dw * 0.95, { flip: true }); stamp.position.set(-s.dw * 0.42, -0.02, 0); stamp.renderOrder = 8; arm.add(stamp); const post = add(box(0.12, 0.62, 0.12, INK.g4, dx + s.dw * 0.78, 0.6, dz + 0.2));
    const [sx, sz] = s.slot, till = add(new Group()); till.position.set(sx, 0, sz); till.add(box(s.token * 1.7, 0.44, 0.5, INK.g4, 0, 0.22), box(s.token * 1.8, 0.05, 0.56, INK.brass, 0, 0.46), box(s.token * 1.15, 0.02, 0.12, INK.ink, 0, 0.49, 0.1));
    const token = add(prop('token', p, s.token)); token.renderOrder = 7; const ruler = add(new Group()), rule = prop('ruler', p, s.ruler); rule.position.x = s.ruler / 2; rule.renderOrder = 7; ruler.add(rule);
    return { face, iris, lid, eye, pole, wedge, rod, up, lo, knot, copy, first, wad, wound, round, mark, desk, arm, stamp, post, till, token, ruler, floor, skin };
  }
  resize(w: number, h: number, book: number) {
    this.w = w; this.h = h; this.book = book; const max = this.quality === 'high' ? (Math.min(w, h) < 600 ? 2 : 1.5) : 1; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, max)); this.r.setSize(w, h, false);
    const tall = w / h < 0.85; if (this.tex && (tall !== this.tall || !this.o)) { this.tall = tall; this.set_ = tall ? TALL : WIDE; for (const o of this.made) { o.traverse((c) => { const m = c as Mesh; m.geometry?.dispose(); (m.material as MeshBasicMaterial)?.dispose?.(); }); o.removeFromParent(); } this.made = []; this.o = this.build(); } else if (!this.tex) { this.tall = tall; this.set_ = tall ? TALL : WIDE; }
  }
  lower() { if (this.quality === 'low') return; this.quality = 'low'; this.resize(this.w, this.h, this.book); }

  /** Draws the film at the score's time, bent by the visitor's press (added degrees for the board and the page). */
  draw(score: Score, press: { cover: number[]; sheet: number[] }, calm = false) {
    const { t, v } = score; this.clips.Jolt.time = score.jolt; this.clips.PageFall.time = score.fall; /* the mixer only writes what changed: what we added last time comes off first */ for (const [b, was] of this.bent) b.quaternion.copy(was); this.bent.clear(); this.mixer.update(0);
    // the page lifts as the book opens: from shut to resting on its pole, the bend trailing
    // we are under the page, so a press lifts it (never down through its pole); the shut board has the paper behind it and gives little
    const give = mix(0.3, 1, smooth(score.jolt * 4)), shut = 1 - v.open, bend = Math.sin(clamp(v.open) * Math.PI) * 5; for (let i = 0; i < 8; i++) { const add = -press.sheet[i] + (i ? -bend * [0, 0.1, 0.16, 0.2, 0.2, 0.18, 0.16, 0.1][i] : -20.4 * shut); this.turn('sheet' + i, X, add); } for (let i = 0; i < 5; i++) this.turn('cover' + i, Y, -press.cover[i] * give);
    if (t < 0) this.drawOutside(t, v.push); else this.drawInside(score, calm);
  }
  private bent = new Map<Bone, Quaternion>();
  private turn(bone: string, axis: Vector3, deg: number) { const b = this.bones[bone]; if (!deg) return; if (!this.bent.has(b)) this.bent.set(b, b.quaternion.clone()); b.updateWorldMatrix(true, false); /* about a site axis, in the bone's own frame */ const w = b.getWorldQuaternion(this.q).invert(); b.quaternion.multiply(new Quaternion().setFromAxisAngle(axis.clone().applyQuaternion(w), (deg * Math.PI) / 180)); }
  private drawOutside(t: number, push: number) {
    // seven units from the board, the lens fitted so that the shut book is exactly as tall as the page's CSS says
    const c = this.camera, fov = 2 * Math.atan(((this.h / this.book) * 2.7) / 2 / 7), z0 = 0.24 + 7; c.fov = (fov * 180) / Math.PI; c.aspect = this.w / this.h; const peek = smooth((t - COVER.jolt - 0.08) / 0.34); c.position.set(mix(2.7 * peek, 1.17, smooth(push)), mix(0, -0.1, push), mix(z0, 0.5, push * push * 0.35 + push * 0.65)); c.lookAt(mix(0.3 * peek, 0.6, smooth(push)), mix(0, -0.1, push), 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.outside.updateMatrixWorld(true);
    // the lettering's four corners, on the board's own bones
    dim(this.leaf, 1 - 0.8 * smooth(push)); this.corners = ([[-1, 1.35], [1.05, 1.35], [1.05, -1.35], [-1, -1.35]] as const).map(([x, y], i) => { const b = this.bones[i === 1 || i === 2 ? 'cover4' : 'cover0'], end = i === 1 || i === 2, rest = new Vector3(end ? 0.6 : -1, 0, 0.18), q = b.getWorldQuaternion(new Quaternion()).multiply(this.restWorld(b).invert()), p = new Vector3(x, y, 0.24).sub(rest).applyQuaternion(q).add(b.getWorldPosition(new Vector3())).project(c); return [((p.x + 1) / 2) * this.w, ((1 - p.y) / 2) * this.h] as [number, number]; });
    this.r.render(this.outside, c);
  }
  private rw = new Map<Bone, Quaternion>();
  /** the bone's own direction when the book is shut */
  private restWorld(b: Bone) { let q = this.rw.get(b); if (!q) { const chain: Bone[] = []; for (let n: Object3D | null = b; n && (n as Bone).isBone; n = n.parent) chain.unshift(n as Bone); q = new Quaternion(); chain[0].parent!.getWorldQuaternion(q); for (const n of chain) q.multiply(this.rest[n.name]); this.rw.set(b, q); } return q.clone(); }
  /** the page's height over depth z, from its bones */
  private joints: Vector3[] = Array.from({ length: 9 }, () => new Vector3());
  private pageY(z: number) { const j = this.joints; for (let i = 0; i < 8; i++) if (z <= j[i].z && z >= j[i + 1].z) return mix(j[i].y, j[i + 1].y, (z - j[i].z) / (j[i + 1].z - j[i].z)); return z > j[0].z ? j[0].y : j[8].y; }
  private drawInside(score: Score, calm: boolean) {
    const { t, v, story } = score, s = this.set_, o = this.o, c = this.camera, B = this.bones, a = new Vector3(), D = Math.PI / 180;
    this.outside.updateMatrixWorld(true); for (let i = 0; i < 8; i++) this.joints[i].setFromMatrixPosition(B['sheet' + i].matrixWorld); this.joints[8].set(0, 1.75, 0).applyMatrix4(B.sheet7.matrixWorld);
    const edge = this.joints[8], ground = this.joints[0].y - 2, fallen = clamp((5.15 - edge.y) / 4.95), pq = B.pole.quaternion.clone(); LIGHT.uEdge.value = edge.y; dim(this.sky, mix(0.94, 0.34, smooth(fallen))); this.world.position.y = ground;
    // the pole rises with the page at the start, and lies down when the rules let it
    const lean = 2 * Math.acos(clamp(pq.w, -1, 1)), up = clamp(v.open, 0, 1), P = this.o.pole; P.rotation.z = lean - (1 - up) * 1.5 + (story.pole === 'stands' ? (v.catch * 0.02 * Math.sin((t - 4.29) * 40)) * Math.exp(-6 * Math.max(0, t - 4.29)) : 0); const down = Math.sin(P.rotation.z); P.position.y = Math.abs(down) * 0.09; P.position.z = -1.2;
    const ins = (y: number, out: Vector3) => out.set(s.pole - Math.sin(P.rotation.z) * y, P.position.y + Math.cos(P.rotation.z) * y, -0.98); const slack = clamp(lean / 1.2);
    // wires: from off the left edge, over the pole's insulators, the upper one off to the right, the lower one down to the desk
    const L = this.tall ? -4.2 : -8.5, R = -L, [dx, dz] = s.desk, i1 = ins(s.up, new Vector3()), i2 = ins(s.lo, new Vector3()), pull = (v.first >= 1 ? 0.05 : 0) + v.strain * 0.07 + v.twitch * 0.05, stuckX = s.knot - 0.2 + v.strain * 0.05, caught = v.first >= 1 ? smooth((t - 1) / 0.12) * (1 - v.drop) : 0;
    const off = calm && t > 0.6 ? 1 : smooth((t - 0.16) / 0.5); const on = (which: 0 | 1, x: number, out: Vector3) => { const top = which ? i2 : i1, left = which ? s.lo + 0.1 : s.up + 0.14, k = clamp((x - L) / (top.x - L)); if (x <= top.x || which === 0) { const kk = x <= top.x ? k : 1 - clamp((x - top.x) / (R - top.x)); let y = mix(left, top.y, kk) - Math.sin(kk * Math.PI) * (0.1 + slack * (which ? 0.7 : 1.1)); /* at the start the wires are the page's own red lines: they come away from it */ if (off < 1) y = mix(this.pageY(-0.8) - ground - 0.03, y, off); out.set(x, Math.max(0.03, y - (which ? 0 : pull * Math.exp(-((x - stuckX) ** 2) / 0.5))), mix(-0.5, top.z, kk)); } else { const q = clamp((x - top.x) / (dx - s.tw * 0.35 - top.x)); out.set(x, Math.max(0.36, mix(off < 1 ? mix(this.pageY(-0.8) - ground - 0.03, top.y, off) : top.y, 1.02, q) - Math.sin(q * Math.PI) * 0.08), mix(top.z, dz, q)); } return out; };
    o.up.set((k, q) => on(0, mix(L, R, k), q)); o.lo.set((k, q) => on(1, mix(L, Math.max(dx - s.tw * 0.35, i2.x), k), q)); on(0, s.knot + v.strain * 0.05, o.knot.position); o.knot.position.z += 0.16; o.knot.rotation.z = v.strain * 0.25; o.knot.visible = v.open > 0.2;
    // the first telegram: runs, jams, strains, crumples, drops
    const x1 = mix(s.start, stuckX, v.first) + (v.first >= 1 ? v.strain * 0.07 : 0), F = o.first; on(0, x1, F.g.position); F.g.position.z += 0.1; F.hang.rotation.z = -Math.min(1, (T_(t, 0.3, 1)) * 1) * 0.16 * (v.first < 1 ? 1 : 0) + swing(t - 1, 0.3) + caught * 0.1 + v.strain * 0.17 + v.twitch * 0.17; F.g.visible = v.open > 0.35;
    const crush = v.fold; F.paper.visible = crush < 0.62; F.paper.scale.set(1 - crush * 0.75, 1 - crush * 0.55, 1); F.paper.rotation.set(crush * 0.9, crush * 1.1, crush * 0.5); o.wad.visible = !F.paper.visible; const ws = mix(1.25, 0.95, smooth((crush - 0.62) / 0.38)); o.wad.scale.setScalar(ws); o.wad.rotation.z = -crush * 1.4 - v.drop * 1.2; dim(F.paper.material as MeshBasicMaterial, mix(1, 0.8, crush));
    /* the loops whip round it one after another as it jams, and slip off as it crumples */ o.round.forEach((g, i) => { const k = v.first >= 1 ? smooth((t - 1 - i * 0.07) / 0.09) : 0; g.visible = k > 0.02 && crush < 0.62; g.scale.setScalar(mix(1.5, 1, k)); }); o.wound.scale.set(1 - crush * 0.7, 1 - crush * 0.5, 1);
    if (v.drop > 0) { const land = 0.12 + s.tw * 0.35 + s.tw * 0.27; F.g.position.y = mix(F.g.position.y, land, v.drop); F.g.position.x += 0.4 * v.drop; F.g.position.z += 0.7 * v.drop; F.clip.visible = false; } else F.clip.visible = true;
    // the copy: peels out from behind the first, straight down to the clear wire; runs; hops into the tray
    const C = o.copy, made = story.copies === 1; C.g.visible = made; o.mark.visible = story.copy === 'counted';
    if (made) { const x0 = stuckX, x = mix(x0, dx - s.tw * 0.42, v.copy), lowY = on(1, x, new Vector3()), high = on(0, x0, new Vector3()); C.g.position.copy(lowY); if (v.copy === 0) { C.g.position.lerpVectors(high, lowY, v.peel); C.g.position.z = mix(high.z + 0.06, lowY.z + 0.12, v.peel); } else C.g.position.z += 0.12; C.hang.rotation.set(0, 0, v.copy > 0 ? 0.3 * Math.sin(Math.min(v.copy, 1) * Math.PI) * (1 - v.hop) : swing(t - 3.36, 0.1)); C.paper.rotation.x = Math.sin(v.peel * Math.PI) * -0.5;
      if (v.hop > 0) { const e = v.hop; C.g.position.lerp(a.set(dx - s.dw * 0.06, 0.9 + 0.12, dz + 0.1), e); C.g.position.y += Math.sin(e * Math.PI) * 0.2; C.hang.rotation.x = -0.62 * e; C.hang.rotation.z = 0; } C.clip.visible = v.hop < 0.5; if (v.stamp > 0.96) C.g.position.y -= 0.03; }
    // what he does: one token down the slot, then the ruler
    const [sx, sz] = s.slot, K = o.token, drop = v.token; K.visible = v.tokenIn > 0 && drop < 1; K.position.set(mix(sx + 0.9, sx, v.tokenIn), mix(3.6, 1.55, v.tokenIn), mix(-4.8, sz + 0.1, v.tokenIn)); K.position.y = mix(K.position.y, 0.38, drop); K.rotation.y = v.tokenIn * 6.28; K.scale.x = 1; o.till.position.y = -0.03 * v.clink; o.till.scale.y = 1 - 0.08 * v.clink;
    const ry = on(1, stuckX, new Vector3()).y - 0.12 - s.tw * 0.35, tip = stuckX - s.tw * 0.5, rul = v.ruler; o.ruler.visible = rul > 0.01; o.ruler.position.set(mix(tip - s.ruler - 2.4, tip - s.ruler * 0.99, Math.min(rul, 1)) + Math.max(0, rul - 1) * 1.1, ry - 0.25 + (1 - Math.min(rul, 1)) * 0.4, 0.1); o.ruler.rotation.z = 0.08 + (rul - 1) * 0.35;
    // the stamp comes down once and pulls the wedge from the pole's foot; at the end the page tips its arm over backwards, away from the paper: it never comes down twice
    const raised = mix(0.95, 0.02, v.stamp); o.arm.rotation.z = -mix(raised, 2.95, smooth(fallen * 1.6));
    o.wedge.position.x = s.pole + v.catch * 0.72; const r0 = o.wedge.position, rx = dx - s.dw * 0.2, rl = Math.hypot(rx - r0.x, dz - r0.z); o.rod.position.set((r0.x + rx) / 2, 0.22, (r0.z + dz) / 2); o.rod.scale.x = rl; o.rod.rotation.y = -Math.atan2(dz - r0.z, rx - r0.x);
    // the city: pops up with the page, folds flat under it (paper is not solid: only the pole holds)
    for (const q of this.cards) { const own = clamp((v.open - q.late * 0.5) / (1 - q.late * 0.5), 0, 1.06), free = clamp((this.pageY(q.z) - ground - 0.04) / q.height), angle = Math.min(own * 90, Math.asin(Math.min(1, free)) / D); q.group.rotation.x = (angle - 90) * D; }
    // the clerk
    const F2 = o.face, out = 1 - v.eye; F2.position.set(s.eye[0] + out * 3, s.eye[1] - out * 1.2 + Math.sin(t * 1.7) * 0.03 - ground, -10.6); const ew = s.eye[2], wide = v.brow * 0.012 * ew; o.iris.position.set(-0.03 * ew + v.lookX * ew * 0.2, -0.125 * ew + v.lookY * ew * 0.05, -0.3); const lidY = mix(0.162 + v.brow * 0.004, -0.08, v.blink) * ew; o.lid.position.set(-0.03 * ew, lidY, -0.2); o.eye.position.y = wide * 0.2; 
    // the camera: a body, a little late; it leans after the copy and settles back to see the page come down
    const f = calm ? 0.5 : v.dolly, fo = v.follow * (1 - v.back) * s.follow, p0 = s.cam[0], p1 = s.cam[1], q0 = s.aim[0], q1 = s.aim[1]; c.position.set(mix(p0[0], p1[0], f), mix(p0[1], p1[1], f), mix(p0[2], p1[2], f)); a.set(mix(q0[0], q1[0], f) + fo, mix(q0[1], q1[1], f), mix(q0[2], q1[2], f)); c.position.x += fo * 0.8; const bk = v.back; c.position.lerp(new Vector3(...(s.back as [number, number, number])), bk); a.lerp(new Vector3(...(s.backAim as [number, number, number])), bk); if (!calm) { c.position.x += Math.sin(t * 1.95) * 0.02; c.position.y += Math.sin(t * 2.9) * 0.008; }
    c.position.y = Math.min(c.position.y, this.pageY(c.position.z) - 0.2) + ground * 0.6; c.fov = s.fov; c.aspect = this.w / this.h; c.updateProjectionMatrix(); c.lookAt(a); this.r.render(this.inside, c);
  }
  dispose() { this.r.dispose(); }
}
const T_ = (t: number, a: number, b: number) => clamp((t - a) / (b - a)), swing = (t: number, a: number) => (t > 0 ? a * Math.exp(-5 * t) * Math.sin(t * 15) : 0);


// The picture: takes the score's numbers, the three hard movements (moves/), the clips from the book's file and the visitor's press, and puts
// every card in its place. It decides nothing about the story.
import { AnimationClip, AnimationMixer, Box3, BufferAttribute, BufferGeometry, CylinderGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, Shape, ShapeGeometry, TorusGeometry, Vector2, Vector3, WebGLRenderer, LinearFilter, type AnimationAction, type Bone, type Object3D, type Texture } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { box, city, lined, prop, slab, stamp, type Card } from './cards';
import { INK, LIGHT, dim, ink } from './ink';
import { moves } from './moves';
import type { Moves } from './moves/types';
import { POLE, SEAL, TALL, WIDE, wireAt, type Place, type Vec } from './place';
import type { Score } from './score';
import { Sheet } from './sheet';
import { CLIP_FRAMES, COVER, F, T } from './timing';

export type Quality = 'high' | 'low';
const BASE = '/lab/book/', X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), D = Math.PI / 180, clamp = (x: number, a = 0, b = 1) => Math.min(Math.max(x, a), b), mix = (a: number, b: number, t: number) => a + (b - a) * t, smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
const outline = (p: [number, number][]) => new Shape(p.map(([x, y]) => new Vector2(x, y)));
/** a small hop, `frames` long */ const hop = (t: number, from: number, frames: number) => { const u = (t - from) / F / frames; return u > 0 && u < 1 ? 4 * u * (1 - u) : 0; };
const curve = (p: number[][]) => { const s = new Shape(); s.moveTo(p[0][0], p[0][1]); s.lineTo(p[1][0], p[1][1]); for (let i = 2; i < p.length - 1; i++) { const a = p[i - 1], b = p[i], my = (a[1] + b[1]) / 2; s.bezierCurveTo(a[0], my, b[0], my, b[0], b[1]); } const l = p[p.length - 1]; s.lineTo(l[0], l[1]); s.closePath(); return s; };

/** A wire: a flat strip through points, always facing us. */
class Wire extends Mesh<BufferGeometry, MeshBasicMaterial> {
  private n: number; private w: number;
  constructor(n: number, w: number, c: number) { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(n * 4), 2)); const ix: number[] = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix); super(g, ink(c, { takes: 0.7 })); this.n = n; this.w = w; this.frustumCulled = false; }
  set(at: (t: number, o: Vector3) => void) { const p = this.geometry.attributes.position as BufferAttribute, a = new Vector3(), b = new Vector3(); for (let i = 0; i < this.n; i++) { const t = i / (this.n - 1); at(t, a); at(Math.min(t + 0.01, 1), b); if (t >= 0.99) { at(t - 0.01, b); b.subVectors(a, b).add(a); } const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * this.w, ny = (dx / l) * this.w; p.setXYZ(i * 2, a.x + nx, a.y + ny, a.z); p.setXYZ(i * 2 + 1, a.x - nx, a.y - ny, a.z); } p.needsUpdate = true; }
}

export class Stage {
  readonly camera = new PerspectiveCamera(40, 1, 0.08, 70); private r: WebGLRenderer; private outside = new Scene(); private inside = new Scene(); private mixer!: AnimationMixer; private clips: Record<string, AnimationAction> = {}; private bones: Record<string, Bone> = {}; private rest: Record<string, Quaternion> = {};
  private set_: Place = WIDE; moves: Moves = moves; private tall = false; private world = new Group(); private made: Object3D[] = []; private cards: Card[] = []; private sky!: MeshBasicMaterial; private sheet!: Sheet; /** the book's own leaves, seen from outside */ private leaf!: MeshBasicMaterial; private tex!: Record<'eye' | 'props' | 'cloth', Texture>; private o!: ReturnType<Stage['build']>; private w = 1; private h = 1; private q = new Quaternion();
  /** the shut book's height on screen, in CSS pixels, as the page's own CSS lays it out */ book = 600; readonly ready: Promise<void>;
  /** the front board's corners on screen, for the lettering that lies on it */ corners: [number, number][] = [];
  constructor(canvas: HTMLCanvasElement, public quality: Quality, file = 'book.glb') {
    this.r = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false }); this.r.setClearColor(INK.deep); this.ready = this.load(file);
  }
  private async load(file: string) {
    const ktx = new KTX2Loader().setTranscoderPath(BASE + 'basis/').setWorkerLimit(2).detectSupport(this.r), gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), size = this.quality === 'low' ? '-s' : '';
    const [g, eye, props, cloth] = await Promise.all([gl.loadAsync(BASE + file), ktx.loadAsync(`${BASE}eye${size}.ktx2`), ktx.loadAsync(`${BASE}props${size}.ktx2`), ktx.loadAsync(`${BASE}cloth${size}.ktx2`)]); ktx.dispose();
    for (const t of [eye, props, cloth]) { if (!t.mipmaps || t.mipmaps.length < 2) t.minFilter = LinearFilter; t.anisotropy = 4; } this.tex = { eye, props, cloth };
    this.sky = ink(INK.page, { ruled: 26, fixed: true });
    const tabs = [INK.brass, INK.sky, 0x175c39, INK.lit, INK.teal, INK.red], mats: Record<string, MeshBasicMaterial> = { cloth: ink(0xffffff, { map: cloth, fixed: true }), back: ink(INK.ox, { fixed: true }), paper: (this.leaf = ink(INK.cel, { fixed: true })), sheet: this.sky }; tabs.forEach((c, i) => { mats['tab' + i] = ink(c, { fixed: true }); });
    const rig = g.scene;
    rig.traverse((o) => { if ((o as Bone).isBone) { this.bones[o.name] = o as Bone; /* the loader drops the dot: cover0..4, sheet0..7 */ } const m = o as Mesh; if (!m.isMesh) return; m.frustumCulled = false; m.material = mats[/^(front|spine)$/.test(o.name) ? 'cloth' : o.name] ?? mats.paper; });
    for (const n in this.bones) this.rest[n] = this.bones[n].quaternion.clone();
    // one file, two places: the board and its book outside; the page (the paper sky) inside. The page's mesh follows its bones wherever it hangs
    const under = new Mesh(new PlaneGeometry(2.25, 2.78), ink(INK.ink, { fixed: true })); under.position.set(0.12, -0.12, -0.42); this.outside.add(rig , under); rig.getObjectByName('sheet')?.removeFromParent(); /* the page's bones stay; its paper is laid over them in code (sheet.ts) */ this.sheet = new Sheet(this.sky); this.inside.add(this.sheet, this.world);
    this.mixer = new AnimationMixer(rig); for (const c of g.animations as AnimationClip[]) { /* each clip moves its own bones only, or the mixer would average the two */ c.tracks = c.tracks.filter((k) => /^cover/.test(k.name) === (c.name === 'Jolt')); const a = (this.clips[c.name] = this.mixer.clipAction(c)); a.play(); a.paused = true; }
    this.o = this.build(); this.resize(this.w, this.h, this.book);
    // both places are drawn once now, so that no shader or picture is made in a moving frame
    this.r.compile(this.outside, this.camera); this.r.compile(this.inside, this.camera); for (const t of [eye, props, cloth]) this.r.initTexture(t);
  }
  /** Everything inside the book that isn't the page. Built again when the picture turns from wide to upright. */
  private build() {
    const s = this.set_, w = this.world, p = this.tex.props, tw = s.tw, add = <T extends Object3D>(o: T, to: Object3D = w): T => { to.add(o); if (to === w) this.made.push(o); return o; };
    const plane = (pw: number, ph: number, m: MeshBasicMaterial) => new Mesh(new PlaneGeometry(pw, ph), m), at = <T extends Object3D>(o: T, x: number, y: number, z: number): T => { o.position.set(x, y, z); return o; };
    const floor = add(plane(60, 14.6, ink(INK.paper, { ruled: 13, faint: 0.45 }))); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 1.2);
    // the clerk: skin beyond the gap, the white, the iris behind the lids, a lid that comes down. Kept darker than the telegrams: they are the brightest thing here
    const face = add(new Group()), [ex, ey, ew] = s.eye; face.position.set(ex, ey, -10.6); add(plane(90, 40, ink(INK.skin, { fixed: true })), face).position.z = -0.5;
    at(add(plane(ew * 0.84, ew * 0.42, ink(INK.white, { fixed: true })), face), -0.05 * ew, -0.06 * ew, -0.4); const iris = add(prop('iris', p, s.iris, { fixed: true }), face); iris.material.color.set(0xdcdcdc); iris.renderOrder = 1;
    const lid = add(plane(ew * 0.84, ew * 0.28, ink(INK.skinDark, { fixed: true })), face); at(add(plane(ew * 0.84, ew * 0.018, ink(INK.ink, { fixed: true })), lid), 0, -ew * 0.14, 0.01); lid.position.z = -0.2;
    const eye = add(new Mesh(new PlaneGeometry(ew, ew * 0.668, 12, 24), ink(0xc9cedb, { map: this.tex.eye, clear: true, fixed: true })), face); eye.renderOrder = 2; const eyeRest = Float32Array.from(eye.geometry.attributes.position.array);
    // the nose, in shadow, covers the picture's left edge
    const nose = add(new Mesh(new ShapeGeometry(curve([[-5, 0.5], [-0.455, 0.5], [-0.475, 0.2], [-0.44, 0], [-0.47, -0.2], [-0.44, -0.5], [-5, -0.5]].map(([x, y]) => [x * ew, y * ew]))), ink(INK.skinDark, { fixed: true })), face); nose.position.z = 0.02; nose.renderOrder = 3; nose.material.transparent = true;
    this.cards = city(this.tall); for (const c of this.cards) add(c.group);
    // the pole: it holds the page and the wires. It turns about the left edge of its foot, and its foot stands on the thin end of a brass wedge
    const k = this.tall ? 1.1 : 1, halfFoot = 0.32 * k, foot = halfFoot + 0.018, H = POLE.h - 0.12, pole = add(new Group()), post = add(at(new Group(), foot, 0.018, 0), pole); const yU = s.up[1][1], yL = this.tall ? 0 : s.lo[1][1];
    post.add(lined(box(0.2 * k, H, 0.18, INK.g3, 0, H / 2)), box(0.055 * k, H, 0.19, INK.g1, -0.05 * k, H / 2, 0.005), lined(box(halfFoot * 2, 0.09, 0.32, INK.g4, 0, H + 0.02)), lined(box(halfFoot * 2, 0.12, 0.6, INK.g4, 0, 0.06)), ...[yU, yL].filter(Boolean).flatMap((y) => [box(halfFoot * 2, 0.09, 0.12, INK.g4, 0, y - 0.09, 0.09), lined(box(0.13, 0.2, 0.13, INK.lit, 0, y - 0.1, 0.21), 0.014)]));
    // the desk: a sloping grey block, a lip that holds the paper, and the office stamp on its brass hinge. Everything on the slope is laid out in the slope's own frame
    const desk = add(new Group()); desk.rotation.y = s.desk.yaw; const sl = s.desk.slope * D, half = tw * 0.44, bed = add(at(new Group(), 0, 0, 0), desk); bed.rotation.x = -(Math.PI / 2 - sl);
    const pin = (SEAL[0] + s.arm) * tw, x0 = -tw * 0.62, x1 = pin + tw * 0.13, dep = half * Math.cos(sl), rise = half * Math.sin(sl), low = -s.desk.at[1];
    const body = slab([[-dep, low], [dep, low], [dep, rise], [-dep, -rise]].map(([x, y]) => [x, y] as [number, number]), x1 - x0, INK.g3); body.rotation.y = Math.PI / 2; body.position.x = (x0 + x1) / 2; desk.add(lined(body));
    bed.add(at(plane(tw * 1.1, half * 1.86, ink(INK.g2)), 0, 0, 0.006), lined(box(tw * 1.1, 0.05, 0.07, INK.brass, 0, -half * 0.94, 0.03), 0.012));
    const rad = tw * 0.212, up = rad * 0.83, swing = add(at(new Group(), pin, SEAL[1] * tw, up + 0.012), bed), st = stamp(p, rad), aw = (s.arm * tw) / 0.843, arm = prop('arm', p, aw); st.rotation.x = Math.PI / 2; st.position.set(-s.arm * tw, 0, -up); arm.rotation.x = Math.PI / 2; arm.position.set(-0.436 * aw, -rad * 0.56, 0); swing.add(st, arm);
    const barrel = lined(new Mesh(new CylinderGeometry(tw * 0.045, tw * 0.045, tw * 0.3, 14), ink(INK.brass, { solid: true })), 0.012); swing.add(barrel); for (const y of [-0.19, 0.19]) bed.add(lined(box(tw * 0.12, tw * 0.05, up + 0.07, INK.brass, pin, (SEAL[1] + y) * tw, (up + 0.05) / 2), 0.012));
    // wedge and rod, along the line from the pole's foot to the desk
    const from = new Vector3(s.pole, 0, POLE.z), to = new Vector3(-tw * 0.6, 0, -dep * 0.35).applyAxisAngle(Y, s.desk.yaw).add(new Vector3(s.desk.at[0], 0, s.desk.at[2])), run = to.clone().sub(from), pull = add(new Group()); pull.position.copy(from); pull.rotation.y = -Math.atan2(run.z, run.x);
    const wedge = add(lined(slab([[0, 0], [1, 0], [1, 0.6], [0, 0.03]], 0.64, INK.brass), 0.02), pull), rod = add(lined(box(1, 0.1, 0.1, INK.lit, 0, 0.24, 0), 0.012), pull), reach = run.length();
    const upW = add(new Wire(90, 0.03, INK.red)), loW = add(new Wire(90, 0.03, INK.red));
    // the knot: loops of the wire's own slack, some behind the clip and some before it. Loose they are one open bow; tight they are a fist
    const knot = add(new Group()), loops = [[-0.17, 0.16, 0.23, 0.62, 0.75, -0.06, -0.02, 0.06, 0.13, 0.8, 0.5], [0.06, 0.05, 0.17, 0.5, -0.35, -0.05, 0.05, 0.02, 0.125, 0.62, -0.7], [0.0, -0.01, 0.15, 0.42, 0.25, 0.09, 0, 0.005, 0.135, 0.5, 0.3], [-0.05, 0.02, 0.12, 0.75, 1.4, 0.1, -0.05, -0.015, 0.115, 0.7, 1.5], [0.08, 0.05, 0.1, 0.8, 0.9, 0.11, 0.055, 0.03, 0.105, 0.75, 0.95]].map((q) => { const g = new Group(); for (const [c, tube, z] of [[INK.ink, 0.3, -0.012], [INK.red, 0.2, 0.014]]) { const b = new Mesh(new TorusGeometry(1, tube, 6, 26), ink(c, { takes: 0.7 })); b.scale.z = 0.12; b.position.z = z; g.add(b); } knot.add(g); return { g, q }; }); knot.scale.setScalar(tw / 1.08);
    // short ink strokes by the knot: only while it strains
    const strain = add(new Group()), stroke = curve([[-0.014, 0], [-0.03, 0.2], [0.03, 0.2], [0.014, 0]]); const rays = (to: Group, r: number) => { for (const a of [0.95, 0.45, -0.1, -0.65]) { const m = new Mesh(new ShapeGeometry(stroke), ink(INK.ink, { takes: 0 })); m.rotation.z = a; m.position.set(-Math.sin(a) * r, Math.cos(a) * r, 0); to.add(m); } }; rays(strain, 0.34); const crack = add(new Group()); rays(crack, 0.42); strain.scale.setScalar(tw / 1.32);
    const tele = (takes: number, order: number) => { const g = new Group(), paper = prop('telegram', p, tw, { takes, net: true }), clip = prop('clip', p, tw * 0.27, { takes }), h = tw * 0.27 * 0.968, drop = -s.hang - (tw * 0.6986) / 2; paper.position.y = drop; clip.position.set(0, -0.323 * h, 0.03); paper.renderOrder = order; clip.renderOrder = order + 1; g.add(paper, clip); add(g); return { g, paper, clip, drop, net: Float32Array.from(paper.geometry.attributes.position.array) }; };
    const first = tele(1, 4), copy = tele(0.25, 7), wad = add(prop('wad', p, tw * 0.62), first.g); wad.position.y = first.drop; wad.visible = false; wad.renderOrder = 6;
    const left = add(prop('clip', p, tw * 0.27)), mark = prop('mark', p, tw * 0.4, { takes: 0.25 }); left.renderOrder = 6; mark.position.set(SEAL[0] * tw, SEAL[1] * tw, 0.006); mark.renderOrder = 9; copy.paper.add(mark);
    // the brass stop at the end of the free wire
    const [qx, qy, qz] = s.lo[2], stop = add(new Group()); stop.position.set(qx + 0.1, 0, qz); /* the post stands back, out of the copy's way, and reaches forward to the wire */ stop.add(lined(box(0.045, qy + 0.05, 0.045, INK.g3, 0, (qy + 0.05) / 2, -0.34), 0.012), lined(box(0.1, 0.07, 0.42, INK.brass, -0.03, qy, -0.16), 0.012));
    const [sx, sz] = s.slot, till = add(at(new Group(), sx, 0, sz)); till.add(lined(box(s.token * 1.7, 0.44, 0.5, INK.g4, 0, 0.22)), lined(box(s.token * 1.8, 0.05, 0.56, INK.brass, 0, 0.46), 0.012), box(s.token * 1.15, 0.02, 0.12, INK.ink, 0, 0.49, 0.1));
    const token = add(prop('token', p, s.token)); token.renderOrder = 7; const ruler = add(new Group()), rule = prop('ruler', p, s.ruler); rule.position.x = s.ruler / 2; rule.renderOrder = 7; ruler.add(rule);
    const pay = add(prop('clip', p, tw * 0.27, { takes: 0.25 })); pay.renderOrder = 11; pay.visible = false;
    // flat shadows, towards us: the light comes in under the page's far edge
    const shade = (x: number, z: number, pts: [number, number][], yaw = 0) => { const m = add(new Mesh(new ShapeGeometry(outline(pts)), ink(INK.ink))); m.material.transparent = true; m.material.opacity = 0.2; m.material.depthWrite = false; m.rotation.set(-Math.PI / 2, 0, yaw); m.position.set(x, 0.012, z); return m; };
    for (const k of this.cards) { const back = k.group.children[0] as Mesh; /* a card has a thickness */ const m = new Mesh(back.geometry, ink(INK.ink, { takes: 0.6 })); m.position.set(0.11, 0, -0.06); k.group.add(m); }
    const wide_ = pin + tw * 0.13 + tw * 0.62, mid = (x0 + x1) / 2; const shades = { cards: this.cards.map((k) => { k.group.updateMatrixWorld(true); const f = new Box3().setFromObject(k.group), l = f.min.x, w = f.max.x - f.min.x; return shade(l, k.z, [[0, 0], [w, 0], [w + 0.5, -k.height * 0.5], [0.5, -k.height * 0.5]]); }), pole: shade(s.pole, POLE.z, [[-0.13, 0], [0.13, 0], [0.13, -1], [-0.13, -1]]), desk: shade(s.desk.at[0], s.desk.at[2], [[mid - wide_ / 2, -dep], [mid + wide_ / 2, -dep], [mid + wide_ / 2 + 0.16, -dep - 0.5], [mid - wide_ / 2 + 0.16, -dep - 0.5]], s.desk.yaw), till: shade(sx, sz, [[-s.token * 0.85, -0.25], [s.token * 0.85, -0.25], [s.token * 0.85 + 0.12, -0.72], [-s.token * 0.85 + 0.12, -0.72]]), copy: shade(0, 0, [[-tw * 0.45, 0.06], [tw * 0.45, 0.06], [tw * 0.5, -0.12], [-tw * 0.4, -0.12]]), wad: shade(0, 0, Array.from({ length: 16 }, (_, i) => [Math.cos(i * 0.3927) * tw * 0.42, Math.sin(i * 0.3927) * tw * 0.16] as [number, number])) };
    return { pay, shades, crack, face, iris, lid, eye, eyeRest, pole, post, foot, wedge, rod, reach, desk, bed, swing, upW, loW, knot, loops, strain, first, copy, wad, left, mark, stop, till, token, ruler };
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
  /** bends a telegram's paper: `sail` blows its foot on ahead, `curl` lifts its top towards us */
  private bendPaper(o: { paper: Mesh; net: Float32Array }, sail: number, curl: number) {
    const a = o.paper.geometry.attributes.position as BufferAttribute, tw = this.set_.tw, h = tw * 0.6986; for (let i = 0; i < a.count; i++) { const x = o.net[i * 3], y = o.net[i * 3 + 1], s = 0.5 - y / h, u = x / tw; a.setXYZ(i, x + sail * 0.2 * tw * s * s, y + sail * 0.16 * tw * u * s + Math.abs(sail) * 0.05 * tw * (u * u - 0.25), curl * tw * 0.5 * (1 - s) * (1 - s) - Math.abs(sail) * 0.1 * tw * Math.sin(Math.PI * s)); } a.needsUpdate = true;
  }
  private drawInside(score: Score, calm: boolean) {
    const { t, v, story } = score, s = this.set_, o = this.o, c = this.camera, B = this.bones, tw = s.tw, J = this.sheet.joints, a = new Vector3(), b = new Vector3(), q = new Quaternion(), jam = this.moves.jam(t), shot = this.moves.shot(t, this.tall), drop = this.moves.drop(t), k0 = tw / 1.32;
    this.outside.updateMatrixWorld(true); for (let i = 0; i < 8; i++) J[i].setFromMatrixPosition(B['sheet' + i].matrixWorld); J[8].set(0, 1.75, 0).applyMatrix4(B.sheet7.matrixWorld);
    const ground = J[0].y - 2, open = clamp(v.open), fallen = clamp((score.fall / F - CLIP_FRAMES.tip) / CLIP_FRAMES.fall);
    const ajar = v.rest * (this.tall ? 2 : 1.75);
    this.sheet.lay(s.pole, open, fallen, ground, ajar, Math.max(0, (t - T.thud) / F)); const page = (x: number, z: number) => this.sheet.y(x, z) - ground;
    LIGHT.uEdge.value = this.sheet.y(s.pole, J[8].z); dim(this.sky, mix(0.96, 0.4, smooth(fallen))); this.world.position.y = ground; this.world.updateMatrixWorld(true);

    // the camera: its own movement, and never through the page
    c.position.set(...shot.at); if (!calm) { c.position.x += Math.sin(t * 1.95) * 0.015; c.position.y += Math.sin(t * 2.9) * 0.006; } c.position.y = Math.min(c.position.y, this.sheet.y(c.position.x, c.position.z) - 0.22) + ground * 0.5;
    c.up.set(0, 1, 0); c.lookAt(a.set(...shot.to)); c.rotateZ(shot.roll); c.fov = shot.fov; c.aspect = this.w / this.h; c.updateProjectionMatrix(); c.updateMatrixWorld();
    /** paper on a wire turns a little towards us, as it hangs loose */ const face = (p: Vector3) => clamp(Math.atan2(c.position.x - p.x, c.position.z - p.z) * 0.5, -0.45, 0.45);

    // the pole rises with the page at the start; it leans only as far as the rules allow
    // Rise on the right corner only once there is room under the opening page.
    const rise = (1 - smooth(2 * t / T.open - 0.5)) * Math.PI / 2;
    const P = o.pole, lean = (story.pole === 'stands' ? clamp(drop.lean, -1.5, 1.5) : drop.lean) * D - rise;
    // Foot and cap share one contact line, including the ink. Squash into that line on each blow.
    const knock = hop(t, T.poleDown, 1), thump = hop(t, T.thud, 3);
    o.post.scale.x = 1 - 0.26 * knock - 0.12 * thump;
    o.post.position.x = o.foot * o.post.scale.x;
    P.position.set(s.pole - o.foot + 2 * o.foot * (1 - Math.cos(rise)), 0.06 * open - drop.sink + 2 * o.foot * Math.sin(rise), POLE.z); P.rotation.z = lean; P.updateMatrixWorld(true);
    const ins = (y: number, out: Vector3) => out.copy(o.post.position).setY(o.post.position.y + y).applyAxisAngle(Z, lean).add(P.position).setZ(-0.98), slack = clamp((lean / D - 2) / 60);
    // wires. At the start they are the page's own red lines, and come away from it
    const off = calm && t > 0.6 ? 1 : smooth((t - 0.16) / 0.5), i1 = ins(s.up[1][1] - 0.09, a.clone()).toArray() as Vec, lo1: Vec = this.tall ? [s.lo[1][0], mix(s.lo[1][1], 0.1, fallen ** 3), s.lo[1][2]] : (ins(s.lo[1][1] - 0.09, a.clone()).toArray() as Vec), U: Vec[] = [s.up[0], i1, s.up[2]], L: Vec[] = [s.lo[0], lo1, s.lo[2]];
    const stuck = v.first >= 1, kx = s.knot + jam.x, rider = mix(s.start, s.knot, v.first), made = story.copies === 1, x0 = s.knot, cx = mix(x0, s.lo[2][0], v.copy), load = made ? smooth((v.peel - 0.75) / 0.25) * (1 - v.hop) : 0;
    // the page comes down on the wires' last hold, and they go down with it, all along
    const low = fallen > 0 ? clamp((page(s.lo[2][0], s.lo[2][2]) - 0.05) / (s.lo[2][1] + 0.1)) : 1;
    const on = (which: 0 | 1, x: number, out: Vector3) => {
      const w = which ? L : U, p = wireAt(w, x), seg = x <= w[1][0] ? clamp((x - w[0][0]) / (w[1][0] - w[0][0])) : clamp((x - w[1][0]) / (w[2][0] - w[1][0])); let y = p[1] - Math.sin(seg * Math.PI) * (0.03 + slack * (which ? 0.5 : 1));
      if (which) y -= load * 0.07 * clamp(1 - Math.abs(x - cx) / 1.6); else y += (stuck ? jam.y * (x < kx ? clamp(1 - (kx - x) / 3.8) : clamp(1 - (x - kx) / Math.max(1.2, w[1][0] - kx))) : -0.06 * v.first * clamp(1 - Math.abs(x - rider) / 1.5)) * (1 - slack);
      const roof = page(x, p[2]) - 0.05; if (off < 1) y = mix(roof, y, off); y *= low; return out.set(x, Math.max(0.04, Math.min(y, roof)), p[2]);
    };
    o.upW.set((k, e) => on(0, mix(s.up[0][0], s.up[2][0], k), e)); o.loW.set((k, e) => on(1, mix(s.lo[0][0], s.lo[2][0], k), e)); o.stop.scale.y = clamp(open) * low;
    // the knot: before the telegram comes it is one loose bow in the wire
    on(0, kx, o.knot.position); o.knot.position.z += 0.02; o.knot.rotation.set(0, face(o.knot.position), jam.turn); o.knot.visible = v.open > 0.2; for (const { g, q: [x, y, r, sq, an, z, X_, Y_, R, SQ, AN] } of o.loops) { const e = jam.tight; g.position.set(mix(x, X_, e), mix(y, Y_, e), z); g.scale.set(mix(r, R, e), mix(r * sq, R * SQ, e), Math.min(mix(r, R, e), 0.16)); g.rotation.z = mix(an, AN, e); }
    const tug = stuck && t < T.still ? smooth((Math.hypot(jam.x, jam.y) - 0.34) / 0.14) : 0; o.strain.visible = tug > 0.02; o.strain.position.copy(o.knot.position); o.strain.position.z += 0.14; o.strain.rotation.y = o.knot.rotation.y; o.strain.scale.setScalar(k0 * (0.85 + 0.4 * tug)); o.strain.children.forEach((m) => { m.scale.y = tug * (1 + 0.12 * Math.sin(t * 75)); });

    // the first telegram: runs, jams, pulls twice, crumples, drops
    const A = o.first; on(0, stuck ? kx : rider, A.g.position); A.g.position.z += 0.1; A.g.visible = v.open > 0.35; A.g.rotation.set(0, face(A.g.position), stuck ? jam.swing : -0.2 * Math.sin(Math.PI * v.first)); this.bendPaper(A, stuck ? jam.sail : 0, 0);
    const crush = v.fold; A.paper.visible = crush < 0.62; A.paper.scale.set(1 - crush * 0.75, 1 - crush * 0.55, 1); A.paper.rotation.set(crush * 0.9, crush * 1.1, crush * 0.5); o.wad.visible = !A.paper.visible; o.wad.scale.setScalar(mix(1.6, 1.3, smooth((crush - 0.62) / 0.38))); o.shades.wad.visible = v.drop > 0.3; o.wad.rotation.z = -crush * 1.4 - v.drop * 1.6; const late = mix(1, 0.66, smooth((t - T.lift) / 0.4)); dim(A.paper.material as MeshBasicMaterial, late); dim(o.wad.material as MeshBasicMaterial, 0.85);
    A.clip.visible = true; o.wad.position.set(0, A.drop * 0.8, 0.02); A.clip.position.x = 0; if (v.drop > 0) { b.set(A.g.position.x + 0.15 * v.drop, mix(A.g.position.y + A.drop * 0.8, tw * 0.32, v.drop), A.g.position.z + 0.6 * v.drop); if (v.drop >= 1) { const u = v.roll, kick = smooth((t - T.poleDown) / (5 * F)), up = u < 0.62 ? Math.sin((u / 0.62) * Math.PI) * 0.3 : Math.sin(((u - 0.62) / 0.38) * Math.PI) * 0.07; b.set(s.knot + 0.15 + tw * (0.24 * u * (2 - u) - 0.24 * kick), tw * 0.32 + up * tw + (hop(t, T.poleDown, 5) * 0.32 + hop(t, T.poleDown + 5 * F, 3) * 0.07 + 0.1 * thump) * tw, wireAt(s.up, s.knot)[2] + 0.7); o.wad.rotation.z -= 1.3 * u * (2 - u) - 0.65 * kick + 0.15 * thump; } o.shades.wad.position.set(b.x + 0.06, 0.012, b.z + 0.02); o.shades.wad.scale.setScalar(clamp(1.3 - b.y * 0.3, 0.4, 1.1)); q.copy(A.g.quaternion).invert(); o.wad.position.copy(b.sub(A.g.position).applyQuaternion(q)); }

    // the desk and what is on it
    const K = o.desk; K.position.set(s.desk.at[0], s.desk.at[1] * mix(0.02, 1, open) - drop.give, s.desk.at[2]); K.scale.y = mix(0.03, 1, open); K.updateMatrixWorld(true); o.swing.rotation.y = drop.stamp * D;
    const shock = hop(t, T.poleDown + 0.5 * F, 4) + 0.25 * hop(t, T.poleDown + 4.5 * F, 2) + 0.8 * thump; o.wedge.position.set(drop.out, drop.jump + shock * 0.16, 0); o.wedge.rotation.z = (drop.rattle - shock * 7) * D; const rl = Math.max(0.05, o.reach - 1 - drop.out + 0.15); o.rod.scale.x = rl; o.rod.position.x = 1 + drop.out + rl / 2 - 0.03; o.rod.position.y = 0.24 - drop.give * 0.5 + shock * 0.025; /* a few strokes of ink where something happens: he pays, the blow, the letting go, the pole's landing */ const paid = hop(t, T.paid - F, 6), down = hop(t, T.poleDown - F, 7), hit = Math.max(paid, down, hop(t, T.counted - F, 7), hop(t, T.wedgeOut - 8 * F, 7)); o.crack.visible = hit > 0.05; if (paid > 0.05) o.crack.position.set(s.slot[0], 0.5, s.slot[1] + 0.3); else if (down > 0.05) o.crack.position.set(s.pole - 1.1, 0.42, POLE.z + 0.7); else o.crack.position.set(s.pole + 0.05 + drop.out * 0.4, 0.3, POLE.z + 0.62); o.crack.rotation.y = face(o.crack.position); o.crack.scale.setScalar(1.25 * k0); for (const m of o.crack.children) m.scale.y = hit * 1.3; o.wedge.visible = o.rod.visible = open > 0.6;

    // the copy: lies on the first one line for line, comes off its front, drops to the free wire, runs, flops onto the slope
    const C = o.copy; C.g.visible = made; o.mark.visible = story.copy === 'counted' && drop.stamp > 0.5 && t > T.counted; o.left.visible = v.hop > 0; C.clip.visible = v.hop === 0;
    if (made) {
      const e = v.peel, away = Math.sin(e * Math.PI); on(1, cx, a); a.z += 0.1; const yaw = face(a); C.g.rotation.set(0, yaw, v.copy > 0 ? -0.34 * Math.sin(2 * Math.PI * Math.min(v.copy, 1)) * (1 - 0.35 * v.copy) : swing(t - T.peeled, 0.12)); let sail = 0;
      if (e < 1) { C.g.position.lerpVectors(A.g.position, a, e); C.g.position.z += 0.004 + away * 0.4; C.g.quaternion.slerpQuaternions(A.g.quaternion, C.g.quaternion, smooth(e)); C.g.rotateX(away * 0.42); sail = mix(jam.sail, 0, e); this.bendPaper(C, sail, away * 0.55); }
      else { C.g.position.copy(a); this.bendPaper(C, -0.5 * Math.sin(2 * Math.PI * Math.min(v.copy, 1)) * (v.copy < 0.5 ? 1 : 0.6), 0); }
      if (v.hop > 0) {
        // thrown forward off the stop: its foot swings out and it lies down on its back, top edge last
        const h = v.hop; on(1, s.lo[2][0], a); a.z += 0.1; o.left.position.copy(a).add(b.set(0, -0.323 * tw * 0.27 * 0.968, 0.02)); o.left.rotation.set(0, face(a), 0.3 * Math.sin(h * 9) * (1 - h * 0.6)); const q0 = C.g.quaternion.clone(), m0 = b.set(0, C.drop, 0).applyQuaternion(q0).add(a).clone();
        const q1 = new Quaternion().setFromRotationMatrix(new Matrix4().extractRotation(o.bed.matrixWorld)), m1 = new Vector3(0, 0, 0.02).applyMatrix4(o.bed.matrixWorld); m1.y -= ground; C.g.quaternion.slerpQuaternions(q0, q1, smooth(h)); m0.lerp(m1, h); m0.y += Math.sin(Math.PI * Math.pow(h, 0.8)) * 0.32 * k0; C.g.position.copy(m0).sub(b.set(0, C.drop, 0).applyQuaternion(C.g.quaternion)); this.bendPaper(C, 0, 0.18 * Math.sin(h * Math.PI));
      }
    }
    // what he does: one token down the slot, then the ruler
    const [sx, sz] = s.slot, N = o.token, dn = v.token; N.visible = v.tokenIn > 0 && dn < 1; N.position.set(mix(sx + 1.4, sx, v.tokenIn), mix(3.2, 1.3, v.tokenIn), mix(-4.8, sz + 0.1, v.tokenIn)); N.position.y = mix(N.position.y, 0.4, dn); N.rotation.y = v.tokenIn * 6.28; o.till.position.y = shock * 0.07 + 0.05 * hop(t, T.paid + F, 4); o.till.scale.y = (1 - 0.2 * v.clink) * mix(0.02, 1, open); if (fallen > 0) o.till.scale.y = clamp((page(sx, sz - 0.3) - 0.04) / 0.5);
    on(1, x0, a); const rul = v.ruler, tip = x0 - tw * 0.52; o.ruler.visible = rul > 0.01; o.ruler.position.set(mix(tip - s.ruler - 2.4, tip - s.ruler * 0.99, Math.min(rul, 1)) + Math.max(0, rul - 1) * 1.1, a.y - s.hang - tw * 0.6 + (1 - Math.min(rul, 1)) * 0.4, a.z + 0.12); o.ruler.rotation.z = 0.08 + (rul - 1) * 0.35;
    // the city: pops up with the page, folds flat under it (paper is not solid: only the pole holds)
    this.cards.forEach((g, i) => { const own = clamp((v.open - g.late * 0.5) / (1 - g.late * 0.5), 0, 1.06), free = clamp((page(g.group.position.x, g.z) - 0.1) / g.height, 0, 1 - fallen ** 4), angle = Math.min(own * 90, Math.asin(Math.min(1, free)) / D); g.group.rotation.x = (angle - 90) * D; o.shades.cards[i].scale.y = Math.max(0.01, Math.sin(angle * D)); });
    // the paid clip: out of the box, up in an arc, onto the front of the stuck one; there the copy starts
    o.pay.visible = v.pay > 0 && t < T.lift; if (o.pay.visible) { const h = v.pay, e = h * (2 - h); o.pay.position.copy(A.clip.position).applyQuaternion(A.g.quaternion).add(A.g.position); o.pay.position.z += 0.06; b.set(sx, 0.5, sz + 0.12); o.pay.position.lerp(b, 1 - e); o.pay.position.y += Math.sin(Math.PI * e) * 0.35; o.pay.rotation.set(0, A.g.rotation.y * h, (1 - h) * (1 - h) * 9); o.pay.scale.setScalar(1 + 0.9 * Math.sin(Math.PI * h)); }
    o.shades.copy.visible = made && t > T.lift && v.hop === 0; o.shades.copy.position.set(C.g.position.x + 0.2, 0.012, C.g.position.z + 0.35); for (const m of [o.shades.desk, o.shades.till]) m.scale.y = Math.max(0.01, open);
    // Project the shadow along the floor until it meets the falling shaft.
    const dx = 0.49 * Math.cos(lean) - (POLE.h - 0.1) * Math.sin(lean), dz = 3.4 * Math.cos(lean);
    o.shades.pole.position.x = P.position.x + o.post.position.x * Math.cos(lean);
    o.shades.pole.scale.y = Math.hypot(dx, dz) * open; o.shades.pole.rotation.z = Math.atan2(dx, dz);
    for (const m of [...o.shades.cards, o.shades.pole, o.shades.desk, o.shades.till, o.shades.wad, o.shades.copy]) (m.material as MeshBasicMaterial).opacity = 0.2 * (1 - smooth(fallen));
    // the clerk: his gaze, his lids, and a brow that lifts at its inner end
    const E = o.face, ew = s.eye[2], out = 1 - v.eye, peek = v.peek * (this.tall ? 1 : 0.85);
    E.position.set(mix(s.eye[0] + out * 3 + v.lean * s.lean, s.peek, v.peek), mix(s.eye[1] - out * 1.2, 0.075 * ew, v.peek) + 0.87 * peek + Math.sin(t * 1.7) * 0.03 - ground, -10.6); o.iris.scale.setScalar(1 - 0.09 * v.wide); o.iris.position.set((-0.04 + v.lookX * (0.2 - 0.13 * peek)) * ew, (-0.092 + v.lookY * 0.05) * ew, -0.3); o.lid.position.set(-0.05 * ew, mix(0.19 + v.wide * 0.032, -0.066, v.blink) * ew, -0.2);
    const net = o.eye.geometry.attributes.position as BufferAttribute; for (let i = 0; i < net.count; i++) { const x = o.eyeRest[i * 3] / ew, y = o.eyeRest[i * 3 + 1] / ew, d = y + 0.0855; let up = d > 0 ? v.wide * 0.032 * smooth(d / 0.06) * (1 - smooth((d - 0.16) / 0.1)) : (v.glad * 0.03 - v.wide * 0.014) * smooth(-d / 0.06) * (1 - smooth((-d - 0.14) / 0.08)); up += v.brow * (0.046 - 0.05 * (x + 0.5)) * smooth((y - 0.12) / 0.08); net.setY(i, (y + up) * ew); } net.needsUpdate = true;
    this.r.render(this.inside, c);
  }
  /** What the every-frame check measures (scripts/book-check.mjs): real places in the picture just drawn, in units. */
  measure() {
    const o = this.o, tw = this.set_.tw, g = this.world.position.y, v = (m: Object3D, x: number, y: number, z: number) => m.localToWorld(new Vector3(x, y, z)), seal = v(o.copy.paper, SEAL[0] * tw, SEAL[1] * tw, 0), foot = v(o.swing.children[0], 0, 0, 0), axis = v(o.swing.children[0], 0, 1, 0).sub(foot), normal = v(o.copy.paper, 0, 0, 1).sub(v(o.copy.paper, 0, 0, 0));
    // the page over the pole: the smallest gap between the paper and any corner of the pole's head, shaft and foot
    let gap = 9; for (const m of o.post.children) { const geo = (m as Mesh).geometry; geo.computeBoundingBox(); const { min, max } = geo.boundingBox!; for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) { const p = v(m, x, y, z); gap = Math.min(gap, this.sheet.y(p.x, p.z) - p.y); } }
    let highest = -9, top = 0; for (const m of [o.swing, o.copy.g, o.bed]) m.traverse((c) => { const h = c as Mesh; if (!h.isMesh || !h.visible) return; const a = h.geometry.attributes.position; for (let i = 0; i < a.count; i += 3) { const p = v(h, a.getX(i), a.getY(i), a.getZ(i)), over = p.y - this.sheet.y(p.x, p.z); if (over > highest) { highest = over; top = p.z; } } });
    // the copy against the desk: how deep any point of the paper is inside the block, or through the lip
    let deep = 0; if (o.copy.g.visible) { const a = o.copy.paper.geometry.attributes.position, sl = this.set_.desk.slope * D, half = tw * 0.44, dep = half * Math.cos(sl), pin = (SEAL[0] + this.set_.arm) * tw; for (let i = 0; i < a.count; i++) { const p = o.desk.worldToLocal(v(o.copy.paper, a.getX(i), a.getY(i), a.getZ(i))); if (p.x < -tw * 0.62 || p.x > pin + tw * 0.13 || Math.abs(p.z) > dep || p.y < -this.set_.desk.at[1]) continue; deep = Math.max(deep, Math.min(-p.z * Math.tan(sl) - p.y, dep - Math.abs(p.z), p.x + tw * 0.62)); } }
    // the copy against the raised stamp
    let near = 9; if (o.copy.g.visible) { const a = o.copy.paper.geometry.attributes.position, R = tw * 0.212; for (let i = 0; i < a.count; i++) { const p = o.swing.children[0].worldToLocal(v(o.copy.paper, a.getX(i), a.getY(i), a.getZ(i))), r = Math.hypot(p.x, p.z), h = R * 2.9; near = Math.min(near, Math.hypot(Math.max(0, r - R), Math.max(0, -p.y, p.y - h))); } }
    const px = (p: Vector3) => { const n = p.project(this.camera); return [((n.x + 1) / 2) * this.w, ((1 - n.y) / 2) * this.h]; }, wide = (m: Mesh) => { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox!; const l = px(v(m, b.min.x, 0, 0)), r = px(v(m, b.max.x, 0, 0)); return { x: (l[0] + r[0]) / 2, y: (l[1] + r[1]) / 2, w: Math.hypot(r[0] - l[0], r[1] - l[1]) }; };
    return { seal: seal.distanceTo(foot), sideways: axis.normalize().angleTo(normal.normalize()) / D, stamp: o.swing.rotation.y / D, mark: o.mark.visible, copy: o.copy.g.visible, deep, near, gap, over: highest, overZ: top, lean: o.pole.rotation.z / D, out: o.wedge.position.x, edge: this.sheet.joints[8].y, ground: g, cam: this.camera.position.toArray(), px: { first: wide(o.first.paper.visible ? o.first.paper : o.wad), copy: wide(o.copy.paper), wedge: wide(o.wedge), knot: px(v(o.knot, 0, 0, 0)), poleTop: px(v(o.post, 0, POLE.h - 0.1, 0)), poleFoot: px(v(o.post, 0, 0, 0)), stamp: px(foot.clone()), seal: px(seal.clone()) } };
  }
  /** waits until the graphics card has really drawn all it was given */
  settle() { const g = this.r.getContext(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); }
  dispose() { this.r.dispose(); }
}
const swing = (t: number, a: number) => (t > 0 ? a * Math.exp(-5 * t) * Math.sin(t * 15) : 0);


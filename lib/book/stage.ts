// The stage: the book's file (its shut cover, its bones, its two baked clips) and the graphics card. The shut book is drawn here; the painted
// square inside it is inside.ts. It decides nothing about the story.
import { AnimationClip, AnimationMixer, Mesh, MeshBasicMaterial, MirroredRepeatWrapping, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer, type AnimationAction, type Bone, type Object3D, type Texture } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { INK, dim, ink } from './ink';
import { Inside, type Paints } from './inside';
import type { Score } from './score';
import { CLIP_FRAMES, COVER, F } from './timing';

export type Quality = 'high' | 'low';
const BASE = '/lab/book/', X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), clamp = (x: number, a = 0, b = 1) => Math.min(Math.max(x, a), b), mix = (a: number, b: number, t: number) => a + (b - a) * t, smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
/** the paintings each picture needs: only its own are fetched */
const OWN = { wide: { ground: 'ground-w', farther: 'far-w', sky: 'sky', beam: 'beam-w' }, tall: { ground: 'ground-t', farther: 'far-t', sky: 'sky-t' } };

export class Stage {
  readonly camera = new PerspectiveCamera(40, 1, 0.08, 70); private r: WebGLRenderer; private outside = new Scene(); inside!: Inside; private mixer!: AnimationMixer; private clips: Record<string, AnimationAction> = {}; private bones: Record<string, Bone> = {}; private rest: Record<string, Quaternion> = {};
  private tall = false; /** the book's own leaves, seen from outside */ private leaf!: MeshBasicMaterial; private shared!: Pick<Paints, 'parts' | 'page' | 'pole' | 'rope'>; private own: { wide?: Promise<Paints>; tall?: Promise<Paints> } = {}; private w = 1; private h = 1; private q = new Quaternion(); private up: number[] = []; private span: number[] = []; private low = new Float32Array(9);
  /** the shut book's height on screen, in CSS pixels, as the page's own CSS lays it out */ book = 600; readonly ready: Promise<void>;
  /** the front board's corners on screen, for the lettering that lies on it */ corners: [number, number][] = [];
  constructor(canvas: HTMLCanvasElement, public quality: Quality, file = 'book.glb') {
    this.r = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false }); this.r.setClearColor(INK.deep); this.ready = this.load(file);
  }
  private async picture(n: string): Promise<Texture> { const t = await new TextureLoader().loadAsync(`${BASE}${n}.webp`); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = MirroredRepeatWrapping; /* before it goes to the card, or it smears past its edge */ return t; }
  /** the paintings for this shape of picture, on the graphics card before they are ever shown */
  private paints(tall: boolean): Promise<Paints> { const k = tall ? 'tall' : 'wide'; return (this.own[k] ??= (async () => { const names = OWN[k] as Record<string, string>, got = await Promise.all(Object.entries(names).map(async ([n, f]) => [n, await this.picture(f)] as const)); for (const [, t] of got) this.r.initTexture(t); return { beam: null, ...this.shared, ...Object.fromEntries(got) } as Paints; })()); }
  private async load(file: string) {
    const gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), [g, cloth, parts, page, pole, rope] = await Promise.all([gl.loadAsync(BASE + file), ...['cloth', 'parts', 'page', 'pole', 'rope'].map((n) => this.picture(n))] as const) as [Awaited<ReturnType<GLTFLoader['loadAsync']>>, Texture, Texture, Texture, Texture, Texture];
    cloth.flipY = false; cloth.needsUpdate = true; this.shared = { parts, page, pole, rope };
    const tabs = [INK.brass, INK.sky, 0x175c39, INK.lit, INK.teal, INK.red], mats: Record<string, MeshBasicMaterial> = { cloth: ink(0xffffff, { map: cloth, fixed: true }), back: ink(INK.ox, { fixed: true }), paper: (this.leaf = ink(INK.leaf, { fixed: true })) }; tabs.forEach((c, i) => { mats['tab' + i] = ink(c, { fixed: true }); });
    const rig = g.scene;
    rig.traverse((o) => { if ((o as Bone).isBone) { this.bones[o.name] = o as Bone; /* the loader drops the dot: cover0..4, sheet0..7 */ } const m = o as Mesh; if (!m.isMesh) return; m.frustumCulled = false; m.material = mats[/^(front|spine)$/.test(o.name) ? 'cloth' : o.name] ?? mats.paper; });
    for (const n in this.bones) this.rest[n] = this.bones[n].quaternion.clone();
    const under = new Mesh(new PlaneGeometry(2.25, 2.78), ink(INK.ink, { fixed: true })); under.position.set(0.12, -0.12, -0.42); this.outside.add(rig, under); rig.getObjectByName('sheet')?.removeFromParent(); /* the page's bones stay; its painted paper hangs on them in inside.ts */
    this.mixer = new AnimationMixer(rig); for (const c of g.animations as AnimationClip[]) { /* each clip moves its own bones only, or the mixer would average the two */ c.tracks = c.tracks.filter((k) => /^cover/.test(k.name) === (c.name === 'Jolt')); const a = (this.clips[c.name] = this.mixer.clipAction(c)); a.play(); a.paused = true; }
    // how high each joint of the page hangs, and how far the baked fall brings it down
    const heights = (time: number) => { this.clips.PageFall.time = time; this.mixer.update(0); return this.joints(); }, end = heights((CLIP_FRAMES.tip + CLIP_FRAMES.fall + CLIP_FRAMES.thud) * F); this.up = heights(0); this.span = this.up.map((y, i) => Math.max(1e-3, y - end[i]));
    this.inside = new Inside(await this.paints(this.tall), this.tall); this.resize(this.w, this.h, this.book);
    // both places are drawn once now, so that no shader or picture is made in a moving frame
    this.r.compile(this.outside, this.camera); this.r.compile(this.inside.scene, this.inside.camera); for (const t of [cloth, parts, page, pole, rope]) this.r.initTexture(t);
  }
  /** the heights of the page's nine joints below its hinge */
  private joints(): number[] { this.outside.updateMatrixWorld(true); const a = new Vector3(), y = Array.from({ length: 8 }, (_, i) => a.setFromMatrixPosition(this.bones['sheet' + i].matrixWorld).y); y.push(a.set(0, 1.75, 0).applyMatrix4(this.bones.sheet7.matrixWorld).y); return y.map((v) => v - y[0]); }
  resize(w: number, h: number, book: number) {
    this.w = w; this.h = h; this.book = book; const max = this.quality === 'high' ? (Math.min(w, h) < 600 ? 2 : 1.5) : 1; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, max)); this.r.setSize(w, h, false);
    const tall = w / h < 0.85, turned = tall !== this.tall; this.tall = tall; this.inside?.size(w / h); if (turned && this.inside) this.paints(tall).then((p) => { if (this.tall !== tall || this.gone) return; this.inside.set(p, tall); this.again?.(); });
  }
  /** called when the other picture has arrived after the screen was turned */ again: (() => void) | null = null; private gone = false;
  lower() { if (this.quality === 'low') return; this.quality = 'low'; this.resize(this.w, this.h, this.book); }

  /** Draws the film at the score's time, bent by the visitor's press (added degrees for the board and the page). */
  draw(score: Score, press: { cover: number[]; sheet: number[] }, calm = false) {
    const { t, v } = score; this.clips.Jolt.time = score.jolt; this.clips.PageFall.time = score.fall; /* the mixer only writes what changed: what we added last time comes off first */ for (const [b, was] of this.bent) b.quaternion.copy(was); this.bent.clear(); this.mixer.update(0);
    // we are under the page, so a press lifts it (never down through its pole); the shut board has the paper behind it and gives little
    const give = mix(0.3, 1, smooth(score.jolt * 4)), open = v.open, bend = Math.sin(clamp(open) * Math.PI) * 5; for (let i = 0; i < 8; i++) { const add = -press.sheet[i] + (i ? -bend * [0, 0.1, 0.16, 0.2, 0.2, 0.18, 0.16, 0.1][i] : 0); this.turn('sheet' + i, X, add); } for (let i = 0; i < 5; i++) this.turn('cover' + i, Y, -press.cover[i] * give);
    if (t < 0) { this.drawOutside(t, v.push); return; }
    const y = this.joints(); for (let i = 0; i < 9; i++) { const k = i / 8, j = Math.max(i, 1); this.low[i] = k * clamp((this.up[j] - y[j]) / this.span[j] + (1 - open) * 0.98, -0.3, 1); }
    this.inside.pose(score, this.low, clamp((score.fall / F - CLIP_FRAMES.tip) / CLIP_FRAMES.fall), calm); this.r.render(this.inside.scene, this.inside.camera);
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
  measure() { return this.inside.measure(); }
  /** waits until the graphics card has really drawn all it was given */
  settle() { const g = this.r.getContext(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); }
  dispose() { this.gone = true; this.r.dispose(); }
}

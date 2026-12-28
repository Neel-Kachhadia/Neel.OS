// Painted things: a cut-out from the sheet, a letter whose paper bends, a wire. All of them are Neel's paintings on simple shapes; code only
// moves them. Nothing here is lit: the light is in the paint. `Dims` holds every ink that must go dark together when the page comes down.
import { BackSide, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3, type Texture } from 'three';
import { AT, SHEET, type Part } from './atlas';

export class Dims { private all: [MeshBasicMaterial, Color, number][] = []; add(m: MeshBasicMaterial, share = 1) { this.all.push([m, m.color.clone(), share]); return m; } to(d: number) { for (const [m, c, k] of this.all) m.color.copy(c).multiplyScalar(1 - d * k); } clear() { this.all = []; } }
/** a box on the sheet as u0, v0, u1, v1 (v up) */
export const uvOf = (p: Part, flip = false, box?: readonly number[]): [number, number, number, number] => { const [X, Y] = AT[p], [x, y, w, h] = box ?? [0, 0, AT[p][2], AT[p][3]], a = (X + x) / SHEET[0], b = (X + x + w) / SHEET[0]; return [flip ? b : a, 1 - (Y + y + h) / SHEET[1], flip ? a : b, 1 - (Y + y) / SHEET[1]]; };
export function cutout(map: Texture, order: number, color = 0xffffff): MeshBasicMaterial { const m = new MeshBasicMaterial({ map, color, transparent: true, depthWrite: false, side: DoubleSide }); m.userData.order = order; return m; }
/** a flat part, `w` wide, its anchor (0..1 from the left and from the bottom) at the origin */
export function sprite(m: MeshBasicMaterial, p: Part, w: number, ax = 0.5, ay = 0, o: { flip?: boolean; box?: readonly number[]; order?: number } = {}): Mesh<PlaneGeometry, MeshBasicMaterial> {
  const [pw, ph] = o.box ? [o.box[2], o.box[3]] : [AT[p][2], AT[p][3]], h = (w * ph) / pw, g = new PlaneGeometry(w, h).translate((0.5 - ax) * w, (0.5 - ay) * h, 0), [u0, v0, u1, v1] = uvOf(p, o.flip, o.box), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + (u1 - u0) * uv.getX(i), v0 + (v1 - v0) * uv.getY(i)); const mesh = new Mesh(g, m); mesh.renderOrder = o.order ?? (m.userData.order as number); return mesh;
}

/** A sheet of paper given by where its points lie. `net` says where point (u, v) of the paper is on its own painting, in that painting's pixels
 *  (v down); lay() puts the same point into the world. A painted pose and a bent one share one shape, so one turns into the other. */
export class Paper extends Mesh<BufferGeometry, MeshBasicMaterial> {
  private n: number; private k: number; private out: number;
  constructor(m: MeshBasicMaterial, part: Part, order: number, net?: (u: number, v: number, o: Vector3) => void, n = 14, k = 10, /** the shape reaches this far past the paper's corners */ out = 0.012) {
    const g = new BufferGeometry(), c = (n + 1) * (k + 1), uv = new Float32Array(c * 2), ix: number[] = [], [X, Y, W, H] = AT[part], p = new Vector3(), lim = (x: number, a: number) => Math.min(Math.max(x, -7), a + 7);
    for (let j = 0; j <= k; j++) for (let i = 0; i <= n; i++) { const q = j * (n + 1) + i, u = -out + (i / n) * (1 + 2 * out), v = -out + (j / k) * (1 + 2 * out); if (net) net(u, v, p); else p.set(u * W, v * H, 0); uv[q * 2] = (X + lim(p.x, W)) / SHEET[0]; uv[q * 2 + 1] = 1 - (Y + lim(p.y, H)) / SHEET[1]; if (i < n && j < k) ix.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); }
    g.setAttribute('position', new BufferAttribute(new Float32Array(c * 3), 3)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(ix); super(g, m); this.n = n; this.k = k; this.out = out; this.renderOrder = order; this.frustumCulled = false;
  }
  lay(at: (u: number, v: number, o: Vector3) => void) { const a = this.geometry.attributes.position as BufferAttribute, p = V0; for (let j = 0; j <= this.k; j++) for (let i = 0; i <= this.n; i++) { at(-this.out + (i / this.n) * (1 + 2 * this.out), -this.out + (j / this.k) * (1 + 2 * this.out), p); a.setXYZ(j * (this.n + 1) + i, p.x, p.y, p.z); } a.needsUpdate = true; }
}
const V0 = new Vector3();

/** A wire through a few points: a round rope with an ink line round it. */
export class Rope {
  readonly meshes: Mesh[]; readonly curve = new CatmullRomCurve3([new Vector3(), new Vector3()], false, 'centripetal'); private a = new Vector3(); private d = new Vector3(); private s = new Vector3(); private t = new Vector3();
  constructor(m: MeshBasicMaterial, line: MeshBasicMaterial, private r: number, private N = 72, private R = 7) {
    line.side = BackSide; this.meshes = [m, line].map((mat, i) => { const g = new BufferGeometry(), c = (N + 1) * (R + 1), uv = new Float32Array(c * 2), ix: number[] = []; for (let j = 0; j <= N; j++) for (let k = 0; k <= R; k++) { const q = j * (R + 1) + k; uv[q * 2] = (j / N) * 3; uv[q * 2 + 1] = k / R; if (j < N && k < R) ix.push(q, q + 1, q + R + 1, q + 1, q + R + 2, q + R + 1); } g.setAttribute('position', new BufferAttribute(new Float32Array(c * 3), 3)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(ix); const mesh = new Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = i ? 0 : 1; return mesh; });
  }
  /** `bound` may move a point, to keep it under the page */
  lay(points: Vector3[], bound?: (p: Vector3) => void) {
    this.curve.points = points; const { a, d, s, t, N, R } = this, at = this.meshes.map((m) => m.geometry.attributes.position as BufferAttribute), pts: number[] = [];
    for (let j = 0; j <= N; j++) { this.curve.getPoint(j / N, a); bound?.(a); pts.push(a.x, a.y, a.z); }
    for (let j = 0; j <= N; j++) { const p = Math.max(0, j - 1) * 3, q = Math.min(N, j + 1) * 3; a.set(pts[j * 3], pts[j * 3 + 1], pts[j * 3 + 2]); d.set(pts[q] - pts[p], pts[q + 1] - pts[p + 1], pts[q + 2] - pts[p + 2]).normalize(); s.set(d.y, -d.x, 0).normalize(); t.crossVectors(d, s); for (let k = 0; k <= R; k++) { const w = (k / R) * Math.PI * 2, c = Math.cos(w), n = Math.sin(w), i = j * (R + 1) + k; for (let e = 0; e < 2; e++) { const r = this.r * (e ? 1.5 : 1); at[e].setXYZ(i, a.x + (s.x * c + t.x * n) * r, a.y + (s.y * c + t.y * n) * r, a.z + (s.z * c + t.z * n) * r); } } }
    for (const x of at) x.needsUpdate = true;
  }
}

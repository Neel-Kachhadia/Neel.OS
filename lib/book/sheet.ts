// The page as a sheet of paper. Blender's clip moves its eight bones; this lays the paper over them and gives it what bones can't: it is
// draped over its one pole while that stands, and when it falls one corner goes a little first and the middle comes last.
import { BufferAttribute, BufferGeometry, Mesh, Vector3, type MeshBasicMaterial } from 'three';
const NX = 28, NZ = 44, LEFT = -22, RIGHT = 20, REST = Math.sin((7.4 * Math.PI) / 180) * 14;
const clamp = (x: number, a = 0, b = 1) => Math.min(Math.max(x, a), b);
export class Sheet extends Mesh<BufferGeometry, MeshBasicMaterial> {
  /** joints of the bones, hinge first */ readonly joints: Vector3[] = Array.from({ length: 9 }, () => new Vector3());
  private rows = new Float32Array((NZ + 1) * 2); private px = 0; private drape = 1; private lead = 0; private low = 0; private ajar = 0; private ripple = 0; private twist = 0;
  constructor(m: MeshBasicMaterial) {
    const g = new BufferGeometry(), n = (NX + 1) * (NZ + 2), uv = new Float32Array(n * 2), ix: number[] = [];
    for (let j = 0; j <= NZ + 1; j++) for (let i = 0; i <= NX; i++) { const k = j * (NX + 1) + i; uv[k * 2] = i / NX; uv[k * 2 + 1] = j > NZ ? 1.02 : j / NZ; if (j <= NZ && i < NX) ix.push(k, k + NX + 1, k + NX + 2, k, k + NX + 2, k + 1); }
    g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(ix); super(g, m); this.frustumCulled = false;
  }
  /** pole: where it stands (x); fall: 0 up .. 1 down; ground: the floor's height now */
  lay(pole: number, open: number, fall: number, ground: number, ajar = 0, /** frames since contact */ ripple = 0) {
    this.ajar = ajar; this.ripple = ripple; this.twist = fall ** 4 * (1 - clamp(ripple / 2)) ** 2;
    this.px = pole; this.drape = open * (1 - clamp(fall * 1.6)); this.lead = fall > 0 && fall < 1 ? Math.sin(Math.PI * Math.pow(fall, 0.8)) : 0; this.low = ground; const J = this.joints, r = this.rows;
    // a smooth curve through the joints (Catmull-Rom)
    for (let j = 0; j <= NZ; j++) { const v = (j / NZ) * 8, i = Math.min(7, Math.floor(v)), t = v - i, a = J[Math.max(0, i - 1)], b = J[i], c = J[i + 1], d = J[Math.min(8, i + 2)], q = (e: number, f: number, g: number, h: number) => 0.5 * (2 * f + (g - e) * t + (2 * e - 5 * f + 4 * g - h) * t * t + (3 * f - e - 3 * g + h) * t * t * t); r[j * 2] = q(a.y, b.y, c.y, d.y); r[j * 2 + 1] = q(a.z, b.z, c.z, d.z); }
    const p = this.geometry.attributes.position as BufferAttribute; let k = 0;
    for (let j = 0; j <= NZ + 1; j++) { const row = Math.min(j, NZ), v = row / NZ; for (let i = 0; i <= NX; i++) { const x = LEFT + ((RIGHT - LEFT) * i) / NX; p.setXYZ(k++, x, this.bow(x, v, r[row * 2]) - (j > NZ ? 0.075 : 0), r[row * 2 + 1] + (j > NZ ? 0.004 : 0)); } } p.needsUpdate = true;
  }
  /** what the paper does across its width: v 0 at the hinge, 1 at the free edge */
  private bow(x: number, v: number, y: number): number {
    const d = x - this.px, far = clamp(Math.abs(d) / 11), w = v * Math.sqrt(v), left = clamp(-d / 12), right = clamp(d / 12);
    y -= this.drape * w * 0.62 * far * far * (3 - 2 * far) + this.lead * w * (0.95 * left * left * (3 - 2 * left) - 0.4 * right * right);
    // The left corner hits first. The lip flattens, then a buckle runs out from the contact.
    const lag = clamp((d + 5) / 11), age = Math.max(0, this.ripple - Math.abs(d + 3) * 0.32);
    const buckle = 0.55 * Math.exp(-0.38 * age) * Math.sin(1.65 * age);
    const lip = this.twist * (0.58 * lag * lag - 0.1) + buckle;
    const base = Math.max(y, this.low + 2 - REST * v - 0.02);
    return Math.max(this.low + 0.09, base + v ** 6 * lip) + this.ajar * v * (1 + 0.25 * Math.cos(d * 0.35));
  }
  /** the paper's height over a point of the floor */
  y(x: number, z: number): number { const r = this.rows; let j = 0; while (j < NZ - 1 && r[(j + 1) * 2 + 1] > z) j++; const z0 = r[j * 2 + 1], z1 = r[(j + 1) * 2 + 1], k = clamp((z - z0) / (z1 - z0 || 1)); return this.bow(x, (j + k) / NZ, r[j * 2] + (r[(j + 1) * 2] - r[j * 2]) * k); }
}

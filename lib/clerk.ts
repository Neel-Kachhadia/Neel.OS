// A clerk behind his counter, seen from the front: head, shoulders, both arms and his hands lying on the counter. Same flat cut shapes
// and the same light (from the left) as the rooms' big people (lib/actor.ts). Units: 1 is from the counter to the crown of his head.
import { cut, dark, type XY } from './actor';

export type ClerkDress = { skin: string; coat: string; shirt?: string; tie?: string; hair?: string; cap?: string; tash?: boolean; specs?: boolean; eyeshade?: string };
/** (X, Y): the middle of him at the counter's edge, h px from there to his crown. look: -1 to his right (our left), 1 to our right; nod: 0
 *  straight, 1 down at the counter; hands: where they lie (u, v), ours left and right. */
export function clerk(x: CanvasRenderingContext2D, X: number, Y: number, h: number, d: ClerkDress, o: { look?: number; nod?: number; t?: number; left?: XY; right?: XY } = {}) {
  const lk = o.look ?? 0, nd = (o.nod ?? 0) * 0.03, br = Math.sin((o.t ?? 0) * 1.6) * 0.004, S = ([u, v]: XY): XY => [X + u * h, Y - v * h], poly = (q: XY[], c: string) => cut(x, q.map(S), c);
  const limb = (a: XY, b: XY, wa: number, wb: number, c: string) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L / 2, ny = (b[0] - a[0]) / L / 2; poly([[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]], c); };
  const coat2 = dark(d.coat, 0.34), skin2 = dark(d.skin, 0.28), shirt = d.shirt ?? '#E9ECE0', hair = d.hair ?? '#16302B', s = 0.53 + br;
  // the trunk, its shaded side, the lapels over the shirt
  poly([[-0.3, 0], [-0.37, 0.28], [-0.36, 0.42], [-0.2, s - 0.005], [-0.08, s + 0.03], [0.08, s + 0.03], [0.2, s - 0.005], [0.36, 0.42], [0.37, 0.28], [0.3, 0]], d.coat);
  poly([[0.08, s + 0.03], [0.2, s - 0.005], [0.36, 0.42], [0.37, 0.28], [0.3, 0], [0.13, 0], [0.17, 0.3]], coat2);
  poly([[-0.085, s + 0.035], [0.085, s + 0.035], [0.02, 0.2], [-0.01, 0.2]], shirt); if (d.tie) poly([[-0.025, s], [0.025, s], [0.035, 0.28], [0.005, 0.21], [-0.022, 0.28]], d.tie);
  poly([[-0.085, s + 0.04], [-0.15, s + 0.01], [-0.125, 0.4], [-0.005, 0.19]], dark(d.coat, 0.18)); poly([[0.085, s + 0.04], [0.15, s + 0.01], [0.125, 0.4], [0.01, 0.19]], dark(d.coat, 0.46));
  // both arms: down from the shoulder, along the counter, the hand flat on it
  for (const [f, to] of [[-1, o.left ?? [-0.15, 0.03]], [1, o.right ?? [0.17, 0.03]]] as [number, XY][]) {
    const sh: XY = [f * 0.335, 0.4 + br], el: XY = [f * 0.43, 0.1], c = f < 0 ? d.coat : coat2, w: XY = [to[0] + f * 0.075, to[1] + 0.015];
    limb(sh, el, 0.17, 0.14, c); poly([[sh[0] - 0.08, sh[1]], [sh[0] - 0.05, sh[1] + 0.075], [sh[0] + 0.03, sh[1] + 0.085], [sh[0] + 0.085, sh[1] + 0.01]], c); limb([el[0] - f * 0.005, 0.07], w, 0.135, 0.1, c); limb([el[0], 0.025], [w[0], w[1] - 0.035], 0.04, 0.022, dark(d.coat, f < 0 ? 0.34 : 0.55));
    limb([w[0] + f * 0.012, w[1]], [w[0] - f * 0.014, w[1]], 0.1, 0.092, f < 0 ? shirt : dark(shirt, 0.2)); const k = f < 0 ? d.skin : dark(d.skin, 0.12), q = (a: number, b: number): XY => [w[0] - f * a, w[1] + b];
    poly([q(0.012, 0.036), q(0.075, 0.034), q(0.092, 0.004), q(0.084, -0.03), q(0.012, -0.034)], k); for (let i = 0; i < 4; i++) limb(q(0.078, 0.022 - i * 0.017), q([0.118, 0.13, 0.126, 0.112][i], 0.012 - i * 0.017), 0.0155, 0.012, i % 2 ? dark(d.skin, 0.2) : k); limb(q(0.03, 0.03), q(0.07, 0.052), 0.02, 0.014, skin2);
  }
  // the head: neck, face, its shaded side, ears, hair, brows, eyes, nose, moustache
  const K = (u: number, v: number): XY => [u + lk * 0.012, v - nd + br], a = lk * 0.032, e = -nd * 0.6;
  poly([[-0.07, s], [0.07, s], [0.062, 0.63], [-0.062, 0.63]], skin2); for (const f of [-1, 1]) poly([K(f * 0.122, 0.8), K(f * 0.152, 0.805), K(f * 0.148, 0.745), K(f * 0.122, 0.73)], f < 0 ? d.skin : skin2);
  poly([K(-0.128, 0.86), K(-0.13, 0.74), K(-0.108, 0.655), K(-0.05, 0.602), K(0.05, 0.602), K(0.108, 0.655), K(0.13, 0.74), K(0.128, 0.86), K(0.08, 0.95), K(-0.08, 0.95)], d.skin);
  poly([K(0.05 + a, 0.602), K(0.108, 0.655), K(0.13, 0.74), K(0.128, 0.86), K(0.08, 0.95), K(0.07 + a, 0.86), K(0.085 + a, 0.72)], skin2);
  if (d.cap) { poly([K(-0.134, 0.87), K(-0.137, 0.8), K(-0.115, 0.82), K(-0.1, 0.88)], hair); poly([K(0.134, 0.87), K(0.137, 0.8), K(0.115, 0.82), K(0.1, 0.88)], hair); poly([K(-0.142, 0.872), K(-0.118, 0.985), K(-0.02, 1.01), K(0.11, 0.99), K(0.142, 0.872), K(0, 0.892)], d.cap); poly([K(0.04, 1.005), K(0.11, 0.99), K(0.142, 0.872), K(0.06, 0.886)], dark(d.cap, 0.3)); }
  else { poly([K(-0.135, 0.79), K(-0.14, 0.9), K(-0.09, 0.98), K(0.02, 1), K(0.1, 0.975), K(0.14, 0.9), K(0.135, 0.79), K(0.112, 0.87), K(0.05, 0.9), K(-0.07, 0.885), K(-0.112, 0.86)], hair); poly([K(-0.07, 0.95), K(0.01, 0.975), K(0.05, 0.955), K(-0.03, 0.935)], '#2B4640'); }
  if (d.eyeshade) poly([K(-0.15, 0.878), K(0.15, 0.878), K(0.175, 0.82), K(0, 0.8), K(-0.175, 0.82)], d.eyeshade);
  for (const f of [-1, 1]) { const u = f * 0.056 + a; limb(K(u - 0.03, 0.816 + e - (f > 0 ? 0 : 0.004)), K(u + 0.03, 0.812 + e), 0.013, 0.011, hair); poly([K(u - 0.022, 0.782 + e), K(u, 0.793 + e), K(u + 0.022, 0.782 + e), K(u, 0.771 + e)], '#E9ECE0'); poly([K(u - 0.01 + a * 0.3, 0.792 + e), K(u + 0.01 + a * 0.3, 0.792 + e), K(u + 0.009 + a * 0.3, 0.77 + e), K(u - 0.009 + a * 0.3, 0.77 + e)], '#13231C'); if (d.specs) { x.strokeStyle = '#13231C'; x.lineWidth = Math.max(1, 0.011 * h); x.beginPath(); const [cx, cy] = S(K(u, 0.781 + e)); x.arc(cx, cy, 0.038 * h, 0, 7); x.stroke(); } }
  if (d.specs) limb(K(a - 0.018, 0.785 + e), K(a + 0.018, 0.785 + e), 0.01, 0.01, '#13231C');
  poly([K(a * 1.2 - 0.008, 0.785 + e), K(a * 1.3 + 0.03, 0.712 + e), K(a * 1.3 - 0.022, 0.706 + e)], skin2); if (d.tash) poly([K(a - 0.062, 0.672 + e), K(a, 0.7 + e), K(a + 0.062, 0.672 + e), K(a + 0.044, 0.658 + e), K(a, 0.676 + e), K(a - 0.044, 0.658 + e)], hair); limb(K(a - 0.03, 0.645 + e), K(a + 0.03, 0.645 + e), 0.009, 0.009, dark(d.skin, 0.6));
}

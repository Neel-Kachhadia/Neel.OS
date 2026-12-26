// The cards of the pop-up, in grey for now (tram, fountain, buildings, pole, desk). A card is a few flat shapes on one folding hinge.
import { BoxGeometry, Group, Mesh, PlaneGeometry, Shape, ShapeGeometry, type Texture } from 'three';
import { INK, ink } from './ink';
type P = [number, number];
export type Card = { group: Group; z: number; height: number; /** 0..1, how late it pops up */ late: number };
const shape = (p: P[]) => { const s = new Shape(); p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
export const rect = (x: number, y: number, w: number, h: number): P[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const arch = (x: number, y: number, w: number, h: number): P[] => { const o: P[] = [[x, y], [x + w, y], [x + w, y + h - w / 2]]; for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI; o.push([x + w / 2 + (Math.cos(a) * w) / 2, y + h - w / 2 + (Math.sin(a) * w) / 2]); } o.push([x, y + h - w / 2]); return o; };
const disc = (x: number, y: number, r: number): P[] => Array.from({ length: 24 }, (_, i) => [x + Math.cos((i / 24) * 6.2832) * r, y + Math.sin((i / 24) * 6.2832) * r]);
function card(x: number, z: number, height: number, late: number, parts: [number, P[][]][]): Card {
  const group = new Group(); group.position.set(x, 0, z);
  parts.forEach(([c, ps], i) => { const m = new Mesh(new ShapeGeometry(ps.map(shape)), ink(c)); m.position.z = i * 0.02; group.add(m); }); return { group, z, height, late };
}
const windows = (x: number, y: number, nx: number, ny: number, dx: number, dy: number, w: number, h: number) => Array.from({ length: nx * ny }, (_, i) => arch(x + (i % nx) * dx, y + Math.floor(i / nx) * dy, w, h));

/** Flora Fountain: basin, two bowls, the goddess on top. A double-decker tram. Two arcades and a clock tower behind. */
export function city(tall: boolean): Card[] {
  const f = tall ? 0.62 : 1, fx = tall ? 0.02 : -4.7 /* never under the telegram: there it looked like the stand it rests on */, tx = tall ? 1.35 : 3.3;
  const fountain = card(fx, -3.2, 2.55 * f, 0.25, [
    [INK.g4, [[[-1.25, 0], [1.25, 0], [1.1, 0.34], [-1.1, 0.34]], [[-0.45, 0.3], [0.45, 0.3], [0.24, 0.95], [-0.24, 0.95]], [[-0.8, 1.02], [0.8, 1.02], [0.4, 0.86], [-0.4, 0.86]], [[-0.18, 1], [0.18, 1], [0.13, 1.5], [-0.13, 1.5]], [[-0.46, 1.58], [0.46, 1.58], [0.22, 1.44], [-0.22, 1.44]], [[-0.17, 1.55], [0.2, 1.55], [0.12, 1.95], [0.17, 2.2], [-0.12, 2.2], [-0.1, 1.95]], disc(0.02, 2.36, 0.13), [[0.12, 2.12], [0.42, 2.38], [0.38, 2.45], [0.08, 2.22]]]],
    [INK.g2, [rect(-1.08, 0.1, 1.5, 0.12), [[-0.3, 0.36], [0.02, 0.36], [0.02, 0.86], [-0.17, 0.86]], rect(-0.66, 0.96, 0.8, 0.05), rect(-0.1, 1.6, 0.1, 0.5)]]]);
  fountain.group.scale.setScalar(f);
  const g = tall ? 0.6 : 1, tram = card(tx, -4.3, 2.3 * g, 0.4, [
    [INK.g4, [rect(-1.55, 0.2, 3.1, 1.98), rect(-1.7, 0.2, 3.4, 0.16), rect(-1.62, 2.14, 3.24, 0.12), disc(-0.95, 0.17, 0.17), disc(0.95, 0.17, 0.17), rect(-0.05, 2.2, 0.06, 0.16)]],
    [INK.g1, [...Array.from({ length: 6 }, (_, i) => rect(-1.4 + i * 0.48, 1.42, 0.38, 0.5)), ...Array.from({ length: 6 }, (_, i) => rect(-1.4 + i * 0.48, 0.62, 0.38, 0.44))]], [INK.g3, [rect(-1.55, 1.14, 3.1, 0.2)]]]);
  tram.group.scale.setScalar(g);
  const h = tall ? 0.7 : 1, left = card(tall ? -2.7 : -7.2, -5.2, 3.3 * h, 0, [[INK.g3, [rect(-2.6, 0, 5.2, 2.5), [[-2.7, 2.5], [2.7, 2.5], [2.5, 2.68], [-2.5, 2.68]], [[-0.7, 2.6], [0.7, 2.6], [0, 3.2]]]], [INK.g4, [...windows(-2.35, 0, 6, 1, 0.8, 1, 0.56, 1.05), ...windows(-2.2, 1.4, 6, 1, 0.8, 1, 0.34, 0.75)]]]);
  left.group.scale.setScalar(h);
  const right = card(tall ? 2.9 : 7.4, -5.4, 4.05 * h, 0.1, [[INK.g3, [rect(-1.9, 0, 4.6, 2.3), rect(-1.6, 2.2, 1.05, 1.35), [[-1.7, 3.5], [-0.45, 3.5], [-1.07, 4.05]]]], [INK.g4, [...windows(-1.7, 0, 6, 1, 0.74, 1, 0.5, 1), ...windows(-1.6, 1.25, 6, 1, 0.74, 1, 0.32, 0.7)]], [INK.g1, [disc(-1.07, 2.95, 0.33)]], [INK.g4, [rect(-1.09, 2.93, 0.04, 0.26), rect(-1.09, 2.93, 0.2, 0.04)]]]);
  right.group.scale.setScalar(h); return [left, right, tram, fountain];
}

/** One picture cut out of the prop sheet, its size in units by width. (x, y, w, h in the 1024 sheet) */
const AT = { telegram: [21, 4, 418, 292], wad: [475, 4, 289, 292], iris: [6, 314, 318, 322], token: [349, 314, 311, 322], stamp: [6, 664, 627, 352], ruler: [656, 725, 358, 59], mark: [694, 314, 322, 322] } as const;
export function prop(name: keyof typeof AT, map: Texture, width: number, o: { flip?: boolean; takes?: number; fixed?: boolean; bend?: boolean } = {}): Mesh<PlaneGeometry> {
  const [x, y, w, h] = AT[name], g = new PlaneGeometry(width, (width * h) / w, o.bend ? 8 : 1, o.bend ? 6 : 1), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const u = o.flip ? 1 - uv.getX(i) : uv.getX(i); uv.setXY(i, (x + u * w) / 1024, 1 - (y + (1 - uv.getY(i)) * h) / 1024); }
  return new Mesh(g, ink(0xffffff, { map, clear: true, takes: o.takes, fixed: o.fixed }));
}
export const box = (w: number, h: number, d: number, c: number, x = 0, y = 0, z = 0) => { const m = new Mesh(new BoxGeometry(w, h, d), ink(c)); m.position.set(x, y, z); return m; };

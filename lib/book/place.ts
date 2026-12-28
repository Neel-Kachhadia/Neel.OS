// Where things stand inside the book, for the wide picture and for the phone's tall one. Each has its own painting: F, CX, HY and H are that
// painter's eye (focal length, middle and horizon in pixels of the picture, and the eye's height in units). A thing is given by its pixels in
// the painting; its foot on the street tells how far away it stands, so the first view matches the painting and the camera can still move.
// x right, y up, z towards us; the street is y 0.
export type Vec = [number, number, number];
export type Place = {
  F: number; CX: number; HY: number; H: number; /** the picture's size */ w: number; h: number;
  /** left, right, foot */ tram: Vec; fountain: Vec; man: Vec; lady: Vec; /** x, y, z of her waist and her width */ woman: [number, number, number, number]; /** more people, far off: who, left, right, foot */ far: ['man' | 'lady', number, number, number][];
  /** the clerk: middle of his head's picture, pixels of the painting per pixel of his picture, distance */ face: [number, number, number, number];
  /** pole: middle (px), distance, height, half width */ pole: [number, number, number, number]; /** the page's far edge falls by this much per unit to the right; the hinge's height */ slope: number; hinge: number;
  /** the wires: left end [px, py, d], the height of the bolts, right end; how far along the knot sits */ upL: Vec; upR: Vec | null; bolt: number; knot: number; loL: Vec; /** null: the free wire goes straight to the tray */ boltLo: number | null;
  /** telegram's width */ tw: number; /** tray: middle of its front edge (px), distance, units per pixel of its picture; the press's foot at its right (-1) or left (1) */ tray: [number, number, number]; hand: 1 | -1;
  /** the end: where his eyes look in under the page: the middle between them (px), and pixels of the painting per pixel of his picture */ peek: [number, number];
  /** where the wedge comes to rest */ wedgeTo: Vec; /** the paper ball's, too */ ballTo: Vec;
};
/** someone in the crowd: who, the middle and the foot in pixels; how big follows from how far away the foot is */
const crowd = (HY: number, size: number, ...who: ['m' | 'l', number, number][]): Place['far'] => who.map(([p, x, foot]) => { const w = (foot - HY) * 1.23 * size * (p === 'm' ? 0.327 : 0.297) / 2; return [p === 'm' ? 'man' : 'lady', x - w, x + w, foot]; });
export const WIDE: Place = {
  F: 900, CX: 728, HY: 524, H: 1.6, w: 1044, h: 652,
  tram: [890, 1158, 604], fountain: [338, 494, 606], man: [527, 569, 628], lady: [593, 626, 600], woman: [-3.7, -0.72, -7, 2.15], far: crowd(524, 1, ['m', 722, 547], ['m', 668, 549], ['l', 768, 549], ['m', 792, 548], ['m', 735, 551], ['m', 681, 551], ['l', 657, 554], ['m', 782, 554], ['m', 642, 557], ['l', 746, 558], ['m', 708, 562], ['l', 858, 563], ['m', 876, 567], ['m', 306, 568], ['l', 1182, 572], ['m', 1200, 575], ['m', 580, 576], ['m', 672, 580], ['l', 696, 577], ['m', 322, 584], ['m', 1236, 588], ['l', 1262, 584]),
  face: [390, 254, 0.46, 40], pole: [815, 13.4, 6.72, 0.36], slope: 0.172, hinge: 9.6,
  upL: [-260, 72, 10.5], upR: [1420, 322, 15.5], bolt: 5.14, knot: 0.865, loL: [-260, 398, 10.5], boltLo: 3.3,
  tw: 2.6, tray: [1070, 8, 0.0046], hand: -1, peek: [668, 0.5], wedgeTo: [2.5, 0, -10.6], ballTo: [-3.35, 0, -11.2],
};
export const TALL: Place = {
  F: 1600, CX: 431, HY: 1320, H: 1.6, w: 842, h: 1823,
  tram: [418, 633, 1392], fountain: [42, 305, 1410], man: [297, 355, 1513], lady: [370, 420, 1498], woman: [-1.12, -0.62, -5.9, 1.3], far: crowd(1320, 0.95, ['m', 372, 1344], ['m', 388, 1343], ['m', 652, 1344], ['m', 318, 1346], ['l', 402, 1347], ['m', 336, 1351], ['l', 356, 1350], ['l', 645, 1352], ['m', 706, 1352], ['m', 671, 1359], ['m', 402, 1361], ['l', 724, 1362], ['m', 385, 1376], ['m', 346, 1384], ['m', 700, 1392]),
  face: [323, 586, 0.77, 40], pole: [768, 11.9, 8.82, 0.27], slope: 0.175, hinge: 13,
  upL: [-150, 838, 9.6], upR: null, bolt: 4.65, knot: 0.66, loL: [-160, 1108, 11.4], boltLo: 2.72,
  tw: 2.6, tray: [540, 6.17, 0.00312], hand: -1, peek: [376, 0.56], wedgeTo: [2.05, 0, -8.9], ballTo: [-1.8, 0, -10.2],
};

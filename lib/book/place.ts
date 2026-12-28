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
  /** where the wedge comes to rest */ wedgeTo: Vec; /** the paper ball's, too */ ballTo: Vec;
};
export const WIDE: Place = {
  F: 900, CX: 728, HY: 524, H: 1.6, w: 1044, h: 652,
  tram: [890, 1158, 604], fountain: [338, 494, 606], man: [527, 569, 628], lady: [593, 626, 600], woman: [-4.35, -0.72, -7, 2.15], far: [['man', 636, 648, 556], ['lady', 652, 662, 553], ['man', 700, 716, 562], ['lady', 741, 752, 556], ['man', 868, 884, 566], ['lady', 852, 865, 563]],
  face: [390, 254, 0.46, 40], pole: [815, 13.4, 6.72, 0.36], slope: 0.172, hinge: 9.6,
  upL: [-260, 72, 10.5], upR: [1420, 322, 15.5], bolt: 5.14, knot: 0.865, loL: [-260, 398, 10.5], boltLo: 3.3,
  tw: 2.6, tray: [1094, 8, 0.0046], hand: -1, wedgeTo: [2.5, 0, -10.6], ballTo: [-0.7, 0, -11.2],
};
export const TALL: Place = {
  F: 1600, CX: 431, HY: 1320, H: 1.6, w: 842, h: 1823,
  tram: [418, 633, 1392], fountain: [42, 305, 1410], man: [297, 355, 1513], lady: [370, 420, 1498], woman: [-1.12, -0.62, -5.9, 1.3], far: [['man', 330, 341, 1352], ['lady', 352, 361, 1350], ['man', 396, 408, 1354], ['lady', 640, 650, 1352], ['man', 664, 678, 1358]],
  face: [323, 586, 0.77, 40], pole: [768, 11.9, 8.82, 0.27], slope: 0.175, hinge: 13,
  upL: [-150, 838, 9.6], upR: null, bolt: 4.65, knot: 0.66, loL: [-160, 1108, 11.4], boltLo: 2.72,
  tw: 2.6, tray: [540, 6.17, 0.00312], hand: -1, wedgeTo: [2.05, 0, -8.9], ballTo: [-0.75, 0, -9.2],
};

// The one place that keeps time for both rough films: [shot, frames], at 24 a second. 600 frames = 25 seconds.
export const FPS = 24;
export const WIN = [['open', 58], ['pigeon', 46], ['rule', 40], ['throw', 60], ['tops', 50], ['leap', 34], ['tar', 50], ['face', 40], ['shade', 50], ['keep', 34], ['windows', 62], ['again', 76]];
export const STAMP = [['open', 58], ['weigh', 58], ['nod', 54], ['stop', 56], ['eyes', 40], ['squeeze', 66], ['push', 58], ['keep', 74], ['down', 50], ['back', 86]];
export const total = (l) => l.reduce((a, s) => a + s[1], 0);
export function at(list, f) { let a = 0; for (const [n, d] of list) { if (f < a + d) return [n, f - a, d, a]; a += d; } const l = list[list.length - 1]; return [l[0], l[1] - 1, l[1], a - l[1]]; }

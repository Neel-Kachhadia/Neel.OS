// Poses in time: [time, value, how it gets there]. Before the first and after the last it holds.
export type Ease = (x: number) => number;
export const lin: Ease = (x) => x, inn: Ease = (x) => x * x * x, out: Ease = (x) => 1 - (1 - x) ** 3, both: Ease = (x) => x * x * (3 - 2 * x), soft: Ease = (x) => x * x * x * (x * (6 * x - 15) + 10);
export type Key = [number, number, Ease?];
export const track = (...k: Key[]) => (t: number): number => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const [a, from] = k[i - 1], [b, to, e = both] = k[i]; return from + (to - from) * e((t - a) / (b - a)); } return k[k.length - 1][1]; };
/** a blow that rings and dies */
export const ring = (t: number, amp: number, hz: number, decay: number) => (t > 0 ? amp * Math.exp(-decay * t) * Math.sin(2 * Math.PI * hz * t) : 0);

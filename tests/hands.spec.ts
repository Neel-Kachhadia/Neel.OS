import { test, expect } from '@playwright/test';
import { sign, type HandPose, type HandTrace } from '../lib/broker';
import { hand, POSES } from '../lib/people';

/**
 * The hand signs (Neel, 2026-12-16): every sign shows exactly the labelled fingers held up, index first, the rest folded below the
 * knuckle line, the thumb tucked for one to four and out for five; never the middle finger alone; raised fingers kept apart.
 */
type T = { extended: number[]; folded: number[]; tips: [number, number][]; F: number[][]; thumb: string; view: string };

function check(t: T, n: number) {
  expect(t.extended, `sign ${n}: fingers held up`).toEqual([0, 1, 2, 3].slice(0, n));
  expect(t.folded.length, `sign ${n}: fingers folded`).toBe(Math.max(0, 4 - n));
  expect(t.extended.length === 1 && t.extended[0] === 1, 'a lone middle finger').toBe(false);
  expect(t.thumb, `sign ${n}: thumb`).toBe(n >= 5 ? 'out' : 'tucked');
  for (const i of t.extended) expect(t.tips[i][1] - t.F[i][1], `finger ${i} raised well clear of the knuckles`).toBeGreaterThan(0.25);
  for (const i of t.folded) expect(t.tips[i][1] - t.F[i][1], `finger ${i} folded no higher than its knuckle`).toBeLessThan(0.04);
  for (let k = 1; k < t.extended.length; k++) {
    const a = t.extended[k - 1], b = t.extended[k], gap = Math.hypot(t.tips[a][0] - t.tips[b][0], t.tips[a][1] - t.tips[b][1]);
    expect(gap, `fingertips ${a} and ${b} apart`).toBeGreaterThan((t.F[a][2] + t.F[b][2]) * 0.4);
  }
}

// (drawn into a stand-in canvas that takes every call and records nothing: the hand's own trace says what it drew. The review
// sheet, /sheet, was removed before the merge: J19)
const nil: unknown = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 1 : nil), set: () => true, apply: () => nil });
for (const k of ["Path2D", "DOMMatrix"]) (globalThis as Record<string, unknown>)[k] ??= function () { return nil; };
const draw = (pose: HandPose, side: number) => { const tr: HandTrace[] = []; hand({ x: nil as CanvasRenderingContext2D, lw: 2.2 / 240, sp: 4.4 / 240, light: [-0.8, 0.6], px: 240, trace: tr }, [0, 0], Math.PI / 2, 0.8, pose, '#8A5A3C', side); return tr[0] as unknown as T; };

test('every hand sign shows exactly its fingers', () => {
  for (let n = 0; n <= 5; n++) for (const palm of ['in', 'out'] as const) { const t = draw(sign(n, palm), palm === 'out' ? 1 : -1); check(t, n); expect(t.view, `${n} ${palm}`).toBe(palm === 'out' ? 'palm' : 'back'); }
  // the poses the people use by name
  for (const [k, n] of [['one', 1], ['two', 2], ['three', 3], ['five', 5], ['fist', 0]] as const) check(draw(POSES[k], 1), n);
});

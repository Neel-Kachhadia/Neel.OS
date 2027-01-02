// Every walk on the site, measured on the drawn outline itself: at least 24 drawings a stride, and the shoe that carries somebody stays where it
// stands, sideways and up and down, however many pictures a second are drawn and however long his way is. (No page: lib/person draws on a
// canvas that only listens, so this is quick and the same on every machine.)
import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { still } from '../scripts/people/still.mjs';
import { folk, last, stand, type Crowd } from '../lib/person';

const no = () => {}, paper = Object.assign(Object.fromEntries(['beginPath', 'moveTo', 'lineTo', 'closePath', 'fill', 'stroke', 'save', 'restore', 'ellipse', 'fillRect'].map((k) => [k, no])), { createPattern: () => null }) as unknown as CanvasRenderingContext2D;
const rooms = readdirSync('public/people').filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
const files = Object.fromEntries(rooms.map((r) => [r, JSON.parse(readFileSync(`public/people/${r}.json`, 'utf8')) as Crowd]));
(globalThis as { __people?: Record<string, Crowd> }).__people = files;
(globalThis as { document?: unknown }).document ??= { createElement: () => ({ getContext: () => paper }) };

/** Walks `of` heights, a picture every `step` heights, h px tall: the farthest a planted shoe moved from where it came down (px), and how many pictures it stood. */
function walk(room: string, who: string, as: string, face: number, of: number | undefined, step: number, h: number) {
  const w = folk(room)![who]; let worst = [0, 0], where = '', stood = 0, all = 0, seen = 0; const mark: (number[] | null)[] = [null, null]; last.on = true;
  for (let d = 0; d <= (of ?? 3); d += step) {
    stand(paper, w, '', face * d * h, 0, h, { face, go: { as, d, of }, shadow: false });
    [0, 1].forEach((i) => { all++; const m = last.marks[i]; if (!m) return; seen++; if (!m[2]) { mark[i] = null; return; } if (!mark[i]) { mark[i] = [m[0]!, m[1]!]; return; } stood++; const e = [Math.abs(m[0]! - mark[i]![0]), Math.abs(m[1]! - mark[i]![1])]; if (Math.max(...e) > Math.max(...worst)) { worst = [Math.max(worst[0], e[0]), Math.max(worst[1], e[1])]; where = `foot ${i} at ${last.cycles.toFixed(3)} cycles: ${e.map((v) => v.toFixed(2))}`; } });
  }
  last.on = false; return { worst, where, stood, seen: seen / all };
}

const walks = rooms.flatMap((r) => Object.entries(files[r]).flatMap(([who, w]) => Object.keys(w.g ?? {}).map((as) => [r, who, as] as const)));
test('every walk has at least 24 drawings a stride', () => { expect(walks.length).toBeGreaterThan(15); for (const [r, who, as] of walks) expect(files[r][who].g![as].n, `${r} ${who} ${as}`).toBeGreaterThanOrEqual(24); });
for (const [r, who, as] of walks) test(`${r}: ${who} (${as}): the shoe that carries stays where it stands`, () => {
  for (const face of [1, -1]) for (const [of, step] of [[undefined, 0.0047], [1.7, 0.011], [2.9, 0.027]] as const) {
    const q = walk(r, who, as, face, of, step, 150); expect(q.stood, 'planted shoes were seen').toBeGreaterThan(20);
    expect.soft(q.worst[0], `facing ${face}, ${of ?? 'on'} heights, ${step} a picture, sideways (px at 150 px tall): ${q.where}`).toBeLessThanOrEqual(0.5); expect.soft(q.worst[1], `facing ${face}, up and down: ${q.where}`).toBeLessThanOrEqual(0.5);
  }
});

test('the Still version has the same people, without their movement', () => {
  for (const r of rooms) { const want = still(JSON.parse(readFileSync(`public/people/${r}.json`, 'utf8'))); if (!want) continue; expect(readFileSync(`public/people/still/${r}.json`, 'utf8') === JSON.stringify(want), `${r}: run node scripts/people/still.mjs`).toBe(true); }
});

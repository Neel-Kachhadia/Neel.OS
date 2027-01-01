// Where a board's line is, and where it should end: read from the page, the manifest's own numbers and the camera's CSS matrix.
import { expect, type Page } from '@playwright/test';

export type Got = { pts: [number, number][]; dot: [number, number]; board: DOMRect; want: [number, number] | null; roof: boolean; left: boolean; over: string[] };

/** The line on screen now, and where it should end, worked out from the manifest's own numbers and the camera's CSS matrix. */
export const read = (p: Page, sel: string) => p.evaluate(async (sel): Promise<Got | null> => {
  // the manifest first: from here on everything is read in one go, so a moving camera can't slip between two readings
  const scene0 = document.querySelector<HTMLElement>(sel)!.dataset.to!.match(/^\w+/)?.[0] ?? 'intro', m = await (await fetch('/scenes/' + (scene0 === 'finale' ? 'intro' : scene0) + '/manifest.json')).json();
  const b = document.querySelector<HTMLElement>(sel)!, path = document.querySelector('.lines .l-line'), c = document.querySelector('.lines .l-dot'); if (!path?.getAttribute('d') || (path.closest('svg') as SVGElement).style.display === 'none') return null;
  const pts = [...path.getAttribute('d')!.matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)].map((m) => [+m[1], +m[2]] as [number, number]), to = b.dataset.to!;
  let want: [number, number] | null = null;
  if (/^[#.[]/.test(to)) { const r = document.querySelector(to)!.getBoundingClientRect(); want = [r.left + r.width / 2, r.top + r.height / 2]; }
  else {
    const [scene, name] = to.split(':'), st = document.querySelector<HTMLElement>(`[data-stage="${scene}"]`)!, r = st.getBoundingClientRect(), e = (window as any).__engine.stages.find((s: any) => s.scene === scene), live = (window as any).__engine.aims.get(to);
    const v = m.variants[matchMedia('(max-aspect-ratio: 1/1)').matches ? 'phone' : 'desktop'], a = v.anchors[`aim.${name}`] ?? v.anchors[name] ?? (() => { const o = v.objects.find((x: any) => x.id === name)?.box ?? [0, 0, 0, 0]; return [o[0] + o[2] / 2, o[1] + o[3] / 2]; })();
    const [cx, cy, cw, ch] = v.crop, k = Math.max(r.width / cw, r.height / ch), oy = -e.map.p([0, 0])[1] / k; // (the top safe area may slide the crop: read from the layout)
    let x = live ? live[0] : (a[0] - (cx + cw / 2 - r.width / 2 / k)) * k - (parseFloat(getComputedStyle(st).getPropertyValue('--sx')) || 0), y = live ? live[1] : (a[1] - oy) * k; void cy; void ch;
    const cam = getComputedStyle(st.querySelector('.cam') ?? st).transform; if (st.querySelector('.cam') && cam !== 'none') { const q = new DOMMatrix(cam).transformPoint(new DOMPoint(x, y)); x = q.x; y = q.y; }
    want = [r.left + x, r.top + y];
  }
  // text under the line: sampled every 6 px of it, a text node's own boxes
  const over = new Set<string>(), boxes: [DOMRect, string][] = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const n = w.currentNode as Text, el = n.parentElement!; if (!n.data.trim() || el.closest('script, style, noscript, .stage [aria-hidden=true], .sr, .topnav') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) if (r.width && r.bottom > 0 && r.top < innerHeight) boxes.push([r, n.data.trim()]); }
  // and the words painted in the room itself: its signs, and the quote board's chalked figures (a line may end on a sign, never pass through one)
  const paint = (q: number[][], t: string, s: any) => { const c = q.map((pt) => { const [X, Y] = s.map.p(pt), d = document.createElement('i'); d.style.cssText = `position:absolute;left:${X}px;top:${Y}px;width:0;height:0`; s.camEl.appendChild(d); const g = d.getBoundingClientRect(); d.remove(); return [g.left, g.top]; }), xs = c.map((v) => v[0]), ys = c.map((v) => v[1]), R = new DOMRect(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), E = pts[pts.length - 1]; if (R.width && R.bottom > 0 && R.top < innerHeight && !(E[0] >= R.left - 1 && E[0] <= R.right + 1 && E[1] >= R.top - 1 && E[1] <= R.bottom + 1)) boxes.push([R, t]); };
  for (const s of (window as any).__engine.stages) { const r = s.el.getBoundingClientRect(); if (!s.camEl || !s.map || r.bottom <= 0 || r.top >= innerHeight) continue; const A = s.vr.anchors, box = (b: number[]) => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
    ((A.signs ?? []) as number[][][]).forEach((q, i) => paint(q, `${s.scene}: painted sign ${i}`, s)); if (Array.isArray(A.invented) && A.invented.length === 4) paint(box(A.invented), `${s.scene}: PRICES INVENTED`, s); }
  for (let i = 1; i < pts.length; i++) { const [a, z] = [pts[i - 1], pts[i]], n = Math.max(1, Math.ceil(Math.hypot(z[0] - a[0], z[1] - a[1]) / 6)); for (let j = 0; j <= n; j++) { const x = a[0] + (z[0] - a[0]) * j / n, y = a[1] + (z[1] - a[1]) * j / n; for (const [r, t] of boxes) if (x > r.left && x < r.right && y > r.top + r.height * .2 && y < r.bottom - r.height * .15) over.add(t.slice(0, 40)); } }
  return { pts, dot: [+c!.getAttribute('cx')!, +c!.getAttribute('cy')!], board: ((!matchMedia('(max-aspect-ratio: 1/1)').matches && !b.closest('.whole') && b.closest('.choice')) || b).getBoundingClientRect().toJSON(), want, roof: matchMedia('(max-aspect-ratio: 1/1)').matches || (!!b.closest('.whole') && !b.closest('.side')), left: !matchMedia('(max-aspect-ratio: 1/1)').matches && !!b.closest('.left'), over: [...over] };
}, sel);

export async function check(page: Page, sel: string, name: string) {
  let g: Got | null = null; await expect.poll(async () => { g = await read(page, sel); return !!g; }, { message: `${name}: a line shows` }).toBe(true);
  const { pts, dot, board, want, roof, left, over } = g!, end = pts[pts.length - 1];
  expect.soft(Math.hypot(end[0] - want![0], end[1] - want![1]), `${name}: ends on its target (${want})`).toBeLessThanOrEqual(4); expect.soft(Math.hypot(end[0] - dot[0], end[1] - dot[1]), `${name}: the dot is at its end`).toBeLessThanOrEqual(1);
  const tip = left ? [board.x, board.y + board.height / 2] : roof ? [board.x + board.width / 2, board.y] : [board.x + board.width, board.y + board.height / 2]; expect.soft(Math.hypot(pts[0][0] - tip[0], pts[0][1] - tip[1]), `${name}: starts at the board's point`).toBeLessThanOrEqual(4);
  for (let i = 1; i < pts.length; i++) expect.soft(Math.min(Math.abs(pts[i][0] - pts[i - 1][0]), Math.abs(pts[i][1] - pts[i - 1][1])), `${name}: right angles only`).toBeLessThan(0.2);
  expect.soft(over, `${name}: crosses no text`).toEqual([]);
}

import type { Page } from '@playwright/test';
// The movement meter: the page's own clock is taken away and stepped by hand, one picture at a time, so a visit can be played at 30, 60
// or 144 pictures a second and at any scroll speed, always the same way, on any machine. What is measured is what was drawn: where each
// walking person stood on the ground, how far his stride had come, which foot was down.
export const STOPS = ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'] as const;
export const SPEEDS = { slow: 0.25, normal: 1, 'very fast': 8 } as const; // screens a second

/** Before the page loads: performance.now and requestAnimationFrame can be taken over (window.__clock). */
export const takeClock = (page: Page) => page.addInitScript(() => {
  const w = window as any, now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window); let vt: number | null = null, n = 1e6, q = new Map<number, FrameRequestCallback>();
  performance.now = () => vt ?? now();
  window.requestAnimationFrame = (f) => { if (vt === null) return raf((t) => { if (vt === null) f(t); else q.set(++n, f); }); q.set(++n, f); return n; };
  window.cancelAnimationFrame = (i) => { if (!q.delete(i)) caf(i); };
  // (the paint itself is left out while the clock is stepped: where people stand is worked out just the same, only quicker)
  const two = CanvasRenderingContext2D.prototype as any, gl = WebGL2RenderingContext.prototype as any, names = [...['fill', 'stroke', 'fillRect', 'strokeRect', 'drawImage', 'fillText', 'clearRect', 'clip'].map((k) => [two, k]), ...['drawArrays', 'drawElements', 'clear', 'texImage2D', 'texSubImage2D'].map((k) => [gl, k])] as [any, string][], real = names.map(([o, k]) => o[k]), paint = (on: boolean) => names.forEach(([o, k], i) => { o[k] = on ? real[i] : () => {}; });
  w.__clock = { take() { vt = now(); paint(false); }, step(ms: number) { vt! += ms; const was = q; q = new Map(); was.forEach((f) => f(vt!)); }, give() { vt = null; paint(true); const was = q; q = new Map(); was.forEach((f) => raf(f)); } };
  w.__streetLog = true; w.__feet = [];
});

export type Walked = { id: string; top: number; strides: number; slide: number; jump: number; frames: number; walked: number };
/** How tall each person of the street is, in units of the stop (only for builds whose log does not say so itself). */
const TALL: Record<string, number> = { inv: 0.16675, 'inv-saloon': 0.16675, passer: 0.145, clerk: 0.145, runner: 0.145, boy: 0.12, porter: 0.15, walker: 0.155 };

/** Plays a stop: scrolls to it at `speed`, on through the arrival, waits; then back up. Returns everybody's fastest tenth of a second (body
 *  heights a second), most strides a second, how far a planted foot slid in one picture (px), and the longest single step (px). */
export async function playStop(page: Page, id: string, speed: number, hz: number, back = true) {
  return page.evaluate(async ({ id, speed, hz, back, TALL }) => {
    const w = window as any, C = w.__clock, sec = document.getElementById(id)!, H = innerHeight, top = () => sec.getBoundingClientRect().top + scrollY, go = (k: number) => scrollTo({ top: top() + k * H, behavior: 'instant' }), wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
    const of = () => [...w.__engine.painted.entries()].find(([k]: [string]) => k.startsWith(id + '|'))?.[1];
    go(-1.3); await wait(60); go(0.1); for (let i = 0; i < 400 && !of()?.ready; i++) await wait(40); go(-1.3); await wait(400); // (painted, then out of sight again)
    type S = { t: number; x: number; ph: number; h: number; face: number; near: number; nd: number; far: number; fd: number; walking: boolean }; const seen = new Map<string, S[]>(); let doors: number[][] = [], last: unknown, off = 0, in_ = 0;
    C.take(); await wait(30); let t = 0;
    const frame = (k: number | null) => { if (k !== null) go(k); C.step(1000 / hz); t += 1 / hz; const P = of(); if (!P?.log || P.log === last) return; last = P.log; const came = w.__engine.stages.find((s: any) => s.scene === id).came; if (came > 0 && !off) off = t; if (came >= 1 && !in_) in_ = t; for (const e of P.log) if (e.k.startsWith('feet:')) { const n = e.k.slice(5), b = e.b, h = b[9] ?? (TALL[n.replace(/\d+$/, '')] ?? 0.15) * P.U * (/inv/.test(n) && P.W < 600 ? 1.3 / 1.15 : 1); (seen.get(n) ?? seen.set(n, []).get(n)!).push({ t, x: b[7], ph: b[5], h, face: b[4], near: b[0], nd: b[1], far: b[2], fd: b[3], walking: b[6] > 0 }); } const d = P.log.find((e: any) => e.k === 'bld-doorway'); if (d) doors.push([t, d.b[0]]); };
    const from = -0.95, to = 0.54; for (let k = from; k < to; k += speed / hz) frame(k); const stand = (k: number, most: number) => { let quiet = 0, was = ''; for (let i = 0; i < hz * most && quiet < hz * 0.9; i++) { frame(k); const now = JSON.stringify([...seen].filter(([n]) => !n.startsWith('walker')).map(([, a]) => a[a.length - 1].x.toFixed(2))) + of()?.log?.find((e: any) => e.k === 'glide')?.b.slice(0, 4); quiet = now === was ? quiet + 1 : 0; was = now; } }; stand(to, 20);
    if (back) { for (let k = to; k > from; k -= speed / hz) frame(k); stand(from + 0.3, 6); }
    C.give();
    const out = [...seen].map(([n, a]) => { let fast = 0, str = 0, slide = 0, jump = 0, walked = 0; const win = Math.max(1, Math.round(hz * 0.1));
      for (let i = 1; i < a.length; i++) { const p = a[i - 1], q = a[i]; if (q.t - p.t > 1.5 / hz || (n.startsWith('walker') && Math.abs(q.x - p.x) > innerWidth)) continue; /* (a walker coming round again, far off the screen) */ const d = Math.abs(q.x - p.x); jump = Math.max(jump, d); walked += d / q.h;
        const s = a[i - win]; if (s && q.t - s.t < (win + 0.5) / hz && Math.abs(q.x - s.x) < innerWidth) { fast = Math.max(fast, Math.abs(q.x - s.x) / q.h / (q.t - s.t)); if (a.slice(i - win, i + 1).every((o) => o.walking)) str = Math.max(str, Math.abs(q.ph - s.ph) / (q.t - s.t)); }
        if (p.face === q.face && p.nd && q.nd && Math.abs(p.ph - q.ph) < 0.2) slide = Math.max(slide, Math.abs(q.near - p.near)); if (p.face === q.face && p.fd && q.fd && Math.abs(p.ph - q.ph) < 0.2) slide = Math.max(slide, Math.abs(q.far - p.far)); }
      return { id: n, top: fast, strides: str, slide, jump, frames: a.length, walked }; });
    let street = 0; for (let i = 1; i < doors.length; i++) if (doors[i][0] - doors[i - 1][0] < 1.5 / hz) street = Math.max(street, Math.abs(doors[i][1] - doors[i - 1][1]) * hz / innerWidth);
    return { people: out as { id: string; top: number; strides: number; slide: number; jump: number; frames: number; walked: number }[], street, arrival: in_ - off };
  }, { id, speed, hz, back, TALL });
}

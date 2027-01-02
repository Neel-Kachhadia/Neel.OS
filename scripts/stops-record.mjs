// Real-time recordings of the tram stops, and what the visitor got to see: node scripts/stops-record.mjs <base> <folder> <desktop|phone> <slow|normal|fast> [stop ...]
// The page is scrolled as a hand does it, in strokes with short rests: slow 0.5, normal 1, fast 3 screens a second on average. Writes <folder>/<stop>-<size>-<speed>.webm
// and prints, for each: when the tram stood, when the sign's words could first be read (whole on the screen, moving less than a quarter of its width a second), when the room began to open.
import { mkdirSync, renameSync } from 'node:fs';
import { launch } from './browser.mjs';
const [base, dir, size, speed, ...only] = process.argv.slice(2), phone = size === 'phone', V = phone ? { width: 390, height: 844 } : { width: 1440, height: 810 }, rate = { slow: 0.5, normal: 1, fast: 3 }[speed]; mkdirSync(dir, { recursive: true });
const ids = only.length ? only : ['artc', 'inferscale', 'fleetright', 'kavachpay', 'bharatterminal', 'neurofin'], b = await launch();
for (const id of ids) {
  const c = await b.newContext({ viewport: V, ...(phone ? { hasTouch: true, isMobile: true } : {}), recordVideo: { dir, size: V } }), p = await c.newPage();
  await p.goto(`${base}/?tier=mid`); await p.waitForFunction(() => window.__engine?.stages?.length > 0); await p.mouse.move(5, 5);
  const r = await p.evaluate(async ({ id, rate }) => {
    const sec = document.getElementById(id), H = innerHeight, W = innerWidth, E = window.__engine, top = () => sec.getBoundingClientRect().top + scrollY, go = (k) => scrollTo({ top: top() + k * H, behavior: 'instant' }), st = () => E.stages.find((s) => s.scene === id), P = () => [...E.painted.entries()].find(([k]) => k.startsWith(id + '|'))?.[1];
    go(-1.15); for (let i = 0; i < 300 && !P()?.ready; i++) await new Promise((ok) => setTimeout(ok, 50)); await new Promise((ok) => setTimeout(ok, 700));
    const board = sec.querySelector('.tc-q'), t0 = performance.now(), out = { stood: null, read: null, iris: null, readFor: 0 }; let k = -1, last = t0, bx = null, n = 0;
    // (a stroke: 0.45 s of scrolling, soft at both ends, then 0.25 s of rest)
    while (k < 1.9 && performance.now() - t0 < 16000) { const now = await new Promise((ok) => requestAnimationFrame(ok)), dt = Math.min(0.1, (now - last) / 1000), t = (now - t0) / 1000, u = (t % 0.7) / 0.45; last = now; n++; k += u < 1 ? rate * (0.7 / 0.45) * (1 - Math.cos(u * 2 * Math.PI)) * dt : 0; go(k);
      const s = st(), q = board.getBoundingClientRect(), v = bx === null ? 9 : Math.abs(q.left - bx) / W / Math.max(dt, 0.004); bx = q.left; const open = (s.iris ?? 0) > 0.02, whole = q.left > -2 && q.right < W + 2 && q.top > -2 && q.bottom < H && v < 0.25;
      if (out.stood === null && s.seen && Math.abs(s.tram.x) < 0.01) out.stood = +t.toFixed(2); if (whole && !open) { out.read ??= +t.toFixed(2); out.readFor += dt; } if (out.iris === null && open) { out.iris = +t.toFixed(2); out.came = +s.came.toFixed(2); } }
    out.readFor = +out.readFor.toFixed(2); out.fps = Math.round(n / ((performance.now() - t0) / 1000)); await new Promise((ok) => setTimeout(ok, 900)); return out; }, { id, rate });
  const v = p.video(); await c.close(); renameSync(await v.path(), `${dir}/${id}-${size}-${speed}.webm`); console.log(id.padEnd(15), size, speed, JSON.stringify(r));
}
await b.close();

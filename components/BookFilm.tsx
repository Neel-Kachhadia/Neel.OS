'use client';
// The page round the book film: the cover's words and first picture (server-rendered), then the film's own code, fetched only here and
// only after both show. React holds the canvas and the buttons; the film itself is plain TypeScript in lib/book.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Film } from '@/lib/book/film';

declare global { interface Window { __book?: Film } }
// [DRAFT] what each still shows, for those who can't see it
const STILLS = ['Inside the red book, a paper city at dusk: a fountain, a red double-decker tram, one wooden pole holding up the paper sky. A giant young clerk leans in, teeth set. A telegram is caught in a knot of its wire and pulls hard; the wire holds it.', 'A light blue copy of the stuck telegram slides out from behind it, down to a second, clear wire. Both carry the same red seal. The clerk smiles.', 'The blue copy slides away along the clear wire, past the pole, towards a wooden tray. The clerk follows it with his eyes.', 'The copy lies in the tray and a brass stamp comes down on it. The clerk blinks. In the same blow the wooden wedge jumps out from under the pole.', 'The late telegram lies on the street as a crumpled ball. The copy carries a round Bombay postmark. The pole tips over and the clerk stares, mouth open.', 'The pole lies on the street and the paper sky has come down over it. In the thin line of warm light under its edge, the clerk’s eyes look in at the stamped copy.'];
/** the matrix that lays a w x h box on four points of the screen */
function lay(w: number, h: number, p: [number, number][]): string {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, c = y1 - y0 + g * y1, e = y3 - y0 + k * y3; return `matrix3d(${[a / w, c / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map((n) => +n.toFixed(7)).join()})`;
}

export function BookFilm() {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), words = useRef<HTMLHeadingElement>(null), first = useRef<HTMLImageElement>(null), film = useRef<Film | null>(null);
  const [still, setStill] = useState(false), [live, setLive] = useState(false), [over, setOver] = useState(false), [run, setRun] = useState(0);
  useEffect(() => { const q = matchMedia('(prefers-reduced-motion: reduce)'), f = () => setStill(q.matches || new URLSearchParams(location.search).has('still')); f(); q.addEventListener('change', f); return () => q.removeEventListener('change', f); }, []);
  useEffect(() => {
    if (still || matchMedia('(prefers-reduced-motion: reduce)').matches) return; let dead = false, f: Film | null = null; const cv = canvas.current!, el = root.current!, w = words.current!, off: (() => void)[] = [];
    const book = () => first.current!.getBoundingClientRect().height / 1.25 || parseFloat(getComputedStyle(el).height) * 0.76;
    const on = (t: EventTarget, n: string, g: (e: never) => void) => { t.addEventListener(n, g as EventListener); off.push(() => t.removeEventListener(n, g as EventListener)); };
    (async () => {
      // the words and the first picture come first: the film's code is asked for only once both are on screen
      await Promise.all([first.current!.decode().catch(() => {}), document.fonts?.ready]); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); if (dead) return;
      const { Film, level } = await import('@/lib/book/film'); if (dead) return; const q = new URLSearchParams(location.search), glb = q.get('glb');
      const left = w.offsetLeft, top = w.offsetTop, size = { w: w.offsetWidth, h: w.offsetHeight, left, top };
      f = new Film(cv, { cover: (c) => { w.style.visibility = c ? '' : 'hidden'; if (c) w.style.transform = lay(size.w, size.h, c.map(([x, y]) => [x - size.left, y - size.top])); }, over: setOver }, q.get('level') === 'low' ? 'low' : level(), glb && /^book-[a-z]+\.glb$/.test(glb) ? glb : undefined);
      const fit = () => { w.style.transform = ''; size.w = w.offsetWidth; size.h = w.offsetHeight; size.left = w.offsetLeft; size.top = w.offsetTop; f!.size(innerWidth, innerHeight, book()); }; fit();
      await f.ready; if (dead) { f.dispose(); return; } film.current = window.__book = f;
      on(window, 'resize', fit);
      on(cv, 'webglcontextlost', (e: Event) => { e.preventDefault(); if (!dead) { setLive(false); setRun((n) => n + 1); } });
      f.seek(f.score.t); setLive(true); /* the canvas is on screen and the browser is calm (four even frames, or 0.7 s) before the clock starts */ await new Promise<void>((r) => { let calm = 0, last = performance.now(); const id = setTimeout(() => { calm = 9; r(); }, 700), tick = (now: number) => { calm = now - last < 21 ? calm + 1 : 0; last = now; if (calm < 4) requestAnimationFrame(tick); else { clearTimeout(id); r(); } }; requestAnimationFrame(tick); }); if (!dead && !q.has('hold')) f.play();
    })().catch((e) => { console.warn('book:', e); if (!dead) setStill(true); });
    return () => { dead = true; off.forEach((g) => g()); f?.dispose(); film.current = null; delete window.__book; };
  }, [still, run]);
  // pressing: on the board from spine to free edge, on the page from the hinge (top) to its free edge
  const down = useCallback((x: number, y: number) => { const f = film.current; if (!f) return; if (f.score.t < 0) { const r = first.current!.getBoundingClientRect(), u = r.height / 1.25 / 2.7; f.press.down(Math.min(Math.max((x - (r.left + r.width / 2 - u)) / (2 * u), 0), 1), Math.min(Math.max(1 - (y - (r.top + r.height * 0.1)) / (2.7 * u), 0), 1)); } else f.press.down(x / innerWidth, Math.min(Math.max(y / innerHeight / 0.5, 0), 1)); }, []);
  useEffect(() => { let held = false; const k = (e: KeyboardEvent) => { if (e.key !== ' ' || (e.target as HTMLElement).closest?.('.bkf-bar')) return; e.preventDefault(); if (e.type === 'keydown') { if (!held) { held = true; const f = film.current; f?.press.down(f.score.t < 0 ? 0.8 : 0.5, f.score.t < 0 ? 0.5 : 0.7); } } else { held = false; film.current?.press.up(); } }, blur = () => { held = false; film.current?.press.up(); };
    if (still) return; addEventListener('keydown', k); addEventListener('keyup', k); addEventListener('blur', blur); return () => { removeEventListener('keydown', k); removeEventListener('keyup', k); removeEventListener('blur', blur); }; }, [still]);

  const cover = <><img ref={first} className="bkf-first" src="/lab/book/first.webp" alt="" width={900} height={900} fetchPriority="high" /><h1 ref={words} className="bkf-words"><b>NEEL<br />KACHHADIA</b><span>Backend and AI Engineer</span><span>Bombay</span></h1></>;
  if (still) return <main className="bkf" data-still=""><div className="bkf-shut">{cover}</div><ol className="bkf-stills">{STILLS.map((s, i) => <li key={i}><picture><source media="(max-aspect-ratio: 85/100)" srcSet={`/lab/book/still-tall-${i + 1}.webp`} /><img src={`/lab/book/still-wide-${i + 1}.webp`} alt={s} loading="lazy" width={1080} height={675} /></picture></li>)}</ol></main>;
  return (
    <main ref={root} className="bkf" data-live={live || undefined}>
      <canvas ref={canvas} aria-hidden="true" />
      {cover}
      <button type="button" className="bkf-press" aria-label="Press the book" onPointerDown={(e) => { if (e.pointerType === 'mouse' && e.button) return; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* already gone */ } down(e.clientX, e.clientY); }} onPointerUp={() => film.current?.press.up()} onPointerCancel={() => film.current?.press.up()} onLostPointerCapture={() => film.current?.press.up()} />
      {live && <div className="bkf-bar">{over ? <button type="button" onClick={() => film.current?.replay()}>Replay</button> : <button type="button" onClick={() => film.current?.skip()}>Skip</button>}</div>}
      <p className="bkf-sr" role="status">{over ? 'The film has ended. One telegram was stuck, one blue copy was sent and stamped, and the page came down. The clerk is looking in under it.' : ''}</p>
    </main>
  );
}

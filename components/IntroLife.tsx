'use client';
import { useEffect } from 'react';
import { engine, type Mapper } from '@/lib/engine';
import { C, birds, tramAt } from '@/lib/sprites';

const LIT = '#CDAE62', SIDE = '#4A1A1D';
type Q = [number, number][];
const lerp = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
// a point at (u, v) inside a quad given as TL, TR, BR, BL
const bil = (q: Q, u: number, v: number): [number, number] => { const t = [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u], b = [q[3][0] + (q[2][0] - q[3][0]) * u, q[3][1] + (q[2][1] - q[3][1]) * u]; return [t[0] + (b[0] - t[0]) * v, t[1] + (b[1] - t[1]) * v]; };
const fill = (x: CanvasRenderingContext2D, q: Q, c: string) => { x.fillStyle = c; x.beginPath(); q.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); };
const sub = (q: Q, u0: number, v0: number, u1: number, v1: number): Q => [bil(q, u0, v0), bil(q, u1, v0), bil(q, u1, v1), bil(q, u0, v1)];

/** The poster's own life: the tram on its run, and now and then birds across the dusk. */
export function IntroLife() {
  useEffect(() => {
    // the poster's clock starts with its first live frame (WebGL wakes at the first interaction): the tram is then where the painting
    // has it, at the start of its run (tramAt holds it there 8 s), and the birds enter from off screen, so nothing jumps
    let t0 = -1;
    engine.setPainter('intro', (sx, _rx, map: Mapper, _dt, A) => {
      if (t0 < 0) t0 = performance.now() / 1000;
      const now = performance.now() / 1000 - t0, k = map.k, P = (p: number[]) => map.p(p);
      birds(sx, now, map.w, map.h * 0.05, map.h * 0.3, k, 11, C.ink);
      const S = A.tram as number[][] | undefined; if (!S) return;
      const [p, al] = tramAt(now); if (al <= 0) return;
      const f = p * (S.length - 1), i = Math.min(S.length - 2, Math.floor(f)), g = lerp(S[i], S[i + 1], f - i);
      const pts = Array.from({ length: 10 }, (_, j) => P([g[j * 2], g[j * 2 + 1]])), front = pts.slice(0, 4) as Q, side = pts.slice(4, 8) as Q;
      sx.globalAlpha = al;
      fill(sx, side, SIDE); for (let w = 0; w < 6; w++) fill(sx, sub(side, (w + 0.2) / 6, 0.22, (w + 0.8) / 6, 0.5), w % 3 === 1 ? '#2C3B3A' : LIT);
      fill(sx, front, C.ox); [0.18, 0.5, 0.82].forEach((u) => fill(sx, sub(front, u - 0.12, 0.22, u + 0.12, 0.5), LIT));
      fill(sx, sub(front, 0.2, 0.04, 0.8, 0.18), C.paper);
      sx.strokeStyle = C.ink; sx.lineWidth = 1.2 * k; sx.beginPath(); sx.moveTo(...pts[8]); sx.lineTo(...pts[9]); sx.stroke();
      sx.globalAlpha = 1;
    });
    // "Ride the tram": glide to Case No. 1's stop, the end of its ride (20% of a screen past the section's top, lib/engine RIDE): the tram
    // stopped, its doors open, the Investigator inside; his step-down plays as the visitor scrolls on (reduced motion: a jump). Focus
    // stays on the ticket: the next Tab enters the room (Room focusRoom). Without JS, /#artc opens the room.
    const ride = document.querySelector<HTMLAnchorElement>('.ticket-ride'), sec = document.getElementById('artc');
    const glide = () => {
      const rm = document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (sec) scrollTo({ top: sec.getBoundingClientRect().top + scrollY + innerHeight * 0.2 + 2, behavior: rm ? 'instant' : 'smooth' });
    };
    const go = (e: MouseEvent) => { if (!sec || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); glide(); };
    ride?.addEventListener('click', go); ride?.setAttribute('data-glide', '');
    // a click that came before this (held by the head script, app/layout.tsx): ride now
    const w = window as unknown as { __ride?: number }; if (w.__ride) { delete w.__ride; glide(); }
    return () => { engine.setPainter('intro', null); ride?.removeEventListener('click', go); };
  }, []);
  return null;
}

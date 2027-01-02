'use client';
import { useEffect } from 'react';
import { engine, RIDE, type Mapper } from '@/lib/engine';
import { C, birds } from '@/lib/sprites';
import { tramCar } from '@/lib/tram';
import { ride as scrollBy } from '@/lib/pace';
import { start } from '@/lib/ui';
import { today, WAITS } from '@/lib/festivals';

/** The first screen's own life: the tram at its stop, its conductor looking out for passengers, now and then birds across the dusk.
 *  (Its roll to the stop as the page opens is CSS on the painted still, app/globals.css: WebGL wakes at the first interaction.) */
export function IntroLife() {
  useEffect(() => {
    const stop = start(); let t0 = -1;
    // a festival's own day in India: its street is fetched and hung out (on any other day nothing of it is even loaded)
    const fest = WAITS.includes(location.hostname) ? [] : today(location.search); let down = () => {}, gone = false; if (fest.length) import('@/lib/festive').then((m) => { if (!gone) down = m.hang(fest); }, () => {});
    engine.setPainter('intro', (sx, map: Mapper, _dt, A, clock) => {
      if (t0 < 0) t0 = clock;
      const now = clock - t0, P = (p: number[]) => map.p(p) as number[];
      birds(sx, now, map.w, map.h * 0.05, map.h * 0.3, map.k, 11, C.ink);
      const g = (A.tram as number[][] | undefined)?.[0]; if (!g) return;
      const q = Array.from({ length: 10 }, (_, j) => P([g[j * 2], g[j * 2 + 1]]));
      // he looks along the tram, then out at us, and back: a slow turn every seven seconds
      const c = (now % 7) / 7, look = c < 0.12 ? c / 0.12 : c < 0.55 ? 1 : c < 0.67 ? 1 - (c - 0.55) / 0.12 : 0;
      tramCar(sx, q.slice(0, 4), q.slice(4, 8), [q[8], q[9]], { look });
    });
    // "Ride the tram": glide to Case No. 1's stop, the end of its ride (lib/engine RIDE): the tram
    // stopped, the Investigator on its platform; his step-down plays as the visitor scrolls on (reduced motion: a jump). Focus
    // stays on the board: the next Tab enters the page after it. Without JS, /#artc opens the room.
    const ride = document.querySelector<HTMLAnchorElement>('.ticket-ride'), sec = document.getElementById('artc');
    // The ride is the site's one automatic scroll (lib/pace): its time comes from the distance, and the visitor's own wheel, touch, key
    // or press ends it at once.
    let off = () => {};
    const glide = () => {
      if (!sec) return; off(); const target = () => sec.getBoundingClientRect().top + scrollY + innerHeight * RIDE + 2;
      if (document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches) scrollTo({ top: target(), behavior: 'instant' }); else off = scrollBy(target, () => {});
    };
    const go = (e: MouseEvent) => { if (!sec || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); glide(); };
    ride?.addEventListener('click', go); ride?.setAttribute('data-glide', '');
    // a click that came before this (held by the head script, app/layout.tsx): ride now
    const w = window as unknown as { __ride?: number }; if (w.__ride) { delete w.__ride; glide(); }
    return () => { gone = true; down(); stop(); off(); engine.setPainter('intro', null); ride?.removeEventListener('click', go); };
  }, []);
  return null;
}

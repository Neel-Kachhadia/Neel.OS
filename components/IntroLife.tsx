'use client';
import { useEffect } from 'react';
import { engine, type Mapper } from '@/lib/engine';
import { C, birds } from '@/lib/sprites';
import { tramCar } from '@/lib/tram';
import { start } from '@/lib/ui';

/** The first screen's own life: the tram at its stop, its conductor looking out for passengers, now and then birds across the dusk.
 *  (Its roll to the stop as the page opens is CSS on the painted still, app/globals.css: WebGL wakes at the first interaction.) */
export function IntroLife() {
  useEffect(() => {
    const stop = start(); let t0 = -1;
    engine.setPainter('intro', (sx, _rx, map: Mapper, _dt, A) => {
      if (t0 < 0) t0 = performance.now() / 1000;
      const now = performance.now() / 1000 - t0, P = (p: number[]) => map.p(p) as number[];
      birds(sx, now, map.w, map.h * 0.05, map.h * 0.3, map.k, 11, C.ink);
      const g = (A.tram as number[][] | undefined)?.[0]; if (!g) return;
      const q = Array.from({ length: 10 }, (_, j) => P([g[j * 2], g[j * 2 + 1]]));
      // he looks along the tram, then out at us, and back: a slow turn every seven seconds
      const c = (now % 7) / 7, look = c < 0.12 ? c / 0.12 : c < 0.55 ? 1 : c < 0.67 ? 1 - (c - 0.55) / 0.12 : 0;
      tramCar(sx, q.slice(0, 4), q.slice(4, 8), [q[8], q[9]], { look });
    });
    // "Ride the tram": glide to Case No. 1's stop, the end of its ride (20% of a screen past the section's top, lib/engine RIDE): the tram
    // stopped, its doors open, the Investigator inside; his step-down plays as the visitor scrolls on (reduced motion: a jump). Focus
    // stays on the board: the next Tab enters the page after it. Without JS, /#artc opens the room.
    const ride = document.querySelector<HTMLAnchorElement>('.ticket-ride'), sec = document.getElementById('artc');
    // The glide sees itself through: if it stops short (anything but the visitor's own wheel, touch or key halting it), it carries on
    // from where it is, to a target measured afresh, at the same smooth pace (never a jump: the ride keeps its pace)
    let rides = 0;
    const glide = () => {
      if (!sec) return;
      const rm = document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches, id = ++rides;
      const target = () => sec.getBoundingClientRect().top + scrollY + innerHeight * 0.2 + 2;
      let tries = 0, lastY = scrollY, still = performance.now(), mine = true;
      const stopMine = () => { mine = false; };
      const own = ['wheel', 'touchstart', 'keydown'] as const; own.forEach((e) => addEventListener(e, stopMine, { once: true, passive: true }));
      const send = () => scrollTo({ top: target(), behavior: rm ? 'instant' : 'smooth' });
      send();
      const watch = (now: number) => {
        if (id !== rides || !mine || Math.abs(target() - scrollY) < 2) return own.forEach((e) => removeEventListener(e, stopMine));
        if (scrollY !== lastY) { lastY = scrollY; still = now; }
        else if (now - still > 250) { if (++tries > 3) return own.forEach((e) => removeEventListener(e, stopMine)); send(); still = now; }
        requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
    };
    const go = (e: MouseEvent) => { if (!sec || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); glide(); };
    ride?.addEventListener('click', go); ride?.setAttribute('data-glide', '');
    // a click that came before this (held by the head script, app/layout.tsx): ride now
    const w = window as unknown as { __ride?: number }; if (w.__ride) { delete w.__ride; glide(); }
    return () => { stop(); engine.setPainter('intro', null); ride?.removeEventListener('click', go); };
  }, []);
  return null;
}

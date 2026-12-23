'use client';
// The site's side of the opening film: while it plays, the site loads behind it and says what is in. (The loading itself is
// lib/film-load, its own chunk, fetched only when the film plays.)
import { useEffect } from 'react';

export type FilmState = { in: Record<string, number>; on: ((k: string) => void)[]; over: boolean; still?: boolean; rupee?: boolean; second?: boolean; again?: boolean; done: (k: string) => void; first?: number; log?: { pages: number[]; end: number; ready?: number; how?: string } };
declare global { interface Window { __film?: FilmState; __filmOff?: () => void } }

export function FilmLoad() {
  useEffect(() => {
    const F = window.__film; if (!F || F.over) return;
    // the page under the film: there, but out of reach of the keyboard and of screen readers until it is on screen
    for (const e of Array.from(document.body.children)) if (e.id !== 'film' && e instanceof HTMLElement && !/^(SCRIPT|TEMPLATE|STYLE)$/.test(e.tagName)) { e.inert = true; e.setAttribute('data-film-inert', ''); }
    import('@/lib/film-load').then((m) => m.load(F), () => { F.done('hero'); F.done('artc'); });
  }, []);
  return null;
}

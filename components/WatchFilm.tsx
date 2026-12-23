'use client';
// "Watch the film" in the hero: where the film's Skip was. Until Neel chooses "10:31" for everybody it is there only where the film is (?film=second), once it is over.
import { useEffect, useState } from 'react';

export function WatchFilm() {
  const [on, setOn] = useState(false);
  useEffect(() => { if (new URLSearchParams(location.search).get('film') !== 'second') return; const F = window.__film, show = () => setOn(true); if (!F || F.over) { const t = setTimeout(show); return () => clearTimeout(t); } window.addEventListener('film:end', show, { once: true }); return () => window.removeEventListener('film:end', show); }, []);
  // (a whole new visit: the film plays from its first drop, as for anybody who comes back)
  return on ? <p className="watch"><a href="/?film=second" onClick={(e) => { e.preventDefault(); location.replace('/?film=second'); }}>Watch the film</a></p> : null;
}

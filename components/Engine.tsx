'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest } from '@/lib/engine';
import { TIERS, type Tier, setOverride } from '@/lib/tier';

export function Engine({ manifests }: { manifests: Manifest[] }) {
  const canvas = useRef<HTMLCanvasElement>(null), ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    engine.start(canvas.current!, manifests);
    const move = (e: PointerEvent) => { if (e.pointerType !== 'mouse' || !ring.current) return; ring.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      // (prototype-feel: over a room with the warm light, the plain cursor; no lamp ring)
      ring.current.hidden = !!(e.target as Element | null)?.closest?.('[data-feel]'); };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, [manifests]);
  return (<><canvas ref={canvas} className="gl" aria-hidden="true" /><div ref={ring} className="lamp-ring" aria-hidden="true" hidden /></>);
}

const NAMES: Record<Tier, string> = { high: 'Full', mid: 'Reduced', lite: 'Still' };
export function TierControl() {
  const [tier, setTier] = useState<Tier | null>(null), [manual, setManual] = useState(false);
  useEffect(() => { const off = engine.onTier((t) => { setTier(t); setManual(document.documentElement.dataset.tierManual === 'true'); }); return () => { off(); }; }, []);
  // rendered from the first paint, hidden until the engine has chosen a tier, at a fixed width (globals.css): the navbar never shifts
  return (
    <label className="tier" data-ready={!!tier}><span className="tier-l">Effects</span>
      <select value={tier && manual ? tier : 'auto'} disabled={!tier} onChange={(e) => { const v = e.target.value as Tier | 'auto'; setOverride(v === 'auto' ? null : v); if (v === 'auto') location.reload(); else engine.setTier(v, true); }}>
        <option value="auto">Auto ({tier ? NAMES[tier] : '…'})</option>
        {TIERS.map((t) => <option key={t} value={t}>{NAMES[t]}</option>)}
      </select>
    </label>
  );
}

/** The case on screen: its name beside "Cases", and aria-current on its link in the list. */
export function NavNow({ names }: { names: Record<string, string> }) {
  const [now, setNow] = useState('');
  useEffect(() => {
    const els = Object.keys(names).map((id) => document.getElementById(id)!).filter(Boolean);
    let raf = 0;
    // the last place reached (case or Stock Register) stays lit until the next
    const check = () => { raf = 0; const mid = innerHeight / 2, el = els.findLast((e) => e.getBoundingClientRect().top <= mid); setNow(el?.id ?? ''); };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    check(); addEventListener('scroll', on, { passive: true });
    return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, [names]);
  useEffect(() => { document.querySelectorAll<HTMLAnchorElement>('.menu a').forEach((a) => { if (a.hash === `#${now}`) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); }); }, [now]);
  // the slot keeps the width of its longest label (invisible copies in the same cell), so the navbar never shifts as it changes
  return <span className="nav-now">{Object.values(names).map((n) => <span key={n} className="nav-now-size" aria-hidden="true">{n}</span>)}<span className="nav-now-name">{names[now] ?? ''}</span></span>;
}

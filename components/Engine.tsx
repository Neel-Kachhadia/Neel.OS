'use client';
import { useEffect, useRef, useState } from 'react';
import { engine, type Manifest } from '@/lib/engine';
import { type Tier, setOverride } from '@/lib/tier';

export function Engine({ manifests }: { manifests: Manifest[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => { engine.start(canvas.current!, manifests); }, [manifests]);
  return <canvas ref={canvas} className="gl" aria-hidden="true" />;
}

const STOPS: (Tier | 'auto')[] = ['lite', 'mid', 'high', 'auto'], NAMES: Record<Tier, string> = { high: 'Full motion', mid: 'Calmer', lite: 'Still pictures' };
/** How much moves: a setting (a ruled line with its pointer, the value above). Auto follows what the device sustains. */
export function TierControl() {
  const [tier, setTier] = useState<Tier | null>(null), [manual, setManual] = useState(false);
  useEffect(() => { const off = engine.onTier((t) => { setTier(t); setManual(document.documentElement.dataset.tierManual === 'true'); }); return () => { off(); }; }, []);
  const v = tier && manual ? tier : 'auto', name = v === 'auto' ? `Automatic${tier ? ` (${NAMES[tier].toLowerCase()})` : ''}` : NAMES[v];
  return (
    <label className="setting tier" data-ready={!!tier}>Effects <output>{name}</output>
      <input type="range" min={0} max={3} step={1} value={STOPS.indexOf(v)} disabled={!tier} aria-valuetext={name} onChange={(e) => { const n = STOPS[+e.target.value]; setOverride(n === 'auto' ? null : n); if (n === 'auto') engine.auto(); else engine.setTier(n, true); }} />
    </label>
  );
}

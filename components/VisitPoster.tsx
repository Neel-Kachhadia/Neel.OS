'use client';
// "The poster your visit made": drawn in the browser from this visit, on request. The drawing code (lib/poster.ts) loads only when
// the visitor nears the credits. The name is plain text (React escapes it; the canvas draws it as text), this tab only.
import { useEffect, useRef, useState } from 'react';
import { read, getName, setName, clean } from '@/lib/visit';

type Mod = typeof import('@/lib/poster');
const DEFAULT = 'The Investigator';

export function VisitPoster() {
  const mod = useRef<Promise<Mod> | null>(null), [name, setN] = useState(''), [facts, setFacts] = useState<string[]>([]);
  const [url, setUrl] = useState(''), [file, setFile] = useState<File | null>(null), [busy, setBusy] = useState(false), [canShare, setCanShare] = useState(false);
  const load = () => (mod.current ??= import('@/lib/poster'));
  const refresh = async () => { const m = await load(); setFacts(m.lines(m.facts(read()), getName() || DEFAULT)); };

  useEffect(() => {
    setN(getName());
    const el = document.getElementById('credits'); if (!el) return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); refresh(); } }, { rootMargin: '100% 0px' });
    io.observe(el); return () => io.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const make = async () => {
    setBusy(true);
    try {
      const m = await load(), f = m.facts(read()), who = getName() || DEFAULT, c = document.createElement('canvas');
      await m.draw(c, f, who); setFacts(m.lines(f, who));
      const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/png')); if (!blob) return;
      const fl = new File([blob], 'dalal-street-ledger-poster.png', { type: 'image/png' });
      setFile(fl); setUrl(URL.createObjectURL(blob)); setCanShare(!!navigator.canShare?.({ files: [fl] }));
    } finally { setBusy(false); }
  };
  const share = async () => { if (file) await navigator.share({ files: [file], title: 'The Dalal Street Ledger' }).catch(() => {}); };

  return (
    <div className="poster">
      <h3 className="poster-h">The poster your visit made</h3>
      <p className="poster-note">Drawn in your browser from what you did on this visit. Nothing is uploaded, and it is forgotten when this tab closes.</p>
      <noscript><p className="poster-note">The poster needs JavaScript.</p></noscript>
      <div className="poster-form">
        <label className="poster-name">Starring <input type="text" maxLength={24} value={name} placeholder={DEFAULT} autoComplete="off" spellCheck={false}
          onChange={(e) => { const v = clean(e.target.value); setN(v); setName(v); }} /></label>
        <button className="plate" onClick={make} aria-busy={busy}>{url ? 'Make it again' : 'Make the poster'}</button>
      </div>
      {facts.length > 0 && <ul className="poster-facts" aria-live="polite">{facts.map((l) => <li key={l}>{l}</li>)}</ul>}
      {url && (
        <figure className="poster-out">
          <img src={url} width={1080} height={1350} alt={`Your visit's poster: The Dalal Street Ledger. ${facts.join('. ')}.`} />
          <figcaption className="poster-actions">
            <a className="plate" href={url} download="dalal-street-ledger-poster.png">Download PNG</a>
            {canShare && <button className="plate" onClick={share}>Share</button>}
          </figcaption>
        </figure>
      )}
    </div>
  );
}

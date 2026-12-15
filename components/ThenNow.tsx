'use client';
// Then / Now (two-stories): the pocket watch and the page's folded corner, both turning the room's page between 1950s Bombay and Mumbai
// today (lib/engine flip), and the one-line announcement of each turn. Its own chunk: only rooms with a Story 2 load it, after hydration.
import { useEffect, useRef, useState } from 'react';
import { engine } from '@/lib/engine';

export default function ThenNow({ id, now }: { id: string; now: { then: string; now: string; note: string } }) {
  const [on, setOn] = useState(false), [say, setSay] = useState(''), drag = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null);
  useEffect(() => { setOn(engine.isNow(id)); const off = engine.onFlip((sc, n) => { if (sc !== id) return; setOn(n); setSay(n ? `${now.now} A note reads: “${now.note}”` : now.then); }); return () => { off(); }; }, [id, now]);
  const flip = () => engine.setNow(id, !engine.isNow(id));
  const label = on ? 'Show 1950s Bombay' : 'Show Mumbai today';
  // the page's fold follows the pointer: its corner (the stage's lower right) is held where the pointer is, the fold halfway between
  const at = (e: React.PointerEvent) => {
    const st = (e.currentTarget as HTMLElement).closest('[data-stage]')!.getBoundingClientRect(), n = [1 / Math.hypot(1, 0.62), 0.62 / Math.hypot(1, 0.62)];
    const d1 = st.width * n[0] + st.height * n[1], ptr = (e.clientX - st.left) * n[0] + (e.clientY - st.top) * n[1], L = (d1 + ptr) / 2, R = Math.min(st.width, st.height) * 0.1;
    return Math.max(0, Math.min(1, (d1 + 2 - L) / (d1 + 2 + R * 1.1)));
  };
  return (<>
    <button className="tn-watch plate" aria-pressed={on} aria-label={label} title={label} onClick={flip}>
      <span className="tn-face" aria-hidden="true"><span className="tn-hand" /></span>
      <span className="tn-years" aria-hidden="true"><b className={on ? '' : 'on'}>1950</b> · <b className={on ? 'on' : ''}>2026</b></span>
    </button>
    <button className="tn-corner" aria-label={on ? 'Turn the page back to 1950s Bombay' : 'Turn the page to Mumbai today'} data-now={on || undefined}
      onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { const d = drag.current; if (!d || d.id !== e.pointerId) return; if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return; d.moved = true; const p = at(e); engine.dragFlip(id, engine.isNow(id) ? 1 - p : p); }}
      onPointerUp={(e) => { const d = drag.current; drag.current = null; if (d?.moved) { e.currentTarget.dataset.dragged = ''; engine.dragFlip(id, null); } }}
      onPointerCancel={() => { if (drag.current?.moved) engine.dragFlip(id, null); drag.current = null; }}
      onClick={(e) => { if ('dragged' in e.currentTarget.dataset) { delete e.currentTarget.dataset.dragged; return; } flip(); }}>
      <span aria-hidden="true" />
    </button>
    <div className="sr tn-say" aria-live="polite">{say}</div>
  </>);
}


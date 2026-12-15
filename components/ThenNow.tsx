'use client';
// Then / Now (two-stories): the pocket watch and the page's folded corner, both turning the room's page between 1950s Bombay and Mumbai
// today (lib/engine flip), and the one-line announcement of each turn. Its own chunk: only rooms with a Story 2 load it, after hydration.
import { useEffect, useRef, useState } from 'react';
import { engine } from '@/lib/engine';
import { visit } from '@/lib/visit';

/** Who hears a turn: the watch, the corner, the announcement (every room with a Story 2 on the page). */
const heard = new Set<(scene: string, now: boolean) => void>();
/** Turn a room's page to `now` (Mumbai today) or back. */
function setNow(scene: string, now: boolean) {
  const f = engine.flipOf(scene), to = now ? 1 : 0; if (f.to === to && f.drag === null) return;
  f.from = f.p; f.to = to; f.t0 = performance.now(); f.drag = null; if (now) visit.revealed(scene, 'now');
  heard.forEach((cb) => cb(scene, now));
}
/** A drag of the page corner: `p` 0..1 while dragging, then null to let go (completes past a third of the way, else snaps back). */
function dragFlip(scene: string, p: number | null) {
  const f = engine.flipOf(scene);
  if (p !== null) { f.drag = Math.max(0, Math.min(1, p)); f.p = f.drag; return; }
  if (f.drag === null) return; const was = f.to, d = f.drag; f.drag = null; f.from = d; f.t0 = performance.now();
  f.to = (was === 0 ? d > 0.33 : d > 0.67) ? 1 : 0; if (f.to !== was) { if (f.to) visit.revealed(scene, 'now'); heard.forEach((cb) => cb(scene, f.to === 1)); }
}

export default function ThenNow({ id, now }: { id: string; now: { then: string; now: string; note: string } }) {
  const [on, setOn] = useState(false), [say, setSay] = useState(''), drag = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null);
  useEffect(() => { setOn(engine.isNow(id)); const off = ((cb: (sc: string, n: boolean) => void) => { heard.add(cb); return () => heard.delete(cb); })((sc, n) => { if (sc !== id) return; setOn(n); setSay(n ? `${now.now} A note reads: “${now.note}”` : now.then); }); return () => { off(); }; }, [id, now]);
  const flip = () => setNow(id, !engine.isNow(id));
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
      onPointerMove={(e) => { const d = drag.current; if (!d || d.id !== e.pointerId) return; if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return; d.moved = true; const p = at(e); dragFlip(id, engine.isNow(id) ? 1 - p : p); }}
      onPointerUp={(e) => { const d = drag.current; drag.current = null; if (d?.moved) { e.currentTarget.dataset.dragged = ''; dragFlip(id, null); } }}
      onPointerCancel={() => { if (drag.current?.moved) dragFlip(id, null); drag.current = null; }}
      onClick={(e) => { if ('dragged' in e.currentTarget.dataset) { delete e.currentTarget.dataset.dragged; return; } flip(); }}>
      <span aria-hidden="true" />
    </button>
    <div className="sr tn-say" aria-live="polite">{say}</div>
  </>);
}


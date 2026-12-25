'use client';
// "The Third Witness", the new opening (STORY.md): a rough, playable first minute. The story, the glass and the people are in lib/witness/petal. This is the
// visitor's side: their finger, the words, the buttons, a still version, and what stays on their device.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { FilmKit } from '@/lib/witness/film/paint';
import { Sound } from '@/lib/witness/film/sound';
import { Pane } from '@/lib/witness/petal/pane';
import { NEED, Petal, type Art } from '@/lib/witness/petal/petal';
import type { Pieces } from '@/lib/witness/petal/people';
import { AT, HINTS, type Line } from '@/lib/witness/petal/script';
import type { Kit } from '@/lib/witness/stage';

const BASE = '/lab/witness/', KEEP = 'witness-petal';
type Lab = { petal: Petal; tick: (dt: number) => void; hold: (on: boolean) => void; draws: boolean; gaps: number[]; over: () => boolean };
declare global { interface Window { __petal?: Lab } }
type How = 'mouse' | 'touch' | 'keys';
// [DRAFT] the still version (reduced motion): the same story in pictures that stand still, the glass still takes a finger. to: how far each picture is in the story
const STILLS: { to: number; text: string; does?: 'petal' | 'wipe'; also?: string }[] = [
  { to: 5.2, text: 'Bombay, 1958. The last tram of the night stops at your window. A girl sits in it, bored.' },
  { to: AT.wait, text: 'She has seen you. She leans out and draws four petals on your wet glass. There is room for one more. She looks at it, and then at you.', does: 'petal', also: 'Wait' },
  { to: 15.2, text: 'She grins.' },
  { to: 19.6, text: 'A paper ticket slips off her wrist and slides down your glass, across the fifth petal.' },
  { to: 24.3, text: 'The tram leaves. A man runs after it and is one step short.' },
  { to: 26.2, text: 'A flash. For a moment half of the tram stands in 2026, cut open. Then the lamps die, the rain closes over it, and the rails are empty.' },
  { to: AT.real + 0.7, text: 'He comes to your window with her wet ticket in his hand. “She was real.”' },
  { to: AT.asks + 0.9, text: '' }, { to: AT.too + 1.2, text: '“Then you remember her too.”' },
  { to: AT.wipe, text: 'He looks at the petal, and waits.', does: 'wipe', also: 'Go on' },
  { to: AT.fades - 0.5, text: 'Mumbai, 2026. A young man kneels and listens to the road. “I can hear a tram. There are no trams here.”' },
];

export function ThirdWitnessPetal() {
  const canvas = useRef<HTMLCanvasElement>(null), pane = useRef<HTMLButtonElement>(null), dot = useRef<HTMLDivElement>(null), lab = useRef<Lab | null>(null), sound = useRef<Sound | null>(null);
  const [mode, setMode] = useState<'live' | 'still' | 'none' | null>(null), [run, setRun] = useState(0), [over, setOver] = useState(false), [line, setLine] = useState<Line | null>(null), [talks, setTalks] = useState(false), [hint, setHint] = useState<string | null>(null), [say, setSay] = useState(''), [paused, setPaused] = useState(false), [loud, setLoud] = useState(false), [still, setStill] = useState(0), [by, setBy] = useState<'you' | 'she'>('she'), [ready, setReady] = useState(false), [notes, setNotes] = useState<string | null>(null), overNow = useRef(false), pausedNow = useRef(false);
  const end = useCallback(() => { overNow.current = true; setOver(true); }, []);
  useEffect(() => { pausedNow.current = paused; }, [paused]);
  useEffect(() => { const q = matchMedia('(prefers-reduced-motion: reduce)'), f = () => setMode((m) => (m === 'none' ? m : q.matches ? 'still' : 'live')); f(); q.addEventListener('change', f); return () => q.removeEventListener('change', f); }, []);
  useEffect(() => { const f = () => { const on = loud && !paused && !over && !document.hidden; if (on && !sound.current) sound.current = new Sound(); sound.current?.set(on); }; f(); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, [loud, paused, over]);
  useEffect(() => () => { sound.current?.end(); sound.current = null; }, []);

  useEffect(() => {
    if (mode !== 'live' && mode !== 'still') return; const cv = canvas.current!, pn = pane.current!; let dead = false, raf = 0, petal: Petal | null = null, pointer = -1, how: How = matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse', px = innerWidth / 2, py = innerHeight / 2, there = false, hovers: [number, number] | null = null; const off: (() => void)[] = []; overNow.current = false;
    const on = (t: EventTarget, n: string, f: (e: never) => void, o?: AddEventListenerOptions) => { t.addEventListener(n, f as EventListener, o); off.push(() => t.removeEventListener(n, f as EventListener, o)); }, at = (e: { clientX: number; clientY: number }): [number, number] => [e.clientX / innerHeight, e.clientY / innerHeight];
    // one finger draws; a second one does nothing. Whatever it does, the page stays where it is
    on(pn, 'pointerdown', (e: PointerEvent) => { if (pointer !== -1 || !petal || pausedNow.current || (e.pointerType === 'mouse' && e.button)) return; pointer = e.pointerId; how = e.pointerType === 'touch' ? 'touch' : 'mouse'; there = true; px = e.clientX; py = e.clientY; try { pn.setPointerCapture(e.pointerId); } catch { /* already gone */ } petal.touch('down', ...at(e), how as 'mouse'); });
    on(pn, 'pointermove', (e: PointerEvent) => { if (!petal || pausedNow.current) return; if (e.pointerId === pointer) { const all = e.getCoalescedEvents?.() ?? []; for (const q of all.length ? all : [e]) petal.touch('move', ...at(q), how as 'mouse'); } else if (pointer !== -1 || e.pointerType === 'touch') return; else { const p = at(e); if (hovers && !petal.story.takes) petal.water.push(...petal.on(...hovers), ...petal.on(...p), 0.012, 0.35); hovers = p; how = 'mouse'; } there = true; px = e.clientX; py = e.clientY; });
    const up = (e: PointerEvent) => { if (e.pointerId !== pointer) return; pointer = -1; petal?.touch(e.type === 'pointerup' ? 'up' : 'stop', ...at(e), how as 'mouse'); keep(); }; on(pn, 'pointerup', up); on(pn, 'pointercancel', up); on(pn, 'lostpointercapture', up); on(pn, 'contextmenu', (e: Event) => { if (how === 'touch') e.preventDefault(); }); on(pn, 'touchmove', (e: TouchEvent) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    on(window, 'keydown', (e: KeyboardEvent) => { if (overNow.current) return; if (e.key === 'Escape') { end(); return; } if (e.key === 'p' || e.key === 'P') { setPaused((v) => !v); return; } if ((e.key !== ' ' && e.key !== 'Enter') || (document.activeElement !== pn && document.activeElement !== document.body)) return; if (e.key === 'Enter' && document.activeElement !== pn) return; e.preventDefault(); if (e.repeat || !petal || pausedNow.current) return; how = 'keys'; there = false; petal.key(); });
    /** what they drew stays on this device: the last ticket will print it */
    const keep = () => { try { if (petal!.marks.lines.some((l) => l.who === 'you' && !l.wide)) localStorage.setItem(KEEP, JSON.stringify(petal!.marks.keep())); } catch { /* it stays in this visit */ } };

    // a phone can take the graphics away: begin again on a new canvas
    on(cv, 'webglcontextlost', (e: Event) => { e.preventDefault(); if (!dead) { setReady(false); setRun((v) => v + 1); } });

    (async () => {
      const get = async (n: string) => { const r = await fetch(BASE + n + '.webp'); if (!r.ok) throw new Error(n + ' ' + r.status); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }); }, json = async <T,>(n: string) => (await fetch(BASE + n)).json() as Promise<T>;
      const [kit, film, art, pieces, p58] = await Promise.all([json<Kit>('kit.json'), json<FilmKit>('film.json'), json<Art>('petal/petal.json'), json<Pieces>('petal2/petal2.json'), get('p58'), document.fonts?.ready]); if (dead) return;
      const stage = new Pane(cv, kit), small = Math.min(innerWidth, innerHeight) < 600; let scale = Math.min(devicePixelRatio || 1, small ? 1.6 : 1.25), held = mode === 'still', n_ = 0, slow = 0, tried = -1, before = scale, stuck = false; const fit = () => { cv.width = Math.round(innerWidth * scale); cv.height = Math.round(innerHeight * scale); stage.size(cv.width, cv.height); petal?.resize(); if (held) petal?.step(1e-4); }; stage.size((cv.width = Math.round(innerWidth * scale)), (cv.height = Math.round(innerHeight * scale))); petal = new Petal(stage, film, art, pieces); petal.calm = mode === 'still'; on(window, 'resize', fit);
      const give = (n: string, b: ImageBitmap) => { stage.add(n.replace(/^petal2?\//, ''), b); petal!.here.add(n); }; give('p58', p58);
      const rest = [...new Set(NEED.flatMap(([, n]) => n))].filter((n) => n !== 'p58'), next = async (): Promise<void> => { const n = rest.shift(); if (!n || dead) return; const b = await get(n); if (dead) return; give(n, b); return next(); }; Promise.all([next(), next(), next(), next()]).then(() => { petal!.all = true; setReady(true); }).catch((e) => { console.warn('petal:', e); if (!dead) setMode('none'); });
      let lineOn = '', hintOn: string | null = null, told = false, wiped = false; const query = new URLSearchParams(location.search).has('notes');
      const tick = (dt: number) => {
        const f = petal!, st = f.story; f.step(dt, L.draws); { const q = sound.current; if (q?.on) { q.step(f.hear()); for (const r of f.rings) q.ring(r); } f.rings.length = 0; }
        if (dot.current) { dot.current.style.transform = `translate(${px}px,${py}px)`; dot.current.style.opacity = there && how === 'mouse' && st.takes ? '.8' : '0'; dot.current.dataset.down = pointer !== -1 ? '1' : '0'; }
        const l = st.line; if ((l?.say ?? '') !== lineOn) { lineOn = l?.say ?? ''; setTalks(!!l); if (l) { setLine(l); setSay((l.who === '26' ? 'Mumbai, 2026. A young man kneels and listens to the road: ' : l.who === '58' ? 'The man at your window: ' : '') + l.say); } }
        const h = st.hint ? HINTS[how] : null; if (h !== hintOn) { hintOn = h; setHint(h); if (h) setSay(h); }
        if (st.hold === 'petal' && !told) { told = true; setSay('A girl leans out of the tram and has drawn four petals on your glass. There is room for a fifth. She looks at you. Press Space to draw it.'); } if (st.by && !wiped && st.s > AT.wait) { wiped = true; setBy(st.by); keep(); setSay(st.by === 'you' ? 'You drew the fifth petal. Through it you see the same street in 2026. She grins.' : 'She draws the fifth petal herself, and grins.'); }
        if (st.over && !overNow.current) { if (query) setNotes(f.first < 0 || f.began < 0 ? 'They did not touch the glass.' : f.first < f.began ? 'First touch: before she had asked.' : `First touch: ${(f.first - f.began).toFixed(1)} seconds after she began to wait.`); end(); }
      };
      const L: Lab = { petal, tick, hold: (v) => { held = v; }, draws: true, gaps: [], over: () => overNow.current }; window.__petal = lab.current = L; tick(0.001); cv.dataset.on = '1'; { const f = document.getElementById('wit-first'); setTimeout(() => { if (f && !dead) f.dataset.off = '1'; }, 900); } let last = 0;
      const frame = (n: number) => { if (dead) return; raf = requestAnimationFrame(frame); if (held || pausedNow.current || overNow.current || document.hidden) { last = 0; return; } const gap = last ? n - last : 16.7; last = n; if (gap > 400) return; L.gaps.push(gap); if (L.gaps.length > 12000) L.gaps.shift(); tick(Math.min(gap, 64) / 1000); n_++; if (gap > 21) slow++; if (n_ >= 90) { /* too slow: a little less sharp; if that didn't help, back */ const floor = small ? 1 : 0.8; if (tried >= 0) { if (slow > tried * 0.7) { scale = before; stuck = true; fit(); } tried = -1; } else if (slow > 30 && scale > floor && !stuck) { before = scale; tried = slow; scale = Math.max(floor, scale * 0.8); fit(); } n_ = slow = 0; } }; if (mode === 'live') raf = requestAnimationFrame(frame);
    })().catch((e) => { console.warn('petal:', e); if (!dead) setMode('none'); });
    return () => { dead = true; setReady(false); cancelAnimationFrame(raf); off.forEach((f) => f()); delete window.__petal; lab.current = null; };
  }, [mode, run, end]);

  // the still version: the story runs on unseen to the next picture, and stops there
  const go = useCallback((i: number, does: boolean) => { const L = lab.current; if (!L) return; const p = L.petal, st = p.story, q = STILLS[i]; if (!q || (st.hold === 'wipe' && !does)) { end(); return; } L.draws = false; if (does) p.key(); let n = 0; while (st.s < q.to - 1e-3 && !st.over && n++ < 6000) { if (st.hold && q.to <= st.s) break; L.tick(1 / 30); } if (q.does === 'petal') for (let k = 0; k < 108; k++) L.tick(1 / 30); /* on until she has shown the place and looks at us */ L.draws = true; L.tick(1e-3); if (st.over) end(); else setStill(i); }, [end]);
  useEffect(() => { if (mode === 'still' && ready && !over) go(0, false); }, [mode, ready, run, go, over]);
  const again = () => { setOver(false); setLine(null); setTalks(false); setHint(null); setStill(0); setNotes(null); setPaused(false); setReady(false); setBy('she'); setRun((v) => v + 1); requestAnimationFrame(() => pane.current?.focus({ preventScroll: true })); }, q = STILLS[still];
  return (
    <main className="ptl" data-mode={mode ?? ''}>
      <h1 className="sr">The Third Witness</h1>
      {mode !== 'none' && <><canvas className="ptl-c" key={run} ref={canvas} aria-hidden="true" /><button type="button" ref={pane} className="ptl-pane" tabIndex={over ? -1 : 0} aria-label="Your window, wet with rain. Press Space to draw on the glass, and to wipe it." /><div className="ptl-hand" ref={dot} aria-hidden="true" /></>}
      {mode === 'live' && !over && <><div className="ptl-say" data-who={line?.who ?? ''}><p className="ptl-line" data-up={talks ? '1' : '0'}>{line?.say}</p></div><p className="ptl-hint" data-up={hint ? '1' : '0'}>{hint}</p></>}
      {mode === 'still' && !over && ready && <div className="ptl-card" role="group" aria-label="The story, picture by picture"><p aria-live="polite">{q.text || (by === 'you' ? 'His eyes find the petal, then you. “You drew that?”' : 'His eyes find the petal, then you. “You saw her draw that?”')}</p><div>{q.does && <button type="button" onClick={() => go(still + 1, true)}>{q.does === 'petal' ? 'Draw the fifth petal' : 'Wipe the glass'}</button>}<button type="button" onClick={() => go(still + 1, false)}>{q.also ?? 'Go on'}</button></div></div>}
      {!over && <div className="ptl-tools">{mode === 'live' && <><button type="button" className="ptl-loud" onClick={() => setLoud(!loud)} aria-pressed={loud}>{loud ? 'Sound: on' : 'Sound: off'}</button><button type="button" onClick={() => setPaused(!paused)} aria-pressed={paused}>{paused ? 'Play' : 'Pause'}</button></>}<button type="button" onClick={end}>Skip</button></div>}
      {over && <div className="ptl-end"><button type="button" onClick={again} autoFocus>Again</button>{notes && <p>{notes}</p>}</div>}
      {mode === 'none' && !over && <p className="ptl-plain">This test needs WebGL. The film is told in pictures <a href="/lab/third-witness/film">here</a>.</p>}
      <p className="sr" aria-live="polite">{say}</p>
      <noscript><p className="ptl-plain">A film that needs JavaScript. <a href="/">Open the site</a></p></noscript>
    </main>
  );
}

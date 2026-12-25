'use client';
// "The Third Witness", the whole film (STORY.md). The script, the shots and the drawings are
// in lib/witness/film. This part is the visitor's side: their hand, the words, the slip they carry, the ledger, the tram's door into the site, and what
// happens if they don't help.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Hand } from '@/lib/witness/acts';
import { ALONE, NAMES, SCENE, WAITS, type Act, type Line } from '@/lib/witness/film/script';
import { NEEDS, type FilmKit } from '@/lib/witness/film/paint';
import { Film } from '@/lib/witness/film/shots';
import { Sound } from '@/lib/witness/film/sound';
import { ART, Stage, type Kit, type Stroke } from '@/lib/witness/stage';

const BASE = '/lab/witness/', KEEP = 'witness-mark', SITE = '/?film=0';
type Lab = { film: Film; tick: (dt: number) => void; hold: (on: boolean) => void; draws: boolean; act: (a: Act) => void; gaps: number[]; ready: number; phase: () => string };
declare global { interface Window { __film3?: Lab } }
type How = 'mouse' | 'touch' | 'keys'; type Phase = 'film' | 'site' | 'waiting';
/** a line through the points of a wipe, in a box 100 by 46 */
const path = (m: [number, number][]) => { if (m.length < 2) return ''; const xs = m.map((p) => p[0]), ys = m.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), k = Math.min(100 / Math.max(0.02, Math.max(...xs) - x0), 46 / Math.max(0.02, Math.max(...ys) - y0)); const q = m.map((p) => [(p[0] - x0) * k, (p[1] - y0) * k]); let d = `M${q[0][0].toFixed(1)} ${q[0][1].toFixed(1)}`; for (let i = 1; i < q.length - 1; i++) d += `Q${q[i][0].toFixed(1)} ${q[i][1].toFixed(1)} ${((q[i][0] + q[i + 1][0]) / 2).toFixed(1)} ${((q[i][1] + q[i + 1][1]) / 2).toFixed(1)}`; return d + `L${q.at(-1)![0].toFixed(1)} ${q.at(-1)![1].toFixed(1)}`; };
const WHO: Record<Line['who'], [string, string]> = { '58': ['The man of 1958: ', '1958'], '26': ['The man of 2026: ', '2026'], signal: ['The signalman of 1958: ', 'Signalman, 1958'], police: ['The traffic officer of 2026: ', 'Traffic officer, 2026'], card58: ['', ''], card26: ['', ''], bell: ['A tram bell, far away: ', ''] };
const STILLS: { img: string; alt: string; text: string; do?: string }[] = [ // [DRAFT] the still version: reduced motion, or no WebGL2
  { img: '1', alt: 'Through a wet window: a red tram very close, its window open. A little girl leans out and draws a flower on our glass, beside her own face.', text: 'Bombay, 1958. The last tram of the night. A bored girl sees you, the first person who does. She reaches out of the open window and draws a flower on your glass. A man runs for the tram and is one step short. Lightning: its front half stands in 2026, cut open, its lamps and passengers still inside. Then the rails are empty.' },
  { img: '2', alt: 'The man in the hat stands close to the glass and looks at you. Her flower is on the glass beside him.', text: '“You saw that, didn’t you?”', do: 'Tap the glass' },
  { img: '2', alt: 'He is still there, relieved. He looks at the flower.', text: '“Good. Then I’m not mad.” He sees the flower. “That’s hers. She was on it.”', do: 'Wipe the flower away' },
  { img: '3', alt: 'Where the flower was: Mumbai, 2026. A young man in a hoodie, with the same face, kneels with his palm flat on the road and listens.', text: '2026: “I can hear a tram. There are no trams here.” 1958: “Who are you looking at?” He turns round. Nothing.' },
  { img: '4', alt: 'One tram, seen from the side, in front of one house. Its back half stands in 1958, its front half in 2026. A red light on each side.', text: 'The signalman, 1958: “I can’t send it till they clear the line.” The traffic officer, 2026: “I can’t clear the line till it comes.”' },
  { img: '5', alt: 'The man of 1958 presses a paper slip to your glass: Tram waiting. Clear the line?', text: '“You can see them both.” He presses the signalman’s slip to your glass. “Take it across.”', do: 'Carry the slip across' },
  { img: '6', alt: 'Both lights are green. Two hands meet on the line between the years, and the glass cracks.', text: 'On the other side the slip is a message on the officer’s phone. Under it stands: 68 years ago. He reads it twice and turns his light green, and the green runs back to 1958. The man in the hat smiles. Two hands meet on the glass. “Now.”', do: 'Press the glass' },
  { img: '7', alt: 'Seen past the shoulder of the man in the hat, in a window of the passing tram: the young man of 2026. Both have a finger at their glasses.', text: 'The tram rolls between them, and in its windows each sees the other. They tilt their heads together. One touches his glasses; the other, surprised, does the same. “You look familiar.” 2026: a bell, far away, and nobody. He grins. “There are no trams here.”' },
  { img: '8', alt: 'The man in the hat hangs laughing on the pole of the moving tram. The girl waves from her window.', text: '1958: he runs, slips, nearly misses it again, and catches it.' },
  { img: '9', alt: 'He stands on the footboard at your window. The board above him reads: Neel Kachhadia, Backend engineer.', text: 'In his ledger: Witnesses: 3. The third is you. The board above him reads Neel Kachhadia, Backend engineer. “Come on. There are other cases.”' },
];

export function ThirdWitnessFilm() {
  const canvas = useRef<HTMLCanvasElement>(null), pane = useRef<HTMLButtonElement>(null), dot = useRef<HTMLDivElement>(null), slip = useRef<HTMLDivElement>(null), board = useRef<HTMLDivElement>(null), frame_ = useRef<HTMLDivElement>(null), lab = useRef<Lab | null>(null);
  const [mode, setMode] = useState<'live' | 'still'>('live'), [phase, setPhase] = useState<Phase>('film'), [line, setLine] = useState<Line | null>(null), [talks, setTalks] = useState(false), [hint, setHint] = useState<string | null>(null), [say, setSay] = useState(''), [end, setEnd] = useState(''), [mark, setMark] = useState(''), [site, setSite] = useState(false), [open, setOpen] = useState(false), [paused, setPaused] = useState(false), [still, setStill] = useState(0), [run, setRun] = useState(0), phaseNow = useRef<Phase>('film'), pausedNow = useRef(false), sound = useRef<Sound | null>(null), [loud, setLoud] = useState(false);
  const go = useCallback((p: Phase) => { phaseNow.current = p; setPhase(p); if (p !== 'film') setSite(true); }, []);
  useEffect(() => { pausedNow.current = paused; }, [paused]);
  // sound: only if asked for, and only while the film plays
  useEffect(() => { const f = () => { const on = loud && !paused && phase === 'film' && !document.hidden; if (on && !sound.current) sound.current = new Sound(); sound.current?.set(on); }; f(); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, [loud, paused, phase]);
  useEffect(() => () => { sound.current?.end(); sound.current = null; }, []);
  useEffect(() => { const q = matchMedia('(prefers-reduced-motion: reduce)'), f = () => setMode(q.matches ? 'still' : 'live'); f(); q.addEventListener('change', f); return () => q.removeEventListener('change', f); }, []);

  useEffect(() => {
    if (mode !== 'live') return; const cv = canvas.current!, pn = pane.current!; let dead = false, raf = 0; const off: (() => void)[] = [];
    const on = (t: EventTarget, n: string, f: (e: never) => void) => { t.addEventListener(n, f as EventListener); off.push(() => t.removeEventListener(n, f as EventListener)); };
    const hand: Hand = { x: 0.5, y: 0.5, there: false, moved: -9 }; let px = innerWidth / 2, py = innerHeight / 2, lastX = -1, lastY = -1, down = false, how: How = matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse', from: [number, number] | null = null, moved = 0, pts: [number, number][] = [], film: Film | null = null, sweep = -1, drag = -1; const first: [number, number][] = []; let kept = false;
    const wait = () => film?.dir.wait ?? null, near = (a: Act) => { if (!film) return false; const w = WAITS.find((q) => q.act === a)!; return !film.dir.done.has(a) && film.dir.s >= w.at - w.early && film.dir.s <= w.at + 0.01; };
    const seen = (x: number, y: number) => { px = x; py = y; hand.there = true; hand.moved = film?.t ?? 0; };
    on(pn, 'pointerdown', (e: PointerEvent) => { if (!e.isPrimary) return; how = e.pointerType === 'touch' ? 'touch' : 'mouse'; down = true; from = [e.clientX, e.clientY]; moved = 0; lastX = e.clientX; lastY = e.clientY; seen(e.clientX, e.clientY); film?.dir.trying(); try { pn.setPointerCapture(e.pointerId); } catch { /* gone already */ } if (near('press')) film!.act('press'); });
    on(pn, 'pointermove', (e: PointerEvent) => { if (e.pointerType === 'touch' && !down) return; if (e.pointerType !== 'touch') how = 'mouse'; const dx = e.clientX - px; if (from) moved = Math.max(moved, Math.hypot(e.clientX - from[0], e.clientY - from[1])); for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) pts.push([q.clientX, q.clientY]); if (down && from && film && wait() === 'carry') film.carry(dx / (innerWidth * (film.phone ? 0.48 : 0.38))); seen(e.clientX, e.clientY); });
    on(pn, 'pointerup', (e: PointerEvent) => { if (down && moved < 14 && film) { film.tap(e.clientX / innerWidth, e.clientY / innerHeight); } if (wait() === 'carry' && film!.carried > 0.5) drag = 0; down = false; from = null; if (e.pointerType === 'touch') { lastX = lastY = -1; pts = []; } }); on(pn, 'pointercancel', () => { down = false; from = null; pts = []; }); on(pn, 'contextmenu', (e: Event) => { if (how === 'touch') e.preventDefault(); });
    const key = (e: KeyboardEvent) => { if (phaseNow.current !== 'film') return; const k = e.key; if (k === 'Escape') { go('site'); return; } if (k === 'p' || k === 'P') { setPaused((v) => !v); return; } if (document.activeElement !== pn && document.activeElement !== document.body) return; if (!(k === ' ' || k === 'Enter' || k.startsWith('Arrow'))) return; e.preventDefault(); if (e.repeat) return; how = 'keys'; film?.dir.trying(); if (!film) return; if (near('tap')) film.tap(0.62, 0.42); else if (near('wipe')) sweep = 0; else if (near('carry')) drag = 0; else if (near('press')) film.act('press'); }; on(window, 'keydown', key);

    (async () => {
      // the street and his walk first: the tram can come with those two; the rest arrives behind it
      const get = async (n: string) => createImageBitmap(await (await fetch(BASE + n + '.webp')).blob(), { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }), give = (n: string, b_: ImageBitmap) => { film!.stage.add(n, b_); film!.here.add(n); };
      const [kit, art, p58] = await Promise.all([fetch(BASE + 'kit.json').then((q) => q.json() as Promise<Kit>), fetch(BASE + 'film.json').then((q) => q.json() as Promise<FilmKit>), get('p58')]); if (dead) return;
      const stage = new Stage(cv, kit), small = Math.min(innerWidth, innerHeight) < 600; let scale = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.25), held = false, n_ = 0, slow = 0, tried_ = -1, before = scale, stuck = false; const fit = () => { cv.width = Math.round(innerWidth * scale); cv.height = Math.round(innerHeight * scale); stage.size(cv.width, cv.height); film?.resize(); }; fit(); film = new Film(stage, art); give('p58', p58); on(window, 'resize', fit);
      const rest = [...new Set([...NEEDS.flatMap(([, n]) => n), ...ART])].filter((n) => n !== 'p58'), next = async (): Promise<void> => { const n = rest.shift(); if (!n || dead) return; const b_ = await get(n); if (dead) return; give(n, b_); return next(); }; Promise.all([next(), next(), next()]).then(() => { film!.all = true; }).catch((e) => { console.warn('film:', e); if (!dead) setMode('still'); });
      let lineOn: Line | null = null, hintOn: string | null = null, endOn = '', scene = ''; const told = new Set<string>();
      const tick = (dt: number) => {
        const f = film!, W = innerWidth, H = innerHeight, d = f.dir, b = f.box();
        if (sweep >= 0) { const u = Math.min(1, (sweep += dt / 1.3)); pts.push([(b.x + b.w * (0.5 - 0.55 * Math.cos(u * Math.PI * 4))) * H, (b.y + b.h * (0.05 + u * 0.85)) * H]); seen(...pts.at(-1)!); if (u >= 1) { sweep = -1; if (near('wipe')) f.act('wipe'); } }
        if (drag >= 0) { drag += dt; f.carry(dt / 1.1); if (d.done.has('carry')) drag = -1; }
        const strokes: Stroke[] = []; for (const [x, y] of pts) { if (lastX < 0) { lastX = x; lastY = y; continue; } if (Math.hypot(x - lastX, y - lastY) < 2) continue; const wiping = near('wipe') || d.done.has('wipe'); const q = f.wipe({ ax: lastX / H, ay: lastY / H, bx: x / H, by: y / H, w: small ? 0.07 : 0.085, firm: 1, seed: (d.s * 0.37) % 7 }); if (q) { strokes.push(q); if (wiping && !kept) first.push([x / H, y / H]); } lastX = x; lastY = y; } pts = [];
        if (!kept && d.done.has('wipe') && f.t - (f.did.wipe ?? 0) > 1.4) { kept = true; const s = Math.max(1, Math.ceil(first.length / 60)), m = first.filter((_, i) => i % s === 0 || i === first.length - 1).map((p) => p.map((v) => +v.toFixed(3)) as [number, number]); f.mark = m; setMark(path(m)); try { localStorage.setItem(KEEP, JSON.stringify(m)); } catch { /* it stays in this visit */ } }
        const V = stage.view; hand.x = V[0] + (px / W) * V[2]; hand.y = V[1] + (py / H) * V[3]; f.step(dt, hand, strokes, L.draws); { const q = sound.current; if (q?.on) { q.step(f.hear(hand)); for (const r of f.rings) q.ring(r); } f.rings.length = 0; }
        if (dot.current) { dot.current.style.transform = `translate(${px}px,${py}px)`; dot.current.style.opacity = hand.there && how === 'mouse' && d.s < SCENE.through && d.alone < 0 ? '.85' : '0'; dot.current.dataset.down = down ? '1' : '0'; }
        const l = d.line; if (l?.say !== lineOn?.say) { lineOn = l; setTalks(!!l); if (l) setLine(l); if (l) setSay(WHO[l.who][0] + l.say); }
        const h = d.hint && d.wait ? WAITS.find((q) => q.act === d.wait)!.hint[how] : null; if (h !== hintOn) { setHint((hintOn = h)); if (h) setSay(h); }
        for (const w of WAITS) if (d.done.has(w.act) && !told.has(w.act)) { told.add(w.act); setSay(w.done); } if (d.scene !== scene) { scene = d.scene; cv.dataset.scene = scene; }
        const e = d.s < 126.8 || d.alone >= 0 ? '' : d.s < 131.8 ? 'ledger' : d.s < 135.2 ? 'board' : d.s < 138.9 ? 'draft' : 'open'; if (e !== endOn) setEnd((endOn = e)); if (d.s > 127 || d.alone > 5) setSite(true); if (d.over && phaseNow.current === 'film') go('site'); if (d.alone > ALONE.open && phaseNow.current === 'film') go('waiting');
        // the slip (paper on his side of the line, a message on the other), the board, the door: they go with the picture
        const sl = slip.current, bo = board.current, fr = frame_.current; if (sl) { const w = sl.offsetWidth; sl.style.opacity = String(f.slip.on); sl.style.transform = `translate(${f.slip.x * W - w / 2}px,${f.slip.y * H - sl.offsetHeight / 2}px) scale(${f.slip.k}) rotate(${(1 - f.carried) * -3}deg)`; sl.style.setProperty('--cut', f.slip.sent ? '-20px' : Math.max(-20, Math.min(w + 20, W / 2 - (f.slip.x * W - (w * f.slip.k) / 2)) / f.slip.k) + 'px'); }
        if (bo) { bo.style.opacity = String(f.board.on * (1 - Math.min(1, Math.max(0, (f.zoom - 1.15) * 5)))); bo.style.setProperty('--roll', String(f.board.roll)); bo.style.setProperty('--role', String(f.board.role)); }
        { const q = f.door, ox = (q.x + q.w / 2) * W, oy = Math.min(H * 0.7, (q.y + q.h / 2) * H), k = f.zoom, u = Math.max(0, Math.min(1, (k - 1.5) / 1.2)); cv.style.transform = k > 1 ? `scale(${k})` : ''; cv.style.transformOrigin = `${ox}px ${oy}px`; if (fr) { const at = (v: number, o: number) => o + (v - o) * k, x0 = at(q.x * W, ox), x1 = at((q.x + q.w * q.open) * W, ox), y0 = at(q.y * H, oy), y1 = at((q.y + q.h) * H, oy), m = (v: number) => Math.max(0, v * (1 - u)); fr.style.visibility = q.on && q.open > 0.01 ? 'visible' : ''; fr.style.clipPath = q.on ? `inset(${m(y0)}px ${m(W - x1)}px ${m(H - y1)}px ${m(x0)}px)` : ''; } }
      };
      const L: Lab = { film, tick, hold: (v) => { held = v; }, draws: true, act: (a) => { if (a === 'tap') film!.tap(0.62, 0.42); else film!.act(a); }, gaps: [], ready: performance.now(), phase: () => phaseNow.current }; window.__film3 = lab.current = L; let last = 0; tick(0.001); cv.dataset.on = '1'; { const f_ = document.getElementById('wit-first'); setTimeout(() => { if (f_ && !dead) f_.dataset.off = '1'; }, 900); }
      const frame = (n: number) => { if (dead) return; raf = requestAnimationFrame(frame); if (held || pausedNow.current || phaseNow.current !== 'film' || document.hidden) { last = 0; return; } const gap = last ? n - last : 16.7; last = n; if (gap > 400) return; L.gaps.push(gap); if (L.gaps.length > 12000) L.gaps.shift(); tick(Math.min(gap, 64) / 1000); n_++; if (gap > 21) slow++; if (n_ >= 90) { const floor = small ? 1 : 0.8; if (tried_ >= 0) { if (slow > tried_ * 0.7) { scale = before; stuck = true; fit(); } tried_ = -1; } else if (slow > 30 && scale > floor && !stuck) { before = scale; tried_ = slow; scale = Math.max(floor, scale * 0.8); fit(); } n_ = slow = 0; } }; raf = requestAnimationFrame(frame);
    })().catch((e) => { console.warn('film:', e); if (!dead) setMode('still'); });
    return () => { dead = true; cancelAnimationFrame(raf); off.forEach((f) => f()); delete window.__film3; lab.current = null; };
  }, [mode, go, run]);

  const back = () => { const f = lab.current?.film; if (f) f.dir.back(); go('film'); pane.current?.focus(); }, again = () => { setEnd(''); setLine(null); setTalks(false); setHint(null); setMark(''); setSite(false); setOpen(false); setStill(0); setHint(null); go('film'); setRun((v) => v + 1); }, q = STILLS[still];
  return (
    <main className="twf" data-phase={phase} data-end={end} data-mode={mode}>
      <h1 className="sr">The Third Witness</h1>
      {mode === 'live' ? <><canvas className="twf-c" key={run} ref={canvas} aria-hidden="true" /><button type="button" ref={pane} className="twf-pane" tabIndex={phase === 'film' ? 0 : -1} aria-label="The window. Press Space when he asks for your help." /><div className="twf-hand" ref={dot} aria-hidden="true" />
        <div className="twf-slip" ref={slip} aria-hidden="true"><p className="twf-paper">Tram waiting. Clear the line?</p><div className="twf-phone"><p>Tram waiting. Clear the line?</p><small>68 years ago</small></div></div>
        <div className="twf-say" data-who={line?.who ?? ''}><p className="twf-line" data-up={talks ? '1' : '0'}>{line && WHO[line.who][1] && <b>{WHO[line.who][1]}</b>}{line?.say}</p></div><p className="twf-hint" data-up={hint ? '1' : '0'}>{hint}</p>
        <div className="twf-board" ref={board}><p className="twf-name"><span>Neel Kachhadia</span></p><p className="twf-role">Backend engineer</p></div>
        {end && <div className="twf-end" data-end={end}>
          <div className="twf-book" aria-hidden={end !== 'ledger'}><div className="twf-page"><div className="twf-left"><p className="twf-case">The last tram, 1958</p><p className="twf-count">Witnesses: 3</p></div>
            <ol><li><svg viewBox="0 0 120 40" aria-label="signed, 1958"><path pathLength={1} d="M4 30C12 4 20 6 18 26S30 8 36 12 30 32 42 24 52 8 56 20 62 30 70 18 84 14 88 24 100 22 116 12" /></svg><span>1958</span></li><li><svg viewBox="0 0 120 40" aria-label="signed, 2026"><path pathLength={1} d="M4 30C10 6 20 4 19 25S31 9 37 13 32 31 43 24 53 9 57 20 64 29 71 18 83 15 90 23 102 20 114 9" /></svg><span>2026</span></li>
              <li className="twf-you"><svg viewBox="-3 -3 106 52" role="img" aria-label="signed by you: your own wipe, drawn in ink">{mark && <path pathLength={1} d={mark} />}</svg><span>you</span></li></ol></div></div>
          <p className="twf-draft">Two worlds that couldn’t see each other. Someone had to carry the message.</p></div>}</>
        : phase === 'film' && <div className="twf-still"><img src={`${BASE}film/${q.img}.webp`} alt={q.alt} /><div className="twf-card"><p>{q.text}</p><button type="button" onClick={() => (still < STILLS.length - 1 ? setStill(still + 1) : go('site'))}>{q.do ?? (still < STILLS.length - 1 ? 'Go on' : 'Open the site')}</button></div></div>}
      {/* behind the door: a picture of the site's first scene. The site itself loads when the film is over, so that it never takes a frame from it */}
      {site && <div className="twf-site" ref={frame_}>{phase !== 'film' && <iframe src={SITE} title="The site" onLoad={() => setTimeout(() => setOpen(true), 900)} />}<picture data-off={open && phase !== 'film' ? '1' : '0'}><source media="(max-aspect-ratio: 4/5)" srcSet={`${BASE}door-t.webp`} /><img src={`${BASE}door-w.webp`} alt="" /></picture></div>}
      {phase === 'film' && <div className="twf-tools">{mode === 'live' && <button type="button" className="twf-loud" onClick={() => setLoud(!loud)} aria-pressed={loud}>{loud ? 'Sound: on' : 'Sound: off'}</button>}{mode === 'live' && <button type="button" onClick={() => setPaused(!paused)} aria-pressed={paused}>{paused ? 'Play' : 'Pause'}</button>}<button type="button" onClick={() => go('site')}>Skip</button></div>}
      {phase === 'waiting' && <button type="button" className="twf-hang" onClick={back} aria-label="Half a tram still hangs over the street, and he is waiting. Go back and help."><img src={`${BASE}tc.webp`} alt="" /></button>}
      {phase === 'site' && <button type="button" className="twf-again" onClick={again}>Watch the film</button>}
      <p className="sr" aria-live="polite">{say}</p>
      <noscript><p className="twf-plain">A film that needs JavaScript. <a href="/">Open the site</a></p></noscript>
      <span className="sr">{NAMES.length} scenes</span>
    </main>
  );
}

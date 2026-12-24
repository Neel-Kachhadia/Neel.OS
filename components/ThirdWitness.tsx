'use client';
// "The Third Witness", a twenty-second test. The screen is a wet window: 1958 through the rain, 2026 where a hand has wiped it.
// Mouse: moving it wipes. Touch: a finger wipes. Keyboard: arrow keys move the hand, Space wipes across. Reduced motion, or no WebGL2: two still
// pictures and a switch. The man (lib/witness/acts), the water (lib/witness/water) and the picture (lib/witness/stage) know nothing of the page.
import { useEffect, useRef, useState } from 'react';
import { HEAL, LENS, Man, NEAR, Other, type Hand } from '@/lib/witness/acts';
import { ART, Stage, type Kit, type Stroke } from '@/lib/witness/stage';
import { Water } from '@/lib/witness/water';

const LINE = 'You saw that, didn’t you?'; // [DRAFT] STORY.md
const HINT = { mouse: 'Wipe the glass', touch: 'Wipe the glass with your finger', keys: 'Wipe the glass: arrow keys, or Space' }; // [DRAFT]
const BASE = '/lab/witness/';
type Lab = { man: Man; other: Other; stage: Stage; water: Water; /** hold the clock, and step it by hand (recordings, tests) */ hold: (on: boolean) => void; tick: (dt: number) => void; hand: Hand; gaps: number[]; scale: () => number; /** 1: the two years change places (for the still pictures) */ swap: number; /** false: his clock runs and nothing is drawn (tests) */ draws: boolean; ready: number; /** pictures that have arrived, and when the last did */ loaded: number; all: number };
declare global { interface Window { __witness?: Lab } }

export function ThirdWitness() {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), pane = useRef<HTMLButtonElement>(null), dot = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'live' | 'still'>('live'), [line, setLine] = useState(false), [hint, setHint] = useState(false), [how, setHow] = useState<keyof typeof HINT>('mouse'), [say, setSay] = useState(''), [year, setYear] = useState<1958 | 2026>(1958), [ready, setReady] = useState(false);

  useEffect(() => { const q = matchMedia('(prefers-reduced-motion: reduce)'), f = () => setMode(q.matches ? 'still' : 'live'); f(); q.addEventListener('change', f); return () => q.removeEventListener('change', f); }, []);
  useEffect(() => { if (mode === 'still') setSay('A wet window. Bombay, 1958, at night, in the rain. A young man in a coat and hat raises a lantern to the glass and looks at you: “' + LINE + '” Two buttons change the year.'); }, [mode]);

  useEffect(() => {
    if (mode !== 'live') return; const el = root.current!, cv = canvas.current!, pn = pane.current!; let dead = false, raf = 0; const off: (() => void)[] = [];
    const on = <T extends EventTarget>(t: T, n: string, f: (e: never) => void, o?: AddEventListenerOptions) => { t.addEventListener(n, f as EventListener, o); off.push(() => t.removeEventListener(n, f as EventListener, o)); };
    if (matchMedia('(pointer: coarse)').matches) setHow('touch');
    // the visitor's hand is listened to from the first moment, before anything is drawn
    const hand: Hand = { x: 0.5, y: 0.5, there: false, moved: -9 }; let px = -1, py = -1, lastX = -1, lastY = -1, down = false, touch = false, keys = false, path: [number, number][] = [], sweep = -1, now = 0;
    const box = () => ({ w: innerWidth, h: innerHeight });
    const move = (x: number, y: number) => { if (lastX < 0) { lastX = x; lastY = y; } px = x; py = y; path.push([x, y]); if (path.length > 24) path.shift(); hand.there = true; hand.moved = now; };
    on(pn, 'pointermove', (e: PointerEvent) => { touch = e.pointerType === 'touch'; if (touch && !down) return; keys = false; const all = e.getCoalescedEvents?.() ?? []; for (const q of all.length ? all : [e]) move(q.clientX, q.clientY); });
    on(pn, 'pointerdown', (e: PointerEvent) => { if (!e.isPrimary) return; touch = e.pointerType === 'touch'; down = true; keys = false; setHow(touch ? 'touch' : 'mouse'); if (touch) { lastX = lastY = -1; } move(e.clientX, e.clientY); if (touch) move(e.clientX + 1, e.clientY + 1); try { pn.setPointerCapture(e.pointerId); } catch { /* gone already */ } });
    const up = () => { down = false; if (touch) { lastX = lastY = -1; path = []; } }; on(pn, 'pointerup', up); on(pn, 'pointercancel', up);
    const gone = () => { hand.there = false; lastX = lastY = -1; path = []; sweep = -1; }, back = () => { if (!hand.there && (touch || keys) && document.hasFocus()) { hand.there = true; hand.moved = now; } };
    on(document.documentElement, 'pointerleave', (e: PointerEvent) => { if (e.pointerType !== 'touch') gone(); }); on(window, 'blur', gone); on(window, 'focus', back); on(document, 'visibilitychange', () => (document.hidden ? gone() : back()));
    on(pn, 'contextmenu', (e: Event) => { if (touch) e.preventDefault(); });
    const held = new Set<string>(); on(pn, 'blur', () => { held.clear(); });
    on(pn, 'keydown', (e: KeyboardEvent) => { const k = e.key; if (k.startsWith('Arrow') || k === ' ' || k === 'Enter') { e.preventDefault(); if (!keys) { keys = true; setHow('keys'); const b = box(); px = lastX = b.w * 0.32; py = lastY = b.h * 0.42; } hand.there = true; hand.moved = now; if (k.startsWith('Arrow')) held.add(k); else if (sweep < 0) sweep = 0; } });
    on(pn, 'keyup', (e: KeyboardEvent) => { held.delete(e.key); });

    (async () => {
      const began = performance.now(), got = new Map<string, ImageBitmap>(); let bytes = 0;
      const get = async (n: string) => { const b = await (await fetch(BASE + n + '.webp')).blob(); bytes += b.size; const m = await createImageBitmap(b, { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }); return m; };
      const [kit] = await Promise.all([fetch(BASE + 'kit.json').then((q) => q.json() as Promise<Kit>), ...ART.slice(0, 2).map(async (n) => { got.set(n, await get(n)); })]); if (dead) return;
      const stage = new Stage(cv, kit), man = new Man(innerWidth < innerHeight * 0.8 ? 0.28 : 0), other = new Other(), phone = Math.min(innerWidth, innerHeight) < 600; let water = new Water(innerWidth / innerHeight, phone ? 520 : 1150), scale = Math.min(devicePixelRatio || 1, phone ? 1.75 : 1.5), t = 0, wipedAt = -99, wiped = 0, seed = 0, knocks = 0, still = 0, slow = 0, spent = 0, bad = 0, lagX = 0, lagV = 0, beltX = 0, beltV = 0, fresh = 0, bare = 0; const face = new Float32Array(30); let first = man.step(0, hand), second = other.step(0, first);
      const fitTo = () => { const w = Math.round(innerWidth * scale), h = Math.round(innerHeight * scale); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; stage.size(w, h); } if (Math.abs(water.aspect - innerWidth / innerHeight) > 0.01) water = lab.water = new Water(innerWidth / innerHeight, phone ? 520 : 1150); };
      const tick = (dt: number) => {
        now = t += dt; const W = innerWidth, H = innerHeight;
        // the keyboard's hand
        if (keys) { const v = H * 0.75 * dt; let dx = 0, dy = 0; if (held.has('ArrowLeft')) dx -= v; if (held.has('ArrowRight')) dx += v; if (held.has('ArrowUp')) dy -= v; if (held.has('ArrowDown')) dy += v; if (sweep >= 0) { const s = (sweep += dt / 1.5), u = Math.min(1, s); move(W * 0.5 + Math.min(W * 0.36, H * 0.5) * (u * 2 - 1), H * (0.42 + 0.10 * Math.sin(u * Math.PI * 3))); if (s >= 1) sweep = -1; } else if (dx || dy) move(Math.min(W - 4, Math.max(4, px + dx)), Math.min(H - 4, Math.max(4, py + dy))); if (sweep === 0) lastX = lastY = -1; }
        // what the hand has done since the last frame. Until he has spoken the glass is streaming, and closes again behind it
        const strokes: Stroke[] = [], open = man.said >= 0, wide = (touch ? 0.088 : 0.092) * (open ? 1 : 0.5) * (phone ? 0.8 : 1);
        for (const [x, y] of path) { const d = Math.hypot(x - lastX, y - lastY); if (lastX >= 0 && d > 1.5) { const s: Stroke = { ax: lastX / H, ay: lastY / H, bx: x / H, by: y / H, w: wide, firm: open ? 1 : 0.8, seed: seed }; strokes.push(s); water.push(s.ax, s.ay, s.bx, s.by, s.w, s.firm); wipedAt = t; wiped += d / H; lastX = x; lastY = y; } else if (lastX < 0) { lastX = x; lastY = y; seed = (seed + 0.37) % 7; } } path = [];
        if (open && t - man.said > 0 && wiped > (fresh || (fresh = wiped)) + 0.5) man.wipedNow();
        hand.x = stage.view[0] + (px / W) * stage.view[2]; hand.y = stage.view[1] + (py / H) * stage.view[3]; if (px < 0) hand.there = false;
        // a finger that has been lifted hasn't gone away: only a hidden page or half a minute of nothing has
        if ((touch || keys) && hand.there && t - hand.moved > 30) hand.there = false;
        first = man.step(dt, hand);
        // how much of the glass over the face is clear (thirty points of it, wiped and healing as the glass does)
        { const v = stage.view, z = first.z - (NEAR.z - NEAR.lean) * first.lean, m = LENS.f / z / v[3], cx = ((0.5 + (first.x * LENS.f) / z / LENS.aspect - v[0]) / v[2]) * (W / H), cy = (LENS.h - (0.13 * LENS.f) / z - v[1]) / v[3]; let n = 0; for (let i = 0; i < 30; i++) { const x = cx + ((i % 5) - 2) * 0.055 * m, y = cy + (Math.floor(i / 5) - 2.5) * 0.06 * m; face[i] = Math.max(0, face[i] - dt / (HEAL * (open ? 1 : 0.45))); for (const s of strokes) { const ax = s.bx - s.ax, ay = s.by - s.ay, k = Math.min(1, Math.max(0, ((x - s.ax) * ax + (y - s.ay) * ay) / (ax * ax + ay * ay))); if (Math.hypot(x - s.ax - ax * k, y - s.ay - ay * k) < s.w * 0.7) face[i] = 1; } if (face[i] > 0.6) n++; } bare = n / 30; }
        second = other.step(dt, first, bare);
        if (man.heard.knocks > knocks) { knocks = man.heard.knocks; const [kx, ky] = stage.knuckle(first); water.knock(kx, ky); }
        water.step(dt, open ? 0.55 : 1); { const a = -first.sway * 900 - lagX; lagV += (a * 60 - lagV * 7) * dt; lagX += lagV * dt; beltV += ((lagX * 1.5 - beltX) * 34 - beltV * 3.2) * dt; beltX += beltV * dt; }
        if (lab.draws) stage.draw({ t, first, second, water, strokes, any: both && t - wipedAt < 14, sinceKnock: man.sinceKnock, hint: !both ? 0 : first.mood === 'walk' ? 0.2 : 0.1, swap: lab.swap, fade: 1, heal: true, healFor: open ? 1 : 0.45, lag: lagX, belt: beltX, knocked: man.sinceKnock }, dt);
        el.dataset.mood = first.mood; el.dataset.hand = hand.there && !(touch && !down) ? '1' : '0'; if (dot.current) dot.current.style.transform = `translate(${px}px,${py}px)`;
        if (man.heard.line !== lineOn) setLine((lineOn = man.heard.line)); if (man.heard.hint !== hintOn) setHint((hintOn = man.heard.hint));
        const m = man.said >= 0 && !told ? ((told = 1), 'He has seen you. He leans in, lifts his lantern and knocks twice on the glass: “' + LINE + '” Wipe the glass with the arrow keys, or press Space.') : told === 1 && man.wipedAt >= 0 ? ((told = 2), 'Where the glass is wiped it is 2026: the same street, and a young man in a hoodie with the same face, on the same spot, looking for the same thing. The rain slowly covers it again.') : man.heard.lost && !was ? 'You are out of sight. He looks around for you.' : man.heard.back && was ? 'He has found you again.' : ''; was = man.heard.lost; if (m) setSay(m);
      };
      let both = false, lineOn = false, hintOn = false, told = 0, was = false, held_ = false; const gaps: number[] = [];
      const lab: Lab = { man, other, stage, water, hold: (v) => { held_ = v; }, tick, hand, gaps, scale: () => scale, swap: 0, draws: true, ready: performance.now(), loaded: 2, all: 0 }; window.__witness = lab; fitTo(); on(window, 'resize', fitTo); on(cv, 'webglcontextlost', () => { cancelAnimationFrame(raf); dead = true; setMode('still'); });
      got.forEach((b, n) => stage.add(n, b)); const rest = 1.9e6 / Math.max(1, bytes / (performance.now() - began)) / 1000; if (rest > 3.5) man.far((rest - 3.5) * 1.02); man.ready = false;
      // the rest, in the order it is needed, a few at a time; put on the card one a frame
      { const left = ART.slice(2) as string[]; let on_ = 0; const next = async (): Promise<void> => { const n = left.shift(); if (!n) return; const b = await get(n); if (dead) return; stage.add(n, b); on_++; if (n === 'p26') both = true; lab.loaded = on_ + 2; return next(); }; Promise.all([next(), next(), next(), next()]).then(() => { man.ready = true; lab.all = performance.now(); }).catch((e) => { console.warn('witness:', e); if (!dead) setMode('still'); }); }
      tick(0.001); el.dataset.on = '1'; setReady(true); const first_ = document.getElementById('wit-first'); setTimeout(() => { if (first_ && !dead) first_.dataset.off = '1'; }, 1400); let last = 0;
      const frame = (n: number) => { if (dead) return; raf = requestAnimationFrame(frame); if (held_) { last = 0; return; } const gap = last ? n - last : 16.7; last = n; if (gap > 400) return; gaps.push(gap); if (gaps.length > 1800) gaps.shift(); tick(Math.min(gap, 64) / 1000);
        // too slow for this machine: a smaller picture, never a slower man; and if even the smallest can't move, the still pictures
        still++; spent += gap; if (gap > 21) slow++; if (still >= 90 || spent > 3000) { if (slow > still * 0.27) { if (scale > 0.6) { scale = Math.max(0.6, scale * (spent / still > 45 ? 0.6 : 0.82)); fitTo(); } else if (spent / still > 60 && ++bad > 1) setMode('still'); } still = slow = spent = 0; } };
      raf = requestAnimationFrame(frame);
    })().catch((e) => { console.warn('witness:', e); if (!dead) setMode('still'); });
    return () => { dead = true; cancelAnimationFrame(raf); off.forEach((f) => f()); delete window.__witness; };
  }, [mode]);

  return (
    <main className="wit" ref={root} data-mode={mode} data-ready={ready ? '1' : '0'}>
      <h1 className="sr">The Third Witness: a test</h1>
      {mode === 'live' ? <><canvas ref={canvas} aria-hidden="true" /><button type="button" ref={pane} className="wit-pane" aria-label="A wet window. Arrow keys wipe the glass, Space wipes right across it." /><div className="wit-hand" ref={dot} aria-hidden="true" /></>
        : <><div className="wit-still"><img src={BASE + 'still-1958.webp'} alt="Bombay, 1958, at night in the rain: a young man in a coat and hat holds a lantern up to the window and looks at you." /><img src={BASE + 'still-2026.webp'} alt="The same street in Mumbai, 2026: a young man in a hoodie with a laptop bag stands on the same spot, with the same face." style={{ opacity: year === 2026 ? 1 : 0 }} aria-hidden={year !== 2026} /></div>
          <div className="wit-years" role="group" aria-label="Which year is behind the glass"><button type="button" aria-pressed={year === 1958} onClick={() => setYear(1958)}>1958</button><button type="button" aria-pressed={year === 2026} onClick={() => setYear(2026)}>2026</button></div></>}
      <div className="wit-say"><p className="wit-line" data-up={mode === 'still' ? (year === 1958 ? '1' : '0') : line ? '1' : '0'}>{LINE}</p>{mode === 'live' && <p className="wit-hint" data-up={hint ? '1' : '0'} aria-hidden={!hint}>{HINT[how]}</p>}</div>
      <p className="sr" aria-live="polite">{say}</p>
      <noscript><p className="wit-plain">A test for a new story: a wet window with Bombay, 1958, on it, and Mumbai, 2026, where the rain is wiped away. It needs JavaScript.</p></noscript>
    </main>
  );
}

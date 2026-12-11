'use client';
/**
 * The living rooms' shared cast system (its own chunk, with each room's cast: never in the first load). A room's crowd is drawn by
 * its painter; one person in it can be clicked, tapped or pressed (Enter/Space) to play a short scene that acts out what the project
 * does. This module is the part every room shares:
 *  - `scene` / `player`: a step sequencer. A scene is beats (start, end, a pose function given the eased progress), cues (fired once
 *    at their time: a deal struck, a figure rushed onto the board) and its length; it may wait on the room (`done`) up to `max`.
 *    While a scene plays, presses are ignored; it can be replayed once it ends. Pose functions set the actors' overrides from the
 *    progress alone, so any moment of a scene can be drawn again.
 *  - `CastUI`: the person's button (anchored in the painting: anchors[`cast`] = feet x, feet y, height, exported with it, so it sits on
 *    the figure on every tier and rides the camera), the one-time hint by him, the payoff caption with its link to the case below, and
 *    the polite live region. Where the scene cannot be animated (reduced motion, the Still tier, or WebGL not started yet) it plays as
 *    2-3 still frames drawn by the room's own figure code in a small film-still card, no images.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { engine } from './engine';

export type Beat = [start: number, end: number, pose: (e: number) => void];
export type Cue = [at: number, fire: () => void];
export type Scene = { beats: Beat[]; cues: Cue[]; len: number; max?: number; done?: () => boolean; reset: () => void };
/** What a room gives its CastUI. `frame` draws still frame i (of `frames`) into a w x h canvas (CSS px); `caption` names the ending. */
export type Cast = { scene: () => Scene; frames: number; frame: (x: CanvasRenderingContext2D, i: number, w: number, h: number) => void; caption: () => string };
export type CastCopy = { label: string; hint: string; start: string; frames: string[]; captions: Record<string, string>; link: { href: string; text: string } };

const ease = (e: number) => (e <= 0 ? 0 : e >= 1 ? 1 : e * e * (3 - 2 * e));

/** Runs one scene at a time on the room's clock. */
export function player() {
  let sc: Scene | null = null, t = 0, fired = 0, end: (() => void) | null = null, last = 0;
  return {
    get busy() { return !!sc; },
    get t() { return t; },
    /** when it was last moved on (performance.now): a scene left by its painter (scrolled away) is finished */
    get last() { return last; },
    play(s: Scene, onEnd: () => void) { if (sc) return false; sc = s; t = 0; fired = 0; end = onEnd; last = performance.now(); return true; },
    /** Moves the scene on by dt (s). Returns whether it is still playing. */
    tick(dt: number) {
      if (!sc) return false;
      t += Math.min(dt, 0.1); last = performance.now();
      sc.beats.forEach(([a, b, f]) => { if (t >= a) f(ease((t - a) / (b - a))); });
      while (fired < sc.cues.length && t >= sc.cues[fired][0]) sc.cues[fired++][1]();
      if (t >= sc.len && (!sc.done || sc.done() || t >= (sc.max ?? sc.len))) { sc.reset(); sc = null; const f = end; end = null; f?.(); return false; }
      return true;
    },
    /** Fires what is left of a scene at once and ends it (the still frames, or leaving it half played). */
    finish() { if (!sc) return; while (fired < sc.cues.length) sc.cues[fired++][1](); sc.reset(); sc = null; const f = end; end = null; f?.(); },
  };
}

/** Each room's hint shows once per visit. */
const hinted = new Set<string>();

export function CastUI({ id, copy, cast, run, live }: { id: string; copy: CastCopy; cast: Cast; run: ReturnType<typeof player>; live: () => boolean }) {
  const [host, setHost] = useState<HTMLElement | null>(null), box = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), still = useRef<HTMLCanvasElement>(null);
  const [hint, setHint] = useState(false), [busy, setBusy] = useState(false), [cap, setCap] = useState<string | null>(null), [say, setSay] = useState(''), [fr, setFr] = useState(-1), capT = useRef(0);
  useEffect(() => { setHost(document.querySelector<HTMLElement>(`[data-stage="${id}"] .cam`)); }, [id]);
  // the button over the figure: from the painting's `cast` anchor through the stage's current map (redone when the layout changes)
  useEffect(() => {
    if (!host) return; let raf = 0, was: unknown = null;
    const place = () => { raf = requestAnimationFrame(place); const s = engine.stages.find((x) => x.scene === id), b = box.current; if (!s?.map || !b || s.map === was || s.map.w <= 1) return; was = s.map; // (w 1: the placeholder before the stage's first layout)
      const a = s.vr?.anchors.cast as number[] | undefined; if (!a) return; const [x, y] = s.map.p(a), h = a[2] * s.map.k;
      Object.assign(b.style, { left: `${x}px`, top: `${y}px` }); b.style.setProperty('--h', `${Math.max(44, h)}px`); b.style.setProperty('--w', `${Math.max(44, h * 0.42)}px`); b.hidden = false; };
    place(); return () => cancelAnimationFrame(raf);
  }, [host, id]);
  // the hint: the first time the person comes into view, for a few seconds (or until the first press); never again this visit
  useEffect(() => {
    const b = btn.current; if (!b || hinted.has(id)) return;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting || hinted.has(id)) return; hinted.add(id); setHint(true); setTimeout(() => setHint(false), 5000); io.disconnect(); }, { threshold: 1 });
    io.observe(b); return () => io.disconnect();
  }, [host, id]);

  const go = () => {
    if (run.busy || fr >= 0) return; // presses during a scene are ignored
    setHint(false); setCap(null); setSay(copy.start); setBusy(true);
    const done = () => { setBusy(false); setFr(-1); const c = copy.captions[cast.caption()]; setCap(c); setSay(c); clearTimeout(capT.current); capT.current = window.setTimeout(() => setCap(null), 12000); }, s = cast.scene();
    if (live()) { run.play(s, done); return; }
    // still frames, each ~1.4 s: the scene's cues fire as the frames pass their time
    let i = 0, n = 0; const upTo = (k: number) => { while (n < s.cues.length && s.cues[n][0] <= (s.len * k) / (cast.frames - 1)) s.cues[n++][1](); };
    upTo(0); setFr(0);
    const next = () => { i++; if (i < cast.frames) { upTo(i); setFr(i); setTimeout(next, 1400); } else { s.reset(); done(); } };
    setTimeout(next, 1400);
  };
  // draw the current still frame (its words go to the live region)
  useEffect(() => { const c = still.current; if (fr < 0 || !c) return; const w = 240, h = 160, d = devicePixelRatio || 1; c.width = w * d; c.height = h * d; const x = c.getContext('2d')!; x.scale(d, d); cast.frame(x, fr, w, h); setSay(copy.frames[fr] ?? ''); }, [fr, cast, copy]);
  // a scene its painter stopped moving (the room scrolled away, the tab hidden) is finished, so the person never stays busy
  useEffect(() => { const t = setInterval(() => { if (run.busy && performance.now() - run.last > 1000) run.finish(); }, 500); return () => clearInterval(t); }, [run]);
  const follow = () => { const t = document.querySelector<HTMLElement>(copy.link.href); if (t instanceof HTMLDetailsElement) t.open = true; };

  if (!host) return null;
  return createPortal(<div ref={box} className="cast" hidden>
    <button ref={btn} className="cast-who" aria-label={`${copy.label}${hint || !hinted.has(id) ? ` (${copy.hint})` : ''}`} aria-disabled={busy} data-busy={busy} onClick={go}
      onPointerEnter={() => document.documentElement.style.setProperty('--cast-cue', '1')} onPointerLeave={() => document.documentElement.style.removeProperty('--cast-cue')} />
    {hint && <p className="cast-hint" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 4 6 18m0-8v8h8" /></svg>{copy.hint}</p>}
    {fr >= 0 && <div className="cast-still" aria-hidden="true"><canvas ref={still} /><span>{fr + 1} / {cast.frames}</span></div>}
    {cap && <p className="cast-cap">{cap} <a href={copy.link.href} onClick={follow}>{copy.link.text}</a></p>}
    <p className="sr" role="status" aria-live="polite">{say}</p>
  </div>, host);
}

/** True while the visitor hovers or focuses the person (the painter draws its cue under his feet). */
export const cued = () => typeof document !== 'undefined' && (document.documentElement.style.getPropertyValue('--cast-cue') === '1' || !!document.activeElement?.classList.contains('cast-who'));

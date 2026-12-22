'use client';
/**
 * The living rooms' shared cast system (its own chunk, with each room's cast: never in the first load). A room's crowd is drawn by
 * its painter; the people in it a visitor can call on are buttons laid over their figures. Pressed (click, tap, Enter or Space), one
 * opens a small order slip beside him (the room's fields); given the order, he acts it out in a short scene. This module is the part
 * every room shares:
 *  - `player`: a step sequencer. A scene is beats (start, end, a pose function given the eased progress), cues (fired once at their
 *    time: a deal struck, a figure rushed onto the board) and its length; it then waits on the room until its ending can be named
 *    (`caption`), up to `max`. While a scene plays, presses are ignored; it can be replayed once it ends.
 *  - `CastUI`: the buttons (where the room says its people stand: live from the crowd, or as painted on the Still tier; they ride the
 *    camera), one keyboard stop for the lot (arrow keys move between them), the lamp's highlight on the one under the cursor or
 *    focused, the visual cue that they can be called on (no words: see `beckon`), the order slip (a labelled form: Esc or a tap outside closes it), the payoff
 *    caption with its link to the case below, and a polite live region. Where the scene cannot be animated (reduced motion, the Still
 *    tier, or WebGL not started yet) it plays as 2-3 still frames drawn by the room's own figure code in a film-still card.
 *  - While a scene plays nothing draws over it: any reveal open in the room is closed as it starts (unpinned, Reveal all off), and
 *    new ones are hushed (lamp, focus, Reveal all) until it is over; the
 *    lamp then reveals nothing until the pointer moves on (a click on a person never X-rays the counter behind him). A room whose
 *    action is small gives a `shot` (the box it happens in): the camera glides in on it as the scene starts, holds, and eases back
 *    out a few seconds after the caption; the caption keeps its size as it does.
 *  - The cue: with a mouse, the lamp over a person (the room's pool of light, the cursor). Where nothing hovers (a touch screen, or
 *    a visitor on the keyboard) every person who can be called on wears a faint warm rim of light, and every 8-12 s one of them (never
 *    two at once, never the same twice running) makes a small gesture toward the viewer: a glance, a nod, a raised hand. No words on
 *    screen; screen readers have each button's name.
 */
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { engine } from './engine';
import { fill } from './fill';

export type Beat = [start: number, end: number, pose: (e: number) => void];
export type Cue = [at: number, fire: () => void];
/** A scene: `caption` names its ending once the room shows it (null until then); `fallback` names it if `max` passes first. */
export type Scene = { beats: Beat[]; cues: Cue[]; len: number; max: number; caption: () => string | null; fallback: () => string; vars: Record<string, string>; reset: () => void;
  /** prototype-feel: a comic close-up while the scene is between `at` and `until` (s; the scene runs slower meanwhile, so it can be
   *  seen), drawn into a w x h canvas (CSS px), `t` s since it opened; `label` its words (shown under it and read out) */
  panel?: { at: number; until: number; draw: (x: CanvasRenderingContext2D, w: number, h: number, t: number) => void; label: string } };
/** Where a person stands now, in the stage's px: feet and height. `tag`: words lettered on what he holds, shown by his hand before he
 *  is pressed (a chit's amount); `vars`: his own words for the button's name ({who}, {amount}, ...). */
export type Actor = { id: number; x: number; y: number; h: number; tag?: string; vars?: Record<string, string>; role?: string; walking?: boolean };
/** A walker stopped by the visitor's pointer or focus: what he does while he waits (a glance up the street, then a hitch of his bag),
 *  `t` the seconds since he stopped. Every room's paused walker wears it. */
export function idle(t: number): { pose: 'stand' | 'bag'; lean?: number; face?: number } {
  const c = t % 4.2; if (c < 1.6) return { pose: 'stand', lean: -0.06 * Math.sin(Math.min(1, c / 0.4) * Math.PI / 2) }; return { pose: 'bag' }; }
export type Field = { name: string; label: string; kind: 'select' | 'radio'; options: [value: string, label: string][]; value: string };
export type Order = Record<string, string>;
/** What a room gives its CastUI. `frame` draws still frame i (of `frames`) of the scene last started into a w x h canvas (CSS px). */
/** The cue, as CastUI sets it each frame for the room's painter: the rim on or off, and the current gesture (who, which, when). */
export type Beck = { rim: boolean; id: number; kind: 'glance' | 'nod' | 'hand'; t0: number;
  /** J01: the room's first action, until the visitor has called on anyone here: his id (-1 none). He wears a warmer rim with a mouse
   *  too, and gestures toward the viewer every 5-7 s */
  lead?: number };
export const BECK_LEN = 1.4;
/** What person `id` (facing `face`) wears for the cue now: the rim, and his part of a gesture if it is his turn. */
export function beckon(b: Beck | undefined, id: number, face = 1): { rim?: number; raise?: number; palm?: 'in'; lean?: number; face?: number } {
  const lead = !!b && b.lead === id;
  if (!b || (!b.rim && !lead)) return {};
  const o: ReturnType<typeof beckon> = { rim: lead ? 1.7 : 1 }, e = (performance.now() / 1000 - b.t0) / BECK_LEN;
  if (b.id !== id || e < 0 || e >= 1) return o;
  const s = Math.sin(e * Math.PI);
  if (b.kind === 'hand') { o.raise = 0.5 * s; o.palm = 'in'; }
  else if (b.kind === 'nod') o.lean = 0.07 * Math.abs(Math.sin(e * Math.PI * 2));
  else if (e > 0.12 && e < 0.88) o.face = -face; // a look round, out of the picture, and back
  return o;
}
export type Cast = {
  /** the cue, written by CastUI, read by the room's painter (`beckon`) */
  beck?: Beck;
  actors: () => Actor[]; lamp: (id: number | null) => void; hold: (id: number | null) => void;
  /** the visitor's pointer (not a touch) or focus rests on walker `id`: he stops in his idle pose (lib/cast idle); null, he walks on */
  pause?: (id: number | null) => void;
  fields: Field[]; scene: (id: number, order: Order) => Scene; frames: number; frame: (x: CanvasRenderingContext2D, i: number, w: number, h: number) => void;
  /** where the scene happens (image px: x0, y0, x1, y1), framed close while it plays: as close as fits the box, between `min`
   *  (default 1) and `max` (default 2) times */
  shot?: () => { box: number[]; min?: number; max?: number } | null;
  /** what the caption must never cover besides the person it is about and his tag (the teller, the cage): boxes in the stage's px
   *  (as `actors`), x0, y0, x1, y1 */
  avoid?: () => number[][];
  /** whether person `id` can be called on now (a room whose people come and go: one gone in since his button was last moved cannot) */
  can?: (id: number) => boolean;
  /** prototype-feel: captions as narration boxes (lib/cast Narr) */
  feel?: boolean;
  /** J01: who the room offers first (standing, framed in clear space); without it, CastUI picks the standing person with the most
   *  room round him, nearest the middle of the stage */
  lead?: (A: Actor[]) => number | null;
};
/** J01: the person with the most clear space round him (for his size), standing, nearest the middle: the room's first action. */
export function pickLead(A: Actor[], mid: number): number | null {
  const S = A.filter((a) => !a.walking); if (!S.length) return null;
  const room = (a: Actor) => Math.min(4, ...A.filter((o) => o !== a).map((o) => Math.hypot(o.x - a.x, (o.y - a.y) * 2) / Math.max(1, a.h)));
  return S.map((a) => ({ a, v: room(a) * 2 + a.h / 200 - Math.abs(a.x - mid) / 600 })).sort((p, q) => q.v - p.v)[0].a.id;
}
export type CastCopy = {
  group: string; label: string; start: string; frames: string[]; captions: Record<string, string>; link: { href: string; text: string };
  /** the order slip's words (a room whose people take no order, `fields` empty, has none: pressed, one plays the scene at once) */
  slip?: { title: string; head: string; no: string; give: string; close: string; note: string };
  /** J01: one short screen-reader instruction for the room's first action ([DRAFT]): the lead's description */
  hint?: string;
};

/** prototype-feel: the caption's key words: the longest run of figures and capitals ("100 MAHINDRA", "GUESSED"), [start, end). */
export function keyOf(t: string): [number, number] | null {
  let best: [number, number] | null = null;
  for (const m of t.matchAll(/(?:\b(?:[A-Z][A-Z&'.-]+|\d[\d,.]*\d|\d)(?![A-Za-z0-9]) ?)+/g)) { const s = m[0].trimEnd(), a = m.index ?? 0; if (s.length > 1 && (!best || s.length > best[1] - best[0])) best = [a, a + s.length]; }
  return best;
}
/**
 * prototype-feel: a caption as a narration box. Its whole text is there, at full contrast, from the first frame; an oxblood rule
 * runs once beneath the line from its first word to the key words (never over a letter) and settles behind them, inking them in
 * the paper colour. Reduced motion: the key words inked at once.
 */
function Narr({ text }: { text: string }) {
  const k = keyOf(text), bar = useRef<HTMLSpanElement>(null), key = useRef<HTMLElement>(null), [on, setOn] = useState(false);
  useLayoutEffect(() => {
    const b = bar.current, m = key.current; setOn(false); if (!b || !m) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('rm')) { setOn(true); return; }
    // (layout px, unaffected by the box's own scale)
    const p = m.offsetParent as HTMLElement | null, y0 = (p ? parseFloat(getComputedStyle(p).paddingTop) : 8) + 20, x0 = p ? parseFloat(getComputedStyle(p).paddingLeft) : 10;
    const a = b.animate([{ transform: `translate(${x0}px, ${y0}px) scaleX(${24 / Math.max(1, m.offsetWidth)})` }, { transform: `translate(${m.offsetLeft}px, ${m.offsetTop + m.offsetHeight - 1}px) scaleX(1)` }],
      { duration: 900, delay: 250, easing: getComputedStyle(document.documentElement).getPropertyValue('--spring').trim() || 'ease-out', fill: 'both' });
    // (inked when the rule arrives, or by the clock if the animation never reports back: a background tab, paused animations)
    b.style.width = `${m.offsetWidth}px`; a.onfinish = () => setOn(true); const t = setTimeout(() => setOn(true), 1300); return () => { clearTimeout(t); a.cancel(); };
  }, [text]);
  if (!k) return <>{text}</>;
  return <><span ref={bar} className="narr-bar" aria-hidden="true" data-on={on || undefined} />{text.slice(0, k[0])}<mark ref={key} className="narr-key" data-on={on || undefined}>{text.slice(k[0], k[1])}</mark>{text.slice(k[1])}</>;
}

/** How long the camera holds on the scene's ending after the caption (ms), before it eases back out. */
export const HOLD = 3500;
const ease = (e: number) => (e <= 0 ? 0 : e >= 1 ? 1 : e * e * (3 - 2 * e));
export { fill };

/** Runs one scene at a time on the room's clock. */
export function player() {
  let sc: Scene | null = null, t = 0, fired = 0, end: (() => void) | null = null, last = 0;
  const stop = () => { sc!.reset(); sc = null; const f = end; end = null; f?.(); };
  return {
    get busy() { return !!sc; },
    get t() { return t; },
    /** when it was last moved on (performance.now): a scene left by its painter (scrolled away) is finished */
    get last() { return last; },
    play(s: Scene, onEnd: () => void) { if (sc) return false; sc = s; t = 0; fired = 0; end = onEnd; last = performance.now(); return true; },
    /** Moves the scene on by dt (s). Returns whether it is still playing. */
    tick(dt: number) {
      if (!sc) return false;
      const pn = sc.panel; t += Math.min(dt, 0.1) * (pn && t >= pn.at && t < pn.until ? 0.4 : 1); last = performance.now(); // (slower under the close-up)
      sc.beats.forEach(([a, b, f]) => { if (t >= a) f(ease((t - a) / (b - a))); });
      while (fired < sc.cues.length && t >= sc.cues[fired][0]) sc.cues[fired++][1]();
      if (t >= sc.len && (sc.caption() !== null || t >= sc.max)) { stop(); return false; }
      return true;
    },
    /** Fires what is left of a scene at once and ends it (leaving it half played). */
    finish() { if (!sc) return; while (fired < sc.cues.length) sc.cues[fired++][1](); stop(); },
  };
}

/** How the visitor is moving about: 'key' once they press Tab or an arrow, back to the mouse when one moves (a touch screen has no
 *  hover either way). */
let input: 'mouse' | 'key' = 'mouse';
if (typeof window !== 'undefined') {
  addEventListener('keydown', (e) => { if (e.key === 'Tab' || e.key.startsWith('Arrow')) input = 'key'; }, true);
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && (Math.abs(e.movementX) + Math.abs(e.movementY)) > 2) input = 'mouse'; }, true);
}
const hoverless = () => input === 'key' || matchMedia('(hover: none)').matches;
/** A broker's button over his figure: as wide as him (44 px at least), as tall, stacked by depth. */
/** A person's button: his height, a little wider than him; wider still while he walks (a moving target is harder to catch). */
const wide = (a: Actor) => Math.max(44, a.h * (a.walking ? 0.7 : 0.42));
const put = (e: HTMLElement, a: Actor) => { const w = wide(a), h = Math.max(44, a.h);
  e.style.transform = `translate(${(a.x - w / 2).toFixed(1)}px, ${(a.y - h).toFixed(1)}px)`; e.style.width = `${w.toFixed(1)}px`; e.style.height = `${h.toFixed(1)}px`; e.style.zIndex = String(Math.round(a.y)); };

export function CastUI({ id, copy, cast, run, live }: { id: string; copy: CastCopy; cast: Cast; run: ReturnType<typeof player>; live: () => boolean }) {
  // the walker stopped for the visitor (lib/cast idle): under the resting pointer (found each frame by the place loop) or focused
  const stopped = useRef(-1), focused = useRef(-1), pressed = useRef(-1), hovered = useRef(-1);
  const want = (b: number) => { if (b === stopped.current || !cast.pause) return; stopped.current = b; cast.pause(b >= 0 ? b : null); };
  const [host, setHost] = useState<HTMLElement | null>(null), box = useRef<HTMLDivElement>(null), at = useRef<HTMLDivElement>(null), slip = useRef<HTMLFormElement>(null), still = useRef<HTMLCanvasElement>(null);
  const btns = useRef(new Map<number, HTMLButtonElement>()), tags = useRef(''), [, setTagsV] = useState(0);
  const [ids, setIds] = useState<number[]>([]), [cur, setCur] = useState(-1), [open, setOpen] = useState(-1), [who, setWho] = useState(-1);
  const tried = useRef(false), [lead, setLead] = useState(-1);
  const [order, setOrder] = useState<Order>(() => Object.fromEntries(cast.fields.map((f) => [f.name, f.value])));
  const seen = useRef(new Map<number, Actor>()); // (a new button stands over its figure from its first frame)
  const [busy, setBusy] = useState(false), [cap, setCap] = useState<string | null>(null), [say, setSay] = useState(''), [fr, setFr] = useState(-1);
  // (the same for the frame loop: a scene or its still frames are playing)
  const playing = useRef(false); playing.current = busy || fr >= 0;
  const seenAt = useRef<number[] | null>(null); // (the caption's person, as last seen: camera px)
  const capT = useRef(0), outT = useRef(0), scene = useRef<Scene | null>(null), [serial, setSerial] = useState('');
  // prototype-feel: the scene's close-up, open while the scene is in its window (or on its first still frame); Esc puts it away
  const [pan, setPan] = useState(false), panC = useRef<HTMLCanvasElement>(null), panGone = useRef(false);
  useEffect(() => {
    if (!busy) { setPan(false); panGone.current = false; return; }
    let f = 0; const tick = () => { const p = scene.current?.panel; setPan(!!p && !panGone.current && (fr >= 0 ? fr === 0 : run.t >= p.at && run.t < p.until + 0.15)); f = requestAnimationFrame(tick); };
    tick(); return () => cancelAnimationFrame(f);
  }, [busy, fr, run]);
  useEffect(() => {
    const c = panC.current, p = scene.current?.panel; if (!pan || !c || !p) return;
    const still = fr >= 0 || matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now(); let f = 0; setSay(p.label);
    const draw = () => { const w = c.clientWidth || 240, h = c.clientHeight || 220, d = devicePixelRatio || 1; if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
      const x = c.getContext('2d')!; x.setTransform(d, 0, 0, d, 0, 0); p.draw(x, w, h, still ? 2 : (performance.now() - t0) / 1000); if (!still) f = requestAnimationFrame(draw); };
    draw(); const esc = (e: globalThis.KeyboardEvent) => { if (e.key !== 'Escape') return; panGone.current = true; setPan(false); btns.current.get(who)?.focus({ preventScroll: true }); };
    addEventListener('keydown', esc); return () => { cancelAnimationFrame(f); removeEventListener('keydown', esc); };
  }, [pan, fr, who]);
  useEffect(() => { setHost(document.querySelector<HTMLElement>(`[data-stage="${id}"] .cam`)); }, [id]);

  // the buttons over the figures, moved with them each frame (the nearer the figure, the higher his button); the slip, the still card
  // and the caption stand by the one they belong to, kept inside the stage
  const anchor = open >= 0 ? open : who;
  useEffect(() => {
    if (!host) return; let raf = 0;
    /** A person always comes before the object behind him: while the lamp is on anyone (who walks in under it, or it on him), it
     *  reveals nothing. Checked each frame, as people move under a still pointer: by geometry, against each person's button box
     *  (as `put` lays it), not by a hit test, which would cost a full layout and hit test of the page every frame. */
    let hit = -1, at0 = [0, 0];
    const lamp = (A: Actor[]) => { const r = engine.stages.find((x) => x.scene === id)?.rect, L = engine.lamp; let on = false;
      if (L.on && A.length && r && L.y >= r.top && L.y <= r.bottom && L.x >= r.left && L.x <= r.right) {
        const H0 = host.getBoundingClientRect(), Z = H0.width / Math.max(1, host.offsetWidth) || 1, x = (L.x - H0.left) / Z, y = (L.y - H0.top) / Z;
        const inside = (a: Actor) => { const w = wide(a) / 2, h = Math.max(44, a.h); return x >= a.x - w && x <= a.x + w && y >= a.y - h && y <= a.y; };
        on = A.some(inside);
        // a walker under a resting pointer (not a touch) stops; the one already stopped keeps it while the pointer stays on him
        // (until the pointer moves: a slow frame can draw him a step past where the pointer caught him)
        if (!L.touch) { const cur = A.find((a) => a.id === stopped.current), still = !!cur && Math.hypot(L.x - at0[0], L.y - at0[1]) < 6;
          // (not the man just pressed, until the pointer has left him; nobody while a scene plays)
          if (pressed.current >= 0 && !A.some((a) => a.id === pressed.current && inside(a))) pressed.current = -1;
          hit = run.busy || playing.current ? -1 : cur && (still || inside(cur)) ? cur.id : (A.find((a) => a.id === hovered.current && a.walking && a.id !== pressed.current && inside(a))?.id ?? -1); // (only the man whose own button the pointer is on: never one passing near a man standing under it)
          if (hit >= 0 && hit !== stopped.current) at0 = [L.x, L.y]; } }
      // (the keyboard's focus on a walker stops him too, and comes first)
      want(run.busy || playing.current ? -1 : focused.current >= 0 ? focused.current : hit); hit = -1;
      void on; };
    const place = () => { raf = requestAnimationFrame(place);
      const A = cast.actors(), b = box.current; if (!b) return lamp([]); seen.current = new Map(A.map((a) => [a.id, a]));
      b.hidden = !A.length; if (!A.length) return lamp(A);
      // (someone with the keyboard's focus who goes hands it to the one next to him: never dropped to the top of the page)
      const f = document.activeElement as HTMLElement | null, gone = !run.busy && !playing.current && f?.classList.contains('cast-who') && b.contains(f) && !A.some((a) => a.id === +f.dataset.id!) && f.matches(':focus-visible');
      if (gone) { const all = [...b.querySelectorAll<HTMLElement>('.cast-who')], i = all.indexOf(f!), near = all.map((e, k) => ({ id: +e.dataset.id!, d: Math.abs(k - i) })).filter((e) => A.some((a) => a.id === e.id)).sort((p, q) => p.d - q.d)[0]; if (near) { setCur(near.id); btns.current.get(near.id)?.focus({ preventScroll: true }); } }
      if (A.length !== btns.current.size || A.some((a) => !btns.current.has(a.id))) setIds((o) => { const n = [...A].sort((p, q) => p.x - q.x).map((a) => a.id); return o.join() === n.join() ? o : n; });
      const tg = A.map((a) => `${a.id}:${a.tag ?? ''}`).join(); if (tg !== tags.current) { tags.current = tg; setTagsV((v) => v + 1); } // (a tag shown or put away)
      // (a walker stopped for the visitor stays on top: others walking past go behind him, and do not take the pointer from him)
      for (const a of A) { const e = btns.current.get(a.id); if (e) { put(e, a); if (a.id === stopped.current) e.style.zIndex = '100000'; } }
      lamp(A);
      const me = A.find((a) => a.id === anchor), g = at.current; if (!g) return;
      // (gone from the scene, in at a door: what stands by him stays where he was last seen)
      if (me) { g.style.left = `${me.x}px`; g.style.top = `${me.y}px`; g.style.setProperty('--h', `${Math.max(44, me.h)}px`); g.style.setProperty('--w', `${Math.max(44, me.h * 0.42)}px`); }
      // the camera's scale: the caption is drawn at 1 / it, so it keeps its size as it pushes in
      const Z = host.getBoundingClientRect().width / Math.max(1, host.offsetWidth) || 1; b.style.setProperty('--iz', (1 / Z).toFixed(4));
      // where he stands, each frame (camera px): the caption keeps clear of the spot even once he has gone in at a door
      const mb = btns.current.get(anchor); if (mb) { const H0 = host.getBoundingClientRect(), r = mb.getBoundingClientRect(); seenAt.current = [(r.left - H0.left) / Z, (r.top - H0.top) / Z, (r.right - H0.left) / Z, (r.bottom - H0.top) / Z]; }
      // the caption: beside the person it is about, never over him, his tag or what the room keeps clear (see `spot`)
      const st = host.parentElement, cp = g.querySelector<HTMLElement>('.cast-cap'); if (cp && st) spot(cp, st, Z);
      // the still card, measured on screen and moved back inside the stage and the window
      g.querySelectorAll<HTMLElement>('.cast-still').forEach((c) => { if (!st) return; c.style.translate = '';
        const r = c.getBoundingClientRect(), S = st.getBoundingClientRect(), sc = Z, le = Math.max(S.left, 0) + 8, ri = Math.min(S.right, innerWidth) - 8, lo = Math.max(S.top, 0) + 8, hi = Math.min(S.bottom, innerHeight) - 8;
        const dx = r.right > ri ? ri - r.right : r.left < le ? le - r.left : 0, dy = r.bottom > hi ? hi - r.bottom : r.top < lo ? lo - r.top : 0;
        if (dx || dy) c.style.translate = `${(dx / sc).toFixed(1)}px ${(dy / sc).toFixed(1)}px`; }); };
    /** Where the caption goes: the first clear place (inside the stage and the window, off the person, every tag and every box the
     *  room keeps clear) of: to the person's right at his chest, his left, above his head, below his feet, then the clear place nearest him on a 16 px grid. It
     *  stays where it is while that place stays clear. */
    const spot = (c: HTMLElement, st: HTMLElement, Z: number) => {
      const H0 = host.getBoundingClientRect(), S = st.getBoundingClientRect();
      const le = Math.max(S.left, 0) + 8, ri = Math.min(S.right, innerWidth) - 8, lo = Math.max(S.top, 0) + 8, hi = Math.min(S.bottom, innerHeight) - 8;
      const R = (r: DOMRect) => [r.left, r.top, r.right, r.bottom];
      // where he stands (or, gone in at a door, where he was last seen: kept in the camera's px, so it rides the camera as he would)
      const sa = seenAt.current; if (!sa) return;
      const a = [H0.left + sa[0] * Z, H0.top + sa[1] * Z, H0.left + sa[2] * Z, H0.top + sa[3] * Z];
      // (everyone the visitor can call on, and every tag in the room, not his alone: nobody, and nobody's chit, is covered)
      const keep = [a, ...[...btns.current.values()].map((b) => R(b.getBoundingClientRect())), ...[...(box.current?.querySelectorAll('.cast-tag') ?? [])].map((t) => R(t.getBoundingClientRect())), ...(cast.avoid?.() ?? []).map((b) => [H0.left + b[0] * Z, H0.top + b[1] * Z, H0.left + b[2] * Z, H0.top + b[3] * Z])];
      const cur = c.getBoundingClientRect(), w = cur.width, h = cur.height, P = 6;
      const ok = (x: number, y: number) => x >= le && y >= lo && x + w <= ri && y + h <= hi && keep.every(([x0, y0, x1, y1]) => x + w + P <= x0 || x - P >= x1 || y + h + P <= y0 || y - P >= y1);
      if (c.dataset.placed && ok(cur.left, cur.top)) return; // (still clear: no jumping about)
      const [ax0, ay0, ax1, ay1] = a, cx = (ax0 + ax1) / 2, cy = (ay0 + ay1) / 2;
      const tries: [number, number][] = [[ax1 + 12, ay0 + (ay1 - ay0) * 0.2], [ax0 - 12 - w, ay0 + (ay1 - ay0) * 0.2], [cx - w / 2, ay0 - 12 - h], [cx - w / 2, ay1 + 12]];
      let at = tries.find(([x, y]) => ok(x, y));
      if (!at) { const grid: [number, number][] = []; for (let y = lo; y + h <= hi; y += 16) for (let x = le; x + w <= ri; x += 16) grid.push([x, y]);
        at = grid.filter(([x, y]) => ok(x, y)).sort((p, q) => Math.hypot(p[0] + w / 2 - cx, p[1] + h / 2 - cy) - Math.hypot(q[0] + w / 2 - cx, q[1] + h / 2 - cy))[0]; }
      if (!at) at = [Math.max(le, Math.min(ri - w, tries[0][0])), Math.max(lo, Math.min(hi - h, tries[0][1]))]; // (nowhere clear: inside the stage at least)
      // (the translate is in the camera's px, before its scale; measured from where the caption stands without it)
      c.style.translate = ''; const r0 = c.getBoundingClientRect(); c.style.translate = `${((at[0] - r0.left) / Z).toFixed(1)}px ${((at[1] - r0.top) / Z).toFixed(1)}px`; c.dataset.placed = '1';
    };
    place(); return () => cancelAnimationFrame(raf);
  }, [host, cast, anchor, id]);

  // the cue where nothing hovers: the rim on everyone who can be called on (not while a scene plays), and every 8-12 s a gesture by
  // one of them, never the same one twice running, only while the room is on screen (no gestures under reduced motion)
  useEffect(() => {
    const b: Beck = cast.beck = { rim: false, id: -1, kind: 'nod', t0: -99 }; let next = performance.now() / 1000 + 3, nextL = next - 1.5, lk: Beck['kind'] = 'glance', prev = -1, vis = false;
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { threshold: 0.3 }); if (box.current) io.observe(box.current);
    const tick = setInterval(() => { const now = performance.now() / 1000, A = cast.actors();
      b.rim = hoverless() && !run.busy && A.length > 0; box.current?.setAttribute('data-cue', b.rim ? 'rim' : '');
      // J01: the first action, until the visitor calls on anyone in the room (kept while he stays standing in the room)
      const L = tried.current || run.busy || !A.length ? -1 : A.some((a) => a.id === b.lead && !a.walking) ? b.lead! : (cast.lead?.(A) ?? pickLead(A, (host?.offsetWidth ?? 0) / 2)) ?? -1;
      if (L !== b.lead) { b.lead = L; setLead(L); }
      // (never within 3 s before another's turn, so theirs still come every 8-12 s)
      if (L >= 0 && vis && live() && now >= nextL && now >= b.t0 + BECK_LEN && (!b.rim || next < now || now + 3 <= next)) { b.id = L; b.kind = lk = lk === 'hand' ? 'glance' : 'hand'; b.t0 = now; nextL = now + 5 + Math.random() * 2; return; }
      if (!b.rim || !vis || !live() || now < next || now < b.t0 + BECK_LEN) return;
      const pick = A.filter((a) => a.id !== prev && a.id !== b.lead); const a = pick[Math.floor(Math.random() * pick.length)] ?? A[0];
      b.id = prev = a.id; b.kind = (['glance', 'nod', 'hand'] as const)[Math.floor(Math.random() * 3)]; b.t0 = now; next = now + 8 + Math.random() * 3.4; // (up to 11.4: this check itself comes late on a busy page, and the gesture is due by 12)
      box.current?.setAttribute('data-beck', `${a.id}:${b.kind}:${now.toFixed(2)}`); }, 250);
    return () => { clearInterval(tick); io.disconnect(); cast.beck = undefined; };
  }, [host, cast, run, live]);

  // the slip stands still while it is filled in: on the stage itself (not on the camera), beside its broker as he stood when it
  // opened (to his right, or his left near the edge), kept inside the stage and the window
  useLayoutEffect(() => {
    const f = slip.current, st = host?.parentElement, me = btns.current.get(open); if (!f || !st || !me) return;
    const place = () => { const S = st.getBoundingClientRect(), r = me.getBoundingClientRect(), sw = f.offsetWidth, sh = f.offsetHeight, gap = 8;
      const lo = Math.max(S.top, 0) + 8, hi = Math.min(S.bottom, innerHeight) - 8, le = Math.max(S.left, 0) + 8, ri = Math.min(S.right, innerWidth) - 8;
      const x0 = r.right + gap + sw <= ri ? r.right + gap : r.left - gap - sw, x = Math.max(le, Math.min(ri - sw, x0)), y = Math.max(lo, Math.min(hi - sh, r.top - 10));
      f.style.left = `${(x - S.left).toFixed(1)}px`; f.style.top = `${(y - S.top).toFixed(1)}px`; };
    place(); addEventListener('resize', place); return () => removeEventListener('resize', place);
  }, [open, host]);

  // a walker under the pointer or focus stops for the visitor; walks on when they leave (or he is pressed: the scene has him)
  const shut = useRef(false);
  const close = (refocus: boolean) => { const o = open; if (o < 0) return; shut.current = true; setOpen(-1); cast.hold(null); if (refocus) btns.current.get(o)?.focus(); };
  // the slip is a modal (J00): focus goes in as it opens, Tab and Shift+Tab stay inside it, Esc closes it from anywhere and focus goes
  // back to its broker; a tap or click outside the slip closes it (on another broker: that one's slip opens)
  useEffect(() => { if (open >= 0) { shut.current = false; slip.current?.querySelector<HTMLElement>('select, input')?.focus(); } }, [open]);
  useEffect(() => {
    if (open < 0) return; const doc = document;
    const out = (e: PointerEvent) => { if (!slip.current?.contains(e.target as Node) && e.target !== btns.current.get(open)) close(false); };
    const key = (e: globalThis.KeyboardEvent) => {
      const f = slip.current; if (!f) return;
      if (shut.current) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); return; }
      if (e.key !== 'Tab') return;
      const all = [...f.querySelectorAll<HTMLElement>('select, input, button, [href], [tabindex]:not([tabindex="-1"])')].filter((n) => !n.hasAttribute('disabled') && !(n instanceof HTMLInputElement && n.type === 'radio' && !n.checked));
      if (!all.length) return; const i = all.indexOf(doc.activeElement as HTMLElement), n = all.length;
      const to = i < 0 ? all[e.shiftKey ? n - 1 : 0] : e.shiftKey && i === 0 ? all[n - 1] : !e.shiftKey && i === n - 1 ? all[0] : null;
      if (to) { e.preventDefault(); to.focus(); }
    };
    // focus that lands outside some other way (a screen reader's cursor, a script) is brought back in
    const fin = (e: FocusEvent) => { const f = slip.current; if (f && !shut.current && !f.contains(e.target as Node)) f.querySelector<HTMLElement>('select, input')?.focus(); };
    doc.addEventListener('pointerdown', out, true); doc.addEventListener('keydown', key, true); doc.addEventListener('focusin', fin, true);
    return () => { doc.removeEventListener('pointerdown', out, true); doc.removeEventListener('keydown', key, true); doc.removeEventListener('focusin', fin, true); };
  }); // (re-bound each render: it reads the current slip)

  // people move: a press that starts on one and is let go near where it started is his, even if he has walked out from under it by
  // then (the browser's own click needs both on the same button)
  const down = useRef<{ id: number; x: number; y: number; t: number; done: boolean } | null>(null), pressR = useRef<(b: number) => void>(() => {});
  useEffect(() => {
    const up = (e: PointerEvent) => { const d = down.current; if (!d) return;
      setTimeout(() => { if (!d.done && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12 && performance.now() - d.t < 700) pressR.current(d.id); if (down.current === d) down.current = null; }, 0); };
    addEventListener('pointerup', up, true); return () => removeEventListener('pointerup', up, true);
  }, []);
  const press = (b: number) => {
    if (run.busy || fr >= 0 || busy) return; // presses during a scene are ignored
    if (!seen.current.has(b) || (cast.can && !cast.can(b))) return; // (gone, in at a door, since his button was last moved)
    tried.current = true; pressed.current = b; focused.current = -1; if (stopped.current >= 0) { stopped.current = -1; cast.pause?.(null); } // (pressed: the scene has him now)
    setCur(b); setWho(b);
    if (!cast.fields.length) { give(b, {}); return; }
    if (open === b) { close(true); return; }
    setOpen(b); cast.hold(b); setSerial(String(1000 + Math.floor(Math.random() * 9000)));
  };
  pressR.current = press;
  const give = (b: number, o: Order) => {
    setOpen(-1); setCap(null); setBusy(true); setWho(b);
    // (a scene that cannot start leaves the room as it was, never stuck busy)
    let s: Scene; try { s = cast.scene(b, o); } catch (e) { setBusy(false); console.error(e); return; }
    scene.current = s; setSay(fill(copy.start, s.vars));
    // (the stage says so too: the room's own controls in the scene step aside until the camera is back)
    engine.hush.add(id); clearTimeout(outT.current); const st = host?.parentElement; st?.setAttribute('data-cast', 'play');
    const end = () => { setBusy(false); setFr(-1); const c = fill(copy.captions[s.caption() ?? s.fallback()], s.vars); setCap(c); setSay(c);
      engine.hush.delete(id);
      clearTimeout(outT.current); outT.current = window.setTimeout(() => { engine.release(id); st?.removeAttribute('data-cast'); }, HOLD);
      clearTimeout(capT.current); capT.current = window.setTimeout(() => setCap(null), 12000); btns.current.get(b)?.focus({ preventScroll: true }); };
    if (live()) { const f = cast.shot?.(); if (f) frame(f.box, f.min ?? 1, f.max ?? 2); run.play(s, end); return; }
    // still frames, each ~1.4 s: the scene's cues fire as the frames pass their time; then the caption once the room shows its ending
    let i = 0, n = 0; const upTo = (k: number) => { while (n < s.cues.length && s.cues[n][0] <= (s.len * k) / (cast.frames - 1)) s.cues[n++][1](); };
    upTo(0); setFr(0);
    const t0 = performance.now(), wait = () => { if (s.caption() !== null || performance.now() - t0 > s.max * 1000) { s.reset(); end(); } else setTimeout(wait, 100); };
    const next = () => { i++; if (i < cast.frames) { upTo(i); setFr(i); setTimeout(next, 1400); } else { setFr(cast.frames - 1); wait(); } };
    setTimeout(next, 1400);
  };
  /** the camera in on the scene's box: as close as fits it in ~85% of the stage's width and 80% of its height, within min..max */
  const frame = (bx: number[], min: number, max: number) => { const st = engine.stages.find((x) => x.scene === id); if (!st?.loaded) return;
    const [x0, y0] = st.map.p([bx[0], bx[1]]), [x1, y1] = st.map.p([bx[2], bx[3]]), W = st.rect.width, H = st.rect.height;
    const z = Math.max(min, Math.min(max, (W * 0.85) / Math.max(1, x1 - x0), (H * 0.8) / Math.max(1, y1 - y0)));
    engine.shoot(id, [(bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2], z); };
  // leaving the room (or the page): the camera comes back and the reveals with it
  useEffect(() => () => { clearTimeout(outT.current); engine.hush.delete(id); engine.release(id); document.querySelector(`[data-stage="${id}"]`)?.removeAttribute('data-cast'); }, [id]);
  // draw the current still frame (its words go to the live region), at the card's size
  useEffect(() => { const c = still.current, s = scene.current; if (fr < 0 || !c || !s) return; const w = c.clientWidth || 240, h = c.clientHeight || 160, d = devicePixelRatio || 1; c.width = w * d; c.height = h * d; const x = c.getContext('2d')!; x.scale(d, d); cast.frame(x, fr, w, h); setSay(fill(copy.frames[fr] ?? '', s.vars)); }, [fr, cast, copy]);
  // a scene its painter stopped moving (the room scrolled away, the tab hidden) is finished, so nobody stays busy
  useEffect(() => { const t = setInterval(() => { if (run.busy && performance.now() - run.last > 1000) run.finish(); }, 500); return () => clearInterval(t); }, [run]);
  const follow = () => { const t = document.querySelector<HTMLElement>(copy.link.href); if (t instanceof HTMLDetailsElement) t.open = true; };

  // one keyboard stop for the crowd: the arrow keys move along it in its numbered order (left to right as they first stood: people
  // move, the order does not), Home and End to its ends
  const key = (e: KeyboardEvent, b: number) => {
    const A = ids.map((k) => ({ id: k })), i = A.findIndex((a) => a.id === b); if (i < 0) return;
    const to = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? A[(i + 1) % A.length] : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? A[(i - 1 + A.length) % A.length] : e.key === 'Home' ? A[0] : e.key === 'End' ? A[A.length - 1] : null;
    if (!to) return; e.preventDefault(); setCur(to.id); btns.current.get(to.id)?.focus();
  };
  const tab = cur >= 0 && ids.includes(cur) ? cur : lead >= 0 && ids.includes(lead) ? lead : ids[Math.floor(ids.length / 2)];

  if (!host) return null;
  return createPortal(<div ref={box} className="cast" hidden>
    {copy.hint && <span className="sr" id={`${id}-hint`}>{copy.hint}</span>}
    <div role="group" aria-label={copy.group} aria-describedby={copy.hint ? `${id}-hint` : undefined}>
      {ids.map((b, i) => { const me = seen.current.get(b); return <button key={b} ref={(e) => { if (!e) { btns.current.delete(b); return; } btns.current.set(b, e); const a = seen.current.get(b); if (a) put(e, a); }} className="cast-who" data-person="" tabIndex={b === tab ? 0 : -1}
        aria-label={fill(copy.label, { n: String(i + 1), total: String(ids.length), ...me?.vars })}
        aria-disabled={busy} aria-expanded={cast.fields.length ? open === b : undefined} aria-controls={open === b ? `${id}-slip` : undefined} data-busy={busy} data-id={b} data-role={me?.role} data-lead={b === lead ? '' : undefined} aria-describedby={b === lead && copy.hint ? `${id}-hint` : undefined}
        onPointerDown={(e) => { down.current = { id: b, x: e.clientX, y: e.clientY, t: performance.now(), done: false }; }} onClick={() => { if (down.current) down.current.done = true; press(b); }} onKeyDown={(e) => key(e, b)} onPointerEnter={(e) => { cast.lamp(b); if (e.pointerType !== 'touch') hovered.current = b; }} onPointerLeave={() => { cast.lamp(null); if (hovered.current === b) hovered.current = -1; }} onFocus={(e) => { cast.lamp(b); if (seen.current.get(b)?.walking && b !== pressed.current && e.currentTarget.matches(':focus-visible')) focused.current = b; }} onBlur={() => { cast.lamp(null); if (focused.current === b) focused.current = -1; }}>{me?.tag && <span className="cast-tag" aria-hidden="true">{me.tag}</span>}</button>; })}
    </div>
    <div ref={at} className="cast-at">
      {fr >= 0 && <div className="cast-still" aria-hidden="true"><canvas ref={still} /><span>{fr + 1} / {cast.frames}</span></div>}
      {cap && <p className="cast-cap" data-narr={cast.feel || undefined}>{cast.feel ? <Narr text={cap} /> : cap} <a href={copy.link.href} onClick={follow}>{copy.link.text}</a></p>}
    </div>
    {/* the scene's words, announced (its own polite region, apart from the room's status line) */}
    <p className="cast-say" aria-live="polite">{say}</p>
    {host.parentElement && createPortal(<>
      {pan && scene.current?.panel && <figure className="cast-panel" aria-hidden="true"><canvas ref={panC} /><figcaption>{scene.current.panel.label}</figcaption></figure>}
      {open >= 0 && copy.slip && <form ref={slip} id={`${id}-slip`} className="cast-slip" role="dialog" aria-modal="true" aria-labelledby={`${id}-slip-h`}
        onSubmit={(e) => { e.preventDefault(); give(open, order); }}>
        {/* the printed head: the slip's name and its serial number (a new one each slip); its accessible name is the title */}
        <p className="cast-slip-h" id={`${id}-slip-h`}><span className="sr">{copy.slip.title}</span><span aria-hidden="true">{copy.slip.head}</span><span className="cast-slip-no" aria-hidden="true">{copy.slip.no} {serial}</span></p>
        {cast.fields.map((f) => f.kind === 'select'
          ? <label key={f.name} className="cast-field">{f.label}<select name={f.name} value={order[f.name]} onChange={(e) => setOrder({ ...order, [f.name]: e.target.value })}>{f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          : <fieldset key={f.name} className="cast-field"><legend>{f.label}</legend><div className="cast-opts">{f.options.map(([v, l]) =>
            <label key={v} className="cast-opt"><input type="radio" name={f.name} value={v} checked={order[f.name] === v} onChange={() => setOrder({ ...order, [f.name]: v })} /><span>{l}</span></label>)}</div></fieldset>)}
        {/* the order as the broker pencils it across the foot of the slip (the controls above say the same) */}
        <p className="cast-slip-pencil" aria-hidden="true">{cast.fields.map((f) => f.options.find(([v]) => v === order[f.name])?.[1]).join('  ').toUpperCase()}</p>
        <p className="cast-slip-note">{copy.slip.note}</p>
        <div className="cast-slip-go"><button type="submit" className="cast-stamp">{copy.slip.give}</button><button type="button" className="cast-x" aria-label={copy.slip.close} onClick={() => close(true)}>×</button></div>
      </form>}
    </>, host.parentElement)}
  </div>, host);
}

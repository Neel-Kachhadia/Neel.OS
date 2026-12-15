'use client';
// One case room: a painted stage (its two stories, Then / Now, the iris and title card) and its case file
// (question, one sentence, the simulation's controls, live line, cards, verdict, how it works).
// Each case supplies its content and its controls.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { engine, type Manifest } from '@/lib/engine';
import { ADS } from '@/lib/street';
import type { Seg } from '@/content/artc';
import { Letter } from './Letter';
import { Painting } from './Painting';
import { Segs, Source } from './Segs';

type Fig = Extract<Seg, object>;
const NONE = { __html: '' };
export type RoomContent = {
  caseNo: string; question: string[]; headline: string; sentence: string;
  sim: string; caption: Seg[];
  verdict: string[];
  /** Story 2, Mumbai today ([DRAFT], COPY_REVIEW.md): the one line each flip announces, for each side, and its handwritten note */
  now?: { then: string; now: string; note: string };
  cards: { big: Fig; from?: Fig; tally?: Fig[]; label: Seg[]; cls: string; tech?: string; say?: string }[]; pair?: [string, string]; note?: string;
  how: { term: string; plain: string | Seg[]; f?: { href: string; line: number; quote: string; repo: string }; link?: { href: string; text: string } }[]; // link: a page about the project itself (a demo), not evidence
  role?: string; credits?: { name: string; part: string }[]; // a team project names everyone and their part
};

export function Room({ id, m, alt, c, live, controls, states = [], lives }: { id: string; m: Manifest; alt: string; c: RoomContent; live: Seg[]; controls: ReactNode; states?: [string, string][]; lives?: Seg[][] }) {
  const hasNow = !!c.now && m.variants.desktop.reveal.length > 0 && m.variants.phone.reveal.length > 0;
  // keyboard focus entering before the iris has opened (the tram ride, the arrival, then the iris) jumps to the opened scene
  const focusRoom = () => { const r = document.getElementById(id)!.getBoundingClientRect(); if (-r.top < innerHeight * 1.5) scrollTo({ top: scrollY + r.top + innerHeight * 1.5 + 1, behavior: 'instant' as ScrollBehavior }); };

  return (
    <section id={id} className="scene scene-room" data-iris="" aria-labelledby={`${id}-h`} onFocus={focusRoom}>
      <div className="stage" data-stage={id}>
        <Painting m={m} alt={alt} />
        {/* the painting's attachments ride with the camera's front layer (engine: camera) */}
        <div className="cam">
        </div>
        {hasNow && <ThenNow id={id} now={c.now!} />}
        {/* the tram's stop: the street (engine: street canvas), the case's building with the title card on its signboard; the iris opens on its doorway */}
        <div className="iris" aria-hidden="true">
          {/* the engine's street canvas goes in here: a leaf React never compares, so a room that hydrates after the street was drawn
              into it (its code loads on approach, lib/rooms.tsx) still matches its server HTML */}
          <div className="street" suppressHydrationWarning dangerouslySetInnerHTML={NONE} />
          <div className="titlecard">
            <div className="tc-board">
              <span className="tc-no">{c.caseNo}</span>
              {c.question.map((q) => <Letter key={q} text={q} tone="card" className="tc-q" />)}
            </div>
          </div>
        </div>
        {/* the tram's advertising board at this stop, painted on the street canvas (aria-hidden), read here */}
        {ADS[id] && <p className="sr">The tram at this stop carries an advertisement: {ADS[id][0]} · {ADS[id][1]}</p>}
      </div>

      <div className="panel">
        <div className="panel-head">
          <p className="caseno">{c.caseNo}</p>
          <h2 id={`${id}-h`} className="case-q">{c.question.map((q) => <Letter key={q} text={q} tone="case" />)}</h2>
          <h3 className="h3">{c.headline}</h3>
          <p className="lede">{c.sentence} <a href={`#${id}-how`}>How it works</a></p>
          {c.role && <p className="room-role"><span className="case-role">{c.role}</span></p>}
          {c.credits && <dl className="credits">{c.credits.map((k) => <div key={k.name}><dt>{k.name}</dt><dd>{k.part}</dd></div>)}</dl>}
        </div>
        <div className="panel-body">
          <p className="sim">{c.sim}</p>
          {c.note && <p className="note">{c.note}</p>}
          <div className="bench">
            {states.length > 0 && <p className="states">{states.map(([k, v]) => <span key={k}>{k}: <b>{v}</b></span>)}</p>}
            <div className="controls" role="group" aria-label="Simulation controls">
              {controls}
            </div>
            {/* the live line keeps the height of its longest message (invisible copies in the same cell), so the simulation changing
                its message on its own never moves what is below (no layout shift) */}
            <div className="live-box">
              {(lives ?? Object.values((c as { live?: Record<string, Seg[]> }).live ?? {})).map((s, i) => <p key={i} className="live live-size" aria-hidden="true"><Segs s={s} /></p>)}
              <p className="live" role="status" aria-live="polite"><Segs s={live} /></p>
            </div>
          </div>
          <p className="caption"><Segs s={c.caption} /></p>
          <div className="results">
            {c.cards.map((k) => (
              <div className="card" key={k.big.id + k.big.text}>
                {k.from && c.pair && <p className="pair" aria-hidden="true"><span>{c.pair[0]}</span><span>{c.pair[1]}</span></p>}
                {k.tally ? <p className="big tally">{k.tally.map((f) => <span key={f.text} data-fig={f.id}>{f.text}</span>)}</p>
                  : k.from && c.pair
                  ? <p className="big"><span className="sr">{c.pair[0]}: </span><span data-fig={k.from.id}>{k.from.text}</span><span aria-hidden="true"> &rarr; </span><span className="sr">, {c.pair[1]}: </span><span data-fig={k.big.id}>{k.big.text}</span></p>
                  : k.say ? <><p className="big long">{k.say}</p><p className="tech" data-fig={k.big.id}>{k.big.text}</p></>
                  : <p className={k.big.text.length > 14 ? 'big long' : 'big'} data-fig={k.big.id}>{k.big.text}</p>}
                <p className="label"><Segs s={k.label} /></p>
                {k.tech && <p className="tech">{k.tech}</p>}
                <p className="cls">{k.cls}</p>
                <Source f={k.big} />
              </div>
            ))}
          </div>
          <div className="verdict">
            <p className="v-label">Case closed</p>
            {c.verdict.map((v) => <p key={v} className="v-line">{v}</p>)}
          </div>
          <details className="how" id={`${id}-how`}>
            <summary>How it works</summary>
            <dl>{c.how.map((h) => <div key={h.term}><dt>{h.term}</dt><dd><Segs s={typeof h.plain === 'string' ? [h.plain] : h.plain} /> {h.f && <Source f={h.f} />}{h.link && <span className="source"><a href={h.link.href} target="_blank" rel="noopener noreferrer">{h.link.text}<span aria-hidden="true"> &#8599;</span><span className="sr"> (opens a video in a new tab)</span></a></span>}</dd></div>)}</dl>
          </details>
        </div>
      </div>
    </section>
  );
}

/**
 * Then / Now: two ways to turn the room's page, both the same toggle. A brass pocket watch in the stage's corner ("1950 · 2026"), and
 * the page's own folded corner at its lower right, which lifts a little on hover or focus and is clicked, or dragged to turn the page
 * by hand (let go, it completes or falls back). Each flip is announced with a line on the scene now shown. Neither covers a person,
 * a sign, a caption or the case file (app/globals.css). A swipe elsewhere scrolls as ever; only the corner itself takes a drag.
 */
function ThenNow({ id, now }: { id: string; now: { then: string; now: string; note: string } }) {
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
    <p className="sr tn-say" role="status" aria-live="polite">{say}</p>
  </>);
}

/** A two-or-more option control: one pressed plate per option, in one ink frame. */
/** An option is its plain name, or [plain name, technical label]; the label sits on a smaller line. */
export function Segmented<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: Record<T, string | [string, string]> }) {
  return (
    <span className="seg" role="group" aria-label={label}>
      <span className="seg-l" aria-hidden="true">{label}</span>
      {(Object.entries(options) as [T, string | [string, string]][]).map(([k, name]) => <button key={k} className="plate" aria-pressed={value === k} onClick={() => onChange(k)}>{typeof name === 'string' ? name : <span className="two">{name[0]}<small className="tech">{name[1]}</small></span>}</button>)}
    </span>
  );
}

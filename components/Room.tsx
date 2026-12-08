'use client';
// One case room: a painted stage (objects to reveal, tags, iris and title card) and its case file
// (question, one sentence, the simulation's controls, live line, cards, verdict, how it works).
// Each case supplies its content, its controls and which tags its current state shows.
import { useEffect, useState, type ReactNode } from 'react';
import { engine, type Manifest } from '@/lib/engine';
import { ADS } from '@/lib/street';
import type { Seg } from '@/content/artc';
import { Letter } from './Letter';
import { Painting, RmPair } from './Painting';
import { Segs, Source } from './Segs';

type Fig = Extract<Seg, object>;
const NONE = { __html: '' };
type Line = Seg | Seg[];
export type RoomContent = {
  caseNo: string; question: string[]; headline: string; sentence: string;
  sim: string; caption: Seg[];
  verdict: string[];
  tags: Record<string, { anchor: string; for: string; kind: 'tag' | 'stamp'; show: string; lines: Line[] }>;
  cards: { big: Fig; from?: Fig; tally?: Fig[]; label: Seg[]; cls: string; tech?: string; say?: string }[]; pair?: [string, string]; note?: string;
  how: { term: string; plain: string | Seg[]; f?: { href: string; line: number; quote: string; repo: string }; link?: { href: string; text: string } }[]; // link: a page about the project itself (a demo), not evidence
  objects: Record<string, { label: string; text: string }>;
  role?: string; credits?: { name: string; part: string }[]; // a team project names everyone and their part
};

export function Room({ id, m, alt, c, live, shows, controls, states = [], lives }: { id: string; m: Manifest; alt: string; c: RoomContent; live: Seg[]; shows: (show: string) => boolean; controls: ReactNode; states?: [string, string][]; lives?: Seg[][] }) {
  const [all, setAll] = useState(false), objects = Object.entries(c.objects);
  // "Reveal all" mirrors the objects: it reads "Cover all" exactly when every object is pinned
  useEffect(() => { const st = document.querySelector(`[data-stage="${id}"]`)!, on = (e: Event) => setAll((e as CustomEvent<boolean>).detail); st.addEventListener('pins', on); return () => st.removeEventListener('pins', on); }, [id]);
  // keyboard focus entering before the iris has opened (the tram ride, the arrival, then the iris) jumps to the opened scene
  const focusRoom = () => { const r = document.getElementById(id)!.getBoundingClientRect(); if (-r.top < innerHeight * 1.5) scrollTo({ top: scrollY + r.top + innerHeight * 1.5 + 1, behavior: 'instant' as ScrollBehavior }); };

  return (
    <section id={id} className="scene scene-room" data-iris="" aria-labelledby={`${id}-h`} onFocus={focusRoom}>
      <div className="stage" data-stage={id}>
        <Painting m={m} alt={alt} />
        {/* the painting's attachments ride with the camera's front layer (engine: camera) */}
        <div className="cam">
        {objects.map(([oid, o]) => <button key={oid} className="obj" data-object={oid} aria-pressed="false" aria-describedby={`${oid}-text`}><span className="sr">{o.label}: reveal</span></button>)}
        {Object.entries(c.tags).map(([tid, t]) => (
          <div key={tid} className={`tag tag-${t.kind}`} data-anchor={t.anchor} data-for={t.for} data-active={shows(t.show)} aria-hidden="true">
            {t.lines.map((l, i) => <span key={i} className={i === 0 && t.lines.length > 1 ? 'big' : ''}><Segs s={Array.isArray(l) ? l : [l]} /></span>)}
          </div>
        ))}
        </div>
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
              <button className="plate" onClick={() => engine.setRevealAll(id, !all)}>{all ? 'Cover all' : 'Reveal all'}</button>
            </div>
            {/* the live line keeps the height of its longest message (invisible copies in the same cell), so the simulation changing
                its message on its own never moves what is below (no layout shift) */}
            <div className="live-box">
              {(lives ?? Object.values((c as { live?: Record<string, Seg[]> }).live ?? {})).map((s, i) => <p key={i} className="live live-size" aria-hidden="true"><Segs s={s} /></p>)}
              <p className="live" role="status" aria-live="polite"><Segs s={live} /></p>
            </div>
          </div>
          <p className="caption"><Segs s={c.caption} /></p>
          <details className="lampnote"><summary>What the lamp shows</summary>{objects.map(([oid, o]) => <p key={oid} id={`${oid}-text`}>{o.text}</p>)}</details>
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
          <RmPair m={m} alt={alt} revealAlt={`Under the lamp: ${objects.map(([, o]) => o.text).join(' ')}`} />
        </div>
      </div>
    </section>
  );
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

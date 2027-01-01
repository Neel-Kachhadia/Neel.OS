'use client';
// One case room: a painted stage (behind the tram's stop, its iris and title card) and one short panel: the project's name, who built
// it, a sentence, the simulation's state and boards, and one sentence for what happened. Everything else is behind "How it works".
import { useRef, type ReactNode } from 'react';
import type { Manifest } from '@/lib/engine';
import { ADS } from '@/lib/ads';
import type { Seg } from '@/content/artc';
import { Says } from './Board';
import { Letter } from './Letter';
import { Painting } from './Painting';
import { Segs, Source } from './Segs';

type Fig = Extract<Seg, object>;
const NONE = { __html: '' };
export type RoomContent = {
  name: string; who: string; caseNo: string; question: string[]; sentence: string; caption: Seg[]; verdict: string[]; together?: string;
  cards: { big: Fig; from?: Fig; label: Seg[]; cls: string; say?: string }[]; pair?: [string, string];
  how: { term: string; plain: string | Seg[]; f?: { href: string; line: number; quote: string; repo: string }; link?: { href: string; text: string } }[]; // link: a page about the project itself (a demo), not evidence
};

/** When each thing the visitor pressed happened (s), for the painter: every move is drawn from the time since its press. */
export const useBeats = () => useRef<Record<string, number>>({}).current;
export const beat = (b: Record<string, number>, k: string) => { b[k] = performance.now() / 1000; };

export function Room({ id, m, alt, c, state, result, controls, children }: { id: string; m: Manifest; alt: string; c: RoomContent; state: [string, string][]; result: ReactNode; controls: ReactNode; children?: ReactNode }) {
  // keyboard focus entering before the iris has opened (the tram ride, the arrival, then the iris) jumps to the opened scene
  const focusRoom = () => { const r = document.getElementById(id)!.getBoundingClientRect(); if (-r.top < innerHeight * 1.5) scrollTo({ top: scrollY + r.top + innerHeight * 1.5 + 1, behavior: 'instant' as ScrollBehavior }); };
  return (
    <section id={id} className="scene scene-room" data-iris="" aria-labelledby={`${id}-h`} onFocus={focusRoom}>
      <div className="stage" data-stage={id}>
        <Painting m={m} alt={alt} />
        {/* what the page lays over the painting rides with the camera's front layer (engine: camera); a leaf React never compares */}
        <div className="cam" suppressHydrationWarning dangerouslySetInnerHTML={NONE} />
        {children && <div className="cam-ui">{children}</div>}
        <Stop c={c} />
        {/* the tram's advertising board at this stop, painted on the street canvas (aria-hidden), read here */}
        {ADS[id] && <p className="sr">The tram at this stop carries an advertisement: {ADS[id][0]} · {ADS[id][1]}</p>}
      </div>

      <div className="panel" data-boards="">
        <h2 id={`${id}-h`} className="room-name">{c.name}</h2>
        <p className="room-who">{c.who}</p>
        <p className="lede">{c.sentence}</p>
        <div className="bench">
          <p className="sim">A simulation</p>
          <dl className="states">{state.map(([k, v]) => <div key={k} className="state"><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="boards" role="group" aria-label={`${c.name}: the simulation's controls`}>{controls}</div>
          <Says />
          <p className="result" role="status" aria-live="polite">{result}</p>
        </div>
        <How id={id} c={c} />
      </div>
    </section>
  );
}

/** What the project is made of and its real results, behind "How it works". */
function How({ id, c }: { id: string; c: RoomContent }) {
  return <details className="how" id={`${id}-how`}><summary>How it works</summary><Account c={c} /></details>;
}
const Account = ({ c }: { c: RoomContent }) => (
        <>
          {c.together && <p>{c.together}</p>}
          <p>This is a simulation of how {c.name} works. The real results are below. <Segs s={c.caption} /></p>
          <ul className="results">
            {c.cards.map((k) => (
              <li key={k.big.id + k.big.text}>
                <p className="big">{k.from && c.pair ? <>{c.pair[0]}: <span data-fig={k.from.id}>{k.from.text}</span>. {c.pair[1]}: <span data-fig={k.big.id}>{k.big.text}</span></> : <span data-fig={k.big.id}>{k.big.text}</span>}</p>
                <p><Segs s={k.label} /></p>
                <p className="cls">{k.cls} <Source f={k.big} /></p>
              </li>
            ))}
          </ul>
          <dl>{c.how.map((h) => <div key={h.term}><dt>{h.term}</dt><dd><Segs s={typeof h.plain === 'string' ? [h.plain] : h.plain} /> {h.f && <Source f={h.f} />}{h.link && <span className="source"><a href={h.link.href} target="_blank" rel="noopener noreferrer">{h.link.text}<span aria-hidden="true"> &#8599;</span><span className="sr"> (opens a video in a new tab)</span></a></span>}</dd></div>)}</dl>
          <p className="verdict">{c.verdict.join(' ')}</p>
        </>
);

/** A room that fills the screen: no panel. Its words and boards (children) stand on the painted things that would carry them, each at
 *  the image px its painting gives it (globals.css .whole), so they fit at every size. How it works is one link in the room (data-how). */
export function Whole({ id, m, alt, c, children }: { id: string; m: Manifest; alt: string; c: RoomContent; children: ReactNode }) {
  const focusRoom = () => { const r = document.getElementById(id)!.getBoundingClientRect(); if (-r.top < innerHeight * 1.5) scrollTo({ top: scrollY + r.top + innerHeight * 1.5 + 1, behavior: 'instant' as ScrollBehavior }); };
  return (
    <section id={id} className="scene scene-room whole" data-iris="" aria-labelledby={`${id}-h`} onFocus={focusRoom}>
      <div className="hold">
        <div className="stage" data-stage={id} data-boards="">
          <Painting m={m} alt={alt} />
          <div className="cam" suppressHydrationWarning dangerouslySetInnerHTML={NONE} />
          <div className="words">{children}</div>
          <Stop c={c} />
          {ADS[id] && <p className="sr">The tram at this stop carries an advertisement: {ADS[id][0]} · {ADS[id][1]}</p>}
        </div>
      </div>
      {/* (shown when its one link, on the room's own things, is pressed: lib/ui.ts; without JS it simply stands here) */}
      <section className="after" id={`${id}-how`} aria-labelledby={`${id}-how-h`}><h3 id={`${id}-how-h`}>How {c.name} works</h3><Account c={c} /><p className="how-back"><a href={`#${id}`}>Back to the room</a></p></section>
    </section>
  );
}

/** The tram's stop: the street (engine: street canvas), the case's building with the title card on its signboard; the iris opens on its doorway. */
const Stop = ({ c }: { c: RoomContent }) => (
  <div className="iris" aria-hidden="true">
    <div className="street" suppressHydrationWarning dangerouslySetInnerHTML={NONE} />
    <div className="titlecard">
      <div className="tc-board">
        <span className="tc-no">{c.caseNo}</span>
        {c.question.map((q) => <Letter key={q} text={q} tone="card" className="tc-q" />)}
      </div>
    </div>
  </div>
);

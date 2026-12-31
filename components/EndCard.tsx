'use client';
// The last screen: the street from the first screen, evening now, and a brass switch that really cuts its power. The lights go out from
// the skyline down, then the page gives up its WebGL context and draws nothing; the words, the links and the menu are plain HTML and
// carry on. Every state line reports what the browser confirmed (lib/engine cut, restore), never what a timer hoped.
import { useEffect, useRef, useState } from 'react';
import type { Manifest } from '@/lib/engine';
import { engine } from '@/lib/engine';
import { CUT, drawFinale } from '@/lib/finale';
import { Board, Says } from './Board';
import { Painting } from './Painting';

type Power = 'on' | 'cutting' | 'off' | 'back' | 'restored' | 'fail' | 'stuck';
const LINE: Record<Power, string> = {
  on: 'Dalal Street is lit.', cutting: 'Switching off the lights.', off: 'Graphics are off. The page still works.', back: 'Bringing Dalal Street back.',
  restored: 'Dalal Street is back.', fail: 'The street couldn’t load. Your links still work.', stuck: 'Graphics are still on.',
};
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
const ALT = 'Painted street scene: Dalal Street in the evening, the exchange, the houses and the red tram all lit.';
export type End = { m: Manifest; name: string; role: string; closing: string; credit: string; links: { email: string; resume: string; github: string; linkedin: string } };

export function EndCard({ m, name, role, closing, credit, links }: End) {
  const [power, setPower] = useState<Power>('on'), beats = useRef<{ cut?: number; back?: number }>({}), busy = power === 'cutting' || power === 'back', dark = power === 'off' || power === 'back' || power === 'fail';
  useEffect(() => {
    engine.look('finale', [96, 246, 294, 254], [655, 60, 600, 750]);
    engine.setPainter('finale', (x, map, _dt, A, now) => { engine.aims.set('finale:box', drawFinale(x, map, engine.phone?.matches ? 'phone' : 'desktop', A, now, beats.current)); });
    return () => { engine.setPainter('finale', null); void engine.restore(); };
  }, []);
  const cut = async () => {
    setPower('cutting'); beats.current = { cut: performance.now() / 1000 };
    if (engine.gpu()) await new Promise((ok) => setTimeout(ok, CUT.off)); // the lights, row by row (still pictures: straight to dark)
    setPower(await engine.cut() ? 'off' : 'stuck');
  };
  const restore = async () => {
    setPower('back'); beats.current = { cut: performance.now() / 1000 - 9 };
    const ok = await engine.restore('finale'); beats.current = { back: performance.now() / 1000 };
    setPower(ok ? 'restored' : 'fail');
  };
  return (
    <section id="contact" className="end" aria-labelledby="contact-h" data-share="contact" data-power={power}>
      <div className="stage" data-stage="finale" data-art="intro">
        <Painting m={m} alt={ALT} />
        <div className="cam" />
        <p className="end-closing">{closing}</p>
      </div>
      <div className="end-words" data-boards="">
        <h2 id="contact-h" className="end-name">{name}</h2>
        <p className="end-role">{role}</p>
        <div className="end-switch">
          <svg className="knife" viewBox="0 0 44 76" aria-hidden="true"><path d="M3 2 42 1l1 73-41 1z" fill="#5B2A1E" stroke="#0D1914" strokeWidth="2" /><path d="M14 14h16v9H14zM14 53h16v10H14z" fill="#A9853F" stroke="#0D1914" strokeWidth="1.5" /><g className="knife-arm"><path d="M19 20h6v38h-6z" fill="#D9C48F" stroke="#0D1914" strokeWidth="1.5" /><path d="M16 8h12v13H16z" fill="#13231C" stroke="#A9853F" strokeWidth="1.5" /></g><path d="M18 55h8v6h-8z" fill="#D9C48F" stroke="#0D1914" strokeWidth="1.2" /></svg>
          <div className="boards"><Board stop={!dark} to="finale:box" says={dark ? 'Lights the street again, just as you left it.' : 'Puts out every light on Dalal Street, then the graphics.'} off={busy ? LINE[power] : undefined} onClick={dark ? restore : cut}>{dark ? 'Restore the power' : 'Cut the power'}</Board></div>
        </div>
        <Says />
        <p className="end-state" role="status" aria-live="polite">{LINE[power]}</p>
        <p className="end-try">{dark ? 'Try the menu, the résumé or the email now. All of it is ordinary HTML, so it needs no graphics.' : 'The switch really stops the drawing: the page gives up its WebGL context.'}</p>
        <ul className="end-links">
          <li><a href={links.email}>Email me</a></li><li><a href={links.resume}>Résumé</a></li>
          <li><a href={links.linkedin} {...ext}>LinkedIn<span className="sr"> (opens in a new tab)</span></a></li><li><a href={links.github} {...ext}>GitHub<span className="sr"> (opens in a new tab)</span></a></li>
        </ul>
        <p className="end-credit">{credit}</p>
      </div>
    </section>
  );
}

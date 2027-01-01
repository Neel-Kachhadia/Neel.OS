// The first screen: who Neel is, on the calm wall of the painting; two boards, one to the ledger lying open below, one to the tram.
import type { Manifest } from '@/lib/engine';
import { EDUCATION, EXPERIENCE, NAME, PROMISE, ROLE } from '@/content/facts';
import { Board, Says } from './Board';
import { Painting } from './Painting';
import { IntroLife } from './IntroLife';
import { Lamp, Lamps, PassingStreet, PassingWall } from './Passing';

const ALT = 'Painted street scene: Dalal Street at dusk in the 1950s, a red double-deck tram at its stop with the conductor on the platform, an Art Deco exchange tower with a clock behind it.';

export function Intro({ m }: { m: Manifest }) {
  return (
    <section id="intro" className="scene scene-intro" aria-labelledby="intro-h" data-share="intro">
      <div className="stage" data-stage="intro">
        <Painting m={m} alt={ALT} eager />
        <PassingStreet />
        <div className="cam" /><IntroLife />
      </div>
      <div className="first">
        <PassingWall />
        <div className="sign">
          <Lamps /><Lamp /><Lamp />
          <p className="first-title">The Dalal Street Ledger</p>
          <h1 id="intro-h" className="first-name">{NAME.split(' ')[0]} <span>{NAME.split(' ').slice(1).join(' ')}</span></h1>
          <p className="first-role">{ROLE}</p>
        </div>
        <p className="first-promise">{PROMISE}</p>
        <p className="first-facts"><span>{EXPERIENCE.what}, {EXPERIENCE.where}, {EXPERIENCE.when}</span> <span>{EDUCATION.what}, {EDUCATION.when}</span></p>
        <div data-boards="">
          <div className="boards">
            <Board href="/#open-ledger" to="#clip" says="Opens the ledger: experience, education, proof." via={18}>Open the ledger</Board>
            <Board href="/#artc" to="intro:tram" says="Takes the tram to six working simulations." className="ticket-ride">Ride the tram</Board>
          </div>
          <Says />
        </div>
      </div>
    </section>
  );
}

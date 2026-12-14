import type { Manifest } from '@/lib/engine';
import { intro } from '@/content/artc';
import { Letter } from './Letter';
import { Painting, RmPair } from './Painting';
import { Segs } from './Segs';
import { IntroLife } from './IntroLife';
import { HeroTickets } from './Site';

const ALT = 'Painted film poster: Dalal Street at dusk, an Art Deco exchange tower with a clock, a tram and people heading home.';

/** The poster's full credit block. Rendered in two places, only one ever displayed (display: none keeps the other out of the
 *  accessibility tree): in the title column below the tickets (desktop), after the stage (phone). */
function Billing({ where }: { where: 'col' | 'after' }) {
  const b = intro.billing;
  return (
    <div className={`billing billing-${where}`}>
      <p className="by">{b.by}<b>{b.name}</b></p>
      <p className="billing-cases">{b.cast.map((c, i) => <span key={c}>{i ? <i aria-hidden="true"> · </i> : null}{c}</span>)}</p>
      <p className="with">{b.with}</p>
      <p className="tagline">{b.tag}</p>
    </div>
  );
}

export function Intro({ m }: { m: Manifest }) {
  return (
    <section id="intro" className="scene scene-intro" aria-labelledby="intro-h">
      <div className="stage" data-stage="intro">
        <Painting m={m} alt={ALT} eager />
        <IntroLife />
        <div className="cam">
        <div className="ticker" data-anchor-quad="ticker" aria-hidden="true" hidden>
          <span className="ticker-run">{[0, 1].map((k) => <span key={k}>ARTC &#9650; <Segs s={[intro.ticker[0]]} /> SUCCEEDED &middot; SLOWEST 1 IN 100 <Segs s={[intro.ticker[1]]} /> &middot; <Segs s={[intro.ticker[2]]} /> &middot;&nbsp;</span>)}</span>
        </div>
        {/* a subtle hint that the clock hides something: a ring of brass ticks, gone once it is revealed */}
        <span className="clock-hint" data-anchor="clock" data-for="clock" aria-hidden="true" hidden />
        <button className="obj" data-object="clock" aria-pressed="false" aria-describedby="clock-text"><span className="sr">{intro.objects.clock.label}: reveal</span></button>
        </div>
        <div className="intro-title">
          <h1 id="intro-h">
            <Letter text="NEEL KACHHADIA" tone="name" className="t-name" paint={[0, 0.7]} />
            <span className="t-in">in</span>
            <Letter text="THE DALAL" className="t-big t-1" paint={[0.8, 1.4]} />
            <Letter text="STREET LEDGER" className="t-big t-2" paint={[1.3, 2.0]} />
          </h1>
          <Letter text={'दलाल स्ट्रीट का बही-खाता'} tone="deva" className="t-deva" lang="hi" paint={[2.15, 2.75]} by="word" />
          {/* the two tickets stand on their own over the painting (the one-line summary is the page's meta description and opens /ledger) */}
          <div className="hero-tickets"><HeroTickets /></div>
          {/* the full credit block, in the same column directly below the tickets: it can never sit beside or on top of them (app/globals.css) */}
          <Billing where="col" />
        </div>
      </div>
      {/* on a phone the stage is one screen and the title and tickets fill it: the same block follows it, the column's copy hidden */}
      <Billing where="after" />
      <p id="clock-text" className="sr">{intro.objects.clock.text}</p>
      <RmPair m={m} alt={ALT} revealAlt={`Under the lamp: ${intro.objects.clock.text}`} />
    </section>
  );
}

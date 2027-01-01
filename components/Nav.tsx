// The menu on every page: the wooden sill of the tram you ride in, along the foot of the screen. Left the four plain words, right where
// you are and what comes next. Cases lifts the tram's route board out of the sill: six stops, one line each. Ledger goes to the ledger.
// Plain links and one native disclosure: works without JS (lib/ui.ts keeps the stop right and closes the board).
import { PROJECT_LINES } from '@/content/facts';
import { links } from '@/content/site';

export type NavAt = 'film' | 'ledger' | 'resume';
const cur = (on: boolean) => (on ? { 'aria-current': 'page' as const } : {});
const HERE: Record<NavAt, string> = { film: 'Dalal Street', ledger: 'Ledger', resume: 'Résumé' };
const FIRST = PROJECT_LINES[0];

export function NavBar({ at = 'film' }: { at?: NavAt }) {
  return (
    <nav className="topnav" aria-label="Site">
      <details className="nav-cases" id="cases">
        <summary>Cases</summary>
        <ol className="route">{PROJECT_LINES.map((p) => <li key={p.slug}><a href={p.href}><b>{p.name}</b> <span>{p.short}</span></a></li>)}</ol>
      </details>
      <a href="/ledger" {...cur(at === 'ledger')}>Ledger</a>
      <a href={links.resume} {...cur(at === 'resume')}>Résumé</a>
      <a href="/#contact">Contact</a>
      <p className="blind"><span className="sr">You are at </span><b data-here="">{HERE[at]}</b><span className="sr">. Next stop: </span><span aria-hidden="true" className="to" /><a data-next="" href={FIRST.href}>{FIRST.name}</a></p>
    </nav>
  );
}

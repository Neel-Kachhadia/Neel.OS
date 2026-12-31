// The menu on every page: the tram's destination sign. A cream blind says where you are and what comes next (the next stop is a link);
// beside it the four plain words. Cases goes to the six projects in the ledger, so nothing ever opens over the painting.
// On a phone it stands along the foot of the screen, two rows. Plain links: works without JS (lib/ui.ts keeps the blind right).
import { PROJECT_LINES } from '@/content/facts';
import { links } from '@/content/site';

export type NavAt = 'film' | 'ledger' | 'resume';
const cur = (on: boolean) => (on ? { 'aria-current': 'page' as const } : {});
const HERE: Record<NavAt, string> = { film: 'Dalal Street', ledger: 'Ledger', resume: 'Résumé' };
const FIRST = PROJECT_LINES[0];

export function NavBar({ at = 'film' }: { at?: NavAt }) {
  return (
    <nav className="topnav" aria-label="Site">
      <p className="blind"><span className="sr">You are at </span><b data-here="">{HERE[at]}</b><span className="sr">. Next stop: </span><span aria-hidden="true" className="to" /><a data-next="" href={FIRST.href}>{FIRST.name}</a></p>
      <a href="/#cases">Cases</a>
      <a href="/ledger" {...cur(at === 'ledger')}>Ledger</a>
      <a href={links.resume} {...cur(at === 'resume')}>Résumé</a>
      <a href="/#contact">Contact</a>
    </nav>
  );
}

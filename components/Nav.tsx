// The menu on every page: a flat ink board, top right (Cases, Ledger, Résumé, Contact); on a phone three targets along the bottom
// (Cases, Ledger, More). Cases opens as the tram's route: a brass line, six stops, six boards, the tram moving to the one pointed at.
// Native disclosures: works without JS. No client code of its own; the film passes in its Effects setting.
import type { ReactNode } from 'react';
import { PROJECT_LINES } from '@/content/facts';
import { links } from '@/content/site';
import { RouteSign } from './RouteSign';

export type NavAt = 'film' | 'ledger' | 'resume';
const cur = (on: boolean) => (on ? { 'aria-current': 'page' as const } : {});

export function NavBar({ at = 'film', tier }: { at?: NavAt; tier?: [ReactNode, ReactNode] }) {
  return (
    <nav className="topnav" aria-label="Site">
      <details className="nav-cases">
        <summary>Cases</summary>
        <div className="sheet-menu">
          <ol className="route">
            {PROJECT_LINES.map((p) => <li key={p.slug}><a href={p.href}><b>{p.name}</b><span>{p.short}</span><RouteSign slug={p.slug} /></a></li>)}
            <svg className="route-tram" viewBox="0 0 38 34" aria-hidden="true"><path d="M3 4 6 1h26l3 3v24H3z" fill="#7B1F24" stroke="#13231C" strokeWidth="1.5" /><path d="M5 6h28v6H5zM5 17h28v5H5z" fill="#E2CD8E" /><path d="M12 6v6M19 6v6M26 6v6M12 17v5M19 17v5M26 17v5" stroke="#4F171B" strokeWidth="2" /><path d="M3 24h32" stroke="#D5DFCE" strokeWidth="1.6" /><path d="M8 28h22l-2 4H10z" fill="#0D1914" /></svg>
          </ol>
          {tier?.[0]}
        </div>
      </details>
      <a href="/ledger" {...cur(at === 'ledger')}>Ledger</a>
      <a href={links.resume} className="nav-wide" {...cur(at === 'resume')}>Résumé</a>
      <a href="/#contact" className="nav-wide">Contact</a>
      <details className="nav-more">
        <summary>More</summary>
        <div className="sheet-menu">
          <ul className="more-list"><li><a href={links.resume} {...cur(at === 'resume')}>Résumé</a></li><li><a href="/#contact">Contact</a></li></ul>
          {tier?.[1]}
        </div>
      </details>
    </nav>
  );
}

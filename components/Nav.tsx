// The navbar on every screen: Cases ▾ · Ledger · Résumé · Contact, plus Effects in the film. Under 600 px Résumé, Contact and Effects
// fold into the ☰ menu. Native disclosures: works without JS. No client code of its own, so /resume loads none of the film's engine
// (the film passes in its live parts). /ledger repeats this markup in plain HTML (lib/ledgerPage.ts).
import type { ReactNode } from 'react';
import { CASES, NAV, type NavAt } from '@/content/site';

export function NavBar({ at = 'film', now, tier }: { at?: NavAt; now?: ReactNode; tier?: [ReactNode, ReactNode, ReactNode?] }) {
  const cur = (k: string) => (k === at ? { 'aria-current': 'page' as const } : {});
  return (
    <nav className="topnav" aria-label="Site">
      <details className="menu">
        <summary>Cases{now}</summary>
        <ul>{CASES.map((c) => <li key={c.slug}><a href={`/#${c.slug}`}><span className="m-p">{c.project.repo}</span><span className="m-q">{c.question.join(' ')}</span></a></li>)}</ul>
      </details>
      {NAV.map((n) => <a key={n.key} href={n.href} className={'wide' in n ? 'nav-wide' : undefined} {...cur(n.key)}>{n.label}</a>)}
      {tier && <span className="nav-wide nav-tier">{tier[0]}</span>}
      <details className="more">
        <summary><span className="bars" aria-hidden="true" /><span className="sr">More</span>{tier?.[2]}</summary>
        <ul>
          {NAV.filter((n) => 'wide' in n).map((n) => <li key={n.key}><a href={n.href} {...cur(n.key)}>{n.label}</a></li>)}
          {tier && <li className="more-tier">{tier[1]}</li>}
        </ul>
      </details>
    </nav>
  );
}

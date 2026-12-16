// J08 / J09: a page that is not there, in the film's world: a lost tram ticket, punched for a stop Dalal Street does not have. Three
// ways back (the start, the ledger, contact). Next sends it with status 404. No client code; copy [DRAFT] (COPY_REVIEW.md).
import type { Metadata } from 'next';
import { NavBar } from '@/components/Nav';
import { Letter } from '@/components/Letter';
import { lost } from '@/content/site';

export const metadata: Metadata = { title: `${lost.title} · Neel Kachhadia in The Dalal Street Ledger` }; // (Next marks it noindex itself)

export default function NotFound() {
  return (
    <>
      <NavBar />
      <main className="lost" aria-labelledby="lost-h">
        <div className="lost-ticket">
          <p className="lost-no" aria-hidden="true">{lost.no}</p>
          <h1 id="lost-h"><Letter text={lost.title.toUpperCase()} tone="card" /></h1>
          <p className="lost-say">{lost.say}</p>
          <p className="tickets lost-go">{lost.go.map((g, i) => <a key={g.href} className={`ticket${i ? '' : ' ticket-ride'}`} href={g.href}><b>{g.big}</b> <span>{g.small}</span></a>)}</p>
        </div>
      </main>
    </>
  );
}

// The ledger, open: who Neel is, in one spread. The second thing on the first page (before the tram) and the whole of /ledger.
// Plain HTML from content/facts.ts; nothing hidden, nothing that needs JS (Copy appears with it).
import { ABOUT, ACHIEVEMENTS, CONTACT, EDUCATION, EXPERIENCE, LANGUAGES, NAME, PROJECT_LINES, PROOF, SKILLS, asText } from '@/content/facts';
import { links } from '@/content/site';

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
export const Out = () => <><span aria-hidden="true">&nbsp;&#8599;</span><span className="sr"> (opens in a new tab)</span></>;

export const Entry = ({ what, where, when }: { what: string; where: string; when?: string }) => (
  <div className="entry"><b>{what}</b>{when && <span className="when">{when}</span>}<span className="where">{where}</span></div>
);
export const Contact = () => (
  <ul className="contact-row">{CONTACT.map((c) => <li key={c.label}><a href={c.href} {...(c.href.startsWith('http') ? ext : {})}>{c.label === 'Email' ? c.text : <>{c.label}<Out /></>}</a></li>)}</ul>
);
/** The page as plain text, for "Copy this page as text" (lib/ui.ts, lib/plainPage.tsx). */
export const Copy = () => (
  <p className="copy-row" hidden data-copy-row="">
    <button type="button" className="board" data-copy="">Copy this page as text</button>
    <span className="says" role="status" aria-live="polite" />
    <script type="text/plain" id="page-text" dangerouslySetInnerHTML={{ __html: asText() }} />
  </p>
);

export function OpenLedger({ page = false }: { page?: boolean }) {
  const H = page ? 'h1' : 'p';
  return (
    <section id="open-ledger" className="desk" aria-label="The ledger: who Neel Kachhadia is" data-share={page ? 'ledger' : undefined}>
      <div className="book">
        <span className="clip" id="clip" aria-hidden="true" />
        <div className="leaf">
          {page && <H className="ledger-name">{NAME}</H>}
          <section aria-labelledby="l-exp"><h2 id="l-exp">Experience</h2><Entry {...EXPERIENCE} /></section>
          <section aria-labelledby="l-edu"><h2 id="l-edu">Education</h2><Entry {...EDUCATION} /></section>
          <section aria-labelledby="l-proof"><h2 id="l-proof">Two proven numbers</h2>
            <div className="sums">{PROOF.map((p) => { const [n, of] = p.big.split(' of '); return (
              <div key={p.slug} className="sum"><p>{p.over}</p><p className="big" data-fig={p.f.id}>{n} <small>of {of}</small></p><a className="src" href={p.f.href} {...ext}>{p.project}, README line {p.f.line}<Out /></a></div>
            ); })}</div>
          </section>
          <section aria-labelledby="l-about"><h2 id="l-about">About me</h2><p>{ABOUT}</p></section>
          <section aria-labelledby="l-lang"><h2 id="l-lang">Languages{page && ' and skills'}</h2><p>{LANGUAGES.join(', ')}</p>{page && <p>{SKILLS.join(', ')}</p>}</section>
        </div>
        <div className="leaf">
          <section aria-labelledby="l-ach"><h2 id="l-ach">Achievements</h2>{ACHIEVEMENTS.map((a) => <Entry key={a.what} {...a} />)}</section>
          <section aria-labelledby="l-proj"><h2 id="l-proj">Six projects</h2>
            <ul className="lines-list" id="cases">{PROJECT_LINES.map((p) => <li key={p.slug}><a href={p.href}>{p.name}</a>{p.does}<small>{p.who}</small></li>)}</ul>
          </section>
          <section aria-labelledby="l-contact"><h2 id="l-contact">Résumé and contact</h2>
            <ul className="contact-row"><li><a href={page ? '/resume' : links.resume}>Résumé</a></li></ul><Contact /><Copy />
          </section>
        </div>
      </div>
    </section>
  );
}

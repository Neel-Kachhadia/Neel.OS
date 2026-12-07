// Site furniture: persistent nav, case files for cases not yet painted, and the end card. Server-rendered.
import { CASES, tickets, links, ending, roll } from '@/content/site';
import { NavBar } from './Nav';
import { plain } from '@/content/index';
import { TierControl, NavNow } from './Engine';
import { Letter } from './Letter';
import { Source } from './Segs';
import { VisitPoster } from './VisitPoster';
import { TOOLKIT, TEAM, proofs, short, type Tool } from '@/content/ledger';

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

/** The film's navbar: the case on screen beside Cases, and Effects. */
export function Nav() {
  // with JS off there are no effects to choose: the reserved Effects control takes no space
  return <><NavBar now={<NavNow names={NAV_NOW} />} tier={[<TierControl key="w" />, <TierControl key="m" />]} /><noscript><style>{'.nav-tier, .more-tier { display: none; }'}</style></noscript></>;
}

/** The poster's two tickets: ride the tram through the cases, or open the ledger for the quick read. */
export function HeroTickets() {
  return (
    <p className="tickets">
      {[tickets.ride, tickets.ledger].map((k, i) => (
        <a key={k.href} className={`ticket ${i ? 'ticket-ledger' : 'ticket-ride'}`} href={k.href}><b>{k.big}</b>{' '}<span>{k.small}</span></a>
      ))}
    </p>
  );
}

/** A case not yet painted: its title card, question, one sentence, credits for a team project, and its closing line with its source. */
export function CaseFile({ slug }: { slug: string }) {
  const c = CASES.find((x) => x.slug === slug)!, p = c.project;
  return (
    <section id={slug} className="case-file" aria-labelledby={`${slug}-h`}>
      <div className="case-card" data-share={slug}>
        <span className="tc-no">{c.caseNo}</span>
        <h2 id={`${slug}-h`} className="case-card-q">{c.question.map((q) => <Letter key={q} text={q} tone="card" />)}</h2>
      </div>
      <div className="case-body">
        <div>
          <p className="case-repo">{p.repo}{c.role && <span className="case-role">{c.role}</span>}</p>
          <p className="lede">{c.sentence}</p>
          {p.credits.length > 0 && (
            <dl className="credits">{p.credits.map((k) => <div key={k.name}><dt>{k.name}</dt><dd>{k.part}</dd></div>)}</dl>
          )}
        </div>
        {c.closed && (
          <div className="case-closed"><b>Case closed</b> <q data-fig={c.closed.f.id}>{plain(c.closed.f.quote)}</q>{c.closed.say && <p className="say">{c.closed.say}</p>}<i>{c.closed.cls}</i> <Source f={c.closed.f} /></div>
        )}
      </div>
    </section>
  );
}

/** The Stock Register: after Case No. 6, the clerk's handwritten page of every tool the cases used, each with its case and the line
 * that proves it (a README line or a dependency manifest at the pinned commit). Core first, then Also used, then the KavachPay team's. */
// the Cases label names the place reached: a case, then the Stock Register after Case No. 6 (it stays lit through the credits)
const NAV_NOW = { ...Object.fromEntries(CASES.map((c) => [c.slug, c.project.repo])), register: 'Stock Register' };

export function StockRegister() {
  const pairs = (tool: Tool) => proofs(tool).map((p) => (
    <span key={p.repo} className="pair"><a href={`#${p.slug}`}>{p.repo}</a> <a className="src" href={p.href} {...ext}>{short(p)}<span aria-hidden="true">&nbsp;&#8599;</span><span className="sr"> ({tool.name}, {p.repo}, opens in a new tab)</span></a></span>
  ));
  const rows = (tools: Tool[], cls?: string) => tools.map((tool) => (
    <tr key={tool.name} className={cls}><th scope="row">{tool.name}</th><td>{pairs(tool)}</td></tr>
  ));
  // Also used and the team's: one line per group (as /ledger lists them), each tool with its case and a ↗ to the line that proves
  // it (file and line in its tooltip and accessible name)
  const line = (name: string, tools: Tool[]) => (
    <tr key={name} className="reg-line"><th scope="row">{name}</th><td>{tools.map((tool) => (
      <span key={tool.name} className="reg-tool"><b>{tool.name}</b>{proofs(tool).map((p) => (
        <span key={p.repo} className="pair"><a href={`#${p.slug}`}>{p.repo}</a><a className="src" href={p.href} title={short(p)} {...ext}><span aria-hidden="true">&#8599;</span><span className="sr">{tool.name} in {p.repo}: {short(p)} (opens in a new tab)</span></a></span>
      ))}</span>
    ))}</td></tr>
  );
  const part = (name: string, tools: Tool[], cls?: string) => (
    <tbody key={name}><tr className="reg-sub"><th scope="rowgroup" colSpan={2}>{name}</th></tr>{rows(tools, cls)}</tbody>
  );
  return (
    <section id="register" className="register" aria-labelledby="register-h">
      <div className="reg-page">
        <h2 id="register-h" className="reg-h"><Letter text="Stock Register" tone="case" /></h2>
        <table className="reg">
          <thead><tr><th scope="col">Tool</th><th scope="col">Case and source</th></tr></thead>
          {part('Core', TOOLKIT.flatMap((g) => g.core), 'core')}
          <tbody><tr className="reg-sub"><th scope="rowgroup" colSpan={2}>Also used</th></tr>{TOOLKIT.map((g) => line(g.name, g.also))}{line("The KavachPay team's", TEAM)}</tbody>
        </table>
      </div>
    </section>
  );
}

/** End credits after the last case: server-rendered, readable with JS off; the visitor's own scroll is the roll (nothing auto-scrolls). */
export function Credits() {
  return (
    <section id="credits" className="roll" aria-labelledby="credits-h">
      <h2 id="credits-h" className="roll-h">The cases</h2>
      <ol className="roll-cases">
        {CASES.map((c) => (
          <li key={c.slug}>
            <span className="roll-no">{c.caseNo}</span>
            <span className="roll-q">{c.question.join(' ')}</span>
            <span className="roll-p">{c.project.repo}</span>
            <dl className="roll-who">
              {(c.project.credits.length ? c.project.credits : [{ name: 'Neel Kachhadia', part: '' }]).map((k) => <div key={k.name}><dt>{k.name}</dt>{k.part && <dd>{k.part}</dd>}</div>)}
            </dl>
          </li>
        ))}
      </ol>
      <ul className="roll-lines">{roll.lines.map((l) => <li key={l}>{l}</li>)}</ul>
      <p className="roll-by">{roll.by}</p>
    </section>
  );
}

export function EndCard() {
  return (
    <section id="contact" className="endcard" aria-labelledby="contact-h" data-share="contact">
      <h2 id="contact-h" className="end-title"><Letter text={ending.title.toUpperCase()} tone="card" /></h2>
      <Letter text={ending.deva} tone="deva" className="end-deva" lang="hi" />
      <p className="end-note">{ending.note}</p>
      <ul className="end-links">
        <li className="primary"><a className="plate" href={links.email}>Email Neel</a></li>
        <li><a className="plate" href={links.resume}>Résumé</a></li>
        <li><a className="plate" href={links.github} {...ext}>GitHub<span className="sr"> (opens in a new tab)</span></a></li>
        <li><a className="plate" href={links.linkedin} {...ext}>LinkedIn<span className="sr"> (opens in a new tab)</span></a></li>
      </ul>
      <VisitPoster />
    </section>
  );
}

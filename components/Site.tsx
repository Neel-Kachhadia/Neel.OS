// Site furniture: persistent nav, case files for cases not yet painted, and the end card. Server-rendered.
import { CASES, links, ending, roll } from '@/content/site';
import { plain } from '@/content/index';
import { TierControl, NavNow } from './Engine';
import { Letter, Draft } from './Letter';
import { Source } from './Segs';
import { VisitPoster } from './VisitPoster';

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

export function Nav() {
  return (
    <nav className="topnav" aria-label="Site">
      <details className="menu">
        <summary>Cases<NavNow names={Object.fromEntries(CASES.map((c) => [c.slug, c.project.repo]))} /></summary>
        <ul>{CASES.map((c) => <li key={c.slug}><a href={`/#${c.slug}`}>{c.project.repo}</a></li>)}</ul>
      </details>
      <a href={links.resume}>Résumé</a>
      <a href="/#contact">Contact</a>
      <TierControl />
    </nav>
  );
}

/** Hero contact line: always visible on the poster. */
export function HeroLinks() {
  return (
    <p className="hero-links">
      <a className="plate" href={links.resume}>Résumé</a>
      <a className="plate" href="/#contact">Contact</a>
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
        {c.draft && <Draft>DRAFT question</Draft>}
      </div>
      <div className="case-body">
        <div>
          <p className="case-repo">{p.repo}{c.role && <span className="case-role">{c.role}</span>}</p>
          <p className="lede">{c.sentence} {c.draft && <Draft />}</p>
          {p.credits.length > 0 && (
            <dl className="credits">{p.credits.map((k) => <div key={k.name}><dt>{k.name}</dt><dd>{k.part}</dd></div>)}</dl>
          )}
        </div>
        {c.closed && (
          <div className="case-closed"><b>Case closed</b> <q data-fig={c.closed.f.id}>{plain(c.closed.f.quote)}</q>{c.closed.say && <p className="say">{c.closed.say} {c.draft && <Draft />}</p>}<i>{c.closed.cls}</i> <Source f={c.closed.f} /></div>
        )}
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
            <span className="roll-q">{c.question.join(' ')}{c.draft && <> <Draft /></>}</span>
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
      <p className="end-note">{ending.note} {ending.noteDraft && <Draft />}</p>
      <ul className="end-links">
        <li className="primary"><a className="plate" href={links.email}>Email Neel</a></li>
        <li><a className="plate" href={links.resume}>Résumé</a></li>
        <li><a className="plate" href={links.github} {...ext}>GitHub<span className="sr"> (opens in a new tab)</span></a></li>
        <li><a className="plate" href={links.linkedin} {...ext}>LinkedIn<span className="sr"> (opens in a new tab)</span></a></li>
      </ul>
      {links.confirm && <Draft>DRAFT links: confirm email and résumé</Draft>}
      <VisitPoster />
    </section>
  );
}

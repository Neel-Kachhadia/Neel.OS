// /resume: the same facts as the ledger on one plain sheet that prints on a page. No phone number, by Neel's rule.
import { Contact, Copy, Entry, Out } from '@/components/OpenLedger';
import { ACHIEVEMENTS, EDUCATION, EXPERIENCE, LANGUAGES, NAME, PROJECT_LINES, PROMISE, PROOF, ROLE, SKILLS } from '@/content/facts';
import { plainPage } from '@/lib/plainPage';

export const dynamic = 'force-static';
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

export const GET = () => plainPage({ at: 'resume', title: 'Résumé, Neel Kachhadia, backend and AI engineer', body: (
  <div className="resume">
    <h1>{NAME}</h1><p className="role">{ROLE}</p><p>{PROMISE}</p><Contact />
    <section aria-labelledby="r-exp"><h2 id="r-exp">Experience</h2><Entry {...EXPERIENCE} /></section>
    <section aria-labelledby="r-edu"><h2 id="r-edu">Education</h2><Entry {...EDUCATION} /></section>
    <section aria-labelledby="r-ach"><h2 id="r-ach">Achievements</h2>{ACHIEVEMENTS.map((a) => <Entry key={a.what} {...a} />)}</section>
    <section aria-labelledby="r-proj"><h2 id="r-proj">Projects</h2>
      <ul className="lines-list">{PROJECT_LINES.map((p) => <li key={p.slug}><a href={p.repo} {...ext}>{p.name}<Out /></a>{p.does}{PROOF.filter((f) => f.slug === p.slug).map((f) => <span key={f.slug}> <b data-fig={f.f.id}>{f.big}</b> {f.say}</span>)}<small>{p.who}</small></li>)}</ul>
    </section>
    <section aria-labelledby="r-skill"><h2 id="r-skill">Languages and skills</h2><p>{LANGUAGES.join(', ')}</p><p>{SKILLS.join(', ')}</p></section>
    <Copy />
  </div>
) });

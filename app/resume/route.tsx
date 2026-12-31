// /resume: the same facts as the ledger on one plain sheet that prints on a page. No phone number, by Neel's rule.
import { Contact, Copy, Entry, Out } from '@/components/OpenLedger';
import { ACHIEVEMENTS, DETAIL, EDUCATION, EXPERIENCE, LANGUAGES, MINE, NAME, PROJECT_LINES, PROMISE, ROLE, SKILLS } from '@/content/facts';
import { plainPage } from '@/lib/plainPage';

export const dynamic = 'force-static';
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

export const GET = () => plainPage({ at: 'resume', title: 'Résumé, Neel Kachhadia, backend and AI engineer', body: (
  <div className="resume">
    <h1>{NAME}</h1><p className="role">{ROLE}</p><p>{PROMISE}</p><Contact />
    <p className="save-row" hidden data-save-row=""><button type="button" className="board" data-save="">Save as PDF</button></p>
    <section aria-labelledby="r-exp"><h2 id="r-exp">Experience</h2><Entry {...EXPERIENCE} /></section>
    <section aria-labelledby="r-edu"><h2 id="r-edu">Education</h2><Entry {...EDUCATION} /></section>
    <section aria-labelledby="r-ach"><h2 id="r-ach">Achievements</h2>{ACHIEVEMENTS.map((a) => <Entry key={a.what} {...a} />)}</section>
    <section aria-labelledby="r-proj"><h2 id="r-proj">Projects</h2>
      <ul className="lines-list">{PROJECT_LINES.map((p) => { const d = DETAIL[p.slug]; return (
        <li key={p.slug}><a href={p.repo} {...ext}>{p.name}<Out /></a>{p.does}<small>{p.who}{MINE[p.slug] && `. My part: ${MINE[p.slug]}`}</small>
          <dl className="job"><div><dt>What is hard</dt><dd>{d.hard}</dd></div><div><dt>Built with</dt><dd>{d.built}</dd></div>
            {d.proof && <div><dt>Proven</dt><dd><a className="num" href={d.proof.f.href} {...ext} data-fig={d.proof.f.id}>{d.proof.big}<Out /></a> {d.proof.say}</dd></div>}</dl></li>); })}</ul>
    </section>
    <section aria-labelledby="r-skill"><h2 id="r-skill">Languages and skills</h2><p>{LANGUAGES.join(', ')}</p><p>{SKILLS.join(', ')}</p></section>
    <Copy />
  </div>
) });

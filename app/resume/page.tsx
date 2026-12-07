// The résumé as a web page, without the phone number; linked from the nav, hero and end card. Lines without a source (`flag`) are left out until Neel fixes them in the résumé (PROGRESS.md lists them).
import type { Metadata } from 'next';
import { resume as r } from '@/content/resume';
import { links } from '@/content/site';
import { NavBar } from '@/components/Nav';

export const metadata: Metadata = { title: 'Résumé · Neel Kachhadia', alternates: { canonical: '/resume' } };
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

export default function Resume() {
  return (
    <>
    <NavBar at="resume" />
    <main className="resume">
      <p className="r-back"><a href="/">&larr; The Dalal Street Ledger</a></p>
      <header>
        <h1>{r.name}</h1>
        <p className="r-contact">{r.contact.map((c) => <a key={c.href} href={c.href} {...(c.href.startsWith('http') ? ext : {})}>{c.label}</a>)}<span>{r.place}</span></p>
        {links.resumePdf && <p><a className="plate" href={links.resumePdf} download="Neel-Kachhadia-Resume.pdf">Download PDF</a></p>}
      </header>
      <section aria-labelledby="r-edu"><h2 id="r-edu">Education</h2>
        <p className="r-row"><b>{r.education.school}</b><span>{r.education.when}</span></p><p>{r.education.degree}</p>
      </section>
      <section aria-labelledby="r-proj"><h2 id="r-proj">Projects</h2>
        {r.projects.map((p) => (
          <article key={p.name}>
            <h3>{p.name} {p.links.map((l) => <a key={l.href} href={l.href} {...ext}>{l.label}<span className="sr"> (opens in a new tab)</span></a>)}</h3>
            <p className="r-stack">{p.stack}</p>
            <ul>{p.items.filter((i) => !i.flag).map((i) => <li key={i.text}>{i.text}</li>)}</ul>
          </article>
        ))}
      </section>
      <section aria-labelledby="r-skills"><h2 id="r-skills">Technical skills</h2>
        <dl className="r-skills">{r.skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>
      <section aria-labelledby="r-ach"><h2 id="r-ach">Achievements &amp; activities</h2>
        <ul>{r.achievements.map((a) => <li key={a}>{a}</li>)}</ul>
      </section>
    </main>
    </>
  );
}

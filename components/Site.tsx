// Site furniture: persistent nav, case files for cases not yet painted, the Stock Register and the credits. Server-rendered
// (the end card is components/EndCard.tsx).
import { CASES, roll } from '@/content/site';
import { NavBar } from './Nav';
import { TierControl } from './Engine';
import { Letter } from './Letter';
import { TOOLKIT, TEAM, proofs, short, type Tool } from '@/content/ledger';

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

/** The film's menu: the shared one, with the Effects setting. */
export function Nav() {
  // with JS off there are no effects to choose
  return <><NavBar tier={[<TierControl key="c" />, <TierControl key="m" />]} /><noscript><style>{'.topnav .setting { display: none; }'}</style></noscript></>;
}

/** The Stock Register: after Case No. 6, the clerk's handwritten page of every tool the cases used, each with its case and the line
 * that proves it (a README line or a dependency manifest at the pinned commit). Core first, then Also used, then the KavachPay team's. */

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

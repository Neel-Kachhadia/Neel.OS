// /ledger, the quick read: a classic portfolio page rendered at build time as plain HTML (app/ledger/route.ts), so it loads no
// framework JS; one inline script (< 1 KB) adds the Copy button and keeps one menu open at a time. Everything reads without JS.
// Content: content/ledger.ts (tools, cards, achievements), content/site.ts (summary, links, nav). The nav and lettering rules
// repeat app/globals.css (the film's sheet is hashed and heavy); tests/ledger.spec.ts checks both navs behave alike.
import { CASES, NAV, hero, links, AI_CREDIT } from '@/content/site';
import { plain } from '@/content/index';
import { TOOLKIT, TEAM, PROJECT_CARDS, ACHIEVEMENTS, EDUCATION, PLACE, proofs, where, type Tool } from '@/content/ledger';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://neelkachhadia.vercel.app';
const TITLE = 'The Ledger: the quick read · Neel Kachhadia', DESC = hero.summary;
const e = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ext = (href: string, text: string, sr = 'opens in a new tab') => `<a href="${e(href)}" target="_blank" rel="noopener noreferrer">${text}<span aria-hidden="true"> &#8599;</span><span class="sr"> (${e(sr)})</span></a>`;
const letter = (text: string, cls = '') => `<span class="letter ${cls}"><span class="l-ext" aria-hidden="true" data-t="${e(text)}"></span><span class="l-out" aria-hidden="true" data-t="${e(text)}"></span><span class="l-face">${e(text)}</span></span>`;
const email = links.email.replace('mailto:', '');

const nav = () => `<nav class="topnav" aria-label="Site">
<details class="menu"><summary>Cases</summary><ul>${CASES.map((c) => `<li><a href="/#${c.slug}"><span class="m-p">${e(c.project.repo)}</span><span class="m-q">${e(c.question.join(' '))}</span></a></li>`).join('')}</ul></details>
${NAV.map((n) => `<a href="${n.href}"${'wide' in n ? ' class="nav-wide"' : ''}${n.key === 'ledger' ? ' aria-current="page"' : ''}>${e(n.label)}</a>`).join('')}
<details class="more"><summary><span class="bars" aria-hidden="true"></span><span class="sr">More</span></summary><ul>${NAV.filter((n) => 'wide' in n).map((n) => `<li><a href="${n.href}">${e(n.label)}</a></li>`).join('')}</ul></details>
</nav>`;

const cases = (tool: Tool) => proofs(tool).map((p) => `<a href="#p-${p.slug}">${e(p.repo)}</a>`).join(', ');
const toolkit = () => `<section id="toolkit" aria-labelledby="toolkit-h"><h2 id="toolkit-h">Toolkit</h2>
<h3 class="tier-h">Core</h3>
<div class="core">${TOOLKIT.map((g) => `<div class="tg"><h4>${e(g.name)}</h4><ul>${g.core.map((t) => `<li><b>${e(t.name)}</b><span>${cases(t)}</span></li>`).join('')}</ul></div>`).join('')}</div>
<h3 class="tier-h">Also used</h3>
<dl class="also">${TOOLKIT.map((g) => `<div><dt>${e(g.name)}</dt><dd>${g.also.map((t) => `<span>${e(t.name)} <i>(${cases(t)})</i></span>`).join('')}</dd></div>`).join('')}
<div class="team"><dt>The KavachPay team's</dt><dd>${TEAM.map((t) => `<span>${e(t.name)}</span>`).join('')}</dd></div></dl>
<p class="note">Every tool, with the line that proves it: <a href="/#register">the Stock Register</a></p>
</section>`;

const cards = () => `<section id="projects" aria-labelledby="projects-h"><h2 id="projects-h">Projects</h2><ul class="cards">${PROJECT_CARDS.map((c) => `
<li id="p-${c.slug}" class="card"><h3>${e(c.repo)}</h3><p class="hl">${e(c.headline)}</p><p>${e(c.sentence)}</p>
<p class="fig"><q data-fig="${c.f.id}">${e(plain(c.f.quote))}</q> <span>${e(c.label)}</span><i>${e(c.cls)}</i>${ext(c.f.href, 'Source', `opens ${c.repo} ${where(c.f)} in a new tab`)}</p>
${c.credits.length ? `<dl class="credits">${c.credits.map((k) => `<div><dt>${e(k.name)}</dt><dd>${e(k.part)}</dd></div>`).join('')}</dl>` : ''}
<p class="go">${ext(c.repoHref, 'Repo', `${c.repo} on GitHub, opens in a new tab`)}<a href="/#${c.slug}">See the case <span aria-hidden="true">&rarr;</span></a></p></li>`).join('')}</ul></section>`;

const CSS = `
@font-face{font-family:Rozha;src:url(/fonts/rozha-latin.woff2) format('woff2');font-display:swap}
@font-face{font-family:Mukta;src:url(/fonts/mukta-regular-latin.woff2) format('woff2');font-weight:400;font-display:swap}
@font-face{font-family:Mukta;src:url(/fonts/mukta-semibold-latin.woff2) format('woff2');font-weight:600;font-display:swap}
@font-face{font-family:'Mukta Fallback';src:local(Arial);ascent-override:119.61%;descent-override:56.31%;line-gap-override:0%;size-adjust:94.47%}
@font-face{font-family:'Rozha Fallback';src:local(Arial);ascent-override:93.39%;descent-override:39.49%;line-gap-override:0%;size-adjust:106.86%}
:root{--celadon:#C3D1BC;--paper:#D5DFCE;--ink:#13231C;--oxblood:#7B1F24;--ticker:#175C39;--brass:#A9853F;--teal:#1F4B55;--rise:#6FC58C;--uv:#C8EE3F;--display:Rozha,'Rozha Fallback',serif;--body:Mukta,'Mukta Fallback',sans-serif}
*{box-sizing:border-box;margin:0}
html{background:var(--celadon);color:var(--ink);font:400 17px/1.5 var(--body);-webkit-text-size-adjust:100%}body{overflow-x:clip}
a{color:var(--ticker);text-underline-offset:.18em;text-decoration-thickness:1.5px}
:focus-visible{outline:3px solid var(--uv);outline-offset:3px;box-shadow:0 0 0 6px var(--ink)}
[hidden]{display:none!important}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.skip{position:fixed;left:12px;top:-60px;z-index:30;background:var(--ink);color:var(--paper);padding:10px 14px;font-weight:600}.skip:focus{top:12px}
.topnav{position:fixed;top:0;right:0;z-index:20;display:flex;align-items:center;gap:2px;background:rgb(19 35 28/.74);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:var(--paper);padding:0 4px 0 6px;font:600 15px/1 var(--body)}
.topnav>a,.menu>summary,.more>summary{color:var(--paper);text-decoration:none;padding:0 8px;min-height:44px;min-width:44px;display:flex;align-items:center;justify-content:center;cursor:pointer;list-style:none}
.menu>summary::-webkit-details-marker,.more>summary::-webkit-details-marker{display:none}
.topnav>a:hover,.menu>summary:hover,.more>summary:hover{color:var(--rise)}
.menu>summary::after{content:' \\25BE'}
.topnav>a[aria-current]{color:var(--rise);box-shadow:inset 0 -3px var(--brass)}
.menu,.more{position:relative}.more{display:none}
.menu ul,.more ul{position:absolute;right:0;top:100%;list-style:none;padding:6px 0;margin:0;background:var(--ink);min-width:11em;border-top:2px solid var(--brass)}
.menu li a,.more li a{display:flex;align-items:center;min-height:44px;padding:0 14px;color:var(--paper);text-decoration:none}.menu li a:hover,.more li a:hover{color:var(--rise)}
.menu ul{width:max-content;max-width:min(24em,92vw)}.menu li a{flex-direction:column;align-items:flex-start;justify-content:center;padding:7px 14px}.m-p{font-weight:600}.m-q{display:block;font-size:15px;line-height:1.25;color:#D9C9A0;margin-top:2px}
.bars{display:block;width:18px;height:2px;background:currentColor;box-shadow:0 -6px currentColor,0 6px currentColor}
@media (max-width:599px){.topnav{left:0;justify-content:flex-end;padding:0 4px}.nav-wide{display:none!important}.more{display:block}}
.letter{display:inline-grid;font-family:var(--display);font-weight:400;line-height:.95;--face:var(--ink);--face2:var(--ink);--ext:var(--oxblood);--stroke:.01em}
.letter>span{grid-area:1/1;white-space:nowrap}[data-t]::before{content:attr(data-t);content:attr(data-t)/''}
.l-ext{color:var(--ext);-webkit-text-stroke:var(--stroke) var(--ext);text-shadow:.015em .015em 0 var(--ext),.03em .03em 0 var(--ext),.045em .045em 0 var(--ext),.06em .06em 0 var(--ext)}
.l-out{color:var(--ink);-webkit-text-stroke:var(--stroke) var(--ink)}
.l-face{color:var(--ink)}
main{max-width:940px;margin:0 auto;padding:76px 24px 80px}
.sheet{position:relative;background:var(--paper);padding:36px 44px 48px 92px}
.sheet::before{content:'';position:absolute;top:0;bottom:0;left:58px;width:5px;border-left:2px solid var(--oxblood);border-right:2px solid var(--oxblood)}
.back{font-size:15px;margin-bottom:18px}.back a{display:inline-flex;align-items:center;min-height:44px}
h1{font-size:clamp(34px,9.4vw,76px);margin-bottom:8px}
h2{font:400 34px/1.1 var(--display);color:var(--oxblood);margin:40px 0 14px;padding-bottom:6px;border-bottom:2px solid var(--ink)}
h3,h4{font-weight:600}
.about p{font-size:19px;line-height:1.45;max-width:36em}.about .place{font-size:17px;color:var(--teal);margin-top:6px}
.tier-h{font:400 24px/1.2 var(--display);margin:18px 0 8px}
.core{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:4px 28px}
.tg h4{font-size:15px;color:var(--teal);margin-top:10px;border-bottom:1px solid #8FA9A6}
.tg ul{list-style:none;padding:0}.tg li{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 10px;padding:3px 0;border-bottom:1px solid #8FA9A6}
.tg b{font:400 22px/1.3 var(--display)}.tg li span{font-size:15px}
.tg li a,.also i a,.note a,.back a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px}
.also{display:grid;gap:8px}.also>div{display:grid;grid-template-columns:11em 1fr;gap:12px;padding:6px 0;border-bottom:1px solid #8FA9A6}
.also dt{font-weight:600;font-size:15px;color:var(--teal);padding-top:10px}.also dd{margin:0;display:flex;flex-wrap:wrap;gap:0 16px;align-items:center}.also i{font-style:normal;font-size:15px}
.also .team dt{color:var(--oxblood)}
.note{margin-top:12px;font-size:15px}
.cards{list-style:none;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:28px 32px}
.card{display:flex;flex-direction:column;gap:6px;padding-top:10px;border-top:3px double var(--ink)}
.card h3{font:400 30px/1.05 var(--display)}.card .hl{font-weight:600}
.fig{display:flex;flex-direction:column;margin-top:4px;padding:10px 12px;background:var(--ink);color:var(--paper)}
.fig q{font:400 22px/1.2 var(--display);quotes:none;color:var(--paper)}.fig span{font-size:15px}.fig i{font-style:normal;font-size:15px;color:var(--rise)}
.fig a{color:var(--rise);font-weight:600;font-size:15px;display:inline-flex;align-items:center;min-height:44px;width:fit-content}
.credits{font-size:15px}.credits div{display:grid;grid-template-columns:8.5em 1fr;gap:8px}.credits dt{font-weight:600}.credits dd{margin:0}
.go{display:flex;gap:18px;margin-top:auto}.go a{display:inline-flex;align-items:center;min-height:44px;font-weight:600}
.ach ul{padding-left:1.2em}.ach li{max-width:40em}
.edu .row{display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px 12px}.edu b{font-weight:600}
.contact ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px 22px;align-items:center}
.colo{margin-top:40px;padding-top:10px;border-top:1px solid #8FA9A6;font-size:15px;color:var(--teal)}
.contact a,.copy{display:inline-flex;align-items:center;min-height:44px;font-weight:600}
.copy{font:600 15px/1 var(--body);padding:0 14px;border:2px solid var(--ink);background:var(--paper);color:var(--ink);border-radius:2px;cursor:pointer;margin-left:8px}
.copy:active{transform:translateY(1px) scale(.98)}
@media (max-width:599px){main{padding:60px 8px 56px}.sheet{padding:24px 14px 36px 34px}.sheet::before{left:16px;width:4px}
h2{font-size:30px;margin-top:32px}.cards{grid-template-columns:1fr}.also>div{grid-template-columns:1fr;gap:2px}.credits div{grid-template-columns:1fr;gap:0}.credits dd{margin-bottom:6px}.about p{font-size:17px}}
@media print{html{background:#fff;color:#000}.topnav,.skip,.copy,.back{display:none}main{padding:0;max-width:none}.sheet{background:#fff;padding:0}.sheet::before{display:none}
.fig{background:#fff;color:#000;border:1px solid #000}.fig q,.fig i,.fig a{color:#000}.l-ext{display:none}a{color:#000}a[href^=http]::after{content:' (' attr(href) ')';font-size:12px;word-break:break-all}.card{break-inside:avoid}}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}`;

// < 1 KB: the Copy button (only with JS and a clipboard), its result in a live region; one menu open at a time
const JS = `(()=>{const b=document.querySelector('.copy'),s=document.getElementById('copied');if(b&&navigator.clipboard){b.hidden=false;b.onclick=()=>navigator.clipboard.writeText(b.dataset.v).then(()=>{b.textContent='Copied';s.textContent='Email address copied';setTimeout(()=>{b.textContent='Copy';s.textContent=''},2500)},()=>{s.textContent='Copy failed: select the address instead'})}const d=[...document.querySelectorAll('nav details')];d.forEach(x=>x.addEventListener('toggle',()=>{if(x.open)d.forEach(y=>y!==x&&(y.open=false))}))})()`;

export function ledgerHtml() {
  const url = `${SITE}/ledger`, img = `${SITE}/share/ledger.png`;
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(TITLE)}</title><meta name="description" content="${e(DESC)}"><link rel="canonical" href="${url}">
<meta name="theme-color" content="#13231C"><link rel="icon" href="/icon.svg" type="image/svg+xml">
<meta property="og:type" content="website"><meta property="og:title" content="${e(TITLE)}"><meta property="og:description" content="${e(DESC)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="The Ledger: Neel Kachhadia's projects, toolkit and contact on one page">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(TITLE)}"><meta name="twitter:description" content="${e(DESC)}"><meta name="twitter:image" content="${img}">
<link rel="preload" href="/fonts/mukta-regular-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/rozha-latin.woff2" as="font" type="font/woff2" crossorigin>
<style>${CSS}</style></head>
<body><a class="skip" href="#main">Skip to the ledger</a>
${nav()}
<main id="main"><div class="sheet" data-share="ledger">
<p class="back"><a href="/">&larr; The Dalal Street Ledger</a></p>
<h1>${letter('Neel Kachhadia')}</h1>
<section class="about" id="about" aria-labelledby="about-h"><h2 id="about-h">About</h2><p>${e(hero.summary)}</p><p class="place">${e(PLACE)}</p></section>
${toolkit()}
${cards()}
<section class="ach" id="achievements" aria-labelledby="ach-h"><h2 id="ach-h">Achievements</h2><ul>${ACHIEVEMENTS.map((a) => `<li>${e(a)}</li>`).join('')}</ul></section>
<section class="edu" id="education" aria-labelledby="edu-h"><h2 id="edu-h">Education</h2><p class="row"><b>${e(EDUCATION.school)}</b><span>${e(EDUCATION.when)}</span></p><p>${e(EDUCATION.degree)}</p></section>
<section class="contact" id="contact" aria-labelledby="contact-h"><h2 id="contact-h">Contact</h2><ul>
<li><a href="${e(links.email)}">${e(email)}</a><button class="copy" type="button" data-v="${e(email)}" hidden>Copy</button><span id="copied" class="sr" role="status" aria-live="polite"></span></li>
<li>${ext(links.github, 'GitHub')}</li><li>${ext(links.linkedin, 'LinkedIn')}</li><li><a href="${links.resume}">Résumé</a></li></ul></section>
<footer class="colo" aria-label="Colophon"><p>${e(AI_CREDIT)}</p></footer>
</div></main>
<script>${JS}</script>
</body></html>`;
}

// /ledger and /resume: plain HTML made at build time from the same components as the film's page, with the shared sheet inline and
// one small script (the menu's manners and Copy). No framework reaches the browser; everything reads without JS.
import { readFileSync } from 'node:fs';
import type { ReactElement } from 'react';
import { NavBar, type NavAt } from '@/components/Nav';
import { PROMISE, ROLE, NAME } from '@/content/facts';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://neelkachhadia.vercel.app';
const css = () => readFileSync(`${process.cwd()}/app/ui.css`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '');
const JS = `(()=>{const D=document,d=[...D.querySelectorAll('.topnav details')];D.addEventListener('click',e=>{const a=e.target.closest('.topnav a');d.forEach(x=>{if(x.open&&(a||!x.contains(e.target)))x.open=false})});D.addEventListener('keydown',e=>{if(e.key==='Escape')d.forEach(x=>{if(x.open){x.open=false;x.firstElementChild.focus()}})});const r=D.querySelector('[data-copy-row]');if(r&&navigator.clipboard){r.hidden=false;const s=r.querySelector('.says');r.querySelector('[data-copy]').onclick=()=>navigator.clipboard.writeText(D.getElementById('page-text').textContent).then(()=>{s.textContent='Copied.'},()=>{s.textContent='Your browser did not allow copying.'})}})()`;

export async function plainPage({ at, title, desc, body }: { at: NavAt; title: string; desc?: string; body: ReactElement }) {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const url = `${SITE}/${at}`, img = `${SITE}/share/ledger.png`, d = desc ?? `${NAME}. ${ROLE}. ${PROMISE}`;
  const html = renderToStaticMarkup(
    <html lang="en">
      <head>
        <meta charSet="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>{title}</title><meta name="description" content={d} /><link rel="canonical" href={url} />
        <meta name="theme-color" content="#13231C" /><link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <meta property="og:type" content="website" /><meta property="og:title" content={title} /><meta property="og:description" content={d} /><meta property="og:url" content={url} /><meta property="og:image" content={img} /><meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" /><meta property="og:image:alt" content="Neel Kachhadia's ledger, open" />
        <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content={title} /><meta name="twitter:description" content={d} /><meta name="twitter:image" content={img} />
        <link rel="preload" href="/fonts/mukta-regular-latin.woff2" as="font" type="font/woff2" crossOrigin="" /><link rel="preload" href="/fonts/rozha-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
        <style dangerouslySetInnerHTML={{ __html: css() }} />
      </head>
      <body className="plain">
        <a className="skip" href="#main">Skip to the page</a>
        <NavBar at={at} />
        <main id="main">{body}</main>
        <script dangerouslySetInnerHTML={{ __html: JS }} />
      </body>
    </html>,
  );
  return new Response(`<!DOCTYPE html>${html}`, { headers: { 'content-type': 'text/html; charset=utf-8' } });
}

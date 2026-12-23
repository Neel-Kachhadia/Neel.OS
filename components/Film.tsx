// The opening film, "How the Investigator began" (first visit to / only). The server sends its first page (public/film/film.json, page 1)
// in a <template>, so nothing of it is fetched unless it plays; the few lines below decide, before the page is painted, and put it on
// screen, and ask for the player and its pages ahead of the site's own bundles. The player is public/film/film.js, on its own: no React, nothing from the site's bundles. FilmLoad tells it what is loaded.
// JS off, a returning visitor (localStorage `seen`), a link to a case, ?film=0: no film, and nothing of it is downloaded.
import film from '@/public/film/film.json';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { pageHtml } = require('@/public/film/film.js') as { pageHtml: (page: unknown, i: number, phone: boolean, first: boolean) => string };
import { FilmLoad } from './FilmLoad';

// __film: what is loaded (in), who waits for it (on), done(name) from the site. __filmOff: the site comes back (also if anything fails).
const START = `(function(w,d,h){var n=d.getElementById('film');w.__film={in:{},on:[],over:true,done:function(k){if(this.in[k])return;this.in[k]=1;this.on.slice().forEach(function(f){f(k)})}};
var s=1,t=null;try{s=localStorage.getItem('seen');t=localStorage.getItem('dsf-tier')}catch(e){}
var q=new URLSearchParams(location.search),c=q.get('tier')||t;if(/^(high|mid|lite)$/.test(c))h.dataset.tierChoice=c; // (the Effects choice, on the closed menu from the first paint: components/Engine TierNow)
var r=q.get('film')==='rupee'; // ("The Runaway Rupee", for review: plays on every visit with ?film=rupee, public/film/rupee.js)
if((s&&!r)||location.pathname!=='/'||location.hash||q.get('film')==='0')return;
var F=w.__film;F.over=false;F.still=matchMedia('(prefers-reduced-motion: reduce)').matches||(q.get('tier')||t)==='lite';
w.__filmOff=function(){F.over=true;h.classList.remove('film','film-wait');n.hidden=true;d.querySelectorAll('[data-film-inert]').forEach(function(e){e.inert=false;e.removeAttribute('data-film-inert')})};
h.classList.add('film');n.hidden=false;if(F.still)n.classList.add('still');
if(r){F.rupee=true;n.classList.add('rupee');n.setAttribute('aria-label','The Runaway Rupee, loading');
// its thread starts here, before the site's own bundles: canvas, engine and first shot in one file. rupee.js joins it (and reads the mail) when it arrives
F.lit=function(a){F.at=a;F.first=a.first-performance.timeOrigin;requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(function(){n.classList.add('on');h.classList.remove('film-wait')},120)})})};
var v=d.createElement('canvas');if(!F.still&&v.transferControlToOffscreen&&w.Worker)try{var W=innerWidth,H=innerHeight,p=F.phone=W<H,z=h.dataset.tierChoice,l=z==='mid'||(!z&&p&&(navigator.hardwareConcurrency||8)<6),k=Math.min(devicePixelRatio||1,p?2:1.5,Math.sqrt((p?1.5e6:3.2e6)/(W*H)));
v.width=Math.round(W*k);v.height=Math.round(H*k);v.setAttribute('aria-hidden','true');n.querySelector('.fb').appendChild(v);F.mail=[];F.port=new Worker('/film/rupee-start.js');
F.port.onmessage=function(e){if(e.data.first){F.at=e.data.at;F.lit(e.data.at)}F.mail.push(e.data)};F.port.onerror=function(){F.mail.push({fail:'worker'})};
var o=v.transferControlToOffscreen();F.canvas=v;F.port.postMessage({start:{canvas:o,w:v.width,h:v.height,k:p?.9:1,low:p||l,half:l,calm:false,clock:null}},[o]);h.classList.add('film-wait')}catch(e){if(F.port)F.port.terminate();F.port=null;v.remove()}}
else{
n.querySelector('.fb').appendChild(d.getElementById(matchMedia('(max-aspect-ratio: 1/1)').matches?'film-p':'film-d').content.cloneNode(true));
F.data=fetch('/film/film.json',{priority:'high'});F.data.catch(function(){});}
var j=d.createElement('script');j.src=r?'/film/rupee.js':'/film/film.js';j.fetchPriority='high';j.async=false;j.onerror=function(){if(F.port)F.port.terminate();w.__filmOff()};d.head.appendChild(j)})(window,document,document.documentElement)`;

const html = `<div class="fb"></div><div class="ft"><span class="ink" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="fo" aria-hidden="true">Page 1 of 6</span><button type="button" class="sk" hidden>Skip</button></div><p class="fs sr" role="status"></p>`
  + `<template id="film-d">${pageHtml(film.pages[0], 0, false, true)}</template><template id="film-p">${pageHtml(film.pages[0], 0, true, true)}</template>`;

export function Film() {
  return (
    <>
      <div id="film" role="region" aria-label="How the Investigator began, page 1 of 6, loading" hidden suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />
      <script dangerouslySetInnerHTML={{ __html: START }} />
      <FilmLoad />
    </>
  );
}

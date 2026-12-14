import { loader } from '@/content/site';

/**
 * The first-visit loader (Neel, 2026-12-14; the one exception to "no loader"). A dark title card, NEEL KACHHADIA in THE DALAL
 * STREET LEDGER, over a real counter: the share of what the first screen needs that has arrived (the page's scripts, the fonts it
 * preloads, the intro painting's images), each counted as the browser finishes it. At 100 the card opens on an iris into the title
 * sequence, which waits under it (`html.held` pauses the lettering). After ~4 s "Enter now" opens it at once and loading goes on
 * behind. The head script (app/layout) decides before the first paint whether to show it at all (`html.ld`): only on "/", never on
 * a reload, back/forward or a page the browser had cached (so a return visit skips it, with nothing stored), and not for automated
 * browsers unless the URL has ?loader. No JS: never shown. Reduced motion: a plain counter, no flips, no iris.
 */
export function Loader() {
  // (raw HTML: the script changes it before the app hydrates, so React must never compare it)
  return <div className="ld-root" dangerouslySetInnerHTML={{ __html: MARKUP + `<script>${SCRIPT}</script>` }} />;
}

const MARKUP = `<div id="ld" class="loader"><p class="ld-t" aria-hidden="true"><span class="ld-name">NEEL KACHHADIA</span><span class="ld-in">in</span>`
  + `<span class="ld-film">THE DALAL STREET LEDGER</span><span class="ld-deva" lang="hi">दलाल स्ट्रीट का बही-खाता</span></p>`
  + `<p class="sr">${loader.title}</p>`
  + `<div class="ld-n" role="progressbar" aria-label="${loader.label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="ld-d">0</span></div>`
  + `<button type="button" class="ld-enter" hidden>${loader.enter}</button></div>`;

// (plain ES5 in the page: it runs before the app's code arrives, which is part of what it counts)
const SCRIPT = `(function(){var H=document.documentElement;if(!H.classList.contains('ld'))return;
var L=document.getElementById('ld'),N=L.querySelector('.ld-n'),B=L.querySelector('.ld-enter'),rm=matchMedia('(prefers-reduced-motion: reduce)').matches,
shown=0,goal=0,last=performance.now(),t0=last,gone=false,loaded=false,fonts=false,digits='';
function cached(){var n=performance.getEntriesByType('navigation')[0];return !!n&&n.encodedBodySize>0&&n.transferSize<n.encodedBodySize}
function stop(e){if(!gone&&(e.type!=='keydown'||/^( |Arrow|Page|Home|End)/.test(e.key))&&!(e.target&&e.target.closest&&e.target.closest('.ld-enter')))e.preventDefault()}
['wheel','touchmove','keydown'].forEach(function(t){addEventListener(t,stop,{passive:false})});
function frac(){var got={},n=0,d=0;performance.getEntriesByType('resource').forEach(function(e){got[e.name]=1});
  [].forEach.call(document.querySelectorAll('script[src]:not([nomodule]),link[rel=preload][as=font]'),function(e){n++;if(got[e.src||e.href])d++});
  [].forEach.call(document.querySelectorAll('#intro img'),function(e){if(e.loading==='lazy'||(e.complete&&!e.currentSrc))return;n++;if(e.complete&&e.naturalWidth)d++});
  var r=n?d/n:0;return loaded&&fonts?r:Math.min(r,.96)}
function show(v){var s=String(v);N.setAttribute('aria-valuenow',s);if(s===digits)return;
  var old=digits;digits=s;while(N.children.length<s.length){var c=document.createElement('span');c.className='ld-d';N.insertBefore(c,N.firstChild)}
  while(N.children.length>s.length)N.removeChild(N.firstChild);
  for(var i=0;i<s.length;i++){var c=N.children[i],o=old.length===s.length?old[i]:'';if(c.textContent!==s[i]){c.textContent=s[i];var nw=performance.now();if(!rm&&o&&o!==s[i]&&!(nw-(c.ft||0)<220)){c.ft=nw;c.classList.remove('f');void c.offsetWidth;c.classList.add('f')}}}}
function open(){if(gone)return;gone=true;H.classList.remove('held');B.hidden=true;
  [].forEach.call(document.querySelectorAll('main,.topnav,.skip'),function(e){e.removeAttribute('inert')});
  var end=function(){H.classList.remove('ld')};if(rm){end();return}L.classList.add('open');setTimeout(end,950)}
addEventListener('load',function(){loaded=true});(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){fonts=true});
document.addEventListener('DOMContentLoaded',function(){if(cached()){shown=goal=100;show(100);open();return}
  [].forEach.call(document.querySelectorAll('main,.topnav,.skip'),function(e){e.setAttribute('inert','')})});
setTimeout(function(){if(!gone){B.hidden=false}},4000);B.addEventListener('click',open);
setTimeout(open,20000);
function tick(t){if(gone)return;var dt=Math.min(.1,(t-last)/1000);last=t;goal=Math.max(goal,Math.floor(frac()*100));
  shown=rm?goal:shown+(goal-shown)*Math.min(1,dt*7)+(goal>shown?dt*12:0);if(shown>goal)shown=goal;show(Math.floor(shown));
  if(Math.floor(shown)>=100&&t-t0>600)open();else requestAnimationFrame(tick)}
requestAnimationFrame(tick)})();`;

// Lays out one HyperFrames project per format (wide, tall) from the source and the painted drawings. node build-hardshot.mjs
import { cpSync, mkdirSync, writeFileSync, readFileSync, copyFileSync } from 'node:fs';
const F = 'D:/Neel.OS/film/'; const rods = readFileSync(F + 'work/d/rods.json', 'utf8');
for (const [n, w, h] of [['wide', 1920, 1080], ['tall', 1080, 1920]]) { const o = `${F}work/hf-${n}/`; mkdirSync(o + 'assets', { recursive: true }); cpSync(F + 'work/d', o + 'assets/d', { recursive: true });
  for (const x of [`${n}.jpg`, `${n}-sky.png`, ...(n === 'wide' ? ['desk.png'] : [])]) copyFileSync(F + 'work/' + x, o + 'assets/' + x);
  copyFileSync(F + 'src/hardshot/shot.js', o + 'shot.js'); copyFileSync(F + 'node_modules/gsap/dist/gsap.min.js', o + 'gsap.min.js');
  writeFileSync(o + 'index.html', `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=${w}, height=${h}"><script src="gsap.min.js"></script><style>html,body{margin:0;background:#0c0f14}#root,#c{position:absolute;left:0;top:0;width:${w}px;height:${h}px}</style></head><body>
<div id="root" data-composition-id="hardshot" data-start="0" data-duration="2.5" data-width="${w}" data-height="${h}" data-fps="24"><canvas id="c" class="clip" data-start="0" data-duration="2.5" data-track-index="0" width="${w}" height="${h}"></canvas></div>
<script>window.RODS=${rods}</script><script src="shot.js"></script><script>
window.__hf=window.__hf||{};window.__hf.buildReady=window.__hf.buildReady||{};let I=null;const c=document.getElementById('c').getContext('2d'),o={t:0};const draw=()=>{if(I)HARDSHOT.paint(c,'${n}',Math.min(59,Math.floor(o.t*24+0.001)),I)};
window.show=(f)=>HARDSHOT.paint(c,'${n}',f,I);
window.__hf.buildReady.shot=HARDSHOT.load('${n}').then((x)=>{I=x;draw();window.ready=1});
const tl=gsap.timeline({paused:true});tl.to(o,{t:2.5,duration:2.5,ease:'none',onUpdate:draw},0);window.__timelines=window.__timelines||{};window.__timelines.hardshot=tl;
</script></body></html>`); }
console.log('built');

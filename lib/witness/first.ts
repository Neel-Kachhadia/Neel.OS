// What is on the glass before anything has been fetched: the street of 1958 out of focus, its lamp, and rain already running down the pane. It is part of
// the page's own HTML (a 5 KB picture and this script, no library), so that a slow phone on a slow line has something that moves before the rest arrives.
// The painted scene comes in over it, through the same lens (lib/witness/stage.ts size()), and this stops.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LENS } from './acts';

const picture = () => 'data:image/webp;base64,' + readFileSync(join(process.cwd(), 'public/lab/witness/first.webp')).toString('base64');
/** the script, as text: it runs where it stands, before React is there */
export const firstScript = () => `(function(){var c=document.getElementById('wit-first'),x=c.getContext('2d'),im=new Image(),W,H,v,D=[],l=0,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function size(){var k=innerWidth<600?1:.75;W=c.width=innerWidth*k|0;H=c.height=innerHeight*k|0;var a=W/H,A=${LENS.aspect};v=a>=A?[0,.375*(1-A/a),1,A/a]:[.5-a/A/2,0,a/A,1]}
function drop(top){return{x:Math.random()*W,y:top?-9:Math.random()*H,r:(.0035+Math.pow(Math.random(),5)*.013)*H,v:0,w:Math.random()*2}}
function paint(t){var iw=im.width,ih=im.height,i,d,r,g;x.globalAlpha=1;x.imageSmoothingQuality='high';x.drawImage(im,v[0]*iw,v[1]*ih,v[2]*iw,v[3]*ih,0,0,W,H);
var lx=(.215-v[0])/v[2]*W,ly=(.25-v[1])/v[3]*H,f=.10+.05*Math.sin(t*.011)*Math.sin(t*.0037);x.fillStyle='rgba(244,205,110,'+f+')';x.beginPath();x.ellipse(lx,ly,H*.030,H*.042,0,0,7);x.fill();
x.strokeStyle='rgba(195,209,188,.16)';x.lineWidth=Math.max(1,H*.0016);x.beginPath();for(i=0;i<46;i++){var a=(i*.6180339+.1)%1,b=(i*.4142+t*.00115*(1+a*.4))%1.2-.1;x.moveTo(a*W,b*H);x.lineTo(a*W-H*.004,b*H+H*.07)}x.stroke();
for(i=0;i<D.length;i++){d=D[i];r=d.r;x.save();x.beginPath();x.ellipse(d.x,d.y-d.v*r*.5,r*(1-d.v*.12),r*(1.08+d.v*.8),0,0,7);x.clip();var s=.10*ih,sx=(v[0]+d.x/W*v[2])*iw-s/2,sy=(v[1]+d.y/H*v[3])*ih-s/2;x.translate(d.x,d.y);x.scale(1,-1);x.drawImage(im,Math.max(0,Math.min(iw-s,sx)),Math.max(0,Math.min(ih-s,sy)),s,s,-r*1.3,-r*2,r*2.6,r*4);x.restore();
x.strokeStyle='rgba(14,26,24,.5)';x.lineWidth=r*.28;x.beginPath();x.arc(d.x,d.y-r*.1,r*.86,3.5,5.9);x.stroke();x.fillStyle='rgba(244,223,160,.85)';x.beginPath();x.arc(d.x-r*.3,d.y-r*.34,r*.17,0,7);x.fill()}}
function step(n){if(!document.getElementById('wit-first')||c.dataset.off)return;var q=Math.min(.05,(n-(l||n))/1000),i,d;l=n;for(i=0;i<D.length;i++){d=D[i];if(d.r<.0095*H)continue;d.w-=q;if(d.w<0){d.v+=(1-d.v)*q*4;if(Math.random()<q*.9){d.w=.2+Math.random()*.6}}else d.v*=1-q*6;d.y+=d.v*d.r*22*q;d.r-=d.v*q*H*.0009;if(d.y>H+9)D[i]=drop(1),D[i].r=.014*H}paint(n);requestAnimationFrame(step)}
im.onload=function(){size();addEventListener('resize',size);var i;for(i=0;i<(innerWidth<600?70:130);i++)D.push(drop());for(i=0;i<9;i++){D[i].r=(.0105+.006*Math.random())*H;D[i].y=Math.random()*H*.6;D[i].w=i*.16}paint(0);window.__first=performance.now();if(!still)requestAnimationFrame(step)};im.src='${picture()}'})()`;

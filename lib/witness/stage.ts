// "The Third Witness": the picture. Two whole nights are painted every frame through the same lens, 1958 and 2026, and the glass decides which one is
// seen where: 1958 through the rain, 2026 where a hand has wiped it. WebGL2, no library.
// order: 1958 -> 2026 -> what the hand and the running drops did to the film of water -> the drops -> the glass over both.
import { LENS, HEAL, NEAR, project, type Pose } from './acts';
import type { Water } from './water';

export type Rig = {
  size: [number, number]; /** pixels a metre, and the picture row that is `top` metres up */ scale: number; top: number; row: number; pivot: [number, number];
  grid: [number, number]; /** x, y in the drawing seen from the front; then aside; then the other way; then how much of the head it is */ nodes: number[];
  crop: [number, number, number, number]; /** for each of the three heads, two eyes: centre x, y, iris radius, half width of the opening, top and bottom of it, slant */ eyes: number[][]; iris: [number, number];
};
export type Piece = { rect: [number, number, number, number]; hold: [number, number]; scale: number };
/** sixteen drawings of one walk, eight across: one cell's size, where the ground is in it, pixels a metre, the whole sheet */
export type Steps = { cell: [number, number]; hold: [number, number]; scale: number; size: [number, number] };
/** things of the street, each: x, y, width, height on the sheet, and its height in metres */
export type Things = { size: [number, number]; cells: [number, number, number, number, number][] };
export type Kit = { first: Rig; other: Rig; walk: Steps; walk26: Steps; traffic: Things; people: Things; lamp: Piece; fist: Piece; hands: [number, number]; lens: [number, number] };
/** the pictures, in the order they are needed: he can walk with the first two */
export const ART = ['p58', 'w58', 'p26', 'w26', 'f58', 'a58', 't58', 'm58', 'i58', 'hands', 's58', 'f26', 'm26', 'i26', 'a26', 'o26', 'o58', 'traffic', 'people'] as const;
export type Stroke = { ax: number; ay: number; bx: number; by: number; w: number; firm: number; seed: number };

// ---- 2026 is awake: what drives and walks there. Left-hand traffic: away from us on our left, towards us on our right
type Car = { c: number; x: number; v: number; from: number }; type Walker = { c: number; x: number; from: number; to: number; v: number; side: number; at: number };
const CARS: Car[] = [{ c: 0, x: 1.55, v: -5.2, from: 9 }, { c: 1, x: 2.35, v: -6.4, from: 24 }, { c: 2, x: 1.7, v: -5.6, from: 41 }, { c: 1, x: 2.3, v: -6.4, from: 58 }, { c: 3, x: -1.6, v: 5.4, from: 5 }, { c: 4, x: -2.35, v: 6.0, from: 19 }, { c: 5, x: -1.5, v: 5.0, from: 38 }], FAR = 66;
const WALKERS: Walker[] = [{ c: 0, x: -4.35, from: 11.4, to: 3.2, v: 1.15, side: 0, at: 2 }, { c: 1, x: 4.75, from: 3.6, to: 9.4, v: 1.1, side: 0, at: 4 }, { c: 6, x: 4.55, from: 9.4, to: 3.4, v: 1.0, side: 0, at: 0 }, { c: 5, x: -4.5, from: 3.6, to: 11.4, v: 1.2, side: 0, at: 6 }, { c: 2, x: -6, from: 12.5, to: 12.5, v: 1.2, side: 1, at: 1 }, { c: 4, x: -6, from: 10.4, to: 10.4, v: 0.85, side: 1, at: 9 }, { c: 3, x: 6, from: 9.2, to: 9.2, v: 1.45, side: -1, at: 3 }, { c: 7, x: -3.95, from: 8.2, to: 8.2, v: 0, side: 0, at: 0 }];

const HEAD = `#version 300 es
precision highp float;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); } float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
`;
const FULL = `#version 300 es
in vec2 aP; out vec2 vU; void main(){ vU=aP*.5+.5; gl_Position=vec4(aP,0.,1.); }`;
// air: rain between the houses, in brush strokes; brighter where the street lamp stands behind it
const RAIN = `
float rain(vec2 p,float t,float n,float len,float sp){ p.x+=p.y*.05; float c=floor(p.x*n),u=fract(p.x*n)-.5,k=h1(c*1.7+n); float y=p.y/len-t*sp*(1.+k*.4)+k*17.; float j=floor(y),v=fract(y),g=h2(vec2(c,j)); if(g<.62) return 0.; float w=.10+.22*fract(g*31.); return smoothstep(w,w*.35,abs(u+(fract(g*77.)-.5)*.6))*smoothstep(0.,.35,v)*smoothstep(1.,.75,v)*(.35+.65*fract(g*13.)); }
float lit(vec2 p){ vec2 d=(p-vec2(.215,.25))*vec2(1.5,1.); return .30+1.5*exp(-dot(d,d)*9.); }`;
const PLACE = HEAD + RAIN + `in vec2 vU; out vec4 o; uniform sampler2D uT; uniform vec4 uV; uniform float uTime,uAge,uCalm; uniform vec3 uMan; uniform vec4 uCar[7]; uniform int uCars;
void main(){ vec2 p=uV.xy+vec2(vU.x,1.-vU.y)*uV.zw; vec3 c=texture(uT,p).rgb; float t=uTime, dn=p.y-${LENS.h.toFixed(4)}, road=smoothstep(.02,.06,dn)*smoothstep(0.,.03,dn-(.5-p.x)*.66+.02)*smoothstep(0.,.03,dn-(p.x-.51)*.58+.02);
 float lum=dot(c,vec3(.3,.5,.2)); { float d=max(dn,.02); float w=ns(vec2(p.x*9./(.2+d*2.),pow(d,.55)*95.)+vec2(t*.35,-t*.8)); c*=1.+road*(w-.5)*.55*smoothstep(.10,.42,lum); }
 // rain landing on the road: flat rings
 for(int i=0;i<2;i++){ float z=1.5*${LENS.f.toFixed(3)}/max(dn,.01); vec2 g=vec2((p.x-.5)*1.5*z/${LENS.f.toFixed(3)},z)*(1.6+float(i)*.7); vec2 id=floor(g),f=fract(g)-.5; float k=h2(id+float(i)*7.),q=fract(t*(.9+k*.5)+k*9.); vec2 off=(vec2(h1(k*3.+floor(t*(.9+k*.5)+k*9.)),h1(k*5.+floor(t*(.9+k*.5)+k*9.)))-.5)*.6; float r=length(f-off); c+=vec3(.55,.66,.62)*road*smoothstep(.035,.0,abs(r-q*.24))*(1.-q)*.20*smoothstep(14.,4.,z); }
 float fl=ns(vec2(t*7.,3.))*.6+ns(vec2(t*17.,9.))*.4; vec2 ld=(p-vec2(.215,.25))*vec2(1.5,1.); c*=1.+(fl-.5)*(uAge<.5?.12:.0)*exp(-dot(ld,ld)*3.);
 // headlights and tail lights lie on the wet road under each of them, in broken strokes
 for(int i=0;i<uCars;i++){ vec4 k=uCar[i]; float dy=p.y-k.y; if(dy<0.||road<=0.) continue; float dx=abs(abs(p.x-k.x)-k.z*.34)/(k.z*.13+.002+dy*.05), a=smoothstep(1.,.55,dx+(ns(vec2(p.x*60.,p.y*170.-t*1.4))-.5)*.9)*smoothstep(k.z*2.6+.10,0.,dy)*step(.34,ns(vec2(p.x*24.+k.x*9.,p.y*150.+t*.8))); c=mix(c,k.w>0.?vec3(.90,.95,.96):vec3(.80,.13,.20),a*(k.w>0.?.80:.70)*road); }
 // he stands in the road: his own shade on it, away from the lamp
 if(uMan.z>0.){ vec2 q=(p-uMan.xy)*vec2(1.5,1.)/uMan.z; q-=vec2(.16,.04)*clamp(q.y*0.+1.,0.,1.); float s=smoothstep(1.,.1,length(q*vec2(1.6,7.))); c*=1.-s*.55; }
 float a=rain(vec2(p.x*1.5,p.y),t,70.,.10,14.)*.35+rain(vec2(p.x*1.5+3.,p.y),t,120.,.06,13.)*.25; c+=vec3(.62,.70,.64)*a*lit(p)*.30*uCalm; o=vec4(c,1.); }`;
const NEARRAIN = HEAD + RAIN + `in vec2 vU; out vec4 o; uniform vec4 uV; uniform float uTime,uCalm; void main(){ vec2 p=uV.xy+vec2(vU.x,1.-vU.y)*uV.zw; float a=rain(vec2(p.x*1.5+7.,p.y),uTime,34.,.20,11.); a*=lit(p)*.20*uCalm; o=vec4(vec3(.70,.76,.68)*a,a*.6); }`;
/** a picture painted over another: broad slanting strokes, one after the other, 0..1 */
const BRUSH = `float strokes(vec2 p,float k){ vec2 q=vec2(p.x*1.5+p.y*.42,p.y-p.x*.5); float n=ns(q*vec2(7.,26.))*.62+ns(q*vec2(30.,110.))*.38; return smoothstep(n-.10,n+.10,k*1.2-.1); }
`;
// one flat drawing: a walk pose, its reflection, the lamp, the fist
const CARD_V = `#version 300 es
in vec2 aP; out vec2 vT; out vec2 vP; out vec2 vC; uniform vec4 uTo,uFrom,uV; uniform float uRot; uniform vec2 uHold;
void main(){ vec2 q=aP*.5+.5; vC=q; vT=uFrom.xy+q*uFrom.zw; vec2 d=(q-uHold)*uTo.zw; float c=cos(uRot),s=sin(uRot); d.x*=1.5; d=vec2(c*d.x-s*d.y,s*d.x+c*d.y); d.x/=1.5; vec2 p=uTo.xy+d; vP=p; vec2 v=(p-uV.xy)/uV.zw; gl_Position=vec4(v.x*2.-1.,1.-v.y*2.,0.,1.); }`;
const CARD = HEAD + BRUSH + `in vec2 vT,vP,vC; out vec4 o; uniform sampler2D uT; uniform float uA,uMir,uTime,uFlat,uGone; uniform vec3 uSwing; uniform vec4 uLamp; void main(){ vec2 t=vT; /* the coat's hem and the belt's ends come after the step, not with it */ t.x+=uSwing.x*smoothstep(uSwing.y,uSwing.z,vC.y)*(1.-smoothstep(uSwing.z+.02,uSwing.z+.07,vC.y)); if(uMir>.5) t.x+=(ns(vec2(vP.y*160.,uTime*2.2))-.5)*.030; vec4 c=texture(uT,t); if(uMir>.5){ float b=ns(vec2(vP.x*50.,vP.y*150.-uTime*.7)); c*=smoothstep(.30,.62,b)*.62; c.rgb*=.75; }
 if(uLamp.w>0.){ vec2 d=(vP-uLamp.xy)*vec2(1.5,1.); c.rgb+=c.rgb*vec3(1.0,.72,.34)*uLamp.w*1.1*smoothstep(uLamp.z,0.,length(d)); } c.rgb=mix(c.rgb,vec3(.72,.62,.42)*c.a,uFlat); o=c*uA*(uGone>0.?1.-strokes(vP,uGone):1.); }`;
// him close: one mesh, three painted heads. A turn moves the mesh from one painting's shape to the next while the paint changes over in the middle.
const MAN_V = `#version 300 es
in vec2 aF,aA,aO; in float aW; uniform vec4 uV; uniform vec2 uSize,uPivot; uniform float uScale,uTop,uRow,uTurn,uTilt,uZ,uX,uLean,uBob,uLag,uBreath; out vec2 vF,vA,vO,vP; out float vW;
void main(){ float a=clamp(-uTurn,0.,1.),b=clamp(uTurn,0.,1.); vec2 p=aF+(aA-aF)*a+(aO-aF)*b; vF=aF; vA=aA; vO=aO; vW=aW;
 vec2 d=p-uPivot; float c=cos(uTilt*aW),s=sin(uTilt*aW); d=vec2(c*d.x-s*d.y,s*d.x+c*d.y); d*=1.+uLean*.07*aW; d.y+=uLean*aW*14.; p=uPivot+d;
 float low=smoothstep(uPivot.y,uSize.y,p.y); p.x+=uLag*low*low; p.x=uSize.x*.5+(p.x-uSize.x*.5)*(1.+uBreath*.010*(1.-aW)*(1.-low)); p.y-=uBreath*3.*(1.-low);
 float X=(p.x-uSize.x*.5)/uScale+uX, Y=uTop-(p.y-uRow)/uScale+uBob; vec2 q=vec2(.5+X*${LENS.f.toFixed(3)}/uZ/1.5,${LENS.h.toFixed(4)}+(${LENS.y.toFixed(3)}-Y)*${LENS.f.toFixed(3)}/uZ); vP=q; vec2 v=(q-uV.xy)/uV.zw; gl_Position=vec4(v.x*2.-1.,1.-v.y*2.,0.,1.); }`;
const MAN = HEAD + BRUSH + `in vec2 vF,vA,vO,vP; in float vW; out vec4 o; uniform sampler2D uTF,uTA,uTO,uTS,uTT,uM,uI,uFace; uniform vec2 uFx; uniform vec2 uSize; uniform vec4 uCrop,uLamp,uE[12]; uniform float uTurn,uLids,uBrows,uMouth,uHas,uThink,uClose,uBelt; uniform vec2 uGaze; uniform vec3 uTint;
/* two rows for each eye: (x and y of the iris when he looks at us, its height, half the opening's width), (top, bottom, middle of the opening, iris width to height) */
vec4 eyes(vec4 c,sampler2D t,vec2 p,float col,bool cut){ vec2 u=(p-uCrop.xy)/uCrop.zw; if(any(lessThan(u,vec2(.002)))||any(greaterThan(u,vec2(.998)))) return c; float m=texture(uM,vec2((u.x+col)/3.,u.y)).r; if(m<.01) return c;
 int k=int(col+.5)*4; for(int i=0;i<2;i++){ vec4 e=uE[k+i*2],f=uE[k+i*2+1]; if(abs(p.x-f.z)>e.w+4.||p.y<f.x-4.||p.y>f.y+4.) continue; float in_=m;
  vec2 at=e.xy+vec2(uGaze.x*(e.w-e.z*f.w*.72),uGaze.y*(f.y-f.x)*.24); at.x=clamp(at.x,f.z-e.w+e.z*f.w*.62,f.z+e.w-e.z*f.w*.62); vec2 q=(p-at)/vec2(e.z*f.w,e.z); vec4 ir=texture(uI,q*.5*.86+.5); if(all(lessThan(abs(q),vec2(1.15)))) c.rgb=mix(c.rgb,ir.rgb*c.a,ir.a*in_);
  float bend=1.-pow(clamp(abs(p.x-f.z)/e.w,0.,1.),2.), line=mix(f.x-3.,f.y+1.,uLids)-(1.-uLids)*0.+(bend-1.)*(-(f.y-f.x)*.30)*(1.-2.*uLids*.6); float lid=smoothstep(1.2,-1.2,p.y-line)*step(.02,uLids);
  vec2 s=vec2(p.x,f.x-6.-(p.y-f.x)*.10); vec3 skin=texture(t,cut?(s-uCrop.xy)/uCrop.zw:s/uSize).rgb; skin*=.80+.22*ns(p*vec2(.12,.5)); c.rgb=mix(c.rgb,skin,lid*in_); c.rgb=mix(c.rgb,vec3(.06,.05,.05),in_*smoothstep(3.4,1.4,abs(p.y-line))*step(.02,uLids)*.95); }
 return c; }
vec4 off(sampler2D t,vec2 p,vec4 base){ vec2 u=(p-uCrop.xy)/uCrop.zw; return any(lessThan(u,vec2(.002)))||any(greaterThan(u,vec2(.998)))?base:texture(t,u); }
/* the face from the front: the whole painting has its eyes; brows and mouth come from the one in which he speaks */
vec4 front(vec2 p,vec4 f){ vec4 c=f; if(uHas>.5){ if(uBrows>.01) c=mix(c,off(uTS,p,f),smoothstep(0.,.5,uBrows)*smoothstep(1.,.72,length((p-vec2(515.,247.))/vec2(98.,20.)))); if(uMouth>.12){ vec2 q=p; float d=clamp((p.y-352.)/54.,0.,1.); q.y=p.y+54.*d*(1.-d)*.85*(1.-uMouth); /* half open: the lower lip comes up, the nose and the chin stay */ c=mix(c,off(uTS,q,f),smoothstep(1.,.80,length((p-vec2(515.,372.))/vec2(56.,34.)))); } } return c; }
void main(){ vec2 at=vF; at.x-=uBelt*smoothstep(925.,1240.,at.y)*smoothstep(455.,490.,at.x)*smoothstep(680.,610.,at.x); vec4 f=texture(uTF,at/uSize); vec4 c=f; if(vW>.001){ float a=smoothstep(.34,.66,-uTurn),b=smoothstep(.34,.66,uTurn); c=eyes(front(vF,f),uTF,vF,0.,false); if(a>0.){ vec4 A=eyes(off(uTA,vA,f),uTA,vA,1.,true); if(uThink>0.) A=mix(A,off(uTT,vA,f),uThink); c=mix(c,A,a); } if(b>0.) c=mix(c,eyes(off(uTO,vO,f),uTO,vO,2.,true),b); }
 /* a face painted for this moment, with its own eyes */ if(uFx.y>0.){ vec2 u=(vF-uCrop.xy)/uCrop.zw; if(all(greaterThan(u,vec2(.004)))&&all(lessThan(u,vec2(.996)))){ vec4 e=texture(uFace,(vec2(mod(uFx.x,3.),floor(uFx.x/3.))+u)/vec2(3.,2.)); float k=uFx.y*(1.-smoothstep(.12,.34,abs(uTurn))); c.rgb=c.rgb*(1.-e.a*k)+e.rgb*k; } }
 if(uLamp.w>0.){ vec2 d=(vP-uLamp.xy)*vec2(1.5,1.); float r=length(d), up=smoothstep(-.02,-.16,d.y); float k=smoothstep(uLamp.z,.02,r); k=mix(k,floor(k*5.+ns(vP*vec2(240.,120.))*.9)/5.,.18); c.rgb+=c.rgb*vec3(1.15,.74,.30)*k*uLamp.w*(.8+.5*up); }
 c.rgb*=uTint; o=c*(uClose<1.?strokes(vP,uClose):1.); }`;
// what a hand and the runners did to the film of water. r: wiped, g: a thin clean track, b: water standing at the edge
const WET = HEAD + `in vec2 vU; out vec4 o; uniform sampler2D uW; uniform vec4 uS[8]; uniform vec3 uK[8]; uniform int uN; uniform float uDrop,uAsp,uSlide,uShake;
void main(){ vec2 p=vec2(vU.x*uAsp,1.-vU.y); vec4 w=texture(uW,vU); float up=texture(uW,vU+vec2(0.,uSlide)).b; w.b=max(w.b*.985,up*.992)-uDrop*3.;
 if(uDrop>0.){ vec2 q=vec2(1./uAsp,1.)*.0125; float a=(texture(uW,vU+vec2(q.x,0.)).r+texture(uW,vU-vec2(q.x,0.)).r+texture(uW,vU+vec2(0.,q.y)).r+texture(uW,vU-vec2(0.,q.y)).r)*.25; w.r=mix(w.r,min(w.r,a),clamp(uDrop*30.,0.,.6))-uDrop*(.50+.5*ns(p*4.+3.)); } w.g-=uDrop*2.4;
 for(int i=0;i<uN;i++){ vec2 a=uS[i].xy,b=uS[i].zw,d=b-a; float l=max(length(d),1e-5),R=uK[i].x; vec2 u=d/l; float t=clamp(dot(p-a,u),0.,l); vec2 q=p-a-u*t; float r=length(q)/R, s=dot(p-a,vec2(-u.y,u.x))/R;
  // four fingers and a palm: clean in the middle, a little less so in the lanes between them, and no edge anywhere
  float along=dot(p,u)/R, lane=ns(vec2(s*4.2+uK[i].z*13.,along*.25)); float c=uK[i].y*(1.-smoothstep(.50,1.06,r+(lane-.5)*.34))*(1.-.16*smoothstep(.55,.85,lane)*smoothstep(.2,.7,r)); w.r=max(w.r,c);
  float rim=smoothstep(.72,.98,r)*(1.-smoothstep(1.05,1.42,r)); w.b=max(w.b*(1.-c*.9),rim*uK[i].y*(.35+.65*ns(p*26.))); }
 o=clamp(w,0.,1.); }`;
const TRACK_V = `#version 300 es
in vec2 aP; in vec4 aS; in float aR; uniform float uAsp; out vec2 vQ; void main(){ vec2 d=aS.zw-aS.xy; float l=max(length(d),1e-5); vec2 u=d/l,n=vec2(-u.y,u.x); vec2 p=mix(aS.xy-u*aR*.4,aS.zw+u*aR*.4,aP.y*.5+.5)+n*aP.x*aR; vQ=aP; gl_Position=vec4(p.x/uAsp*2.-1.,1.-p.y*2.,0.,1.); }`;
const TRACK = `#version 300 es
precision highp float; in vec2 vQ; out vec4 o; void main(){ o=vec4(0.,smoothstep(1.,.5,abs(vQ.x)),0.,0.); }`;
const DROP_V = `#version 300 es
in vec2 aP; in vec4 aD; in float aS; uniform float uAsp; out vec2 vQ; out float vR,vS,vL; void main(){ float r=aD.z,l=aD.w; vQ=aP*vec2(1.,1.+l*.0); vR=r; vS=aS; vL=l; vec2 p=aD.xy+vec2(aP.x*r*(1.-l*.12),aP.y*r*(1.+l*.75)-l*r*.55)*1.12; gl_Position=vec4(p.x/uAsp*2.-1.,1.-p.y*2.,0.,1.); }`;
const DROP = HEAD + `in vec2 vQ; in float vR,vS,vL; out vec4 o; void main(){ vec2 q=vQ*1.12; float a=atan(q.y,q.x), wob=1.+(ns(vec2(a*1.3+vS*40.,vS*9.))-.5)*.20*(1.-vL*.7); /* runners are round below and drawn out above */ if(q.y<0.) q.x*=1.+vL*.9*q.y*q.y+vL*.35*(-q.y); float r=length(q)/wob; float k=smoothstep(1.,.80,r); if(k<=0.) discard; vec2 n=q/wob*r; o=vec4(n*.5+.5,clamp(vR*40.,0.,1.),k); }`;
const GLASS = HEAD + `in vec2 vU; out vec4 o; uniform sampler2D uA,uB,uW,uD; uniform vec2 uRes; uniform vec4 uV,uLamp; uniform float uAsp,uTime,uAny,uFog,uHint,uFlash,uBreath,uFade,uSwap; uniform vec3 uMouth;
uniform vec4 uKnock,uSlid,uTap; uniform sampler2D uInk; uniform vec3 uSeam,uTouch; uniform float uGlass,uCrack,uBurst,uBlink,uWhite,uMist; uniform float uGrain;
/* water closing over a wiped place: beads that start small, grow, touch and run together until they are one film. 0 no water, 1 all water; its slope bends the light */
float beads(vec2 p,float n,float grow){ vec2 g=p*n, id=floor(g), f=g-id; float s=0.; for(int j=-1;j<2;j++) for(int i=-1;i<2;i++){ vec2 c=vec2(float(i),float(j)); float k=h2(id+c+n), late=fract(k*17.3)*.42; vec2 at=c+vec2(.5)+(vec2(k,fract(k*7.7))-.5)*.75-f; at.y*=.90; float r=max(0.,grow-late)*(.75+.75*fract(k*31.7)); s+=r*r/(dot(at,at)+.012); } return s; }
float film(vec2 u){ float w=texture(uW,u).r; if(w>.64) return 0.; vec2 p=vec2(u.x*uAsp,1.-u.y); float grow=clamp((.64-w)/.60,0.,1.); if(grow>.97) return 2.; float s=beads(p,17.,grow*.80)+beads(p+3.7,38.,grow*.60)*.8; return s+smoothstep(.70,.97,grow)*2.; }
void main(){ vec2 u=vU, p=vec2(u.x*uAsp,1.-u.y), px=1./uRes; vec4 d=texture(uD,u); d.a*=uGlass;
 if(uTap.w>0.){ vec2 k=p-uTap.xy; float r=length(k), front=uTap.z*.62, q=(r-front)/(.016+uTap.z*.05), a=exp(-q*q)*uTap.w; u-=k/(r+.001)*vec2(1./uAsp,-1.)*a*.013*sin(q*3.); }
 // the glass goes: it falls apart into pieces, each piece into rain
 float gone=0.; if(uBurst>0.){ vec2 g=p*vec2(5.,4.2)+vec2(ns(p*3.),ns(p*3.+5.))*1.4, id=floor(g); float k=h2(id), q=clamp(uBurst*1.7-k*.7,0.,1.); vec2 out_=normalize(p-vec2(uSeam.x*uAsp,.5)+1e-3); u-=(out_*vec2(1./uAsp,-1.)*.20*q*q+vec2(0.,q*q*.25)*vec2(1.,1.)*vec2(0.,1.))*step(q,.999); vec2 e=abs(fract(g)-.5); gone=smoothstep(.0,.55,q); d.a*=1.-gone; }
 // a knock: one small ring goes out through the glass
 if(uKnock.w>0.){ vec2 k=p-uKnock.xy; float r=length(k), front=uKnock.z*.62, q=(r-front)/(.016+uKnock.z*.05), a=exp(-q*q)*uKnock.w; u-=k/(r+.001)*vec2(1./uAsp,-1.)*a*.013*sin(q*3.); }
 float W=texture(uW,u).r; vec4 w=texture(uW,u); float F=film(u), wet=mix(1.,smoothstep(.72,.98,F),uAny), c=1.-wet;
 // the film of water: soft, uneven, foggier towards the frame, thinner round the middle, where he is
 vec2 m=(u-vec2(.5,.52))*vec2(min(uAsp,1.6),1.); float cloud=ns(p*3.1+vec2(0.,uTime*.012))*.6+ns(p*8.+4.)*.4; float fog=clamp(uFog*(.07+1.10*smoothstep(.28,.95,length(m))*(.55+.9*cloud)),0.,1.); float breath=uBreath*smoothstep(1.,.25,length((p-uMouth.xy)*vec2(1.,1.25))/uMouth.z+(cloud-.5)*.7); fog=max(fog,breath*.85); fog*=1.-w.g*.80; fog=max(fog,clamp(uMist*(.7+.6*cloud),0.,1.)); vec4 ink=texture(uInk,vec2(vU.x,1.-vU.y)); fog=max(fog,ink.g*(.62+.3*cloud)*wet); fog*=(1.-ink.r*.92)*uGlass*(1.-gone);
 // mist stands where the glass is closing: first along the edge, then all over, then it is only wet glass again
 float close=uAny*smoothstep(.80,.42,W+(cloud-.5)*.30)*smoothstep(.0,.30,W)*(.55+.6*cloud); fog=max(fog,close); fog=max(fog,w.b*(.35+.4*cloud)*wet);
 vec2 run=vec2(ns(p*vec2(46.,7.)+vec2(0.,-uTime*.10))-.5,ns(p*vec2(30.,9.)+9.)-.5)*wet*.0042*(.45+fog)*uGlass*(1.-gone);
 vec2 slope=vec2(0.); if(uAny>.5&&F>.25&&F<1.99){ vec2 q=px*2.5; slope=vec2(film(u+vec2(q.x,0.))-film(u-vec2(q.x,0.)),film(u+vec2(0.,q.y))-film(u-vec2(0.,q.y))); slope/=1.+length(slope)*1.6; }
 float lod=fog*3.6; vec2 uB_=u-uSlid.zw*vec2(1.,-1.); vec2 at0=u-uSlid.xy*vec2(1.,-1.)+run-slope*vec2(1./uAsp,1.)*.030*wet;
 // the two years side by side: a wet, uneven line, and between them, when they have slid apart, nothing but rain
 float side=0., gap=0.; if(uSeam.y>0.){ float e=(u.x-uSeam.x)*uAsp+(ns(vec2(p.y*7.,uTime*.05))-.5)*.030+(ns(vec2(p.y*31.,3.))-.5)*.010; side=smoothstep(-.004,.004,e); gap=uSeam.z>0.?1.-smoothstep(uSeam.z*uAsp-.006,uSeam.z*uAsp+.006,abs(e)):0.; gap=max(gap,.55*(1.-smoothstep(.0,.007,abs(abs(e)-.004)))); side*=uSeam.y; gap*=uSeam.y; } vec3 old=textureLod(uA,at0,lod).rgb; if(fog>.12){ old=old*.6+.1*(textureLod(uA,at0+px*vec2(5.,3.)*fog,lod).rgb+textureLod(uA,at0+px*vec2(-5.,3.)*fog,lod).rgb+textureLod(uA,at0+px*vec2(3.,-5.)*fog,lod).rgb+textureLod(uA,at0+px*vec2(-3.,-5.)*fog,lod).rgb); }
 vec3 mist=mix(vec3(.15,.25,.27),vec3(.56,.46,.28),clamp(uLamp.w*smoothstep(.34,.0,length((p-uLamp.xy)))*.8,0.,1.)); old=mix(old,mist,fog*.36);
 vec3 now=texture(uB,uB_).rgb; if(close>.02) { vec3 far=textureLod(uB,u,2.+close*2.4).rgb; now=mix(now,far*.86+textureLod(uA,u,4.).rgb*.20+vec3(.05,.06,.065),clamp(close*1.7,0.,1.)); } float s=mix(c,1.-c,uSwap); s=max(max(s,side),uBlink); s*=mix(1.,side,step(.5,uSeam.y)); float hint=w.g*uHint*wet; vec3 col=mix(old,now,clamp(max(s,hint),0.,1.)); if(uSeam.z>0.){ vec2 q=mix(at0,uB_,step(.5,side)); gap=max(gap,1.-step(0.,min(min(q.x,1.-q.x),min(q.y,1.-q.y)))); }
 { col=mix(col,vec3(.055,.10,.095)+vec3(.5,.56,.52)*step(.80,ns(vec2(p.x*150.,p.y*7.-uTime*9.)))*.35,gap); { float k=(1.-c)*uGlass*(1.-gone); col=mix(col,vec3(.47,.53,.47),ink.g*(1.-ink.r)*k*(.34+.16*cloud)); col=mix(col,col*.62,ink.r*k*.6); float lip=clamp(texture(uInk,vec2(vU.x,1.-vU.y)+vec2(0.,.006)).r-ink.r,0.,1.); col+=vec3(.55,.58,.48)*lip*k*.5; } float cr=ink.b*uCrack*(1.-gone); col=mix(col,vec3(.93,.95,.90),cr*.9); col+=vec3(.8,.85,.8)*gone*(1.-gone)*1.1*step(.62,ns(vec2(p.x*70.,p.y*9.-uTime*8.))); }
 // every bead has a lit lip above and a dark one below
 { float l=dot(slope,normalize(vec2(-.5,.86))), rimq=smoothstep(.40,.80,F)*smoothstep(1.9,1.0,F)*uAny; col+=vec3(.70,.74,.66)*clamp(-l,0.,1.)*.42*rimq; col*=1.-clamp(l,0.,1.)*.55*rimq; }
 // the drops: each a small lens with the street upside down in it
 if(d.a>.02){ vec2 n=(d.rg*2.-1.)*vec2(1.,-1.); float size=d.b, r=length(n); vec2 at=u-n*vec2(1./uAsp,1.)*(.05+.16*size)*(.45+r*r*1.5); at=clamp(at,vec2(.004),vec2(.996)); float ll=1.6-size; vec3 a=textureLod(uA,at,ll).rgb,b=textureLod(uB,at,ll).rgb; vec3 q=mix(a,b,clamp(s,0.,1.)); q=q*1.15; float small=smoothstep(.06,.34,size), up=smoothstep(-.3,.9,n.y)*smoothstep(.1,1.,r), low=smoothstep(.0,-1.,n.y)*smoothstep(.2,.9,r); q*=1.-.60*up*mix(.6,1.,small); q+=(vec3(.40,.50,.46)*.20+q*.7)*low; q+=vec3(.95,.86,.60)*smoothstep(.26,.10,length((n-vec2(-.34,.40))*vec2(1.,1.25)))*(.12+.6*size); col=mix(col,q,d.a*mix(.80,.97,small)); }
 if(uTouch.z>0.){ for(int i=0;i<2;i++){ vec2 k=(p-uTouch.xy-vec2(float(i)*.044-.022,float(i)*.004))*vec2(1.,1.15); float r=length(k)/(.0165+.004*uTouch.z); col=mix(col,col*.62,uTouch.z*.8*smoothstep(1.45,1.,r)*smoothstep(.8,1.05,r)); col=mix(col,mix(col*1.12,vec3(.80,.60,.46),.35),uTouch.z*smoothstep(1.,.75,r)); } }
 // printed on paper: grain that stays with the sheet, a little stronger in the flats' middle tones; never a veil over the blacks
 { vec2 g=gl_FragCoord.xy/uRes.y*900.; float n=(ns(g*.95)-.5)*.6+(ns(g*vec2(.33,.42)+7.)-.5)*.55+(ns(g*vec2(.05,.9))-.5)*.25; float l=dot(col,vec3(.3,.55,.15)); col*=1.+n*uGrain*(.35+.65*smoothstep(.02,.30,l)); }
 col=mix(col,vec3(.93,.94,.88),uWhite); o=vec4(col*uFade,1.); }`;

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null>; a: Record<string, number> };
export type Target = { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number };
export type Frame = { t: number; first: Pose; second: Pose; water: Water; strokes: Stroke[]; any: boolean; sinceKnock: number; hint: number; swap: number; fade: number; heal: boolean; healFor: number; lag: number; belt: number; knocked: number;
  // ---- the whole film (lib/witness/film) uses the same glass over its own places. Left out, all of this is as in the test
  /** draws the place behind the glass itself */ back?: (to: Target, old: boolean) => void; /** and what stands between the place and him */ mid?: (to: Target, old: boolean) => void; /** is the man there, in 1958 and in 2026 */ men?: [boolean, boolean]; /** a hand or a thing in front of him */ front?: (to: Target, old: boolean) => void;
  /** 0 no glass, 1 the wet window */ glass?: number; /** the two years side by side: where the line between them is (0..1), how much, half the gap, and how far each has slid (x, y of the first, x, y of the second) */ seam?: [number, number, number]; slid?: [number, number, number, number];
  crack?: number; burst?: number; /** only the second year is seen */ blink?: number; /** another body under the same head (1958) */ body?: string; /** nobody of 2026 passes close by */ quiet?: boolean; white?: number; mist?: number; /** seconds since a tap, and where */ tapped?: [number, number, number]; /** only one of the two nights is needed: the other isn't drawn */ only?: 'old' | 'now'; /** a light on their faces, 1958 and 2026 */ tint?: [[number, number, number], [number, number, number]] };

export class Stage {
  gl: WebGL2RenderingContext; w = 1; h = 1; /** the part of the painting that is seen: x, y, width, height */ view: [number, number, number, number] = [0, 0, 1, 1]; asp = 1.6;
  protected P: Record<string, Prog> = {}; /** textures by name */ T: Record<string, WebGLTexture> = {}; A!: Target; B!: Target; protected depth: WebGLRenderbuffer | null = null; protected D!: Target; protected W: Target[] = []; protected quad!: WebGLVertexArrayObject; protected tri: { vao: WebGLVertexArrayObject; n: number }[] = [];
  protected drops!: { vao: WebGLVertexArrayObject; buf: WebGLBuffer; data: Float32Array }; protected lines!: { vao: WebGLVertexArrayObject; buf: WebGLBuffer; data: Float32Array }; protected owed = 0; /** where he lifts the lantern (metres from his middle), and how large his knocking hand is */ grip = { lamp: -0.205, fist: 1 }; /** a narrow window: his hands closer in */ private get reach() { return this.asp < 0.8 ? 0.82 : 1; }
  constructor(canvas: HTMLCanvasElement, readonly kit: Kit) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) throw new Error('no webgl2'); this.gl = gl;
    const all: [string, string, string][] = [['place', FULL, PLACE], ['rain', FULL, NEARRAIN], ['card', CARD_V, CARD], ['man', MAN_V, MAN], ['wet', FULL, WET], ['track', TRACK_V, TRACK], ['drop', DROP_V, DROP], ['glass', FULL, GLASS]];
    const sh = (ty: number, src: string) => { const s = gl.createShader(ty)!; gl.shaderSource(s, src); gl.compileShader(s); return s; }, made = all.map(([n, v, f]) => { const p = gl.createProgram()!, a = sh(gl.VERTEX_SHADER, v), b = sh(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); return { n, p, a, b }; });
    for (const { n, p, a, b } of made) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(n + ': ' + gl.getShaderInfoLog(a) + gl.getShaderInfoLog(b) + gl.getProgramInfoLog(p)); const u: Prog['u'] = {}, at: Prog['a'] = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const k = gl.getActiveUniform(p, i)!.name.replace(/\[0\]$/, ''); u[k] = gl.getUniformLocation(p, k); } for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const k = gl.getActiveAttrib(p, i)!.name; at[k] = gl.getAttribLocation(p, k); } this.P[n] = { p, u, a: at }; }
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    for (const k of ART) this.put(k, new Uint8Array(4)); this.put('ink', new Uint8Array(4)); this.put('flat', new Uint8Array([255, 255, 255, 255]));
    const buf = (d: BufferSource) => { const b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; }, Q = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    // (every program with aP keeps it at one place: linked separately, so bound by name for each)
    const vao = (fill: () => void) => { const v = gl.createVertexArray()!; gl.bindVertexArray(v); fill(); gl.bindVertexArray(null); return v; }, at = (l: number, n: number, st: number, off: number, div = 0) => { if (l === undefined || l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, st, off); gl.vertexAttribDivisor(l, div); };
    this.quad = vao(() => { buf(Q); at(0, 2, 0, 0); });
    for (const rig of [kit.first, kit.other]) { const [c, r] = rig.grid, ix: number[] = []; for (let j = 0; j < r - 1; j++) for (let i = 0; i < c - 1; i++) { const a = j * c + i; ix.push(a, a + 1, a + c, a + 1, a + c + 1, a + c); } const v = vao(() => { buf(new Float32Array(rig.nodes)); const a = this.P.man.a; at(a.aF, 2, 28, 0); at(a.aA, 2, 28, 8); at(a.aO, 2, 28, 16); at(a.aW, 1, 28, 24); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); }); this.tri.push({ vao: v, n: ix.length }); }
    const many = (n: number, size: number, set: (b: () => void) => void) => { const data = new Float32Array(n * size); let b!: WebGLBuffer; const v = vao(() => set(() => { b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); })); return { vao: v, buf: b, data }; };
    this.drops = many(2400, 5, (own) => { const a = this.P.drop.a; buf(Q); at(a.aP, 2, 0, 0); own(); at(a.aD, 4, 20, 0, 1); at(a.aS, 1, 20, 16, 1); }); this.lines = many(400, 5, (own) => { const a = this.P.track.a; buf(Q); at(a.aP, 2, 0, 0); own(); at(a.aS, 4, 20, 0, 1); at(a.aR, 1, 20, 16, 1); });
  }
  /** a picture that has arrived (until then its place is empty: he can walk before his close painting is there) */
  add(k: string, b: ImageBitmap) { this.put(k, b); b.close(); }
  /** a drawing made here, or drawn again */
  paint(k: string, c: HTMLCanvasElement) { const gl = this.gl; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); this.put(k, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
  /** a drawing laid into the painting: its foot at X, z metres, so high; mirrored if asked, lying on the wet road too */
  lay(to: Target, k: string, X: number, z: number, w: number, h: number, a = 1, flip = false, Y = 0, wet = true, rot = 0, uv: [number, number, number, number] = [0, 0, 1, 1]) { const gl = this.gl, u = this.card(to, this.T[k], 0), [x, y] = project(X, Y, z), pw = (w * LENS.f) / z / LENS.aspect, ph = (h * LENS.f) / z; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform2f(u.uHold, 0.5, 1); gl.uniform1f(u.uRot, rot); gl.uniform4f(u.uFrom, flip ? uv[0] + uv[2] : uv[0], uv[1], flip ? -uv[2] : uv[2], uv[3]); if (wet) { gl.uniform4f(u.uTo, x, project(X, 0, z)[1], pw, -ph * 0.9); gl.uniform1f(u.uMir, 1); gl.uniform1f(u.uA, a * 0.5); this.flat(); } gl.uniform4f(u.uTo, x, y, pw, ph); gl.uniform1f(u.uMir, 0); gl.uniform1f(u.uA, a); this.flat(); }
  /** a picture held at two points: the place (u, v) of it at one spot of the window, another place of it at another (window shares, 0..1 across and down). An arm between a shoulder and a fingertip */
  pin(to: Target, k: string, aspect: number, u0: [number, number], u1: [number, number], p0: [number, number], p1: [number, number], a = 1) { const gl = this.gl, V = this.view, u = this.card(to, this.T[k], 0), W = LENS.aspect, g = (p: [number, number]): [number, number] => [(V[0] + p[0] * V[2]) * W, V[1] + p[1] * V[3]], q0 = g(p0), q1 = g(p1), d = [(u1[0] - u0[0]) * aspect, u1[1] - u0[1]], e = [q1[0] - q0[0], q1[1] - q0[1]], h = Math.hypot(e[0], e[1]) / Math.hypot(d[0], d[1]); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform2f(u.uHold, u0[0], u0[1]); gl.uniform1f(u.uRot, Math.atan2(e[1], e[0]) - Math.atan2(d[1], d[0])); gl.uniform4f(u.uFrom, 0, 0, 1, 1); gl.uniform4f(u.uTo, q0[0] / W, q0[1], (h * aspect) / W, h); gl.uniform1f(u.uMir, 0); gl.uniform1f(u.uA, a); this.flat(); }
  put(k: string, b: ImageBitmap | Uint8Array | HTMLCanvasElement) { const gl = this.gl, t = this.T[k] ?? gl.createTexture()!; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); if (b instanceof Uint8Array) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, b); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); this.T[k] = t; }
  protected target(w: number, h: number, mip = false): Target { const gl = this.gl, t = gl.createTexture()!, f = gl.createFramebuffer()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, mip ? 5 : 1, gl.RGBA8, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f, w, h }; }
  protected drop(t?: Target) { if (t) { this.gl.deleteTexture(t.t); this.gl.deleteFramebuffer(t.f); } }
  /** canvas pixels; the painting fills it, cut at the sides on a phone and a little above and below on a wide screen */
  size(w: number, h: number) {
    this.w = w; this.h = h; this.asp = w / h; const a = this.asp; this.view = a >= LENS.aspect ? [0, 0.06 * (1 - LENS.aspect / a) / 0.16, 1, LENS.aspect / a] : [0.5 - a / LENS.aspect / 2, 0, a / LENS.aspect, 1]; if (this.view[1] + this.view[3] > 1) this.view[1] = 1 - this.view[3];
    for (const t of [this.A, this.B, this.D]) this.drop(t); this.A = this.target(w, h, true); this.B = this.target(w, h, true); this.D = this.target(w, h);
    { const gl = this.gl; if (this.depth) gl.deleteRenderbuffer(this.depth); this.depth = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); for (const t of [this.A, this.B]) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.depth); } }
    const wh = 480, ww = Math.round(wh * a); if (!this.W.length || this.W[0].w !== ww) { this.W.forEach((t) => this.drop(t)); this.W = [this.target(ww, wh), this.target(ww, wh)]; }
  }
  use(n: string, to: Target | null) { const gl = this.gl, p = this.P[n]; gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : this.w, to ? to.h : this.h); return p.u; }
  tex(u: WebGLUniformLocation | null | undefined, i: number, t: WebGLTexture) { if (!u) return; const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); }
  protected flat() { const gl = this.gl; gl.bindVertexArray(this.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

  /** Where the lamp in his raised hand is, in the painting, and how strong. */
  lamp(p: Pose): [number, number, number, number] { const z = p.z - (NEAR.z - NEAR.lean) * p.lean - 0.07, X = this.grip.lamp * this.reach + p.x + 0.012 * Math.sin(p.z * 9), Y = 0.86 + p.lamp * 0.45; return [0.5 + (X * LENS.f) / z / LENS.aspect, LENS.h + ((LENS.y - Y) * LENS.f) / z, 0.50 / z, p.lamp * 0.9]; }

  /** His knuckles: up from below the window to the height of his face, held just off the glass, and onto it. Metres. */
  private fist(p: Pose): [number, number, number] { const n = this.asp < 0.8, X = n ? 0.086 : 0.128, Y = n ? 1.475 : 1.56, k = p.fist, z = 0.74 - 0.10 * k - 0.09 * p.hit; return [X * (1 + 0.6 * (1 - k)) + p.x * 0.3, Y - 0.62 * (1 - k) + 0.006 * p.hit, z]; }
  /** where on the glass they meet it, in glass heights */
  knuckle(p: Pose): [number, number] { const [X, Y, Z] = this.fist({ ...p, fist: 1, hit: 1 }), [x, y] = project(X, Y, Z), V = this.view; return [((x - V[0]) / V[2]) * this.asp, (y - V[1]) / V[3]]; }
  protected card(to: Target, t: WebGLTexture, time: number) { const gl = this.gl, u = this.use('card', to); this.tex(u.uT, 0, t); gl.uniform4fv(u.uV, this.view); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uMir, 0); gl.uniform1f(u.uA, 1); gl.uniform1f(u.uFlat, 0); gl.uniform1f(u.uRot, 0); gl.uniform1f(u.uGone, 0); gl.uniform3f(u.uSwing, 0, 0.4, 0.8); gl.uniform4f(u.uLamp, 0, 0, 0, 0); return u; }

  protected night(to: Target, f: Frame, old: boolean) {
    const gl = this.gl, p = old ? f.first : f.second, V = this.view, K = this.kit, walk = old ? K.walk : K.walk26, foot = LENS.h + (LENS.y * LENS.f) / p.z;
    let u = this.use('place', to); gl.disable(gl.BLEND); type Moving = Car & { z: number }; let cars: Moving[] = []; const here = f.men ? f.men[old ? 0 : 1] : true; if (f.back) f.back(to, old); else { this.tex(u.uT, 0, old ? this.T.p58 : this.T.p26); gl.uniform4fv(u.uV, V); gl.uniform1f(u.uTime, f.t); gl.uniform1f(u.uAge, old ? 0 : 1); gl.uniform1f(u.uCalm, 1); gl.uniform3f(u.uMan, !here ? -9 : 0.5 + (p.x * LENS.f) / p.z / LENS.aspect, foot, 0.62 / p.z);
    cars = old ? [] : CARS.map((c) => { const z = 1.2 + ((((c.from + c.v * f.t) % FAR) + FAR) % FAR); return { ...c, z }; }).filter((c) => !f.quiet || c.z > 11).sort((a, b) => b.z - a.z);
    if (u.uCar) { gl.uniform1i(u.uCars, cars.length); if (cars.length) gl.uniform4fv(u.uCar, cars.flatMap((c) => { const q = K.traffic.cells[c.c], [x, y] = project(c.x, 0, c.z); return [x, y, ((q[2] / q[3]) * q[4] * LENS.f) / c.z / LENS.aspect, c.v < 0 ? 1 : -1]; })); } this.flat(); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const lamp: [number, number, number, number] = old ? this.lamp(p) : [0, 0, 0, 0];
    const thing = (k: Things, tex: 'traffic' | 'people', c: number, X: number, z: number, a: number, rot = 0, up = 0) => { const q = k.cells[c], h = (q[4] * LENS.f) / z, w = ((q[2] / q[3]) * h) / LENS.aspect, [x, y] = project(X, up, z); if (x + w < V[0] || x - w > V[0] + V[2] || a <= 0) return; u = this.card(to, this.T[tex], f.t); gl.uniform2f(u.uHold, 0.5, 1); gl.uniform4f(u.uFrom, q[0] / k.size[0], q[1] / k.size[1], q[2] / k.size[0], q[3] / k.size[1]); gl.uniform1f(u.uRot, rot);
      gl.uniform4f(u.uTo, x, project(X, 0, z)[1], w, -h * 0.9); gl.uniform1f(u.uMir, 1); gl.uniform1f(u.uA, a * 0.55); this.flat(); gl.uniform4f(u.uTo, x, y, w, h); gl.uniform1f(u.uMir, 0); gl.uniform1f(u.uA, a); this.flat(); };
    /** everything of 2026 that is further off than `from` and nearer than `till` */
    const street = (from: number, till: number) => { if (old || f.back) return; type T = { z: number; go: () => void }; const all: T[] = cars.filter((c) => c.z > from && c.z <= till).map((c) => ({ z: c.z, go: () => thing(K.traffic, 'traffic', c.c, c.x + 0.04 * Math.sin(f.t * 1.1 + c.from), c.z, Math.min(1, (FAR - c.z) / 6), 0.012 * Math.sin(f.t * 1.7 + c.from)) }));
      WALKERS.forEach((w, i) => { const span = w.side ? 12 : Math.abs(w.to - w.from), T_ = w.v ? span / w.v : 1, q = w.v ? ((f.t + w.at) % (T_ + 2.5)) / T_ : 0.5; if (q > 1) return; const z = w.side ? w.from : w.from + (w.to - w.from) * q, X = w.side ? w.x + w.side * 12 * q : w.x + Math.sign(w.x) * 1.1 * Math.max(0, 1 - q * 5) ** 2, st = f.t * w.v * 4.6 + i; if (z > from && z <= till && (!f.quiet || z > 12)) all.push({ z, go: () => thing(K.people, 'people', w.c, X, z, w.v ? Math.min(1, q * 9, (1 - q) * 9) : 1, w.v ? 0.022 * Math.sin(st) : 0.008 * Math.sin(f.t), w.v ? 0.028 * Math.abs(Math.sin(st)) : 0) }); });
      all.sort((a, b) => b.z - a.z).forEach((a) => a.go()); };
    street(here ? p.z : 0, 99); if (f.mid) { f.mid(to, old); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
    if (here && p.close < 1) { // a walk drawing stands on the road, and hangs under it in the wet
      const [cw, ch] = walk.cell, [SW, SH] = walk.size, h = ((ch / walk.scale) * LENS.f) / p.z, w = (cw / ch) * h / LENS.aspect, x = 0.5 + ((p.x + p.sway * 0.3) * LENS.f) / p.z / LENS.aspect; u = this.card(to, old ? this.T.w58 : this.T.w26, f.t); const i = p.step;
      gl.uniform2f(u.uHold, walk.hold[0], walk.hold[1]); gl.uniform4f(u.uFrom, ((i % 8) * cw) / SW, (Math.floor(i / 8) * ch) / SH, cw / SW, ch / SH); gl.uniform1f(u.uGone, p.close > 0.5 ? (p.close - 0.5) * 2 : 0); if (old) gl.uniform3f(u.uSwing, (f.lag * 0.00016 * cw) / SW, 0.46, 0.75);
      gl.uniform4f(u.uTo, x, foot, w, -h * 0.92); gl.uniform1f(u.uMir, 1); gl.uniform1f(u.uA, 0.75); this.flat(); gl.uniform4f(u.uTo, x, foot, w, h); gl.uniform1f(u.uMir, 0); gl.uniform1f(u.uA, 1); this.flat();
    }
    if (here && p.close > 0) {
      const rig = old ? K.first : K.other, z = p.z - (NEAR.z - NEAR.lean) * p.lean; u = this.use('man', to); const y = old ? '58' : '26'; this.tex(u.uTF, 0, this.T[old && f.body ? f.body : 'f' + y]); gl.uniform2f(u.uFx, p.fx?.[0] ?? 0, this.T.fx ? p.fx?.[1] ?? 0 : 0); this.tex(u.uFace, 7, this.T.fx ?? this.T.flat); this.tex(u.uTA, 1, this.T['a' + y]); this.tex(u.uTO, 2, this.T['o' + y]); this.tex(u.uTS, 3, old ? this.T.s58 : this.T.f26); this.tex(u.uM, 4, this.T['m' + y]); this.tex(u.uI, 5, this.T['i' + y]); this.tex(u.uTT, 6, old ? this.T.t58 : this.T.a26); gl.uniform1f(u.uThink, old ? p.think : 0);
      gl.uniform4fv(u.uV, V); gl.uniform2fv(u.uSize, rig.size); gl.uniform2fv(u.uPivot, rig.pivot); gl.uniform4fv(u.uCrop, rig.crop); gl.uniform4fv(u.uE, rig.eyes.flat()); gl.uniform4f(u.uLamp, ...lamp); gl.uniform1f(u.uHas, old ? 1 : 0); gl.uniform2fv(u.uGaze, p.gaze); gl.uniform3fv(u.uTint, f.tint?.[old ? 0 : 1] ?? [1, 1, 1]);
      for (const [k, v] of Object.entries({ uScale: rig.scale, uTop: rig.top, uRow: rig.row, uTurn: p.turn, uTilt: p.tilt, uZ: z, uX: p.x, uLean: p.lean, uBob: p.bob, uLag: f.lag, uBreath: Math.sin(f.t * 1.7), uLids: p.lids, uBrows: p.brows, uMouth: p.mouth, uClose: Math.min(1, p.close * 1.8), uBelt: old ? f.belt : 0 })) gl.uniform1f(u[k], v);
      const m = this.tri[old ? 0 : 1]; gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
      if (old && (p.lamp > 0.002 || p.fist > 0.002)) { u = this.card(to, this.T.hands, f.t);
        const put = (q: Piece, X: number, Y: number, Z: number, rot: number, warm: boolean) => { const s = (LENS.f / Z / q.scale) * (warm ? 1 : this.grip.fist), [HW, HH] = K.hands; gl.uniform4f(u.uTo, 0.5 + (X * LENS.f) / Z / LENS.aspect, LENS.h + ((LENS.y - Y) * LENS.f) / Z, (q.rect[2] * s) / LENS.aspect, q.rect[3] * s); gl.uniform2f(u.uHold, q.hold[0], q.hold[1]); gl.uniform4f(u.uFrom, q.rect[0] / HW, q.rect[1] / HH, q.rect[2] / HW, q.rect[3] / HH); gl.uniform1f(u.uRot, rot); if (warm) gl.uniform4f(u.uLamp, lamp[0], lamp[1], lamp[2] * 0.8, lamp[3] * 0.4); else gl.uniform4f(u.uLamp, lamp[0], lamp[1], lamp[2], lamp[3] * 0.7); this.flat(); };
        if (p.lamp > 0.002) put(K.lamp, this.grip.lamp * this.reach + p.x, 0.86 + p.lamp * 0.45, z - 0.07, (1 - p.lamp) * 0.22 + 0.02 * Math.sin(f.t * 1.3), true);
        if (p.fist > 0.002) { const [X, Y, Z] = this.fist(p); put(K.fist, X, Y, Z, (1 - p.fist) * 0.25 + 0.40 - p.hit * 0.05, false); } }
    }
    if (here) street(0, p.z); if (f.front) { f.front(to, old); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
    u = this.use('rain', to); gl.uniform4fv(u.uV, V); gl.uniform1f(u.uTime, f.t); gl.uniform1f(u.uCalm, 1); this.flat(); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, to.t); gl.generateMipmap(gl.TEXTURE_2D);
  }

  draw(f: Frame, dt: number) {
    const gl = this.gl, asp = this.asp; if (f.only !== 'now') this.night(this.A, f, true); if (f.only !== 'old' && (f.any || f.hint > 0 || f.seam?.[1] || f.blink)) this.night(this.B, f, false);
    // the film of water. It closes again in steps of a twentieth of a second, so that eight bits are enough
    this.owed += dt; const n = Math.min(4, Math.floor(this.owed / 0.05)); if (n > 0) this.owed -= n * 0.05; const drop = f.heal ? (n * 0.05) / (HEAL * f.healFor) : 0; let u = this.use('wet', this.W[1]); this.tex(u.uW, 0, this.W[0].t); const S = new Float32Array(32), Kk = new Float32Array(24), L = f.strokes.slice(-8); L.forEach((s, i) => { S.set([s.ax, s.ay, s.bx, s.by], i * 4); Kk.set([s.w, s.firm, s.seed], i * 3); });
    gl.uniform4fv(u.uS, S); gl.uniform3fv(u.uK, Kk); gl.uniform1i(u.uN, L.length); gl.uniform1f(u.uDrop, drop); gl.uniform1f(u.uAsp, asp); gl.uniform1f(u.uSlide, n > 0 ? 1 / 480 : 0); this.flat();
    const T = f.water.tracks; if (T.length) { const d = this.lines.data; let i = 0; for (const s of T.slice(0, 400)) d.set([s.x0, s.y0, s.x1, s.y1, s.r], i++ * 5); u = this.use('track', this.W[1]); gl.uniform1f(u.uAsp, asp); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.bindBuffer(gl.ARRAY_BUFFER, this.lines.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, i * 5); gl.bindVertexArray(this.lines.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, i); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); }
    this.W.reverse();
    { const d = this.drops.data; let i = 0; for (const q of f.water.drops) { if (i >= 2400) break; d.set([q.x, q.y, q.r, q.long, q.seed], i++ * 5); } u = this.use('drop', this.D); gl.clearColor(0.5, 0.5, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1f(u.uAsp, asp); gl.bindBuffer(gl.ARRAY_BUFFER, this.drops.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, i * 5); gl.bindVertexArray(this.drops.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, i); gl.disable(gl.BLEND); }
    u = this.use('glass', null); const p = f.first, V = this.view, lp = this.lamp(p), on = (x: number, y: number): [number, number] => [((x - V[0]) / V[2]) * asp, (y - V[1]) / V[3]], z = p.z - (NEAR.z - NEAR.lean) * p.lean, mo = on(0.5 + (p.x * LENS.f) / z / LENS.aspect, LENS.h + ((LENS.y - 1.5 + 0.07 * p.lean) * LENS.f) / z), la = on(lp[0], lp[1]);
    this.tex(u.uA, 0, this.A.t); this.tex(u.uB, 1, this.B.t); this.tex(u.uW, 2, this.W[0].t); this.tex(u.uD, 3, this.D.t); gl.uniform2f(u.uRes, this.w, this.h); gl.uniform4fv(u.uV, V); gl.uniform4f(u.uLamp, la[0], la[1], 0, lp[3]); gl.uniform3f(u.uMouth, mo[0] + 0.02, mo[1] + 0.02, 0.10);
    const kn = this.knuckle(p), kt = f.knocked; gl.uniform4f(u.uKnock, kn[0], kn[1], kt, kt < 1.1 ? Math.exp(-kt * 2.6) * (1 - kt / 1.1) : 0); gl.uniform3f(u.uTouch, kn[0], kn[1], p.fist > 0.9 ? p.hit : 0);
    this.tex(u.uInk, 4, this.T.ink); { const m = f.seam ?? [0.5, 0, 0], q = f.slid ?? [0, 0, 0, 0], k = f.tapped; gl.uniform3f(u.uSeam, m[0], m[1], m[2]); gl.uniform4f(u.uSlid, q[0], q[1], q[2], q[3]); if (k && k[0] < 1.1) gl.uniform4f(u.uTap, k[1], k[2], k[0], Math.exp(-k[0] * 2.6) * (1 - k[0] / 1.1)); else gl.uniform4f(u.uTap, 0, 0, 0, 0); }
    for (const [k, v] of Object.entries({ uGlass: f.glass ?? 1, uCrack: f.crack ?? 0, uBurst: f.burst ?? 0, uBlink: f.blink ?? 0, uWhite: f.white ?? 0, uMist: f.mist ?? 0, uGrain: 0.24, uAsp: asp, uTime: f.t, uAny: f.any ? 1 : 0, uFog: 1, uHint: f.hint, uFlash: Math.max(0, 1 - f.sinceKnock * 9), uBreath: p.breath, uFade: f.fade, uSwap: f.swap })) gl.uniform1f(u[k] ?? null, v); this.flat();
  }
  dry() { const gl = this.gl; for (const t of this.W) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } }
}

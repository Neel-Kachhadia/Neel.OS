// Our screen is one fogged pane of glass. Everything that is on it (fog, the lines fingers drew, the ticket, the drops, its wooden frame) is drawn here in
// one go and through one small camera, so none of it can float apart; the two nights behind it have a camera of their own. Rule: what SHE drew is clear
// glass, and behind it is 1958; what the VISITOR drew is clear glass, and behind it is 2026. Uses the film's stage (drops, painted men), adds nothing to it.
import { Stage, type Frame, type Kit, type Target } from '../stage';
import type { Bead, Marks, Seg } from './marks';

const SM = `
/* smoothstep that may also run downwards: the built-in one is not defined for that on every phone */
float sm(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
`;
const NOISE = `${SM}
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
`;
const FULL = `#version 300 es
in vec2 aP; out vec2 vU; void main(){ vU=aP*.5+.5; gl_Position=vec4(aP,0.,1.); }`;
// one piece of a line: full in the middle, soft and wide at its edge; where it is cut off is decided when it is seen
const SEG_V = `#version 300 es
in vec2 aP; in vec4 aS; in vec2 aR; uniform float uAsp; out vec2 vP; flat out vec4 vS; flat out vec2 vR; void main(){ float R=aR.x*1.6; vec2 lo=min(aS.xy,aS.zw)-R, hi=max(aS.xy,aS.zw)+R, p=mix(lo,hi,aP*.5+.5); vP=p; vS=aS; vR=aR; gl_Position=vec4(p.x/uAsp*2.-1.,1.-p.y*2.,0.,1.); }`;
const SEG_F = `#version 300 es
precision highp float;${SM}in vec2 vP; flat in vec4 vS; flat in vec2 vR; out vec4 o; void main(){ vec2 a=vS.xy,d=vS.zw-a; float t=clamp(dot(vP-a,d)/max(dot(d,d),1e-9),0.,1.), r=length(vP-a-d*t)/vR.x, v=sm(1.6,.4,r); o=vR.y<.5?vec4(v,0.,0.,0.):vec4(0.,v,0.,0.); }`;
const FILL_F = `#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uT; uniform float uK,uWho; void main(){ float v=texture(uT,vec2(vU.x,1.-vU.y)).r*uK; o=uWho<.5?vec4(0.,0.,v,0.):vec4(0.,0.,0.,v); }`;
/** a painted figure: the head turns a little on the neck, the eyes move inside their lids, the lids close */
const FIG_V = `#version 300 es
in vec2 aP; out vec2 vC; uniform vec4 uTo; uniform vec2 uHold; uniform float uRot,uWarp; void main(){ vec2 q=vec2(aP.x*.5+.5,.5-aP.y*.5); vC=q; vec2 d=(q-uHold)*uTo.zw; float c=cos(uRot),s=sin(uRot); d=vec2(c*d.x-s*d.y,s*d.x+c*d.y); vec2 p=uTo.xy+d; gl_Position=vec4(p.x/uWarp*2.-1.,1.-p.y*2.,0.,1.); }`;
const FIG_F = `#version 300 es
precision highp float;${NOISE}in vec2 vC; out vec4 o; uniform sampler2D uT,uM,uT2; uniform vec4 uEye[2],uOpen[2],uMouthAt,uJaw; uniform vec2 uPx,uNeck,uGaze; uniform vec3 uTint,uSide; uniform float uTilt,uNod,uLids,uA,uMix,uEyes,uBreath,uDark,uSay;
void main(){ vec2 p=vC*uPx; /* place in the picture, in its own pixels */ float w=sm(uNeck.y+uPx.y*.03,uNeck.y-uPx.y*.07,p.y); p.y+=uBreath*uPx.y*.0035*(1.-w)*sm(uPx.y,uPx.y*.5,p.y);
 vec2 d=p-uNeck; float c=cos(-uTilt*w),s=sin(-uTilt*w); d=vec2(c*d.x-s*d.y,s*d.x+c*d.y); d.y-=uNod*uPx.y*w; p=uNeck+d; vec2 q=p/uPx; if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.)))) discard;
 if(uSay>.001){ vec2 j=(p-uJaw.xy)/uJaw.zw; float m=sm(1.,.2,length(j))*sm(-.05,.25,j.y); p.y-=uSay*uJaw.w*.26*m; q=p/uPx; } vec2 t=q; vec4 k=texture(uT,t); if(uMix>.001){ vec2 j=(p-uMouthAt.xy)/uMouthAt.zw; float m=uMix*sm(1.,.74,length(j)); if(m>0.) k=mix(k,texture(uT2,j*.5+.5),m); }
 if(uEyes>.2){ float m=texture(uM,t).r; if(m>.02) for(int i=0;i<2;i++){ vec4 e=uEye[i],f=uOpen[i]; if(abs(p.x-f.x)>f.z*1.25||abs(p.y-f.y)>f.w*1.5) continue; vec2 at=e.xy+uGaze*vec2(f.z*.50,f.w*.42), v=(p-at)/e.zw; float r=uEyes>.7?length(v):9.; vec3 iris=mix(vec3(.045,.075,.068),vec3(.20,.10,.055),sm(.62,.80,r)*step(.5,uEyes-1.)); float edge=sm(1.06,.95,r); k.rgb=mix(k.rgb,iris*k.a,edge*m); if(uEyes>.7){ vec2 g=(v-vec2(-.30,-.34)); k.rgb=mix(k.rgb,vec3(.93,.90,.78)*k.a,sm(.24,.17,length(g))*m*(1.-uLids)); }
   if(uLids>.01){ float bend=1.-pow(clamp(abs(p.x-f.x)/f.z,0.,1.),2.), line=mix(f.y-f.w*1.15,f.y+f.w*.55,uLids)+(bend-1.)*f.w*mix(.5,.30,uLids); vec2 a=vec2(p.x,f.y-f.w*1.62)/uPx; vec3 skin=texture(uT,a).rgb; float lid=max(sm(1.5,-1.5,p.y-line),sm(.80,.97,uLids)); k.rgb=mix(k.rgb,skin*.90,lid*m); k.rgb=mix(k.rgb,vec3(.05,.05,.045)*k.a,max(m,sm(.8,.95,uLids))*sm(1.08,.92,abs(p.x-f.x)/f.z)*sm(f.w*.24,f.w*.10,abs(p.y-line))); } } }
 k.rgb*=uTint; k.rgb*=1.+uSide*(1.-sm(.15,.65,vC.x)); k.rgb*=1.-uDark; o=k*uA; }`;
const PANE = `#version 300 es
precision highp float;${NOISE}in vec2 vU; out vec4 o; uniform sampler2D uA,uB,uW,uD,uM,uTa,uTb; uniform vec2 uRes; uniform float uAsp,uTime,uBlur,uDrops,uFade,uMist,uFlash,uAll,uGrain,uWide,uPhone; uniform vec3 uCam; uniform vec4 uPatch,uTk,uFold,uTap,uFrame,uArm; uniform vec3 uLight,uVeil,uTouch;
vec3 soft(sampler2D t,vec2 u,float px){ if(px<.6) return texture(t,u).rgb; vec2 q=px/uRes; float l=clamp(log2(px)-.4,0.,4.); vec3 c=textureLod(t,u,l).rgb*2.; for(int i=0;i<8;i++){ float a=float(i)*2.3999+.4, r=sqrt((float(i)+.6)/8.); c+=textureLod(t,u+vec2(cos(a),sin(a))*q*r*1.15,l).rgb; } return c/10.; }
/* the ticket: x, y of its middle, its width, its turn; it is 2.35 times as high as wide. Past the fold line the paper has come off and lies back over itself */
vec2 tk(vec2 p){ vec2 d=p-uTk.xy; float c=cos(-uTk.w),s=sin(-uTk.w); d=vec2(c*d.x-s*d.y,s*d.x+c*d.y); return d/uTk.z; }
const float TH=2.35; bool on(vec2 q){ return abs(q.x)<.5&&abs(q.y)<TH*.5; } vec2 tuv(vec2 q){ return vec2(q.x+.5,q.y/TH+.5); }
void main(){ vec2 s=vec2(vU.x,1.-vU.y); vec2 p=uCam.xy+(s-.5)*vec2(uAsp,1.)/uCam.z; vec2 g=vec2(p.x/uAsp,1.-p.y);
 vec2 u=vU; /* the tap: one ring runs out through the glass */ if(uTap.w>0.){ vec2 k=p-uTap.xy; float r=length(k), q=(r-uTap.z*.55)/(.014+uTap.z*.05); u-=k/(r+.001)*vec2(1./uAsp,-1.)*exp(-q*q)*uTap.w*.008*sin(q*3.); }
 float n1=ns(p*31.),n2=ns(p*83.+7.),n3=ns(p*230.); vec2 wob=vec2(ns(p*17.+3.)-.5,ns(p*17.+19.)-.5)*.0042; vec4 m=texture(uM,g+wob*vec2(1./uAsp,1.)); float rough=(n1-.5)*.16+(n2-.5)*.18+(n3-.5)*.24+(ns(p*470.+3.)-.5)*.34;
 float hers=sm(.36,.58,m.r+rough*sm(.02,.2,m.r)*sm(.98,.7,m.r)), yours=sm(.36,.58,m.g+rough*sm(.02,.2,m.g)*sm(.98,.7,m.g)); float hf=sm(.30,.72,m.b+rough*.7), yf=sm(.30,.72,m.a+rough*.7), now=max(max(yours,yf),uAll)*(1.-max(hers,hf)), clear_=max(max(hers,yours),max(hf*.97,yf*.97));
 float track=texture(uW,g).g, cloud=ns(p*2.7+vec2(0.,uTime*.010))*.62+ns(p*7.3+4.)*.38;
 // fog: a breath on the glass round the flower, a thin veil towards the frame
 vec2 e=(p-uPatch.xy)*vec2(1.,uWide); float breath=uPatch.w*sm(uPatch.z*1.30,uPatch.z*.70,length(e)+(cloud-.5)*uPatch.z*.55); vec2 mid=(s-.5)*vec2(min(uAsp,1.5),1.); float edge=sm(.40,.98,length(mid)+(cloud-.5)*.30)*uVeil.x; float fog=max(breath,edge); fog=max(fog,uMist*(.72+.5*cloud)); fog*=1.-track*.62; /* where her hand is close to the other side, the fog hides it less */ if(uTouch.z>0.){ vec2 a=uArm.xy,d=uArm.zw-a; float h=clamp(dot(p-a,d)/dot(d,d),0.,1.), q=length(p-a-d*h)/(.040+.050*h); fog*=1.-.80*uTouch.z*sm(1.35,.45,q); } float raw=fog; fog*=1.-clear_*.975;
 // behind it, 1958
 vec2 run=vec2(ns(p*vec2(44.,7.)+vec2(0.,-uTime*.10))-.5,ns(p*vec2(29.,9.)+9.)-.5)*.0034*(.25+fog)*uDrops; float px=(uBlur+fog*30.)*uRes.y/900.; vec3 old=soft(uA,u+run*(1.-clear_),px);
 float ol=dot(old,vec3(.3,.55,.15)); vec3 lift=mix(vec3(ol),old,.62)*.50+vec3(.170,.205,.195); lift=mix(lift,vec3(.36,.385,.345),.46); /* fog is thousands of tiny beads: a fine grain of light and dark */ float bead=(ns(p*410.)-.5)*.9+(ns(p*215.+5.)-.5)*.7; lift*=1.+bead*.17; lift+=vec3(.55,.56,.48)*sm(.74,.92,ns(p*300.+11.))*.09; vec3 col=mix(old,lift,clamp(fog,0.,1.)*.95);
 // and 2026: colder, brighter, awake
 vec3 b=soft(uB,u,uBlur*.6*uRes.y/900.); float l=dot(b,vec3(.3,.55,.15)); b=mix(b,mix(vec3(l),b,1.28)*vec3(1.02,1.16,1.34)+vec3(.006,.030,.058),1.-uAll); /* in the flash all of the street is 2026, but her fog stays on the glass */ if(uAll>0.) b=mix(b,mix(soft(uB,u,px).rgb,vec3(.30,.36,.40),.55)*(1.+bead*.17),clamp(raw,0.,1.)*.9*uAll); col=mix(col,b,now); /* what a finger has cleared is a little brighter than the fog round it, most of all at night */ { float dark=sm(.40,.08,dot(col,vec3(.3,.55,.15)))*max(hers,hf)*(1.-uAll); col=col*(1.+1.05*dark)+vec3(.050,.034,.006)*dark; }
 // wet at the very edge of a wiped line: a little darker inside, never a rim
 { float in_=max(m.r,m.g); col*=1.-.13*sm(.42,.56,in_+rough*.6)*sm(.86,.62,in_)*step(.05,raw)*clear_*(1.-sm(.2,.6,max(m.b,m.a))); /* the fog stands thickest in beads just outside a wiped line, broken, never a rim */ float lip=sm(.03,.26,in_)*(1.-clear_)*raw; col+=vec3(.60,.60,.50)*lip*sm(.56,.86,ns(p*350.+23.))*.26; }
 // the phone throws a little light on the wet glass round it
 if(uLight.z>0.){ float r=length((p-uLight.xy)*vec2(1.,.8)); col+=vec3(.30,.66,.86)*uLight.z*(exp(-r*r*62.)*.34+exp(-r*r*14.)*.10)*(.35+.9*fog+.5*n3)*(1.-now*.6); }
 // the ticket lies on the wet glass, behind her lines and the visitor's
 if(uTk.z>0.){ vec2 q=tk(p); vec2 fn=uFold.xy; float fd=dot(q,fn)-uFold.z; /* a wet paper is never quite flat */ q.x+=.010*sin(q.y*3.1+uTime*.9)*uFold.w; float sh=0.; { vec2 z=tk(p-vec2(.0055,.0075)); if(on(z)&&dot(z,fn)-uFold.z<0.) sh=.42; } col*=1.-sh;
  vec4 pa=vec4(0.); if(on(q)&&fd<0.){ pa=texture(uTa,tuv(q)); pa.rgb*=1.-.35*sm(-.10,0.,fd); } vec2 bq=q-2.*fd*fn; /* the corner that came off, seen from behind */ if(fd<0.&&fd>-.9&&on(bq)&&dot(bq,fn)>uFold.z){ float t_=sm(0.,-.20,fd); pa=vec4(mix(vec3(.50,.43,.29),vec3(.78,.70,.51),t_)*(.96+.08*n2),1.); } else if(on(q)&&fd<0.){ vec2 z=q+vec2(-.03,.04); vec2 zq=z-2.*(dot(z,fn)-uFold.z)*fn; if(on(zq)&&dot(zq,fn)>uFold.z) pa.rgb*=.70; }
  pa.rgb*=.985+(n1-.5)*.07; pa.a*=.97; vec2 fq=q; vec4 ph=vec4(0.); if(abs(fq.x)<.56&&abs(fq.y)<TH*.5+.06) ph=texture(uTb,vec2(fq.x/1.12+.5,fq.y/(TH+.12)+.5)); vec4 k=mix(pa,ph,now); col=mix(col,k.rgb,k.a*(1.-fog*.20*(1.-now))); }
 // the drops: each a small lens with the street upside down in it
 vec4 d=texture(uD,g); d.a*=uDrops; if(d.a>.02){ vec2 n=(d.rg*2.-1.)*vec2(1.,-1.); float size=d.b,r=length(n); vec2 at=clamp(u-n*vec2(1./uAsp,1.)*(.05+.16*size)*(.45+r*r*1.5),vec2(.004),vec2(.996)); float ll=1.6-size+fog*1.4; vec3 q=mix(textureLod(uA,at,ll).rgb,textureLod(uB,at,ll).rgb*vec3(1.,1.12,1.25),now)*1.15; q=mix(q,q*.72+vec3(.16,.18,.165),fog*.55); float small=sm(.06,.34,size),up=sm(-.3,.9,n.y)*sm(.1,1.,r),low=sm(.0,-1.,n.y)*sm(.2,.9,r); q*=1.-.58*up*mix(.6,1.,small); q+=(vec3(.40,.50,.46)*.20+q*.7)*low; q+=vec3(.95,.86,.60)*sm(.26,.10,length((n-vec2(-.34,.40))*vec2(1.,1.25)))*(.12+.6*size); q+=vec3(.10,.24,.33)*uLight.z*exp(-dot(p-uLight.xy,p-uLight.xy)*30.); col=mix(col,q,d.a*mix(.78,.97,small)); }
 // our own window's frame, dark, close to us, wet along its inner edge
 { vec2 c=vec2(uAsp,1.)*.5, q=abs(p-c)-(c-uFrame.xy); float f=max(q.x,q.y)+(ns(p*vec2(9.,9.))-.5)*.0018; float grain=ns(vec2(q.x>q.y?p.x*160.:p.x*5.,q.x>q.y?p.y*5.:p.y*160.)); vec3 wood=vec3(.040,.058,.055)*(.8+.5*grain); wood=mix(wood,vec3(.17,.185,.155),sm(.0045,.0015,abs(f-.0042))*.75*(.5+.5*ns(p*24.))); col*=1.-.42*sm(-.016,0.,f); col=mix(col,wood,sm(-.0009,.0009,f)); }
 { vec2 z=gl_FragCoord.xy/uRes.y*900.; float n=(ns(z*.95)-.5)*.6+(ns(z*vec2(.33,.42)+7.)-.5)*.55+(ns(z*vec2(.05,.9))-.5)*.25; float q=dot(col,vec3(.3,.55,.15)); col*=1.+n*uGrain*(.35+.65*sm(.02,.30,q)); }
 col=mix(col,vec3(.80,.86,.84),uFlash); o=vec4(col*uFade,1.); }`;

export type Eye = [number, number, number, number];
/** one painted drawing of somebody (petal.json): its size, the bottom of its neck, the middle between its eyes, and its eyes (the opening and the iris: middle, half size) */
export type Pose = { size: [number, number]; neck: [number, number]; face: [number, number]; open?: [Eye, Eye]; iris?: [Eye, Eye]; mouth?: Eye; jaw?: Eye; pinch?: [number, number]; sleeve?: [number, number] };
/** where the middle between the eyes is in the window (glass heights), and glass heights a pixel of the painting */
export type Fig = { x: number; y: number; k: number; rot?: number; tilt?: number; nod?: number; gaze?: [number, number]; lids?: number; a?: number; talk?: number; breath?: number; side?: [number, number, number]; dark?: number; brown?: boolean };
export type Glass = { cam: [number, number, number]; blur: number; drops: number; /** x, y, how far, how much */ patch: [number, number, number, number]; veil: number; mist: number; flash: number; all: number; fade: number; wide: number; frame: [number, number]; ticket?: { x: number; y: number; w: number; rot: number; fold: [number, number, number]; wave: number }; light: [number, number, number]; tap?: [number, number, number]; /** a finger against the other side of the glass */ touch?: [number, number, number, /** its wrist */ number, number] };

export class Pane extends Stage {
  private M: Target | null = null; private G: Record<string, { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }> = {}; private segs!: { vao: WebGLVertexArrayObject; buf: WebGLBuffer; data: Float32Array }; private fills: { who: number; k: number; c: HTMLCanvasElement; up: boolean }[] = [];
  constructor(canvas: HTMLCanvasElement, kit: Kit) {
    super(canvas, kit); const gl = this.gl, make = (n: string, v: string, f: string) => { const p = gl.createProgram()!; for (const [t, q] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const h = gl.createShader(t)!; gl.shaderSource(h, q); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(n + ': ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'aP'); gl.bindAttribLocation(p, 1, 'aS'); gl.bindAttribLocation(p, 2, 'aR'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(n + ': ' + gl.getProgramInfoLog(p)); const u: Record<string, WebGLUniformLocation | null> = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const k = gl.getActiveUniform(p, i)!.name.replace(/\[0\]$/, ''); u[k] = gl.getUniformLocation(p, k); } this.G[n] = { p, u }; };
    make('seg', SEG_V, SEG_F); make('fill', FULL, FILL_F); make('fig', FIG_V, FIG_F); make('pane', FULL, PANE);
    const v = gl.createVertexArray()!, data = new Float32Array(600 * 6); gl.bindVertexArray(v); const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribDivisor(1, 1); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 24, 16); gl.vertexAttribDivisor(2, 1); gl.bindVertexArray(null); this.segs = { vao: v, buf: b, data };
  }
  private go(n: string, to: Target | null) { const gl = this.gl, q = this.G[n]; gl.useProgram(q.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : this.w, to ? to.h : this.h); return q.u; }
  /** the picture of all the lines, made again from the data (a new window size) */
  again(marks: Marks) { const gl = this.gl, h = this.asp < 0.8 ? 1280 : 1000; if (this.M) this.drop(this.M); this.M = this.target(Math.round(h * this.asp), h); this.fills = []; const all: Seg[] = []; for (const l of marks.lines) l.pts.forEach((p, i) => { const a = l.pts[Math.max(0, i - 1)]; all.push({ ax: a[0], ay: a[1], bx: p[0], by: p[1] + (i ? 0 : 1e-4), w: l.w, who: l.who }); }); this.put_(all); for (const s of marks.shapes) this.fill(s.pts, s.who === 'you' ? 1 : 0, 1); marks.fresh.length = 0; gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  private put_(list: Seg[]) { if (!list.length || !this.M) return; const gl = this.gl, d = this.segs.data, u = this.go('seg', this.M); gl.uniform1f(u.uAsp, this.asp); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.bindVertexArray(this.segs.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.segs.buf); for (let o = 0; o < list.length; o += 600) { let n = 0; for (const s of list.slice(o, o + 600)) d.set([s.ax, s.ay, s.bx, s.by, s.w, s.who === 'you' ? 1 : 0], n++ * 6); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, n * 6); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); } gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); }
  /** a shape that has been closed clears from its line inwards */
  fill(pts: [number, number][], who: number, k = 0) { const c = document.createElement('canvas'); c.height = 400; c.width = Math.round(400 * this.asp); const g = c.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, 400); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0] * 400, p[1] * 400) : g.moveTo(p[0] * 400, p[1] * 400))); g.closePath(); g.fill('nonzero'); g.stroke(); this.fills.push({ who, k, c, up: false }); }

  private shown: HTMLCanvasElement | null = null;
  /** time goes on for what is clearing, drawn or not */
  age(dt: number) { for (const q of this.fills) q.k = Math.min(1, q.k + dt / 0.45); }
  /** a painted person, laid into one of the two nights, straight into the window */
  figure(to: Target, n: string, P: Pose, f: Fig) {
    const T = this.T; if (!T[n]) return; const gl = this.gl, u = this.go('fig', to), [w, h] = P.size, none = T.flat; this.tex(u.uT, 0, T[n]); this.tex(u.uM, 1, T[n + '-e'] ?? none); this.tex(u.uT2, 2, T[n + '-m'] ?? none); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform4f(u.uTo, f.x, f.y, w * f.k, h * f.k); gl.uniform2f(u.uHold, P.face[0] / w, P.face[1] / h); gl.uniform1f(u.uRot, f.rot ?? 0); gl.uniform1f(u.uWarp, this.asp); gl.uniform2f(u.uPx, w, h); gl.uniform2f(u.uNeck, P.neck[0], P.neck[1]);
    gl.uniform1f(u.uTilt, f.tilt ?? 0); gl.uniform1f(u.uNod, f.nod ?? 0); gl.uniform1f(u.uBreath, f.breath ?? 0); gl.uniform1f(u.uLids, f.lids ?? 0); gl.uniform2fv(u.uGaze, f.gaze ?? [0, 0]); gl.uniform1f(u.uA, f.a ?? 1); gl.uniform1f(u.uDark, f.dark ?? 0); gl.uniform3f(u.uTint, 1, 1, 1); gl.uniform3fv(u.uSide, f.side ?? [0, 0, 0]);
    gl.uniform1f(u.uEyes, P.open && T[n + '-e'] ? (P.iris ? (f.brown ? 2 : 1) : 0.5) : 0); if (P.open) { gl.uniform4fv(u.uOpen, P.open.flat()); gl.uniform4fv(u.uEye, (P.iris ?? P.open).flat()); } gl.uniform1f(u.uMix, P.mouth && T[n + '-m'] ? f.talk ?? 0 : 0); if (P.mouth) gl.uniform4fv(u.uMouthAt, P.mouth); gl.uniform1f(u.uSay, P.jaw ? f.talk ?? 0 : 0); if (P.jaw) gl.uniform4fv(u.uJaw, P.jaw); this.flat(); gl.disable(gl.BLEND);
  }

  /** the whole window: both nights, then the glass over them */
  show(f: Frame, G: Glass, marks: Marks, dt: number) {
    const gl = this.gl, asp = this.asp, one = marks.lines.some((l) => l.who === 'you') || G.all > 0; this.night(this.A, f, true); if (one) this.night(this.B, f, false);
    // the lines: only what is new
    if (!this.M) this.again(marks); this.put_(marks.fresh); marks.fresh.length = 0;
    for (const q of this.fills) { if (q.up) continue; q.up = q.k >= 1; if (this.shown !== q.c) { this.paint('fill', q.c); this.shown = q.c; } const u = this.go('fill', this.M!); this.tex(u.uT, 0, this.T.fill); gl.uniform1f(u.uK, q.k); gl.uniform1f(u.uWho, q.who); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); this.flat(); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); }
    // the thin clean tracks of running drops, which mist over again
    this.owed += dt; const n = Math.min(4, Math.floor(this.owed / 0.05)); if (n > 0) this.owed -= n * 0.05; { const u = this.use('wet', this.W[1]); this.tex(u.uW, 0, this.W[0].t); gl.uniform1i(u.uN, 0); gl.uniform1f(u.uDrop, (n * 0.05) / 14); gl.uniform1f(u.uAsp, asp); gl.uniform1f(u.uSlide, 0); this.flat(); }
    const T = f.water.tracks; if (T.length) { const d = this.lines.data; let i = 0; for (const s of T.slice(0, 400)) d.set([s.x0, s.y0, s.x1, s.y1, s.r], i++ * 5); const u = this.use('track', this.W[1]); gl.uniform1f(u.uAsp, asp); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.bindBuffer(gl.ARRAY_BUFFER, this.lines.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, i * 5); gl.bindVertexArray(this.lines.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, i); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); }
    this.W.reverse();
    { const d = this.drops.data; let i = 0; const add = (q: { x: number; y: number; r: number; long: number; seed: number }) => { if (i < 2400) d.set([q.x, q.y, q.r, q.long, q.seed], i++ * 5); }; f.water.drops.forEach(add); marks.beads.forEach((b: Bead) => add(b)); const u = this.use('drop', this.D); gl.clearColor(0.5, 0.5, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1f(u.uAsp, asp); gl.bindBuffer(gl.ARRAY_BUFFER, this.drops.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, i * 5); gl.bindVertexArray(this.drops.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, i); gl.disable(gl.BLEND); }
    const u = this.go('pane', null), t = G.ticket; this.tex(u.uA, 0, this.A.t); this.tex(u.uB, 1, this.B.t); this.tex(u.uW, 2, this.W[0].t); this.tex(u.uD, 3, this.D.t); this.tex(u.uM, 4, this.M!.t); this.tex(u.uTa, 5, this.T.paper ?? this.T.flat); this.tex(u.uTb, 6, this.T.phone ?? this.T.flat);
    gl.uniform2f(u.uRes, this.w, this.h); gl.uniform3fv(u.uCam, G.cam); gl.uniform4fv(u.uPatch, G.patch); gl.uniform4f(u.uTk, t?.x ?? 0, t?.y ?? 0, t?.w ?? 0, t?.rot ?? 0); gl.uniform4f(u.uFold, t?.fold[0] ?? 1, t?.fold[1] ?? 0, t?.fold[2] ?? 9, t?.wave ?? 0); gl.uniform3fv(u.uLight, G.light); gl.uniform3f(u.uVeil, G.veil, 0, 0); { const q = G.touch; gl.uniform3f(u.uTouch, 0, 0, q ? q[2] : 0); if (q) gl.uniform4f(u.uArm, q[0], q[1], q[3], q[4]); } gl.uniform4f(u.uFrame, G.frame[0], G.frame[1], 0, 0);
    { const k = G.tap; if (k && k[2] < 1.1) gl.uniform4f(u.uTap, k[0], k[1], k[2], Math.exp(-k[2] * 2.6) * (1 - k[2] / 1.1)); else gl.uniform4f(u.uTap, 0, 0, 0, 0); }
    for (const [k, v] of Object.entries({ uAsp: asp, uTime: f.t, uBlur: G.blur, uDrops: G.drops, uFade: G.fade, uMist: G.mist, uFlash: G.flash, uAll: G.all, uWide: G.wide, uGrain: 0.24 })) gl.uniform1f(u[k] ?? null, v); this.flat();
  }
}

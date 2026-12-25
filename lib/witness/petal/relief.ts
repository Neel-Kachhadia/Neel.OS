// Painted people with depth. Somebody is a few painted pieces (hat, head, collar, chest, sleeves, hand), each a sheet with a gentle depth map, held together at
// joints like a body. The pieces stand in the street in metres and are seen through the same lens as everything else, so that a near shoulder really is nearer
// than a far one: it slides past what is behind it, and a turning head shows more of one cheek and less of the other. Pieces throw their shadow on the
// pieces under them. The paint stays paint: light comes in a few flat steps with a brushed edge, never as smooth shading.
import { LENS } from '../acts';
import type { Target } from '../stage';
import type { Cam, V3 } from '../film/set';
import type { Pane, Eye } from './pane';

/** one painted piece (petal2.json). size: its picture; m: pixels a metre; hold: the pixel that sits on its joint; deep: metres from its nearest to its furthest place */
export type Piece = { size: [number, number]; m: number; hold: [number, number]; deep: number; /** where on its picture other things hang */ at?: Record<string, [number, number]>; open?: Eye[]; iris?: Eye[]; mouth?: Eye };
/** 3 x 3 turn and a place: what a piece hangs on */
export type Joint = { r: number[]; p: V3 };
export const turn = (yaw = 0, nod = 0, roll = 0): number[] => { // yaw: to the right of the picture; nod: chin down; roll: clockwise as we see it
  const a = Math.sin(yaw), A = Math.cos(yaw), b = Math.sin(nod), B = Math.cos(nod), c = Math.sin(-roll), C = Math.cos(-roll); // Y * X * Z, y up, z away from us
  const Y = [A, 0, -a, 0, 1, 0, a, 0, A], X = [1, 0, 0, 0, B, b, 0, -b, B], Z = [C, -c, 0, c, C, 0, 0, 0, 1]; return mul(Y, mul(X, Z)); };
const mul = (a: number[], b: number[]) => { const o = new Array(9).fill(0); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) o[i * 3 + j] += a[i * 3 + k] * b[k * 3 + j]; return o; };
const by = (r: number[], v: V3): V3 => [r[0] * v[0] + r[1] * v[1] + r[2] * v[2], r[3] * v[0] + r[4] * v[1] + r[5] * v[2], r[6] * v[0] + r[7] * v[1] + r[8] * v[2]];
export const root = (p: V3, r = turn()): Joint => ({ r, p });
/** a joint that sits at `at` (metres, in its parent) and is turned a little more */
export const joint = (on: Joint, at: V3, r = turn()): Joint => { const q = by(on.r, at); return { r: mul(on.r, r), p: [on.p[0] + q[0], on.p[1] + q[1], on.p[2] + q[2]] }; };
/** a place in a joint's own metres -> the street */
export const place = (j: Joint, v: V3): V3 => { const q = by(j.r, v); return [j.p[0] + q[0], j.p[1] + q[1], j.p[2] + q[2]]; };

export type Light = { /** where the lamp is, from him: x right, y up, z away */ lamp: V3; warm: V3; /** how much the lamp adds, and how deep the dark side goes */ add: number; dark: number; cool: V3; /** mist between us and him */ mist?: [number, number, number, number] };
export type Part = { tex: string; P: Piece; on: Joint; /** metres nearer (-) or further (+) than its joint */ z?: number; size?: number; /** its shadow on what lies under it: metres right, down, how soft (mip), how dark */ cast?: [number, number, number, number]; a?: number; gaze?: [number, number]; lids?: number; brown?: boolean; talk?: number; bend?: [number, number, number]; flip?: boolean; lit?: number; /** its own perspective: metres from its frame to the painter's eye */ proj?: number };

const VS = `#version 300 es
in vec2 aP; out vec2 vC; out vec3 vN; uniform sampler2D uZ; uniform mat3 uR; uniform vec3 uP,uCamP,uCamA,uBend; uniform vec4 uV,uFit; uniform vec2 uPx,uSlide; uniform float uFar,uSize,uFlip,uProj,uMir;
void main(){ vec2 q=aP*.5+.5; q.y=1.-q.y; vC=q; float d=textureLod(uZ,q,1.).b; vec2 px=q*uPx-uFit.xy; vec3 l=vec3(px.x*uFlip,-px.y,0.)*uSize/uFit.z; l.z=uFar-d*uFit.w*uSize;
 /* cloth and hair: what is far from the joint comes a little later */ float k=clamp(length(l.xy)/uBend.z,0.,1.); l.xy+=uBend.xy*k*k; l.xy+=uSlide; /* a painting with its own perspective: what is further is laid out larger, so that from where it was painted nothing moves */ if(uProj>0.) l.xy*=(uProj+l.z)/uProj;
 vec3 w=uP+uR*l; w.y*=uMir; w-=uCamP; float s=sin(uCamA.x),c=cos(uCamA.x),X=w.x*c-w.z*s,Z=w.x*s+w.z*c,Y=w.y-Z*uCamA.y; float f=uCamA.z; vec2 p=vec2((.5*Z+X*f/${LENS.aspect.toFixed(4)}-uV.x*Z)/uV.z*2.-Z, Z-(${LENS.h.toFixed(4)}*Z-Y*f-uV.y*Z)/uV.w*2.); const float n=.12,F=140.; gl_Position=vec4(p,(Z*(F+n)-2.*F*n)/(F-n),Z); }`;
const FS = `#version 300 es
precision highp float; in vec2 vC; out vec4 o; uniform sampler2D uT,uZ,uE,uT2; uniform mat3 uR; uniform vec3 uLamp,uWarm,uCool; uniform vec4 uMist,uEye[2],uOpen[2],uMouthAt; uniform vec2 uPx,uGaze; uniform float uA,uAdd,uDark,uLids,uEyes,uMix,uShade,uSoft,uFlip,uLit,uSeed;
float sm(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
void main(){ if(uShade>0.){ float a=textureLod(uT,vC,uSoft).a; vec2 e=min(vC,1.-vC); a*=sm(0.,.04,min(e.x,e.y)); if(a<.01) discard; o=vec4(0.,0.,0.,a*uShade); return; }
 vec4 k=texture(uT,vC); if(k.a<.02) discard; vec2 p=vC*uPx;
 if(uMix>.001){ vec2 j=(p-uMouthAt.xy)/uMouthAt.zw; float m=uMix*sm(1.,.74,length(j)); if(m>0.) k=mix(k,texture(uT2,j*.5+.5),m); }
 if(uEyes>.2){ float m=texture(uE,vC).r; if(m>.02) for(int i=0;i<2;i++){ vec4 e=uEye[i],f=uOpen[i]; if(f.z<1.||abs(p.x-f.x)>f.z*1.25||abs(p.y-f.y)>f.w*1.6) continue; vec2 at=e.xy+uGaze*vec2(f.z*.50,f.w*.42), v=(p-at)/e.zw; float r=length(v); vec3 iris=mix(vec3(.045,.075,.068),vec3(.20,.10,.055),sm(.62,.80,r)*step(.5,uEyes-1.)); k.rgb=mix(k.rgb,iris*k.a,sm(1.06,.95,r)*m); vec2 g=(v-vec2(-.30,-.34)); k.rgb=mix(k.rgb,vec3(.93,.90,.78)*k.a,sm(.24,.17,length(g))*m*(1.-uLids));
   if(uLids>.01){ float bend=1.-pow(clamp(abs(p.x-f.x)/f.z,0.,1.),2.), line=mix(f.y-f.w*1.15,f.y+f.w*.55,uLids)+(bend-1.)*f.w*mix(.5,.30,uLids); /* the lid has the colour of her cheek just below, of his brow bone just above */ vec3 skin=texture(uT,vec2(p.x,uEyes>1.5?f.y-f.w*1.62:f.y+f.w*2.1)/uPx).rgb; float lid=max(sm(1.5,-1.5,p.y-line),sm(.80,.97,uLids)); k.rgb=mix(k.rgb,skin*.90,lid*m); k.rgb=mix(k.rgb,vec3(.05,.05,.045)*k.a,max(m,sm(.8,.95,uLids))*sm(1.08,.92,abs(p.x-f.x)/f.z)*sm(f.w*.24,f.w*.10,abs(p.y-line))); } } }
 /* the light of this place, on the paint: flat steps with a dry-brush edge */
 vec3 t=textureLod(uZ,vC,1.).rgb; vec2 q2=t.rg*2.-1.; q2.x*=uFlip; vec3 n=uR*vec3(q2.x,-q2.y,-sqrt(max(.02,1.-dot(q2,q2)))); float br=(ns(vec2(p.x*.045+p.y*.030,p.y*.24-p.x*.16)+uSeed)-.5)*.34+(ns(p*.5)-.5)*.10;
 float on=dot(n,uLamp)+br; float hi=(sm(.18,.26,on)+sm(.46,.54,on)+sm(.72,.80,on))/3., lo=(sm(-.12,-.22,on)+sm(-.42,-.52,on)+sm(-.70,-.80,on))/3.; float l=dot(k.rgb,vec3(.3,.55,.15))/max(k.a,.01);
 k.rgb*=1.+uWarm*uAdd*hi*(.10+.90*sm(.05,.30,l)); k.rgb=mix(k.rgb,(k.rgb*.42+uCool*k.a*(.55+.8*l))*1.,uDark*lo); k.rgb*=uLit; k.rgb=mix(k.rgb,uMist.rgb*k.a,uMist.a); o=k*uA; }`;

export class Relief {
  private p: WebGLProgram; private u: Record<string, WebGLUniformLocation | null> = {}; private vao: WebGLVertexArrayObject; private n: number;
  constructor(private s: Pane) {
    const gl = s.gl, p = (this.p = gl.createProgram()!); for (const [t, q] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) { const h = gl.createShader(t)!; gl.shaderSource(h, q); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error('relief: ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('relief: ' + gl.getProgramInfoLog(p));
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const k = gl.getActiveUniform(p, i)!.name.replace(/\[0\]$/, ''); this.u[k] = gl.getUniformLocation(p, k); }
    const N = 44, v: number[] = [], ix: number[] = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) v.push((i / N) * 2 - 1, (j / N) * 2 - 1); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); } this.n = ix.length;
    this.vao = gl.createVertexArray()!; gl.bindVertexArray(this.vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.bindVertexArray(null);
  }
  /** one body: its pieces from the furthest to the nearest. behind: things of the street may stand in front of it */
  draw(to: Target, c: Cam, parts: Part[], L: Light, o: { a?: number; depth?: boolean; /** upside down in the wet road */ mirror?: boolean; /** only its shape, plain white, into the glass's mask */ mask?: boolean } = {}) {
    const s = this.s, gl = s.gl, u = this.u, l = Math.hypot(...L.lamp), none = s.T.flat; gl.useProgram(this.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.bindVertexArray(this.vao); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); if (o.depth ?? true) { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); } else gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.STENCIL_TEST); gl.clearStencil(0); gl.stencilMask(0xff); gl.clear(gl.STENCIL_BUFFER_BIT); gl.uniform4fv(u.uV, s.view); gl.uniform3f(u.uCamP, c.x, c.y, c.z); gl.uniform3f(u.uCamA, c.yaw, c.pitch, c.f); gl.uniform3f(u.uLamp, L.lamp[0] / l, L.lamp[1] / l, L.lamp[2] / l); gl.uniform3fv(u.uWarm, L.warm); gl.uniform3fv(u.uCool, L.cool); gl.uniform1f(u.uAdd, L.add); gl.uniform1f(u.uDark, L.dark); gl.uniform4fv(u.uMist, o.mask ? [1, 1, 1, 1] : L.mist ?? [0, 0, 0, 0]); gl.uniform1f(u.uMir, o.mirror ? -1 : 1);
    for (const q of parts) { const P = q.P, T = s.T[q.tex]; if (!T || (q.a ?? 1) <= 0) continue; s.tex(u.uT, 0, T); s.tex(u.uZ, 1, s.T[q.tex + '-z'] ?? none); s.tex(u.uE, 2, s.T[q.tex + '-e'] ?? none); s.tex(u.uT2, 3, s.T[q.tex + '-m'] ?? none);
      const r = q.on.r; gl.uniformMatrix3fv(u.uR, false, [r[0], r[3], r[6], r[1], r[4], r[7], r[2], r[5], r[8]]); gl.uniform3fv(u.uP, q.on.p); gl.uniform2fv(u.uPx, P.size); gl.uniform4f(u.uFit, P.hold[0], P.hold[1], P.m, P.deep); gl.uniform1f(u.uFar, (q.z ?? 0) + P.deep * 0.5 * (q.size ?? 1)); gl.uniform1f(u.uSize, q.size ?? 1); gl.uniform1f(u.uFlip, q.flip ? -1 : 1); gl.uniform3fv(u.uBend, q.bend ?? [0, 0, 1]); gl.uniform1f(u.uSeed, P.hold[0] * 0.01);
      gl.uniform1f(u.uProj, q.proj ?? 0); if (q.cast && !o.mirror && !o.mask) { gl.stencilFunc(gl.EQUAL, 1, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.uniform1f(u.uShade, q.cast[3] * (q.a ?? 1)); gl.uniform1f(u.uSoft, q.cast[2]); gl.uniform2f(u.uSlide, q.cast[0], -q.cast[1]); gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_SHORT, 0); }
      gl.stencilFunc(gl.ALWAYS, 1, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.uniform1f(u.uShade, 0); gl.uniform2f(u.uSlide, 0, 0); gl.uniform1f(u.uA, (q.a ?? 1) * (o.a ?? 1)); gl.uniform1f(u.uLit, q.lit ?? 1); gl.uniform1f(u.uEyes, P.iris ? (q.brown ? 2 : 1) : 0); if (P.open && P.iris) { const two = (e: Eye[]) => [...e[0], ...(e[1] ?? [0, 0, 0, 0])]; gl.uniform4fv(u.uOpen, two(P.open)); gl.uniform4fv(u.uEye, two(P.iris)); } gl.uniform2fv(u.uGaze, q.gaze ?? [0, 0]); gl.uniform1f(u.uLids, q.lids ?? 0); gl.uniform1f(u.uMix, P.mouth ? q.talk ?? 0 : 0); if (P.mouth) gl.uniform4fv(u.uMouthAt, P.mouth); gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_SHORT, 0); }
    gl.disable(gl.STENCIL_TEST); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
  }
}
/** where a pixel of a piece is in its joint's own metres (at half its depth) */
export const spot = (P: Piece, px: [number, number], z = 0, size = 1): V3 => [((px[0] - P.hold[0]) / P.m) * size, (-(px[1] - P.hold[1]) / P.m) * size, z];
/** a joint at `from` whose piece points along `u` (metres in the piece's own picture) to `to`, its painted side towards us as far as that is possible */
export const aim = (from: V3, to: V3, u: [number, number], twist = 0): Joint => {
  const n = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, x = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d = n([to[0] - from[0], to[1] - from[1], to[2] - from[2]]), e1 = n([u[0], u[1], 0]), e3: V3 = [0, 0, 1], e2 = x(e3, e1), w3 = n([-d[2] * d[0] + Math.sin(twist) * d[1], -d[2] * d[1] - Math.sin(twist) * d[0], 1 - d[2] * d[2]]), w2 = x(w3, d), r = new Array(9).fill(0);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = d[i] * e1[j] + w2[i] * e2[j] + w3[i] * e3[j]; return { r, p: from };
};
/** shoulder, hand, and two bones: where the elbow is. It bends towards `pole` and never stretches: too far away, the hand stops short */
export const bend = (s: V3, t: V3, a: number, b: number, pole: V3): { elbow: V3; hand: V3 } => {
  const d: V3 = [t[0] - s[0], t[1] - s[1], t[2] - s[2]], l = Math.hypot(...d) || 1e-6, L = Math.min(l, (a + b) * 0.998), k: V3 = [d[0] / l, d[1] / l, d[2] / l], c = (a * a + L * L - b * b) / (2 * L), h = Math.sqrt(Math.max(0, a * a - c * c)), o = pole[0] * k[0] + pole[1] * k[1] + pole[2] * k[2], q: V3 = [pole[0] - k[0] * o, pole[1] - k[1] * o, pole[2] - k[2] * o], m = Math.hypot(...q) || 1; return { elbow: [s[0] + k[0] * c + (q[0] / m) * h, s[1] + k[1] * c + (q[1] / m) * h, s[2] + k[2] * c + (q[2] / m) * h], hand: [s[0] + k[0] * L, s[1] + k[1] * L, s[2] + k[2] * L] };
};

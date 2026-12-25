// The street of the opening as a place in depth (it began as a copy of the film's own set, lib/witness/film/set.ts, which stays as it is). It is drawn in passes, so that
// people, rain and mist can stand between things. Metres: X across, Y up, Z up the street.
import { LENS } from '../acts';
import type { Stage, Target } from '../stage';
import type { Cam, Quad, V3 } from '../film/set';
const WALL_L = -5.5, WALL_R = 6;
const VS = `#version 300 es
in vec4 aC; in vec3 aW; in vec2 aT; in vec4 aK; out vec3 vW; out vec2 vT; out vec4 vK; out float vZ; void main(){ vW=aW; vT=aT; vK=aK; vZ=aC.w; gl_Position=aC; }`;
const FS = `#version 300 es
precision highp float; in vec3 vW; in vec2 vT; in vec4 vK; in float vZ; out vec4 o; uniform sampler2D uT,uR; uniform int uMode; uniform vec3 uFar,uCam; uniform float uTime,uOld,uCalm;
float sm(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); } float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
/* the painting's own lens: where on it a place of the street was painted */
vec2 at(vec3 w){ return vec2(.5+w.x*${(LENS.f / LENS.aspect).toFixed(5)}/w.z,${LENS.h.toFixed(4)}+(${LENS.y.toFixed(3)}-w.y)*${LENS.f.toFixed(3)}/w.z); }
void main(){ if(uMode==0){ vec4 c=texture(uT,vT); c.rgb*=vK.rgb; c*=vK.a; if(c.a<.02) discard; o=c; return; }
 vec3 w=vW; const float B=2.45; float z0=uMode==2?9.65:9.75; w.z=z0+mod(w.z-z0,B*4.); if(uMode==1){ w.z+=B*max(0.,ceil(((w.y-1.5)*${(LENS.f / LENS.h).toFixed(4)}+.4-w.z)/B)); } else { w.x=clamp(w.x,-5.4,5.9); }
 vec2 q=at(w); float lod=clamp(log2(vZ/w.z),0.,4.);
 /* arches go in, balconies, blinds and lamps come out: we look for the place on the painting that this ray really meets */
 if(uMode==1){ vec3 c0=uCam+vec3(0.,0.,w.z-vW.z); float k=exp(-2.4*length(uCam-vec3(0.,${LENS.y.toFixed(3)},0.))); vec3 p=w; for(int i=0;i<5;i++){ float r=1.+(textureLod(uR,at(p),0.).g-.5)*k; float s=(w.x*r-c0.x)/(w.x-c0.x); p=mix(p,c0+(w-c0)*clamp(s,.6,1.5),.8); } q=at(p); /* seen from the side, the lamp post painted on the right house would smear along its wall: the wall goes on there instead */ if(uOld>.5&&k<.40&&vW.x>0.&&abs(q.x-.870)<.031&&q.y>.30) q.x+=.060; }
 vec3 c=textureLod(uT,q,lod).rgb;
 if(uMode==1){ /* no two neighbours the same: another plaster, other windows awake */ float id=floor((vW.z-9.75)/4.9)+(vW.x>0.?37.:0.), e=h2(vec2(id,3.7)), l=dot(c,vec3(.3,.55,.15)); if(vZ>14.6){ vec3 tint=e<.25?vec3(.86,1.03,1.04):e<.5?vec3(1.12,.96,.82):e<.75?vec3(.80,.90,.98):vec3(1.03,1.08,.88); c*=tint; float win=sm(.42,.58,l)*step(c.b*1.25,c.r); float cell=h2(floor(vec2(vW.z*.82,vW.y*.55))+id); c=mix(c,c*vec3(.20,.30,.34),win*step(.45,cell)*.9); }
  /* the right side of the street has no lamp of its own while they speak */ if(uCalm>0.){ float m=uCalm*sm(-.2,1.2,vW.x)*(.90); c=mix(c,vec3(.022,.058,.062)+l*vec3(.26,.36,.34),m); } }
 else { /* close to us the painted road would smear: there it is laid with stones, each a little different, with a dark joint and one lit edge */ float nr=sm(5.4,2.3,vZ); if(nr>0.){ vec2 g=vW.xz/vec2(.205,.125); g.x+=.5*mod(floor(g.y),2.)+(ns(vW.xz*2.6)-.5)*.30; g.y+=(ns(vW.xz*vec2(3.1,1.7)+5.)-.5)*.35; vec2 id=floor(g),f=fract(g)-.5; float e=h2(id); vec2 b=abs(f)-vec2(.36+.05*e,.31+.06*h2(id+3.)); float d=length(max(b,0.))-.07; c=mix(c,textureLod(uT,q,4.5).rgb,nr*.72); c*=mix(1.,.72+.56*e,nr); float edge=sm(.055,.0,abs(d+.06))*step(0.,dot(f,vec2(-.45,.8))); c+=(c*.9+vec3(.010,.022,.022))*edge*nr; c*=1.-.66*sm(-.02,.035,d)*nr; }
  /* puddles: still water in the hollows, with the sky in it, a dark lip and a light one, and rings where drops fall */ float n=ns(vW.xz*vec2(1.05,.62)+3.)*.62+ns(vW.xz*vec2(2.7,1.7)+9.)*.38, pd=sm(.60,.64,n), lip=sm(.575,.60,n)*(1.-pd); float near=sm(26.,5.,vZ); float l=dot(c,vec3(.3,.55,.15)); vec3 sky=uOld>.5?vec3(.060,.125,.125):vec3(.085,.115,.135); vec3 up=textureLod(uT,vec2(q.x,clamp(${(LENS.h * 2).toFixed(4)}-q.y-.02,.02,.5)),1.5).rgb; vec3 wet=mix(sky,up*.62,.62); vec2 g=vW.xz*2.6, ig=floor(g); vec2 f=fract(g)-.5; float ph=fract(uTime*.9+h2(ig)*7.); vec2 o2=(vec2(h2(ig+1.3),h2(ig+4.1))-.5)*.5; float ring=sm(.030,.0,abs(length((f-o2)*vec2(1.,.8))-ph*.42))*(1.-ph); c=mix(c,wet,pd*.78*near); c*=1.-.45*lip*near; c+=vec3(.30,.34,.30)*ring*(.10+.34*pd)*near*sm(12.,3.,vZ); if(uCalm>0.){ float m=uCalm*sm(.4,2.4,vW.x)*.8; c=mix(c,vec3(.022,.058,.062)+dot(c,vec3(.3,.55,.15))*vec3(.26,.36,.34),m); } l=l; }
 c=mix(c,uFar,smoothstep(20.,75.,vZ)*.8); o=vec4(c,1.); }`;
// what is at the end of every street: the painting's own far end, seen in the direction one looks
const SKY = `#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uT; uniform vec4 uV; uniform vec3 uL; uniform vec2 uC; float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
/* clouds in layers: the nearer ones lower, darker and quicker */ vec3 clouds(vec3 c,vec2 q){ float up=smoothstep(.40,.16,q.y), l=dot(c,vec3(.3,.55,.15)); up*=smoothstep(.30,.16,l); for(int i=0;i<2;i++){ float f=float(i), n=ns(vec2(q.x*(5.+4.*f)+uC.x*(.010+.012*f)+uC.y*(.10+.25*f)+f*7.,q.y*(13.+7.*f)))*.66+ns(vec2(q.x*(17.+9.*f)+uC.x*.02,q.y*40.)+f)*.34, m=smoothstep(.54,.60,n)*up; c=mix(c,f<.5?c*1.22+vec3(.012,.020,.020):c*.66,m*(f<.5?.55:.62)); } return c; }
 void main(){ vec2 p=uV.xy+vec2(vU.x,1.-vU.y)*uV.zw; vec2 r=vec2((p.x-.5)*${LENS.aspect.toFixed(2)}/uL.z,(${LENS.h.toFixed(4)}-p.y)/uL.z); float a=atan(r.x)+uL.x; vec2 q=vec2(.5+clamp(tan(clamp(a,-1.2,1.2)),-9.,9.)*${(LENS.f / LENS.aspect).toFixed(4)},${LENS.h.toFixed(4)}-(r.y+uL.y)*${LENS.f.toFixed(3)}); float out_=smoothstep(.05,.10,abs(q.x-.5)); q.y=min(q.y,.60); vec3 c=texture(uT,q).rgb, s=texture(uT,vec2(.44+.12*fract(q.x*.7),.03+.22*fract(p.y*.8))).rgb; o=vec4(clouds(mix(c,s,out_),vec2(p.x+uL.x*.8,p.y)),1.); }`;

export class Place {
  private p: WebGLProgram; private sky: WebGLProgram; private vao: WebGLVertexArrayObject; private buf: WebGLBuffer; private svao: WebGLVertexArrayObject; private data = new Float32Array(9000 * 13); private L: Record<string, WebGLUniformLocation | null> = {};
  constructor(private s: Stage) {
    const gl = s.gl, mk = (v: string, f: string) => { const p = gl.createProgram()!; for (const [t, q] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const h = gl.createShader(t)!; gl.shaderSource(h, q); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error('set: ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); return p; };
    this.p = mk(VS, FS); this.sky = mk('#version 300 es\nin vec2 aP; out vec2 vU; void main(){ vU=aP*.5+.5; gl_Position=vec4(aP,0.,1.); }', SKY); for (const n of ['uT', 'uR', 'uMode', 'uFar', 'uCam', 'uTime', 'uOld', 'uCalm']) this.L[n] = gl.getUniformLocation(this.p, n); for (const n of ['uT', 'uV', 'uL', 'uC']) this.L['s' + n] = gl.getUniformLocation(this.sky, n);
    this.vao = gl.createVertexArray()!; gl.bindVertexArray(this.vao); this.buf = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW); let off = 0; for (const [n, k] of [['aC', 4], ['aW', 3], ['aT', 2], ['aK', 4]] as const) { const l = gl.getAttribLocation(this.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 52, off); off += k * 4; }
    this.svao = gl.createVertexArray()!; gl.bindVertexArray(this.svao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const l = gl.getAttribLocation(this.sky, 'aP'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  }
  /** street place -> what the camera sees: across, up, away */
  static see(c: Cam, [x, y, z]: V3): V3 { const dx = x - c.x, dz = z - c.z, s = Math.sin(c.yaw), k = Math.cos(c.yaw), X = dx * k - dz * s, Z = dx * s + dz * k; return [X, y - c.y - Z * c.pitch, Z]; }
  /** ... and where that is on the glass, 0..1 across and down */
  spot(c: Cam, p: V3): [number, number, number] { const [X, Y, Z] = Place.see(c, p), V = this.s.view; return [(0.5 + (X * c.f) / LENS.aspect / Z - V[0]) / V[2], (LENS.h - (Y * c.f) / Z - V[1]) / V[3], Z]; }
  private sn = 0; private cs = 1; private at = new Float64Array(28);
  /** one quad into the frame's data: its four corners are worked out once, then written as two triangles */
  private quad(o: number, c: Cam, q: Quad, mir: boolean) {
    const V = this.s.view, d = this.data, A = this.at, uv = q.uv, x = uv ? uv[0] : 0, y = uv ? uv[1] : 0, w = uv ? uv[2] : 1, h = uv ? uv[3] : 1, l = (q.lit ?? 1) * (mir ? 0.62 : 1), r = l * (q.col ? q.col[0] : 1), g = l * (q.col ? q.col[1] : 1), b = l * (q.col ? q.col[2] : 1), a = (q.a ?? 1) * (mir ? 0.42 : 1), near = 0.12, far = 140, lens = c.f / LENS.aspect;
    for (let i = 0; i < 4; i++) { const p = q.p[i], py = mir ? -p[1] : p[1], dx = p[0] - c.x, dz = p[2] - c.z, X = dx * this.cs - dz * this.sn, Z = dx * this.sn + dz * this.cs, Y = py - c.y - Z * c.pitch, k = i * 7; A[k] = ((0.5 * Z + X * lens - V[0] * Z) / V[2]) * 2 - Z; A[k + 1] = Z - ((LENS.h * Z - Y * c.f - V[1] * Z) / V[3]) * 2; A[k + 2] = (Z * (far + near) - 2 * far * near) / (far - near); A[k + 3] = Z; A[k + 4] = p[0]; A[k + 5] = py; A[k + 6] = p[2]; }
    let i = o * 13; for (let j = 0; j < 6; j++) { const v = j === 0 ? 0 : j === 1 || j === 3 ? 1 : j === 2 || j === 5 ? 2 : 3, k = v * 7; d[i] = A[k]; d[i + 1] = A[k + 1]; d[i + 2] = A[k + 2]; d[i + 3] = A[k + 3]; d[i + 4] = A[k + 4]; d[i + 5] = A[k + 5]; d[i + 6] = A[k + 6]; d[i + 7] = v & 1 ? x + w : x; d[i + 8] = v < 2 ? y + h : y; d[i + 9] = r; d[i + 10] = g; d[i + 11] = b; d[i + 12] = a; i += 13; }
  }
  /** the street itself: its far end, walls and road. Then things() as often as needed, the furthest first; people are drawn in between (relief.ts) */
  open(to: Target, old: boolean, c: Cam, o: { t?: number; /** how dark the right side of the street is, 0..1 */ calm?: number } = {}) {
    this.look(c); const s = this.s, gl = s.gl, paint = old ? s.T.p58 : s.T.p26; gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.disable(gl.BLEND); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.sky); s.tex(this.L.suT, 0, paint); gl.uniform4fv(this.L.suV, s.view); gl.uniform3f(this.L.suL, c.yaw, c.pitch, c.f); gl.uniform2f(this.L.suC, o.t ?? 0, c.x); gl.bindVertexArray(this.svao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const far = old ? [0.07, 0.13, 0.13] : [0.10, 0.14, 0.16]; gl.useProgram(this.p); gl.uniform3f(this.L.uFar, far[0], far[1], far[2]); s.tex(this.L.uR, 4, (old ? s.T['p58-r'] : s.T['p26-r']) ?? s.T.flat); gl.uniform3f(this.L.uCam, c.x, c.y, c.z); gl.uniform1f(this.L.uTime, o.t ?? 0); gl.uniform1f(this.L.uOld, old ? 1 : 0); gl.uniform1f(this.L.uCalm, o.calm ?? 0);
    const A = Math.floor((c.z - 26) / 6) * 6, E = A + 108, W: Quad[] = [], R: Quad[] = []; for (let z = A; z < E; z += 6) { const wall = (x: number): Quad => ({ p: [[x, 0, z], [x, 0, z + 6], [x, 13, z], [x, 13, z + 6]], tex: '' }); W.push(wall(WALL_L), wall(WALL_R)); R.push({ p: [[WALL_L, 0, z], [WALL_R, 0, z], [WALL_L, 0, z + 6], [WALL_R, 0, z + 6]], tex: '' }); }
    this.go(to, c, [{ list: R, mode: 2, tex: paint, mir: false }, { list: W, mode: 1, tex: paint, mir: false }], false, true);
  }
  private look(c: Cam) { this.sn = Math.sin(c.yaw); this.cs = Math.cos(c.yaw); }
  /** cards, blocks and trams. mirror: also lay them on the wet road (only for the first call, before anything stands on it). test: may the street hide them */
  things(to: Target, c: Cam, items: Quad[], o: { mirror?: boolean; write?: boolean } = {}) {
    this.look(c); const z = (q: Quad) => (q.of ? (q.of[0] - c.x) * this.sn + (q.of[2] - c.z) * this.cs - (q.turn ?? 0) * 1e-4 : ((q.p[0][0] + q.p[1][0]) / 2 - c.x) * this.sn + ((q.p[0][2] + q.p[1][2]) / 2 - c.z) * this.cs), list = items.map((q) => ({ q, z: z(q) })).filter((e) => e.q.of || e.z > -14).sort((a, b) => (a.q.last ? 1 : 0) - (b.q.last ? 1 : 0) || b.z - a.z).map((e) => e.q);
    if (o.mirror) this.go(to, c, [{ list: list.filter((q) => q.wet), mode: 0, mir: true }], true, false, false); this.go(to, c, [{ list, mode: 0, mir: false }], true, o.write ?? true);
  }
  private go(to: Target, c: Cam, sets: { list: Quad[]; mode: number; tex?: WebGLTexture; mir: boolean }[], blend: boolean, write: boolean, test = true) {
    const s = this.s, gl = s.gl; type Piece = { from: number; n: number; tex: WebGLTexture; mode: number }; const P: Piece[] = []; let n = 0; const shows = (q: Quad) => { for (const p of q.p) if ((p[0] - c.x) * this.sn + (p[2] - c.z) * this.cs > 0.12) return true; return false; };
    for (const k of sets) for (const q of k.list) { if (n >= 1500 || !shows(q)) continue; const tex = k.tex ?? s.T[q.tex]; if (!tex) continue; this.quad(n * 6, c, q, k.mir); const l = P[P.length - 1]; if (l && l.tex === tex && l.mode === k.mode) l.n++; else P.push({ from: n, n: 1, tex, mode: k.mode }); n++; } if (!n) return;
    gl.useProgram(this.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data, 0, n * 78);
    if (blend) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } else gl.disable(gl.BLEND); if (test) { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); } else gl.disable(gl.DEPTH_TEST); gl.depthMask(write);
    for (const k of P) { s.tex(this.L.uT, 0, k.tex); gl.uniform1i(this.L.uMode, k.mode); gl.drawArrays(gl.TRIANGLES, k.from * 6, k.n * 6); } gl.depthMask(true); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  }
}

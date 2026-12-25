// The street as a place the camera can move in. Its walls and road carry the paintings: each spot of a wall looks up the spot of the painting it was painted
// at, and the painted bays repeat, so that the street goes on. Everything else is a block or a card standing in it. Metres: X across, Y up, Z up the street.
import { LENS } from '../acts';
import type { Stage, Target } from '../stage';
export type V3 = [number, number, number];
/** yaw: 0 looks up the street, positive to the right; f: the lens (the painting's is 1.25) */
export type Cam = { x: number; y: number; z: number; yaw: number; pitch: number; f: number };
/** four corners (bottom left, bottom right, top left, top right), a part of a picture, how bright, how solid; wet: it is also seen in the road */
export type Quad = { p: [V3, V3, V3, V3]; tex: string; uv?: [number, number, number, number]; col?: [number, number, number]; lit?: number; a?: number; wet?: boolean; /** thin and everywhere (rain): drawn last, all at once */ last?: boolean; /** part of a bigger thing (a tram, its seats, its passengers): where that thing stands, and this part's turn in it, the furthest first */ of?: V3; turn?: number };
const WALL_L = -5.5, WALL_R = 6;
const VS = `#version 300 es
in vec4 aC; in vec3 aW; in vec2 aT; in vec4 aK; out vec3 vW; out vec2 vT; out vec4 vK; out float vZ; void main(){ vW=aW; vT=aT; vK=aK; vZ=aC.w; gl_Position=aC; }`;
const FS = `#version 300 es
precision highp float; in vec3 vW; in vec2 vT; in vec4 vK; in float vZ; out vec4 o; uniform sampler2D uT; uniform int uMode; uniform vec3 uFar;
/* the painting's own lens: where on it a place of the street was painted */
vec2 at(vec3 w){ return vec2(.5+w.x*${(LENS.f / LENS.aspect).toFixed(5)}/w.z,${LENS.h.toFixed(4)}+(${LENS.y.toFixed(3)}-w.y)*${LENS.f.toFixed(3)}/w.z); }
void main(){ if(uMode==0){ vec4 c=texture(uT,vT); c.rgb*=vK.rgb; c*=vK.a; if(c.a<.02) discard; o=c; return; }
 vec3 w=vW; const float B=2.45; float z0=uMode==2?9.65:9.75; w.z=z0+mod(w.z-z0,B*4.); if(uMode==1){ w.z+=B*max(0.,ceil(((w.y-1.5)*${(LENS.f / LENS.h).toFixed(4)}+.4-w.z)/B)); } else { w.x=clamp(w.x,-5.4,5.9); }
 vec3 c=textureLod(uT,at(w),clamp(log2(vZ/w.z),0.,4.)).rgb; c=mix(c,uFar,smoothstep(24.,75.,vZ)*.8); o=vec4(c,1.); }`;
// what is at the end of every street: the painting's own far end, seen in the direction one looks
const SKY = `#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uT; uniform vec4 uV; uniform vec3 uL; void main(){ vec2 p=uV.xy+vec2(vU.x,1.-vU.y)*uV.zw; vec2 r=vec2((p.x-.5)*${LENS.aspect.toFixed(2)}/uL.z,(${LENS.h.toFixed(4)}-p.y)/uL.z); float a=atan(r.x)+uL.x; vec2 q=vec2(.5+clamp(tan(clamp(a,-1.2,1.2)),-9.,9.)*${(LENS.f / LENS.aspect).toFixed(4)},${LENS.h.toFixed(4)}-(r.y+uL.y)*${LENS.f.toFixed(3)}); float out_=smoothstep(.05,.10,abs(q.x-.5)); q.y=min(q.y,.60); vec3 c=texture(uT,q).rgb, s=texture(uT,vec2(.44+.12*fract(q.x*.7),.03+.22*fract(p.y*.8))).rgb; o=vec4(mix(c,s,out_),1.); }`;

export class Set3 {
  private p: WebGLProgram; private sky: WebGLProgram; private vao: WebGLVertexArrayObject; private buf: WebGLBuffer; private svao: WebGLVertexArrayObject; private data = new Float32Array(9000 * 13); private L: Record<string, WebGLUniformLocation | null> = {};
  constructor(private s: Stage) {
    const gl = s.gl, mk = (v: string, f: string) => { const p = gl.createProgram()!; for (const [t, q] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const h = gl.createShader(t)!; gl.shaderSource(h, q); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error('set: ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); return p; };
    this.p = mk(VS, FS); this.sky = mk('#version 300 es\nin vec2 aP; out vec2 vU; void main(){ vU=aP*.5+.5; gl_Position=vec4(aP,0.,1.); }', SKY); for (const n of ['uT', 'uMode', 'uFar']) this.L[n] = gl.getUniformLocation(this.p, n); for (const n of ['uT', 'uV', 'uL']) this.L['s' + n] = gl.getUniformLocation(this.sky, n);
    this.vao = gl.createVertexArray()!; gl.bindVertexArray(this.vao); this.buf = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW); let off = 0; for (const [n, k] of [['aC', 4], ['aW', 3], ['aT', 2], ['aK', 4]] as const) { const l = gl.getAttribLocation(this.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 52, off); off += k * 4; }
    this.svao = gl.createVertexArray()!; gl.bindVertexArray(this.svao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const l = gl.getAttribLocation(this.sky, 'aP'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  }
  /** street place -> what the camera sees: across, up, away */
  static see(c: Cam, [x, y, z]: V3): V3 { const dx = x - c.x, dz = z - c.z, s = Math.sin(c.yaw), k = Math.cos(c.yaw), X = dx * k - dz * s, Z = dx * s + dz * k; return [X, y - c.y - Z * c.pitch, Z]; }
  /** ... and where that is on the glass, 0..1 across and down */
  spot(c: Cam, p: V3): [number, number, number] { const [X, Y, Z] = Set3.see(c, p), V = this.s.view; return [(0.5 + (X * c.f) / LENS.aspect / Z - V[0]) / V[2], (LENS.h - (Y * c.f) / Z - V[1]) / V[3], Z]; }
  private sn = 0; private cs = 1; private at = new Float64Array(28);
  /** one quad into the frame's data: its four corners are worked out once, then written as two triangles */
  private quad(o: number, c: Cam, q: Quad, mir: boolean) {
    const V = this.s.view, d = this.data, A = this.at, uv = q.uv, x = uv ? uv[0] : 0, y = uv ? uv[1] : 0, w = uv ? uv[2] : 1, h = uv ? uv[3] : 1, l = (q.lit ?? 1) * (mir ? 0.62 : 1), r = l * (q.col ? q.col[0] : 1), g = l * (q.col ? q.col[1] : 1), b = l * (q.col ? q.col[2] : 1), a = (q.a ?? 1) * (mir ? 0.42 : 1), near = 0.12, far = 140, lens = c.f / LENS.aspect;
    for (let i = 0; i < 4; i++) { const p = q.p[i], py = mir ? -p[1] : p[1], dx = p[0] - c.x, dz = p[2] - c.z, X = dx * this.cs - dz * this.sn, Z = dx * this.sn + dz * this.cs, Y = py - c.y - Z * c.pitch, k = i * 7; A[k] = ((0.5 * Z + X * lens - V[0] * Z) / V[2]) * 2 - Z; A[k + 1] = Z - ((LENS.h * Z - Y * c.f - V[1] * Z) / V[3]) * 2; A[k + 2] = (Z * (far + near) - 2 * far * near) / (far - near); A[k + 3] = Z; A[k + 4] = p[0]; A[k + 5] = py; A[k + 6] = p[2]; }
    let i = o * 13; for (let j = 0; j < 6; j++) { const v = j === 0 ? 0 : j === 1 || j === 3 ? 1 : j === 2 || j === 5 ? 2 : 3, k = v * 7; d[i] = A[k]; d[i + 1] = A[k + 1]; d[i + 2] = A[k + 2]; d[i + 3] = A[k + 3]; d[i + 4] = A[k + 4]; d[i + 5] = A[k + 5]; d[i + 6] = A[k + 6]; d[i + 7] = v & 1 ? x + w : x; d[i + 8] = v < 2 ? y + h : y; d[i + 9] = r; d[i + 10] = g; d[i + 11] = b; d[i + 12] = a; i += 13; }
  }
  /** gap: a stretch of the left side without houses (a side street), from, to */
  draw(to: Target, old: boolean, c: Cam, items: Quad[], gap?: [number, number]) {
    this.sn = Math.sin(c.yaw); this.cs = Math.cos(c.yaw); const s = this.s, gl = s.gl, paint = old ? s.T.p58 : s.T.p26; gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.disable(gl.BLEND); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.sky); s.tex(this.L.suT, 0, paint); gl.uniform4fv(this.L.suV, s.view); gl.uniform3f(this.L.suL, c.yaw, c.pitch, c.f); gl.bindVertexArray(this.svao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.useProgram(this.p); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); const far = old ? [0.07, 0.13, 0.13] : [0.10, 0.14, 0.16]; gl.uniform3f(this.L.uFar, far[0], far[1], far[2]);
    // walls and road, in strips, so that nothing big is cut badly behind the lens
    const A = Math.floor((c.z - 26) / 6) * 6, E = A + 108, W: Quad[] = [], R: Quad[] = []; for (let z = A; z < E; z += 6) { const wall = (x: number): Quad => ({ p: [[x, 0, z], [x, 0, z + 6], [x, 13, z], [x, 13, z + 6]], tex: '' }); if (!gap || z + 6 <= gap[0] || z >= gap[1]) W.push(wall(WALL_L)); else R.push({ p: [[-40, 0, z], [WALL_L, 0, z], [-40, 0, z + 6], [WALL_L, 0, z + 6]], tex: '' }); W.push(wall(WALL_R)); R.push({ p: [[WALL_L, 0, z], [WALL_R, 0, z], [WALL_L, 0, z + 6], [WALL_R, 0, z + 6]], tex: '' }); }
    // everything is worked out first and handed over once; then drawn piece by piece
    const z = (q: Quad) => (q.of ? (q.of[0] - c.x) * this.sn + (q.of[2] - c.z) * this.cs - (q.turn ?? 0) * 1e-4 : ((q.p[0][0] + q.p[1][0]) / 2 - c.x) * this.sn + ((q.p[0][2] + q.p[1][2]) / 2 - c.z) * this.cs), order = items.map((q) => ({ q, z: z(q) })).filter((e) => e.q.of || e.z > -14).sort((a, b) => (a.q.last ? 1 : 0) - (b.q.last ? 1 : 0) || b.z - a.z), shows = (q: Quad) => { for (const p of q.p) if ((p[0] - c.x) * this.sn + (p[2] - c.z) * this.cs > 0.12) return true; return false; };
    type Piece = { from: number; n: number; tex: WebGLTexture; mode: number }; let n = 0; const ground: Piece[] = [], wet: Piece[] = [], stands: Piece[] = [], add = (to: Piece[], q: Quad, mode: number, tex: WebGLTexture, mir: boolean) => { if (n >= 1500 || !shows(q)) return; this.quad(n * 6, c, q, mir); const l = to[to.length - 1]; if (l && l.tex === tex && l.mode === mode && l.from + l.n === n) l.n++; else to.push({ from: n, n: 1, tex, mode }); n++; };
    for (const q of R) add(ground, q, 2, paint, false); for (const q of W) add(ground, q, 1, paint, false); for (const { q } of order) if (q.wet) add(wet, q, 0, s.T[q.tex], true); for (const { q } of order) add(stands, q, 0, s.T[q.tex], false);
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data, 0, n * 78); const show = (P: Piece[]) => { for (const k of P) { s.tex(this.L.uT, 0, k.tex); gl.uniform1i(this.L.uMode, k.mode); gl.drawArrays(gl.TRIANGLES, k.from * 6, k.n * 6); } };
    show(ground); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); show(wet); gl.enable(gl.DEPTH_TEST); show(stands); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  }
}
/** a card that stands on the road and faces the camera: its foot at p, so wide, so high */
export const card = (c: Cam, p: V3, w: number, h: number, tex: string, uv?: Quad['uv'], more: Partial<Quad> = {}): Quad => { const k = Math.cos(c.yaw) * w * 0.5, s = -Math.sin(c.yaw) * w * 0.5; return { p: [[p[0] - k, p[1], p[2] - s], [p[0] + k, p[1], p[2] + s], [p[0] - k, p[1] + h, p[2] - s], [p[0] + k, p[1] + h, p[2] + s]], tex, uv, wet: true, ...more }; };
/** a block, or a part of one: from (x0, y0, z0) to (x1, y1, z1), plain flat colours, each side a little different */
export const block = (a: V3, b: V3, col: [number, number, number], lit = 1): Quad[] => { const [x, y, z] = a, [X, Y, Z] = b, q = (p: Quad['p'], l: number): Quad => ({ p, tex: 'flat', col, lit: l * lit, wet: true }); return [q([[x, y, Z], [x, y, z], [x, Y, Z], [x, Y, z]], 0.8), q([[X, y, z], [X, y, Z], [X, Y, z], [X, Y, Z]], 0.8), q([[x, y, z], [X, y, z], [x, Y, z], [X, Y, z]], 1), q([[X, y, Z], [x, y, Z], [X, Y, Z], [x, Y, Z]], 0.7), q([[x, Y, z], [X, Y, z], [x, Y, Z], [X, Y, Z]], 0.55), q([[x, y, z], [X, y, z], [x, y, Z], [X, y, Z]], 0.3)]; };
/** quads made for a thing whose front stands at z = 0 and looks down the street (towards -z), put at (x, z) and turned so that it heads for (dx, dz) */
export const turned = (Q: Quad[], x: number, z: number, dx: number, dz: number): Quad[] => { const at = ([a, y, b]: V3): V3 => [x - a * dz - b * dx, y, z + a * dx - b * dz]; return Q.map((q) => ({ ...q, p: q.p.map(at) as Quad['p'], ...(q.of ? { of: at(q.of) } : {}) })); };

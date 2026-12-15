/**
 * prototype-feel: what a room that opts in (engine.feel) gets instead of the lamp. Loaded by that room as it approaches, never on
 * first load (tests/budget.spec.ts); installed once into the engine (engine.setFx), which then recompiles its shader with these
 * additions.
 *  - The warm light: on the person a visitor can call on under the pointer or keyboard focus (the scene's own hover effect is the
 *    lens), ~150 px across, skimming the paint, brighter on the brush strokes that face it (their relief from the painting's own
 *    tone; High tier only), with a short trail as the pointer moves over him.
 *  - The tilt: the room turns 2.5 degrees across and 2 up and down toward the pointer, in perspective (the DOM on the camera layer
 *    turns with it; the shader reads the same turn back), on a ~0.4 s spring.
 *  - Woodcut hatching: the painting's darker tones cut in ink lines (three sets coming in as the tone darkens), never on the people,
 *    an X-ray, the board's lettering or the room's title.
 * The parallax between depths, the glide after the scroll and the dolly out as the iris opens are in the engine's camera.
 */
import { engine, type Fx, type Stage } from './engine';
import { rendererOf, software } from './tier';
import { spring, step } from './spring';

const decl = `uniform float uFeel, uRelief; uniform vec4 uLight; uniform vec4 uTrail[8]; uniform vec2 uTex; uniform mat3 uTilt; uniform vec4 uNoHatch[2];
const vec3 INK = vec3(.086, .125, .11), WARM = vec3(1., .84, .58);
float lum(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
// woodcut hatching in the painting's own px (it stays on the painting as the camera moves): up to three sets of lines, each coming in
// as the tone darkens, their width swelling with it; a slow wobble so they are cut, not ruled
float hatch(vec2 p, float tone) {
  float aa = .75 * length(fwidth(p)), cov = 0.;
  vec2 D[3] = vec2[3](vec2(.8, .6), vec2(.6, -.8), vec2(1., .05));
  float T[3] = float[3](.56, .7, .82);
  for (int i = 0; i < 3; i++) {
    float w = clamp((tone - T[i]) * 3.2, 0., 1.); if (w <= 0.) continue;
    float sp = 6.5 - float(i) * .7, q = dot(p, D[i]) + 1.4 * sin(dot(p, D[(i + 1) % 3]) * .045 + float(i) * 2.1), d = abs(fract(q / sp) - .5) * sp;
    cov = max(cov, 1. - smoothstep(w * 1.15 - aa, w * 1.15 + aa, d));
  }
  return cov;
}`;
// tilted: where this screen px falls on the stage
const uv = `if (uFeel > .5) { vec3 q = uTilt * vec3(s0 * uStage, 1.); s0 = q.xy / q.z / uStage; }`;
const col = `if (uFeel > .5) {
    float spa = sp.a * uHasSpr * (1. - fo.a * uHasFore);
    float keep = 1.; for (int i = 0; i < 2; i++) { vec4 r = uNoHatch[i]; if (r.z > r.x && iu.x > r.x && iu.x < r.z && iu.y > r.y && iu.y < r.w) keep = 0.; }
    col = mix(col, INK, hatch(iu * uTex, 1. - lum(col)) * .3 * keep * (1. - spa));
    vec2 tx = 4. / uTex; float k = 2.2 * uRelief;
    vec3 n = normalize(vec3((lum(texture(tFront, iu - vec2(tx.x, 0.)).rgb) - lum(texture(tFront, iu + vec2(tx.x, 0.)).rgb)) * k,
                            (lum(texture(tFront, iu - vec2(0., tx.y)).rgb) - lum(texture(tFront, iu + vec2(0., tx.y)).rgb)) * k, 1.));
    vec2 p = s0 * uStage, dl = uLight.xy * uStage - p; vec3 L = normalize(vec3(dl, 70.));
    float I = uLight.w * exp(-dot(dl, dl) / (uLight.z * uLight.z)), relief = max(0., dot(n, L)) - L.z;
    float tr = 0.; for (int i = 0; i < 8; i++) { vec2 e = uTrail[i].xy * uStage - p; tr += uTrail[i].w * exp(-dot(e, e) / (uTrail[i].z * uTrail[i].z)); }
    float glow = I * (.16 + .5 * clamp(relief, -.2, .4)) + min(tr, 1.) * .07;
    col *= 1. + WARM * glow * (1. + .6 * spa) * 1.1 - vec3(0., .02, .05) * glow; // (warm: the light multiplies the paint, never whitens it)
  } else `;

const lit = { x: spring(0, 260, 1), y: spring(0, 260, 1), a: spring(0, 60, 1) }, tiltS = { x: spring(0, 121, 1), y: spring(0, 121, 1) };
let trail: { x: number; y: number; t: number; s: number }[] = [];
const noHatch = new WeakMap<object, number[]>();
// (a software renderer, as on CI or a machine without a GPU, draws the light, trail and hatching per pixel far too slowly: there the
// room stays as on main, untilted, since the painting would not turn with its buttons)
let sw: boolean | null = null; const soft = () => (sw ??= !!engine.gl && software(rendererOf(engine.gl)));

const fx: Fx = {
  glsl: { decl, uv, col },
  uniforms: { uFeel: { value: 0 }, uRelief: { value: 0 }, uLight: { value: [0, 0, 150, 0] }, uTrail: { value: new Array<number>(32).fill(0) }, uTex: { value: [1, 1] },
    uTilt: { value: [1, 0, 0, 0, 1, 0, 0, 0, 1] }, uNoHatch: { value: new Array<number>(8).fill(0) } }, // (plain arrays: ogl sets an array uniform only from an Array)
  t: [0, 0],
  step(dt) {
    // the warm light is the people's hover effect (the lens is the scene's): it comes up on the person under the pointer or keyboard
    // focus, and nowhere else; the two never overlap
    const now = performance.now() / 1000, lp = engine.lamp, p = engine.person, r = p?.isConnected ? p.getBoundingClientRect() : null;
    const tx = r ? r.left + r.width / 2 : lit.x.target, ty = r ? r.top + r.height * 0.4 : lit.y.target, on = !!r;
    if (lit.a.x < 0.02) { lit.x.x = tx; lit.y.x = ty; lit.x.v = lit.y.v = 0; } // (it comes on where he is, never sweeping in from the last place)
    lit.x.target = tx; lit.y.target = ty; lit.a.target = on ? 1 : 0; step(lit.x, dt); step(lit.y, dt); step(lit.a, dt);
    const last = trail.at(-1); if (on && lp.on && (!last || Math.hypot(last.x - lp.x, last.y - lp.y) > 26)) trail.push({ x: lp.x, y: lp.y, t: now, s: 0.5 });
    if (trail.length && now - trail[0].t > 0.6) trail = trail.filter((q) => now - q.t < 0.6);
    // the room turns a little toward the pointer wherever it is (motion, not a hover effect)
    tiltS.x.target = lp.on ? Math.max(-0.5, Math.min(0.5, lp.x / innerWidth - 0.5)) : 0; tiltS.y.target = lp.on ? Math.max(-0.5, Math.min(0.5, lp.y / innerHeight - 0.5)) : 0;
    step(tiltS.x, dt); step(tiltS.y, dt); fx.t = [tiltS.x.x * 2, tiltS.y.x * 2];
  },
  tilt(s, tx, ty) {
    s.tiltInv = null; if (soft() || (Math.abs(tx) < 1e-4 && Math.abs(ty) < 1e-4)) return '';
    const W = s.rect.width, H = s.rect.height, P = new DOMMatrix(); P.m34 = -1 / 1400;
    const T = new DOMMatrix().translate(W / 2, H / 2).multiply(P).rotate(-ty * 2, tx * 2.5, 0).scale(1.03, 1.03).translate(-W / 2, -H / 2);
    // (its inverse in the plane: screen px back to stage px, as a 3x3 homography)
    const a = T.m11, b = T.m21, c = T.m41, d = T.m12, e = T.m22, f = T.m42, g = T.m14, h = T.m24, i = T.m44;
    const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
    s.tiltInv = [A / det, -(b * i - c * h) / det, (b * f - c * e) / det, B / det, (a * i - c * g) / det, -(a * f - c * d) / det, C / det, -(a * h - b * g) / det, (a * e - b * d) / det];
    return T.toString();
  },
  draw(s, r, u, on) {
    on = on && !soft(); u.uFeel.value = on ? 1 : 0; if (!on) return;
    const now = performance.now() / 1000, tr = u.uTrail.value as number[], [W, H] = s.vr.size; tr.fill(0);
    const motion = engine.feelMotion.has(s.scene); u.uRelief.value = engine.tier === 'high' && motion ? 1 : 0; u.uTex.value = [W, H];
    u.uLight.value = [(lit.x.x - r.left) / r.width, (lit.y.x - r.top) / r.height, 150, lit.a.x * 0.9];
    trail.slice(-8).forEach((p, i) => { const age = (now - p.t) / 0.6; tr.splice(i * 4, 4, (p.x - r.left) / r.width, (p.y - r.top) / r.height, 95, p.s * Math.max(0, 1 - age) ** 2); });
    const m = s.tiltInv; u.uTilt.value = m ? [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]] : [1, 0, 0, 0, 1, 0, 0, 0, 1]; // (column-major)
    // (no woodcut lines over the board's lettering or the room's title: their quads, image 0..1)
    let nh = noHatch.get(s.vr); if (!nh) { nh = new Array<number>(8).fill(0); const q0 = nh;
      (['board', 'title'] as const).forEach((n, i) => { const q = s.vr.anchors[n] as number[][] | undefined; if (!q?.length) return; const xs = q.map((p) => p[0] / W), ys = q.map((p) => p[1] / H);
        q0.splice(i * 4, 4, Math.min(...xs) - 0.004, Math.min(...ys) - 0.006, Math.max(...xs) + 0.004, Math.max(...ys) + 0.006); }); noHatch.set(s.vr, nh); }
    u.uNoHatch.value = motion ? nh : FULL; // (the woodcut hatching only in the room that tries the feel: elsewhere one quad covers the image)
  },
};

const FULL = [-1, -1, 2, 2, 0, 0, 0, 0];
let on = false;
/** Opt room `scene` in (and install the feel into the engine, once). */
export function install(scene: string) {
  engine.feel.add(scene); document.querySelector<HTMLElement>(`[data-stage="${scene}"]`)?.setAttribute('data-feel', '');
  if (on) return; on = true; engine.setFx(fx);
}
export const uninstall = (scene: string) => { engine.feel.delete(scene); document.querySelector<HTMLElement>(`[data-stage="${scene}"]`)?.removeAttribute('data-feel'); };

/** Where the warm light is in a room's painter px (as its painter draws: stage px before the front camera), how strong (a) and the
 *  camera's zoom (z: painter px per screen px is 1/z); null when the room has no light up. */
export function litIn(scene: string): { x: number; y: number; a: number; z: number } | null {
  const s = engine.stages.find((t) => t.scene === scene) as Stage | undefined; if (!s || !engine.feel.has(scene) || lit.a.x < 0.02) return null;
  const [X, Y] = engine.untilt(s, lit.x.x, lit.y.x), [fx0, fy0, iz] = s.cam.c.front, Z = 1 / iz, r = s.rect;
  return { x: (X - r.width * (0.5 - fx0 * Z)) / Z, y: (Y - r.height * (0.5 - fy0 * Z)) / Z, a: lit.a.x, z: Z };
}

/**
 * One fixed WebGL canvas draws every visible scene into its stage's rectangle.
 * Paintings come from public/scenes/<scene>/manifest.json, so commissioned art replaces the placeholders without code changes.
 * The DOM stays the source of truth: text, buttons, tags and the static <picture> fallback (no JS, Lite, reduced motion).
 */
import type { Renderer, Program, Mesh, Texture } from 'ogl';
import { spring, step } from './spring';
import { type Tier, type Rung, Governor, tierOf, override, hints, fromHints, rendererOf, software } from './tier';
import { drawStreet, fading, prepare, slideOf, STOPS, BUSY, type Painted } from './street';
import { visit, listen } from './visit';
import { log as rooms, landed, people } from './rooms';
import { manifest } from './manifests';

/** Screens of scroll once the stop is on screen: the end of the tram ride, the arrival (tram stops, the Investigator walks to the door),
 *  then the iris opening on the door (globals.css: .panel margin, scroll-margin; Room focusRoom). */
const RIDE = 0.2, ARRIVE = 0.7, IRIS = 0.6;

type Src = Record<string, string>;
type Layer = { id: string; depth: number; src: Src; still?: boolean }; // still: only for the still views (the cast WebGL animates itself)
// figures: painted cut-outs by role (FIGURE_BRIEF.md), paths relative to the scene folder; painters get them as anchors.figures
// reveal: Story 2, the same place in Mumbai today, under the page the 1950s scene turns over (Then / Now; empty until a room has its
// Story 2); objects: the room's key areas (boxes, image px): the phone band centres on them
export type Variant = { size: [number, number]; crop: [number, number, number, number]; surface: Layer[]; reveal: Layer[]; objects: { id: string; box: number[] }[]; anchors: Record<string, unknown>; figures?: Record<string, { src: string; frames?: number; foot?: [number, number]; face?: number }> };
export type Manifest = { scene: string; variants: { desktop: Variant; phone: Variant } };
export type Mapper = { p: (pt: number[]) => [number, number]; k: number; w: number; h: number };
export type Painter = (surface: CanvasRenderingContext2D, reveal: CanvasRenderingContext2D, m: Mapper, dt: number, anchors: Record<string, unknown>) => void;

const VERT = `#version 300 es
in vec2 position; in vec2 uv; out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D tFar, tMid, tFront, tFore, tRev, tSprS, tSprR;
uniform vec4 uMap, uFlip; uniform vec2 uStage; uniform float uHasMid, uHasSpr, uHasFore, uPaint, uT;
// camera per depth: xy = the image point at the stage's centre (0..1 of the stage), z = 1 / zoom
uniform vec3 uCFar, uCMid, uCFront, uCFore;
//<decl>
// the room paints itself in as the iris opens: brush strokes (rows of dragged strokes at a slant, each with a ragged end) over a
// plain two-tone underpainting; no textures. uPaint 0 = underpainting, 1 = finished.
float painted(vec2 p) {
  vec2 q = mat2(.89, -.45, .45, .89) * p, cell = vec2(230., 44.); q.x += floor(q.y / cell.y) * 97.;
  vec2 id = floor(q / cell), f = fract(q / cell); float h = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);
  float t = clamp((uPaint * 1.35 - h * .9) * 2.6, 0., 1.), rag = .07 * sin(f.y * 23. + h * 40.) + .04 * sin(f.y * 61. + h * 9.);
  return step(f.x + rag, t * 1.12);
}
// the page turn's helpers (stage px): a point of the front layer, whether a point is on the page, the page's paper back there
vec2 frontUv(vec2 q) { return uMap.xy + (uCFront.xy + (q / uStage - .5) * uCFront.z) * uMap.zw; }
bool onPage(vec2 q) { return q.x >= 0. && q.y >= 0. && q.x <= uStage.x && q.y <= uStage.y; }
vec3 paperBack(vec2 q) { vec3 PAPER = vec3(.925, .893, .80); float l = dot(texture(tFront, frontUv(q)).rgb, vec3(.33)); return PAPER * mix(1., .82 + .18 * l, .55); }
void main() {
  vec2 s0 = vec2(vUv.x, 1. - vUv.y);
  //<uv>
  vec2 s = uCFront.xy + (s0 - .5) * uCFront.z, iu = uMap.xy + s * uMap.zw;
  vec3 col = texture(tFar, uMap.xy + (uCFar.xy + (s0 - .5) * uCFar.z) * uMap.zw).rgb;
  vec4 m = texture(tMid, uMap.xy + (uCMid.xy + (s0 - .5) * uCMid.z) * uMap.zw); col = mix(col, m.rgb, m.a * uHasMid);
  vec4 f = texture(tFront, iu); col = mix(col, f.rgb, f.a);
  // the living sprites are drawn through the camera already (screen space: crisp at any push-in)
  vec4 sp = texture(tSprS, s0); col = mix(col, sp.rgb, sp.a * uHasSpr);
  vec4 fo = texture(tFore, uMap.xy + (uCFore.xy + (s0 - .5) * uCFore.z) * uMap.zw); col = mix(col, fo.rgb, fo.a * uHasFore); // props nearest the camera
  // Then / Now: the 1950s scene turns over like a printed comic page, from its lower-right corner, onto Mumbai today underneath.
  // A cylinder curl (radius uFlip.y px) whose fold line crosses the stage along n as uFlip.x goes 0..1: past the fold, today shows
  // (in the curl's shadow); on the curl, the page's paper back (the print showing through faintly), shaded round the cylinder; the
  // flap folded back lies on the page, paper side up, with a soft shadow beyond its edge. uFlip.z: 1 = a page is turning or turned.
  if (uFlip.z > .5) {
    vec2 P = s0 * uStage, n = normalize(vec2(1., .62)); float R = uFlip.y, d1 = dot(uStage, n);
    float L = mix(d1 + 2., -R * 1.1, clamp(uFlip.x, 0., 1.)), x = dot(P, n) - L;
    vec3 rv = texture(tRev, iu).rgb; vec4 sr = texture(tSprR, s0); rv = mix(rv, sr.rgb, sr.a * uHasSpr);
    if (x > R) col = rv * (1. - .38 * exp(-(x - R) / (R * .9)));
    else if (x > 0.) {
      float a = asin(clamp(x / R, 0., 1.)); vec2 qb = P + n * ((3.14159 - a) * R - x), qf = P + n * (a * R - x);
      if (onPage(qb)) col = paperBack(qb) * (.72 + .28 * cos(a));
      else if (onPage(qf)) col = texture(tFront, frontUv(qf)).rgb * (.6 + .4 * cos(a));
      else col = rv * .66;
    } else {
      vec2 qb = P + n * (3.14159 * R - 2. * x);
      if (onPage(qb)) col = paperBack(qb) * (.9 + .1 * smoothstep(0., R * 2., -x));
      else { vec2 e = qb - clamp(qb, vec2(0.), uStage); col *= 1. - .28 * exp(-length(e) / (R * .35)); }
    }
  }
  //<col>
  if (uPaint < 1.) { float l = dot(col, vec3(.299, .587, .114)); vec3 under = mix(vec3(.086, .2, .216), vec3(.55, .6, .53), step(.42, l)); col = mix(under, col, painted(s0 * uStage)); }
  o = vec4(col, 1.);
}`;

const loadEl = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => i.decode().then(() => ok(i), () => ok(i)); i.onerror = no; i.src = src; });
// decoded off the main thread, unpremultiplied and as stored, so the texture upload never decodes again on the main thread
const loadImg = (src: string): Promise<ImageBitmap | HTMLImageElement> => typeof createImageBitmap === 'function'
  ? fetch(src).then((r) => r.blob()).then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).catch(() => loadEl(src))
  : loadEl(src);
/** Wait for an idle moment (or 200 ms at most), so a scene's preparation never lands in one long task. */
const idle = () => new Promise<void>((ok) => { if ('requestIdleCallback' in window) requestIdleCallback(() => ok(), { timeout: 200 }); else setTimeout(ok, 16); });
const blank = () => { const c = document.createElement('canvas'); c.width = c.height = 2; return c; };

/** prototype-feel (lib/feel): its shader additions and uniforms; the tilt now (-0.5..0.5 each way, toward the pointer); each frame's
 *  step, the stage's tilt as CSS (setting its tiltInv), and its uniforms for a draw (`on`: this room has the warm light). */
export type Fx = { glsl: { decl: string; uv: string; col: string }; uniforms: Record<string, { value: unknown }>; t: [number, number];
  step(dt: number): void; tilt(s: Stage, tx: number, ty: number): string; draw(s: Stage, r: DOMRect, u: Record<string, { value: unknown }>, on: boolean): void };
export class Stage {
  el: HTMLElement; section: HTMLElement; scene: string; manifest?: Manifest;
  v: 'desktop' | 'phone' = 'desktop'; vr!: Variant; loaded = false; loading = false; near = false; gen = 0;
  tex: { far?: Texture; mid?: Texture; front?: Texture; fore?: Texture; rev?: Texture; sprS?: Texture; sprR?: Texture } = {};
  /** camera: dolly and orbit follow scroll through the room; push is an event's push-in toward ev (0..1 of the stage); shot is a
   *  living room's scene framed close (0..1 of the way to `shotZ` times closer, centred on shotAt), held until released */
  cam = { dolly: spring(0, 40, 1), orbit: spring(0, 40, 1), push: spring(0, 160, 0.75), ev: [0.5, 0.5] as [number, number], until: 0,
    arr: spring(1, 16, 1), // (prototype-feel: the dolly out as the iris opens: 0 in close at the door, 1 the room as framed)
    shot: spring(0, 9, 1), shotAt: [0.5, 0.5] as [number, number], shotZ: 1, c: { far: [0.5, 0.5, 1], mid: [0.5, 0.5, 1], front: [0.5, 0.5, 1], fore: [0.5, 0.5, 1] } as Record<'far' | 'mid' | 'front' | 'fore', number[]>, css: '' };
  camEl: HTMLElement | null = null;
  /** prototype-feel: screen px (in the stage) to stage px through the tilt (row-major 3x3), or null when untilted */
  tiltInv: number[] | null = null;
  map: Mapper = { p: () => [0, 0], k: 1, w: 1, h: 1 }; uMap = [0, 0, 1, 1];
  spr?: { s: HTMLCanvasElement; r: HTMLCanvasElement; sx: CanvasRenderingContext2D; rx: CanvasRenderingContext2D; dpr: number };
  rect = new DOMRect(); panel: HTMLElement | null; band = '';
  /** Story 2 drawn without WebGL (Still tier, reduced motion): its pictures inside a clipped circle (components/Painting NowStill) */
  nowEl: HTMLElement | null = null;
  /** the tram's stop before a case: iris 0..1 (1 = open), the street's last drawn state */
  iris = -1; arrive = -1; streetKey = ''; reached = ''; /** its painter has drawn once */ warm = false;
  /** the ride and the arrival as drawn: they glide toward where the scroll puts them (follow), never jump; when last drawn (s) */
  rideS = { x: 0, v: 0 }; arrS = { x: 0, v: 0 }; drawn = -1;
  /** the manifest comes with the page for the intro; a room's is fetched before its scene first loads (its stop needs none) */
  constructor(el: HTMLElement, manifest?: Manifest) { this.el = el; this.section = el.closest('section')!; this.scene = el.dataset.stage!; this.manifest = manifest; this.panel = this.section.querySelector<HTMLElement>(':scope > .panel'); this.camEl = el.querySelector<HTMLElement>(':scope > .cam'); this.nowEl = el.querySelector<HTMLElement>('.now-still'); }
}

class Engine {
  street?: HTMLCanvasElement; streetX?: CanvasRenderingContext2D; painted = new Map<string, Painted>(); prepares: string[] = [];
  stages: Stage[] = []; painters = new Map<string, Painter>(); osRm = false;
  tier: Tier = 'lite'; rm = false; started = false;
  /** WebGL waits for the visitor's first interaction (WAKE): until then every stage shows its painting, as the Still tier draws it */
  woke = false; gpuWaiters = new Set<() => void>();
  renderer?: Renderer; gl?: WebGL2RenderingContext; mesh?: Mesh; program?: Program; empty?: Texture;
  canvas?: HTMLCanvasElement; lamp = { x: -1e4, y: -1e4, on: false, touch: false };
  /** rooms where a cast scene plays */
  hush = new Set<string>();
  /** a person a visitor can call on (or the Investigator) under the pointer or keyboard focus: the warm light is his (lib/feel) */
  person: HTMLElement | null = null;
  /**
   * Then / Now per room: 0 = 1950s Bombay, 1 = Mumbai today (Story 2). A flip is a page turn (~1.05 s: eased in, out, and the curl
   * flattening as the page lands); a drag of the page corner sets the page where the pointer is (`drag`) and, let go, completes it or
   * snaps it back from there. Rooms keep their side while the visitor stays on the page; every room starts in the 1950s.
   */
  flips = new Map<string, { to: 0 | 1; from: number; t0: number; p: number; drag: number | null }>();
  scrollV = spring(0, 60, 1); px = spring(0, 40, 1); py = spring(0, 40, 1); lastY = 0; last = 0; glDirty = true; drawnAsked = false;
  /** prototype-feel: the rooms that opt in, and lib/feel once one loads it (the warm light, the tilt, the hatching; never on first load) */
  feel = new Set<string>(); fx?: Fx;
  /** two-stories: every room has the people's warm light; the prototype's motion (the glide, the tilt, the dolly-out) and its hatching stay in BharatTerminal */
  feelMotion = new Set(['bharatterminal']);
  setFx(fx: Fx) {
    this.fx = fx; if (!this.gl || !this.mesh) return;
    if (software(rendererOf(this.gl))) { Object.assign(this.program!.uniforms, fx.uniforms); return; } const old = this.program!.uniforms; this.program = this.prog(); // (a software renderer never gets the feel's shader: no recompile)
    for (const k in old) if (this.program.uniforms[k]) this.program.uniforms[k].value = old[k].value; this.mesh.program = this.program;
  }
  manual = false; phone = typeof window !== 'undefined' ? matchMedia('(max-aspect-ratio: 1/1)') : null; frames: number[] = []; listeners = new Set<(t: Tier) => void>();
  /** every automatic change of the frame-rate rung (lib/tier Governor), with its reason (also logged to the console) */
  steps: { from: Rung; to: Rung; reason: string; at: number }[] = [];
  gov = new Governor((from, to, reason) => { this.steps.push({ from, to, reason, at: performance.now() }); console.info(`[effects] ${from} -> ${to}: ${reason}`); if (tierOf(to) !== this.tier) this.setTier(tierOf(to), this.manual); this.rate(); });
  private rate() { document.documentElement.dataset.rate = { high: 'display', mid60: '60', mid30: '30', lite: 'still' }[this.gov.rung]; }
  /** Until then (ms) the frame rate is not judged: something is loading, or a room is being entered (`stall` moves it on). */
  private calmAt = 0;
  stall(ms = 1500) { this.calmAt = Math.max(this.calmAt, performance.now() + ms); }

  setPainter(scene: string, p: Painter | null) { if (p) this.painters.set(scene, p); else this.painters.delete(scene); }
  /** Whether a room has its Story 2 (its manifest names one). */
  flipOf(scene: string) { let f = this.flips.get(scene); if (!f) { f = { to: 0, from: 0, t0: -1e9, p: 0, drag: null }; this.flips.set(scene, f); } return f; }
  /** Which side a room shows (the side it is turning to). */
  isNow(scene: string) { return this.flipOf(scene).to === 1; }
  /** How far the page is turned, 0..1 (painters draw the live people of whichever side shows: both only while it turns). */
  turned(scene: string) { return this.flipOf(scene).p; }
  // (turning it, by the watch, the corner or a drag: components/ThenNow, its own chunk)
  /** The page's turn this frame: eased in and out over ~1.05 s, by distance (a drag let go part way takes the rest of the time). */
  flipStep(scene: string) {
    const f = this.flipOf(scene); if (f.drag !== null) return f.p;
    const span = Math.abs(f.to - f.from), dur = 1050 * Math.max(0.35, span), t = this.rm || this.tier === 'lite' ? 1 : Math.min(1, (performance.now() - f.t0) / dur);
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; f.p = f.from + (f.to - f.from) * e; return f.p;
  }
  private get filmOn() { return document.documentElement.classList.contains('film'); }
  onTier(cb: (t: Tier) => void) { this.listeners.add(cb); cb(this.tier); return () => this.listeners.delete(cb); }

  start(canvas: HTMLCanvasElement, manifests: Manifest[]) {
    if (this.started) return; this.started = true; this.canvas = canvas; listen();
    const mq = matchMedia('(prefers-reduced-motion: reduce)'); this.osRm = mq.matches;
    mq.addEventListener('change', (e) => { this.osRm = e.matches; this.apply(); });
    for (const el of document.querySelectorAll<HTMLElement>('[data-stage]')) this.stages.push(new Stage(el, manifests.find((x) => x.scene === el.dataset.stage)));
    const io = new IntersectionObserver((es) => es.forEach((e) => { const s = this.stages.find((x) => x.el === e.target); if (s) { s.near = e.isIntersecting; if (s.near) this.load(s); } }), { rootMargin: '100% 0px' }); // prepare the next scene a screen early
    this.stages.forEach((s) => io.observe(s.el));
    // the page brings the intro's manifest; the rooms' are fetched in idle time (or first by their scene's load)
    idle().then(() => this.stages.forEach((s) => { if (!s.manifest) manifest(s.scene).then((m) => { s.manifest = m; }, () => {}); }));
    const personOf = (t: EventTarget | null) => (t as Element | null)?.closest?.<HTMLElement>('[data-person]') ?? null;
    addEventListener('focusin', (e) => { const p = personOf(e.target); this.person = p && p.matches(':focus-visible') ? p : this.lamp.on ? this.person : null; });
    addEventListener('focusout', () => { if (this.person && !this.person.matches(':hover')) this.person = null; });
    addEventListener('pointermove', (e) => { const touch = e.pointerType === 'touch'; this.lamp = { x: e.clientX, y: e.clientY, on: !touch, touch };
      if (!touch) { const p = personOf(e.target); if (p || !(document.activeElement as HTMLElement | null)?.matches?.('[data-person]:focus-visible')) this.person = p; }
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { this.lamp.on = false; });
    // Auto never goes above Reduced when the OS asks for reduced motion; a tier the visitor picks is honoured
    const o = override(), t = fromHints(hints()); this.setTier(o ?? (this.osRm && t === 'high' ? 'mid' : t), !!o);
    // the page opens on its paintings; the first scroll, pointer or key makes the WebGL context and the scenes come alive in place
    // Starting WebGL is heavy (a context, a shader, every near scene reloaded for the new tier): it never runs inside the visitor's
    // gesture. A press or tap wakes it only once its click has been delivered (or the gesture was cancelled), and then in a later task,
    // so a first click or tap on a ticket, a link or a button lands and acts whether or not the engine has started.
    let armed = true, held = false;
    const go = () => { if (!armed) return; armed = false; WAKE.forEach((e) => removeEventListener(e, on, true)); GESTURE_END.forEach((e) => removeEventListener(e, end, true)); setTimeout(() => requestAnimationFrame(() => this.wake()), 0); };
    const end = () => { if (held) { held = false; setTimeout(go, 0); } };
    const on = (e: Event) => {
      if (e.type === 'pointerdown' || e.type === 'touchstart') { held = true; setTimeout(() => { if (held) { held = false; go(); } }, 1500); return; } // a long press: wake anyway
      if (held && e.type === 'pointermove' && (e as PointerEvent).pointerType !== 'mouse') return; // a finger moving in its tap
      if (held && e.type === 'pointermove') return; // a mouse held down: still the same click
      go();
    };
    WAKE.forEach((e) => addEventListener(e, on, { capture: true, passive: true }));
    GESTURE_END.forEach((e) => addEventListener(e, end, { capture: false, passive: true }));
    // landed deep (a section URL, a hash) or already scrolled before the engine started: the intro isn't what's on screen, so no wait
    if (scrollY > innerHeight * 0.5) go();
    addEventListener('resize', () => this.resize());
    requestAnimationFrame((t) => { this.last = t; this.frame(t); });
  }

  /** The first interaction: make the context, check its renderer (Auto falls back to Still on software GL), then prepare the near scenes on the GPU. */
  wake() {
    if (this.woke || (this.filmOn && !(window as unknown as { __film?: { opening?: boolean } }).__film?.opening)) return; this.woke = true;
    if (this.tier !== 'lite') this.setTier(this.tier, this.manual);
  }

  /** Run cb once WebGL is drawing (at once if it is). */
  whenGpu(cb: () => void) { if (this.gpu()) cb(); else this.gpuWaiters.add(cb); return () => { this.gpuWaiters.delete(cb); }; }
  private flushGpu() { if (!this.gpu()) return; const w = [...this.gpuWaiters]; this.gpuWaiters.clear(); w.forEach((cb) => cb()); }

  /** The WebGL library (lib/gl, its own chunk), once a level that uses it has asked for it. */
  G?: typeof import('./gl'); private glAsk?: Promise<void>;
  /** The level is decided from the context itself, made without the library: software GL (Auto) or none at all is Still, and the
   *  library is never fetched. Otherwise the page keeps its paintings, as before the first interaction, until the library is in. */
  setTier(t: Tier, manual = true) {
    if (t !== 'lite' && !this.gl && this.woke) {
      const raw = this.context(); if (!raw || (!manual && software(rendererOf(raw)))) t = 'lite';
      else if (this.G) { this.initGL(); if (!this.gl) t = 'lite'; }
      else this.glAsk ??= landed.then(() => import('./gl')).then((G) => { this.G = G; if (this.tier !== 'lite') this.setTier(this.tier, this.manual); },
        () => { this.glAsk = undefined; if (this.tier !== 'lite') this.setTier('lite', this.manual); });
    }
    if (tierOf(this.gov.rung) !== t || this.gov.manual !== manual) this.gov.set(t === 'mid' ? 'mid60' : t, manual); this.rate(); this.stall();
    this.tier = t; this.manual = manual; document.documentElement.dataset.tier = t; document.documentElement.dataset.tierManual = String(manual); document.documentElement.dataset.tierChoice = manual ? t : '';
    // a load still in flight for the old tier is dropped (gen), and the old tier's textures are freed
    this.stages.forEach((s) => { s.gen++; this.free(s); s.loaded = false; s.loading = false; s.spr = undefined; delete s.el.dataset.gl; delete s.el.dataset.loaded; if (s.near) this.load(s); });
    this.apply(); this.listeners.forEach((cb) => cb(t)); this.flushGpu();
  }

  apply() { this.rm = this.osRm && !this.manual; document.documentElement.classList.toggle('rm', this.rm); this.flushGpu(); }
  gpu() { return this.tier !== 'lite' && !this.rm && !!this.gl; }

  /** The program: the shader, with lib/feel's additions once a room has loaded it. */
  prog() {
    // (never on a software renderer: there the feel is off, and its additions, though never run, still slowed every pixel)
    const g = this.gl && !software(rendererOf(this.gl)) ? this.fx?.glsl : undefined, frag = g ? FRAG.replace('//<decl>', g.decl).replace('//<uv>', g.uv).replace('//<col>', g.col) : FRAG;
    return new this.G!.Program(this.gl as never, { vertex: VERT, fragment: frag, uniforms: {
        tFar: { value: this.empty }, tMid: { value: this.empty }, tFront: { value: this.empty }, tFore: { value: this.empty }, tRev: { value: this.empty }, tSprS: { value: this.empty }, tSprR: { value: this.empty },
        uMap: { value: [0, 0, 1, 1] }, uCFar: { value: [0.5, 0.5, 1] }, uCMid: { value: [0.5, 0.5, 1] }, uCFront: { value: [0.5, 0.5, 1] }, uCFore: { value: [0.5, 0.5, 1] }, uFlip: { value: [0, 1, 0, 0] },
        uStage: { value: [1, 1] }, uHasMid: { value: 0 }, uHasSpr: { value: 0 }, uHasFore: { value: 0 }, uPaint: { value: 1 }, uT: { value: 0 }, ...this.fx?.uniforms } });
  }
  /** The canvas's WebGL 2 context, with the attributes the library's Renderer asks for (it is handed this same context). */
  private raw?: WebGL2RenderingContext | null;
  context() {
    if (this.raw === undefined) try { this.raw = this.canvas!.getContext('webgl2', { alpha: false, antialias: false, depth: true, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }); } catch { this.raw = null; }
    return this.raw;
  }
  initGL() {
    const { Renderer, Texture, Mesh, Triangle } = this.G!;
    try {
      this.renderer = new Renderer({ canvas: this.canvas, webgl: 2, alpha: false, antialias: false, powerPreference: 'high-performance' });
      this.gl = this.renderer.gl as unknown as WebGL2RenderingContext;
      this.empty = new Texture(this.gl as never, { image: blank(), generateMipmaps: false });
      this.program = this.prog();
      this.mesh = new Mesh(this.gl as never, { geometry: new Triangle(this.gl as never), program: this.program });
      this.resize();
    } catch { this.gl = undefined; this.renderer = undefined; }
  }

  dpr() { return this.tier === 'high' ? Math.min(devicePixelRatio, 2) : 1; }
  resize() { this.stages.forEach((s) => { s.streetKey = ''; }); if (this.renderer) { this.renderer.dpr = this.dpr(); this.renderer.setSize(innerWidth, innerHeight); } this.stages.forEach((s) => { s.spr = undefined; }); }

  free(s: Stage) { const gl = this.gl; if (gl) for (const t of new Set(Object.values(s.tex))) if (t) gl.deleteTexture(t.texture as unknown as WebGLTexture); s.tex = {}; }

  async load(s: Stage) {
    if (s.loaded || s.loading) return; s.loading = true; const gen = s.gen, live = () => gen === s.gen;
    if (!s.manifest) { try { s.manifest = await manifest(s.scene); } catch (e) { console.error('[engine]', e); s.loading = false; return; } if (!live()) return; }
    const r = s.el.getBoundingClientRect(); s.v = r.width < r.height ? 'phone' : 'desktop'; s.vr = s.manifest.variants[s.v];
    const scale = s.v === 'phone' || this.tier === 'high' ? '2' : '1', url = (src: Src) => `/scenes/${s.scene}/${src[scale] ?? Object.values(src)[0]}`;
    const vr = s.vr, gpu = this.gpu();
    if (vr.figures && !vr.anchors.figures) vr.anchors.figures = Object.fromEntries(Object.entries(vr.figures).map(([k, f]) => [k, { ...f, src: `/scenes/${s.scene}/${f.src}` }]));
    // without WebGL the <picture> shows: decode it now, a screen before the title card, not on its first visible frame
    if (!gpu) s.el.querySelectorAll<HTMLImageElement>('.painting > picture img').forEach((i) => { i.loading = 'eager'; i.decode().catch(() => {}); });
    // fetch and decode everything in parallel; the CPU work below runs one piece per idle moment
    const bins: Layer[][] = [[], [], [], []]; vr.surface.filter((l) => !l.still).forEach((l) => bins[l.depth < 0.5 ? 0 : l.depth < 0.9 ? 1 : l.depth <= 1.05 ? 2 : 3].push(l)); // far, mid, front, fore (props nearest the camera)
    // Story 2 (under the page) with the room, as one layer (its live people are drawn by the room's painter); without WebGL, its pictures
    // (components/Painting NowStill) are given their sources now, never on first load
    const layersP = gpu ? Promise.all([...bins, vr.reveal.filter((l) => !l.still)].map((ls) => Promise.all(ls.map((l) => loadImg(url(l.src)))))) : Promise.resolve([]);
    // (without WebGL Story 2's pictures load on the first turn: the Still tier's visit stays in its budget)
    if (gpu) {
      // surface layers, binned by depth into far / mid / front / fore (each bin composited once); each texture is uploaded in its own idle moment
      const T = this.G!.Texture, gl = this.gl as never, made: Texture[] = [], drop = () => made.forEach((t) => this.gl!.deleteTexture(t.texture as unknown as WebGLTexture));
      const tex = (image: ImageBitmap | HTMLImageElement | HTMLCanvasElement | ImageData) => { const t = new T(gl, { image: image as never, generateMipmaps: false, flipY: false }); t.update(); made.push(t); return t; };
      // a large layer goes up in strips, one per idle moment: a whole 2x layer in one texImage2D blocks the main thread for ~100 ms
      const strips = async (image: ImageBitmap | HTMLCanvasElement): Promise<Texture | null> => {
        const w = image.width, h = image.height; if (typeof createImageBitmap !== 'function' || h <= 600) return tex(image);
        const t = new T(gl, { width: w, height: h, generateMipmaps: false, flipY: false }); t.update(); made.push(t);
        const g = this.gl!, r = (g as unknown as { renderer: { activeTexture(u: number): void; state: { flipY: boolean; premultiplyAlpha: boolean } } }).renderer, n = Math.ceil(h / 400);
        for (let i = 0; i < n; i++) {
          const y = Math.round((i * h) / n), part = await createImageBitmap(image, 0, y, w, Math.round(((i + 1) * h) / n) - y, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
          await idle(); if (!live()) { part.close(); return null; }
          // bind through ogl so its cached texture-unit state stays true, then upload unflipped and unpremultiplied, as tex() does
          r.activeTexture(0); t.bind(); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); r.state.flipY = false; r.state.premultiplyAlpha = false;
          g.texSubImage2D(g.TEXTURE_2D, 0, 0, y, g.RGBA, g.UNSIGNED_BYTE, part); part.close();
        }
        return t;
      };
      const imgs = await layersP, done: (Texture | undefined)[] = [];
      for (const ls of imgs) {
        await idle(); if (!live()) return drop();
        if (!ls.length) { done.push(undefined); continue; }
        if (ls.length === 1) { const t = ls[0] instanceof HTMLImageElement ? tex(ls[0]) : await strips(ls[0]); if (!t) return drop(); done.push(t); continue; }
        const c = document.createElement('canvas'); c.width = ls[0].width; c.height = ls[0].height; const x = c.getContext('2d')!; ls.forEach((i) => x.drawImage(i, 0, 0, c.width, c.height));
        await idle(); if (!live()) return drop(); const t = await strips(c); if (!t) return drop(); done.push(t);
      }
      await idle(); if (!live()) return drop();
      // (the painting stays until the people who stand in it can be drawn: nobody blinks out on the way to the live room)
      if (s.section.dataset.iris !== undefined) { await people(); if (!live()) return drop(); }
      const [far, mid, front, fore, rev] = done;
      s.tex = { far: far ?? front, mid, front: front ?? far, fore, rev };
      s.el.dataset.gl = 'on';
    }
    s.loaded = true; s.loading = false; s.el.dataset.loaded = 'on'; this.layout(s);
  }

  /** Cover-fit the variant's crop into the stage; place DOM attachments (the ticker, signs lettered in HTML). */
  layout(s: Stage) {
    const r = s.el.getBoundingClientRect(), [cx, cy, cw, ch] = s.vr.crop, [W, H] = s.vr.size;
    const k = Math.max(r.width / cw, r.height / ch), ox = cx + cw / 2 - r.width / 2 / k; let oy = cy + ch / 2 - r.height / 2 / k;
    // the top safe area: no painted sign or heading under the navbar. A cover-fit that crops the top (a window wider than the painting)
    // slides down just enough to keep every sign the bar spans below it, never past the painting's top
    const signs = s.vr.anchors.signs as number[][][] | undefined, bar = navBox();
    if (signs?.length && bar) {
      const x0 = bar.left - r.left, x1 = bar.right - r.left, safe = bar.height + SAFE_GAP;
      let top = Infinity; for (const q of signs) { const sx = q.map((p) => (p[0] - ox) * k); if (Math.max(...sx) > x0 && Math.min(...sx) < x1) top = Math.min(top, ...q.map((p) => p[1])); }
      if (top < Infinity && (top - oy) * k < safe) oy = Math.max(cy, top - safe / k);
    }
    s.map = { p: (pt) => [(pt[0] - ox) * k, (pt[1] - oy) * k], k, w: r.width, h: r.height };
    s.uMap = [ox / W, oy / H, r.width / k / W, r.height / k / H];
    s.el.style.setProperty('--k', String(k));
    for (const a of s.el.querySelectorAll<HTMLElement>('[data-anchor]')) { const pt = s.vr.anchors[a.dataset.anchor!] as number[] | undefined; if (!pt) continue; const [x, y] = s.map.p(pt); a.hidden = false; if (pt.length > 2) a.style.setProperty('--ar', `${pt[2] * k}px`);
      // kept inside the stage, so a phone crop never cuts it
      const hw = a.offsetWidth / 2 + 8, hh = a.offsetHeight / 2 + 8; a.style.left = `${hw * 2 < r.width ? Math.max(hw, Math.min(r.width - hw, x)) : x}px`; a.style.top = `${hh * 2 < r.height ? Math.max(hh, Math.min(r.height - hh, y)) : y}px`; }
    for (const a of s.el.querySelectorAll<HTMLElement>('[data-anchor-quad]')) { const q = s.vr.anchors[a.dataset.anchorQuad!] as number[][] | undefined; if (q) quad(a, q.map((p) => s.map.p(p))); }
    s.rect = r;
  }

  /** A screen point to the stage's own px (prototype-feel: back through the tilt). */
  untilt(s: Stage, x: number, y: number): [number, number] {
    const r = s.rect, X = x - r.left, Y = y - r.top, m = s.tiltInv; if (!m) return [X, Y];
    const w = m[6] * X + m[7] * Y + m[8]; return [(m[0] * X + m[1] * Y + m[2]) / w, (m[3] * X + m[4] * Y + m[5]) / w];
  }

  frame(t: number) {
    // behind the opening film nothing is drawn (its own art moves without us) until it opens on the street; the time is not judged
    if (this.filmOn && !this.woke) { this.last = t; requestAnimationFrame((t2) => this.frame(t2)); return; }
    if (this.filmOn) this.stall();
    // (the level's own pace: Full motion every frame the display shows, Calmer 60 or an even 30; lib/tier Governor. Not judged while
    // the page is out of sight, before WebGL draws, or while something loads or a room is being entered)
    if (this.stages.some((s) => s.loading)) this.stall();
    if (!this.gov.tick(t, document.hidden || !document.hasFocus() || (this.tier !== 'lite' && !this.gpu()) || performance.now() < this.calmAt)) { requestAnimationFrame((t2) => this.frame(t2)); return; }
    const raw = t - this.last, dt = Math.min(0.064, raw / 1000); this.last = t;
    this.frames.push(t); if (this.frames.length > 6000) this.frames.splice(0, 1000);
    // scroll velocity and pointer drive parallax and light, through springs
    const y = scrollY; this.scrollV.target = Math.max(-3000, Math.min(3000, (y - this.lastY) / Math.max(dt, 1e-3))); this.lastY = y; step(this.scrollV, dt);
    this.px.target = this.lamp.on ? this.lamp.x / innerWidth - 0.5 : 0; this.py.target = this.lamp.on ? this.lamp.y / innerHeight - 0.5 : 0; step(this.px, dt); step(this.py, dt);
    if (this.fx && this.feel.size) this.fx.step(dt);
    const gpu = this.gpu();
    // the canvas is cleared only in a frame that draws on it, or once after the last such frame: a frame that leaves it untouched
    // gives the compositor nothing new (in software GL, as on CI, each touched frame is read back and composited: ~35 ms at 1440)
    let cleared = false; const clear = () => { if (cleared || !gpu || !this.renderer) return; cleared = true; const gl = this.gl!; gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.clearColor(0.765, 0.82, 0.737, 1); gl.clear(gl.COLOR_BUFFER_BIT); };
    for (const s of this.stages) {
      this.bandOf(s);
      const r = s.el.getBoundingClientRect(); if (r.width !== s.rect.width || r.height !== s.rect.height) { if (s.loaded) this.layout(s); } s.rect = r;
      // a case's stop: the tram ride, the arrival, then the iris
      if (s.section.dataset.iris !== undefined) this.stop(s, dt);
      const vis = r.bottom > 0 && r.top < innerHeight; if (!vis || !s.loaded) continue;
      this.camera(s, dt, gpu);
      this.flipIn(s, gpu);
      if (!gpu || !s.tex.front) continue;
      // a case's room behind its closed iris is covered whole by the street (.iris is opaque at --iris 0): neither painted nor drawn
      // through the ride, so its frames carry the street alone (on CI's software GL the hidden room cut the ride to ~4 fps and the
      // arrival's glide, capped per frame, lagged seconds behind the scroll); from 80% of the arrival on it is painted again, hidden,
      // so the iris opens on a room already drawn and on the GPU (J07)
      // (painted once, hidden, as soon as its painter is in: its people's first, cold drawing never lands on the arrival)
      if (s.section.dataset.iris !== undefined && s.iris === 0 && s.arrive < 0.8 && s.warm) continue;
      const p = this.painters.get(s.scene);
      if (p) {
        const dpr = this.dpr();
        if (!s.spr || s.spr.s.width !== Math.round(r.width * dpr)) { const mk = () => { const c = document.createElement('canvas'); c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); return c; }; for (const t of [s.tex.sprS, s.tex.sprR]) if (t) this.gl!.deleteTexture(t.texture as unknown as WebGLTexture); const sc = mk(), rc = mk(); s.spr = { s: sc, r: rc, sx: sc.getContext('2d')!, rx: rc.getContext('2d')!, dpr }; s.tex.sprS = new this.G!.Texture(this.gl as never, { image: sc, generateMipmaps: false, flipY: false }); s.tex.sprR = new this.G!.Texture(this.gl as never, { image: rc, generateMipmaps: false, flipY: false }); }
        // painters draw in stage px; the canvases are the screen, so the front layer's camera is their transform
        const { sx, rx } = s.spr, [fx, fy, iz] = s.cam.c.front, Z = 1 / iz;
        for (const c of [sx, rx]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.setTransform(dpr * Z, 0, 0, dpr * Z, dpr * r.width * (0.5 - fx * Z), dpr * r.height * (0.5 - fy * Z)); }
        // (tests: with window.__feet set, every figure walking on the surface is recorded, feet in stage px; lib/sprites)
        { const t = sx as unknown as { __rec?: string; __inv?: DOMMatrix }; t.__rec = (window as unknown as { __feet?: unknown }).__feet ? s.scene : undefined; if (t.__rec) t.__inv = sx.getTransform().inverse(); }
        p(sx, rx, s.map, dt, s.vr.anchors); s.tex.sprS!.needsUpdate = true; s.warm = true;
        // (Story 2's canvas is uploaded by the painter when it draws there: otherwise a full-screen upload every frame for nothing)
      }
      clear(); this.draw(s, r, !!p);
    }
    if (cleared) this.glDirty = true; else if (this.glDirty) { clear(); this.glDirty = false; }
    requestAnimationFrame((t2) => this.frame(t2));
  }

  /**
   * Phone rooms: as the panel rises, the scene keeps the top 40% of the screen (slid up so its objects stay in view)
   * and the panel is cut at the band's edge, so the scene and the controls beneath it are visible together.
   */
  /** The band's slide `d`, adjusted so that at rest no painted sign sits partly under the navbar: each sign is either clear below
   *  the bar or carried wholly off the top of the screen. Of the slides that allow this, the one nearest `d` (which centres the
   *  case's objects); if none does, `d` itself, so the objects always come first. */
  signSafe(s: Stage, T: number, d: number, max: number) {
    const signs = s.loaded ? (s.vr.anchors.signs as number[][][] | undefined) : undefined, bar = navBox(); if (!signs?.length || !bar) return d;
    const safe = bar.height + SAFE_GAP, spans = signs.map((q) => { const ys = q.map((p) => T + s.map.p(p)[1]); return [Math.min(...ys), Math.max(...ys)]; });
    const ok = (x: number) => spans.every(([t, b]) => t - x >= safe || b - x <= 0);
    if (ok(d)) return d;
    let best = d, gap = Infinity;
    for (const [t, b] of spans) for (const x of [t - safe, b]) if (x >= 0 && x <= max && ok(x) && Math.abs(x - d) < gap) { best = x; gap = Math.abs(x - d); }
    return best;
  }

  bandOf(s: Stage) {
    if (!s.panel) return;
    let tr = '', cut = '', line = '';
    if (this.phone?.matches) {
      const vh = innerHeight, B = Math.round(vh * 0.4), sec = s.section.getBoundingClientRect(), T = Math.min(Math.max(sec.top, 0), sec.bottom - vh);
      const p = s.panel.getBoundingClientRect().top, rel = p - T, t = Math.max(0, Math.min(1, (vh - rel) / (vh - B)));
      if (t > 0 && sec.bottom > 0 && sec.top < vh) {
        // centre the band on the objects (their union), never past the stage's own edges
        let y0 = 0, y1 = vh; if (s.loaded && s.vr.objects.length) { y0 = Infinity; y1 = -Infinity; for (const o of s.vr.objects) { y0 = Math.min(y0, s.map.p(o.box)[1]); y1 = Math.max(y1, s.map.p([0, o.box[1] + o.box[3]])[1]); } }
        const d = t * this.signSafe(s, T, Math.max(0, Math.min(vh - B, (y0 + y1) / 2 - B / 2)), vh - B), edge = T + Math.max(B, rel);
        tr = `translateY(${-d.toFixed(1)}px)`; cut = `inset(${Math.max(0, edge - p).toFixed(1)}px 0 0 0)`; line = `${(edge - T + d).toFixed(1)}px`;
      }
    }
    const k = tr + cut; if (k === s.band) return; s.band = k;
    s.el.style.transform = tr; s.panel.style.clipPath = cut; s.el.style.setProperty('--cut', line); s.el.classList.toggle('banded', !!cut);
  }

  /**
   * Push the camera in toward a point of the painting (image px, or an anchor's name) for an event: ~15% closer for `hold` seconds, then it drifts back.
   * Springs throughout, so a new event mid-push retargets without a jump.
   */
  push(scene: string, at: number[] | string, amt = 0.15, hold = 0.6) {
    const s = this.stages.find((x) => x.scene === scene); if (!s || !s.loaded || this.rm) return;
    const pt = typeof at === 'string' ? (s.vr.anchors[at] as number[] | undefined) : at; if (!pt || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) return; // an anchor that is not a point is ignored
    const [X, Y] = s.map.p(pt), c = s.cam; c.ev = [Math.max(0, Math.min(1, X / s.map.w)), Math.max(0, Math.min(1, Y / s.map.h))];
    Object.assign(c.push, { target: amt, k: 160, c: 2 * 0.75 * Math.sqrt(160) }); c.until = performance.now() + hold * 1000;
  }

  /**
   * Frame a living room's scene close: the camera glides in to `zoom` times closer, centred on `at` (image px; kept inside the
   * painting), and holds there until `release`. On a critically damped spring, so it can be released or retargeted at any point.
   * Nothing under reduced motion or without WebGL (the still frames show the scene there).
   */
  shoot(scene: string, at: number[], zoom: number) {
    const s = this.stages.find((x) => x.scene === scene); if (!s || !s.loaded) return;
    const [X, Y] = s.map.p(at), c = s.cam; c.shotAt = [X / s.rect.width || 0.5, Y / s.rect.height || 0.5]; c.shotZ = zoom; Object.assign(c.shot, { target: 1, k: 9, c: 2 * Math.sqrt(9) });
  }
  release(scene: string) { const s = this.stages.find((x) => x.scene === scene); if (s) Object.assign(s.cam.shot, { target: 0, k: 5, c: 2 * Math.sqrt(5) }); }

  /**
   * The room's camera: a slow dolly (4% closer) and a ~2 degree orbit across the scroll through the room, as parallax between depths
   * (deeper layers drift against the orbit, the props in front with it), plus an event's push-in. The DOM attachments ride with the front layer.
   */
  camera(s: Stage, dt: number, gpu: boolean) {
    const c = s.cam, sec = s.section.getBoundingClientRect(), prog = Math.max(0, Math.min(1, -sec.top / Math.max(innerHeight * 0.5, sec.height - innerHeight)));
    // (prototype-feel: the room glides after the scroll, critically damped, ~1.4 s to settle)
    const feel = !!this.fx && this.feel.has(s.scene) && this.feelMotion.has(s.scene) && gpu && !this.rm; if (feel && c.dolly.k !== 16) for (const sp of [c.dolly, c.orbit]) Object.assign(sp, { k: 16, c: 8 });
    if (c.push.target > 0 && performance.now() > c.until) Object.assign(c.push, { target: 0, k: 22, c: 2 * Math.sqrt(22) }); // drift back, slower than the push
    c.dolly.target = 0.04 * prog; c.orbit.target = prog * 2 - 1;
    c.arr.target = s.iris < 0 ? 1 : s.iris;
    if (this.rm || !gpu) { c.dolly.x = c.orbit.x = c.push.x = c.shot.x = 0; c.push.target = 0; c.shot.target = 0; c.arr.x = 1; } else { step(c.dolly, dt); step(c.orbit, dt); step(c.push, dt); step(c.shot, dt); step(c.arr, dt); }
    const push = Math.max(0, c.push.x), w = Math.min(1.2, push / 0.15) * 0.5, sh = Math.max(0, Math.min(1, c.shot.x)), shZ = 1 + (c.shotZ - 1) * sh;
    const cx = 0.5 + (c.ev[0] - 0.5) * w + (c.shotAt[0] - 0.5) * sh, cy = 0.5 + (c.ev[1] - 0.5) * w + (c.shotAt[1] - 0.5) * sh;
    const sv = (this.scrollV.x / 3000) * 0.01, px = this.px.x, py = this.py.x, [tx, ty] = feel ? this.fx!.t : [0, 0], out = feel ? 1 + 0.18 * (1 - Math.max(0, Math.min(1, c.arr.x))) ** 2 : 1;
    // (prototype-feel: each depth moves against the pointer by its own px, far 0-4 to near 10-20, and dollies out as the iris opens)
    const AMP = { far: 2, mid: 5, front: 8, fore: 15 } as const, W = s.rect.width || 1, H = s.rect.height || 1;
    // per depth: dolly strength, extra overscan (so a shift never shows an edge), orbit and pointer drift as a share of the stage
    const D = { far: [0.4, 1.05, -0.006, -0.008], mid: [0.7, 1.025, -0.003, -0.004], front: [1, 1, 0, 0], fore: [1.4, 1.02, 0.012, 0.008] } as const;
    for (const k of ['far', 'mid', 'front', 'fore'] as const) {
      const [dk, over, orb, pk] = D[k], Z = over * (1 + c.dolly.x * dk) * (1 + push * (k === 'far' ? 0.5 : 1)) * shZ * out, h = 0.5 / Z;
      const x = cx + c.orbit.x * orb + (feel ? (AMP[k] * tx) / W / Z : px * pk), y = cy + (feel ? (AMP[k] * ty * 0.6) / H / Z : 0) + (k === 'front' ? 0 : (feel ? 0 : py * pk) + sv * dk);
      c.c[k] = [Math.max(h, Math.min(1 - h, x)), Math.max(h, Math.min(1 - h, y)), 1 / Z];
    }
    // tags, the ticker and the object buttons sit on the front layer: the same transform, as a CSS matrix
    const [fx, fy, iz] = c.c.front, Z = 1 / iz, css = Z === 1 && fx === 0.5 && fy === 0.5 ? '' : `matrix(${Z.toFixed(4)},0,0,${Z.toFixed(4)},${(s.rect.width * (0.5 - fx * Z)).toFixed(1)},${(s.rect.height * (0.5 - fy * Z)).toFixed(1)})`;
    const tilt = feel ? this.fx!.tilt(s, tx, ty) : ((s.tiltInv = null), ''), full = tilt && css ? `${tilt} ${css}` : tilt || css;
    if (full !== c.css && s.camEl) { c.css = full; s.camEl.style.transform = full; }
  }

  /** The page turn in one room this frame. Without WebGL (Still tier, reduced motion) Story 2's pictures cross-fade instead. */
  flipIn(s: Stage, gpu: boolean) {
    const p = this.flipStep(s.scene); if (gpu || !s.nowEl) return;
    const on = this.flipOf(s.scene).to === 1;
    if (on) s.nowEl.querySelectorAll<HTMLImageElement>('img[data-src]').forEach((i) => { i.srcset = i.dataset.srcset ?? ''; i.src = i.dataset.src!; i.removeAttribute('data-src'); });
    if (on !== ('on' in s.nowEl.dataset)) { if (on) s.nowEl.dataset.on = ''; else delete s.nowEl.dataset.on; } void p;
  }

  draw(s: Stage, r: DOMRect, spr: boolean) {
    const gl = this.gl!, u = this.program!.uniforms, dpr = this.renderer!.dpr;
    Object.assign(u.tFar, { value: s.tex.far }); Object.assign(u.tMid, { value: s.tex.mid ?? this.empty }); Object.assign(u.tFront, { value: s.tex.front }); Object.assign(u.tFore, { value: s.tex.fore ?? this.empty }); u.uHasFore.value = s.tex.fore ? 1 : 0; Object.assign(u.tRev, { value: s.tex.rev ?? s.tex.front });
    // the page: its curl is widest mid-turn and flattens as it lands (the settle)
    { const p = s.tex.rev ? this.flipOf(s.scene).p : 0, R = Math.min(r.width, r.height) * (0.05 + 0.09 * Math.sin(Math.PI * Math.min(1, Math.max(0, p)))); u.uFlip.value = [p, Math.max(14, R), p > 0.0005 ? 1 : 0, 0]; u.uT.value = performance.now() / 1000; }
    u.tSprS.value = spr ? s.tex.sprS : this.empty; u.tSprR.value = spr ? s.tex.sprR : this.empty; u.uHasSpr.value = spr ? 1 : 0; u.uHasMid.value = s.tex.mid ? 1 : 0;
    u.uMap.value = s.uMap; u.uCFar.value = s.cam.c.far; u.uCMid.value = s.cam.c.mid; u.uCFront.value = s.cam.c.front; u.uCFore.value = s.cam.c.fore;
    u.uPaint.value = this.rm || s.iris < 0 ? 1 : Math.min(1, s.iris * 1.25); u.uStage.value = [r.width, r.height]; // (the old lamp's warmth on empty areas: off; the warm light is the people's alone, lib/feel)
    this.fx?.draw(s, r, u, this.feel.has(s.scene) && !this.rm);
    gl.viewport(Math.round(r.left * dpr), Math.round((innerHeight - r.bottom) * dpr), Math.round(r.width * dpr), Math.round(r.height * dpr));
    this.mesh!.draw();
  }

  /** A case's stop: the tram ride down Dalal Street to its building, the title card on the signboard, the arrival, then the iris on
   *  the door. Still tier: the open door drawn once, then a cut. Reduced motion: the open door held still, then a crossfade (.rm .iris). */
  stop(s: Stage, dt = 1 / 60) {
    const vh = innerHeight, sec = s.section.getBoundingClientRect(), top = sec.top, raw = (-top - vh * (RIDE + ARRIVE)) / (vh * IRIS), still = this.tier === 'lite' && !this.rm;
    // the door opens on a ready room: a room's code loads 2.5 screens ahead (lib/rooms.tsx), so only a jump into the iris itself can
    // reach it first; until the painter is registered (3 s at most, if its code never comes) the street holds at the closed door.
    // A jump that lands in the room (raw >= 1) skips the arrival as before: the room at once, its figures as its code arrives.
    const t0 = rooms.open[s.scene], waiting = raw < 1 && !this.painters.has(s.scene) && !!s.section.closest('[data-island]') && (t0 === undefined || performance.now() - t0 < 3000);
    const iris = waiting ? 0 : still ? (raw > 0.3 ? 1 : 0) : Math.max(0, Math.min(1, raw));
    if (iris !== s.iris) { if (iris >= 1 !== s.iris >= 1 || waiting) this.stall(); s.iris = iris; /* (a room entered or left) */ s.section.style.setProperty('--iris', iris.toFixed(4)); }
    if (iris >= 1 && sec.bottom > vh * 0.5 && s.scene !== s.reached) { s.reached = s.scene; visit.reached(s.scene); } // seen open, not skipped past
    // the stop's street is prepared from 2.5 screens before it and while its room is open (a visitor who jumped in and scrolls back
    // up finds it ready); drawn only while the ride is on screen
    if (top >= vh * 2.5 || sec.bottom < 0 || (iris >= 1 && !s.loaded)) return; // in the room, its own loading comes first
    const iEl = s.el.querySelector<HTMLElement>('.iris > .street'), board = s.el.querySelector<HTMLElement>('.iris .tc-board'); if (!iEl || !board) return;
    // size and signboard rounded once: the cache is keyed by the stop and its rounded size, so sub-pixel drift (the panel sliding
    // over the open room, the board's own transform) never repaints a stop; the board is measured only when a stop is first prepared
    const W = Math.round(s.rect.width || innerWidth), H = Math.round(s.rect.height || vh), pk = `${s.scene}|${W}|${H}`, busy = BUSY[s.scene] ?? true;
    let P = this.painted.get(pk);
    if (!P) {
      const sr = s.el.getBoundingClientRect(), b = board.getBoundingClientRect(), tx = parseFloat(s.section.style.getPropertyValue('--tx')) || 0;
      if (!b.width || document.fonts.status !== 'loaded') return; // the board not laid out (hidden), or its lettering not in its own font yet
      const box = { l: Math.round(b.left - sr.left - tx), r: Math.round(b.right - sr.left - tx), t: Math.round(b.top - sr.top), b: Math.round(b.bottom - sr.top) };
      // the stop's panoramas are painted in idle slices from 2.5 screens away; kept while their stop is near (this window), so the
      // stops that can be near at once never evict each other, and a stop's older size goes when it is repainted at a new one
      for (const k of [...this.painted.keys()]) { const sc = k.split('|')[0], o = this.stages.find((x) => x.scene === sc); if (sc === s.scene || !o || !this.nearStop(o)) this.painted.delete(k); }
      this.stall(); P = prepare(W, H, STOPS[s.scene] ?? 'shop', busy, Math.max(0, this.stages.filter((x) => x.section.dataset.iris !== undefined).indexOf(s)), box);
      this.painted.set(pk, P); this.prepares.push(pk);
    }
    // the illustrated people (lib/drawn, its own chunk) for the street: its walkers, the tram's passengers and conductor and the
    // Investigator are drawn by them from then on (block figures until then). Fetched once the first load is over (the first room
    // prefetched in idle time; a room's cast brings them too), never with it
    if (!this.drawnAsked && Object.keys(rooms.fetch).length) { this.drawnAsked = true; import('./drawn').catch(() => { this.drawnAsked = false; }); }
    if (iris >= 1 || top >= vh) return; // drawn only while the stop is on screen
    const rideTo = still || this.rm ? 1 : Math.max(0, Math.min(1, (vh - top) / (vh * (1 + RIDE)))), t = this.rm || still ? 0 : ((window as unknown as { __streetT?: number }).__streetT ?? performance.now() / 1000); // (__streetT: tests only, the walkers' clock)
    // the arrival by scroll position (never the clock): reversible; reduced motion and Still hold its last frame, at the open door
    const arriveTo = still || this.rm ? 1 : Math.max(0, Math.min(1, (-top - vh * RIDE) / (vh * ARRIVE)));
    // both glide toward where the scroll puts them on a critically damped spring at the display's frame rate (a wheel tick plays as a
    // ~0.2 s glide, never a jump); fast scrolling catches up quicker, but the street slides at most 1.5 screen widths a second and the
    // arrival runs at most 1.6 of its length a second. Snapped: reduced motion, Still, a stop just come on screen (a jump), tests
    const now = performance.now() / 1000, snap = still || this.rm || now - s.drawn > 0.25 || !!(window as unknown as { __streetSnap?: boolean }).__streetSnap; s.drawn = now;
    const slope = 1.6 * 2.2 * Math.max(0.05, 1 - s.rideS.x) ** 1.2; // the street's slide per unit of ride, in screen widths (slideOf)
    const ride = follow(s.rideS, rideTo, dt, snap, 1.5 / slope), arrive = follow(s.arrS, arriveTo, dt, snap, 1.6);
    if (s.arrive !== arrive) { s.arrive = arrive; s.section.style.setProperty('--arrive', arrive.toFixed(4)); }
    // redrawn when the ride or the arrival moves, while it paints in, and every frame while people walk
    const fade = !(this.rm || still), key = `${ride.toFixed(4)}|${arrive.toFixed(4)}|${pk}|${P.ready}`; if (key === s.streetKey && !(busy && t) && !(fade && P.ready && fading(P)) && !P.settling) return; s.streetKey = key;
    const dpr = Math.min(devicePixelRatio, this.tier === 'high' ? 1.5 : 1);
    if (!this.street) { this.street = document.createElement('canvas'); this.streetX = this.street.getContext('2d')!; }
    const c = this.street; if (c.parentElement !== iEl) { iEl.prepend(c); this.stages.forEach((x) => { if (x !== s) x.streetKey = ''; }); }
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    s.section.style.setProperty('--tx', `${slideOf(ride, W).toFixed(1)}px`);
    const x = this.streetX!; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const [dx, dy] = drawStreet(x, P, ride, t, busy, fade, arrive);
    P.log?.push({ k: 'glide', b: [rideTo, ride, arriveTo, arrive, now] }); // (tests: where the scroll puts the ride and the arrival, and where they are drawn)
    s.section.style.setProperty('--ix', `${dx.toFixed(1)}px`); s.section.style.setProperty('--iy', `${dy.toFixed(1)}px`);
  }

  /** A stop whose street is kept: from 2.5 screens before its section until the section has scrolled away (as in stop()). */
  nearStop(s: Stage) { const r = s.section.getBoundingClientRect(); return r.top < innerHeight * 2.5 && r.bottom >= 0; }

  /** Frames per second over the last `ms` (for the recordings). */
  fps(ms = 2000) { const f = this.frames, now = f.at(-1) ?? 0, w = f.filter((t) => now - t <= ms); return w.length > 1 ? ((w.length - 1) * 1000) / (w.at(-1)! - w[0]) : 0; }
}

/** Map an element (its own box) onto a screen quad with a homography, so it sits on a painted face in perspective. */
/** The navbar's box as it stands when shown (it may be slid up out of view while scrolling down; it comes back on scroll up or focus). */
const SAFE_GAP = 8;
function navBox() { const n = document.querySelector<HTMLElement>('.topnav'); if (!n) return null; const b = n.getBoundingClientRect(); return { left: b.left, right: b.right, height: n.offsetHeight }; }

function quad(el: HTMLElement, q: [number, number][]) {
  el.hidden = false; // measure visible
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den, h = (dx1 * dy3 - dx3 * dy1) / den, a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, w = el.offsetWidth, ht = el.offsetHeight;
  el.style.transform = `matrix3d(${a / w},${d / w},0,${g / w},${b / ht},${e / ht},0,${h / ht},0,0,1,0,${x0},${y0},0,1)`;
}

/** A critically damped spring (omega 18: a step settles in ~0.25 s) from where it is drawn toward `to`, its speed capped at `vmax`
 *  per second; substepped so a long frame stays stable. Snapped: at `to` at once. Returns the new value. */
function follow(o: { x: number; v: number }, to: number, dt: number, snap: boolean, vmax: number) {
  if (snap) { o.x = to; o.v = 0; return to; }
  // a long frame (a slow machine, a busy moment) moves it no further than a 30 Hz frame would: a 30 fps phone keeps pace with the
  // scroll; slower than that it falls behind a little, never jumps
  const x0 = o.x, w = 18, n = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / n;
  for (let i = 0; i < n; i++) { o.v += (w * w * (to - o.x) - 2 * w * o.v) * h; o.v = Math.max(-vmax, Math.min(vmax, o.v)); o.x += o.v * h; }
  if (Math.abs(to - o.x) < 2e-4 && Math.abs(o.v) < 5e-3) { o.x = to; o.v = 0; }
  const cap = vmax * Math.min(dt, 1 / 30); if (Math.abs(o.x - x0) > cap) { o.x = x0 + Math.sign(o.x - x0) * cap; o.v = Math.sign(o.v) * Math.min(Math.abs(o.v), vmax); }
  // it only ever closes on where the scroll is: never past it, never carried away from it (the ride's pace is the scroll's, or slower)
  const lo = Math.min(x0, to), hi = Math.max(x0, to); if (o.x < lo || o.x > hi) { o.x = Math.max(lo, Math.min(hi, o.x)); o.v = o.x === to ? 0 : o.v; }
  if ((to - o.x) * o.v < 0) o.v = 0;
  o.x = Math.max(0, Math.min(1, o.x)); return o.x;
}

/** The interactions that wake WebGL. */
const WAKE = ['scroll', 'wheel', 'pointermove', 'pointerdown', 'touchstart', 'keydown'] as const;
/** The end of a press or tap: its click (bubbling, so after the page's own handlers), or the gesture given up. */
const GESTURE_END = ['click', 'pointercancel', 'touchcancel', 'dragstart'] as const;

export const engine = new Engine();
if (typeof window !== 'undefined') (window as unknown as { __engine: Engine }).__engine = engine;

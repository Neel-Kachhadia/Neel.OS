/**
 * One fixed WebGL canvas draws every visible scene into its stage's rectangle.
 * Paintings come from public/scenes/<scene>/manifest.json, so commissioned art replaces the placeholders without code changes.
 * The DOM stays the source of truth: text, buttons, tags and the static <picture> fallback (no JS, Lite, reduced motion).
 */
import { Renderer, Program, Mesh, Triangle, Texture } from 'ogl';
import { ARRIVE, IRIS, RIDE, go, life, slice } from './pace';
import { spring, step } from './spring';
import { moving } from './person';
import { type Tier, override, hints, fromHints, governor, rendererOf, software, STEPS } from './tier';
import type { Painted } from './street';
import { log as rooms } from './rooms';
import { manifest } from './manifests';

/** Screens of scroll once the stop is on screen: the end of the tram ride, the arrival (tram stops, the Investigator walks to the door),
 *  then the iris opening on the door (globals.css: scroll-margin; Room focusRoom). */
export { RIDE, ARRIVE, IRIS };

type Src = Record<string, string>;
type Layer = { id: string; depth: number; src: Src; still?: boolean }; // still: only for the still views (the cast WebGL animates itself)
// figures: painted cut-outs by role (FIGURE_BRIEF.md), paths relative to the scene folder; painters get them as anchors.figures
export type Variant = { size: [number, number]; crop: [number, number, number, number]; surface: Layer[]; objects: { id: string; box: number[] }[]; anchors: Record<string, unknown>; figures?: Record<string, { src: string; frames?: number; foot?: [number, number]; face?: number }> };
export type Manifest = { scene: string; variants: { desktop: Variant; phone: Variant } };
export type Mapper = { p: (pt: number[]) => [number, number]; k: number; w: number; h: number };
export type Painter = (surface: CanvasRenderingContext2D, m: Mapper, dt: number, anchors: Record<string, unknown>, now: number) => void;

const VERT = `#version 300 es
in vec2 position; in vec2 uv; out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D tFar, tMid, tFront, tFore, tSprS;
uniform vec4 uMap, uLamp; uniform vec2 uStage; uniform float uHasMid, uHasSpr, uHasFore, uPaint;
// camera per depth: xy = the image point at the stage's centre (0..1 of the stage), z = 1 / zoom
uniform vec3 uCFar, uCMid, uCFront, uCFore;
// the room paints itself in as the iris opens: brush strokes (rows of dragged strokes at a slant, each with a ragged end) over a
// plain two-tone underpainting; no textures. uPaint 0 = underpainting, 1 = finished.
float painted(vec2 p) {
  vec2 q = mat2(.89, -.45, .45, .89) * p, cell = vec2(230., 44.); q.x += floor(q.y / cell.y) * 97.;
  vec2 id = floor(q / cell), f = fract(q / cell); float h = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);
  float t = clamp((uPaint * 1.35 - h * .9) * 2.6, 0., 1.), rag = .07 * sin(f.y * 23. + h * 40.) + .04 * sin(f.y * 61. + h * 9.);
  return step(f.x + rag, t * 1.12);
}
void main() {
  vec2 s0 = vec2(vUv.x, 1. - vUv.y), s = uCFront.xy + (s0 - .5) * uCFront.z, iu = uMap.xy + s * uMap.zw;
  vec3 col = texture(tFar, uMap.xy + (uCFar.xy + (s0 - .5) * uCFar.z) * uMap.zw).rgb;
  vec4 m = texture(tMid, uMap.xy + (uCMid.xy + (s0 - .5) * uCMid.z) * uMap.zw); col = mix(col, m.rgb, m.a * uHasMid);
  vec4 f = texture(tFront, iu); col = mix(col, f.rgb, f.a);
  // the living sprites are drawn through the camera already (screen space: crisp at any push-in)
  vec4 sp = texture(tSprS, s0); col = mix(col, sp.rgb, sp.a * uHasSpr);
  vec4 fo = texture(tFore, uMap.xy + (uCFore.xy + (s0 - .5) * uCFore.z) * uMap.zw); col = mix(col, fo.rgb, fo.a * uHasFore); // props nearest the camera
  vec2 d = (s0 - uLamp.xy) * uStage; float w = uLamp.w * exp(-dot(d, d) / (uLamp.z * uLamp.z));
  col = mix(col, col * vec3(1.1, 1.04, .9) + vec3(.035, .02, 0.), w * .55);       // empty areas only warm a little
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

/** the time a still picture is painted at: every beat over */
export const STILL_T = 1e7;
class Stage {
  el: HTMLElement; section: HTMLElement; scene: string; manifest?: Manifest;
  v: 'desktop' | 'phone' = 'desktop'; vr!: Variant; loaded = false; loading = false; near = false; gen = 0;
  tex: { far?: Texture; mid?: Texture; front?: Texture; fore?: Texture; sprS?: Texture } = {};
  /** camera: dolly and orbit follow scroll through the room; push is an event's push-in toward ev (0..1 of the stage); shot is a
   *  living room's scene framed close (0..1 of the way to `shotZ` times closer, centred on shotAt), held until released */
  cam = { dolly: spring(0, 40, 1), orbit: spring(0, 40, 1), push: spring(0, 160, 0.75), ev: [0.5, 0.5] as [number, number], until: 0,
    shot: spring(0, 9, 1), shotAt: [0.5, 0.5] as [number, number], shotZ: 1, c: { far: [0.5, 0.5, 1], mid: [0.5, 0.5, 1], front: [0.5, 0.5, 1], fore: [0.5, 0.5, 1] } as Record<'far' | 'mid' | 'front' | 'fore', number[]>, css: '' };
  camEl: HTMLElement | null = null;
  still?: HTMLCanvasElement; drawnAt = '';
  map: Mapper = { p: () => [0, 0], k: 1, w: 1, h: 1 }; uMap = [0, 0, 1, 1];
  spr?: { s: HTMLCanvasElement; sx: CanvasRenderingContext2D; dpr: number };
  rect = new DOMRect();
  /** a room that fills the screen: its words stand on the painting (globals.css .whole repeats this cover-fit), so its front layer never moves */
  whole = false;
  /** the tram's stop before a case: iris 0..1 (1 = open), the street's last drawn state */
  iris = -1; arrive = -1; streetKey = '';
  /** the tram as drawn (how far its stop still is, in U; lib/street TRAM) and how far the arrival has played (0..1); whether the stop
   *  was on screen in the last frame, and whether the visitor has been in its room since the arrival began */
  tram = { x: 0, v: 0 }; came = 0; seen = false; past = false;
  /** shown as its still picture because the device cannot keep it moving (only ever changed while it is off the screen) */
  calm = false; /** its door opens late, by time: the painting came after the visitor */ late = false;
  /** the room's own event: played once by itself, unless the visitor has pressed something here first */
  done = false;
  /** the manifest comes with the page for the intro; a room's is fetched before its scene first loads (its stop needs none) */
  pics() { return [...this.el.querySelectorAll<HTMLImageElement>('.painting > picture img')]; }
  /** its painting can be shown: drawn by WebGL, or every layer of its picture has come (or never will) */
  there = false; shown() { return (this.there ||= this.el.dataset.gl === 'on' || this.pics().every((i) => i.complete && (i.naturalWidth > 0 || !!i.currentSrc))); }
  constructor(el: HTMLElement, manifest?: Manifest) { this.el = el; this.section = el.closest('section')!; this.scene = el.dataset.stage!; this.manifest = manifest; this.whole = this.section.classList.contains('whole'); this.camEl = el.querySelector<HTMLElement>(':scope > .cam'); }
}

class Engine {
  street?: HTMLCanvasElement; streetX?: CanvasRenderingContext2D; painted = new Map<string, Painted>(); prepares: string[] = [];
  stages: Stage[] = []; painters = new Map<string, Painter>(); osRm = false;
  tier: Tier = 'lite'; rm = false; started = false;
  /** WebGL waits for the visitor's first interaction (WAKE): until then every stage shows its painting, as the Still tier draws it */
  woke = false; gpuWaiters = new Set<() => void>();
  renderer?: Renderer; gl?: WebGL2RenderingContext; mesh?: Mesh; program?: Program; empty?: Texture;
  canvas?: HTMLCanvasElement; lamp = { x: -1e4, y: -1e4, on: false };
  scrollV = spring(0, 60, 1); px = spring(0, 40, 1); py = spring(0, 40, 1); lastY = 0; last = 0;
  manual = false; phone = typeof window !== 'undefined' ? matchMedia('(max-aspect-ratio: 1/1)') : null; frames: number[] = []; listeners = new Set<(t: Tier) => void>();
  /** the site's own clock (s): it stands still while nothing is drawn and never makes up for a slow picture (lib/pace slice); every
   *  event is timed by it (components/Room beat) */
  now = typeof performance === 'undefined' ? 0 : performance.now() / 1000;
  /** how much is saved so that it runs smoothly (lib/tier STEPS: 0 nothing, then fewer extras, then a softer picture, at last still
   *  pictures), and every change of it with its reason (also logged to the console). Nothing on the screen is ever taken away or reloaded
   *  for it: extras leave off the screen, sharpness changes between two frames, a room turns still, or alive again, only out of sight */
  saving = 0; changes: { from: number; to: number; reason: string; at: number }[] = [];
  gov = governor((to, reason) => { this.changes.push({ from: this.saving, to, reason, at: performance.now() }); console.info(`[effects] ${STEPS[this.saving].name} -> ${STEPS[to].name}: ${reason}`); this.saving = to; this.sharp(); });
  sharp() { if (!this.renderer) return; const d = this.dpr(); if (this.renderer.dpr !== d) { this.renderer.dpr = d; this.renderer.setSize(innerWidth, innerHeight); } }

  /** The part of a painting (image px of the desktop picture) a squarer window keeps whole: the last screen's. */
  desk = new Map<string, number[]>();
  look(scene: string, desktop: number[]) { if (String(this.desk.get(scene)) !== String(desktop)) { this.desk.set(scene, desktop); const s = this.stages.find((s) => s.scene === scene); if (s?.loaded) this.layout(s); } }
  /** Something in the room changed: where nothing moves (Still pictures, reduced motion) its new picture is drawn once. */
  pokes = new Map<string, number>();
  poke(scene: string) { this.pokes.set(scene, (this.pokes.get(scene) ?? 0) + 1); }
  setPainter(scene: string, p: Painter | null) { if (p) this.painters.set(scene, p); else this.painters.delete(scene); }
  onTier(cb: (t: Tier) => void) { this.listeners.add(cb); cb(this.tier); return () => this.listeners.delete(cb); }

  start(canvas: HTMLCanvasElement, manifests: Manifest[]) {
    if (this.started) return; this.started = true; this.canvas = canvas;
    const mq = matchMedia('(prefers-reduced-motion: reduce)'); this.osRm = mq.matches;
    mq.addEventListener('change', (e) => { this.osRm = e.matches; this.apply(); });
    for (const el of document.querySelectorAll<HTMLElement>('[data-stage]')) this.stages.push(new Stage(el, manifests.find((x) => x.scene === el.dataset.stage)));
    const io = new IntersectionObserver((es) => es.forEach((e) => { const s = this.stages.find((x) => x.el === e.target); if (s) { s.near = e.isIntersecting; if (s.near) this.load(s); } }), { rootMargin: '100% 0px' }); // prepare the next scene a screen early
    this.stages.forEach((s) => io.observe(s.el));
    // the page brings the intro's manifest; the rooms' are fetched in idle time (or first by their scene's load)
    idle().then(() => this.stages.forEach((s) => { if (!s.manifest) manifest(s.scene).then((m) => { s.manifest = m; }, () => {}); }));
    addEventListener('pointermove', (e) => { this.lamp = { x: e.clientX, y: e.clientY, on: e.pointerType !== 'touch' }; }, { passive: true });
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
      fetchStreet();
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
    // a press or a key in a room: its event is the visitor's from now on
    for (const s of this.stages) for (const e of ['pointerdown', 'keydown'] as const) s.el.addEventListener(e, () => { s.done = true; }, { passive: true });
    requestAnimationFrame((t) => { this.last = t; this.frame(t); });
  }

  /** The first interaction: make the context, check its renderer (Auto falls back to Still on software GL), then prepare the near scenes on the GPU. */
  wake() {
    if (this.woke) return; this.woke = true;
    if (this.tier !== 'lite') this.setTier(this.tier, this.manual);
    this.prime();
  }

  /** From the first move on, in idle time, the nearest first: every painting of the page is fetched and decoded, so that whoever flicks far
   *  ahead finds it there. */
  async prime() {
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return; const far = (s: Stage) => Math.abs(s.section.getBoundingClientRect().top), left = [...this.stages].sort((a, b) => far(a) - far(b));
    await idle(); left.forEach((s, n) => s.pics().forEach((i) => { if (n > 1 && !i.complete) i.fetchPriority = 'low'; i.loading = 'eager'; }));
    while (left.length) { await idle(); left.sort((a, b) => far(a) - far(b)); await Promise.all(left.shift()!.pics().map((i) => i.decode().catch(() => {}))); }
  }

  /** Run cb once WebGL is drawing (at once if it is). */
  whenGpu(cb: () => void) { if (this.gpu()) cb(); else this.gpuWaiters.add(cb); return () => { this.gpuWaiters.delete(cb); }; }
  private flushGpu() { if (!this.gpu()) return; const w = [...this.gpuWaiters]; this.gpuWaiters.clear(); w.forEach((cb) => cb()); }

  setTier(t: Tier, manual = true) {
    if (t !== 'lite' && !this.gl && this.woke) { this.initGL(); if (!this.gl || (!manual && software(rendererOf(this.gl)))) t = 'lite'; }
    moving(t !== 'lite'); this.tier = t; this.manual = manual; this.saving = 0; this.gov.reset(t); this.stages.forEach((s) => { s.calm = false; }); document.documentElement.dataset.tier = t; document.documentElement.dataset.tierManual = String(manual);
    // a load still in flight for the old tier is dropped (gen), and the old tier's textures are freed
    this.stages.forEach((s) => { s.gen++; this.free(s); s.loaded = false; s.loading = false; s.spr = undefined; delete s.el.dataset.gl; delete s.el.dataset.loaded; if (s.near) this.load(s); });
    this.apply(); this.listeners.forEach((cb) => cb(t)); this.flushGpu();
  }

  /** Back to the automatic choice, from what the device's hints say. */
  auto() { this.setTier(fromHints(hints()), false); }

  apply() { this.rm = this.osRm && !this.manual; document.documentElement.classList.toggle('rm', this.rm); this.flushGpu(); }
  gpu() { return this.tier !== 'lite' && !this.rm && !!this.gl; }

  initGL() {
    try {
      this.renderer = new Renderer({ canvas: this.canvas, webgl: 2, alpha: false, antialias: false, powerPreference: 'high-performance' });
      this.gl = this.renderer.gl as unknown as WebGL2RenderingContext;
      this.empty = new Texture(this.gl as never, { image: blank(), generateMipmaps: false });
      this.program = new Program(this.gl as never, { vertex: VERT, fragment: FRAG, uniforms: {
        tFar: { value: this.empty }, tMid: { value: this.empty }, tFront: { value: this.empty }, tFore: { value: this.empty }, tSprS: { value: this.empty },
        uMap: { value: [0, 0, 1, 1] }, uCFar: { value: [0.5, 0.5, 1] }, uCMid: { value: [0.5, 0.5, 1] }, uCFront: { value: [0.5, 0.5, 1] }, uCFore: { value: [0.5, 0.5, 1] }, uLamp: { value: [0, 0, 1, 0] },
        uStage: { value: [1, 1] }, uHasMid: { value: 0 }, uHasSpr: { value: 0 }, uHasFore: { value: 0 }, uPaint: { value: 1 } } });
      this.mesh = new Mesh(this.gl as never, { geometry: new Triangle(this.gl as never), program: this.program });
      this.resize();
    } catch { this.gl = undefined; this.renderer = undefined; }
  }

  dpr() { return Math.min(devicePixelRatio, this.tier === 'high' ? 2 : 1, STEPS[this.saving].dpr); }
  resize() { this.stages.forEach((s) => { s.streetKey = ''; }); if (this.renderer) { this.renderer.dpr = this.dpr(); this.renderer.setSize(innerWidth, innerHeight); } this.stages.forEach((s) => { s.spr = undefined; }); }

  free(s: Stage) { const gl = this.gl; if (gl) for (const t of new Set(Object.values(s.tex))) if (t) gl.deleteTexture(t.texture as unknown as WebGLTexture); s.tex = {}; }

  async load(s: Stage) {
    if (s.loaded || s.loading) return; s.loading = true; const gen = s.gen, live = () => gen === s.gen;
    if (!s.manifest) { try { s.manifest = await manifest(s.scene); } catch (e) { console.error('[engine]', e); s.loading = false; return; } if (!live()) return; }
    s.v = this.phone?.matches ? 'phone' : 'desktop'; s.vr = s.manifest.variants[s.v];
    const scale = s.v === 'phone' || this.tier === 'high' ? '2' : '1', url = (src: Src) => `/scenes/${s.el.dataset.art ?? s.scene}/${src[scale] ?? Object.values(src)[0]}`;
    const vr = s.vr, gpu = this.gpu() && !s.calm;
    if (vr.figures && !vr.anchors.figures) vr.anchors.figures = Object.fromEntries(Object.entries(vr.figures).map(([k, f]) => [k, { ...f, src: `/scenes/${s.scene}/${f.src}` }]));
    // without WebGL the <picture> shows: decode it now, a screen before the title card, not on its first visible frame
    if (!gpu) s.el.querySelectorAll<HTMLImageElement>('.painting > picture img').forEach((i) => { i.loading = 'eager'; i.decode().catch(() => {}); });
    // fetch and decode everything in parallel; the CPU work below runs one piece per idle moment
    const bins: Layer[][] = [[], [], [], []]; vr.surface.filter((l) => !l.still).forEach((l) => bins[l.depth < 0.5 ? 0 : l.depth < 0.9 ? 1 : l.depth <= 1.05 ? 2 : 3].push(l)); // far, mid, front, fore (props nearest the camera)
    const layersP = gpu ? Promise.all(bins.map((ls) => Promise.all(ls.map((l) => loadImg(url(l.src)))))) : Promise.resolve([]);
    if (gpu) {
      // surface layers, binned by depth into far / mid / front / fore (each bin composited once); each texture is uploaded in its own idle moment
      const gl = this.gl as never, made: Texture[] = [], drop = () => made.forEach((t) => this.gl?.deleteTexture(t.texture as unknown as WebGLTexture)); // (after a power cut there is no context left to delete from)
      const tex = (image: ImageBitmap | HTMLImageElement | HTMLCanvasElement | ImageData) => { const t = new Texture(gl, { image: image as never, generateMipmaps: false, flipY: false }); t.update(); made.push(t); return t; };
      // a large layer goes up in strips, one per idle moment: a whole 2x layer in one texImage2D blocks the main thread for ~100 ms
      const strips = async (image: ImageBitmap | HTMLCanvasElement): Promise<Texture | null> => {
        const w = image.width, h = image.height; if (typeof createImageBitmap !== 'function' || h <= 600) return tex(image);
        const t = new Texture(gl, { width: w, height: h, generateMipmaps: false, flipY: false }); t.update(); made.push(t);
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
      const [far, mid, front, fore] = done;
      s.tex = { far: far ?? front, mid, front: front ?? far, fore };
      s.el.dataset.gl = 'on';
    }
    s.loaded = true; s.loading = false; s.el.dataset.loaded = 'on'; this.layout(s);
  }

  /** Cover-fit the variant's crop into the stage; place DOM attachments (tags, ticker, object buttons). */
  layout(s: Stage) {
    const r = s.el.getBoundingClientRect(), [cx, cy, cw, ch] = s.vr.crop, [W, H] = s.vr.size;
    const k = Math.max(r.width / cw, r.height / ch), mid = cx + cw / 2 - r.width / 2 / k; let oy = cy + ch / 2 - r.height / 2 / k;
    // a window squarer than the painting crops its sides; on the last screen the left edge, with its fuse box, is the part to keep
    const L = this.phone?.matches ? undefined : this.desk.get(s.scene), ox = !L ? mid : Math.min(mid, Math.max(cx, L[0]));
    s.el.style.setProperty('--sx', `${((ox - mid) * k).toFixed(2)}px`);
    // the top safe area: no painted sign or heading under the navbar. A cover-fit that crops the top (a window wider than the painting)
    // slides down just enough to keep every sign the bar spans below it, never past the painting's top
    const signs = s.vr.anchors.signs as number[][][] | undefined, bar = navBox();
    if (signs?.length && bar && !s.whole) {
      const x0 = bar.left - r.left, x1 = bar.right - r.left, safe = bar.height + SAFE_GAP;
      let top = Infinity; for (const q of signs) { const sx = q.map((p) => (p[0] - ox) * k); if (Math.max(...sx) > x0 && Math.min(...sx) < x1) top = Math.min(top, ...q.map((p) => p[1])); }
      if (top < Infinity && (top - oy) * k < safe) oy = Math.max(cy, top - safe / k);
    }
    s.map = { p: (pt) => [(pt[0] - ox) * k, (pt[1] - oy) * k], k, w: r.width, h: r.height };
    s.uMap = [ox / W, oy / H, r.width / k / W, r.height / k / H];
    s.el.style.setProperty('--k', String(k));
    s.rect = r;
  }

  /** The power cut (the last screen): the loop stops, every canvas is emptied and the WebGL context is given up for real. True once the
   *  browser has confirmed it (or there was none to lose); false when it would not go, and then the drawing carries on. */
  off = false; private ext?: WEBGL_lose_context | null;
  private once(type: string, ms: number, act: () => void) { return new Promise<boolean>((ok) => { const c = this.canvas!, done = (v: boolean) => { c.removeEventListener(type, on); clearTimeout(id); ok(v); }, on = (e: Event) => { e.preventDefault(); done(true); }, id = setTimeout(() => done(false), ms); c.addEventListener(type, on); act(); }); }
  async cut() {
    if (this.off) return true; this.off = true;
    if (this.gl) {
      this.ext = this.gl.getExtension('WEBGL_lose_context');
      if (!this.ext || !(await this.once('webglcontextlost', 3000, () => this.ext!.loseContext()))) { this.off = false; this.last = performance.now(); requestAnimationFrame((t) => this.frame(t)); return false; }
    }
    document.documentElement.dataset.power = 'off'; if (this.street) this.street.width = 0; this.streetX = undefined; this.street?.remove(); this.street = undefined;
    for (const s of this.stages) { s.gen++; s.tex = {}; s.spr = undefined; s.loaded = s.loading = false; s.streetKey = s.drawnAt = ''; if (s.still) s.still.width = 0; delete s.el.dataset.gl; delete s.el.dataset.loaded; }
    this.gl = undefined; this.renderer = undefined; return true;
  }
  /** Power back: the same context restored, every picture near the screen loaded again; true once `scene` is drawn. */
  async restore(scene?: string) {
    if (!this.off) return true;
    if (this.ext && !(await this.once('webglcontextrestored', 5000, () => this.ext!.restoreContext()))) return false;
    const had = !!this.ext; this.ext = undefined; this.off = false; delete document.documentElement.dataset.power;
    if (had) { this.initGL(); this.setTier(this.gl ? this.tier : 'lite', this.manual); } else this.stages.forEach((s) => { if (s.near) this.load(s); });
    this.resize(); this.last = performance.now(); requestAnimationFrame((t) => { this.last = t; this.frame(t); });
    const s = this.stages.find((x) => x.scene === scene); for (let i = 0; s && !s.loaded && i < 160; i++) await new Promise((ok) => setTimeout(ok, 50));
    return (!s || s.loaded) && (!had || !!this.gl);
  }

  frame(t: number) {
    if (this.off) return;
    const raw = t - this.last, dt = Math.min(0.064, raw / 1000), real = slice(raw / 1000); this.last = t; this.now += real;
    this.frames.push(t); if (this.frames.length > 6000) this.frames.splice(0, 1000);
    if (this.gpu() && !(window as unknown as { __streetSnap?: boolean }).__streetSnap) this.gov(raw, t, !document.hidden && document.hasFocus(), this.manual); // (raw gaps, not the clamped step; tests that compare two pictures keep their sharpness)
    // scroll velocity and pointer drive parallax and light, through springs
    const y = scrollY; this.scrollV.target = Math.max(-3000, Math.min(3000, (y - this.lastY) / Math.max(dt, 1e-3))); this.lastY = y; step(this.scrollV, dt);
    this.px.target = this.lamp.on ? this.lamp.x / innerWidth - 0.5 : 0; this.py.target = this.lamp.on ? this.lamp.y / innerHeight - 0.5 : 0; step(this.px, dt); step(this.py, dt);
    const on = this.gpu(), y0 = y === this.stood.y; if (!y0) this.stood = { y, at: this.now }; life.t = on ? this.now : 0; this.plan();
    if (on && this.renderer) { const gl = this.gl!; gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.clearColor(0.765, 0.82, 0.737, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
    for (const s of this.stages) {
      const r = s.el.getBoundingClientRect(); if (r.width !== s.rect.width || r.height !== s.rect.height) { if (s.loaded) this.layout(s); } s.rect = r;
      // a case's stop: the tram ride, the arrival, then the iris
      if (s.section.dataset.iris !== undefined) this.stop(s, real);
      const vis = r.bottom > 0 && r.top < innerHeight, want = on && !!STEPS[this.saving].still;
      if (!vis && want !== s.calm && (r.bottom < -innerHeight * 0.2 || r.top > innerHeight * 1.2)) { s.calm = want; s.gen++; this.free(s); s.spr = undefined; s.loaded = s.loading = false; s.drawnAt = ''; delete s.el.dataset.gl; if (s.near) this.load(s); }
      if (!vis || !s.loaded) continue; const gpu = on && !s.calm; this.event(s, r);
      this.camera(s, dt, gpu);
      const p = this.painters.get(s.scene);
      if (!gpu) { if (p) this.stillOf(s, p); continue; }
      if (!s.tex.front) { if (p) this.stillOf(s, p); continue; } // (its textures still on their way: the room as its last press left it, never the bare baked picture)
      if (p) {
        const dpr = this.dpr();
        if (!s.spr || s.spr.s.width !== Math.round(r.width * dpr)) { const mk = () => { const c = document.createElement('canvas'); c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); return c; }; const old = s.tex.sprS; if (old) this.gl!.deleteTexture(old.texture as unknown as WebGLTexture); const sc = mk(); s.spr = { s: sc, sx: sc.getContext('2d')!, dpr }; s.tex.sprS = new Texture(this.gl as never, { image: sc, generateMipmaps: false, flipY: false }); }
        // painters draw in stage px; the canvases are the screen, so the front layer's camera is their transform
        const { sx } = s.spr, [fx, fy, iz] = s.cam.c.front, Z = 1 / iz;
        { const c = sx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.setTransform(dpr * Z, 0, 0, dpr * Z, dpr * r.width * (0.5 - fx * Z), dpr * r.height * (0.5 - fy * Z)); }
        // (tests: with window.__feet set, every figure walking on the surface is recorded, feet in stage px; lib/sprites)
        { const t = sx as unknown as { __rec?: string; __inv?: DOMMatrix }; t.__rec = (window as unknown as { __feet?: unknown }).__feet ? s.scene : undefined; if (t.__rec) t.__inv = sx.getTransform().inverse(); }
        p(sx, s.map, dt, s.vr.anchors, this.now); s.tex.sprS!.needsUpdate = true;
      }
      this.draw(s, r, !!p);
    }
    requestAnimationFrame((t2) => this.frame(t2));
  }

  /** When the visitor has come to a stand in an open room, its event plays once by itself: the room's own first board is pressed, so it is the
   *  same simulation and the same result. Anything he presses himself comes first. Not where nothing moves. */
  stood = { y: -1, at: 0 };
  private event(s: Stage, r: DOMRect) {
    if (s.done || !s.whole || s.iris < 1 || this.rm || !this.gpu() || s.calm || !this.painters.has(s.scene) || this.now - this.stood.at < 0.5 || r.top > 1 || r.bottom < innerHeight * 0.7 || AUTO_OFF()) return;
    const b = s.el.querySelector<HTMLElement>('[data-event]'); if (!b) return; s.done = true; b.click();
  }

  /** Still pictures and reduced motion: the room as its last press left it, drawn once over the painting (its living layer's still
   *  picture gives way to it). The clock handed to the painter is far past every beat, so each one is shown finished. */
  stillOf(s: Stage, p: Painter) {
    const key = `${this.pokes.get(s.scene) ?? 0}|${Math.round(s.map.w)}|${Math.round(s.map.h)}`, host = s.camEl; if (!host || key === s.drawnAt || !this.pokes.has(s.scene)) return; s.drawnAt = key;
    const c = (s.still ??= Object.assign(document.createElement('canvas'), { className: 'still' })), d = Math.min(devicePixelRatio, 2); if (!c.isConnected) host.prepend(c);
    c.width = Math.round(s.map.w * d); c.height = Math.round(s.map.h * d); const x = c.getContext('2d')!; x.setTransform(d, 0, 0, d, 0, 0); s.el.dataset.still = 'on'; const t = life.t; life.t = 0;
    p(x, s.map, 9, s.vr.anchors, STILL_T); life.t = t;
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
  /** Where a painted thing is on the screen now (client px): a painter's live point (stage px), else the manifest's anchor or object
   *  of that name, through the camera. The lines from the boards end here (lib/ui.ts). Null while its scene isn't laid out or seen. */
  /** (stage px; a third number is the height of the clear lane its line runs along before it turns to the point) */
  aims = new Map<string, number[]>();
  aim(scene: string, name: string): [number, number, number?] | null {
    const s = this.stages.find((x) => x.scene === scene); if (!s?.loaded) return null;
    const o = s.vr.objects.find((x) => x.id === name)?.box, a = s.vr.anchors[`aim.${name}`] ?? s.vr.anchors[name] ?? (o && [o[0] + o[2] / 2, o[1] + o[3] / 2]);
    const p = this.aims.get(`${scene}:${name}`) ?? (Array.isArray(a) && typeof a[0] === 'number' ? s.map.p(a as number[]) : null); if (!p) return null;
    const r = s.el.getBoundingClientRect(), [fx, fy, iz] = s.cam.c.front, x = r.left + r.width * 0.5 + (p[0] - fx * r.width) / iz, y = r.top + r.height * 0.5 + (p[1] - fy * r.height) / iz;
    return y < r.top || y > Math.min(r.bottom, innerHeight) || r.bottom < 0 || x < r.left || x > r.right ? null : p[2] === undefined ? [x, y] : [x, y, r.top + r.height * 0.5 + (p[2] - fy * r.height) / iz];
  }
  release(scene: string) { const s = this.stages.find((x) => x.scene === scene); if (s) Object.assign(s.cam.shot, { target: 0, k: 5, c: 2 * Math.sqrt(5) }); }

  /**
   * The room's camera: a slow dolly (4% closer) and a ~2 degree orbit across the scroll through the room, as parallax between depths
   * (deeper layers drift against the orbit, the props in front with it), plus an event's push-in. The DOM attachments ride with the front layer.
   */
  camera(s: Stage, dt: number, gpu: boolean) {
    const c = s.cam, sec = s.section.getBoundingClientRect(), prog = Math.max(0, Math.min(1, -sec.top / Math.max(innerHeight * 0.5, sec.height - innerHeight)));
    if (c.push.target > 0 && performance.now() > c.until) Object.assign(c.push, { target: 0, k: 22, c: 2 * Math.sqrt(22) }); // drift back, slower than the push
    c.dolly.target = s.whole ? 0 : 0.04 * prog; c.orbit.target = prog * 2 - 1;
    if (this.rm || !gpu) { c.dolly.x = c.orbit.x = c.push.x = c.shot.x = 0; c.push.target = 0; c.shot.target = 0; } else { step(c.dolly, dt); step(c.orbit, dt); step(c.push, dt); step(c.shot, dt); }
    const push = Math.max(0, c.push.x), w = Math.min(1.2, push / 0.15) * 0.5, sh = Math.max(0, Math.min(1, c.shot.x)), shZ = 1 + (c.shotZ - 1) * sh;
    const cx = 0.5 + (c.ev[0] - 0.5) * w + (c.shotAt[0] - 0.5) * sh, cy = 0.5 + (c.ev[1] - 0.5) * w + (c.shotAt[1] - 0.5) * sh;
    const sv = (this.scrollV.x / 3000) * 0.01, px = this.px.x, py = this.py.x;
    // per depth: dolly strength, extra overscan (so a shift never shows an edge), orbit and pointer drift as a share of the stage
    const D = { far: [0.4, 1.05, -0.006, -0.008], mid: [0.7, 1.025, -0.003, -0.004], front: [1, 1, 0, 0], fore: [1.4, 1.02, 0.012, 0.008] } as const;
    for (const k of ['far', 'mid', 'front', 'fore'] as const) {
      const [dk, over, orb, pk] = D[k], Z = over * (1 + c.dolly.x * dk) * (1 + push * (k === 'far' ? 0.5 : 1)) * shZ, h = 0.5 / Z;
      const x = cx + c.orbit.x * orb + px * pk, y = cy + (k === 'front' ? 0 : py * pk + sv * dk);
      c.c[k] = [Math.max(h, Math.min(1 - h, x)), Math.max(h, Math.min(1 - h, y)), 1 / Z];
    }
    // what the page lays over the painting rides with the front layer: the same transform, as a CSS matrix
    const [fx, fy, iz] = c.c.front, Z = 1 / iz, css = Z === 1 && fx === 0.5 && fy === 0.5 ? '' : `matrix(${Z.toFixed(4)},0,0,${Z.toFixed(4)},${(s.rect.width * (0.5 - fx * Z)).toFixed(1)},${(s.rect.height * (0.5 - fy * Z)).toFixed(1)})`;
    if (css !== c.css && s.camEl) { c.css = css; s.camEl.style.transform = css; }
  }

  draw(s: Stage, r: DOMRect, spr: boolean) {
    const gl = this.gl!, u = this.program!.uniforms, dpr = this.renderer!.dpr;
    Object.assign(u.tFar, { value: s.tex.far }); Object.assign(u.tMid, { value: s.tex.mid ?? this.empty }); Object.assign(u.tFront, { value: s.tex.front }); Object.assign(u.tFore, { value: s.tex.fore ?? this.empty }); u.uHasFore.value = s.tex.fore ? 1 : 0;
    u.tSprS.value = spr ? s.tex.sprS : this.empty; u.uHasSpr.value = spr ? 1 : 0; u.uHasMid.value = s.tex.mid ? 1 : 0;
    u.uMap.value = s.uMap; u.uCFar.value = s.cam.c.far; u.uCMid.value = s.cam.c.mid; u.uCFront.value = s.cam.c.front; u.uCFore.value = s.cam.c.fore;
    u.uPaint.value = this.rm || s.iris < 0 ? 1 : Math.min(1, s.iris * 1.25); u.uLamp.value = [(this.lamp.x - r.left) / r.width, (this.lamp.y - r.top) / r.height, 170, this.lamp.on ? 1 : 0]; u.uStage.value = [r.width, r.height];
    gl.viewport(Math.round(r.left * dpr), Math.round((innerHeight - r.bottom) * dpr), Math.round(r.width * dpr), Math.round(r.height * dpr));
    this.mesh!.draw();
  }

  /** A case's stop: the tram ride down Dalal Street to its building, the title card on the signboard, the arrival, then the iris on
   *  the door. Still tier: the open door drawn once, then a cut. Reduced motion: the open door held still, then a crossfade (.rm .iris). */
  stop(s: Stage, dt = 1 / 60) {
    const vh = innerHeight, sec = s.section.getBoundingClientRect(), top = sec.top, raw = (-top - vh * (RIDE + ARRIVE)) / (vh * IRIS), still = (this.tier === 'lite' || s.calm) && !this.rm;
    // the door opens on a ready room: a room's code loads 2.5 screens ahead (lib/rooms.tsx), so only a jump into the iris itself can
    // reach it first; until the painter is registered (3 s at most, if its code never comes) the street holds at the closed door.
    // A jump that lands in the room (raw >= 1) skips the arrival as before: the room at once, its figures as its code arrives.
    const t0 = rooms.open[s.scene], waiting = (raw < 1 || s.late) && !this.painters.has(s.scene) && !!s.section.closest('[data-island]') && (t0 === undefined || performance.now() - t0 < 3000);
    // whoever is faster than his connection stands before the closed door until the room's painting has come; then it opens by itself
    const blank = !s.shown(), to = waiting || blank ? 0 : still ? (raw > 0.3 ? 1 : 0) : Math.max(0, Math.min(1, raw)); if (sec.bottom < 0) s.late = false; else if (blank && raw > 0) s.late = true; else if (!blank && !waiting && (s.iris < 0 || s.iris >= to)) s.late = false;
    const iris = s.late && !blank ? Math.min(to, Math.max(0, s.iris) + dt * 3) : to;
    if (iris !== s.iris) { s.iris = iris; s.section.style.setProperty('--iris', iris.toFixed(4)); if (s.whole) s.section.toggleAttribute('data-open', iris > 0.5); }
    if (top >= vh || sec.bottom < 0 || iris >= 1) { s.seen = false; s.past = top < vh; } // (off screen: the next visit starts afresh, or finds it all done)
    if (top >= vh || sec.bottom < 0 || iris >= 1) return; // drawn only while the stop is on screen
    if (!St) { if (scrollY > 2) fetchStreet(); return; }
    const iEl = s.el.querySelector<HTMLElement>('.iris > .street'), P = this.layOut(s); if (!iEl || !P) return;
    const { W, H } = P, pk = this.keyOf(s), busy = St.BUSY[s.scene] ?? true; if (!P.ready) P.work(1e4); // (somebody is already here: it is painted to the end before it shows, never a stand-in)
    const rideTo = still || this.rm ? 1 : Math.max(0, Math.min(1, (vh - top) / (vh * (1 + RIDE)))), t = this.rm || still ? 0 : ((window as unknown as { __streetT?: number }).__streetT ?? this.now); // (__streetT: tests only, the walkers' clock)
    const arriveTo = still || this.rm ? 1 : Math.max(0, Math.min(1, (-top - vh * RIDE) / (vh * ARRIVE)));
    // the scroll says where the tram should be and when the arrival may begin; time does the rest (lib/pace): the tram runs there like a
    // tram, the Investigator gets off once it stands, and whoever scrolls on leaves them to it. The tram waits while he is stepping
    // down; he waits aboard while it runs. At once: reduced motion, Still, tests (__streetSnap: the arrival by the scroll's place)
    const snap = still || this.rm || !!(window as unknown as { __streetSnap?: boolean }).__streetSnap, U = P.U;
    if (!s.seen) { s.seen = true; St.rewind(P, s.past); s.came = s.past ? 1 : 0; s.tram = { x: St.slideOf(rideTo, W) / U, v: 0 }; }
    P.snap = snap; P.dt = slice(dt); P.clock += P.dt;
    if (snap) { s.tram = { x: St.slideOf(rideTo, W) / U, v: 0 }; s.came = arriveTo; }
    else {
      const off = s.came > 0.24 && s.came < 0.45; go(s.tram, off ? 0 : St.slideOf(rideTo, W) / U, St.TRAM.top, St.TRAM.up, St.TRAM.down, dt);
      if ((s.came > 0 || arriveTo > 0) && (s.came >= 0.45 || Math.abs(s.tram.x) < 0.01)) s.came = St.advance(P, s.came, P.dt);
    }
    const ride = St.rideOf(s.tram.x * U, W), arrive = s.came, moving = !snap && (s.tram.v !== 0 || (arrive > 0 && arrive < 1));
    if (s.arrive !== arrive) { s.arrive = arrive; s.section.style.setProperty('--arrive', arrive.toFixed(4)); }
    // redrawn every frame while anything lives in it; where nothing moves, when the ride or the arrival does
    const key = `${ride.toFixed(4)}|${arrive.toFixed(4)}|${pk}`; if (key === s.streetKey && !t && !P.settling && !moving) return; s.streetKey = key;
    P.few = this.saving > 0; const dpr = Math.min(devicePixelRatio, this.tier === 'high' ? 1.5 : 1, STEPS[this.saving].dpr);
    if (!this.street) { this.street = document.createElement('canvas'); this.streetX = this.street.getContext('2d')!; }
    const c = this.street; if (c.parentElement !== iEl) { iEl.prepend(c); this.stages.forEach((x) => { if (x !== s) x.streetKey = ''; }); }
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    s.section.style.setProperty('--tx', `${St.slideOf(ride, W).toFixed(1)}px`);
    const x = this.streetX!; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const [dx, dy] = St.drawStreet(x, P, ride, t, busy, arrive);
    P.log?.push({ k: 'glide', b: [rideTo, ride, arriveTo, arrive, this.now] }); // (tests: where the scroll puts the ride and the arrival, and where they are drawn)
    s.section.style.setProperty('--ix', `${dx.toFixed(1)}px`); s.section.style.setProperty('--iy', `${dy.toFixed(1)}px`);
  }

  /** A stop's size: as wide as its stage, as high as the smallest the browser's own bars leave (so they come and go without a new painting). */
  private keyOf(s: Stage) { const i = s.el.querySelector<HTMLElement>('.iris'); return `${s.scene}|${Math.round(s.rect.width || innerWidth)}|${i?.clientHeight || innerHeight}`; }
  /** A stop's street, laid out (cheap) and ready to be painted; null while its signboard's lettering is not here yet. */
  private layOut(s: Stage): Painted | null {
    const pk = this.keyOf(s); let P = this.painted.get(pk); if (P) return P;
    const board = s.el.querySelector<HTMLElement>('.iris .tc-board'); if (!St || !board || document.fonts.status !== 'loaded') return null;
    const sr = s.el.getBoundingClientRect(), b = board.getBoundingClientRect(), tx = parseFloat(s.section.style.getPropertyValue('--tx')) || 0; if (!b.width) return null;
    const box = { l: Math.round(b.left - sr.left - tx), r: Math.round(b.right - sr.left - tx), t: Math.round(b.top - sr.top), b: Math.round(b.bottom - sr.top) }, [, W, H] = pk.split('|').map(Number);
    for (const k of [...this.painted.keys()]) if (k.startsWith(`${s.scene}|`)) this.painted.delete(k); // (its older size)
    P = St.prepare(W, H, St.STOPS[s.scene] ?? 'shop', St.BUSY[s.scene] ?? true, Math.max(0, this.stages.filter((x) => x.section.dataset.iris !== undefined).indexOf(s)), box);
    this.painted.set(pk, P); this.prepares.push(pk); return P;
  }
  /** All six stops are painted once the page is in use, in idle time, the nearest first, and kept: wherever somebody stops, the street is whole.
   *  One that is less than three screens away is painted on in every frame until it is done. */
  private painting = false;
  private plan() {
    if (!St || this.painting) return; const list = this.stages.filter((s) => s.section.dataset.iris !== undefined).map((s) => ({ s, far: Math.max(0, s.section.getBoundingClientRect().top, -s.section.getBoundingClientRect().bottom) })).sort((a, b) => a.far - b.far);
    for (const { s, far } of list) { const P = this.painted.get(this.keyOf(s)); if (P?.ready) continue;
      const near = far < innerHeight * 3, go = () => { this.painting = false; this.layOut(s)?.work(near ? 14 : 8); };
      if (near) return go(); this.painting = true; if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 200 }); else setTimeout(go, 16); return; }
  }

  /** Frames per second over the last `ms` (for the recordings). */
  fps(ms = 2000) { const f = this.frames, now = f.at(-1) ?? 0, w = f.filter((t) => now - t <= ms); return w.length > 1 ? ((w.length - 1) * 1000) / (w.at(-1)! - w[0]) : 0; }
}


/** Tests only: no event plays by itself (localStorage dsf-auto=off). */
const AUTO_OFF = () => { try { return localStorage.getItem('dsf-auto') === 'off'; } catch { return false; } };
/** Clear space kept between the menu and a painted sign under it (px). */
const SAFE_GAP = 8;
/** The tram's street and its six arrivals: fetched at the visitor's first move, a screen before the first ride needs them. */
let St: typeof import('./street') | null = null, asked = false;
const fetchStreet = () => { if (!asked) { asked = true; import('./street').then((m) => { St = m; }, () => { asked = false; }); } };
/** The menu's box, when it stands at the top of the screen (on a phone it is at the foot). */
function navBox() { const n = document.querySelector<HTMLElement>('.topnav'); if (!n) return null; const b = n.getBoundingClientRect(); return b.top > innerHeight / 2 ? null : { left: b.left, right: b.right, height: b.bottom }; }

/** The interactions that wake WebGL. */
const WAKE = ['scroll', 'wheel', 'pointermove', 'pointerdown', 'touchstart', 'keydown'] as const;
/** The end of a press or tap: its click (bubbling, so after the page's own handlers), or the gesture given up. */
const GESTURE_END = ['click', 'pointercancel', 'touchcancel', 'dragstart'] as const;

export const engine = new Engine();
if (typeof window !== 'undefined') (window as unknown as { __engine: Engine }).__engine = engine;

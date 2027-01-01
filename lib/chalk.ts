// Chalk lettering for BharatTerminal's quote board: Kalam Bold (OFL, Indian Type Foundry; public/fonts/kalam-board.woff2, subset to
// the board's characters, 7 KB, loaded only when the room is near). Each character sits a little off its line (turn, rise, size,
// seeded by the string, so a price keeps its hand while it stays up), then a grain is rubbed out of it so the slate shows through.
// The placeholder painting (mockups/dalal.html chalkSprite) letters the headings and the still views' prices the same way.
// Strings are drawn once into small sprites and reused; the board only blits them each frame.

export const CHALK_FAMILY = 'BoardChalk';
let loading: Promise<void> | null = null, ready = false;
export function loadChalk() {
  if (!loading) loading = new FontFace(CHALK_FAMILY, 'url(/fonts/kalam-board.woff2)', { weight: '700' }).load()
    .then((f) => { document.fonts.add(f); ready = true; cache.clear(); }).catch(() => {}); // sprites made in the stand-in font are redrawn
  return loading;
}

const rnd = (s: string, seed: number, i: number) => {
  let h = 2166136261 ^ seed; for (let j = 0; j < s.length; j++) h = Math.imul(h ^ s.charCodeAt(j), 16777619);
  h = Math.imul(h ^ Math.imul(i + 1, 374761393), 668265263); h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
let grain: HTMLCanvasElement | null = null;
const grainCanvas = () => {
  if (grain) return grain; const g = document.createElement('canvas'); g.width = g.height = 64; const x = g.getContext('2d')!;
  for (let i = 0; i < 300; i++) { const r = (j: number) => rnd('grain', 7, i * 5 + j); x.globalAlpha = 0.5 + r(0) * 0.5; x.fillRect(r(1) * 64, r(2) * 64, 2 + r(3) * 4, 1 + r(4) * 1.5); }
  return (grain = g);
};

const TALL = 64, LIMIT = 160, cache = new Map<string, HTMLCanvasElement>();
// new sprites allowed this frame: a frame that would make many (the room's first frame, 24 option prices refetched at once) spreads
// them over the next few frames instead of one long task; the caller keeps showing the tile's last sprite meanwhile
let budget = Infinity;
export const chalkBudget = (n: number) => { budget = n; };
export type ChalkOpts = { k?: number; seed?: number; rub?: number; jit?: number; /** drawn this tall (px): a big figure on a big screen stays sharp */ sh?: number };
/** A sprite of `s` in chalk, SH px high and `aspect` times as wide (cached, least recently used out); null when this frame's budget is spent. */
export function chalkSprite(s: string, col: string, aspect: number, { k = 0.66, seed = 0, rub = 0.5, jit = 1, sh: SH = TALL }: ChalkOpts = {}): HTMLCanvasElement | null {
  const a = Math.round(aspect * 4) / 4, key = `${s}|${col}|${a}|${k}|${seed}|${rub}|${SH}`, hit = cache.get(key);
  if (hit) { cache.delete(key); cache.set(key, hit); return hit; }
  if (budget <= 0) return null; budget--;
  const w = Math.max(8, Math.round(SH * a)), cv = document.createElement('canvas'); cv.width = w; cv.height = SH; const x = cv.getContext('2d')!;
  const fam = ready ? CHALK_FAMILY : 'cursive', chars = [...s], trk = 0.03;
  let size = SH * k; x.font = `700 ${size}px ${fam}`;
  let ws = chars.map((ch) => x.measureText(ch).width), tot = ws.reduce((p, q) => p + q, 0) + trk * size * (chars.length - 1);
  if (tot > w * 0.92) { const f = (w * 0.92) / tot; size *= f; x.font = `700 ${size}px ${fam}`; ws = chars.map((ch) => x.measureText(ch).width); tot *= f; }
  let cx = (w - tot) / 2; x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; const sp: number[][] = [];
  chars.forEach((ch, i) => {
    const r = (j: number) => rnd(s, seed, i * 4 + j) - 0.5, sc = 1 + r(2) * 0.1 * jit;
    x.save(); x.translate(cx + ws[i] / 2, SH / 2 + size * 0.1 + r(0) * size * 0.1 * jit); x.rotate(r(1) * 0.14 * jit); x.scale(sc, sc * (1 + r(3) * 0.08 * jit)); x.fillText(ch, 0, 0); x.restore();
    sp.push([(cx - size * 0.06) / w, (cx + ws[i] + size * 0.06) / w]); cx += ws[i] + trk * size;
  });
  spans.set(cv, sp);
  if (rub > 0) { x.globalCompositeOperation = 'destination-out'; x.globalAlpha = rub; const o = rnd(s, seed, 99) * 64; x.translate(-o, -o); x.fillStyle = x.createPattern(grainCanvas(), 'repeat')!; x.fillRect(0, 0, w + 64, SH + 64); }
  cache.set(key, cv); if (cache.size > LIMIT) cache.delete(cache.keys().next().value!);
  return cv;
}

/** A wiped tile: the chalk rubbed into a haze with a cloth, a few soft swipes (no lettering left). */
export function smudgeSprite(col: string, aspect: number, seed: number) {
  const a = Math.round(aspect * 4) / 4, key = `~smudge|${col}|${a}|${seed % 3}`, hit = cache.get(key); if (hit) return hit;
  const SH = TALL, w = Math.max(8, Math.round(SH * a)), cv = document.createElement('canvas'); cv.width = w; cv.height = SH; const x = cv.getContext('2d')!;
  x.strokeStyle = col; x.lineCap = 'round';
  for (let j = 0; j < 4; j++) { const r = (n: number) => rnd('smudge', seed % 3, j * 4 + n); x.globalAlpha = 0.05 + r(0) * 0.05; x.lineWidth = SH * (0.3 + r(1) * 0.15);
    x.beginPath(); x.moveTo(w * 0.08, SH * (0.3 + j * 0.13)); x.bezierCurveTo(w * 0.35, SH * (0.2 + r(2) * 0.5), w * 0.65, SH * (0.3 + r(3) * 0.5), w * 0.92, SH * (0.35 + j * 0.1)); x.stroke(); }
  x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 0.3; x.fillStyle = x.createPattern(grainCanvas(), 'repeat')!; x.fillRect(0, 0, w, SH);
  cache.set(key, cv); return cv;
}

// each sprite's characters, left to right, as shares of its width (for writing it on stroke by stroke)
const spans = new WeakMap<HTMLCanvasElement, number[][]>();
type Q = [number, number][];
/** Write a sprite on by hand: character by character, each drawn down from its top with a slight slant (strokes), `p` 0..1 of the
 *  whole. Returns where the chalk is (screen px), for the hand holding it. */
export function drawChalking(x: CanvasRenderingContext2D, q: Q, cv: HTMLCanvasElement | null | undefined, p: number): [number, number] {
  const [tl, tr, , bl] = q, at = (u: number, v: number): [number, number] => [tl[0] + (tr[0] - tl[0]) * u + (bl[0] - tl[0]) * v, tl[1] + (tr[1] - tl[1]) * u + (bl[1] - tl[1]) * v];
  if (!cv) return at(0.1, 0.5);
  const sp = spans.get(cv) ?? [[0.05, 0.95]], n = sp.length, w = cv.width, h = cv.height, f = Math.max(0, Math.min(1, p)) * n, k = Math.min(n - 1, Math.floor(f)), loc = f - k;
  x.save(); x.transform((tr[0] - tl[0]) / w, (tr[1] - tl[1]) / w, (bl[0] - tl[0]) / h, (bl[1] - tl[1]) / h, tl[0], tl[1]);
  x.beginPath();
  for (let i = 0; i < n; i++) { const l = Math.max(0, i < k ? 1 : i === k ? loc : 0); if (l <= 0) continue; const [a, b] = sp[i];
    // a character's strokes come down from its top, the front edge slanting like a hand's: done, it is whole
    const y = l >= 1 ? h : h * (0.1 + 0.95 * l), sl = l >= 1 ? 0 : h * 0.18; x.moveTo(a * w, 0); x.lineTo(b * w, 0); x.lineTo(b * w, Math.max(0, y - sl)); x.lineTo(a * w, y); x.closePath(); }
  x.clip(); x.drawImage(cv, 0, 0); x.restore();
  const [a, b] = sp[k]; return at(a + (b - a) * (0.3 + 0.4 * Math.sin(loc * Math.PI * 3) ** 2), 0.2 + 0.6 * loc);
}
/** Blit a sprite into a painted quad (TL, TR, BR, BL; affine fit). `reveal` 0..1 writes it on left to right. */
export function drawSprite(x: CanvasRenderingContext2D, q: Q, cv: HTMLCanvasElement | null | undefined, reveal = 1) {
  if (!cv) return;
  const [tl, tr, , bl] = q, w = cv.width, h = cv.height;
  x.save(); x.transform((tr[0] - tl[0]) / w, (tr[1] - tl[1]) / w, (bl[0] - tl[0]) / h, (bl[1] - tl[1]) / h, tl[0], tl[1]);
  const sw = reveal < 1 ? Math.max(1, w * (0.05 + 0.9 * reveal)) : w; x.drawImage(cv, 0, 0, sw, h, 0, 0, sw, h); x.restore();
}
export const aspectOf = (q: Q) => Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) / Math.max(1, Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]));

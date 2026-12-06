// The clerk's hand for NeuroFin's ledger: entries in Kalam (OFL, Indian Type Foundry; public/fonts/kalam-ledger.woff2, subset to
// the slips' words and digits, 8 KB) and the margin kinds in Mukta Vaani (OFL, Ek Type; Gujarati, muktavaani-ledger.woff2, 8 KB).
// Both load only when the room is near. Each string is drawn once into a sprite (a slight slope and wobble per letter, seeded by the
// string, as a pen writes) and reused; the painter blits it into the page's quads (lib/chalk.ts drawSprite).

export const INK = 'LedgerInk', GUJ = 'LedgerGuj';
let loading: Promise<void> | null = null, ready = false;
export function loadLedger() {
  if (!loading) loading = Promise.all([new FontFace(INK, 'url(/fonts/kalam-ledger.woff2)', { weight: '400' }), new FontFace(GUJ, 'url(/fonts/muktavaani-ledger.woff2)', { weight: '700' })].map((f) => f.load().then((g) => { document.fonts.add(g); })))
    .then(() => { ready = true; cache.clear(); }).catch(() => {});
  return loading;
}

const rnd = (s: string, i: number) => { let h = 2166136261; for (let j = 0; j < s.length; j++) h = Math.imul(h ^ s.charCodeAt(j), 16777619); h = Math.imul(h ^ Math.imul(i + 1, 374761393), 668265263); h ^= h >>> 13; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const SH = 48, LIMIT = 120, cache = new Map<string, HTMLCanvasElement>();
let budget = Infinity;
export const inkBudget = (n: number) => { budget = n; };

/** A sprite of `s` in the clerk's hand (or Gujarati when `guj`), SH px high and `aspect` times as wide; null when this frame's budget is spent. */
export function inkSprite(s: string, col: string, aspect: number, { guj = false, align = 'left' as 'left' | 'right' | 'center' } = {}): HTMLCanvasElement | null {
  const a = Math.round(aspect * 4) / 4, key = `${s}|${col}|${a}|${guj}|${align}`, hit = cache.get(key);
  if (hit) { cache.delete(key); cache.set(key, hit); return hit; }
  if (budget <= 0) return null; budget--;
  const w = Math.max(8, Math.round(SH * a)), cv = document.createElement('canvas'); cv.width = w; cv.height = SH; const x = cv.getContext('2d')!;
  const fam = ready ? (guj ? GUJ : INK) : guj ? 'sans-serif' : 'cursive', wt = guj ? 700 : 400;
  let size = SH * 0.78; x.font = `${wt} ${size}px ${fam}`; const m = x.measureText(s).width; if (m > w * 0.96) { size *= (w * 0.96) / m; x.font = `${wt} ${size}px ${fam}`; }
  x.fillStyle = col; x.textBaseline = 'middle';
  if (guj) { x.textAlign = align; x.fillText(s, align === 'left' ? w * 0.02 : align === 'right' ? w * 0.98 : w / 2, SH * 0.55); }
  else {
    // a pen: the line climbs a little, each letter sits a touch off it
    const chars = [...s], ws = chars.map((c) => x.measureText(c).width), tot = ws.reduce((p, q) => p + q, 0);
    let cx = align === 'left' ? w * 0.02 : align === 'right' ? w * 0.98 - tot : (w - tot) / 2; const slope = (rnd(s, 99) - 0.5) * 0.04;
    chars.forEach((c, i) => { x.save(); x.translate(cx, SH * 0.55 - (cx - w / 2) * slope + (rnd(s, i) - 0.5) * size * 0.06); x.rotate((rnd(s, i + 50) - 0.5) * 0.06); x.fillText(c, 0, 0); x.restore(); cx += ws[i]; });
  }
  cache.set(key, cv); if (cache.size > LIMIT) cache.delete(cache.keys().next().value!);
  return cv;
}

// The figure pipeline's art step (CAST.md): art/cast/<type>/<pose>.png -> public/cast/<type>/, for lib/figures.
//
// Source files: whole-body poses on a flat grey (#808080), any size, the figure upright, feet on the ground line. Per type a
// type.json: `max` (the largest on-screen height, CSS px, from CAST.md), `ref` (the pose whose height is the figure's height,
// default "stand"), `head` (head height as a fraction of the figure's), `regions` (clothing to recolour: a name, its colours in the
// art and a tolerance), optional `feet` overrides per pose ([x, y] in source px) and `loose` items (loose/<name>.png, each with its
// pivot and where it hangs in each pose, source px).
//
// For each pose: the grey removed (only grey reachable from the border, so grey clothing survives; edge pixels un-blended from the
// grey), trimmed, the feet anchor found (the bottom edge, centred on the lowest rows' ink), the body's width (rows at hip height),
// one mask per clothing region; exported at 2 x max (and at max) in WebP and AVIF, masks in lossless WebP. Writes manifest.json.
// usage: node scripts/cast-art.mjs [type ...]   (no type: every folder in art/cast)
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const SRC = 'art/cast', OUT = 'public/cast', GREY = 128, T0 = 10, T1 = 34; // grey distance: < T0 clear, > T1 solid
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

async function key(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, n = w * h, d = new Float32Array(n), bg = new Uint8Array(n);
  for (let i = 0; i < n; i++) d[i] = Math.max(Math.abs(data[i * 4] - GREY), Math.abs(data[i * 4 + 1] - GREY), Math.abs(data[i * 4 + 2] - GREY));
  // the background: grey-ish pixels connected to the border (a flood fill), so a grey shawl inside the figure is kept
  const st = []; for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
  while (st.length) { const i = st.pop(); if (bg[i] || d[i] >= T1) continue; bg[i] = 1; const x = i % w, y = (i / w) | 0;
    if (x > 0) st.push(i - 1); if (x < w - 1) st.push(i + 1); if (y > 0) st.push(i - w); if (y < h - 1) st.push(i + w); }
  const out = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    let a = data[i * 4 + 3] / 255;
    if (bg[i]) a *= Math.max(0, Math.min(1, (d[i] - T0) / (T1 - T0)));
    for (let c = 0; c < 3; c++) { const v = data[i * 4 + c]; out[i * 4 + c] = a > 0 ? Math.max(0, Math.min(255, Math.round(bg[i] ? (v - GREY * (1 - a)) / a : v))) : 0; }
    out[i * 4 + 3] = Math.round(a * 255);
  }
  // trim to the opaque pixels
  let L = w, R = -1, T = h, B = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (out[(y * w + x) * 4 + 3] > 8) { if (x < L) L = x; if (x > R) R = x; if (y < T) T = y; if (y > B) B = y; }
  if (R < 0) throw new Error(`${file}: nothing left after removing the grey`);
  const tw = R - L + 1, th = B - T + 1, px = Buffer.alloc(tw * th * 4);
  for (let y = 0; y < th; y++) out.copy(px, y * tw * 4, ((y + T) * w + L) * 4, ((y + T) * w + L + tw) * 4);
  return { px, w: tw, h: th, off: [L, T] };
}

const alphaAt = (k, x, y) => k.px[(y * k.w + x) * 4 + 3];
function feetOf(k) { // the bottom edge; x: the mean of the ink in the lowest 3% of rows
  let s = 0, m = 0; const y0 = Math.floor(k.h * 0.97);
  for (let y = y0; y < k.h; y++) for (let x = 0; x < k.w; x++) { const a = alphaAt(k, x, y); s += a * x; m += a; }
  return [m ? s / m : k.w / 2, k.h];
}
function bodyOf(k) { // the body's horizontal extent at hip to knee height (45-75% down): arms held out don't widen it
  let L = k.w, R = 0; for (let y = Math.floor(k.h * 0.45); y < k.h * 0.75; y++) for (let x = 0; x < k.w; x++) if (alphaAt(k, x, y) > 128) { if (x < L) L = x; if (x > R) R = x; }
  return [L, R];
}
function maskOf(k, reg) { // white, its alpha the pixel's closeness to the region's colours (and the pixel's own alpha)
  const cols = reg.colors.map(hex), tol = reg.tol ?? 30, m = Buffer.alloc(k.w * k.h * 4);
  for (let i = 0; i < k.w * k.h; i++) { const a = k.px[i * 4 + 3]; if (!a) continue;
    const dist = Math.min(...cols.map((c) => Math.max(Math.abs(k.px[i * 4] - c[0]), Math.abs(k.px[i * 4 + 1] - c[1]), Math.abs(k.px[i * 4 + 2] - c[2]))));
    const v = Math.max(0, Math.min(1, (tol - dist) / (tol * 0.35))); m[i * 4] = m[i * 4 + 1] = m[i * 4 + 2] = 255; m[i * 4 + 3] = Math.round(v * a); }
  // specks dropped: a pixel stays only if most of its neighbours are in the region too (the anti-aliased edge between two other
  // colours can pass for a third)
  const keep = Buffer.from(m);
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) { const i = y * k.w + x; if (!m[i * 4 + 3]) continue; let c = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if ((dx || dy) && X >= 0 && Y >= 0 && X < k.w && Y < k.h && m[(Y * k.w + X) * 4 + 3] > 64) c++; }
    if (c < 5) keep[i * 4 + 3] = 0; }
  return keep;
}
const raw = (buf, w, h) => sharp(buf, { raw: { width: w, height: h, channels: 4 } });

async function run(type) {
  const dir = path.join(SRC, type), cfg = JSON.parse(fs.readFileSync(path.join(dir, 'type.json'), 'utf8')), out = path.join(OUT, type);
  fs.mkdirSync(out, { recursive: true });
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.png') && !f.includes('.mask'));
  const keyed = Object.fromEntries(await Promise.all(files.map(async (f) => [f.replace(/\.png$/, ''), await key(path.join(dir, f))])));
  const ref = keyed[cfg.ref ?? 'stand']; if (!ref) throw new Error(`${type}: no ${cfg.ref ?? 'stand'}.png (the reference pose)`);
  const big = (2 * cfg.max) / ref.h, sizes = { '2x': big, '1x': big / 2 }; // export scale: the ref pose at 2 x and 1 x the largest on-screen height
  const man = { type, max: cfg.max, head: cfg.head ?? 0.14, ref: Math.round(ref.h * big), regions: Object.keys(cfg.regions ?? {}), poses: {}, loose: {} };
  let bytes = 0;
  for (const [pose, k] of Object.entries(keyed)) {
    const f = cfg.feet?.[pose] ? [cfg.feet[pose][0] - k.off[0], cfg.feet[pose][1] - k.off[1]] : feetOf(k), b = bodyOf(k), S = big;
    const W2 = Math.round(k.w * S), H2 = Math.round(k.h * S), sx = W2 / k.w, sy = H2 / k.h; // (the rounded image's own scale: the anchor on its bottom edge exactly)
    const e = { w: W2, h: H2, foot: [+(f[0] * sx).toFixed(1), +(f[1] * sy).toFixed(1)], body: [+(b[0] * sx).toFixed(1), +(b[1] * sx).toFixed(1)], src: {}, masks: {} };
    for (const [tag, s] of Object.entries(sizes)) {
      const w = Math.max(1, Math.round(k.w * s)), h = Math.max(1, Math.round(k.h * s)), img = raw(k.px, k.w, k.h).resize(w, h, { kernel: 'lanczos3' });
      await img.clone().webp({ quality: 88, alphaQuality: 100 }).toFile(path.join(out, `${pose}@${tag}.webp`));
      await img.clone().avif({ quality: 60 }).toFile(path.join(out, `${pose}@${tag}.avif`));
      e.src[tag] = { webp: `${pose}@${tag}.webp`, avif: `${pose}@${tag}.avif`, w, h };
      bytes += fs.statSync(path.join(out, `${pose}@${tag}.webp`)).size;
    }
    for (const [name, reg] of Object.entries(cfg.regions ?? {})) { // masks at 2 x (scaled down at run time for 1 x)
      await raw(maskOf(k, reg), k.w, k.h).resize(W2, H2).webp({ lossless: true }).toFile(path.join(out, `${pose}.${name}.webp`));
      e.masks[name] = `${pose}.${name}.webp`; bytes += fs.statSync(path.join(out, `${pose}.${name}.webp`)).size;
    }
    man.poses[pose] = e;
  }
  for (const [name, l] of Object.entries(cfg.loose ?? {})) { // loose items: keyed and trimmed the same way, at the 2 x scale
    const k = await key(path.join(dir, 'loose', `${name}.png`)), S = big, w = Math.round(k.w * S), h = Math.round(k.h * S);
    await raw(k.px, k.w, k.h).resize(w, h).webp({ quality: 88, alphaQuality: 100 }).toFile(path.join(out, `loose.${name}.webp`));
    bytes += fs.statSync(path.join(out, `loose.${name}.webp`)).size;
    // its pivot and its hanging points, in the trimmed 2 x images' px
    man.loose[name] = { src: `loose.${name}.webp`, w, h, pivot: [(l.pivot[0] - k.off[0]) * S, (l.pivot[1] - k.off[1]) * S], behind: !!l.behind,
      at: Object.fromEntries(Object.entries(l.at).map(([p, [x, y]]) => [p, [+((x - keyed[p].off[0]) * S).toFixed(1), +((y - keyed[p].off[1]) * S).toFixed(1)]])) };
  }
  fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(man, null, 1));
  console.log(`${type}: ${Object.keys(keyed).length} poses, ${Object.keys(man.loose).length} loose, ${(bytes / 1024).toFixed(0)} KB (WebP, both sizes, masks)`);
}

const types = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(SRC).filter((d) => fs.existsSync(path.join(SRC, d, 'type.json')));
for (const t of types) await run(t);

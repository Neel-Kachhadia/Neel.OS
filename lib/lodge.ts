// FleetRight's lodge, seen flat from across the street, roof to pavement: 24 rooms on four floors in two wings, a stair tower between
// them, the canopy over the door. Everything that moves is drawn here, for the room's painter and for its still picture
// (scripts/export-placeholders.mjs): who sleeps behind the lit windows, the floor that goes dark, the guests it leaves on the
// pavement, the inspector on his balcony with the four floor handles, and his verdict on the tower.
import { cut, ease, land, letter, part, type XY } from './actor';
import { folk, stand } from './person';
import { beds, type Lodge, type Verdict } from './fleetright-lodge';
import { birds, hash } from './sprites';
import { gone, WALK } from './pace';
import { FLOORS, floorOf, PER_WING, ROOMS, WINGS } from './fleetright-sim';

/** (image px) Windows: each wing's left edge, a window's width and the step to the next; each floor's top (the lowest floor first), its
 *  height. The tower; the inspector's feet and height on its balcony, his switch; the verdict's cloth; the pavement under the canopy. */
export const LODGE = {
  desktop: { wing: [62, 872], win: [130, 188], top: [520, 412, 304, 196], h: 78, tower: [596, 844], man: [704, 634, 146], post: [790, 634, 0.43], cloth: [606, 316, 228, 158], door: [452, 988, 822, 112], birds: [66, 150] },
  phone: { wing: [10, 234], win: [44, 51], top: [274, 212, 150, 88], h: 42, tower: [164, 226], man: [171, 329, 72], post: [212, 329, 0.2], cloth: [0, 0, 0, 0], door: [18, 372, 464, 60], birds: [8, 50] },
};
export type LodgeGeo = typeof LODGE.desktop;
export const roomBox = (G: LodgeGeo, i: number): [number, number, number, number] => { const f = floorOf(i), s = i % (WINGS * PER_WING), w = Math.floor(s / PER_WING), x = G.wing[w] + (s % PER_WING) * G.win[1]; return [x, G.top[f], x + G.win[0], G.top[f] + G.h]; };

const LIT = '#E3C478', INK = '#13231C', PAPER = '#D5DFCE', BRASS = '#A9853F';

export type Night = { lodge: Lodge; was: Lodge; verdict: Verdict | null; /** when each thing was pressed (s) */ at: { find?: number; close?: number; inspect?: number } };
/** Returns where the boards point: the room that would close next, the inspector's handle, the whole house. */
export function drawLodge(x: CanvasRenderingContext2D, G: LodgeGeo, P: (p: number[]) => number[], k: number, now: number, s: Night): { handle: XY } {
  const p = (a: number, b: number): XY => P([a, b]) as XY, box = (a: number, b: number, c: number, d: number): XY[] => [p(a, b), p(c, b), p(c, d), p(a, d)], { lodge: L, was, verdict: V, at } = s, port = G.win[0] < 60, T = at.inspect;
  const W = folk('fleetright');
  birds(x, now, 1e3 * k, p(0, G.birds[0])[1], p(0, G.birds[1])[1], k);
  const thrown = part(now, T, 220, 560), again = part(now, T, 1000, 1700), out = V ? V.floor : -1, before = beds(L.lit), after = V ? beds(L.lit, out) : before, total = after.reduce((a, b) => a + b, 0); let filled = 0;
  // the lit windows and who sleeps behind them: under the plan; then, once a floor has gone dark, as the inspector works it out again
  for (let i = 0; i < ROOMS; i++) {
    const [a, b, c, d] = roomBox(G, i), slow = L.plan === 'fewest' ? (i % 7) * 60 : 0, gone = was.lit[i] && !L.lit[i] ? part(now, L.plan === 'yours' ? at.close : at.find, 220 + slow, 330 + slow) : 1, dead = floorOf(i) === out && thrown > (i % 6) / 6; if (!(L.lit[i] ? !dead : gone < 1)) continue;
    x.globalAlpha = L.lit[i] || hash(Math.floor(gone * 9), i) > gone ? 1 : 0.3; cut(x, box(a, b, c, d), LIT); cut(x, box(a, d - G.h * 0.14, c, d), '#CDAE62', false); x.globalAlpha = 1;
    const n = V && again > 0 ? Math.min(after[i], Math.max(before[i], Math.round(total * again) - filled)) : before[i]; filled += after[i]; const h = G.h * 0.86;
    x.save(); x.beginPath(); { const [X0, Y0] = p(a, b), [X1, Y1] = p(c, d); x.rect(X0, Y0, X1 - X0, Y1 - Y0); } x.clip();
    if (W) for (let q = 0; q < n; q++) { const [X, Y] = p(a + (c - a) * (0.24 + q * 0.26), d + G.h * 0.3); stand(x, W[`g${(i * 2 + q) % 6}`], 'case', X, Y, h * k * (1.2 + hash(i * 3 + q) * 0.14), { face: q % 2 ? 1 : -1, mono: INK }); }
    x.restore(); cut(x, box((a + c) / 2 - (port ? 0.8 : 2), b, (a + c) / 2 + (port ? 0.8 : 2), d), '#3A4A3A', false);
  }
  // the dark floor: the whole storey, wing to wing
  if (V && thrown > 0) { const y0 = G.top[out] - (port ? 9 : 16), y1 = G.top[out] + G.h + (port ? 10 : 15), X1 = port ? 400 : 1450; cut(x, box(-10, y0, -10 + X1 * ease(thrown) + 10, y1), '#07100E', false); for (let i = out * WINGS * PER_WING; i < (out + 1) * WINGS * PER_WING; i++) if (thrown > ((i % 6) + 1) / 6.5) { const [a, b, c, d] = roomBox(G, i); cut(x, box(a, b, c, d), '#14241F'); cut(x, box((a + c) / 2 - (port ? 0.8 : 2), b, (a + c) / 2 + (port ? 0.8 : 2), d), '#07100E', false); }
    if (!port && thrown >= 1) { const my = (y0 + y1) / 2; letter(x, `FLOOR ${out + 1}`, ...p((G.wing[0] + G.wing[0] + 2 * G.win[1] + G.win[0]) / 2, my), 58 * k, '#D9C48F'); letter(x, 'CLOSED', ...p((G.wing[1] + G.wing[1] + 2 * G.win[1] + G.win[0]) / 2, my), 58 * k, '#D9C48F'); }
    if (port) { const d = part(now, T, 1700, 2000); if (d > 0) { const my = (y0 + y1) / 2 - 7, why = V.ok ? 'any one floor can close' : V.homeless ? `${V.homeless} ${V.homeless === 1 ? 'guest' : 'guests'} with no bed` : 'all rooms in one wing', z = 1.12 - 0.12 * land(d), w = 122 * z, h = 35, two = why.split(why.includes('floor') ? / (?=can)/ : / (?=with|one)/);
      // (the lowest floor is the one behind the inspector: there two boards, one on each wing, he stands between them)
      if (!out) { for (const [X, words] of [[80, [V.ok ? 'PASSED' : 'REFUSED']], [310, two]] as [number, string[]][]) { const q = 72 * z; cut(x, box(X - q, my - h, X + q, my + h), PAPER); cut(x, box(X - q + 4, my - h + 4, X + q - 4, my + h - 4), V.ok ? '#1B6B43' : '#8B2329'); words.forEach((s, i) => letter(x, s, ...p(X, my + (words.length > 1 ? i * 25 - 12 : 1)), (words.length > 1 ? 22 : 38) * k, words.length > 1 ? '#F0DFAE' : '#F2F4EA', 126 * k)); } }
      else { /* (one board across the dark floor) */ cut(x, box(195 - w, my - h, 195 + w, my + h), PAPER); cut(x, box(195 - w + 4, my - h + 4, 195 + w - 4, my + h - 4), V.ok ? '#1B6B43' : '#8B2329'); letter(x, V.ok ? 'PASSED' : 'REFUSED', ...p(195, my - 10), 40 * k, '#F2F4EA', 210 * k); letter(x, why, ...p(195, my + 19), 21 * k, '#F0DFAE', 218 * k); } } } }
  // the inspector on the balcony and his switch: four floor handles; he throws the one whose loss hurts most
  let grip: XY = [0, 0]; { const [qx, qy, ps] = G.post, z = ps * k, [px, py] = p(qx, qy), f = out < 0 ? 1 : out, hy = (i: number) => py - 300 * z + (3 - i) * 44 * z, swing = V ? land(thrown) : 0;
    cut(x, [[px - 7 * z, py], [px + 7 * z, py], [px + 6 * z, py - 160 * z], [px - 6 * z, py - 160 * z]], '#3A2A1F'); cut(x, [[px - 45 * z, py - 334 * z], [px + 44 * z, py - 336 * z], [px + 46 * z, py - 130 * z], [px - 46 * z, py - 129 * z]], BRASS); cut(x, [[px - 39 * z, py - 328 * z], [px + 38 * z, py - 329 * z], [px + 40 * z, py - 136 * z], [px - 40 * z, py - 135 * z]], INK);
    for (let i = FLOORS - 1; i >= 0; i--) { const y = hy(i) - 4 * z, a = i === f ? -0.95 + swing * 1.9 : -0.95, X0 = px + 2 * z, X1 = X0 - Math.cos(a) * 32 * z, Y1 = y + Math.sin(a) * 26 * z; if (!port) letter(x, String(i + 1), px + 25 * z, y, 26 * z, PAPER); const nx = Math.sin(a) * 4 * z, ny = Math.cos(a) * 4 * z; cut(x, [[X0 + nx, y + ny], [X1 + nx, Y1 + ny], [X1 - nx, Y1 - ny], [X0 - nx, y - ny]], '#D9C48F'); cut(x, Array.from({ length: 10 }, (_, j): XY => [X1 + Math.cos(j * 0.628) * 8 * z, Y1 + Math.sin(j * 0.628) * 8 * z]), i === f ? '#B4383C' : PAPER); if (i === f) grip = [X1, Y1]; }
    const [mx, my] = p(G.man[0], G.man[1]), H = G.man[2] * k, go = V ? ease(part(now, T, 60, 230)) * (1 - ease(part(now, T, 640, 900))) : 0, wr = V ? ease(part(now, T, 900, 1050)) * (1 - ease(part(now, T, 1700, 1900))) : 0, lever = Math.abs(2 * swing - 1) < 0.5 ? 1 : swing < 0.5 ? 0 : 2;
    if (W) stand(x, W.insp, go > 0.5 ? `f${f}${lever}` : wr > 0.4 ? (Math.sin(now * 22) > 0 ? 'w1' : 'w2') : 'stand', mx, my, H, { hold: ({ far }) => { const w = H * 0.13, h = H * 0.16, [a, b] = [far[0] - w * 0.3, far[1] - h * 0.72]; cut(x, [[a, b], [a + w, b - h * 0.05], [a + w * 1.02, b + h], [a + w * 0.02, b + h * 1.04]], '#5A2A1C'); cut(x, [[a + w * 0.07, b + h * 0.07], [a + w * 0.93, b + h * 0.03], [a + w * 0.94, b + h * 0.94], [a + w * 0.08, b + h * 0.97]], '#E9ECE0'); } });
    // the balcony's rail, in front of him
    const [tx0, tx1] = G.tower, ry = G.man[1] - G.man[2] * 0.36; for (let X = tx0 + (port ? 4 : 10); X < tx1; X += port ? 7 : 16) cut(x, box(X, ry, X + (port ? 1.2 : 3), G.man[1]), BRASS, false); cut(x, box(tx0 - (port ? 2 : 6), ry - (port ? 2 : 5), tx1 + (port ? 2 : 6), ry + (port ? 1 : 2)), '#CDAE62'); }
  // his verdict unrolls down the tower
  if (V && !port) { const d = part(now, T, 1700, 2050); if (d > 0) { const [sx, sy, sw, sh] = G.cloth, e = land(d), h = sh * e, col = V.ok ? '#1B6B43' : '#8B2329', [X, Y] = p(sx + sw / 2, sy); x.save(); x.beginPath(); { const [a, b] = p(sx - 8, sy - 8), [c, f] = p(sx + sw + 8, sy + h + 10); x.rect(a, b, c - a, f - b); } x.clip();
    cut(x, box(sx, sy, sx + sw, sy + h), PAPER); cut(x, box(sx + 6, sy, sx + sw - 6, sy + h - 6), col); cut(x, box(sx - 7, sy - 7, sx + sw + 7, sy + 3), '#3A2A1F'); cut(x, box(sx - 3, sy + h - 4, sx + sw + 3, sy + h + 6), '#3A2A1F');
    const top = Y - (sh - h) * k; letter(x, V.ok ? 'PASSED' : 'REFUSED', X, top + 42 * k, 58 * k, '#F2F4EA', (sw - 30) * k); const why = V.ok ? ['any one floor', 'can close'] : V.homeless ? [`${V.homeless} ${V.homeless === 1 ? 'guest' : 'guests'}`, 'with no bed'] : ['all rooms in', 'one wing']; why.forEach((q, i) => letter(x, q, X, top + (91 + i * 35) * k, 33 * k, '#F0DFAE', (sw - 30) * k)); x.restore(); } }
  // under the canopy: the porter; and, once a floor is dark, the guests who have no bed, with their cases
  { const [d0, d1, y, h] = G.door, n = V ? Math.min(port ? 9 : 11, V.homeless) : 0, out = V && T !== undefined ? now - T - 0.6 : -1;
    if (W) stand(x, W.porter, n && out > 0.5 ? 'look' : 'a', ...p(d0 + (port ? 70 : 34), y), h * 1.06 * k);
    for (let i = 0; i < n; i++) { const t = out - i * 0.16; if (t <= 0) continue; /* (one after the other, at a walk) */ const mid = (d0 + d1) / 2, X1 = d0 + (port ? 14 : 96) + (d1 - d0 - (port ? 28 : 140)) * (n > 1 ? i / (n - 1) : 0.5), tall = h * (0.94 + hash(i, 5) * 0.12), far = Math.abs(X1 - mid) / tall, d = gone(t, far, WALK), on = d < far, dir = Math.sign(X1 - mid) || 1, face = on ? dir : i % 2 ? -1 : 1, [X, Y] = p(mid + dir * d * tall, y + (i % 3) * (port ? 1.5 : 3)), H = tall * k; x.globalAlpha = Math.min(1, t * 4);
      if (W) stand(x, W[`g${i % 6}`], i % 4 === 1 ? 'up' : 'case', X, Y, H, { face, go: on ? { d, of: far } : undefined, seed: i, hold: ({ near: [hx, hy] }) => { cut(x, [[hx - H * 0.13, hy + H * 0.03], [hx + H * 0.13, hy + H * 0.03], [hx + H * 0.13, hy + H * 0.24], [hx - H * 0.13, hy + H * 0.24]], i % 3 ? '#5A3A22' : '#8A6B35'); cut(x, [[hx - H * 0.05, hy - H * 0.005], [hx + H * 0.05, hy - H * 0.005], [hx + H * 0.05, hy + H * 0.03], [hx - H * 0.05, hy + H * 0.03]], INK); } }); x.globalAlpha = 1; } }
  return { handle: grip };
}

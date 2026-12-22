// One drawing of a person, made into an image: drawn on a board kept on the CPU, trimmed to his ink. Shared by lib/baked (the page)
// and lib/bake-worker (off it).
import type { Who, Drawn } from './sprites';
import type { Baked } from './figures';

export type Draw = (x: CanvasRenderingContext2D, X: number, Y: number, h: number, w: Who) => Drawn;
export type One = Baked & { size: number; px: number; ph: number; gait: number };
/** A drawing asked of the worker: its size on screen, his place, height and pose, and the physics level (lib/physics quality). */
export type Job = { key: string; sx: number; sy: number; X: number; Y: number; h: number; w: Who; segs: number; calm: boolean };
type Surface = OffscreenCanvas | HTMLCanvasElement;
const mk = (w: number, h: number): Surface => (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
// (one drawing board, rasterised on the CPU: the finished drawing goes to the GPU once, as an ImageBitmap)
let board: Surface | null = null;

export function bakeOne(draw: Draw, sx: number, sy: number, X: number, Y: number, h: number, w: Who): One {
  const ax = Math.ceil(sx * h * 0.9) + 2, ay = Math.ceil(sy * h * 1.42) + 2, W = ax * 2, H = ay + Math.ceil(sy * h * 0.12) + 2;
  if (!board) board = mk(W, H); if (board.width < W || board.height < H) { board.width = Math.max(board.width, W); board.height = Math.max(board.height, H); }
  const o = board.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.clearRect(0, 0, board.width, board.height);
  o.setTransform(sx, 0, 0, sy, ax - sx * X, ay - sy * Y); // his feet on a whole px of the board, drawn at his own place
  const r = draw(o, X, Y, h, w), px = new Uint32Array(o.getImageData(0, 0, W, H).data.buffer);
  let l = W, t = H, rt = -1, b = -1;
  for (let y = 0; y < H; y++) for (let x = 0, i = y * W; x < W; x++) if (px[i + x]) { if (x < l) l = x; if (x > rt) rt = x; if (y < t) t = y; b = y; }
  if (rt < 0) { l = t = 0; rt = b = 0; }
  const cw = rt - l + 1, ch = b - t + 1, c = mk(cw, ch); (c.getContext('2d') as CanvasRenderingContext2D).drawImage(board, l, t, cw, ch, 0, 0, cw, ch);
  const rel = ([u, v]: [number, number]): [number, number] => [u - X, v - Y];
  return { im: 'transferToImageBitmap' in c ? c.transferToImageBitmap() : c, ax: ax - l, ay: ay - t, sx, sy, ph: w.phase ?? 0, gait: w.gait ?? 1, px: sy * h, size: cw * ch * 4,
    r: { near: rel(r.near), far: rel(r.far), papers: r.papers.map((p) => ({ poly: p.poly.map(rel), hand: rel(p.hand) })) } };
}

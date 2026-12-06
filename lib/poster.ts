// "The poster your visit made" (C3): a 1080×1350 one-sheet drawn in the browser from this visit (lib/visit.ts). Loaded only near the
// credits; drawn only when the visitor asks. Nothing leaves the browser.
import { building, STOPS } from './street';
import type { Visit } from './visit';

export const REPO: Record<string, string> = { artc: 'ARTC', inferscale: 'InferScale', fleetright: 'FleetRight', kavachpay: 'KavachPay', bharatterminal: 'BharatTerminal', neurofin: 'NeuroFin' };
const ORDER = Object.keys(REPO);
const C = { ink: '#13231C', paper: '#D5DFCE', celadon: '#C3D1BC', oxblood: '#7B1F24', brass: '#A9853F', teal: '#1F4B55', green: '#175C39', sand: '#D9C9A0' };
export type Bucket = 'morning' | 'afternoon' | 'dusk' | 'night';
const GROUND: Record<Bucket, string> = { morning: '#2B5C66', afternoon: C.green, dusk: C.teal, night: C.ink };

/** The time of day in India, as a bucket (no timestamp is kept). */
export function bucketOf(d = new Date()): Bucket {
  const h = ((d.getUTCHours() * 60 + d.getUTCMinutes() + 330) / 60) % 24;
  return h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 17 ? 'afternoon' : h >= 17 && h < 20 ? 'dusk' : 'night';
}

export type Facts = { cases: string[]; techniques: string[]; controls: string[]; eggs: string[]; closed: number; bucket: Bucket };
export function facts(v: Visit, bucket = bucketOf()): Facts {
  const cases = ORDER.filter((s) => v.cases.includes(s));
  const controls = [...new Set(v.controls.map((c) => c.slice(c.indexOf(':') + 1)).filter(Boolean))];
  return { cases: cases.map((s) => REPO[s]), techniques: v.techniques, controls, eggs: v.eggs, closed: cases.length, bucket };
}

/** The same facts as plain sentences: the poster's alt text and the visible list beside it. */
export function lines(f: Facts, name: string): string[] {
  const list = (a: string[], none: string) => (a.length ? a.join(', ') : none);
  return [
    `Starring ${name}`,
    `Cases opened: ${list(f.cases, 'none yet')}`,
    `Techniques used: ${list(f.techniques, 'none yet')}`,
    `Controls tried: ${list(f.controls, 'none yet')}`,
    ...(f.eggs.length ? [`Special appearances by ${f.eggs.join(', ')}`] : []),
    `Cases closed: ${f.closed} of 6`,
  ];
}

const W = 1080, H = 1350;
function wrap(x: CanvasRenderingContext2D, text: string, cx: number, y: number, max: number, lh: number) {
  const words = text.split(' '); let line = '';
  for (const w of words) { const t = line ? `${line} ${w}` : w; if (x.measureText(t).width > max && line) { x.fillText(line, cx, y); y += lh; line = w; } else line = t; }
  if (line) x.fillText(line, cx, y); return y + lh;
}
/** Lettered like the site's display lines: hard offset extrusion, ink outline, two-tone face. */
function letter(x: CanvasRenderingContext2D, text: string, cx: number, y: number, px: number, font: string) {
  x.font = `${px}px ${font}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  for (let i = 10; i >= 1; i--) { x.fillStyle = i === 10 ? C.ink : C.oxblood; x.fillText(text, cx + i * px * 0.009, y + i * px * 0.009); }
  x.strokeStyle = C.ink; x.lineWidth = px * 0.09; x.strokeText(text, cx, y);
  x.fillStyle = C.paper; x.fillText(text, cx, y);
  x.save(); x.beginPath(); x.rect(0, y - px * 0.3, W, px); x.clip(); x.fillStyle = C.celadon; x.fillText(text, cx, y); x.restore();
}

export async function draw(c: HTMLCanvasElement, f: Facts, name: string) {
  const css = getComputedStyle(document.documentElement), display = css.getPropertyValue('--f-display').trim() || 'serif', body = css.getPropertyValue('--f-body').trim() || 'sans-serif';
  await Promise.all([document.fonts.load(`120px ${display}`), document.fonts.load(`600 40px ${body}`), document.fonts.load(`400 24px ${body}`)]).catch(() => {});
  c.width = W; c.height = H; const x = c.getContext('2d')!;
  // ground: the time of day
  x.fillStyle = GROUND[f.bucket]; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(19,35,28,.25)'; x.fillRect(0, 0, W, 240);
  // title
  x.fillStyle = C.paper; x.textAlign = 'center'; x.font = `600 34px ${body}`; x.fillText('NEEL KACHHADIA', W / 2, 96);
  x.font = `600 24px ${body}`; x.fillText('in', W / 2, 134);
  letter(x, 'THE DALAL', W / 2, 262, 132, display); letter(x, 'STREET FILES', W / 2, 400, 132, display);
  // the skyline: the six case buildings, the opened ones lit, the rest dark
  const g = 960, slot = (W - 100) / 6, opened = new Set(f.cases);
  x.fillStyle = 'rgba(19,35,28,.35)'; for (let i = 0; i < 9; i++) x.fillRect(30 + i * 118, g - 220 - ((i * 37) % 60), 104, 260); // far row
  ORDER.forEach((s, i) => {
    const l = 50 + i * slot + 8, r = l + slot - 16, top = g - 300 - (i % 3) * 36, board = { l: l + 10, r: r - 10, t: top + 64, b: top + 104 };
    building(x, STOPS[s], l, r, top, g, board, 300);
    x.fillStyle = C.ink; x.fillRect(board.l, board.t, board.r - board.l, board.b - board.t); x.strokeStyle = C.brass; x.lineWidth = 3; x.strokeRect(board.l + 3, board.t + 3, board.r - board.l - 6, board.b - board.t - 6);
    x.fillStyle = C.paper; x.font = `600 ${REPO[s].length > 11 ? 17 : 21}px ${body}`; x.textAlign = 'center'; x.fillText(REPO[s], (l + r) / 2, board.t + 27);
    if (!opened.has(REPO[s])) { x.fillStyle = 'rgba(19,35,28,.72)'; x.fillRect(l - 8, top - 40, r - l + 16, g - top + 40); }
  });
  x.fillStyle = C.ink; x.fillRect(0, g, W, 26); x.fillStyle = C.brass; x.fillRect(0, g + 12, W, 2);
  // the stamp
  const st = `CASES CLOSED ${f.closed} OF 6`; x.font = `600 34px ${body}`; const sw = x.measureText(st).width / 2 + 34;
  x.save(); x.translate(W - 60 - sw, 505); x.rotate(-0.1); x.fillStyle = C.paper; x.fillRect(-sw, -48, sw * 2, 96); x.strokeStyle = C.oxblood; x.lineWidth = 6; x.strokeRect(-sw + 10, -38, sw * 2 - 20, 76);
  x.fillStyle = C.oxblood; x.textAlign = 'center'; x.fillText(st, 0, 12); x.restore();
  // billing block, on its own ink
  x.fillStyle = C.ink; x.fillRect(60, 1010, W - 120, 300);
  x.textAlign = 'center'; x.fillStyle = C.paper; x.font = `400 22px ${body}`; x.fillText('starring', W / 2, 1052);
  x.font = `600 46px ${body}`; x.fillText(name, W / 2, 1102);
  x.fillStyle = C.sand; x.font = `600 22px ${body}`;
  let y = wrap(x, f.cases.length ? `Cases opened: ${f.cases.join(' · ')}` : 'No case opened yet', W / 2, 1146, W - 200, 30);
  x.fillStyle = C.paper; x.font = `400 21px ${body}`;
  if (f.techniques.length) y = wrap(x, `Techniques: ${f.techniques.join(' · ')}`, W / 2, y, W - 200, 28);
  if (f.controls.length) y = wrap(x, `Controls tried: ${f.controls.slice(0, 4).join(' · ')}${f.controls.length > 4 ? ` and ${f.controls.length - 4} more` : ''}`, W / 2, y, W - 200, 28);
  if (f.eggs.length) wrap(x, `Special appearances by ${f.eggs.join(' · ')}`, W / 2, y, W - 200, 28);
  x.fillStyle = C.paper; x.font = `400 18px ${body}`; x.fillText('Made in your browser from this visit · nothing uploaded', W / 2, 1338);
}

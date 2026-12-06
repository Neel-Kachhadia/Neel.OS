// "The poster your visit made" (C3): a 1080×1350 one-sheet drawn in the browser from this visit (lib/visit.ts), composed like the
// intro poster: the painted dusk street (the intro's own painting, cropped around the clock tower), the six case buildings painted in the street's dabs with their
// windows lit for the cases opened, the title lettered like the site, a film poster's billing block. Loaded only near the credits;
// drawn only when the visitor asks. Nothing leaves the browser.
import { front, run, grain, STOPS } from './street';
import type { Visit } from './visit';

export const REPO: Record<string, string> = { artc: 'ARTC', inferscale: 'InferScale', fleetright: 'FleetRight', kavachpay: 'KavachPay', bharatterminal: 'BharatTerminal', neurofin: 'NeuroFin' };
const ORDER = Object.keys(REPO);
const C = { ink: '#13231C', paper: '#D5DFCE', celadon: '#C3D1BC', oxblood: '#7B1F24', brass: '#A9853F', sand: '#D9C9A0' };
export type Bucket = 'morning' | 'afternoon' | 'dusk' | 'night';
// the hour in India tints the painting a little (no timestamp is kept)
const TINT: Record<Bucket, string> = { morning: 'rgba(213,223,206,.10)', afternoon: 'rgba(169,133,63,.10)', dusk: 'rgba(0,0,0,0)', night: 'rgba(19,35,28,.35)' };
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
const INVITE = 'No case opened yet: open the cases on Dalal Street and this poster fills in';
/** The same facts as plain sentences: the poster's alt text and the visible list beside it. */
export function lines(f: Facts, name: string): string[] {
  if (!f.closed) return [`Starring ${name}`, INVITE];
  return [`Starring ${name}`, `Cases opened: ${f.cases.join(', ')}`, ...(f.techniques.length ? [`Techniques used: ${f.techniques.join(', ')}`] : []),
    ...(f.controls.length ? [`Controls tried: ${f.controls.join(', ')}`] : []), ...(f.eggs.length ? [`Special appearances by ${f.eggs.join(', ')}`] : []), `Cases closed: ${f.closed} of 6`];
}

const W = 1080, H = 1350;
const img = (src: string) => new Promise<HTMLImageElement | null>((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
function wrap(x: CanvasRenderingContext2D, text: string, y: number, max: number, lh: number) {
  let line = '';
  for (const w of text.split(' ')) { const t = line ? `${line} ${w}` : w; if (x.measureText(t).width > max && line) { x.fillText(line, W / 2, y); y += lh; line = w; } else line = t; }
  if (line) x.fillText(line, W / 2, y); return y + lh;
}
/** Lettered like the site's display lines: hard offset extrusion, ink outline, two-tone face. */
function letter(x: CanvasRenderingContext2D, text: string, y: number, px: number, font: string) {
  x.font = `${px}px ${font}`; x.textAlign = 'center'; x.lineJoin = 'round';
  for (let i = 11; i >= 1; i--) { x.fillStyle = i === 11 ? C.ink : C.oxblood; x.fillText(text, W / 2 + i * px * 0.009, y + i * px * 0.009); }
  x.strokeStyle = C.ink; x.lineWidth = px * 0.09; x.strokeText(text, W / 2, y); x.fillStyle = C.paper; x.fillText(text, W / 2, y);
  x.save(); x.beginPath(); x.rect(0, y - px * 0.3, W, px); x.clip(); x.fillStyle = C.celadon; x.fillText(text, W / 2, y); x.restore();
}

export async function draw(c: HTMLCanvasElement, f: Facts, name: string) {
  const css = getComputedStyle(document.documentElement), display = css.getPropertyValue('--f-display').trim() || 'serif', body = css.getPropertyValue('--f-body').trim() || 'sans-serif';
  const [sky, scene, cast] = await Promise.all(['sky', 'scene', 'cast'].map((l) => img(`/scenes/intro/desktop/${l}@2x.webp`)));
  await Promise.all([document.fonts.load(`120px ${display}`), document.fonts.load(`600 40px ${body}`), document.fonts.load(`400 24px ${body}`)]).catch(() => {});
  c.width = W; c.height = H; const x = c.getContext('2d')!;
  // the intro's painted street at dusk, as on the site's phone poster
  x.fillStyle = '#1F4B55'; x.fillRect(0, 0, W, H);
  // the intro's desktop painting (sharp at this size), cropped tight around the clock tower: the arcade on the left and the block
  // on the right stay outside the frame (their corners would fall behind the case buildings), so no sliver of a building shows at
  // either edge; the clock sits just under the title, the case buildings stand in front of the tower's foot
  // (the street layers sit 145 px lower than the sky, so the clock clears the title; their top is open sky)
  [sky, scene, cast].forEach((i, n) => { if (!i) return; const k = i.width / 1440, sx = 545 * k, sw = 440 * k; x.drawImage(i, sx, 0, sw, (sw * H) / W, 0, n ? 145 : 0, W, H); });
  x.fillStyle = TINT[f.bucket]; x.fillRect(0, 0, W, H);
  // title, high on the sky
  x.textAlign = 'center'; x.fillStyle = C.paper; x.font = `600 36px ${body}`; x.fillText('NEEL KACHHADIA', W / 2, 92); x.font = `600 26px ${body}`; x.fillText('in', W / 2, 132);
  // both lines lettered to one width, as on the site
  const fit = (t: string) => { x.font = `100px ${display}`; return Math.min(170, (100 * 880) / x.measureText(t).width); };
  letter(x, 'THE DALAL', 262, fit('THE DALAL'), display); letter(x, 'STREET LEDGER', 392, fit('STREET LEDGER'), display);
  // the six case buildings along the foot of the street: windows lit where the case was opened
  const g = 1018, slot = W / 6, opened = new Set(f.cases);
  x.fillStyle = C.ink; x.fillRect(0, g, W, H - g);
  ORDER.forEach((s, i) => {
    const on = opened.has(REPO[s]), l = i * slot + 6, r = l + slot - 12, t = g - 250 - ((i * 2) % 3) * 22;
    run(front(x, { l, r, t, g, u: 330, seed: 101 + i * 17, lit: on ? 0.75 : 0.02, kind: STOPS[s], vp: [W / 2, 0] }));
    if (!on) { x.fillStyle = 'rgba(19,35,28,.4)'; x.fillRect(l - 2, t, r - l + 4, g - t); }
    const bt = t + 46; x.fillStyle = C.ink; x.fillRect(l + 4, bt, r - l - 8, 40); x.strokeStyle = C.brass; x.lineWidth = 2.5; x.strokeRect(l + 8, bt + 4, r - l - 16, 32);
    x.fillStyle = on ? C.paper : '#8FA39A'; x.font = `600 ${REPO[s].length > 11 ? 19 : 23}px ${body}`; x.textAlign = 'center'; x.fillText(REPO[s], (l + r) / 2, bt + 28);
  });
  grain(x);
  // the stamp, once a case is opened
  if (f.closed) { const st = `CASES CLOSED ${f.closed} OF 6`; x.font = `600 36px ${body}`; const sw = x.measureText(st).width / 2 + 30;
    x.save(); x.translate(60 + sw, 600); x.rotate(-0.08); x.fillStyle = C.paper; x.fillRect(-sw, -46, sw * 2, 92); x.strokeStyle = C.oxblood; x.lineWidth = 6; x.strokeRect(-sw + 9, -37, sw * 2 - 18, 74);
    x.fillStyle = C.oxblood; x.textAlign = 'center'; x.fillText(st, 0, 13); x.restore(); }
  // the billing block: a one-sheet's credits, set tight under the buildings
  x.textAlign = 'center'; let y = 1066;
  x.fillStyle = C.sand; x.font = `400 28px ${body}`; x.fillText('starring', W / 2, y); y += 60;
  x.fillStyle = C.paper; x.font = `600 64px ${body}`; x.fillText(name, W / 2, y); y += 50;
  x.fillStyle = C.sand; x.font = `600 32px ${body}`;
  if (!f.closed) y = wrap(x, INVITE, y, W - 160, 42);
  else {
    y = wrap(x, `in ${f.cases.join(' · ')}`, y, W - 140, 40);
    x.fillStyle = C.paper; x.font = `400 28px ${body}`;
    const more = [f.techniques.length ? `with ${f.techniques.join(' · ')}` : '', f.controls.length ? `and ${f.controls.slice(0, 3).join(' · ')}${f.controls.length > 3 ? ` +${f.controls.length - 3}` : ''}` : '', f.eggs.length ? `special appearances by ${f.eggs.join(' · ')}` : ''].filter(Boolean);
    for (const m of more) if (y < H - 60) y = wrap(x, m, y, W - 140, 36);
  }
  x.fillStyle = '#9FB3A6'; x.font = `400 20px ${body}`; x.fillText('neelkachhadia.vercel.app · made in your browser from this visit · nothing uploaded', W / 2, H - 22);
}

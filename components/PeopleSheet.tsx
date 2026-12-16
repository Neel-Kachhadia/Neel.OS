'use client';
// The review sheet's drawings (app/sheet): lib/broker's hand at close-up and room size, lib/people's people in both stories, and a
// live strip where two people walk, stop and turn (their physics).
import { useEffect, useRef } from 'react';
import { drawPerson, POSES, hand, type Pen } from '@/lib/people';
import { sign, type HandPose, type HandTrace } from '@/lib/broker';
import { STRIDE, type Who } from '@/lib/sprites';

const BG = '#C9D3BF', SKIN = '#7A5236';
function pen(x: CanvasRenderingContext2D, s: number): Pen { return { x, lw: 2.2 / s, sp: 4.4 / s, light: [-0.8, 0.6], px: s }; }

function useCanvas(w: number, h: number, draw: (x: CanvasRenderingContext2D, t: number, dt: number) => void, live = false) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, d = Math.min(2, devicePixelRatio || 1); c.width = w * d; c.height = h * d; const x = c.getContext('2d')!;
    let raf = 0, last = performance.now();
    const f = (now: number) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = BG; x.fillRect(0, 0, w, h); draw(x, now / 1000, dt); if (live) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [w, h, draw, live]);
  return <canvas ref={ref} style={{ width: w, height: h, maxWidth: '100%', display: 'block', background: BG }} />;
}

const HANDS: [string, HandPose, number][] = [['relaxed, back', POSES.relaxed, 1], ['gripping', POSES.grip, 1], ['one finger, palm in (buy)', POSES.one, -1], ['two, palm out (sell)', POSES.two, 1], ['three, palm in', POSES.three, -1], ['five, palm out', POSES.five, 1], ['a fist', POSES.fist, -1], ['four, palm out', sign(4, 'out'), 1], ['one, palm out (sell)', sign(1, 'out'), 1], ['two, palm in (buy)', sign(2, 'in'), -1], ['three, palm out', sign(3, 'out'), 1], ['four, palm in', sign(4, 'in'), -1]];
function Hands() {
  const draw = (x: CanvasRenderingContext2D) => {
    const seen: (HandTrace & { name: string })[] = [];
    HANDS.forEach(([name, pose, side], i) => { const cx = 110 + (i % 4) * 220, cy = 30 + Math.floor(i / 4) * 280, tr: HandTrace[] = []; x.save(); x.translate(cx, cy + 240); x.scale(240, -240); hand({ ...pen(x, 240), trace: tr }, [0, 0.04], Math.PI / 2, 0.8, pose, SKIN, side); x.restore(); seen.push({ ...tr[0], name });
      x.fillStyle = '#13231C'; x.font = '600 14px Mukta, sans-serif'; x.textAlign = 'center'; x.fillText(name, cx, cy + 266); });
    // every sign, both views, drawn off screen at close-up size (tests/hands.spec.ts counts the fingers held up)
    const o = document.createElement('canvas').getContext('2d')!, all: { n: number; palm: string; t: HandTrace }[] = [];
    for (let n = 0; n <= 5; n++) for (const palm of ['in', 'out'] as const) { const tr: HandTrace[] = []; o.save(); o.scale(240, -240); hand({ ...pen(o, 240), trace: tr }, [0, 0], Math.PI / 2, 0.8, sign(n, palm), SKIN, palm === 'out' ? 1 : -1); o.restore(); all.push({ n, palm, t: tr[0] }); }
    Object.assign(window, { __hands: seen, __signs: all });
  };
  return useCanvas(880, 870, draw);
}
function Small() {
  const draw = (x: CanvasRenderingContext2D) => {
    [12, 16, 24, 40].forEach((L, r) => HANDS.slice(0, 6).forEach(([, pose, side], i) => { const cx = 60 + i * 70, cy = 30 + r * 60; x.save(); x.translate(cx, cy + 40); x.scale(L, -L); hand(pen(x, L), [0, 0], Math.PI / 2, 1, pose, SKIN, side); x.restore(); }));
    x.fillStyle = '#13231C'; x.font = '600 13px Mukta, sans-serif'; ['12 px', '16 px', '24 px', '40 px'].forEach((s, r) => x.fillText(s, 470, 65 + r * 60));
  };
  return useCanvas(540, 270, draw);
}
const THEN: [string, Who][] = [
  ['kurta and dhoti', { kind: 'kurta', dhoti: '#E6E8DC', cloth: '#E8E6D8', hat: 'gandhi', seed: 3, pose: 'stand' }],
  ['bush shirt', { kind: 'shirt', cloth: '#C9D6C4', cloth2: '#2F4A45', seed: 7, pose: 'watch' }],
  ['jacket', { kind: 'jacket', cloth2: '#3D4A44', seed: 12, pose: 'read' }],
  ['the Investigator', { kind: 'coat', cloth2: '#5A4A38', seed: 21, age: 0.1, build: 0, hold: 'lamp', lit: 1, file: '#A9853F', pose: 'stand', raise: 0.6 }],
  ['sari', { kind: 'sari', cloth: '#175C39', cloth2: '#A9853F', seed: 5, pose: 'bag' }],
  ['errand boy', { kind: 'boy', cloth: '#D9CFB0', cloth2: '#5B4A33', seed: 9, pose: 'stand' }],
  ['tea boy', { kind: 'boy', cloth: '#E4DFC8', cloth2: '#3D3A33', seed: 14, pose: 'stand', hold: 'tray' }],
  ['conductor', { kind: 'conductor', cloth: '#B39A62', cloth2: '#5E4B2A', seed: 30, pose: 'stand' }],
  ['clerk, seated', { kind: 'shirt', cloth: '#9EB3AA', cloth2: '#1F4B55', seed: 31, pose: 'sit', pad: '#7B1F24', scribble: 1 }],
];
const NOW: [string, Who][] = [
  ['office, phone', { kind: 'office', cloth: '#D8E0E6', cloth2: '#2A3340', lanyard: '#1F4B55', seed: 41, hold: 'phone', pose: 'stand' }],
  ['T-shirt and jeans', { kind: 'tee', cloth: '#7B1F24', cloth2: '#33475B', seed: 42, pose: 'stand' }],
  ['delivery rider', { kind: 'rider', cloth: '#1F4B55', cloth2: '#2A2E2C', box: '#C9B98E', seed: 43, pose: 'stand' }],
  ['kurti and dupatta', { kind: 'kurti', cloth: '#A9853F', cloth2: '#2F3A36', seed: 44, pose: 'stand' }],
  ['sari, today', { kind: 'sari', cloth: '#1F4B55', cloth2: '#C9B98E', seed: 45, pose: 'stand', hold: 'phone' }],
  ['older man, kurta', { kind: 'kurta', cloth: '#E1E3D4', cloth2: '#B9C4B0', seed: 46, age: 0.85, pose: 'stand' }],
];
function Lineup({ who, h }: { who: [string, Who][]; h: number }) {
  const gap = h * 0.62, W = Math.max(540, who.length * gap + 60);
  const draw = (x: CanvasRenderingContext2D, t: number) => { who.forEach(([name, w], i) => { const X = 50 + gap * 0.5 + i * gap, Y = h * 1.12;
    drawPerson(x, X, Y, h, { ...w, face: 1, t, aim: w.hold === 'lamp' ? [X + h * 0.7, Y - h * 0.1] : undefined });
    if (h > 150) { x.fillStyle = '#13231C'; x.font = '600 13px Mukta, sans-serif'; x.textAlign = 'center'; x.fillText(name, X, Y + 22); } }); };
  return useCanvas(W, h * 1.12 + (h > 150 ? 34 : 12), draw, true);
}
function Walk() {
  const st = useRef({ a: 0, b: 0, va: 0, vb: 0 });
  const draw = (x: CanvasRenderingContext2D, t: number, dt: number) => {
    const h = 220, W = 900, s = st.current, cyc = t % 10;
    // A walks right and stops short, turns, walks back; B (the coat) walks left, stops, and comes back
    const target = (k: number) => (cyc < 4 ? (k ? 0.75 : 0.25) : cyc < 5 ? (k ? 0.75 : 0.25) : cyc < 9 ? (k ? 0.2 : 0.8) : (k ? 0.2 : 0.8));
    for (const k of [0, 1]) { const key = k ? 'b' : 'a', v = k ? 'vb' : 'va', want = target(k) * W, cur = (s as any)[key] || (k ? 0.2 : 0.8) * W, d = want - cur, sp = Math.max(-150, Math.min(150, d * 2.2));
      (s as any)[v] += (sp - (s as any)[v]) * Math.min(1, dt * 3); (s as any)[key] = cur + (s as any)[v] * dt; }
    const one = (key: 'a' | 'b', w: Who) => { const X = (st.current as any)[key], vx = (st.current as any)['v' + key], moving = Math.abs(vx) > 6, face = vx > 1 ? 1 : vx < -1 ? -1 : (w.face ?? 1);
      w.face = face; drawPerson(x, X, 250, h, { ...w, pose: moving || (w.gait ?? 0) > 0.05 ? 'walk' : 'stand', phase: X * face / (STRIDE * h), gait: Math.min(1, Math.abs(vx) / 60), face, t, dt, id: 'sheet.' + key }); };
    one('a', A); one('b', B);
  };
  return useCanvas(900, 290, draw, true);
}
const A: Who = { kind: 'sari', cloth: '#7B1F24', cloth2: '#1F4B55', seed: 51 }, B: Who = { kind: 'coat', cloth2: '#5A4A38', seed: 21, age: 0.1, build: 0, file: '#A9853F' };

export function PeopleSheet() {
  return (
    <>
      <h2>Hands, close up</h2><Hands />
      <h2>Hands at room size</h2><p>Under about 18 px long a hand is drawn as its silhouette (the palm and fingers together, the thumb apart).</p><Small />
      <h2>1950s Bombay</h2><Lineup who={THEN} h={260} /><p>At room size:</p><Lineup who={THEN} h={110} />
      <h2>Mumbai today</h2><Lineup who={NOW} h={260} /><p>At room size:</p><Lineup who={NOW} h={110} />
      <h2>Weight and cloth</h2><p>Two people walk, stop short and turn: the sari&rsquo;s pallu and the coat&rsquo;s tails swing and settle, the body leans into the start and back from the stop, the arms lag through the turn, a stop scuffs a little dust.</p><Walk />
    </>
  );
}

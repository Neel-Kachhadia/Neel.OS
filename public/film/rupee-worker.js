// "The Runaway Rupee": the film's own thread. It draws on the canvas handed to it (OffscreenCanvas), so nothing the site does while
// loading can stop it; without that, rupee.js runs the same lines on the page. Talks in small messages (see rupee.js).
(function (root) {
  'use strict';
  const inWorker = typeof document === 'undefined', say = (m) => (inWorker ? postMessage(m) : root.__rupeeOut(m)), now = () => performance.now();
  const HOLD = 0.2, SPIN = 26.704 / 1.925, OPEN = 30.35, FULL = 30.95, END = 32; // the coin spins at HOLD until the next shots are built; the clock fills the frame at FULL until the site is in
  const clk = () => Math.round(performance.timeOrigin + performance.now()), at = { run: clk() }; // (when each step was reached, by the wall clock)
  let film, t = 0, spin = 0, last = 0, built = false, site = false, dead = false, calm = false, clock = null, low = false, every = 0, acc = 0, W = 0, H = 0, k = 1, n = 0, slow = 0, quick = [], opened = false, log = { frames: 0, held: 0, worst: 0, ms: 0, dts: [] }, wordsAt = 0, t0 = 0;
  const WORDS = [[1.0, 'One rupee went missing.'], [4.5, 'Nobody noticed.'], [27.4, 'One man did.']];
  function fail(e) { if (dead) return; dead = true; say({ fail: String(e && e.message || e) }); }
  function step(ts) {
    if (dead) return; requestAnimationFrame(step); const d = last ? Math.min(100, ts - last) : 16.7; last = ts;
    if (every) { acc += d; if (acc < every - 3) return; acc = Math.min(acc - every, every); } // Calmer: an even 30
    try {
      const dt = (every ? Math.max(every, d) : Math.min(d, 50)) / 1000; let go = dt;
      if (!built && t + dt >= HOLD) go = 0; if (t >= FULL - 0.001 && !site && t < FULL + 0.1) { t = FULL; go = 0; }
      if (spin && built && go) { const full = Math.PI * 2, left = full - spin % full; if (left < SPIN * dt * 1.01) spin = 0; else go = 0; } // let go only on a whole turn
      if (!go && t < 1) { spin += SPIN * dt; log.held += dt; } t += go;
      while (wordsAt < WORDS.length && t >= WORDS[wordsAt][0]) say({ words: WORDS[wordsAt++][1] });
      if (!opened && t >= OPEN) { opened = true; say({ open: 1 }); }
      if (t >= END) { dead = true; log.ms = now() - t0; say({ end: 1, log: Object.assign({}, log, { size: [W, H, k] }) }); return; }
      film.frame(t, { spin, calm, clock }); if (!log.frames++) { t0 = now(); at.first = clk(); say({ first: 1, at }); } else if (log.dts.length < 9000) { log.dts.push(Math.round(d * 10) / 10); if (d > 25 && log.frames > 3) (log.slow = log.slow || []).push([Math.round(t * 100) / 100, Math.round(d), built ? 1 : 0]); }
      // the picture's own size gives way before its speed does: three steps down, never up again in one showing
      quick.push(d); if (quick.length > 24) { const m = quick.slice().sort((a, b) => a - b)[14]; quick = []; if (built && m > (every ? 40 : 18.6) && k > 0.5) { k *= 0.8; film.size(W, H, k); log.steps = (log.steps || 0) + 1; } }
    } catch (e) { fail(e); }
  }
  async function start(m) {
    at.told = clk(); calm = m.calm; low = m.low; every = m.half ? 1000 / 30 : 0; W = m.w; H = m.h; clock = m.clock; k = m.k || 1;
    if (inWorker) { if (!root.Rupee) importScripts('/film/rupee-gl.js', '/film/rupee-1.js'); const ff = (n, u) => { const f = new FontFace(n, 'url(' + u + ')'); return f.load().then((x) => self.fonts.add(x)); }; root.__fonts = Promise.all([ff('KalamL', '/fonts/kalam-ledger.woff2'), ff('Rozha', '/fonts/rozha-latin.woff2')]); }
    film = root.Rupee.Film(m.canvas, { low, scale: k }, () => {}); film.size(W, H, k); at.engine = clk(); await Promise.race([root.__fonts, new Promise((r) => setTimeout(r, 2500))]).catch(() => {}); at.fonts = clk();
    m.canvas.addEventListener('webglcontextlost', () => fail('context lost')); film.add(root.RupeeShots[0]); at.shot = clk(); await new Promise((r) => requestAnimationFrame((ts) => { step(ts); setTimeout(r, 60); })); // (on screen before anything else is built)
    // the other places, built one between frames while the coin spins
    try { if (inWorker) { const r = await fetch('/film/rupee-shots.js'); await r.text(); importScripts('/film/rupee-shots.js'); } else await root.__shots; for (const s of root.RupeeShots.slice(1)) { if (dead) return; film.add(s); await new Promise((r) => setTimeout(r, 24)); } for (const s of root.RupeeShots.slice(1)) { film.warm(s); await new Promise((r) => setTimeout(r, 24)); } built = true; say({ built: 1 }); } catch (e) { fail(e); }
  }
  function on(m) { if (m.start) start(m.start).catch(fail); if (m.clock) clock = m.clock; if (m.site) site = true; if (m.stop) { dead = true; if (film) film.lose(); } if (m.size && film) { W = m.size[0]; H = m.size[1]; film.size(W, H, k); } }
  if (inWorker) onmessage = (e) => on(e.data); else root.__rupeeIn = on;
})(typeof self !== 'undefined' ? self : globalThis);

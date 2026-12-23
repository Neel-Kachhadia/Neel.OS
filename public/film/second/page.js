// "10:31" (?film=second): the page's side of the opening film. The picture is drawn by worker.js on its own thread; this does what only the page can: the visitor's hand
// (mouse, finger, Space), Skip, the words for screen readers, where the hero's clock is, the way out. Skip comes once the hero and ARTC are in; a failure never holds the site.
(function (root) {
  'use strict';
  const F = root.__film, d = document, html = d.documentElement, el = d.getElementById('film'); if (!F || !el || F.over) return;
  const box = el.querySelector('.fb'), said = el.querySelector('.fs'), tip = d.createElement('p'), skip = el.querySelector('.sk'), phone = innerWidth < innerHeight, T0 = performance.now(), log = F.log = { pages: [], end: 0 }, NAME = '10:31, a film of one minute';
  const share = (k) => (F.in[k] ? Promise.resolve() : new Promise((r) => F.on.push((x) => { if (x === k) r(); })));
  tip.className = 'tip'; tip.hidden = true; tip.setAttribute('aria-hidden', 'true'); box.append(tip); // (the live region says the same)
  let over = false, can = false, port = null, canvas = F.canvas || null, tell = () => {}, opened = false, asking = false;
  const name = () => el.setAttribute('aria-label', NAME + (can ? '' : ', loading')), open = () => { if (!opened) { opened = true; root.dispatchEvent(new Event('film:open')); } };
  // the clock on the hero's tower, where the site draws it (in the poster's crop: 1440 x 900, or 390 x 844 on a tall screen)
  function clock() { const p = d.querySelector('[data-stage=intro] .painting'), b = p ? p.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight }, C = innerWidth < innerHeight ? [390, 844, 282, 230.5, 14] : [1440, 900, 855, 172, 28], k = Math.max(b.width / C[0], b.height / C[1]); return { x: b.left + (b.width - C[0] * k) / 2 + C[2] * k, y: b.top + (b.height - C[1] * k) / 2 + C[3] * k, r: C[4] * k }; }

  // ---------- the way out ----------
  function end(how) {
    if (over) return; over = F.over = true; log.end = performance.now() - T0; log.how = how; clearTimeout(guard); try { localStorage.setItem('seen', '1'); localStorage.setItem('seen-1031', '1'); } catch (e) { /* storage off */ }
    off.forEach((f) => f()); const a = d.activeElement, was = a && el.contains(a);
    const done = () => { tell({ stop: 1 }); root.__filmOff(); el.textContent = ''; el.classList.remove('second', 'thru', 'on'); if (was) { const t = d.querySelector('.skip'); if (t) { t.focus({ preventScroll: true }); t.blur(); } } root.dispatchEvent(new Event('film:end')); if (port) setTimeout(() => port.terminate(), 200); };
    open(); if (F.still) return done(); el.style.pointerEvents = 'none'; el.classList.add('thru'); const c = clock(), W = innerWidth, H = innerHeight;
    if (how === 'end' && canvas) { // the rupee, whole: the picture closes to its rim, then it lands on the hero's clock (words.js: its radius is 0.46 of the shorter side)
      const r = Math.min(W, H) * 0.455, s = c.r / r; canvas.style.transformOrigin = '50% 50%'; canvas.animate([{ transform: 'none', clipPath: `circle(${Math.hypot(W, H) / 2}px at 50% 50%)` }, { transform: 'none', clipPath: `circle(${r}px at 50% 50%)`, offset: 0.34 }, { transform: `translate(${(c.x - W / 2) * 0.35}px,${(c.y - H / 2) * 0.2 - H * 0.04}px) scale(${1 + (s - 1) * 0.62})`, clipPath: `circle(${r}px at 50% 50%)`, offset: 0.62 }, { transform: `translate(${c.x - W / 2}px,${c.y - H / 2}px) scale(${s})`, clipPath: `circle(${r}px at 50% 50%)`, opacity: 1, offset: 0.88 }, { transform: `translate(${c.x - W / 2}px,${c.y - H / 2}px) scale(${s})`, clipPath: `circle(${r}px at 50% 50%)`, opacity: 0 }], { duration: 1000, fill: 'both' }).finished.then(done, done);
    } else el.animate([{ clipPath: `circle(125vmax at ${c.x}px ${c.y}px)` }, { clipPath: `circle(0px at ${c.x}px ${c.y}px)` }], { duration: 520, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' }).finished.then(done, done);
  }
  const off = [], on = (t, e, f, o) => { t.addEventListener(e, f, o); off.push(() => t.removeEventListener(e, f, o)); }, guard = setTimeout(() => end('late'), 180000);

  // ---------- the visitor's hand: anywhere but Skip ----------
  const hand = { down: false, at: null, touch: false }; let sent = '', due = 0, keys = false; const send = () => { due = 0; const s = JSON.stringify(hand); if (s !== sent) { sent = s; tell({ hand: { ...hand } }); } }, soon = () => { if (!due) due = requestAnimationFrame(send); }, now = () => { if (due) cancelAnimationFrame(due); send(); };
  const place = (e) => { hand.at = [e.clientX / innerWidth, e.clientY / innerHeight]; hand.touch = e.pointerType !== 'mouse'; }; let finger = null; const let_ = () => { if (hand.down) { hand.down = false; finger = null; now(); } };
  on(el, 'pointermove', (e) => { if (e.pointerType === 'mouse' || e.pointerId === finger) { place(e); soon(); } }); on(el, 'pointerdown', (e) => { if (e.target.closest('.sk') || e.button > 0) return; if (finger !== null && e.pointerId !== finger) return let_(); finger = e.pointerId; place(e); hand.down = true; keys = false; now(); e.preventDefault(); });
  on(root, 'pointerup', (e) => { if (e.pointerId === finger) let_(); }); on(root, 'pointercancel', let_); on(root, 'blur', let_); on(d, 'visibilitychange', let_); on(el, 'contextmenu', (e) => e.preventDefault()); on(el, 'selectstart', (e) => e.preventDefault());
  on(root, 'keydown', (e) => { if (e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === ' ' && !(e.target.closest && e.target.closest('.sk'))) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) { hand.down = true; now(); } } else if (can && (e.key === 'Escape' || e.key === 'Enter')) { e.preventDefault(); e.stopPropagation(); end('skip'); } if (!keys) { keys = true; el.classList.toggle('keys', true); } }, true);
  on(root, 'keyup', (e) => { if (e.key === ' ') { e.preventDefault(); let_(); } }, true); on(skip, 'click', () => end('skip')); name();
  Promise.all([share('hero'), share('artc')]).then(() => { if (over) return; can = true; log.ready = performance.now() - T0; skip.hidden = false; name(); });

  // ---------- the film ----------
  const dims = () => { const k = Math.min(Math.min(devicePixelRatio || 1, phone ? 2 : 1.5), Math.sqrt((phone ? 1.1e6 : 2.6e6) / (innerWidth * innerHeight))); return [Math.round(innerWidth * k), Math.round(innerHeight * k)]; };
  let rt = 0; on(root, 'resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (!over && canvas) tell({ size: dims() }); }, 160); });
  const site = Promise.all([share('hero'), Promise.race([share('live'), new Promise((r) => root.addEventListener('film:open', () => setTimeout(r, 1700), { once: true }))])]);
  function hear(m) {
    if (over) return; if (m.first) { F.first = performance.now(); log.live = performance.now() - T0; log.at = m.at; el.classList.add('on'); } if (m.words) said.textContent = m.words; if (m.ask) { asking = true; el.classList.add('ask'); tip.textContent = phone || hand.touch ? 'Press and hold' : 'Press and hold, or hold Space'; tip.hidden = false; said.textContent = 'He looks at you. ' + (F.again ? 'You came back.' : 'I’m out of time.') + ' Lend me yours. Press and hold anywhere, or hold the Space key.'; } if (m.how) { asking = false; el.classList.remove('ask'); tip.hidden = true; log.part = m.how; }
    if (m.open) { open(); site.then(() => tell({ site: 1 })); } if (m.log) log.film = m.log; if (m.end) end('end'); if (m.fail) { console.warn('[film] ' + m.fail); if (port) port.terminate(); port = null; stills(); }
  }
  // the whole story in still pictures from the film itself: reduced motion, Still, and wherever it cannot be drawn
  const STILLS = [['', 'A monsoon morning in Bombay. A whole street hangs upside down in one raindrop.'], ['10:31.', 'He presses his watch, and borrows one minute. The street stops in mid air: a bus tipping over, a telegraph man on a bicycle under it, a tram a breath away.'], ['', 'Only the Investigator still walks. He lifts an umbrella out of a doorway, and opens a lane for the bicycle.'], ['', 'He turns the taxi’s meter up to its limit.'], ['', 'He pulls the signal, so the short train goes first.'], ['', 'He lifts the tram’s pole off its bad wire.'], ['', 'He unhooks a chain on the bus. The stairs to the empty deck are open.'], ['You lend him your minute. He runs.', 'His watch has cracked, and he is out of time. He looks at you and asks: lend me yours.'], ['', 'He moves one mango, from Spending to Savings. The cart sits level.'], ['Now.', 'The bus is back on its wheels, the taxi has stopped, the tram has rolled to rest, and the cart runs through the middle of it all.'], ['Nobody noticed. Except you.', 'In his ledger he writes: 1 minute, borrowed from you. Paid. He tips his hat to you.'], ['', 'A hoarding above the street: Neel Kachhadia, in The Dalal Street Ledger. Backend engineer.']];
  async function stills() {
    if (over) return; F.still = true; el.classList.add('still'); if (canvas) canvas.remove(); canvas = null; let im = null; const cap = d.createElement('p'); cap.className = 'cap'; cap.setAttribute('aria-hidden', 'true'); const get = (i) => { const p = new Image(); p.alt = ''; p.className = 'rs'; p.src = '/film/second/still-' + (i + 1) + (phone ? '-p' : '') + '.avif'; return p.decode().then(() => p, () => p); };
    let next = get(0); for (let i = 0; i < STILLS.length; i++) { const p = await next; if (over) return; if (im) im.replaceWith(p); im = p; if (!i) { box.prepend(p); box.append(cap); el.classList.add('on'); F.first = F.first || performance.now(); } cap.textContent = STILLS[i][0]; log.pages.push(performance.now() - T0); said.textContent = (STILLS[i][0] + ' ' + STILLS[i][1]).trim(); if (i < STILLS.length - 1) next = get(i + 1); else open(); await new Promise((r) => setTimeout(r, STILLS[i][0] ? 2800 : 2300)); }
    await Promise.race([share('hero'), new Promise((r) => setTimeout(r, 4000))]); end('end');
  }
  function play() {
    const c = html.dataset.tierChoice, weak = c === 'mid' || (!c && phone && (navigator.hardwareConcurrency || 8) < 6), [w, h] = dims(), start = { w, h, k: 1, low: phone || weak, half: c === 'mid', calm: false, again: F.again }; canvas = d.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); canvas.width = w; canvas.height = h; box.appendChild(canvas);
    if (canvas.transferControlToOffscreen && root.Worker) { const o = canvas.transferControlToOffscreen(); start.canvas = o; port = new Worker('/film/second/made/film.js'); port.onmessage = (e) => hear(e.data); port.onerror = (e) => hear({ fail: e.message || 'worker' }); tell = (m, x) => port && port.postMessage(m, x || []); tell({ start }, [o]); }
    else { root.__secondOut = hear; const s = d.createElement('script'); s.src = '/film/second/made/film.js'; s.onload = () => { tell = (m) => root.__secondIn(m); start.canvas = canvas; tell({ start }); }; s.onerror = () => hear({ fail: 'script' }); d.head.appendChild(s); }
  }
  const gl = () => { try { const c = d.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }), ok = !!c; if (c) { const e = c.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } return ok; } catch (e) { return false; } };
  // the drop's picture first (a phone on 4G has one narrow road), then everything else
  const first = el.querySelector('.drop img'); if (F.still || !gl()) stills(); else if (!first || first.complete) play(); else { let went = false; const go = () => { if (!went) { went = true; play(); } }; first.onload = first.onerror = go; setTimeout(go, 1500); }
})(window);

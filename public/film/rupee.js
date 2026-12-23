// "The Runaway Rupee" (?film=rupee): the page's side of the opening film. Puts a canvas up, hands it to the film's own thread
// (rupee-worker.js), and does what only the page can: the words for screen readers, Skip, where the hero's clock is, the way out.
// Loading, Skip and the ending keep the comic film's rules (film.js): Skip once the hero and ARTC are in; a failure never holds the site.
(function (root) {
  'use strict';
  const F = root.__film, el = document.getElementById('film'), d = document, html = d.documentElement; if (!F || !el || F.over) return;
  const box = el.querySelector('.fb'), said = el.querySelector('.fs'), skip = el.querySelector('.sk'), phone = F.phone != null ? F.phone : innerWidth < innerHeight, T0 = performance.now(), log = F.log = { pages: [], end: 0 };
  const NAME = 'The Runaway Rupee', share = (k) => (F.in[k] ? Promise.resolve() : new Promise((r) => F.on.push((x) => { if (x === k) r(); })));
  let over = false, can = false, port = null, canvas = null, tell = () => {};
  // the clock on the hero's tower, where the site draws it (in the poster's crop: 1440 x 900, or 390 x 844 on a tall screen)
  function clock() { const p = d.querySelector('[data-stage=intro] .painting'); const b = p ? p.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight }, C = phone ? [390, 844, 282, 230.5, 14] : [1440, 900, 855, 172, 28], k = Math.max(b.width / C[0], b.height / C[1]), q = canvas.width / innerWidth;
    return { x: (b.left + (b.width - C[0] * k) / 2 + C[2] * k) * q, y: (b.top + (b.height - C[1] * k) / 2 + C[3] * k) * q, r: C[4] * k * q }; }
  function name() { el.setAttribute('aria-label', NAME + (can ? '' : ', loading')); }
  let opened = false; const open = () => { if (!opened) { opened = true; root.dispatchEvent(new Event('film:open')); } };
  function end(how) {
    if (over) return; over = F.over = true; log.end = performance.now() - T0; log.how = how; clearTimeout(guard); try { localStorage.setItem('seen', '1'); } catch (e) { /* storage off */ }
    removeEventListener('keydown', key, true); removeEventListener('resize', resize); const a = d.activeElement, was = a && el.contains(a);
    const done = () => { tell({ stop: 1 }); root.__filmOff(); el.textContent = ''; el.classList.remove('rupee'); if (was) { const t = d.querySelector('.skip'); if (t) { t.focus({ preventScroll: true }); t.blur(); } } root.dispatchEvent(new Event('film:end')); if (port) setTimeout(() => port.terminate(), 200); };
    if (how === 'skip' && !F.still) { open(); el.style.pointerEvents = 'none'; const c = canvas ? clock() : null, q = canvas ? canvas.width / innerWidth : 1, at = c ? c.x / q + 'px ' + c.y / q + 'px' : '50% 30%'; el.animate([{ clipPath: 'circle(125vmax at ' + at + ')' }, { clipPath: 'circle(0px at ' + at + ')' }], { duration: 520, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' }).finished.then(done, done); } else done();
  }
  function key(e) { if (!can || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); end('skip'); } }
  addEventListener('keydown', key, true); skip.addEventListener('click', () => end('skip')); const guard = setTimeout(() => end('late'), 60000); name();
  Promise.all([share('hero'), share('artc')]).then(() => { if (over) return; can = true; log.ready = performance.now() - T0; skip.hidden = false; name(); });
  const dpr = () => Math.min(devicePixelRatio || 1, phone ? 2 : 1.5), dims = () => { const k = Math.min(dpr(), Math.sqrt((phone ? 1.5e6 : 3.2e6) / (innerWidth * innerHeight))); return [Math.round(innerWidth * k), Math.round(innerHeight * k)]; };
  let rt = 0; function resize() { clearTimeout(rt); rt = setTimeout(() => { if (!over && canvas) tell({ size: dims() }); }, 160); }
  const site = Promise.all([share('hero'), Promise.race([share('live'), new Promise((r) => addEventListener('film:open', () => setTimeout(r, 1700), { once: true }))])]);
  function hear(m) {
    if (over) return; if (m.first && !F.first) F.lit(m.at); if (m.words) said.textContent = m.words; if (m.open) { el.classList.add('thru'); tell({ clock: clock() }); open(); site.then(() => tell({ clock: clock(), site: 1 })); }
    if (m.log) log.film = m.log; if (m.built) log.built = performance.now() - T0; if (m.end) end('end'); if (m.fail) { console.warn('[film] ' + m.fail); port && port.terminate(); port = null; stills(); }
  }
  // seven still pictures from the film itself: reduced motion, Still, and wherever the film cannot be drawn
  const STILLS = [['One rupee went missing.', 'A coin stands on a shop counter in a beam of lamplight, before an open ledger.'], ['Nobody noticed.', 'The coin rolls down a street at noon, between sandals and bicycle wheels.'], ['', 'The coin rides a sheet of newsprint towards the giant rollers of a press.'], ['', 'The coin bounces down a staircase; behind it the windows of each floor light up.'], ['', 'The coin races towards a round bank vault as its door swings shut.'], ['', 'In a crowded trading ring, a polished shoe stops the coin.'], ['One man did.', 'A gloved hand holds the coin up in the lamplight, under the brim of a hat.']];
  async function stills() {
    if (over) return; F.still = true; el.classList.add('still'); html.classList.remove('film-wait'); if (canvas) canvas.remove(); canvas = null; const im = new Image(); im.alt = ''; im.className = 'rs'; const src = (i) => '/film/rupee/still-' + (i + 1) + (phone ? '-p' : '') + '.avif'; const get = (i) => { const p = new Image(); p.src = src(i); return p.decode().catch(() => {}); };
    let next = get(0); for (let i = 0; i < 7; i++) { await next; if (over) return; if (!i) { box.appendChild(im); F.first = F.first || performance.now(); } im.src = src(i); log.pages.push(performance.now() - T0); said.textContent = (STILLS[i][0] + ' ' + STILLS[i][1]).trim(); if (i < 6) next = get(i + 1); if (i === 6) open(); await new Promise((r) => setTimeout(r, 2400)); }
    await Promise.race([share('hero'), new Promise((r) => setTimeout(r, 4000))]); end('end');
  }
  function play() {
    if (F.port) { canvas = F.canvas; port = F.port; addEventListener('resize', resize); tell = (m, x) => port && port.postMessage(m, x || []); port.onmessage = (e) => hear(e.data); port.onerror = (e) => hear({ fail: e.message || 'worker' }); F.mail.splice(0).forEach(hear); return; } // (started by the page's first lines, components/Film.tsx. Nothing here may measure the page: that forced its whole layout, 0.7 s on a phone, before the first picture)
    canvas = d.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); const [w, h] = dims(); canvas.width = w; canvas.height = h; box.appendChild(canvas); addEventListener('resize', resize);
    const c = html.dataset.tierChoice, weak = c === 'mid' || (!c && phone && (navigator.hardwareConcurrency || 8) < 6), start = { w, h, k: phone ? 0.9 : 1, low: phone || weak, half: weak, calm: false, clock: clock() };
    if (canvas.transferControlToOffscreen && root.Worker) { const o = canvas.transferControlToOffscreen(); port = new Worker('/film/rupee-worker.js'); port.onmessage = (e) => hear(e.data); port.onerror = (e) => hear({ fail: e.message || 'worker' }); tell = (m, x) => port && port.postMessage(m, x || []); start.canvas = o; tell({ start }, [o]); }
    else { root.__rupeeOut = hear; const js = (u) => new Promise((r, x) => { const s = d.createElement('script'); s.src = u; s.async = false; s.onload = r; s.onerror = x; d.head.appendChild(s); }); root.__fonts = Promise.all([['KalamL', 'kalam-ledger'], ['Rozha', 'rozha-latin']].map(([n, u]) => new FontFace(n, 'url(/fonts/' + u + '.woff2)').load().then((f) => d.fonts.add(f)))); root.__shots = js('/film/rupee-gl.js').then(() => js('/film/rupee-1.js')).then(() => { js('/film/rupee-worker.js').then(() => { tell = (m) => root.__rupeeIn(m); start.canvas = canvas; tell({ start }); }); return js('/film/rupee-shots.js'); }); root.__shots.catch(() => hear({ fail: 'scripts' })); }
  }
  const gl = () => { try { const c = d.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); const ok = !!c; if (c) { const e = c.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } return ok; } catch (e) { return false; } };
  if (F.still || (!F.port && !gl())) stills(); else play();
})(window);

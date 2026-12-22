// The opening film "How the Investigator began": its renderer and player, on their own (no library, nothing from the site's bundles),
// so the film runs while everything else loads. Pages, panels, art, moves and words are data (film.json): swapping a picture is a
// change of file or name there, never here. All motion is transform and opacity through the browser's own animations, which keep
// running while the main thread loads the site. Page 1 is rendered on the server (components/Film.tsx uses pageHtml from here).
(function (root) {
  'use strict';
  var pc = function (v) { return v + '%'; };
  // a phone's own values: any node may carry `phone`, laid over the rest
  function pick(n, phone) { if (!phone || !n.phone) return n; var o = {}; for (var k in n) o[k] = n[k]; for (k in n.phone) o[k] = n.phone[k]; return o; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var words = function (s) { return esc(s).replace(/\*(.+?)\*/g, '<b>$1</b>'); }; // *word*: the word that is inked red
  // a layer waits where its first move starts, so nothing jumps when the film begins
  function start(l) { var m = (l.moves || []).filter(function (x) { return !x.loop && !x.add; })[0], o = ''; if (m) for (var k in m.k[0]) o += ';' + k + ':' + m.k[0][k]; return o; }
  function layerHtml(l, W, H, id, first) {
    var b = l.box ? [l.box[0] / W * 100, l.box[1] / H * 100, l.box[2] / W * 100, l.box[3] / H * 100] : [-8, -8, 116, 116];
    var at = 'left:' + pc(b[0]) + ';top:' + pc(b[1]) + ';width:' + pc(b[2]) + ';height:' + pc(b[3]) + ';';
    var img = '<img src="/film/' + l.src + '" alt="" decoding="async"' + (first ? ' fetchpriority="high"' : '') + '>';
    if (!l.beam) return '<div class="ly" data-l="' + id + '" style="' + at + (l.origin ? 'transform-origin:' + l.origin : '') + start(l) + '">' + img + '</div>';
    // a lamp's beam: a cone turning about the lamp, the picture inside it turned back by as much, so it lies still while the light moves
    var o = 'transform-origin:' + l.beam.at + ';';
    return '<div class="ly bm" data-l="' + id + '" style="' + at + o + 'clip-path:polygon(' + l.beam.cone + ')"><div class="ly" data-b="' + id + '" style="inset:0;' + o + '">' + img + '</div></div>';
  }
  function pageHtml(page, i, phone, first) {
    var h = '';
    page.panels.forEach(function (p0, j) {
      var p = pick(p0, phone), a = p.at, s = 'left:' + pc(a[0]) + ';top:' + pc(a[1]) + ';width:' + pc(a[2]) + ';height:' + pc(a[3]) + ';--cut:polygon(' + p.cut + ')';
      if (p.enter) h += '<div class="gh" style="' + s + '"><i></i></div>'; // its place on the page, pencilled in, until it lands
      h += '<div class="pn" data-p="' + j + '" style="' + s + '"><div class="pi" style="background:' + (p.ground || '#13231C') + '"><div class="art" style="--w:' + p.size[0] + ';--h:' + p.size[1] + ';--fx:' + p.focus[0] + ';--fy:' + p.focus[1] + '">';
      p.layers.forEach(function (l, k) { h += layerHtml(pick(l, phone), p.size[0], p.size[1], j + '-' + k, first); });
      h += '</div></div></div>';
    });
    if (page.window) h += '<div class="fr"></div>';
    (page.say || []).forEach(function (c0, k) { var c = pick(c0, phone); h += '<p class="cap" data-c="' + k + '" style="left:' + pc(c.at[0]) + ';top:' + pc(c.at[1]) + (c.w ? ';max-width:' + c.w : '') + '">' + words(c.text) + '</p>'; });
    return '<div class="lf" data-page="' + (i + 1) + '"><div class="pg' + (page.window ? ' pg-w' : '') + '">' + h + '</div><div class="bk"></div></div>';
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { pageHtml: pageHtml }; return; }

  var F = root.__film, el = document.getElementById('film'), html = document.documentElement; if (!F || !el || F.over) return;
  var book = el.querySelector('.fb'), folio = el.querySelector('.fo'), say = el.querySelector('.fs'), skip = el.querySelector('.sk');
  var phone = matchMedia('(max-aspect-ratio: 1/1)').matches, still = F.still, data, pages, now = 0, over = false, T0 = performance.now(), log = F.log = { pages: [], end: 0 };
  var SPRING = 'linear(0, 0.16, 0.45, 0.73, 0.92, 1.02, 1.05, 1.05, 1.03, 1.01, 1, 0.997, 1)', INK = 'cubic-bezier(.2,.8,.2,1)', TURN = 'cubic-bezier(.45,.05,.3,1)';
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var q = function (r, s) { return r.querySelector(s); }, all = function (r, s) { return [].slice.call(r.querySelectorAll(s)); };
  function anim(n, k, o) { if (!n || still) return { finished: Promise.resolve(), cancel: function () {} }; var m = n.animate(k, Object.assign({ fill: 'both', easing: INK }, o)); if (m.persist) m.persist(); return m; } // (kept: a finished move under a second one is otherwise dropped, and its layer jumps back to its start)
  function art(leaf) { return Promise.all(all(leaf, 'img').map(function (im) { return im.decode ? im.decode().catch(function () { im.style.visibility = 'hidden'; }) : 0; })); }
  // a share of the loading: resolves when the site says it is in (or has failed: a failure never holds the film)
  function share(k) { return F.in[k] ? Promise.resolve() : new Promise(function (r) { F.on.push(function (d) { if (d === k) r(); }); }); }

  var cover = null; // the ledger's cover (film.json `cover`), made one page ahead
  function makeCover(d) { var c = pick(d, phone), n = document.createElement('div'); n.className = 'cv'; n.innerHTML = '<div class="art" style="--w:' + c.size[0] + ';--h:' + c.size[1] + ';--fx:.5;--fy:.5">' + layerHtml({ src: c.src[0] }, c.size[0], c.size[1], 'c0') + layerHtml({ src: c.src[1] }, c.size[0], c.size[1], 'c1') + '</div>'; return n; }
  function make(i) { var d = document.createElement('div'); d.innerHTML = pageHtml(pages[i], i, phone, false); return d.firstChild; }
  function rest(leaf, i) { // the page as it ends, for the still version: every move at its last frame
    pages[i].panels.forEach(function (p0, j) { pick(p0, phone).layers.forEach(function (l0, k) { var l = pick(l0, phone), n = q(leaf, '[data-l="' + j + '-' + k + '"]'); (l.moves || []).forEach(function (m) { if (m.loop) return; var e = m.k[m.k.length - 1]; n.style.transform = 'none'; for (var c in e) if (c !== 'offset' && c !== 'easing') n.style[c] = e[c]; }); if (l.beam) n.style.clipPath = 'none'; if (l.when) n.style.opacity = l.hide ? (F.in[l.when] ? 0 : 1) : (F.in[l.when] ? 1 : 0); }); });
  }
  // the page is on: panels land, layers move, words are set down
  function play(leaf, i) {
    var P = pages[i];
    P.panels.forEach(function (p0, j) {
      var p = pick(p0, phone), n = q(leaf, '[data-p="' + j + '"]'), e = p.enter;
      if (e) { anim(n, [{ transform: e.from, opacity: 0 }, { opacity: 1, offset: .12 }, { transform: 'none', opacity: 1 }], { duration: e.ms || 460, delay: e.delay || 0, easing: SPRING }); }
      p.layers.forEach(function (l0, k) {
        var l = pick(l0, phone), ly = q(leaf, '[data-l="' + j + '-' + k + '"]');
        (l.moves || []).forEach(function (m) { anim(ly, m.k, { duration: m.ms, delay: m.delay || 0, easing: m.ease || 'linear', iterations: m.loop ? Infinity : 1, direction: m.back ? 'alternate' : 'normal', composite: m.add ? 'add' : 'replace', fill: m.loop ? 'none' : 'both' }); });
        if (l.beam) { var b = l.beam, back = b.turn.map(function (d) { return { transform: 'rotate(' + d + 'deg)' }; }), un = b.turn.map(function (d) { return { transform: 'rotate(' + -d + 'deg)' }; }); // (linear between its points: the two turns always cancel)
          anim(ly, back, { duration: b.ms, delay: b.delay, easing: 'linear' }); anim(q(leaf, '[data-b="' + j + '-' + k + '"]'), un, { duration: b.ms, delay: b.delay, easing: 'linear' }); anim(ly, [{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay: b.delay }); }
        // something the real loading does (a case ticked in the ledger when its room is in)
        if (l.when) { var from = l.hide ? 1 : 0; ly.style.opacity = from; Promise.all([share(l.when), wait(l.after || 0)]).then(function () { if (over) return; ly.style.opacity = 1 - from; if (!l.hide) anim(ly, [{ transform: 'scale(1.7) rotate(-8deg)' }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.5,0,.9,.4)' }); }); }
      });
    });
    (P.say || []).forEach(function (c, k) { anim(q(leaf, '[data-c="' + k + '"]'), [{ opacity: 0, transform: 'translateY(10px) rotate(-1.2deg)' }, { opacity: 1, offset: .3 }, { opacity: 1, transform: 'none' }], { duration: 300, delay: c.delay || 0, easing: SPRING }); });
  }
  function name() {
    var t = 'How the Investigator began, page ' + (now + 1) + ' of ' + pages.length; el.setAttribute('aria-label', t + (ready() ? '' : ', loading')); folio.textContent = 'Page ' + (now + 1) + ' of ' + pages.length;
  }
  function open() { F.opening = true; root.dispatchEvent(new Event('film:open')); }
  function ready() { return !!(F.in.hero && F.in.artc); }

  // from one page to the next
  var go = {
    turn: function (a, b) { // the leaf turned by its outer edge, its paper back showing past the middle
      var t = 640; anim(b, [{ transform: 'translateX(1.5%)' }, { transform: 'none' }], { duration: t }); var sh = document.createElement('div'); sh.className = 'sh'; b.appendChild(sh);
      anim(sh, [{ opacity: .55 }, { opacity: 0 }], { duration: t * .8, easing: 'linear' }).finished.then(function () { sh.remove(); }, function () {});
      return anim(a, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-104deg) skewY(-2deg)', offset: .62 }, { transform: 'rotateY(-180deg)' }], { duration: t, easing: TURN }).finished;
    },
    ink: function (a) { // the dark spreads from one point of the page until there is nothing else
      var d = document.createElement('div'); d.className = 'dk'; d.style.cssText = phone ? 'left:52%;top:80%' : 'left:72%;top:74%'; a.querySelector('.pg').appendChild(d);
      return anim(d, [{ transform: 'translate(-50%,-50%) scale(0)' }, { transform: 'translate(-50%,-50%) scale(.16) rotate(20deg)', offset: .3, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: 'translate(-50%,-50%) scale(1) rotate(50deg)' }], { duration: 620, easing: INK }).finished;
    },
    slam: function (a) { return anim(a, [{ transform: 'none' }, { transform: 'translateX(-104%) rotate(-3deg)' }], { duration: 380, easing: 'cubic-bezier(.6,0,.8,.3)' }).finished; },
    cover: function (a, b) { // the ledger shuts across the page; behind it the site is made ready; it opens on the street
      var c = cover; book.appendChild(c); b.style.visibility = 'hidden';
      return art(c).then(function () { return anim(c, [{ transform: 'rotateY(96deg)' }, { transform: 'rotateY(0deg)' }], { duration: 460, easing: 'cubic-bezier(.5,0,.75,.35)' }).finished; }).then(function () {
        a.remove(); el.classList.add('shut'); anim(q(c, '[data-l=c1]'), [{ transform: 'scale(1.035)' }, { transform: 'none' }], { duration: 260 }); open(); return Promise.all([wait(640), Promise.race([share('live'), wait(1700)])]);
      }).then(function () { b.style.visibility = ''; el.classList.remove('shut'); play(b, now); c.style.transformOrigin = '0 50%'; return anim(c, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-112deg)' }], { duration: 600, easing: TURN }).finished; }).then(function () { c.remove(); });
    }
  };

  function end(how) {
    if (over) return; over = F.over = true; log.end = performance.now() - T0; log.how = how; clearTimeout(guard);
    try { localStorage.setItem('seen', '1'); } catch (e) { /* storage off: the film plays again next time */ }
    removeEventListener('keydown', key, true);
    var a = document.activeElement, was = a && el.contains(a);
    var done = function () { root.__filmOff(); el.textContent = ''; if (was) { var t = document.querySelector('.skip'); if (t) { t.focus({ preventScroll: true }); t.blur(); } } root.dispatchEvent(new Event('film:end')); };
    if (how === 'skip' && !still) { open(); el.style.pointerEvents = 'none'; el.animate([{ transform: 'none' }, { transform: 'translateX(-103%) rotate(-2deg)' }], { duration: 420, easing: 'cubic-bezier(.6,0,.7,.3)', fill: 'both' }).finished.then(done, done); }
    else done();
  }
  var can = false;
  function key(e) { if (!can || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); end('skip'); } }
  addEventListener('keydown', key, true);
  skip.addEventListener('click', function () { end('skip'); });
  Promise.all([share('hero'), share('artc')]).then(function () { if (over) return; can = true; log.ready = performance.now() - T0; skip.hidden = false; if (pages) name(); });
  // whatever happens to the network, the film never holds the site for good
  var guard = setTimeout(function () { end('late'); }, 24000);

  function run(leaf) {
    var P = pages[now]; log.pages.push(performance.now() - T0); name();
    say.textContent = (P.say || []).map(function (c) { return c.text.replace(/\*/g, ''); }).join(' ') || P.alt || '';
    var last = now === pages.length - 1, next = last ? null : make(now + 1); if (next && pages[now + 1].enter === 'cover' && !still) { cover = makeCover(data.cover); art(cover); }
    if (still) rest(leaf, now); else if (P.enter !== 'cover') play(leaf, now);
    if (next) { next.style.visibility = 'hidden'; book.insertBefore(next, leaf); }
    var held = still ? 2000 : P.ms, step = Promise.all([wait(held)].concat((P.wait || []).map(share), next ? [art(next)] : []));
    if (last) return step.then(function () { if (over) return; if (still) return end('end'); el.classList.add('opening');
      var f = q(leaf, '.fr'), m = q(leaf, '[data-p="0"]'); anim(m, [{ transform: 'none' }, { transform: 'translate(3%,8%) scale(1.12)', offset: .35 }, { transform: 'translate(16%,118%) scale(1.75)' }], { duration: 780, easing: 'cubic-bezier(.5,0,.8,.6)' });
      return anim(f, [{ transform: 'none' }, { transform: 'scale(1.42)' }], { duration: 780, easing: 'cubic-bezier(.6,0,.3,1)' }).finished.then(function () { end('end'); }); });
    return step.then(function () {
      if (over) return; var how = pages[now + 1].enter || 'turn'; now++;
      next.style.visibility = ''; if (still) { leaf.remove(); if (pages[now].window) open(); return run(next); }
      if (how !== 'cover') run(next); // the next page is alive under the one that leaves
      var g = go[how](leaf, next); if (how === 'cover') { name(); return g.then(function () { if (!over) run(next); }); }
      return g.then(function () { leaf.remove(); });
    }).catch(function (e) { console.error('[film]', e); end('error'); });
  }
  (F.data || fetch('/film/film.json')).then(function (r) { if (!r.ok) throw new Error('film.json ' + r.status); return r.json(); }).then(function (d) {
    data = d; pages = d.pages; var leaf = q(book, '.lf'); name();
    return Promise.race([art(leaf), wait(4000)]).then(function () { F.first = performance.now(); el.classList.add('on'); run(leaf); });
  }).catch(function (e) { console.error('[film]', e); end('error'); });
})(typeof window === 'undefined' ? globalThis : window);

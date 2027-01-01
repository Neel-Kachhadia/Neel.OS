// The interface's one piece of code, delegated from the document so every board on the page works the same, whoever rendered it:
// the line from a board to the thing it moves, the sentence that says what will happen, the menu's manners, "copy as text", and
// which case the reader is in.
import { engine } from './engine';

type P = [number, number]; type T = [number, number, number?];
const NS = 'http://www.w3.org/2000/svg', WIDE = () => !matchMedia('(max-aspect-ratio: 1/1)').matches;
const el = (n: string, cls: string) => { const e = document.createElementNS(NS, n); e.setAttribute('class', cls); return e; };

/** Where a board's target is on the screen now, or null while it can't be seen. */
export function target(b: HTMLElement): T | null {
  const to = b.dataset.to ?? ''; if (!to) return null;
  if (/^[#.[]/.test(to)) { const t = document.querySelector(to); if (!t) return null; const r = t.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; }
  const [scene, name] = to.split(':'); const t = engine.aim(scene, name); return t && t.every((v) => v === undefined || Number.isFinite(v)) ? t : null; // (no line until the painting is laid out)
}

/** Right angles only. Desktop: out of the point, along to a clear gutter, up or down, across. Phone: up off the roof, along to the
 *  left margin, up it, across. */
function route(b: HTMLElement, [tx, ty, lane = ty]: T): P[] {
  const t: P = [tx, ty], end: P[] = lane === ty ? [t] : [[tx, lane], t]; // (a lane keeps the long run clear of lettering and faces)
  const r = (b.closest('.choice') ?? b).getBoundingClientRect(), own = b.getBoundingClientRect();
  // (in a room that fills the screen a board stands under the thing it moves: straight up from its roof)
  // (boards stacked in a column point sideways: out of the point, along the gap beside them)
  if (WIDE() && b.closest('.left')) { const y = own.top + own.height / 2; return [[own.left + 2, y], [t[0], y], t]; } // (or to the left, straight at the thing beside them)
  if (WIDE() && b.closest('.side')) { const y = own.top + own.height / 2, g = own.right + own.height * 0.27; return [[own.right - 2, y], [g, y], [g, lane], ...end]; }
  if (WIDE() && b.closest('.whole')) { const X = own.left + own.width / 2; return Math.abs(t[0] - X) < 3 ? [[t[0], own.top + 2], t] : [[X, own.top + 2], [X, lane], ...end]; }
  if (WIDE()) {
    const x = r.right, y = r.top + r.height / 2, g = x + Number(b.dataset.via ?? 16);
    return Math.abs(t[1] - y) < 2 && lane === ty ? [[x, y], [t[0], y]] : [[x, y], [g, y], [g, lane], ...end];
  }
  const x = own.left + own.width / 2, y = own.top, m = b.dataset.via && b.closest('.whole') ? (b.dataset.via === '3' ? innerWidth - 7 : b.dataset.via === '2' ? x : t[0]) : 8; // (via 3: up the right margin; via 1: straight up under the target; 2: straight up from its own roof, through the gap between the two boards above it)
  return [[x, y], [x, y - 7], [m, y - 7], [m, lane], ...end];
}

let svg: SVGSVGElement | undefined, on: HTMLElement | null = null, raf = 0, off = 0;
const put = (pts: P[]) => {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
  svg!.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
  const end = pts[pts.length - 1], c = svg!.querySelector('.l-dot')!; c.setAttribute('cx', end[0].toFixed(1)); c.setAttribute('cy', end[1].toFixed(1));
};
/** Both ends are measured again every frame it shows: scrolling, resizing, the camera and the thing itself may all move. */
function follow() {
  if (!on || !svg) return;
  const t = on.isConnected ? target(on) : null; if (!on.isConnected) return hide();
  svg.style.display = t ? '' : 'none'; if (t) put(route(on, t));
  raf = requestAnimationFrame(follow);
}
function show(b: HTMLElement) {
  if (on === b) return; hide(); on = b; say(b, b.dataset.says ?? ''); words?.disconnect(); words = new MutationObserver(() => { if (on === b) say(b, b.dataset.says ?? ''); }); words.observe(b, { attributes: true, attributeFilter: ['data-says'] }); // a press can change what the board does next
  svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'lines'); svg.setAttribute('aria-hidden', 'true');
  for (const c of ['l-case', 'l-line']) { const p = el('path', c); p.setAttribute('pathLength', '1'); svg.append(p); }
  const c = el('circle', 'l-dot'); c.setAttribute('r', '5'); svg.append(c); document.body.append(svg); follow();
}
function hide() { cancelAnimationFrame(raf); clearTimeout(off); if (on) say(on, null); on = null; svg?.remove(); svg = undefined; }
let words: MutationObserver | undefined;
/** The group's says line; back to its resting words after. */
function say(b: HTMLElement, s: string | null) { const g = b.closest('[data-boards]')?.querySelector<HTMLElement>('.says[data-rest]'); if (g) g.textContent = s ?? g.dataset.rest ?? ''; }

/** On press a dot runs along the line in 220 ms (the control itself has already acted: nothing waits for it). */
function run(b: HTMLElement) {
  if (!svg || on !== b || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const path = svg.querySelector('path') as SVGPathElement, dot = el('circle', 'l-run'), t0 = performance.now(), s = svg; dot.setAttribute('r', '6'); s.append(dot);
  const go = (now: number) => { const p = Math.min(1, (now - t0) / 220); if (!s.isConnected || !path.getAttribute('d')) return; const q = path.getPointAtLength(path.getTotalLength() * p); dot.setAttribute('cx', String(q.x)); dot.setAttribute('cy', String(q.y)); if (p < 1) requestAnimationFrame(go); else dot.remove(); };
  requestAnimationFrame(go);
}

export function start() {
  const board = (e: Event) => (e.target as Element | null)?.closest?.<HTMLElement>('[data-to]') ?? null, ac = new AbortController(), o = { signal: ac.signal, passive: true } as const;
  addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const b = board(e); if (b) show(b); else if (on && document.activeElement !== on) hide(); }, o);
  addEventListener('pointerout', (e) => { if (e.pointerType === 'mouse' && !e.relatedTarget && on) hide(); }, o);
  addEventListener('focusin', (e) => { const b = board(e); if (b?.matches(':focus-visible')) show(b); else if (!b) hide(); }, o);
  addEventListener('focusout', (e) => { if (board(e) === on && !on?.matches(':hover')) hide(); }, o);
  // touch has no hover: the line shows with the press and stays until its result is there
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; const b = board(e); if (b) { show(b); off = window.setTimeout(hide, 2600); } }, o);
  addEventListener('click', (e) => {
    const b = board(e); if (b) { if (on !== b) { show(b); if (!b.matches(':hover, :focus-visible')) off = window.setTimeout(hide, 2600); } run(b); words?.disconnect(); say(b, null); } // (pressed: the result's own sentence stands from now on)
    // to the ledger: one glide down from the street to the desk (650 ms, stopped by the reader's own wheel, touch or key)
    if (b?.matches('a[href="/#open-ledger"]') && !e.metaKey && !e.ctrlKey && !e.shiftKey) { const d = document.getElementById('open-ledger'); if (d) { e.preventDefault(); glide(d); } }
    const t = e.target as Element, how = t.closest<HTMLAnchorElement>('a[data-how]'); if (how) open(how.hash); // (the browser then goes there)
    if (t.closest('.how-back a')) t.closest('.after')!.removeAttribute('data-open'); // (and back: the account is put away, the room is there again)
    const cases = document.querySelector<HTMLDetailsElement>('.nav-cases'); if (cases?.open && (t.closest('.route a') || !t.closest('.nav-cases'))) cases.open = false;
    if (t.closest('[data-copy]')) copy(t.closest<HTMLElement>('[data-copy]')!);
  }, { signal: ac.signal });
  // the route board goes back behind the sill: Escape, a stop chosen, a click or the keyboard going elsewhere
  addEventListener('keydown', (e) => { const d = document.querySelector<HTMLDetailsElement>('.nav-cases'); if (e.key === 'Escape' && d?.open) { d.open = false; d.querySelector('summary')!.focus(); } }, o);
  addEventListener('focusin', (e) => { const d = document.querySelector<HTMLDetailsElement>('.nav-cases'); if (d?.open && !d.contains(e.target as Node)) d.open = false; }, o);
  const open = (hash: string) => { const a = document.querySelector<HTMLElement>(hash); if (a?.matches('.after')) { a.dataset.open = ''; a.tabIndex = -1; a.focus({ preventScroll: true }); } }; if (/-how$/.test(location.hash)) { open(location.hash); document.querySelector(location.hash)?.scrollIntoView(); }
  document.querySelectorAll<HTMLElement>('[data-copy-row]').forEach((r) => { r.hidden = !navigator.clipboard; });
  // the menu's strip: the stop on screen, and the next one
  const here = document.querySelector('[data-here]'), next = document.querySelector<HTMLAnchorElement>('[data-next]'), list = [...document.querySelectorAll<HTMLAnchorElement>('.route a')].map((a) => [a.hash.slice(1), a.querySelector('b')!.textContent!]), lines = [...document.querySelectorAll('.route a')];
  const stops = [['intro', 'Dalal Street'], ['open-ledger', 'Ledger'], ...list, ['contact', 'Contact']], secs = stops.map(([id]) => document.getElementById(id)); let q = 0, was = -2;
  const place = () => { q = 0; if (!here || !next || !list.length) return; const m = innerHeight / 2, i = Math.max(0, secs.findLastIndex((s) => { const r = s?.getBoundingClientRect(); return !!r && r.top <= m; })); if (i === was) return; was = i;
    const to = stops[i < 2 ? 2 : i + 1] ?? stops[0]; here.textContent = stops[i][1]; next.textContent = to[1]; next.href = `/#${to[0]}`; lines.forEach((a, n) => (n === i - 2 ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); };
  addEventListener('scroll', () => { q ||= requestAnimationFrame(place); }, o); place();
  return () => { hide(); ac.abort(); };
}

function glide(d: HTMLElement) {
  const y0 = scrollY, y1 = y0 + d.getBoundingClientRect().top - parseFloat(getComputedStyle(d).scrollMarginTop), t0 = performance.now(); let mine = true;
  const end = () => { history.replaceState(null, '', '/#open-ledger'); d.tabIndex = -1; d.focus({ preventScroll: true }); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('rm')) { scrollTo({ top: y1, behavior: 'instant' }); return end(); }
  const own = ['wheel', 'touchstart', 'keydown'] as const, stop = () => { mine = false; }; own.forEach((n) => addEventListener(n, stop, { once: true, passive: true }));
  const go = (now: number) => { if (!mine) return; const p = Math.min(1, (now - t0) / 650), q = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2; scrollTo({ top: y0 + (y1 - y0) * q, behavior: 'instant' }); if (p < 1) requestAnimationFrame(go); else { own.forEach((n) => removeEventListener(n, stop)); end(); } };
  requestAnimationFrame(go);
}

function copy(b: HTMLElement) {
  const s = b.parentElement!.querySelector('.says')!, text = document.getElementById('page-text')?.textContent ?? '';
  navigator.clipboard.writeText(text).then(() => { s.textContent = 'Copied.'; }, () => { s.textContent = 'Your browser did not allow copying.'; });
}

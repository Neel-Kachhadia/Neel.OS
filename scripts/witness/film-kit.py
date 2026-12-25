# "The Third Witness", the film: from the paintings (art/third-witness/raw, not in git) to what the film page draws (public/lab/witness, film.json).
#   python scripts/witness/film-kit.py [part ...]      street tram girl crowd runs turns ...   (all of it without a name)
import json, os, sys, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kit; from kit import bleed, like, RAW, OUT; from ink import press, INKS
INKS['26'] = INKS['26'].replace('3A3A52 5A5674', '1E4F8C 3F7FC0 1B2C3E 33475A')  # (the Mumbai street: tarpaulin blue and a slate sky, no purple)
def read(n): return cv2.imread(RAW + n + '.png', cv2.IMREAD_UNCHANGED).astype(np.float32) / 255
def cut(n):
    """a painting off its ground: magenta, or the transparency it came with (without the faint halo round it)"""
    im = read(n) if isinstance(n, str) else n
    if im.shape[2] == 4 and im[..., 3].min() < 0.5: a = np.clip((im[..., 3] - 0.80) / 0.17, 0, 1); a = keep(a); return np.dstack([im[..., :3], a])
    return kit.cut(im[..., :3])
def keep(a, least=90): n, l, s, _ = cv2.connectedComponentsWithStats((a > 0.4).astype(np.uint8)); ok = np.isin(l, [i for i in range(1, n) if s[i, 4] > least]); return a * cv2.dilate(ok.astype(np.uint8), np.ones((3, 3), np.uint8))
def save(n, im, q=80):
    if im.shape[2] == 4: im = bleed(im)
    im = np.clip(im, 0, 1) * 255; cv2.imwrite(OUT + n + '.webp', im.round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, im.shape[1], im.shape[0], os.path.getsize(OUT + n + '.webp') // 1024, 'KB'); return [im.shape[1], im.shape[0]]
def small(im, w): h = round(im.shape[0] * w / im.shape[1]); p = kit.pre(im) if im.shape[2] == 4 else im; q = cv2.resize(p, (w, h), interpolation=cv2.INTER_AREA if w < im.shape[1] else cv2.INTER_CUBIC); return np.dstack([q[..., :3] / np.maximum(q[..., 3:], 1e-3), np.clip(q[..., 3], 0, 1)]) if im.shape[2] == 4 else q
def boxes(c, across, down, top=False):
    """each drawing's own rectangle in its cell of the sheet: x, y, w, h"""
    n, l, s, ce = cv2.connectedComponentsWithStats((c[..., 3] > 0.5).astype(np.uint8)); H, W = c.shape[:2]; R = []
    for j in range(down):
        for i in range(across): I = [k for k in range(1, n) if s[k, 4] > 60 and i * W / across <= ce[k][0] < (i + 1) * W / across and j * H / down <= ce[k][1] < (j + 1) * H / down]; x0 = min(s[k, 0] for k in I); y0 = min(s[k, 1] for k in I); x1 = max(s[k, 0] + s[k, 2] for k in I); y1 = max(s[k, 1] + s[k, 3] for k in I); R.append([int(max(0, x0 - 2)), int(max(0, y0 - 2)), int(min(W, x1 + 2) - max(0, x0 - 2)), int(min(H, y1 + 2) - max(0, y0 - 2))])
    return R
def stands(c, R, top=False):
    out = []
    for x, y, w, h in R: a = c[y:y + h, x:x + w, 3] > 0.5; r = a[:round(h * 0.3)] if top else a[round(h * 0.94):]; xs = np.where(r.any(0))[0]; out.append([x, y, w, h, round(float((xs.min() + xs.max()) / 2 / w), 3)])
    return out
def street():
    im = read('place-26-mumbai-g')[..., :3]; save('p26', press(im, '26', 0.35), 82); return {}
def tram():
    # the side wall: four bays, its windows open. The top strip (a loose gutter) is left off: 0.95 of the picture is 2.61 m
    b = press(cut('tram-bays-a'), '58', 0.35)[round(1024 * 0.05):]; save('tb', b)
    # a lamp by itself, so that it can swing; where it hung the ceiling is closed
    i_ = read('tram-inside-a')[..., :3]; P = np.array([[374, 0], [398, 0], [398, 36], [412, 44], [420, 60], [474, 106], [476, 122], [440, 138], [386, 142], [330, 138], [288, 126], [288, 112], [330, 72], [352, 58], [360, 42], [374, 36]], np.int32); m = np.zeros((1024, 1536), np.uint8); cv2.fillPoly(m, [P], 255); la = np.dstack([press(i_, '58', 0.35), cv2.GaussianBlur(m, (0, 0), 0.8) / 255.0])[0:150, 280:484]; save('tl', small(la, 408))
    both = m.copy(); M = np.float32([[1, 0, 770], [0, 1, 0]]); both |= cv2.warpAffine(m, M, (1536, 1024)); both = cv2.dilate(both, np.ones((9, 9), np.uint8)); print('ceiling'); i_ = cv2.inpaint((i_ * 255).astype(np.uint8), both, 5, cv2.INPAINT_TELEA).astype(np.float32) / 255; save('ti', press(i_, '58', 0.35)[:, 6:1530], 78)
    e = cut('tram-end-a'); p_ = lambda v: round(1536 * v); t_ = round(1024 * 0.137); e[:t_, p_(0.715):p_(0.757)] = e[:t_, p_(0.757) + 1:p_(0.757) + 1 + p_(0.757) - p_(0.715)]; e = press(e, '58', 0.35); e[round(1024 * 0.932):, :, 3] = 0; e[round(1024 * 0.80):, :round(1536 * 0.022), 3] = 0; e[..., 3] = keep(e[..., 3], 4000); e = e[:, :round(1536 * 0.757)]; save('te', e)
    # the driver, and what is above and below the body, from the painting of the whole tram
    s = cut('tram-side-b'); d = small(s[466:626, 1340:1481], 423); save('td', press(d, '58', 0.5)); s = press(s, '58', 0.4); print('side', s.shape); save('ts', s)
    f = press(cut('tram-front-a'), '58', 0.35); save('tf', f); r = f.copy()  # the other end: the same, and nobody at the controls: the dark platform, and the lit door behind it
    H, W = r.shape[:2]; ink_ = np.array([0.110, 0.137, 0.075], np.float32); x0, x1, y0, y1 = round(W * 0.262), round(W * 0.742), round(H * 0.300), round(H * 0.556); area = r[y0:y1, x0:x1]; m = np.ones(area.shape[:2], np.float32); area[..., :3] = ink_; hh, ww = area.shape[:2]
    door = small(np.dstack([read('tram-end-a')[..., :3]]), 1536)[210:640, 830:1140]; door = press(cv2.resize(door, (round(ww * 0.50), hh), interpolation=cv2.INTER_AREA), '58', 0.4); q = (ww - door.shape[1]) // 2; area[:, q:q + door.shape[1], :3] = door; save('tr', r); return dict(td=dict(size=[423, 480]))
def cutTram(): c = press(cut('tram-cut-a'), '58', 0.35); s = save('tc', c, 84); a = c[..., 3] > 0.5; ys, xs = np.where(a); return dict(tc=dict(size=s, box=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]))
def girl():
    # bored, sees us, glad (from her sheet), then the big ones: surprise, drawing (leaning out), waving; and the arm by itself
    c = press(cut('girl-sheet-a'), '58', 0.4); R = boxes(c, 3, 2)[3:]; y = min(r[1] for r in R); save('gb', c[y:]); out = dict(gb=dict(size=[c.shape[1], c.shape[0] - y], cells=[[r[0], r[1] - y, r[2], r[3]] for r in R]))
    g = press(cut('girl-reach-a'), '58', 0.4); body = g[:, :780]; arm = g[:, 780:]; out['gr'] = dict(size=save('gr', body)); out['ga'] = dict(size=save('ga', arm)); out['gs'] = dict(size=save('gs', small(press(cut('girl-sees-a'), '58', 0.4), 820))); out['gw'] = dict(size=save('gw', small(press(cut('girl-waves-a'), '58', 0.4), 820))); return out
def crowd(): c = press(cut('passengers-a'), '58', 0.4); R = boxes(c, 4, 2); return dict(pa=dict(size=save('pa', c), cells=R))
def steps(name, sheets, across, down, px, year, order=None, smooth=True, q=78, ref=None, hat=False):
    """drawings of one movement. Each keeps its place on the guide it was painted over (px: pixels a metre there); if the way is even, the painter's wobble is taken out by his head"""
    C = []; first = cut(ref) if ref else None
    for n in sheets:
        c = cut(n); c = like(c, first) if first is not None else c; first = c if first is None else first; H, W = c.shape[:2]; C += [c[j * H // down:(j + 1) * H // down, i * W // across:(i + 1) * W // across] for j in range(down) for i in range(across)]
    if hat: # (one hat: in some sheets it had taken the coat's colour)
        for c in C:
            a = c[..., 3] > 0.5; ys = np.where(a.any(1))[0]; t = ys.min(); z = slice(t - 2, t + round(px * 0.165)); L = cv2.cvtColor(c[z][..., :3].astype(np.float32), cv2.COLOR_BGR2LAB); cold = np.clip((10 - L[..., 2]) / 6, 0, 1) * np.clip((L[..., 0] - 14) / 8, 0, 1); L[..., 1] += cold * (13 - L[..., 1]); L[..., 2] += cold * (26 - L[..., 2]); L[..., 0] -= cold * np.clip(L[..., 0] - 52, 0, 40) * 0.7; c[z, :, :3] = np.clip(cv2.cvtColor(L, cv2.COLOR_LAB2BGR), 0, 1)
    if order: C = [C[i] for i in order]
    for c in C: # (a shoe of the drawing above that hangs into this cell)
        n, l, st, _ = cv2.connectedComponentsWithStats((c[..., 3] > 0.3).astype(np.uint8)); big = st[1:, 4].max()
        for k in range(1, n):
            if st[k, 1] == 0 and st[k, 4] < big * 0.05: c[l == k, 3] = 0
    ch, cw = C[0].shape[:2]; foot = []
    for i, c in enumerate(C): a = c[..., 3] > 0.5; ys, xs = np.where(a); t = ys.min(); head = xs[ys < t + px * 0.16]; foot.append([(head.min() + head.max()) / 2, t, ys.max()])
    F = np.array(foot, float)
    if smooth: # (one even walk: the head swings, but never jumps)
        n = len(C); u = np.arange(n) / n * 2 * np.pi; B = np.stack([np.ones(n), np.cos(u), np.sin(u), np.cos(2 * u), np.sin(2 * u)], 1); want = B @ np.linalg.lstsq(B, F[:, :2], rcond=None)[0]; print(name, 'off its path by', np.abs(F[:, :2] - want).max(0).round(1)); C = [cv2.warpAffine(kit.pre(c), np.float32([[1, 0, d[0]], [0, 1, d[1]]]), (cw, ch)) for c, d in zip(C, want - F[:, :2])]; C = [np.dstack([c[..., :3] / np.maximum(c[..., 3:], 1e-3), c[..., 3]]) for c in C]
    cols = 8 if cw < 400 else 6; rows = -(-len(C) // cols); S = np.zeros((rows * ch, cols * cw, 4), np.float32)
    for i, c in enumerate(C): S[i // cols * ch:i // cols * ch + ch, i % cols * cw:i % cols * cw + cw] = c
    S[..., 3] = keep(S[..., 3], 12); yy = np.mgrid[0:S.shape[0], 0:S.shape[1]][0] % ch; red = (np.clip((S[..., 2] - S[..., 1] - 0.16) / 0.12, 0, 1) * (yy > ch * 0.80) * (S[..., 0] < 0.34))[..., None]; S[..., :3] = S[..., :3] * (1 - red) + np.array([0.13, 0.17, 0.20]) * (0.6 + S[..., 2:3]) * red  # (his shoes are black, soles too)
    S = press(S, year, 0.4) if isinstance(year, str) else np.hstack([press(S[:, :S.shape[1] // 2], year[0], 0.4), press(S[:, S.shape[1] // 2:], year[1], 0.4)]); size = save(name, S, q); print(name, 'heads', F.round().astype(int).tolist()); return {name: dict(size=size, cell=[cw, ch], cols=cols, scale=px, foot=float(np.max(F[:, 2])) if smooth else float(np.percentile(F[:, 2], 60)), heads=F.round(1).tolist())}
def runback(): return steps('rb', ['run-back-a'], 4, 2, 226, '58', ref='walk-58-big-0-a', hat=True)
def turns(): # the upper row is the man of 1958, the lower one of 2026: each in his own colours
    c = cut('turn-a'); h = c.shape[0] // 2; a, b = c[:h], c[h:]; L = cv2.cvtColor(a[..., :3], cv2.COLOR_BGR2LAB); yy = np.mgrid[0:h, 0:a.shape[1]][0]; top = np.where((a[..., 3] > 0.5).any(1))[0].min(); m = np.clip((L[..., 0] - 14) / 10, 0, 1) * np.clip((22 - L[..., 1]) / 8, 0, 1) * np.clip((top + 243 * 0.150 - yy) / 4, 0, 1); L[..., 1] += m * (14 - L[..., 1]); L[..., 2] += m * (32 - L[..., 2]); L[..., 0] -= m * np.clip(L[..., 0] - 50, 0, 50) * 0.6; hat = np.dstack([cv2.cvtColor(L, cv2.COLOR_LAB2BGR), a[..., 3]]); a = like(a, cut('walk-58-big-0-a')); k = np.clip((top + 243 * 0.165 - yy) / 6, 0, 1)[..., None]; a = np.dstack([(a[..., :3] * (1 - k) + hat[..., :3] * k), a[..., 3]]); b = like(b, cut('back-26-a'))
    return steps('tu', [np.vstack([a, b]).astype(np.float32)], 4, 2, 243, ('58', '26'), smooth=False)
def run():  # the run (eight drawings, a loop), the slip (nine), the reach, the miss and the catch (seven): one movement after the other, 512 px a cell, painted over recorded movement (MOTION.md)
    return steps('run', ['run-1-a', 'run-2-a', 'run-3-a', 'run-4-a'], 3, 2, 206, '58', smooth=False, q=76, ref='walk-58-big-0-a')
def backs(): return {**steps('b58', ['back-58-a'], 4, 2, 250, '58', ref='walk-58-big-0-a'), **steps('b26', ['back-26-a'], 4, 2, 250, '26', ref='near-26-worried-a')}
def low(): # the young man kneels and listens, looks up; the man of 1958 sits with his lantern
    c = cut('men-low-a'); a, b = c[:, :1024], c[:, 1024:]; a = press(like(a, cut('near-26-worried-a')), '26', 0.4); b = press(like(b, cut('walk-58-big-0-a')), '58', 0.4); c = np.hstack([a, b]); R = stands(c, boxes(c, 3, 1)); return dict(lo=dict(size=save('lo', c), cells=R))
def crew():
    g = press(cut('signalman-b'), '58', 0.4); o = press(cut('officer-b'), '26', 0.35); B = stands(o, boxes(o, 3, 1)); H = o.shape[0]
    # he looks up from the phone: the body that reads, with the head that has looked up (from the third drawing)
    (x1, y1, w1, h1, f1), (x2, y2, w2, h2, _) = B[1], B[2]; one = o[:, x1 - 4:x1 + w1 + 4].copy(); hd = lambda x, y, w: (lambda a: (np.where(a.any(0))[0].min() + np.where(a.any(0))[0].max()) / 2 + x)(o[y:y + 70, x:x + w, 3] > 0.5); c1 = hd(x1, y1, w1); c2 = hd(x2 + w2 // 3, y2, w2 - w2 // 3); dx, dy = round(c2 - c1), y2 - y1; yy, xx = np.mgrid[0:H, 0:one.shape[1]]; m = np.clip((y1 + 168 - yy) / 8, 0, 1) * np.clip((74 - np.abs(xx + x1 - 4 - c1)) / 6, 0, 1); src = np.roll(np.roll(o, -dy, 0), -(dx + x1 - 4), 1)[:, :one.shape[1]]; pm = kit.pre(one) * (1 - m[..., None]) + kit.pre(src) * m[..., None]; one = np.dstack([pm[..., :3] / np.maximum(pm[..., 3:], 1e-3), pm[..., 3]]).astype(np.float32); o2 = np.hstack([o, one]); last = [o.shape[1] + 4, y1, w1, h1, f1]
    return dict(sm=dict(size=save('sm', g), cells=stands(g, boxes(g, 3, 1))), of=dict(size=save('of', o2), cells=B + [last]))
def lights():
    c = cut('signals-a'); c = np.hstack([press(c[:, :768], '58', 0.4), press(c[:, 768:], '26', 0.4)]); return dict(sg=dict(size=save('sg', c), cells=stands(c, boxes(c, 4, 1))))
def sides(): # the side street, both years, straight on; the right edge is led into the left one, so that it can go on
    for n, src, y in (('q58', 'side-58-a', '58'), ('q26', 'side-26-a', '26')): save(n, press(read(src)[..., :3], y, 0.35), 80)
    return {}
def close(): # both men over the shoulder
    c = cut('backs-close-a'); c = np.hstack([press(c[:, :768], '58', 0.4), press(c[:, 768:], '26', 0.4)]); c[1024 * 928 // 1024:, :, 3] = 0; return dict(bc=dict(size=save('bc', c), cells=stands(c, boxes(c, 4, 1), True)))
def hands(): # one finger to the bridge of the glasses (1958, 2026), the open ledger, the hand held out; and the two hands on the glass
    c = press(cut('hands-2-a'), '58', 0.4); out = dict(h2=dict(size=save('h2', c), cells=boxes(c, 2, 2))); t = press(cut('two-hands-a'), '58', 0.4); print('two hands', t.shape, boxes(t, 2, 1)); out['th'] = dict(size=save('th', t), cells=boxes(t, 2, 1)); return out
def faces():
    """six expressions, each laid back over the calm face; only the face itself is taken, with its own painted eyes"""
    kit.cv2.setNumThreads(3); sh = read('heads-2-a')[..., :3]; X, Y, CW, CH = kit.CROP; out = []
    yy, xx = np.mgrid[0:kit.H, 0:kit.W].astype(np.float32)
    for i in range(6):
        tag = '58' if i < 3 else '26'; base = kit.rd('near-58-a') if i < 3 else kit.rd('near-26-worried-a'); cell = cv2.resize(sh[i // 3 * 512 + 22:i // 3 * 512 + 490, i % 3 * 512:i % 3 * 512 + 512], (560, 512), interpolation=cv2.INTER_CUBIC); n = base.copy(); n[20:532, 232:792] = cell; n = kit.lay(n, base, [380, 100, 270, 260]); q = kit.ink(like(kit.cut(n), kit.cut(base)), tag)
        m = np.clip((1 - np.hypot((xx - 513) / 118, (yy - 312) / 142)) / 0.10, 0, 1) if i < 3 else np.clip((1 - np.hypot((xx - 505) / 122, (yy - 300) / 160)) / 0.10, 0, 1); q[..., 3] = m; out.append(q[Y:Y + CH, X:X + CW])
    S = np.vstack([np.hstack(out[:3]), np.hstack(out[3:])]); im = np.clip(S, 0, 1) * 255; cv2.imwrite(OUT + 'fx.webp', im.round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86]); print('fx', S.shape, os.path.getsize(OUT + 'fx.webp') // 1024); return dict(fx=dict(size=[S.shape[1], S.shape[0]]))
def dry(): # the drop on his cheek stood still and read as a tear: painted out in every head it is in (run it again after kit.py)
    for n, x, y in (('f58', 590, 334), ('s58', 358, 314), ('a58', 305, 305), ('t58', 304, 310), ('f26', 581, 328), ('a26', 308, 326)):
        im = cv2.imread(OUT + n + '.webp', cv2.IMREAD_UNCHANGED); m = np.zeros(im.shape[:2], np.uint8); cv2.ellipse(m, (x, y), (9, 21) if n == 'f26' else (12, 29), 0, 0, 360, 255, -1); c = cv2.inpaint(im[..., :3], m, 5, cv2.INPAINT_TELEA); g = cv2.GaussianBlur(np.random.default_rng(4).normal(0, 1, m.shape).astype(np.float32), (0, 0), sigmaX=0.8, sigmaY=2.2)[..., None]; w = cv2.GaussianBlur(m, (0, 0), 1.2)[..., None] / 255.0
        im[..., :3] = np.clip(im[..., :3] * (1 - w) + (c * (1 + g * 0.10)) * w, 0, 255); cv2.imwrite(OUT + n + '.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 90])
    return {}
def foot(): # he stands on the footboard: a new body under exactly the same head (the calm face of f58, its eyes already lifted out)
    kit.cv2.setNumThreads(3); f = cv2.imread(OUT + 'f58.webp', cv2.IMREAD_UNCHANGED).astype(np.float32) / 255; b = read('footboard-a')[..., :3]; b = cv2.resize(b, (1024, 1536)) if b.shape[:2] != (1536, 1024) else b; b = kit.lay(b, kit.rd('near-58-a'), [300, 40, 430, 400]); q = kit.ink(like(kit.cut(b), f), '58')
    yy, xx = np.mgrid[0:1536, 0:1024].astype(np.float32); m = (np.clip((425 - yy) / 34, 0, 1) * np.clip((285 - np.abs(xx - 510)) / 10, 0, 1) * np.clip(1 - np.clip((np.abs(xx - 512) - 62) / 14, 0, 1) * np.clip((yy - 366) / 12, 0, 1), 0, 1))[..., None]
    p = kit.pre(f) * m + kit.pre(q) * (1 - m); q = np.dstack([p[..., :3] / np.maximum(p[..., 3:], 1e-3), p[..., 3]]); save('fb', q, 84); return {}
PARTS = dict(foot=foot, dry=dry, low=low, crew=crew, lights=lights, sides=sides, close=close, hands=hands, faces=faces, run=run, backs=backs, street=street, tram=tram, cut=cutTram, girl=girl, crowd=crowd, runback=runback, turns=turns)
def part(n): cv2.setNumThreads(3); return PARTS[n]()
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    todo = sys.argv[1:] or list(PARTS); f = OUT + 'film.json'; K = json.load(open(f)) if os.path.exists(f) else {}
    with ProcessPoolExecutor(4) as P: [K.update(r) for r in P.map(part, todo)]
    json.dump(K, open(f, 'w'), separators=(',', ':')); print('film.json', os.path.getsize(f))

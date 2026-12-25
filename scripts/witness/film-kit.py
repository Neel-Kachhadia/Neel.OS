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
    size = save(name, press(S, year, 0.4), q); print(name, 'heads', F.round().astype(int).tolist()); return {name: dict(size=size, cell=[cw, ch], cols=cols, scale=px, foot=float(np.max(F[:, 2])) if smooth else ch * 0.93, heads=F.round(1).tolist())}
def runback(): return steps('rb', ['run-back-a'], 4, 2, 244, '58', ref='walk-58-big-0-a', hat=True)
def turns(): return steps('tu', ['turn-a'], 4, 2, 264, '58', smooth=False, hat=True)
def run():  # the run (eight drawings, a loop), the slip (nine), the reach, the miss and the catch (seven): one movement after the other, 512 px a cell, painted over recorded movement (MOTION.md)
    return steps('run', ['run-1-a', 'run-2-a', 'run-3-a', 'run-4-a'], 3, 2, 222, '58', smooth=False, q=76, ref='walk-58-big-0-a')
def backs(): return {**steps('b58', ['back-58-a'], 4, 2, 250, '58', ref='walk-58-big-0-a'), **steps('b26', ['back-26-a'], 4, 2, 250, '26', ref='near-26-worried-a')}
PARTS = dict(run=run, backs=backs, street=street, tram=tram, cut=cutTram, girl=girl, crowd=crowd, runback=runback, turns=turns)
def part(n): cv2.setNumThreads(3); return PARTS[n]()
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    todo = sys.argv[1:] or list(PARTS); f = OUT + 'film.json'; K = json.load(open(f)) if os.path.exists(f) else {}
    with ProcessPoolExecutor(4) as P: [K.update(r) for r in P.map(part, todo)]
    json.dump(K, open(f, 'w'), separators=(',', ':')); print('film.json', os.path.getsize(f))

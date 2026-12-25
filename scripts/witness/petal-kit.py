# "The Third Witness", the new opening ("petal"): from the paintings (art/third-witness/raw, not in git) to public/lab/witness/petal and petal.json.
# Never touches a file of the film.   python scripts/witness/petal-kit.py [girl man conductor walk]
import json, os, sys, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kit; from kit import bleed, RAW; from ink import press; from importlib import import_module
FK = import_module('film-kit'); OUT = 'public/lab/witness/petal/'; os.makedirs(OUT, exist_ok=True); FILM = 'public/lab/witness/'
def save(n, im, q=84):
    im = bleed(im) if im.ndim == 3 and im.shape[2] == 4 else im; cv2.imwrite(OUT + n + '.webp', (np.clip(im, 0, 1) * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, im.shape[1], im.shape[0], os.path.getsize(OUT + n + '.webp') // 1024, 'KB')
def poly(shape, P, soft=1.5): m = np.zeros(shape[:2], np.uint8); cv2.fillPoly(m, [np.array(P, np.int32)], 255); return cv2.GaussianBlur(m, (0, 0), soft).astype(np.float32) / 255
def brown(c, P):
    """his hat is the film's brown one: the painter gave it the colour of the coat"""
    L = cv2.cvtColor(c[..., :3].astype(np.float32), cv2.COLOR_BGR2LAB); red = np.clip((L[..., 1] - 18) / 10, 0, 1); k = poly(c.shape, P) * np.clip((L[..., 0] - 12) / 10, 0, 1) * (1 - red); l = L[..., 0]
    L[..., 1] += k * (14 - L[..., 1]); L[..., 2] += k * (30 - L[..., 2]); L[..., 0] -= k * np.clip(l - 40, 0, 60) * 0.42; return np.dstack([np.clip(cv2.cvtColor(L, cv2.COLOR_LAB2BGR), 0, 1), c[..., 3:]])
def eyes(c, E):
    """lifts the iris out of each eye and gives the shape of its opening. E: per eye, the opening (x, y, half w, half h) and the iris (the same)"""
    M = np.zeros(c.shape[:2], np.float32); yy, xx = np.mgrid[0:c.shape[0], 0:c.shape[1]].astype(np.float32); L = cv2.cvtColor(c[..., :3].astype(np.float32), cv2.COLOR_BGR2LAB)
    for (ox, oy, ow, oh), (ix, iy, iw, ih) in E:
        x0, x1, y0, y1 = int(ox - ow - 3), int(ox + ow + 4), int(oy - oh - 5), int(oy + oh + 6); s = L[y0:y1, x0:x1]; warm = s[..., 2] - s[..., 1]; iris = np.hypot((xx[y0:y1, x0:x1] - ix) / (iw * 1.12), (yy[y0:y1, x0:x1] - iy) / (ih * 1.12)) < 1; top_ = np.percentile(s[..., 0], 92); white = (s[..., 0] > top_ * 0.74) & (warm > 9) & (s[..., 1] < 23) & ~iris
        Y, X = yy[y0:y1, x0:x1], xx[y0:y1, x0:x1]; white &= np.hypot((X - ox) / (ow * 1.12), (Y - oy) / (oh * 1.25)) < 1; n, l, st, _ = cv2.connectedComponentsWithStats(white.astype(np.uint8)); white = np.isin(l, [i for i in range(1, n) if st[i, 4] > 8])
        # an open eye is a convex shape: round the white that is seen and the part of the iris between the lids
        ring = (np.hypot((X - ix) / iw, (Y - iy) / ih) < 0.96) & (np.abs(Y - oy) < oh - 1); hull = cv2.convexHull(np.argwhere(white | ring)[:, ::-1].astype(np.int32)); m = np.zeros(white.shape, np.uint8); cv2.fillConvexPoly(m, hull, 255); m = cv2.GaussianBlur(m, (0, 0), 0.8).astype(np.float32) / 255; q = np.arange(white.shape[0])[:, None]; t = np.argmax(m > 0.5, 0)[None]
        col = np.median(c[y0:y1, x0:x1, :3][white], 0); shade = np.clip(1 - 0.30 * np.clip(1 - (q - t) / (oh * 0.55), 0, 1), 0, 1)[..., None]; k = np.maximum(iris.astype(np.float32), 1 - white)[..., None] * m[..., None]; k = np.clip(k * 1.4, 0, 1); c[y0:y1, x0:x1, :3] = c[y0:y1, x0:x1, :3] * (1 - k) + col * shade * k; M[y0:y1, x0:x1] = np.maximum(M[y0:y1, x0:x1], m)
    return c, M
def pose(name, c, box, E=None, neck=(0, 0), face=(0, 0), iris=True, more=None, year='58', k=0.35):
    x, y, x1, y1 = box; c = c[y:y1, x:x1].copy(); o = dict(size=[x1 - x, y1 - y], neck=[neck[0] - x, neck[1] - y], face=[face[0] - x, face[1] - y])
    if E:
        E = [([a[0] - x, a[1] - y, a[2], a[3]], [b[0] - x, b[1] - y, b[2], b[3]]) for a, b in E]; o['open'] = [e[0] for e in E]
        if iris: c, M = eyes(c, E); o['iris'] = [e[1] for e in E]
        else: _, M = eyes(c.copy(), E)
    c = press(c, year, k); save(name, c)
    if E: save(name + '-e', np.dstack([M] * 3), 90)
    return {name: {**o, **(more or {})}}
def girl():
    d = FK.cut('film-girl-draw-1'); w = FK.cut('film-girl-waits-1'); f = FK.cut('film-girl-feels-1'); O = {}
    O |= pose('draws', d, (40, 15, 745, 1005), [((455, 328, 38, 23), (473, 327, 16, 18)), ((585, 295, 23, 24), (592, 297, 14, 17))], (455, 505), (524, 312), more=dict(sleeve=[172 - 40, 645 - 15]))
    a = press(d[215:862, 800:1536], '58', 0.35); save('arm', a); O['arm'] = dict(size=[736, 647], shoulder=[872 - 800, 668 - 215], tip=[1497 - 800, 243 - 215])
    O |= pose('waits', w, (45, 20, 705, 1010), [((356, 280, 33, 22), (358, 281, 18, 19)), ((486, 258, 30, 21), (482, 260, 18, 18))], (430, 445), (420, 270))
    O |= pose('raises', w, (805, 40, 1475, 1010), [((1144, 336, 35, 14), (1139, 334, 13, 14)), ((1256, 292, 22, 15), (1249, 293, 13, 16))], (1175, 480), (1197, 314), iris=False)
    O |= pose('bored', f, (65, 25, 712, 977), [((391, 250, 32, 15), (385, 248, 15, 16)), ((506, 217, 26, 11), (498, 217, 14, 12))], (440, 430), (446, 233), iris=False)
    O |= pose('grins', f, (782, 30, 1502, 977), [((1119, 272, 32, 20), (1119, 277, 19, 19)), ((1247, 247, 29, 20), (1240, 254, 18, 19))], (1175, 450), (1181, 262)); return O
def man():
    O = {}
    HATS = dict(asks=[(260, 0), (730, 0), (730, 222), (672, 222), (668, 215), (640, 185), (560, 165), (440, 160), (380, 165), (330, 185), (305, 215), (304, 222), (260, 222)])
    HATS['soft'] = [(x - 38 * (1 if x < 500 else 0.75), y + 12) for x, y in HATS['asks']]
    for n, E, neck, face, mouth in (('asks', [((458, 236, 20, 9), (455, 235, 9, 9)), ((547, 222, 20, 8), (548, 222, 9, 9))], (515, 400), (502, 229), (516, 322, 62, 46)), ('soft', [((430, 252, 23, 9), (428, 250, 10, 10)), ((526, 245, 22, 8), (526, 245, 10, 9))], (480, 425), (478, 248), (484, 345, 62, 46))):
        c = FK.cut(f'film-man-{n}-1'); g = (cv2.cvtColor(c[..., :3].astype(np.float32), cv2.COLOR_BGR2GRAY) * c[..., 3] + 0.5 * (1 - c[..., 3])).astype(np.float32); x, y = face; r = cv2.matchTemplate(g[:, x + 500:], g[y - 60:y + 60, x - 90:x + 90], cv2.TM_CCOEFF_NORMED); _, v, _, p = cv2.minMaxLoc(r); dx, dy = p[0] + 500 + 90, p[1] - (y - 60); print(n, 'speaks at', dx, dy, round(v, 3))
        mx, my, rw, rh = mouth; P = c[my - rh + dy:my + rh + dy, mx - rw + dx:mx + rw + dx].copy(); c = brown(c, HATS[n]); x0 = 155 if n == 'asks' else 110; box = (x0, 0, x0 + 720, 887); whole = c.copy(); whole[my - rh:my + rh, mx - rw:mx + rw] = P
        O |= pose(n, c, box, E, neck, face, more=dict(mouth=[mx - x0, my, rw, rh])); save(n + '-m', press(whole[:, x0:x0 + 720], '58', 0.35)[my - rh:my + rh, mx - rw - x0:mx + rw - x0])
    t = FK.cut('film-man-ticket-1'); t = brown(t, [(195, 0), (690, 0), (690, 292), (622, 292), (610, 290), (520, 292), (400, 246), (320, 222), (285, 225), (240, 212), (234, 205), (205, 205), (195, 180)]); t = brown(t, [(920, 0), (1410, 0), (1410, 250), (1350, 250), (1345, 235), (1300, 205), (1220, 190), (1130, 187), (1050, 200), (1000, 225), (970, 265), (970, 270), (920, 270)])
    O |= pose('holds', t, (5, 12, 725, 1024), None, (430, 480), (450, 318), more=dict(pinch=[360 - 5, 520 - 12], jaw=[430 - 5, 432 - 12, 52, 40])); O |= pose('looks', t, (795, 12, 1515, 1024), None, (1165, 470), (1240, 278)); return O
def conductor(): c = press(FK.cut('film-conductor-1'), '58', 0.35); save('pc', c); return dict(pc=dict(size=[c.shape[1], c.shape[0]], cells=FK.stands(c, FK.boxes(c, 3, 1))))
def heads():
    s = FK.cut('sheets/man-gpt-1'); H = {}
    for n, box, hat, chin, neck in (('front', (40, 0, 412, 330), [(40, 0), (410, 0), (410, 175), (370, 175), (350, 165), (300, 135), (220, 125), (140, 135), (95, 165), (80, 172), (40, 172)], 306, (150, 290)), ('side', (930, 0, 1305, 330), [(930, 0), (1300, 0), (1300, 212), (1255, 212), (1250, 205), (1180, 175), (1100, 148), (1030, 125), (975, 118), (965, 172), (930, 172)], 303, (1000, 1190)), ('turned', (485, 0, 850, 330), [(485, 0), (850, 0), (850, 230), (810, 230), (800, 195), (740, 165), (700, 148), (620, 130), (540, 125), (515, 180), (485, 180)], 300, (580, 725))):
        c = brown(s, hat); x, y, x1, y1 = box; m = np.ones(c.shape[:2], np.float32); m[chin:] = 0; yy, xx = np.mgrid[0:c.shape[0], 0:c.shape[1]]; low = yy > (250 if n == 'front' else 258); m[low & ((xx < neck[0] - 20) | (xx > neck[1] + 20))] = 0; c = np.dstack([c[..., :3], c[..., 3] * cv2.GaussianBlur(m, (0, 0), 1.2)])[y:y1, x:x1]; a = c[..., 3] > 0.5; ys = np.where(a.any(1))[0]; xs = np.where(a.any(0))[0]; c = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; H[n] = c if n == 'front' else c[:, ::-1].copy()
    return H
def lay(cell, head, wide, cx, top, collar, half):
    """his own head on a body that was painted with a young one: the old head goes, the new one is laid on by the width of its hat"""
    h = FK.small(head, wide); y, x = int(round(top)), int(round(cx - wide / 2)); cell = cell.copy(); cell[:int(collar), :, 3] = 0; yy, xx = np.mgrid[0:cell.shape[0], 0:cell.shape[1]]; z = (yy >= collar) & (yy < y + h.shape[0] - 3) & (np.abs(xx - cx) < half) & (cell[..., 3] > 0.3); cell[z, :3] = np.array([0.110, 0.137, 0.075])  # (in the shade of the chin)
    p = kit.pre(cell); q = np.zeros_like(p); X0, X1 = max(0, x), min(cell.shape[1], x + wide); q[y:y + h.shape[0], X0:X1] = kit.pre(h)[:, X0 - x:X1 - x]; p = q + p * (1 - q[..., 3:]); return np.dstack([p[..., :3] / np.maximum(p[..., 3:], 1e-3), p[..., 3]])
def walk():
    H = {k: press(v, '58', 0.45) for k, v in heads().items()}; r = lambda n: cv2.imread(FILM + n + '.webp', cv2.IMREAD_UNCHANGED).astype(np.float32) / 255; w = r('w58'); print('head', {k: v.shape for k, v in H.items()})
    for j in range(2):
        for i in range(8): c = w[j * 880:j * 880 + 880, i * 330:i * 330 + 330]; a = c[..., 3] > 0.5; t = np.where(a.any(1))[0].min(); xs = np.where(a[t:t + 75].any(0))[0]; w[j * 880:j * 880 + 880, i * 330:i * 330 + 330] = lay(c, H['front'], 134, (xs.min() + xs.max()) / 2, t, t + 94, 27)
    save('wm', w, 80); t = r('tu')[:, :1536].copy()
    for i, k in ((1, 'side'), (2, 'turned'), (3, 'front')): c = t[:, i * 384:i * 384 + 384]; a = c[..., 3] > 0.5; y = np.where(a.any(1))[0].min(); xs = np.where(a[y:y + 48].any(0))[0]; t[:, i * 384:i * 384 + 384] = lay(c, H[k], 100, (xs.min() + xs.max()) / 2, y, y + 68, 20)
    save('tm', t); return {}
PARTS = dict(girl=girl, man=man, conductor=conductor, walk=walk)
def part(n): cv2.setNumThreads(3); return PARTS[n]()
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    todo = sys.argv[1:] or list(PARTS); f = OUT + 'petal.json'; K = json.load(open(f)) if os.path.exists(f) else {}
    with ProcessPoolExecutor(4) as P: [K.update(r) for r in P.map(part, todo)]
    json.dump(K, open(f, 'w'), separators=(',', ':')); print('petal.json', os.path.getsize(f))

# "The Third Witness": from the paintings (art/third-witness/raw, not in git) to what the page draws (public/lab/witness).
# Cuts every figure from its magenta, lays the three heads of each man onto one mesh by hand-placed landmarks, lifts the irises out of the eyes so that
# they can move, and packs everything as WebP.   python scripts/witness/kit.py
import json, os, sys, cv2, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); from ink import press, brush, lab as lab_
from scipy.interpolate import RBFInterpolator
RAW, OUT = 'art/third-witness/raw/', 'public/lab/witness/'; os.makedirs(OUT, exist_ok=True)
raw = lambda n: cv2.imread(RAW + n + '.png').astype(np.float32) / 255
def lay(im, ref, box, mode=cv2.MOTION_AFFINE):
    """a repainted piece moved back onto the old one, by its edges inside `box`"""
    x, y, w, h = box; g = lambda q: cv2.GaussianBlur(cv2.Laplacian(cv2.GaussianBlur(cv2.cvtColor(q[y:y + h, x:x + w, :3], cv2.COLOR_BGR2GRAY), (0, 0), 2.5), cv2.CV_32F), (0, 0), 1.5) * 20 + 0.5; W_ = np.eye(2, 3, dtype=np.float32)
    try: _, W_ = cv2.findTransformECC(g(ref), g(im), W_, mode, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 150, 1e-6), None, 5)
    except cv2.error: print('  no fit'); return im
    A = W_.copy(); A[:, 2] += np.array([x, y]) - W_[:, :2] @ np.array([x, y]); print('  laid', np.abs(A[:, :2] - np.eye(2)).max().round(3), (A @ np.array([512, 280, 1]) - [512, 280]).round(1)); return cv2.warpAffine(im, A, (im.shape[1], im.shape[0]), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
# the heads that were painted again on one sheet (heads-a.png), laid back over the first ones
HEADS = ['near-58-a', 'near-58-aside-a', 'near-58-aside-sees-a', 'near-58-other-a', 'near-58-speaks-a', 'near-26-aside-a']; DONE = {}
def rd(n):
    if n not in HEADS: return raw(n)
    if n not in DONE:
        i = HEADS.index(n); old = raw(n); sheet = raw('heads-a'); cell = cv2.resize(sheet[i // 3 * 512 + 22:i // 3 * 512 + 490, i % 3 * 512:i % 3 * 512 + 512], (560, 512), interpolation=cv2.INTER_CUBIC); new = old.copy(); new[20:532, 232:792] = cell; print(n); fitd = lay(new, old, [280, 40, 470, 400])
        base = old if n[5:7] == '26' else BODY(); m = np.zeros(old.shape[:2], np.float32); m[26:505, 246:778] = 1; m = cv2.GaussianBlur(m, (0, 0), 6)[..., None]; DONE[n] = fitd * m + base * (1 - m)
    return DONE[n].copy()
def BODY():
    if 'body' not in DONE:
        b = lay(raw('near-58-flat-a'), raw('near-58-a'), [150, 440, 720, 900]); print('body'); c = like(cut(b), cut(raw('walk-58-big-0-a')))[..., :3]; m = cut(b)[..., 3:]; DONE['body'] = c * m + b * (1 - m)
    return DONE['body']
FACE_ = lambda: np.exp(-((np.mgrid[0:H, 0:W][1] - 512) / 120.0) ** 4 - ((np.mgrid[0:H, 0:W][0] - 300) / 125.0) ** 4).astype(np.float32)
def ink(im, year, k=0.62):
    """through the press; the face half as hard"""
    q = press(im, year, k, keep=FACE_() if im.shape[0] == H and im.shape[1] == W else None)
    if q.shape[:2] == (H, W): yy, xx = np.mgrid[0:H, 0:W]; l = q[..., :3].mean(-1); pale = np.clip((l - 0.30) / 0.15, 0, 1) * np.clip((q[..., 0] / np.maximum(q[..., 2], 0.02) - 0.62) / 0.2, 0, 1) * (yy > (215 if year == '58' else 60)) * (yy < 385) * (np.abs(xx - 512) > (98 if year == '58' else 0)) * (~((np.abs(yy - 285) < 42) & (np.abs(xx - 512) < 105))); q[..., :3] = q[..., :3] * (1 - pale[..., None]) + np.array([0.33, 0.30, 0.15] if year == '58' else [0.42, 0.33, 0.24]) * (0.5 + l[..., None]) * pale[..., None]
    return q
def cut(im, soft=0.9):
    """paint off its magenta: how magenta a pixel is, then the ground's share taken out of its colour, one pixel inside the edge"""
    b, g, r = im[..., 0], im[..., 1], im[..., 2]; k = np.clip((np.minimum(r, b) - g - 0.10) / 0.62, 0, 1); a = 1 - np.clip((k - 0.10) / 0.62, 0, 1)
    solid = (a > 0.98).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats((a > 0.35).astype(np.uint8)); big = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 160]); a = a * big
    core = cv2.erode(solid, np.ones((3, 3), np.uint8)); w = cv2.GaussianBlur(core.astype(np.float32), (0, 0), 2.2)[..., None]; near = cv2.GaussianBlur(im * core[..., None], (0, 0), 2.2) / (w + 1e-4)
    wide = cv2.GaussianBlur(core.astype(np.float32), (0, 0), 7)[..., None]; near = np.where(w > 0.03, near, cv2.GaussianBlur(im * core[..., None], (0, 0), 7) / (wide + 1e-4)); w = np.maximum(w, wide)
    keep = core[..., None].astype(np.float32); c = im * keep + np.where(w > 0.004, near, im * 0) * (1 - keep); a = np.clip((cv2.GaussianBlur(a, (0, 0), 0.6) - 0.22) / 0.62, 0, 1); 
    spill = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1] * 1.04, 0, 1); c = np.dstack([c[..., 0] - spill * 0.75, c[..., 1], c[..., 2] - spill]); return np.dstack([np.clip(c, 0, 1), a])
def save(n, im, q=88):
    im = np.clip(im, 0, 1) * 255; cv2.imwrite(OUT + n + '.webp', im.round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); return os.path.getsize(OUT + n + '.webp')
pre = lambda im: np.dstack([im[..., :3] * im[..., 3:], im[..., 3:]])
def bleed(im):
    """plain colour with its edge colours carried outwards, so that nothing pale or dark is waiting outside the edge when the file is compressed"""
    c, a = im[..., :3], (im[..., 3] > 0.5).astype(np.float32); out = c * a[..., None]; w = a.copy(); o, n = out.copy(), w.copy()
    for r in (1.5, 4, 10, 30): cc, ww = cv2.GaussianBlur(out, (0, 0), r), cv2.GaussianBlur(w, (0, 0), r); hole = n < 0.999; k = np.where(hole, 1 - n, 0) * np.clip(ww * 40, 0, 1); o += (cc / (ww[..., None] + 1e-5)) * k[..., None]; n += k
    return np.dstack([np.where(im[..., 3:] > 0.5, c, o), im[..., 3]])
def fit(im, ref, y0):
    """a repaint may sit a pixel or two off: moved back by what its lower half says"""
    f = lambda q: cv2.GaussianBlur(cv2.cvtColor(q[y0:, :, :3], cv2.COLOR_BGR2GRAY), (0, 0), 1.5); w = np.eye(2, 3, dtype=np.float32)
    try: cc, w = cv2.findTransformECC(f(ref), f(im), w, cv2.MOTION_EUCLIDEAN, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 60, 1e-5)); w[1, 2] += -y0 * (w[1, 1] - 1); w[0, 2] += -y0 * w[0, 1]
    except cv2.error: print('  no fit')
    print('  moved', w[:, 2].round(2)); return cv2.warpAffine(im, w, (im.shape[1], im.shape[0]), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)

W, H = 1024, 1536; CROP = [232, 20, 560, 470]   # the head, in every painting of him
# the same places seen from the front, turned aside, turned the other way
HAT = [((410, 62), (350, 86), (400, 62)), ((525, 48), (445, 64), (512, 46)), ((600, 60), (555, 70), (590, 60)), ((378, 172), (335, 225), (372, 163)), ((655, 197), (605, 165), (643, 178)), ((520, 176), (470, 197), (510, 160)), ((283, 200), (250, 272), (290, 218)), ((742, 228), (692, 175), (732, 220)), ((520, 212), (470, 233), (520, 186)), ((345, 253), (310, 295), (350, 262)), ((660, 267), (628, 232), (660, 262))]
FACE = [((470, 282), (405, 318), (548, 268)), ((560, 282), (484, 302), (616, 271)), ((420, 270), (365, 312), (515, 257)), ((610, 271), (525, 277), (650, 262)), ((515, 270), (443, 303), (590, 256)), ((514, 322), (450, 345), (590, 308)), ((477, 362), (440, 385), (565, 353)), ((552, 362), (492, 378), (610, 350)), ((515, 367), (465, 383), (590, 351)), ((515, 428), (475, 430), (585, 412)), ((430, 382), (408, 372), (482, 376)), ((598, 378), (556, 388), (624, 372)), ((408, 320), (378, 338), (435, 305)), ((618, 322), (580, 290), (640, 312)), ((370, 290), (345, 310), (370, 290)), ((420, 372), (398, 356), (430, 362)), ((640, 288), (612, 262), (648, 272)), ((604, 366), (586, 356), (626, 372)), ((447, 402), (447, 420), (452, 402)), ((577, 402), (566, 402), (578, 412))]
HAIR = [((470, 98), (420, 118), (470, 100)), ((560, 98), (520, 100), (555, 98)), ((385, 150), (350, 190), (385, 160)), ((645, 160), (615, 160), (645, 165)), ((375, 240), (340, 280), (375, 245)), ((655, 240), (625, 235), (655, 240))]
STAY = [(340, 425), (440, 452), (515, 497), (590, 452), (678, 425), (240, 520), (800, 520), (120, 300), (900, 300), (120, 60), (900, 60), (512, -40), (0, 0), (1024, 0), (0, 700), (1024, 700), (512, 700)]
if os.path.exists('scripts/witness/marks.json'): M = json.load(open('scripts/witness/marks.json'))
def mesh(land):
    xs = sorted(set(list(range(0, 240, 60)) + list(range(240, 790, 11)) + list(range(790, 1024, 58)) + [1024])); ys = sorted(set([0] + list(range(20, 500, 11)) + list(range(500, 1536, 74)) + [1536])); G = np.array([[x, y] for y in ys for x in xs], float)
    F = np.array([l[0] for l in land] + STAY, float); D = np.array([[l[1][0] - l[0][0], l[1][1] - l[0][1], l[2][0] - l[0][0], l[2][1] - l[0][1]] for l in land] + [[0] * 4] * len(STAY), float)
    d = RBFInterpolator(F, D, kernel='thin_plate_spline', smoothing=2)(G); sm = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
    neck = 1 - sm(395, 470, G[:, 1]); side = 1 - sm(255, 330, np.abs(G[:, 0] - 512)); collar = 1 - sm(55, 85, np.abs(G[:, 0] - 512)) * sm(352, 385, G[:, 1]); w = neck * side; d *= (w * collar)[:, None]
    return [len(xs), len(ys)], np.hstack([G, G + d[:, :2], G + d[:, 2:], (w * collar)[:, None]])
def eyes(im, E):
    """lifts the irises out: the white behind them is filled with the white around them; returns the picture and where an eye is open"""
    im = im.copy(); mask = np.zeros(im.shape[:2], np.float32)
    for e in E:
        if 'still' in e: continue  # (lids nearly down: these stay as they were painted)
        S = 8; x0, y0 = np.min(e['open'], 0).astype(int) - 6; x1, y1 = np.max(e['open'], 0).astype(int) + 7; big = np.zeros(((y1 - y0) * S, (x1 - x0) * S), np.uint8); cv2.fillPoly(big, [((np.array(e['open']) - [x0, y0]) * S).astype(np.int32)], 255); m = cv2.resize(big, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
        P = im[y0:y1, x0:x1, :3]; yy, xx = np.mgrid[y0:y1, x0:x1]; cx, cy, rx, ry = e['iris']; away = ((xx - cx) / (rx + 1.6)) ** 2 + ((yy - cy) / (ry + 1.6)) ** 2 > 1; lum = P.mean(-1); ok = (m > 0.97) & away; ok &= lum > np.percentile(lum[ok], 30); A = np.stack([np.ones(ok.sum()), (xx[ok] - cx) / 20, (yy[ok] - cy) / 12], 1); c, *_ = np.linalg.lstsq(A.T @ A + np.diag([0.01, 6, 6]), A.T @ P[ok], rcond=None)
        white = c[0] + ((xx - cx) / 20)[..., None] * c[1] + ((yy - cy) / 12)[..., None] * c[2]; top = np.array(e['open'])[:, 1].min(); white = white * (0.74 + 0.26 * np.clip((yy - top - 1) / 7, 0, 1))[..., None]; rng = np.random.default_rng(3); white *= 1 + cv2.GaussianBlur(rng.normal(0, 1, P.shape[:2]), (0, 0), sigmaX=2.2, sigmaY=0.7)[..., None] * 0.07
        full = np.clip(m * 1.0, 0, 1)[..., None]; hole = cv2.GaussianBlur((~away).astype(np.float32), (0, 0), 0.8)[..., None]; im[y0:y1, x0:x1, :3] = P * (1 - full * hole) + np.clip(white, 0, 1) * full * hole; mask[y0:y1, x0:x1] = np.maximum(mask[y0:y1, x0:x1], m)
    return im, mask
def iris(im, e):
    cx, cy, rx, ry = e['iris']; n = 96; g = (np.arange(n) + 0.5) / n * 2 - 1; xx, yy = np.meshgrid(g, g); k = 1 / 0.86; sx, sy = (cx + xx * rx * k).astype(np.float32), (cy + yy * ry * k).astype(np.float32); s = cv2.remap(im[..., :3], sx, sy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); r = np.hypot(xx, yy) * k
    s[r > 0.93] = s[(r > 0.75) & (r < 0.9)].mean(0); return np.dstack([s, np.clip((1.02 - r) / 0.10, 0, 1)])
crop = lambda im: im[CROP[1]:CROP[1] + CROP[3], CROP[0]:CROP[0] + CROP[2]]
def man(tag, front, aside, other, land, E, more={}):
    F = rd(front); f = cut(F); body = f.copy(); sizes = {}; heads = {'a': aside, 'o': other, **more}; masks = []; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    # the coat is the same coat in every painting: outside the head only the front one is used
    hm = 1 - np.clip((yy - 400) / 60, 0, 1); side = np.clip((np.abs(xx - 512) - 62) / 14, 0, 1) * np.clip((yy - 366) / 12, 0, 1); hm = hm * (1 - side * (yy > 366))
    f = ink(f, tag); body = f.copy(); f, m = eyes(f, E['f']); masks.append(m); sizes['f'] = save('f' + tag, bleed(f)); print(tag, 'front'); res = {'f': f}
    for k, n in heads.items():
        im = ink(cut(fit(rd(n), F, 560)), tag); q = im * hm[..., None] + body * (1 - hm[..., None]); rgb = (pre(im) * hm[..., None] + pre(body) * (1 - hm[..., None])); q = np.dstack([rgb[..., :3] / np.maximum(rgb[..., 3:], 1e-3), rgb[..., 3]])
        if k in E: q, m = eyes(q, E[k]); (k in 'ao') and masks.append(m)
        res[k] = q; sizes[k] = save(k + tag, crop(bleed(q)))
    sizes['m'] = save('m' + tag, np.hstack([np.dstack([crop(m)] * 3) for m in masks]), 100); sizes['i'] = save('i' + tag, iris(F if tag == '58' else rd('near-58-a'), E['f'][0] if tag == '58' else M['58']['f'][0]), 95); grid, nodes = mesh(land)
    rows = [[*map(float, e['iris'][:2] if 'rest' not in e else e['rest']), e['iris'][3], (max(p[0] for p in e['open']) - min(p[0] for p in e['open'])) / 2, min(p[1] for p in e['open']), max(p[1] for p in e['open']), (max(p[0] for p in e['open']) + min(p[0] for p in e['open'])) / 2, e['iris'][2] / e['iris'][3]] for k in 'fao' for e in E[k]]
    print(tag, sizes); return dict(size=[W, H], scale=1180, top=1.64, row=283, pivot=[512, 430], grid=grid, nodes=[round(float(v), 1) if i % 7 < 6 else round(float(v), 3) for i, v in enumerate(nodes.ravel())], crop=CROP, eyes=rows)
def like(c, ref):
    """the small drawings in the colours of the large one: middle and spread of each, in Lab"""
    lab = lambda q: cv2.cvtColor(q[..., :3].astype(np.float32), cv2.COLOR_BGR2LAB); a, b = lab(c), lab(ref); ma, mb = c[..., 3] > 0.9, ref[..., 3] > 0.9; k = [0.8, 1, 1]
    for i in range(3): x, y = a[ma][:, i], b[mb][:, i]; a[..., i] += k[i] * ((a[..., i] - x.mean()) * np.clip(y.std() / x.std(), 0.8, 1.25) + y.mean() - a[..., i])
    return np.dstack([np.clip(cv2.cvtColor(a, cv2.COLOR_LAB2BGR), 0, 1), c[..., 3]])
def between(a, b, u):
    g = lambda q: ((q[..., :3].mean(-1) * q[..., 3] * 0.75 + q[..., 3] * 0.25) * 255).astype(np.uint8); D = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); D.setFinestScale(0); f = D.calc(g(a), g(b), None); h = D.calc(g(b), g(a), None); y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]].astype(np.float32); pm = lambda q: np.dstack([q[..., :3] * q[..., 3:], q[..., 3:]])
    A = cv2.remap(pm(a), x - f[..., 0] * u, y - f[..., 1] * u, cv2.INTER_LINEAR); B = cv2.remap(pm(b), x - h[..., 0] * (1 - u), y - h[..., 1] * (1 - u), cv2.INTER_LINEAR); m = np.clip((A[..., 3:] + B[..., 3:] - 0.9) * 6, 0, 1); q = A * m; return np.dstack([q[..., :3] / np.maximum(q[..., 3:], 1e-3), np.clip((q[..., 3] - 0.3) * 2, 0, 1)])
def walk(tag, sheets, across, ref, pm, ground, tall):
    """sheets: (name, first moment, step between its drawings). Every drawing keeps its place on the guide; what is left of the painter's wobble is taken out"""
    out = {}; first = None
    for n, k0, dk in sheets:
        c = cut(raw(n))
        c = like(c, first) if first is not None else c; first = c if first is None else first; ch = c.shape[0] // (2 if across == 8 else 1)
        for i in range(across): q = c[(i // 4) * ch:(i // 4) * ch + ch, (i % 4) * 384:(i % 4) * 384 + 384]; out[(k0 + dk * i) % 16] = q
    if tag == '26':  # eight drawings by one hand (the older eight differ in light and flickered); in the last his jeans had grown into a skirt, so that the seventh step runs into the first. Between each two one more is made from both, each bent half way to the other
        out[15] = between(out[13], out[1], 0.5);
        for k in range(1, 16, 2): out[(k + 1) % 16] = between(out[k], out[(k + 2) % 16], 0.5)
    N = 16; P = [out[k] for k in range(N)]; at = []
    for q in P: a = q[..., 3] > 0.5; ys = np.where(a.any(1))[0]; t = ys.min(); h = np.where(a[t + int(pm * 0.03):t + int(pm * 0.10)].any(0))[0]; at.append(((h.min() + h.max()) / 2, t))
    at = np.array(at, float); u = np.arange(N) / N * 2 * np.pi; B = np.stack([np.ones(N), np.cos(u), np.sin(u), np.cos(2 * u), np.sin(2 * u)], 1); want = B @ np.linalg.lstsq(B, at, rcond=None)[0]; print(tag, 'hat, off its path by', np.abs(at - want).max(0).round(1), 'px; top at', (want[:, 1].mean() - ground) / -pm)
    k = tall / P[0].shape[0]; cw, chh = round(384 * k), tall; sheet = np.zeros((chh * 2, cw * 8, 4), np.float32)
    for i, q in enumerate(P):
        d = want[i] - at[i]; q = np.dstack([q[..., :3] * q[..., 3:], q[..., 3:]]); q = cv2.warpAffine(q, np.float32([[k, 0, d[0] * k], [0, k, d[1] * k]]), (cw, chh), flags=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC); q = np.dstack([q[..., :3] / np.maximum(q[..., 3:], 1e-3), q[..., 3]]); sheet[i // 8 * chh:i // 8 * chh + chh, i % 8 * cw:i % 8 * cw + cw] = q
    sheet = press(sheet, tag, 0.45); print(tag, save('w' + tag, bleed(sheet), 70), sheet.shape); return dict(cell=[cw, chh], hold=[0.5, ground * k / chh], scale=pm * k, size=[cw * 8, chh * 2])
def sprites(n, name, across, tall):
    """things of the street of 2026, each cut from its sheet; `tall`: their heights in metres"""
    c = press(cut(raw(n)), '26', 0.35); lab_n, lab_, st, ce = cv2.connectedComponentsWithStats((c[..., 3] > 0.4).astype(np.uint8)); hh, ww = c.shape[:2]; cells = []
    for i, t in enumerate(tall):
        cx0, cy0 = (i % across) * ww // across, (i // across) * hh // 2; ids = [j for j in range(1, lab_n) if st[j, 4] > 60 and cx0 <= ce[j][0] < cx0 + ww // across and cy0 <= ce[j][1] < cy0 + hh // 2]; x0 = min(st[j, 0] for j in ids) - 2; y0 = min(st[j, 1] for j in ids) - 2; x1 = max(st[j, 0] + st[j, 2] for j in ids) + 2; y1 = max(st[j, 1] + st[j, 3] for j in ids) + 1; cells.append([int(max(0, x0)), int(max(0, y0)), int(x1 - max(0, x0)), int(y1 - max(0, y0)), t])
    print(name, save(name, bleed(c), 80), cells); return dict(size=[ww, hh], cells=cells)
def piece(im, box, hold, metres):
    a = im[box[1]:box[1] + box[3], box[0]:box[0] + box[2], 3] > 0.4; ys, xs = np.where(a); r = [int(box[0] + xs.min() - 3), int(box[1] + ys.min() - 3), int(xs.max() - xs.min() + 7), int(min(ys.max() - ys.min() + 7, im.shape[0] - (box[1] + ys.min() - 3)))]; r[0] = max(0, r[0]); r[1] = max(0, r[1]); return dict(rect=r, hold=[(hold[0] - r[0]) / r[2], (hold[1] - r[1]) / r[3]], scale=round(metres, 1))
def first_(): return dict(first=man('58', 'near-58-a', 'near-58-aside-sees-a', 'near-58-other-a', HAT + FACE, M['58'], {'s': 'near-58-speaks-a', 't': 'near-58-aside-a'}))
def other_(): return dict(other=man('26', 'near-26-worried-a', 'near-26-aside-a', 'near-26-other-worried-a', [tuple(map(tuple, l)) for l in M['hair26']] + [tuple(map(tuple, l)) for l in M['face26']], M['26']))
# the guide's own lens: 2.13 m on 1024 rows (large sheets), 1.93 m on 512 (small ones); the ground 0.93 m under the middle row
def walk_(): return dict(walk=walk('58', [(f'walk-58-big-{k}-a', k, 4) for k in range(4)], 4, None, 481 / 1.035, 959, 880))
def walk26_(): return dict(walk26=walk('26', [('walk-26-half-a', 1, 2)], 8, None, 265, 502, 512))
def street_(): return dict(traffic=sprites('traffic-26-a', 'traffic', 3, [1.62, 1.50, 1.72, 1.60, 1.56, 1.78]), people=sprites('people-26-a', 'people', 4, [2.05, 2.08, 2.0, 1.74, 2.0, 1.68, 2.25, 2.0]))
def hands_():
    lamp = cut(rd('hands-58-a'))[:, :620]; fist = cut(rd('knock-58-a')); fh, fw = fist.shape[:2]; k = 1024 / fh; fist = cv2.resize(fist, (round(fw * k), 1024), interpolation=cv2.INTER_AREA); hands = np.hstack([lamp, fist])
    # his sleeves in the colours of the coat he is painted in; no red on the knuckles; and the arm goes into the coat in brush strokes instead of ending
    coat = cut(BODY())[620:1200]; cool = lambda q: (q[..., 0] > q[..., 2] * 0.92).astype(np.float32); hand = press(hands, '58', 0.55); m = cv2.GaussianBlur(cool(hand) * (hand[..., 3] > 0.5), (0, 0), 1.6)[..., None]
    a, b = lab_(hand), lab_(coat); ma, mb = (m[..., 0] > 0.8), (coat[..., 3] > 0.9) & (cool(coat) > 0.5); t = a.copy()
    for i in range(3): x, y = a[ma][:, i], b[mb][:, i]; t[..., i] = (a[..., i] - x.mean()) * np.clip(y.std() / x.std(), 0.8, 1.7) + y.mean()
    red = np.clip((a[..., 1] - 0.62 * a[..., 2] - 4) / 8, 0, 1) * (1 - m[..., 0]) * (a[..., 1] > 14); a[..., 1] -= red * (a[..., 1] - 0.62 * a[..., 2]); a[..., 0] += red * 5; a = a * (1 - m) + t * m
    hand[..., :3] = np.clip(cv2.cvtColor(a.astype(np.float32), cv2.COLOR_LAB2BGR), 0, 1); hh, ww = hand.shape[:2]; tail = cv2.resize(hand[1004:1020], (ww, 340), interpolation=cv2.INTER_LINEAR); hands = np.vstack([hand[:1020], tail]); n = brush(*hands.shape[:2], 11); yy = np.mgrid[0:hands.shape[0], 0:ww][0]; hands[..., 3] *= np.clip((1265 + n * 95 - yy) / 26, 0, 1)
    save('hands', bleed(hands), 84); return dict(hands=[hands.shape[1], hands.shape[0]], lamp=piece(hands, [0, 0, 620, 1360], [425, 660], 2900), fist=piece(hands, [620, 0, fist.shape[1], 1360], [620 + fist.shape[1] * M['knuckle'][0], 1024 * M['knuckle'][1]], M['knuckle'][2]))
def places_():
    def gold(im):  # one lamp lights 1958: whatever catches light catches it warm
        t = np.clip((im @ np.array([0.12, 0.55, 0.33], np.float32) - 0.07) / 0.30, 0, 1)[..., None]; g = im * (1 + t * np.array([-0.42, 0.02, 0.24], np.float32)); y, x = np.mgrid[0:im.shape[0], 0:im.shape[1]].astype(np.float32); t = t * (1 - 0.95 * np.clip((570 - y) / 20, 0, 1) * np.clip((230 - np.abs(x - 765)) / 60, 0, 1))[..., None]; w = np.clip((x - 960) / 60, 0, 1) * np.clip((690 - y) / 40, 0, 1) * t[..., 0]; l = im.mean(-1); return np.clip(g * (1 - w[..., None]) + (np.stack([l * 0.50, l * 0.96, l * 1.28], -1) * 0.6 + g * 0.4) * w[..., None], 0, 1)
    for a, b in (('p58', 'place-58-a'), ('p26', 'place-26-shock-fit')): 
        im = raw(b); q = press(gold(im), '58', 0.45) if a == 'p58' else press(im, '26', 0.4)
        if a == 'p58': y, x = np.mgrid[0:1024, 0:1536]; sky = ((im[..., 0] > im[..., 2]) & (y < 575) & (np.abs(x - 765) < 330 + (300 - y).clip(0) * 1.2)).astype(np.float32); sky = cv2.GaussianBlur(cv2.morphologyEx(sky, cv2.MORPH_CLOSE, np.ones((5, 5))), (0, 0), 1.2)[..., None]; q = q * (1 - sky) + im * np.array([0.86, 0.98, 1.05], np.float32) * sky
        print(a, save(a, q, 82))
    t = cv2.GaussianBlur(cv2.resize(press(gold(raw('place-58-a')), '58', 0.45), (300, 200), interpolation=cv2.INTER_AREA), (0, 0), 0.7); print('first', save('first', t, 42)); return {}  # (what is there before anything else: the street out of focus, inside the page itself)
PARTS = [first_, other_, walk_, walk26_, street_, hands_, places_]
def part(i): cv2.setNumThreads(3); return PARTS[i]()
if __name__ == '__main__':  # python scripts/witness/kit.py [part ...]: all of it, or only some (first_ other_ walk_ walk26_ street_ hands_ places_)
    from concurrent.futures import ProcessPoolExecutor
    todo = [i for i, f in enumerate(PARTS) if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]]; kit = json.load(open(OUT + 'kit.json')) if len(sys.argv) > 1 else {}
    with ProcessPoolExecutor(4) as P: [kit.update(r) for r in P.map(part, todo)]
    kit['lens'] = [0.557, 1.25]; json.dump(kit, open(OUT + 'kit.json', 'w'), separators=(',', ':')); print('kit', os.path.getsize(OUT + 'kit.json'), 'all', sum(os.path.getsize(OUT + f) for f in os.listdir(OUT)))

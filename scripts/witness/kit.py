# "The Third Witness": from the paintings (art/third-witness/raw, not in git) to what the page draws (public/lab/witness).
# Cuts every figure from its magenta, lays the three heads of each man onto one mesh by hand-placed landmarks, lifts the irises out of the eyes so that
# they can move, and packs everything as WebP.   python scripts/witness/kit.py
import json, os, cv2, numpy as np
from scipy.interpolate import RBFInterpolator
RAW, OUT = 'art/third-witness/raw/', 'public/lab/witness/'; os.makedirs(OUT, exist_ok=True)
rd = lambda n: cv2.imread(RAW + n + '.png').astype(np.float32) / 255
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
    f, m = eyes(f, E['f']); masks.append(m); sizes['f'] = save('f' + tag, bleed(f)); print(tag, 'front'); res = {'f': f}
    for k, n in heads.items():
        im = cut(fit(rd(n), F, 560)); q = im * hm[..., None] + body * (1 - hm[..., None]); rgb = (pre(im) * hm[..., None] + pre(body) * (1 - hm[..., None])); q = np.dstack([rgb[..., :3] / np.maximum(rgb[..., 3:], 1e-3), rgb[..., 3]])
        if k in E: q, m = eyes(q, E[k]); (k in 'ao') and masks.append(m)
        res[k] = q; sizes[k] = save(k + tag, crop(bleed(q)))
    sizes['m'] = save('m' + tag, np.hstack([np.dstack([crop(m)] * 3) for m in masks]), 100); sizes['i'] = save('i' + tag, iris(F, E['f'][0]), 95); grid, nodes = mesh(land)
    rows = [[*map(float, e['iris'][:2] if 'rest' not in e else e['rest']), e['iris'][3], (max(p[0] for p in e['open']) - min(p[0] for p in e['open'])) / 2, min(p[1] for p in e['open']), max(p[1] for p in e['open']), (max(p[0] for p in e['open']) + min(p[0] for p in e['open'])) / 2, e['iris'][2] / e['iris'][3]] for k in 'fao' for e in E[k]]
    print(tag, sizes); return dict(size=[W, H], scale=1180, top=1.64, row=283, pivot=[512, 430], grid=grid, nodes=[round(float(v), 1) if i % 7 < 6 else round(float(v), 3) for i, v in enumerate(nodes.ravel())], crop=CROP, eyes=rows)
def like(c, ref):
    """the small drawings in the colours of the large one: middle and spread of each, in Lab"""
    lab = lambda q: cv2.cvtColor(q[..., :3].astype(np.float32), cv2.COLOR_BGR2LAB); a, b = lab(c), lab(ref); ma, mb = c[..., 3] > 0.9, ref[..., 3] > 0.9; k = [0.8, 1, 1]
    for i in range(3): x, y = a[ma][:, i], b[mb][:, i]; a[..., i] += k[i] * ((a[..., i] - x.mean()) * np.clip(y.std() / x.std(), 0.8, 1.25) + y.mean() - a[..., i])
    return np.dstack([np.clip(cv2.cvtColor(a, cv2.COLOR_LAB2BGR), 0, 1), c[..., 3]])
def walk(tag, n, ref):
    c = like(cut(rd(n)), cut(rd(ref))); cells = []
    for i in range(8):
        x0, y0 = (i % 4) * 384, (i >> 2) * 512; a = c[y0:y0 + 512, x0:x0 + 384, 3] > 0.4; ys, xs = np.where(a); head = np.where(a[ys.min():ys.min() + 60].any(0))[0]; cx = (head.min() + head.max()) / 2; X0, X1, Y0, Y1 = xs.min() - 3, xs.max() + 4, ys.min() - 3, ys.max() + 2; X0, Y0 = max(0, X0), max(0, Y0); cells.append([int(x0 + X0), int(y0 + Y0), int(X1 - X0), int(Y1 - Y0), float(cx - X0), 0])
    mid = float(np.median([c_[3] for c_ in cells])); [c_.__setitem__(5, mid) for c_ in cells]
    if n == 'walk-26-a': cells[7] = cells[6]  # (its last drawing had a skirt of denim)
    print(tag, save(tag, bleed(c), 86), cells); return cells
def piece(im, box, hold, metres):
    a = im[box[1]:box[1] + box[3], box[0]:box[0] + box[2], 3] > 0.4; ys, xs = np.where(a); r = [int(box[0] + xs.min() - 3), int(box[1] + ys.min() - 3), int(xs.max() - xs.min() + 7), int(min(ys.max() - ys.min() + 7, im.shape[0] - (box[1] + ys.min() - 3)))]; r[0] = max(0, r[0]); r[1] = max(0, r[1]); return dict(rect=r, hold=[(hold[0] - r[0]) / r[2], (hold[1] - r[1]) / r[3]], scale=round(metres, 1))
if __name__ == '__main__':
    kit = dict(first=man('58', 'near-58-a', 'near-58-aside-sees-a', 'near-58-other-a', HAT + FACE, M['58'], {'s': 'near-58-speaks-a', 't': 'near-58-aside-a'}))
    kit['other'] = man('26', 'near-26-a', 'near-26-aside-a', 'near-26-other-a', [tuple(map(tuple, l)) for l in M['hair26']] + [tuple(map(tuple, l)) for l in M['face26']] if 'hair26' in M else HAIR + FACE, M['26'])
    kit['walk'] = dict(cells=walk('w58', 'walk-58-a', 'near-58-a'), height=1.86); kit['walk26'] = dict(cells=walk('w26', 'walk-26-a', 'near-26-a'), height=1.80)
    lamp = cut(rd('hands-58-a'))[:, :620]; fist = cut(rd('knock-58-a')); fh, fw = fist.shape[:2]; k = 1024 / fh; fist = cv2.resize(fist, (round(fw * k), 1024), interpolation=cv2.INTER_AREA); hands = np.hstack([lamp, fist]); hands = np.vstack([hands, np.pad(hands[896:], ((0, 380), (0, 0), (0, 0)), 'reflect')[128:]])  # (the sleeves go on, past the foot of any window)
    save('hands', bleed(hands), 88); kit['hands'] = [hands.shape[1], hands.shape[0]]
    kit['lamp'] = piece(hands, [0, 0, 620, 1404], [425, 660], 2900); kit['fist'] = piece(hands, [620, 0, fist.shape[1], 1404], [620 + fist.shape[1] * M['knuckle'][0], 1024 * M['knuckle'][1]], M['knuckle'][2])
    for a, b in (('p58', 'place-58-a'), ('p26', 'place-26-fit')): print(a, save(a, rd(b), 84))
    kit['lens'] = [0.557, 1.25]; json.dump(kit, open(OUT + 'kit.json', 'w'), separators=(',', ':')); print('kit', os.path.getsize(OUT + 'kit.json'), 'all', sum(os.path.getsize(OUT + f) for f in os.listdir(OUT)))

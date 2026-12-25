# "The Third Witness", the opening, round 2: from the paintings (art/third-witness/raw/petal2, not in git) to layered pieces with depth, public/lab/witness/petal2
# and petal2.json. Each piece is NAME.webp (paint) and NAME-z.webp (red, green: which way the surface faces; blue: how near). What lay behind a piece that was
# lifted off is painted in behind it.   python scripts/witness/petal2-kit.py [part ...]
import json, os, sys, hashlib, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from importlib import import_module
import kit; from ink import press; FK = import_module('film-kit'); PK = import_module('petal-kit'); from depth import depth
RAW = 'art/third-witness/raw/petal2/'; OUT = 'public/lab/witness/petal2/'; os.makedirs(OUT, exist_ok=True); os.makedirs(RAW + 'cache', exist_ok=True)
def write(n, im, q): cv2.imwrite(OUT + n + '.webp', (np.clip(im, 0, 1) * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])
def save(n, im, q=84): write(n, kit.bleed(im) if im.shape[2] == 4 else im, q)
def near(c, name):
    """the depth map, kept between runs: the model takes seconds"""
    k = RAW + 'cache/' + name + '-' + hashlib.md5((np.clip(c, 0, 1) * 255).astype(np.uint8).tobytes()).hexdigest()[:10] + '.png'
    if not os.path.exists(k): cv2.imwrite(k, (depth(c) * 65535).astype(np.uint16))
    return cv2.imread(k, cv2.IMREAD_UNCHANGED).astype(np.float32) / 65535
def saveZ(n, d, slope):
    """slope: how many pixels deep the whole depth is"""
    g = cv2.GaussianBlur(d, (0, 0), 2.2); gx = cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=3) / 8 * slope * 1.35; gy = cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=3) / 8 * slope * 1.35; l = np.sqrt(gx * gx + gy * gy + 1)
    im = np.dstack([d, np.clip(-gy / l, -1, 1) * 0.5 + 0.5, np.clip(-gx / l, -1, 1) * 0.5 + 0.5]); write(n + '-z', cv2.resize(im, (im.shape[1] // 2, im.shape[0] // 2), interpolation=cv2.INTER_AREA), 92)
def mask(shape, P, soft=1.0): return PK.poly(shape, P, soft)
def behind(c, hole, reach=46):
    """paints in what a lifted piece was hiding, a little way in from its edge"""
    a = c[..., 3]; left = a * (1 - hole); src = (np.clip(c[..., :3], 0, 1) * 255).astype(np.uint8); gone = ((hole > 0.02) & (a > 0.02)).astype(np.uint8); gone = cv2.dilate(gone, np.ones((5, 5), np.uint8)); far = cv2.distanceTransform((left < 0.5).astype(np.uint8), cv2.DIST_L2, 5); want = (gone > 0) & (far < reach) & (a > 0.3)
    k = 0.5; s = cv2.resize(src, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); m = cv2.resize(gone, (s.shape[1], s.shape[0]), interpolation=cv2.INTER_NEAREST); m2 = m | (cv2.resize(a, (s.shape[1], s.shape[0])) < 0.6).astype(np.uint8); f = cv2.resize(cv2.inpaint(s, m2, 5, cv2.INPAINT_TELEA), (src.shape[1], src.shape[0]), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    b = PK.kit.ink if False else None; t = np.where(want[..., None], f, c[..., :3]); al = np.maximum(left, want * np.clip((reach - far) / 6, 0, 1)); return np.dstack([t, al])
def layers(name, c, d, deep, m, cuts, more={}, q=84):
    """cuts: (piece, polygon or None for what is left), the nearest first; a piece is a crop of the same picture, so all keep one measure (hold: 0, 0 of the crop box)"""
    O = {}; rest = c.copy()
    for n, P in cuts:
        k = mask(c.shape, P) if P is not None else np.ones(c.shape[:2], np.float32); mine = np.dstack([rest[..., :3], rest[..., 3] * k])
        if P is not None: rest = behind(rest, k)
        ys, xs = np.where(mine[..., 3] > 0.02); x0, x1, y0, y1 = max(0, xs.min() - 6), min(c.shape[1], xs.max() + 7), max(0, ys.min() - 6), min(c.shape[0], ys.max() + 7); y1 += (y1 - y0) % 2 and -1; x1 += (x1 - x0) % 2 and -1
        save(n, mine[y0:y1, x0:x1], q); saveZ(n, d[y0:y1, x0:x1], deep * m); O[n] = dict(size=[int(x1 - x0), int(y1 - y0)], m=m, hold=[int(-x0), int(-y0)], deep=deep, **more.get(n, {}))
    return O
def held(O, joint):
    """hold is counted from the joint: a pixel of the whole picture"""
    for p in O.values(): p['hold'] = [p['hold'][0] + joint[0], p['hold'][1] + joint[1]]
    return O
def tilt(d, c, left=0.0, up=0.0): # a body that stands turned: one side of it is nearer
    h, w = d.shape; x = np.linspace(1, 0, w)[None]; y = np.linspace(1, 0, h)[:, None]; s = 1 + left + up; return np.clip((d + left * x + up * y) / s, 0, 1).astype(np.float32)
def eyes(c, E):
    c, M = PK.eyes(c, E); return c, M

def man_c():
    s = FK.cut(cv2.imread(RAW + 'man-c-1.png', cv2.IMREAD_UNCHANGED).astype(np.float32) / 255); O = {}
    # the coat, open at the collar
    x0, y0, x1, y1 = 80, 168, 780, 1004; b = s[y0:y1, x0:x1].copy(); P = lambda L: [(x - x0, y - y0) for x, y in L]; d = tilt(near(b, 'c-coat'), b, left=0.85); b = press(b, '58', 0.35)
    back = [(300, 160), (700, 160), (700, 262), (655, 268), (628, 280), (612, 302), (590, 342), (577, 366), (571, 338), (560, 306), (550, 296), (545, 312), (531, 341), (518, 353), (497, 339), (455, 313), (412, 285), (396, 281), (345, 230), (322, 226), (318, 205)]
    lap = [(290, 215), (322, 226), (345, 230), (447, 352), (490, 420), (548, 560), (560, 500), (566, 420), (578, 366), (612, 302), (630, 276), (660, 270), (660, 300), (610, 360), (590, 372), (706, 482), (590, 650), (505, 800), (492, 790), (545, 655), (322, 428), (440, 356), (360, 290), (290, 250)]
    sleeve = [(80, 830), (80, 420), (200, 320), (345, 280), (338, 420), (318, 520), (300, 600), (282, 690), (268, 760), (235, 822)]; far = [(612, 350), (780, 420), (780, 1004), (770, 1004), (752, 860), (690, 850), (672, 790), (706, 640), (712, 480)]
    bk = mask(b.shape, P(back)); front = np.dstack([b[..., :3], b[..., 3] * (1 - bk)]); only = np.dstack([b[..., :3], b[..., 3] * bk]); deep, m = 0.40, 1400
    O |= layers('c-coat', front, d, deep, m, [('c-lap', P(lap)), ('c-slv', P(sleeve)), ('c-far', P(far)), ('c-chest', None)]); d2 = cv2.GaussianBlur(d, (0, 0), 9); full = behind(np.dstack([b[..., :3], b[..., 3]]), 1 - bk, 60); O |= layers('c-back', full, d2, deep, m, [('c-back', None)])
    held({k: O[k] for k in ('c-lap', 'c-slv', 'c-far', 'c-chest', 'c-back')}, (505 - x0, 640 - y0))  # the joint: the middle of his chest
    # his head: the hat's top, his face and neck, the dark under the brim
    x0, y0, x1, y1 = 880, 8, 1390, 548; h = s[y0:y1, x0:x1].copy(); h, M = eyes(h, [([1149 - x0, 274 - y0, 25, 12], [1156 - x0, 274 - y0, 10, 11]), ([1240 - x0, 291 - y0, 19, 9], [1245 - x0, 290 - y0, 9, 9])]); d = near(s[y0:y1, x0:x1], 'c-head'); h = press(h, '58', 0.35)
    P = lambda L: [(x - x0, y - y0) for x, y in L]; hat = [(880, 0), (1390, 0), (1390, 246), (1366, 254), (1290, 250), (1230, 239), (1160, 224), (1100, 210), (1040, 199), (960, 189), (925, 193), (905, 215), (890, 240), (880, 240)]; face = [(975, 262), (985, 236), (1002, 218), (1040, 190), (1290, 235), (1284, 262), (1278, 290), (1264, 312), (1262, 350), (1245, 420), (1215, 470), (1180, 548), (1000, 548), (1000, 420), (1012, 372), (978, 340)]
    more = {'c-face': dict(open=[[1149 - x0, 274 - y0, 25, 12], [1240 - x0, 291 - y0, 19, 9]], iris=[[1156 - x0, 274 - y0, 10, 11], [1245 - x0, 290 - y0, 9, 9]])}
    H = layers('c-head', h, d, 0.19, 1500, [('c-hat', P(hat)), ('c-face', P(face)), ('c-under', None)], more); p = H['c-face']; ox, oy = -p['hold'][0], -p['hold'][1]; w, h_ = p['size']; write('c-face-e', np.dstack([M[oy:oy + h_, ox:ox + w]] * 3), 90); [e.__setitem__(slice(0, 2), [e[0] - ox, e[1] - oy]) for k in ('open', 'iris') for e in p[k]]
    held(H, (1108 - x0, 452 - y0)); O |= H  # the joint: the middle of his neck
    # the forearm
    x0, y0, x1, y1 = 900, 536, 1310, 1012; f = s[y0:y1, x0:x1].copy(); d = tilt(near(f, 'c-arm'), f, up=0.5); f = press(f, '58', 0.35); H = layers('c-arm', f, d, 0.16, 1400, [('c-arm', None)], {'c-arm': dict(at=dict(pinch=[1286 - x0, 582 - y0]))}); p = H['c-arm']; p['at']['pinch'] = [p['at']['pinch'][0] + p['hold'][0], p['at']['pinch'][1] + p['hold'][1]]; held(H, (985 - x0, 925 - y0)); O |= H
    return O
def sheet(n):
    s = FK.cut(cv2.imread(RAW + n + '-1.png', cv2.IMREAD_UNCHANGED).astype(np.float32) / 255); _, L = cv2.connectedComponents((s[..., 3] > 0.25).astype(np.uint8)); return s, L
def comp(s, L, x, y):
    k = cv2.dilate((L == L[y, x]).astype(np.uint8), np.ones((5, 5), np.uint8)); return np.dstack([s[..., :3], s[..., 3] * k])
def part(O, name, s, box, cuts, joint, m, deep, left=0.0, up=0.0, more={}, z=None, q=84, ink=0.35):
    """cuts of one box of a sheet. cuts: (piece, polygon in sheet pixels or None)"""
    x0, y0, x1, y1 = box; b = s[y0:y1, x0:x1].copy(); d = tilt(near(b, name), b, left, up) if z is None else z; b = press(b, '58', ink); H = layers(name, b, d, deep, m, [(n, None if P is None else [(x - x0, y - y0) for x, y in P]) for n, P in cuts], more, q); held(H, (joint[0] - x0, joint[1] - y0)); O |= H; return d
def open_back(O, n, name, s, box, P, joint, m, deep):
    """the inside of an open collar, drawn behind the neck: what is around it is filled so that no edge shows"""
    x0, y0, x1, y1 = box; b = s[y0:y1, x0:x1].copy(); d = cv2.GaussianBlur(near(b, name), (0, 0), 9); k = cv2.dilate(mask(b.shape, [(x - x0, y - y0) for x, y in P]), np.ones((9, 9), np.uint8)); b = press(b, '58', 0.35); H = layers(n, np.dstack([b[..., :3], b[..., 3] * k]), d, deep, m, [(n, None)]); held(H, (joint[0] - x0, joint[1] - y0)); O |= H
def minus(s, P): k = mask(s.shape, P); return np.dstack([s[..., :3], s[..., 3] * (1 - k)])
def brown(c, box): # the hat is brown everywhere
    x0, y0, x1, y1 = box; r = c[y0:y1, x0:x1, :3]; sat = r.max(2) - r.min(2); k = np.clip((0.34 - sat) / 0.12, 0, 1)[..., None]; c[y0:y1, x0:x1, :3] = r * (1 - k) + np.clip(r * np.array([0.66, 0.84, 1.03], np.float32), 0, 1) * k; return c
def faces(O, name, s, cell, base, wants, region, E, joint, m, deep, d, box, feather=5):
    """the same head with other feelings: only the inside of the face, laid on the first one to the pixel"""
    W, H_ = cell; bx, by = base; x0, y0, x1, y1 = box; ref = cv2.cvtColor((np.clip(s[y0:y1, x0:x1, :3], 0, 1) * 255).astype(np.uint8), cv2.COLOR_BGR2GRAY); K = cv2.GaussianBlur(mask((y1 - y0, x1 - x0, 4), [(x - x0, y - y0) for x, y in region]), (0, 0), feather)
    for n, (cx, cy), eyes_ in wants:
        ox, oy = (cx - bx) * W, (cy - by) * H_; src = s[y0 + oy:y1 + oy, x0 + ox:x1 + ox].copy(); g = cv2.cvtColor((np.clip(src[..., :3], 0, 1) * 255).astype(np.uint8), cv2.COLOR_BGR2GRAY); M = np.eye(2, 3, dtype=np.float32)
        try: _, M = cv2.findTransformECC(ref, g, M, cv2.MOTION_TRANSLATION, (3, 60, 1e-5), None, 5)
        except cv2.error: pass
        src = cv2.warpAffine(src, M, (x1 - x0, y1 - y0), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE); more = {}
        if eyes_: L = [([o[0] - x0, o[1] - y0, o[2], o[3]], [i[0] - x0, i[1] - y0, i[2], i[3]]) for o, i in E]; src, Mk = eyes(src, L); more = {n: dict(open=[l[0] for l in L], iris=[l[1] for l in L])}
        src = press(src, '58', 0.35); al = K * src[..., 3]; ys, xs = np.where(al > 0.02); a0, b0, a1, b1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; a1 -= (a1 - a0) % 2; b1 -= (b1 - b0) % 2; save(n, np.dstack([src[b0:b1, a0:a1, :3], al[b0:b1, a0:a1]]), 88); saveZ(n, d[b0:b1, a0:a1], deep * m); p = dict(size=[int(a1 - a0), int(b1 - b0)], m=m, hold=[int(joint[0] - x0 - a0), int(joint[1] - y0 - b0)], deep=deep)
        if eyes_: write(n + '-e', np.dstack([Mk[b0:b1, a0:a1]] * 3), 90); p['open'] = [[float(e[0] - a0), float(e[1] - b0), e[2], e[3]] for e in more[n]['open']]; p['iris'] = [[float(e[0] - a0), float(e[1] - b0), e[2], e[3]] for e in more[n]['iris']]
        O[n] = p; print(n, 'moved', M[0, 2].round(1), M[1, 2].round(1))

def girl():
    s, L = sheet('girl-body'); O = {}; J, m = (300, 520), 1750; c = comp(s, L, 300, 600); box = (10, 215, 650, 865)
    hole = [(250, 226), (300, 226), (465, 283), (464, 300), (447, 302), (440, 345), (420, 385), (402, 394), (375, 380), (340, 345), (312, 298), (282, 252), (262, 242)]; open_back(O, 'g-back', 'g-body', c, box, hole, J, m, 0.24)
    part(O, 'g-body', minus(c, hole), box, [('g-rim', [(20, 475), (20, 390), (110, 260), (200, 226), (262, 240), (272, 330), (240, 420), (200, 440), (150, 408), (100, 402), (60, 423), (74, 465)]), ('g-far', [(500, 285), (700, 285), (700, 870), (432, 870), (430, 770), (410, 690), (406, 640), (474, 545), (490, 500), (498, 440), (490, 380), (488, 330)]), ('g-chest', None)], J, m, 0.24, left=0.8)
    col = [(252, 240), (282, 252), (312, 298), (340, 345), (375, 380), (402, 394), (424, 382), (460, 384), (496, 380), (496, 400), (470, 446), (438, 448), (402, 408), (372, 448), (328, 434), (288, 340)]; keep = minus(c, hole); keep = np.dstack([keep[..., :3], keep[..., 3] * mask(keep.shape, col)]); y0 = box[1]; x0 = box[0]; dd = tilt(near(c[box[1]:box[3], x0:box[2]], 'g-body'), c[box[1]:box[3], x0:box[2]], 0.8); part(O, 'g-col', keep, box, [('g-col', None)], J, m, 0.24, z=dd)
    part(O, 'g-up', comp(s, L, 720, 310), (590, 215, 870, 410), [('g-up', None)], (640, 312), 1650, 0.07)
    tail = [(1130, 385), (1210, 372), (1215, 440), (1200, 545), (1110, 545), (1120, 460)]; f = comp(s, L, 1000, 330); part(O, 'g-fore', f, (905, 215, 1525, 560), [('g-tail', tail), ('g-fore', None)], (962, 340), 1650, 0.10, more={'g-fore': dict(at=dict(tip=[1502 - 905, 236 - 215], wrist=[1165 - 905, 385 - 215]))}); p = O['g-fore']; b = (p['hold'][0] - (962 - 905), p['hold'][1] - (340 - 215)); p['at'] = {k: [v[0] + b[0], v[1] + b[1]] for k, v in p['at'].items()}
    tail = [(1095, 772), (1165, 762), (1175, 830), (1160, 930), (1080, 935), (1085, 850)]; f = comp(s, L, 950, 730); part(O, 'g-hand', f, (815, 490, 1510, 935), [('g-tail2', tail), ('g-hand', None)], (890, 730), 1650, 0.10)
    s, L = sheet('girl-heads'); s = s.copy(); box = (516, 4, 1008, 476); J, m, deep = (790, 420), 1720, 0.19; E = [([778, 222, 25, 19], [782, 222, 15, 16]), ([874, 206, 21, 17], [871, 204, 13, 14])]
    c = comp(s, L, 780, 280); x0, y0, x1, y1 = box; d = near(c[y0:y1, x0:x1], 'g-head')
    far = [(896, 74), (904, 98), (913, 140), (917, 175), (919, 215), (921, 250), (920, 280), (916, 306), (908, 330), (1020, 340), (1020, 74)]; k = mask(c.shape, far); part(O, 'g-farp', np.dstack([c[..., :3], c[..., 3] * cv2.dilate(k, np.ones((5, 5), np.uint8))]), box, [('g-farp', None)], J, m, deep, z=d); c = minus(c, far) # (her far plait is behind her cheek: nothing is filled in there)
    part(O, 'g-head', c, box, [('g-near', [(500, 90), (628, 100), (650, 170), (660, 232), (668, 245), (660, 270), (690, 312), (735, 324), (745, 345), (700, 368), (640, 370), (600, 480), (500, 480)]), ('g-head', None)], J, m, deep, z=d)
    faces(O, 'g', s, (512, 512), (1, 0), [('g-f1', (0, 0), 1), ('g-f2', (1, 0), 1), ('g-f3', (2, 0), 1), ('g-f4', (0, 1), 1), ('g-f5', (1, 1), 1), ('g-f6', (2, 1), 1)], [(712, 190), (735, 130), (790, 95), (850, 105), (888, 135), (902, 190), (903, 260), (888, 318), (856, 350), (800, 343), (748, 300), (722, 260)], E, J, m, deep, d, box); return O
def man_heads():
    s, L = sheet('man-heads'); s = brown(s.copy(), (0, 0, 1536, 1024)); O = {}; box = (544, 4, 984, 478); J, m, deep = (790, 400), 1330, 0.20; c = comp(s, L, 780, 340); x0, y0, x1, y1 = box; d = near(c[y0:y1, x0:x1], 'm-head')
    part(O, 'm-head', c, box, [('m-hat', [(540, 0), (985, 0), (985, 215), (965, 207), (950, 201), (880, 193), (820, 181), (760, 166), (700, 150), (620, 145), (575, 153), (556, 172), (540, 172)]), ('m-face', [(638, 190), (650, 163), (700, 150), (880, 193), (906, 200), (902, 235), (888, 300), (872, 312), (852, 380), (838, 440), (780, 478), (655, 398), (690, 330), (680, 308), (650, 240)]), ('m-under', None)], J, m, deep, z=d)
    E = [([746, 222, 23, 12], [745, 221, 10, 10]), ([838, 227, 21, 11], [838, 226, 10, 10])]
    faces(O, 'm', s, (512, 512), (1, 0), [('m-f1', (0, 0), 0), ('m-f2', (1, 0), 1), ('m-f3', (2, 0), 1), ('m-f4', (0, 1), 1), ('m-f5', (1, 1), 1), ('m-f6', (2, 1), 1)], [(712, 178), (760, 176), (880, 200), (876, 260), (864, 320), (842, 366), (782, 381), (735, 356), (712, 290)], E, J, m, deep, d, box, 4); return O
def man_front():
    s, L = sheet('man-front'); O = {}; J, m = (505, 520), 1400; c = comp(s, L, 505, 500); box = (8, 36, 880, 1006); hole = [(318, 118), (395, 235), (407, 185), (470, 245), (525, 290), (548, 285), (592, 190), (607, 245), (640, 195), (690, 150), (706, 130), (660, 80), (560, 40), (420, 40), (312, 90)]
    open_back(O, 'd-back', 'd-coat', c, box, hole, J, m, 0.42)
    part(O, 'd-coat', minus(c, hole), box, [('d-lapl', [(280, 110), (318, 112), (395, 235), (408, 290), (440, 380), (480, 520), (508, 640), (482, 672), (212, 375), (222, 348), (385, 280), (330, 215), (278, 160)]), ('d-lapr', [(690, 135), (728, 145), (724, 172), (670, 225), (640, 272), (778, 410), (775, 442), (500, 765), (440, 835), (443, 790), (530, 590), (560, 440), (600, 290), (607, 245), (640, 195)]), ('d-slvl', [(0, 940), (0, 800), (55, 500), (95, 320), (180, 235), (215, 300), (182, 400), (172, 520), (222, 600), (206, 690), (172, 830), (178, 905)]), ('d-slvr', [(702, 910), (690, 690), (722, 600), (742, 480), (740, 380), (722, 280), (820, 240), (885, 700), (885, 940)]), ('d-chest', None)], J, m, 0.42, up=0.55)
    at = lambda n, k, v, box, j: O[n].__setitem__('at', {k: [O[n]['hold'][0] + v[0] - j[0], O[n]['hold'][1] + v[1] - j[1]]})
    j = (930, 430); part(O, 'b-arm', comp(s, L, 1180, 200), (880, 4, 1430, 520), [('b-arm', None)], j, 1500, 0.24, up=0.4); at('b-arm', 'pinch', (1392, 86), None, j); j = (1240, 430); part(O, 'a-hand', comp(s, L, 1200, 800), (1030, 396, 1350, 1008), [('a-hand', None)], j, 1500, 0.14); at('a-hand', 'pinch', (1180, 985), None, j); return O
def man_turns():
    s, L = sheet('man-turns'); s = s.copy(); O = {}
    bend = comp(s, L, 400, 760); top = [(218, 500), (236, 420), (288, 350), (338, 320), (345, 288), (400, 272), (470, 272), (562, 330), (642, 380), (666, 490), (642, 582), (562, 654), (450, 680), (330, 645), (258, 592)]; K = mask(bend.shape, top)[..., None]; bend[..., :3] = bend[..., :3] * (1 - K) + brown(bend.copy(), (200, 260, 690, 700))[..., :3] * 0.90 * K # the same brown hat as everywhere
    part(O, 'a-bend', comp(s, L, 400, 760), (80, 190, 730, 1004), [('a-hat', [(218, 500), (236, 420), (288, 350), (338, 320), (345, 288), (400, 272), (470, 272), (562, 330), (642, 380), (666, 490), (642, 582), (562, 654), (450, 680), (330, 645), (258, 592)]), ('a-arm', [(70, 1010), (70, 680), (95, 540), (230, 520), (275, 640), (285, 760), (272, 900), (290, 1010)]), ('a-body', None)], (400, 700), 1250, 0.46)
    s = brown(s, (860, 0, 1400, 260)); J, m = (1100, 350), 1165; E = [([1190, 185, 18, 11], [1190, 184, 9, 10])]; box = (896, 4, 1320, 424); x0, y0, x1, y1 = box; c = comp(s, L, 1150, 300); d = near(c[y0:y1, x0:x1], 'e-head'); part(O, 'e-head', c, box, [('e-hat', [(890, 215), (912, 207), (960, 172), (1050, 147), (1150, 133), (1250, 131), (1303, 143), (1325, 120), (1260, 0), (960, 0), (890, 180)]), ('e-face', [(985, 225), (1000, 180), (1060, 146), (1150, 133), (1262, 132), (1268, 250), (1256, 348), (1178, 352), (1142, 426), (1000, 352), (1010, 300)]), ('e-under', None)], J, m, 0.24, z=d)
    faces(O, 'e', s, (512, 512), (2, 0), [('e-f1', (2, 0), 1)], [(1110, 165), (1160, 150), (1240, 150), (1248, 230), (1244, 300), (1230, 330), (1150, 322), (1110, 260)], E, J, m, 0.24, d, box, 4)
    J, m = (1130, 720), 1300; c = comp(s, L, 1100, 800); box = (858, 428, 1406, 1006); hole = [(1040, 462), (1100, 505), (1165, 552), (1195, 562), (1226, 566), (1282, 502), (1292, 476), (1240, 415), (1120, 404), (1038, 424)]; open_back(O, 'e-back', 'e-coat', c, box, hole, J, m, 0.42)
    part(O, 'e-coat', minus(c, hole), box, [('e-lap', [(1010, 455), (1042, 458), (1120, 560), (1190, 640), (1203, 700), (1208, 765), (1048, 612), (1110, 570), (1050, 520)]), ('e-lapr', [(1226, 562), (1304, 630), (1192, 882), (1172, 888), (1215, 700)]), ('e-slv', [(850, 1010), (850, 860), (880, 640), (960, 560), (1010, 580), (1000, 700), (1020, 840), (992, 900), (986, 1010)]), ('e-far', [(1292, 570), (1330, 590), (1410, 1010), (1312, 1010), (1312, 780), (1292, 650)]), ('e-chest', None)], J, m, 0.42, left=0.6); return O
def conductor():
    s, L = sheet('conductor'); O = {}; part(O, 'k-body', comp(s, L, 320, 600), (170, 24, 480, 1012), [('k-near', [(165, 180), (250, 62), (285, 130), (277, 240), (282, 310), (402, 440), (400, 512), (330, 474), (178, 330)]), ('k-body', None)], (330, 96), 655, 0.30, left=0.4)
    part(O, 'k-h1', comp(s, L, 840, 300), (650, 14, 950, 440), [('k-cap1', [(645, 225), (668, 150), (740, 55), (800, 14), (862, 26), (872, 78), (932, 76), (940, 104), (880, 118), (800, 143), (760, 163), (700, 203), (690, 220)]), ('k-h1', None)], (838, 350), 895, 0.24); part(O, 'k-h2', comp(s, L, 810, 740), (660, 446, 946, 880), [('k-cap2', [(670, 595), (676, 500), (780, 446), (882, 466), (926, 540), (918, 568), (840, 543), (740, 548), (700, 574)]), ('k-h2', None)], (808, 800), 1030, 0.24)
    part(O, 'k-arm', comp(s, L, 1330, 300), (1090, 112, 1440, 640), [('k-arm', None)], (1140, 540), 890, 0.12); return O
def cut():
    """the cut tram: its frame and outer wall, the first benches, the first lamp, and the long inside, each at its own distance; and who is in it"""
    s, L = sheet('cut-empty'); O = {}; h, w = s.shape[:2]; m = 357; d0 = near(s, 'x-all'); inn = [(98, 200), (160, 172), (300, 156), (420, 150), (560, 154), (700, 168), (800, 192), (838, 235), (846, 400), (846, 845), (800, 862), (130, 862), (100, 845), (96, 600)]
    a, b = [np.median(d0[y0:y1, x0:x1]) for x0, y0, x1, y1 in ((330, 845, 640, 860), (505, 460, 525, 600))]; inv = (d0 - b) / (a - b) * (1 - 1 / 3.6) + 1 / 3.6; r = 1 / np.clip(inv, 1 / 3.6, 1.05); z = (r - 1) * 2.5; deep = 6.5; D = np.clip(1 - z / deep, 0, 1).astype(np.float32); D = cv2.GaussianBlur(D, (0, 0), 1.2); print('cut', a, b)
    k = mask(s.shape, inn); p = press(s, '58', 0.25); out = np.dstack([p[..., :3], p[..., 3] * (1 - k)]); inside = np.dstack([p[..., :3], p[..., 3] * cv2.dilate(k, np.ones((9, 9), np.uint8))])
    H = layers('x', out, D, deep, m, [('x-frame', None)], q=82); H |= layers('x', inside, D, deep, m, [('x-lamp', [(360, 145), (520, 145), (520, 262), (360, 262)]), ('x-b1', [(94, 595), (375, 590), (402, 690), (375, 735), (372, 862), (94, 862)]), ('x-b2', [(632, 690), (650, 592), (850, 592), (850, 862), (632, 862)]), ('x-in', None)], q=82); held(H, (475, 860)); O |= H
    s, L = sheet('cut-people'); G = [('p-girl', (200, 500), (200, 1005), 800, 0.22), ('p-clerk', (600, 600), (600, 1005), 760, 0.36), ('p-shawl', (1040, 500), (1040, 1005), 760, 0.40), ('p-two', (1300, 230), (1350, 285), 420, 0.30)]
    for n, at, foot, m, deep in G:
        c = comp(s, L, *at); ys, xs = np.where(c[..., 3] > 0.05); part(O, n, c, (max(0, xs.min() - 8), max(0, ys.min() - 8), min(w, xs.max() + 9), min(h, ys.max() + 9)), [(n, None)], foot, m, deep)
    return O
def riders():
    """the people who sit in the tram (the film's own painting, already in our inks): each a body with depth, held at the seat"""
    s = cv2.imread('public/lab/witness/pa.webp', cv2.IMREAD_UNCHANGED).astype(np.float32) / 255; O = {}
    for i, (x, y, w, h) in enumerate(json.load(open('public/lab/witness/film.json'))['pa']['cells']):
        part(O, f'r{i}', s, (x, y, x + w - w % 2, y + h - h % 2), [(f'r{i}', None)], (x + w / 2, y + h), 640, 0.30, q=80, ink=0)
    return O
def listener():
    """the young man of 2026, kneeling (0) and looking up (1), from the film's own painting: held at his feet"""
    s = cv2.imread('public/lab/witness/lo.webp', cv2.IMREAD_UNCHANGED).astype(np.float32) / 255; O = {}
    for i, (x, y, w, h, foot) in enumerate(json.load(open('public/lab/witness/film.json'))['lo']['cells'][:2]):
        part(O, f'l{i}', s, (x, y, x + w - w % 2, y + h - h % 2), [(f'l{i}', None)], (x + w * foot, y + h), 600, 0.42, q=84, ink=0)
    return O
PARTS = {k: globals()[k] for k in ('man_c', 'girl', 'man_heads', 'man_front', 'man_turns', 'conductor', 'cut', 'riders', 'listener') if k in globals()}
if __name__ == '__main__': # several parts are cut side by side; each writes its own share, and the last step joins them
    import subprocess; todo = sys.argv[1:] or list(PARTS); f = OUT + 'petal2.json'; cv2.setNumThreads(3)
    if len(todo) == 1 and os.environ.get('SHARE'): r = PARTS[todo[0]](); json.dump(r, open(RAW + 'cache/' + todo[0] + '.json', 'w'), default=float); sys.exit()
    bad = 0
    for i in range(0, len(todo), 3): P = [(n, subprocess.Popen([sys.executable, __file__, n], env={**os.environ, 'SHARE': '1'}, stderr=subprocess.PIPE, text=True)) for n in todo[i:i + 3]]; bad += sum((print(n, e[-1500:]) or 1) if p.returncode else 0 for n, p in P for e in [p.communicate()[1]])
    if bad: sys.exit(1)
    K = {}
    for n in PARTS:
        if os.path.exists(RAW + f'cache/{n}.json'): K.update(json.load(open(RAW + f'cache/{n}.json')))
    json.dump(K, open(f, 'w'), separators=(',', ':')); print('petal2.json', os.path.getsize(f), 'pieces', len(K), 'pictures', sum(os.path.getsize(OUT + x) for x in os.listdir(OUT)) // 1024, 'KB')

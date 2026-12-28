"""Round 3: puts the painted layers together for /lab/book. In: Neel's layers (art/book-film/painted-test) and the new sheets cut by
book-cut.py and book-face.py (art/book-film/raw/cut), all kept out of git. Out: public/lab/book/{parts,ground-w,far-w,beam-w,sky,page,ground-t,far-t,sky-t,pole}.webp
and lib/book/atlas.ts (where each part lies in parts.webp). Wide pictures are measured in the painter's pixels: x 100..1500, y -90..843."""
import json, os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, 'scripts'); from importlib import import_module
bleed = import_module('book-cut').bleed
P, C, R, O = 'art/book-film/painted-test/', 'art/book-film/raw/cut/', 'art/book-film/raw/', 'public/lab/book/'
arr = lambda im: np.asarray(im).astype(float)
pool = ThreadPoolExecutor(6)
def write(im, n, q):
    if im.mode == 'RGBA': a = np.asarray(im).copy(); a[..., 3][a[..., 3] < 6] = 0; im = Image.fromarray(a)   # no faint film left in the empty parts
    im.save(O + n + '.webp', quality=q, method=5, alpha_quality=100, use_sharp_yuv=True); print(n, im.size, os.path.getsize(O + n + '.webp') // 1024, 'KB')
save = lambda im, n, q: pool.submit(write, im.copy(), n, q)

# ---- the loose parts, one sheet
def neel(n, box=None): i = Image.open(P + n + '.webp').convert('RGBA'); i = i.crop(box) if box else i; a = arr(i); return bleed(a[..., :3].copy(), a[..., 3])
def cut(n, w=None): i = Image.open(C + n + '.png'); return i if w is None else i.resize((w, round(i.height * w / i.width)), Image.LANCZOS)
parts = {n: neel(n) for n in ['tram', 'woman', 'fountain', 'man', 'lady', 'flat', 'bent', 'copy', 'wedge']}
knot = neel('knot'); parts['knot'] = knot
parts |= {'face': cut('face'), 'eye0': neel('eye0', (560, 440, 836, 622)), 'eye1': neel('eye1', (866, 420, 990, 578)), 'lid': cut('lid')}
parts |= {n: cut(n) for n in ['frame', 'stamp', 'tray', 'half', 'ball', 'brow0', 'far0', 'mouth0']}
parts['mark'] = cut('mark')
for i in '123': parts['brow' + i] = cut('brow' + i, round(cut('brow' + i).width * .7)); parts['far' + i] = cut('far' + i, round(cut('far' + i).width * .62)); parts['mouth' + i] = cut('mouth' + i, round(cut('mouth' + i).width * .62))
tl = Image.open(P + 'target-look.jpg').convert('RGB'); s = 4; b = tl.crop((1045, 310, 1105, 365)).resize((60 * s, 55 * s), Image.LANCZOS)   # the brass bolt, from the painting itself
m = Image.new('L', b.size); ImageDraw.Draw(m).ellipse((9 * s + 6, 4 * s + 2, 53 * s - 6, 46 * s + 4), fill=255); ba = arr(b); parts['bolt'] = bleed(ba, arr(m.filter(ImageFilter.GaussianBlur(3)))).resize((90, 82), Image.LANCZOS)
W = 2048; pad = 10; x = y = row = 0; at = {}
for n, im in sorted(parts.items(), key=lambda k: -k[1].height):
    if x + im.width + pad * 2 > W: x = 0; y += row; row = 0
    at[n] = [x + pad, y + pad, im.width, im.height]; x += im.width + pad * 2; row = max(row, im.height + pad * 2)
H = -(-(y + row) // 4) * 4; sheet = np.zeros((H, W, 4), 'uint8')
for n, im in parts.items(): X, Y, w, h = at[n]; sheet[Y:Y + h, X:X + w] = np.asarray(im)
a = sheet[..., 3]; full = bleed(sheet[..., :3].astype(float), a, 12); save(full, 'parts', 84)
open('lib/book/atlas.ts', 'w', newline='\n').write('// Made by scripts/book-layers.py: where each painted part lies in public/lab/book/parts.webp [x, y, width, height].\nexport const SHEET = [%d, %d] as const;\nexport const AT = %s as const;\nexport type Part = keyof typeof AT;\n' % (W, H, json.dumps(at).replace('"', "'")))

# ---- the wide square: Neel's own picture in the middle, the wider painting round it
k = 1836 / 1044; ext = Image.open(R + 'r3-5-wide-bg.png').convert('RGB').resize((round(1400 * k), round(933.33 * k)), Image.LANCZOS); E = arr(ext); bg = arr(Image.open(P + 'bg.webp').convert('RGB')); hh, ww = bg.shape[:2]; ox, oy = round(106 * k), round(141 * k)
f = np.zeros((hh, ww)); f[16:-16, 16:-16] = 1; f = nd.gaussian_filter(f, 9)[..., None]; f[hh - 16:] = 0; E[oy:oy + hh, ox:ox + ww] = E[oy:oy + hh, ox:ox + ww] * (1 - f) + bg * f
sky = lambda a: (a[..., 2] - a[..., 0] > 18) & (a[..., 0] < 105)
def skyline(a, foot):
    """what stands: everything the sky, poured in from the top, doesn't reach; down to the line `foot`"""
    s = sky(nd.gaussian_filter(a, (1.2, 1.2, 0))); lab, _ = nd.label(s); top = np.unique(lab[2][lab[2] > 0]); al = ~np.isin(lab, top); al = nd.binary_opening(al, iterations=1); lab, n = nd.label(al); size = nd.sum(al, lab, range(1, n + 1)); low = [q[0].stop for q in nd.find_objects(lab)]; al = np.isin(lab, [i + 1 for i in range(n) if size[i] > 4000 and low[i] > foot.min() - 30])  # (the beam of light is no building)
    y = np.arange(a.shape[0])[:, None]; al = nd.gaussian_filter(al.astype(float), .9) * np.clip((foot[None] - y) / 5, 0, 1); return np.clip((al - .35) / .5, 0, 1)
X = np.arange(E.shape[1]) / k + 100; foot = np.interp(X, [100, 206, 420, 560, 650, 900, 1120, 1250, 1500], [566, 556, 545, 543, 540, 541, 550, 566, 600]); foot = (foot + 90) * k
al = skyline(E, foot); y0 = int((90 + 90) * k); far = bleed(E.copy(), al * 255, 10).crop((0, y0, E.shape[1], int((604 + 90) * k)));
save(far, 'far-w', 80); print('far-w covers x 100..1500, y', y0 / k - 90, '..', int((604 + 90) * k) / k - 90)
def paper(a, foot):
    """the street goes on under the buildings: above the line of their feet it is the paper just below, turned over"""
    y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]; f = np.broadcast_to(foot + 6, a.shape[:2]); up = y < f; yy = np.clip(2 * f - y, 0, a.shape[0] - 1).astype(int); o = a.copy(); o[up] = a[yy[up], x[up]]; return o
E = paper(E, foot); gy = round((524 + 90) * k); save(Image.fromarray(E[gy:].astype('uint8')), 'ground-w', 78); print('ground-w y', gy / k - 90, '..', E.shape[0] / k - 90)
bm = Image.open(P + 'bg.webp').convert('RGB'); c = (1010, 0, 1836, 760); full = arr(bm); solid = nd.gaussian_filter(nd.binary_dilation(skyline(full, np.full(full.shape[1], 860.)) > .02, iterations=14).astype(float), 5)[:760, 1010:]; ba = full[:760, 1010:]; warm = np.clip((ba[..., 0] - 20) / 70, 0, 1) * (1 - solid); yy, xx = np.mgrid[0:ba.shape[0], 0:ba.shape[1]]; edge = np.clip(np.minimum.reduce([yy + 40, xx, ba.shape[0] - 1 - yy, ba.shape[1] - 1 - xx + 40]) / 40, 0, 1)
save(Image.fromarray(np.dstack([ba, nd.gaussian_filter(warm, 1.6) * edge * 255]).clip(0, 255).astype('uint8'), 'RGBA').resize((620, 570), Image.LANCZOS), 'beam-w', 80); print('beam-w x', 206 + c[0] / k, '..', 206 + c[2] / k, 'y', 51 + c[1] / k, '..', 51 + c[3] / k)
def strokes(a, seed):
    """the night sky of the target: short dry strokes, all one way, over a teal a little lighter than the ink"""
    rng = np.random.default_rng(seed); h, w = a.shape[:2]; pad = max(h, w); q = nd.gaussian_filter(rng.standard_normal((pad * 3 // 2, pad * 3 // 2)), (1.2, 9), mode='wrap'); q = nd.rotate(q / q.std(), 38, reshape=False, order=1, mode='wrap')[:h, :w]; big = nd.gaussian_filter(rng.standard_normal((h, w)), 60, mode='wrap'); big /= big.std()
    return a + np.array([7, 11, 10]) + (np.clip(q - .35, 0, 2.4) * (1 + .35 * big))[..., None] * np.array([9, 8, 7]) - np.clip(-q - .6, 0, 2)[..., None] * 5
save(Image.fromarray(strokes(arr(Image.open(P + 'plain.webp').convert('RGB').resize((1400, 874), Image.LANCZOS)), 5).clip(0, 255).astype('uint8')), 'sky', 80)

# ---- the phone's own square
T = Image.open(R + 'r3-4-tall-bg.png').convert('RGB'); A = arr(T); th, tw = A.shape[:2]; HZ = 1238
al = skyline(A, np.interp(np.arange(tw), [0, 335, 940], [1266, 1248, 1266])); save(bleed(A.copy(), al * 255, 10).crop((0, 1040, tw, 1270)), 'far-t', 82)
sk = A[:HZ + 20].copy(); hole = nd.binary_dilation(al[:HZ + 20] > .02, iterations=8); hole[1225:] = True; ys, xs = np.where(hole); tone = nd.gaussian_filter(A[:1040], (24, 24, 0)); grain = A[:1040] - tone; sk[ys, xs] = tone[1000, 700] + grain[1030 - (ys * 7 % 300), xs]; m = nd.gaussian_filter(hole.astype(float), 5)[..., None]
save(Image.fromarray(strokes(sk, 8).clip(0, 255).astype('uint8')), 'sky-t', 78)
A = paper(A, np.interp(np.arange(tw), [0, 335, 940], [1266, 1248, 1266])); T = Image.fromarray(A.astype('uint8'))
save(T.crop((0, HZ, tw, th)), 'ground-t', 80); print('tall: horizon', HZ, 'of', th, 'width', tw)

# ---- the page and the pole
def ruled(a):
    """the page's red lines are made of short blocks, and it shows close by: the paper is mended and each line drawn again as one pen stroke, where it was"""
    rng = np.random.default_rng(3); h, w = a.shape[:2]; red = (a[..., 0] - a[..., 1] > 70); lab, _ = nd.label(nd.binary_dilation(red, np.ones((3, 9)))); near = nd.binary_dilation(red, np.ones((9, 9))); o = a.copy()
    rows = red.mean(1) > .25; lines, n = nd.label(nd.binary_dilation(rows, iterations=6)); ys, xs = np.where(near); src = np.clip(ys + 34, 0, h - 1); bad = near[src, xs]; src[bad] = np.clip(ys[bad] - 34, 0, h - 1); o[ys, xs] = a[src, xs]
    grain = nd.gaussian_filter(rng.standard_normal((h, w)), (.7, 2.2)); grain /= grain.std(); X = np.arange(w); wrap = lambda v, q: nd.gaussian_filter1d(v, q, mode='wrap')
    for i in range(1, n + 1):
        band = np.where(lines == i)[0]; m = red[band].astype(float); c = m.sum(0); y = np.where(c > 0, (m * band[:, None]).sum(0) / np.maximum(c, 1), np.nan); y = np.interp(X, X[~np.isnan(y)], y[~np.isnan(y)]); y = wrap(y, 30); wd = 2.5 + .45 * wrap(rng.standard_normal(w), 26) * 9 / 1.6 * .5; Y = np.arange(max(0, band[0] - 6), min(h, band[-1] + 7))[:, None]
        al = np.clip(wd[None] - np.abs(Y - y[None]) + .5, 0, 1) * np.clip(.93 + .10 * grain[Y[:, 0]], 0, 1); ink = np.array([168, 26, 34]) + 9 * grain[Y[:, 0]][..., None] * np.array([1, .5, .5]); o[Y[:, 0]] = o[Y[:, 0]] * (1 - al[..., None]) + ink * al[..., None]
    return Image.fromarray(o.clip(0, 255).astype('uint8'))
pg = ruled(arr(Image.open(P + 'page.webp').convert('RGB'))); save(pg, 'page', 74)
w = arr(Image.open(P + 'wood.webp').convert('RGB').resize((256, 1024))); u = np.linspace(0, 1, 256)[None, :, None]; lit = .52 + .62 * np.exp(-((u - .66) / .3) ** 2) ; ink = np.clip(np.minimum(u, 1 - u) / .035, 0, 1) ** .6; w = (w * lit + np.array([10, 4, 0])) * ink + np.array([18, 13, 9]) * (1 - ink); save(Image.fromarray(w.clip(0, 255).astype('uint8')), 'pole', 80)
save(Image.open(P + 'rope.webp').convert('RGB'), 'rope', 80)
cl = Image.open('art/book-film/tex/cloth.png').convert('RGB'); save(cl, 'cloth', 84)
pool.shutdown()

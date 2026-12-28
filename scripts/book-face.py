"""Round 3: the clerk's head without brows or mouth (skin painted over from his own cheek), his first brows and mouth as loose parts, and
his two eyelids, cut from the same skin with a brush line at the edge. Writes art/book-film/raw/cut/{face,brow0,far0,mouth0,lid}.png"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
import importlib.util, sys
sys.path.insert(0, 'scripts'); from importlib import import_module
bleed = import_module('book-cut').bleed
P, O = 'art/book-film/painted-test/', 'art/book-film/raw/cut/'
im = Image.open(P + 'face.webp').convert('RGBA'); a = np.asarray(im).astype(float); H, W = a.shape[:2]
def poly(p):
    m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon(p, fill=255); return np.asarray(m) > 0
near = poly([(526, 470), (530, 420), (560, 365), (600, 338), (650, 330), (720, 338), (790, 344), (845, 352), (848, 420), (822, 446), (780, 448), (700, 420), (640, 392), (580, 425), (545, 470)])
crease = poly([(838, 330), (886, 330), (886, 400), (838, 400)])
far = poly([(872, 436), (876, 400), (892, 360), (912, 340), (960, 338), (969, 384), (950, 386), (916, 408), (896, 446), (888, 470), (884, 470), (886, 440)])
mouth = poly([(738, 790), (738, 768), (770, 736), (810, 732), (840, 740), (842, 768), (830, 772), (790, 772), (756, 790)])
lum = a[..., :3].mean(2)
def loose(m, name, box):
    al = np.clip((118 - lum) / 60, 0, 1) * nd.gaussian_filter(m.astype(float), .6) * (a[..., 3] / 255)
    c = bleed(a[..., :3].copy(), al * 255); c.crop(box).save(O + name + '.png'); print(name, box)
loose(near | crease, 'brow0', (524, 326, 892, 474)); loose(far, 'far0', (868, 334, 974, 474)); loose(mouth, 'mouth0', (734, 728, 846, 794))
# the skin: fine grain copied from his cheek, soft colour from what is round the hole
hole = nd.binary_dilation(near | crease | far | mouth, iterations=3) & (a[..., 3] > 250); src = a[632:702, 520:812, :3]
flat = src - nd.gaussian_filter(src, (12, 12, 0)); rng = np.random.default_rng(3)
def quilt(h, w, n=26):
    """his skin's grain, any size: small pieces of the clean patch, each let into the last with a soft edge, so that nothing repeats"""
    out = np.zeros((h + n * 2, w + n * 2, 3)); sh, sw = flat.shape[:2]; k = n + 14; y, x = np.mgrid[0:k, 0:k]; m = np.clip(np.minimum.reduce([y, x, k - 1 - y, k - 1 - x]) / 7, 0, 1)[..., None]
    for Y in range(0, h + n, n):
        for X in range(0, w + n, n):
            q, r = rng.integers(0, sh - k), rng.integers(0, sw - k); o = out[Y:Y + k, X:X + k]; mm = m[:o.shape[0], :o.shape[1]]; o[:] = o * (1 - mm) + flat[q:q + o.shape[0], r:r + o.shape[1]] * mm
    return out[8:h + 8, 8:w + 8]
g = quilt(H, W)
skin = (a[..., 0] > 200) & (a[..., 1] > 90) & (a[..., 1] < 160) & (a[..., 3] > 250) & ~hole; w = nd.gaussian_filter(skin.astype(float), 22) + 1e-6
low = np.dstack([nd.gaussian_filter(np.where(skin, a[..., i], 0), 22) / w for i in range(3)])
f = nd.gaussian_filter(hole.astype(float), 1.6)[..., None] * hole[..., None]; f = np.clip(f * 1.6, 0, 1)
keep = (lum < 90) & ~hole                                                   # the ink lines round the hole stay sharp
f[keep] = 0; out = a.copy(); out[..., :3] = a[..., :3] * (1 - f) + (low + g).clip(0, 255) * f
bleed(out[..., :3], a[..., 3]).save(O + 'face.png')
# one lid: skin a little darker, a brush line along its lower edge, bowed like the eye
lw, lh = 300, 220; base = np.array([226, 112, 38.]); t = base + quilt(lh, lw) * .9
L = Image.fromarray(t.clip(0, 255).astype('uint8')).convert('RGBA'); d = ImageDraw.Draw(L); yb = lambda x: 176 + 26 * np.sin(np.pi * x / lw)
al = Image.new('L', (lw, lh)); ad = ImageDraw.Draw(al); ad.polygon([(0, 0), (lw, 0)] + [(x, yb(x)) for x in range(lw, -1, -4)], fill=255)
px = np.asarray(L).copy(); yy, xx = np.mgrid[0:lh, 0:lw]; e = yb(xx) - yy; th = 11 + 4 * np.sin(np.pi * xx / lw); line = (e < th); fold = np.abs(e - 58 - 8 * np.sin(np.pi * xx / lw)) < 2.6
px[fold, :3] = (150, 62, 22); px[line, :3] = (15, 14, 12); lid = Image.fromarray(px).filter(ImageFilter.GaussianBlur(.6)); lid.putalpha(al.filter(ImageFilter.GaussianBlur(.8))); lid.save(O + 'lid.png')

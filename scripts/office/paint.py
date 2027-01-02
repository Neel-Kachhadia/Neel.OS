# Turns a rendered picture into our paint: flat touches that keep the edges, straight brush marks, a few steps of light and dark, paper grain.
# python paint.py <in.png> <out.webp> <touch px> [size px] [quality]
import sys, numpy as np, cv2
src, dst, r = sys.argv[1], sys.argv[2], int(sys.argv[3]); size = int(sys.argv[4]) if len(sys.argv) > 4 else 0; q = int(sys.argv[5]) if len(sys.argv) > 5 else 82; strokes = 'bake' not in src
im = cv2.imread(src, cv2.IMREAD_UNCHANGED).astype(np.float32) / 255; a = im[..., 3:] if im.shape[2] == 4 else None; c = im[..., :3]
if a is not None:  # (colour runs on under the edge, so no dark seam is mixed in)
    k = (0, 0); w = cv2.GaussianBlur(a[..., 0], k, 6)[..., None]; c = np.where(a > .98, c, cv2.GaussianBlur(c * a, k, 6) / np.maximum(w, 1e-3))
if not strokes:  # (the empty ground of the atlas takes the nearest colour, so that no black creeps in at the seams)
    e = (c.max(2) < 2 / 255).astype(np.uint8); _, lab = cv2.distanceTransformWithLabels(e, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.nonzero(e == 0); at = np.zeros(lab.max() + 1, int); at[lab[ys, xs]] = np.arange(len(ys)); near = at[lab]; c = c[ys[near], xs[near]]
def touches(c, r):  # Kuwahara with eight slices: every pixel takes the calmest of them
    y, x = np.mgrid[-r:r + 1, -r:r + 1]; d = np.hypot(x, y); g = np.exp(-(d / r) ** 2 * 1.6) * (d <= r); num = 0; den = 0
    for i in range(8):
        t = np.angle(np.exp(1j * (np.arctan2(y, x) - i * np.pi / 4))); k = (g * np.clip(1.25 - abs(t) / (np.pi / 8) * .62, 0, 1)).astype(np.float32); k[r, r] = g[r, r]; k /= k.sum()
        m = cv2.filter2D(c, -1, k, borderType=cv2.BORDER_REFLECT); s = np.maximum(cv2.filter2D(c * c, -1, k, borderType=cv2.BORDER_REFLECT) - m * m, 0).sum(2, keepdims=True); w = 1 / (1e-5 + s) ** 2.5; num = num + m * w; den = den + w
    return num / den
big, fine = touches(c, r), touches(c, max(2, r // 2)); L = lambda z: z @ np.float32([.114, .587, .299]); e = cv2.GaussianBlur(abs(L(c) - cv2.GaussianBlur(L(c), (0, 0), r)), (0, 0), 1.5); f = np.clip((e - .012) / .03, 0, 1)[..., None]; out = big * (1 - f) + fine * f
l = L(out); rng = np.random.default_rng(3); n = 9; st = np.round(l * n) / n  # (a few steps of light and dark, softly)
if strokes:  # our brush: short upright marks, all the same way; on the atlas of way 2 the page lays them on in the room's own directions
    z = cv2.GaussianBlur(rng.standard_normal(l.shape).astype(np.float32), (0, 0), 1.1); k = np.zeros((41, 41), np.float32); cv2.line(k, (21, 9), (20, 31), 1, 2); br = cv2.filter2D(z, -1, k / k.sum()); br /= br.std(); out = out * (1 + np.clip(br, -1.6, 1.6) * .02)[..., None]
out = out * (1 + (st - l) * .3 / np.maximum(l, .1))[..., None]; out *= (1 + cv2.GaussianBlur(rng.standard_normal(l.shape).astype(np.float32), (0, 0), .6) * .012)[..., None]
g = out.mean(2, keepdims=True); out = np.clip(g + (out - g) * 1.06, 0, 1)
if a is not None: out = np.dstack([out, a])
out = (out * 255).round().astype(np.uint8)
if size and size != out.shape[1]: out = cv2.resize(out, (size, round(out.shape[0] * size / out.shape[1])), interpolation=cv2.INTER_AREA)
cv2.imwrite(dst, out, [cv2.IMWRITE_WEBP_QUALITY, q])

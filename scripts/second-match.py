"""Does a painted plate keep our drawing's outlines? python scripts/second-match.py plate.png painted.png out.jpg [grid]
Finds, block by block, how far the painting has moved from the plate (phase correlation on edges), and draws our outlines over it."""
import sys, numpy as np
from PIL import Image, ImageFilter, ImageDraw
W, H = 1536, 1024
load = lambda p: Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS)
a, b = load(sys.argv[1]), load(sys.argv[2])
print('painted size', Image.open(sys.argv[2]).size)
def edge(im):
    g = np.asarray(im.filter(ImageFilter.GaussianBlur(2.2)), float); e = np.zeros((H, W))
    for c in range(3): gy, gx = np.gradient(g[..., c]); e = np.maximum(e, np.hypot(gx, gy))
    return e
A, B = edge(a), edge(b)
def shift(p, q):
    w = np.outer(np.hanning(p.shape[0]), np.hanning(p.shape[1])); P, Q = np.fft.rfft2((p - p.mean()) * w), np.fft.rfft2((q - q.mean()) * w); R = Q * np.conj(P); R /= np.abs(R) ** 0.7 + 1e-9; r = np.fft.irfft2(R, p.shape); h, v = p.shape
    m = 48; r2 = np.full_like(r, -1e9); ys = np.r_[0:m, h - m:h]; xs = np.r_[0:m, v - m:v]; r2[np.ix_(ys, xs)] = r[np.ix_(ys, xs)]; i = np.unravel_index(r2.argmax(), r.shape); s = r2.max() / (r.std() + 1e-9); dy, dx = [(x - n if x > n / 2 else x) for x, n in zip(i, p.shape)]; return dx, dy, s
dx, dy, s = shift(A, B); print(f'whole picture moved {dx},{dy} px (of {W}), certainty {s:.0f}')
n = 192; out = Image.blend(b, Image.new('RGB', b.size, 'white'), 0.15); d = ImageDraw.Draw(out); L = []
for y in range(0, H - n + 1, n // 2):
    for x in range(0, W - n + 1, n // 2):
        p, q = A[y:y + n, x:x + n], B[y:y + n, x:x + n]
        if p.mean() < 1.6: continue
        u, v, s = shift(p, q)
        if s < 7: continue
        L.append((np.hypot(u, v), x, y, u, v)); c = (x + n // 2, y + n // 2); d.line([c, (c[0] + u * 4, c[1] + v * 4)], fill=(255, 0, 60), width=4); d.ellipse([c[0] - 4, c[1] - 4, c[0] + 4, c[1] + 4], fill=(255, 0, 60))
m = np.array([l[0] for l in L]); print(f'{len(m)} blocks: middle {np.median(m):.1f} px, nine in ten under {np.percentile(m, 90):.1f} px, worst {m.max():.1f} px'); print('worst:', [(int(l[1]), int(l[2]), int(l[3]), int(l[4])) for l in sorted(L)[-5:]])
o = np.asarray(out).copy(); o[A > np.percentile(A, 93)] = (0, 230, 255); s = Image.new('RGB', (W * 2, H)); s.paste(b, (0, 0)); s.paste(Image.blend(out, Image.fromarray(o), 0.7), (W, 0)); s.save(sys.argv[3], quality=88)

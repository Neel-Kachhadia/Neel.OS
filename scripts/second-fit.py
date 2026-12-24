"""Pulls a painting onto our drawing's outlines: python scripts/second-fit.py plate.png painted.png out.webp [quality]
Reads how far each outline moved (dense flow between edge pictures), keeps only what is sure (near outlines), smooths it, and moves the paint back.
Nothing is repainted: every pixel comes from the painting, a few pixels from where it was."""
import sys, numpy as np, cv2
W, H = 1536, 1024
load = lambda p: cv2.resize(cv2.imread(p, cv2.IMREAD_COLOR), (W, H), interpolation=cv2.INTER_AREA)
a, b = load(sys.argv[1]), load(sys.argv[2])
def edge(im, s):
    g = cv2.GaussianBlur(im, (0, 0), s).astype(np.float32); e = np.zeros((H, W), np.float32)
    for c in range(3): e = np.maximum(e, np.hypot(cv2.Sobel(g[..., c], cv2.CV_32F, 1, 0), cv2.Sobel(g[..., c], cv2.CV_32F, 0, 1)))
    k = cv2.GaussianBlur(e, (0, 0), 24) + 6; return np.clip(e / k * 60, 0, 255).astype(np.uint8)
gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32)); F = np.zeros((H, W, 2), np.float32)
warp = lambda im, f, i=cv2.INTER_LINEAR: cv2.remap(im, gx + f[..., 0], gy + f[..., 1], i, borderMode=cv2.BORDER_REPLICATE)
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(1)
A = [edge(a, s) for s in (4.0, 2.4, 1.6)]
for i, s in enumerate((4.0, 2.4, 1.6)):
    B = edge(warp(b, F), s); f = dis.calc(A[i], B, None); f = np.clip(f, -14, 14); back = dis.calc(B, A[i], None); ok = np.exp(-np.square(np.hypot(*(f + warp(back, f)).transpose(2, 0, 1)) / 2.0)); w = (A[i].astype(np.float32) / 255) ** 2 * ok + 1e-4
    r = (26, 16, 10)[i]; w2 = cv2.GaussianBlur(w, (0, 0), r) + 4e-3; F = F + np.dstack([cv2.GaussianBlur(f[..., c] * w, (0, 0), r) / w2 for c in (0, 1)])
F = np.clip(F, -14, 14); out = warp(b, F, cv2.INTER_CUBIC); m = np.hypot(F[..., 0], F[..., 1]); print(f'{sys.argv[3].split("/")[-1]}: paint moved {np.median(m):.1f} px in the middle, {np.percentile(m, 95):.1f} at most in 95%, {m.max():.1f} worst')
cv2.imwrite(sys.argv[3], out, [cv2.IMWRITE_WEBP_QUALITY, int(sys.argv[4]) if len(sys.argv) > 4 else 86])

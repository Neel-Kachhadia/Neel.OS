# "The Third Witness": lays the street of 2026 onto the street of 1958, so that nothing jumps where the glass is wiped.
# Finds how far every part of the second painting has drifted (edges against edges), smooths that, and pulls it back.
#   python scripts/witness/line-up.py 58.png 26.png out.png check.jpg
import sys, json, cv2, numpy as np
a, b, out, chk = sys.argv[1:5]; GENTLE = 'gentle' in sys.argv  # (a repaint of a street that already lies right: only small, clear drifts are believed, and nothing is moved by hand)
A, B = cv2.imread(a), cv2.imread(b); H, W = A.shape[:2]; B = cv2.resize(B, (W, H), interpolation=cv2.INTER_LANCZOS4) if B.shape[:2] != (H, W) else B
def edges(im):
    g = cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32), (0, 0), 1.6); g = g / (cv2.GaussianBlur(g, (0, 0), 40) + 12)
    return np.dstack([cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)])
EA, EB = edges(A), edges(B); mag = np.hypot(EA[..., 0], EA[..., 1])
# windows of 72 px, matched by their edges, kept where the match is clear
S, R = 36, 14; pts, dv, wt = [], [], []
for y in range(S, H - S, 18):
    for x in range(S, W - S, 18):
        t = EA[y - S:y + S, x - S:x + S];
        if np.abs(t).mean() < 0.02: continue
        y0, y1, x0, x1 = max(0, y - S - R), min(H, y + S + R), max(0, x - S - R), min(W, x + S + R); r = cv2.matchTemplate(EB[y0:y1, x0:x1], t, cv2.TM_CCOEFF_NORMED); _, m, _, p = cv2.minMaxLoc(r)
        if m > 0.42: pts.append((x, y)); dv.append((p[0] + x0 + S - x, p[1] + y0 + S - y)); wt.append(m)
# places where the thing itself was changed (the lamp post, the shop's front) say nothing about drift: their neighbours decide
SKIP = [(255, 130, 405, 735), (1185, 520, 1512, 672)]; keep = [not any(a <= x <= c and b <= y <= d for a, b, c, d in SKIP) for x, y in pts]; pts, dv, wt = ([v for v, k in zip(l, keep) if k] for l in (pts, dv, wt))
pts, dv, wt = np.array(pts, float), np.array(dv, float), np.array(wt)
if GENTLE: k = (np.hypot(*dv.T) < 5) & (wt > 0.55); pts, dv, wt = pts[k], dv[k], wt[k]
print(len(pts), 'windows; drift middle', np.median(np.hypot(*dv.T)).round(2), 'px, 95 of 100 under', np.percentile(np.hypot(*dv.T), 95).round(1), 'of', W)
# a smooth field: each place takes the middle of its neighbours' drift
gy, gx = np.mgrid[0:H + 1:24, 0:W + 1:24]; F = np.zeros(gy.shape + (2,), np.float32)
for i in np.ndindex(gy.shape):
    d = np.hypot(pts[:, 0] - gx[i], pts[:, 1] - gy[i]); k = np.argsort(d)[:14]; w = wt[k] * np.exp(-(d[k] / 70) ** 2) + 1e-4
    for c in (0, 1): o = np.argsort(dv[k, c]); cs = np.cumsum(w[o]); F[i + (c,)] = dv[k, c][o][np.searchsorted(cs, cs[-1] / 2)]
F = cv2.GaussianBlur(F, (0, 0), 0.9); D = cv2.resize(F, (W + 24, H + 24), interpolation=cv2.INTER_CUBIC)[12:12 + H, 12:12 + W]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); C = cv2.remap(B, xx + D[..., 0], yy + D[..., 1], cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE); cv2.imwrite(out, C)
if not GENTLE:
    # the lamp post was painted 17 px beside the old one: it is lifted out whole, the wall behind it closed, and stood where the old one stands
    POST = np.array([[292, 228], [345, 224], [400, 222], [406, 240], [340, 256], [321, 260], [323, 525], [331, 552], [330, 640], [336, 668], [346, 712], [340, 725], [290, 725], [284, 712], [296, 668], [299, 640], [297, 552], [303, 525], [301, 262], [290, 256]], np.int32)
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [POST], 255); fat = cv2.dilate(m, np.ones((5, 5), np.uint8)); # (the wall behind it: the same wall of 1958, in the colours it has around there in 2026)
    ring = (cv2.dilate(fat, np.ones((45, 45), np.uint8)) > 0) & (fat == 0); w_ = ring.astype(np.float32); blur = lambda im: cv2.GaussianBlur(im.astype(np.float32) * w_[..., None], (0, 0), 22) / (cv2.GaussianBlur(w_, (0, 0), 22)[..., None] + 1e-3)
    old = np.clip(A.astype(np.float32) * np.clip((blur(C) + 4) / (blur(A) + 4), 0.4, 1.8), 0, 255)
    lamp58 = np.zeros((H, W), np.uint8); cv2.fillPoly(lamp58, [np.array([[322, 145], [385, 225], [352, 310], [352, 520], [362, 640], [376, 722], [288, 722], [300, 640], [312, 520], [314, 312], [274, 232]], np.int32)], 255)
    old = cv2.inpaint(old.astype(np.uint8), cv2.bitwise_and(cv2.dilate(m, np.ones((25, 25), np.uint8)), lamp58), 7, cv2.INPAINT_TELEA).astype(np.float32); near = np.roll(C, 30, 1).astype(np.float32); old = np.clip(old + (near - cv2.GaussianBlur(near, (0, 0), 7)) * 0.7, 0, 255); f_ = cv2.GaussianBlur(cv2.dilate(m, np.ones((9, 9), np.uint8)), (0, 0), 1.6)[..., None] / 255.0; wall = (old * f_ + C * (1 - f_)).astype(np.uint8)
    def beam(im, x0, x1, y0, y1): return cv2.matchTemplate(edges(A)[y0:y1, x0 - 40:x1 + 40], edges(im)[y0:y1, x0:x1], cv2.TM_CCOEFF_NORMED)
    r = beam(C, 296, 330, 520, 650); dx = int(cv2.minMaxLoc(r)[3][0]) - 40; print('lamp post moved', dx, 'px'); M = np.float32([[1, 0, dx], [0, 1, 0]]); a_ = cv2.GaussianBlur(cv2.warpAffine(m, M, (W, H)), (0, 0), 0.8)[..., None] / 255.0; C = (cv2.warpAffine(C, M, (W, H)) * a_ + wall * (1 - a_)).astype(np.uint8); cv2.imwrite(out, C)
# what is left
EC = edges(C); left = []
for (x, y) in pts.astype(int):
    t = EA[y - S:y + S, x - S:x + S]; y0, x0 = max(0, y - S - R), max(0, x - S - R); r = cv2.matchTemplate(EC[y0:min(H, y + S + R), x0:min(W, x + S + R)], t, cv2.TM_CCOEFF_NORMED); _, m, _, p = cv2.minMaxLoc(r); left.append(np.hypot(p[0] + x0 + S - x, p[1] + y0 + S - y))
left = np.array(left); print('after: middle', np.median(left).round(2), 'px, 95 of 100 under', np.percentile(left, 95).round(1)); bad = pts[left > 3]; print('still off by more than 3 px:', len(bad), bad[:20].astype(int).tolist())
# the check: the two years in alternate stripes, and one laid over the other
st = A.copy(); m = ((xx // 96) % 2).astype(bool); st[m] = C[m]; cv2.imwrite(chk, np.vstack([st, cv2.addWeighted(A, 0.5, C, 0.5, 0)]), [cv2.IMWRITE_JPEG_QUALITY, 90])

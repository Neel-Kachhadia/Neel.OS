"""Turns the painted poses into the shot's numbered drawings. Every pose is first put on common ground (planted foot, stamp),
then redrawn by moving control points, the way an in-betweener shifts a key drawing. drawings.py  -> work/d/*.webp + drawings.json"""
import cv2, json, os, numpy as np
from scipy.interpolate import RBFInterpolator
W = 'D:/Neel.OS/film/work/'; os.makedirs(W + 'd', exist_ok=True); CW, CH = 1200, 1120; OX, OY = 60, 90     # room above and beside
def load(k):
    i = cv2.imread(W + k + '.png', -1).astype(np.float32); a = i[..., 3:] / 255; b, g, r = i[..., 0], i[..., 1], i[..., 2]; q = (b > g * 1.04) & (r > g * 1.12); g[q] = np.maximum(g[q], r[q] * .56); b[q] = np.minimum(b[q], g[q] * .8); p = np.zeros((CH, CW, 4), np.float32); p[OY:OY + 1024, OX:OX + 1100] = np.dstack([i[..., :3] * a, a * 255]); return p
def warp(p, moves, pins):
    """moves: [(x, y, dx, dy)], pins: [(x, y)] in pose units"""
    pts = np.array([(m[0], m[1]) for m in moves] + list(pins), float); d = np.array([(m[2], m[3]) for m in moves] + [(0, 0)] * len(pins), float)
    e = np.array([(x, y) for x in (-60, 340, 740, 1140) for y in (-90, 1030)], float); pts = np.vstack([pts + d, e]); d = np.vstack([d, np.zeros((len(e), 2))])
    gx, gy = np.meshgrid(np.arange(0, CW + 8, 8), np.arange(0, CH + 8, 8)); q = np.c_[gx.ravel() - OX, gy.ravel() - OY].astype(float)
    f = RBFInterpolator(pts, d, kernel='thin_plate_spline', smoothing=0.5)(q).reshape(*gx.shape, 2).astype(np.float32)
    f = cv2.resize(f, (gx.shape[1] * 8, gx.shape[0] * 8), interpolation=cv2.INTER_CUBIC)[4:CH + 4, 4:CW + 4]
    yy, xx = np.mgrid[0:CH, 0:CW].astype(np.float32); return cv2.remap(p, xx - f[..., 0], yy - f[..., 1], cv2.INTER_CUBIC)
def save(n, p):
    a = np.clip(p[..., 3:], 0, 255); c = np.where(a > 0, p[..., :3] / np.maximum(a / 255, 1e-3), 0); cv2.imwrite(f'{W}d/{n}.png', np.dstack([np.clip(c, 0, 255), a]).round().astype(np.uint8))
P = {k: load(k) for k in 'ABCDEFGHIJKL' if os.path.exists(W + k + '.png')}
# TROUSERS: the painter's brown drifts from picture to picture; bring every pose to the brown of pose D
def brown(p): a = p[..., 3] > 250; b, g, r = p[..., 0], p[..., 1], p[..., 2]; return a & (r > 78) & (r < 135) & (r > g * 1.55) & (r < g * 2.6) & (np.indices(a.shape)[0] > 600 + OY)
ref = np.median(P['D'][brown(P['D'])], 0)[:3]
for k in P:
    m = np.median(P[k][brown(P[k])], 0)[:3]; q = cv2.GaussianBlur(((P[k][..., 2] > P[k][..., 1] * 1.35) & (P[k][..., 2] < 175) & (P[k][..., 3] > 0) & (np.indices((CH, CW))[0] > 560 + OY)).astype(np.float32), (0, 0), 1)[..., None]
    P[k][..., :3] *= 1 + (ref / m - 1) * q; print(k, m.round(), end=' ')
exec(open('D:/Neel.OS/film/src/hardshot/redraw.py', encoding='utf8').read())
json.dump(ROD, open(W + 'd/rods.json', 'w')); print(len(os.listdir(W + 'd')) - 1, 'drawings')

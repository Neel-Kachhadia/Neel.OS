# "The Third Witness": from a rendered painting to a Bombay film poster. Few inks (PALETTE.md and the ink-style list), shadows cut as shapes, dry brush
# at their edges, a loose dark line. Every picture of the film goes through this one press, so that old and new ones are by one hand.
#   from ink import press     |     python scripts/witness/ink.py in.png out.png 58|26 [strength]      to look at one
import sys, cv2, numpy as np
hx = lambda s: [[int(h[i:i + 2], 16) for i in (4, 2, 0)] for h in s.split()]
SKIN = 'E0A56C C07F4C 93552F 5E3423 3A231B'
INKS = {'58': '13231C 0E1A18 16353A 1F4B55 2F626A 3E7A80 175C39 7B1F24 5A1A1E A9853F 7F6536 D9C48B F4DFA0 B56A40 8A7A5A C3D1BC 6F8B84 E9E4CC ' + SKIN,
        '26': '10161C 1A2530 2B3A4A 43566B 6F889C A9BFCC F4F8F6 3A3A52 5A5674 59CBDD 1E7F95 E5558F 8E2A55 D9283C 6E1822 2FAE6B 14543A E8C24A 23303A ' + SKIN}
lab = lambda im: cv2.cvtColor(im.astype(np.float32), cv2.COLOR_BGR2LAB); bgr = lambda im: np.clip(cv2.cvtColor(im.astype(np.float32), cv2.COLOR_LAB2BGR), 0, 1)
def brush(h, w, seed=5):
    """dry flat brush: short slanting bristle marks, -1..1"""
    r = np.random.default_rng(seed); n = cv2.GaussianBlur(r.normal(0, 1, (h * 2, w * 2)).astype(np.float32), (0, 0), sigmaX=9, sigmaY=0.9); M = cv2.getRotationMatrix2D((w, h), 34, 1); n = cv2.warpAffine(n, M, (w * 2, h * 2))[h // 2:h // 2 + h, w // 2:w // 2 + w]
    b = cv2.GaussianBlur(r.normal(0, 1, (h, w)).astype(np.float32), (0, 0), 5); return np.clip(n / n.std() * 0.75 + b / b.std() * 0.35, -2, 2)
def press(im, year, k=0.8, soft=None, steps=(9, 21, 34, 50, 68, 86), line=1.0, keep=None):
    """im: BGR(A) 0..1. k: how far it goes to the inks. keep: a mask (0..1) of places that are treated half as hard (faces close to us)"""
    a = im[..., 3:] if im.shape[2] == 4 else None; c = (np.clip(im[..., :3], 0, 1) * 255).astype(np.uint8); H, W = c.shape[:2]; s = max(1.0, W / 1536)
    flat = cv2.pyrMeanShiftFiltering(c, int(9 * s), 20, maxLevel=1); flat = cv2.bilateralFilter(flat, 9, 26, 6).astype(np.float32) / 255; L = lab(flat); src = lab(c.astype(np.float32) / 255); n = brush(H, W)
    # values: a few steps with hard edges; the brush roughens every edge a little
    v = L[..., 0] + n * 1.7; e = np.array([0, *steps, 100], np.float32); mids = (e[1:] + e[:-1]) / 2; mids[0] = 5; mids[-1] = 94; out = np.full((H, W), mids[0], np.float32); w = 1.1
    for i in range(1, len(e) - 1): t = np.clip((v - e[i]) / w + 0.5, 0, 1); out += (mids[i] - mids[i - 1]) * t
    # colours: each place takes the ink it is nearest to, value counting less than colour
    P = lab(np.array(hx(INKS[year]), np.float32)[None] / 255)[0]; q = np.dstack([out * 0.55 + L[..., 0] * 0.45, L[..., 1] * 1.06, L[..., 2] * 1.06]); d = np.stack([((q[..., 0] - p[0]) * 0.75) ** 2 + (q[..., 1] - p[1]) ** 2 * 1.5 + (q[..., 2] - p[2]) ** 2 * 1.5 for p in P], -1); d -= d.min(-1, keepdims=True); g = np.exp(-d / 42); g /= g.sum(-1, keepdims=True); ink = g @ P
    K = k * np.ones((H, W, 1), np.float32); K = K if keep is None else K * (1 - 0.45 * keep[..., None]); r = src * (1 - K) + ink * K; r[..., 0] += n * 0.9 * K[..., 0] * np.clip(r[..., 0] / 40, 0.3, 1)
    # the loose dark line: where the flats meet, thick and thin
    y = cv2.GaussianBlur(L[..., 0], (0, 0), 1.0); D = y - cv2.GaussianBlur(L[..., 0], (0, 0), 3.2); th = 2.6 + n * 1.0; ln = np.clip((-D - th) / 3.0, 0, 1) * line * K[..., 0]; r = r * (1 - 0.72 * ln[..., None]) + P[0] * 0.72 * ln[..., None]
    o = bgr(r); return np.dstack([o, a]) if a is not None else o
if __name__ == '__main__':
    i, o, y, *k = sys.argv[1:]; im = cv2.imread(i).astype(np.float32) / 255; cv2.imwrite(o, (press(im, y, *(map(float, k))) * 255).round().astype(np.uint8))

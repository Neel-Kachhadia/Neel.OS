"""Cuts two poses out of one flat-magenta picture. cut.py in.png outA.png outB.png
Soft edge from how much magenta is mixed in; the magenta is then taken out of the edge colour, so no pink line is left."""
import sys, numpy as np, cv2
src, *outs = sys.argv[1:]
im = cv2.imread(src).astype(np.float32); b, g, r = cv2.split(im)
bg = np.median(np.concatenate([im[:40].reshape(-1, 3), im[:, :20].reshape(-1, 3)]), 0)
mix = np.clip((np.minimum(r, b) - g) / max(1, min(bg[0], bg[2]) - bg[1]), 0, 1)      # 1 = all background
a = np.clip((1 - mix - 0.06) / 0.80, 0, 1)
fg = (im - bg * (1 - a)[..., None]) / np.maximum(a, 0.12)[..., None]
sp = np.clip(np.minimum(fg[..., 0], fg[..., 2]) - fg[..., 1] - 26, 0, None) * (a < 0.995); fg[..., 0] -= sp; fg[..., 2] -= sp    # spill
near = cv2.dilate((mix > 0.3).astype(np.uint8), np.ones((25, 25))) > 0                                  # purple caught in the hair, only close to the edge
pur = np.clip(np.minimum(fg[..., 0], fg[..., 2]) - fg[..., 1] - 3, 0, None) * near; fg[..., 0] -= pur; fg[..., 2] -= pur * 0.8
fg = np.clip(fg, 0, 255)
n, lab, st, _ = cv2.connectedComponentsWithStats((a > 0.4).astype(np.uint8), connectivity=8)
big = sorted(sorted(range(1, n), key=lambda i: -st[i, 4])[:2], key=lambda i: st[i, 0])
split = (st[big[0], 0] + st[big[0], 2] + st[big[1], 0]) // 2
print('pieces', [(int(st[i, 0]), int(st[i, 1]), int(st[i, 2]), int(st[i, 3]), int(st[i, 4])) for i in big], 'cut at', split)
for k, o in enumerate(outs):
    keep = cv2.dilate((lab == big[k]).astype(np.uint8), np.ones((7, 7)))
    al = a * keep; out = np.dstack([fg, al * 255]).round().astype(np.uint8)
    x, y, w, h = cv2.boundingRect((al > 0.02).astype(np.uint8)); full = np.zeros((1024, 1100, 4), np.uint8)
    cx = x + w // 2; x0 = max(0, x - 8); x1 = min(im.shape[1], x + w + 8); full[:, 200:200 + x1 - x0] = out[:, x0:x1]
    cv2.imwrite(o, full); print(o, 'box', x, y, w, h, 'floor at', y + h)

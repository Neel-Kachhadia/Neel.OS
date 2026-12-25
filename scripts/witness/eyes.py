# measuring sheet: crops of a painting, enlarged, with its own pixel coordinates along the edges.  python scripts/witness/eyes.py out.jpg picture:x,y,w,h ...
import sys, cv2, numpy as np
T = []
for a in sys.argv[2:]:
    n, r = a.rsplit(':', 1); x, y, w, h = map(int, r.split(',')); im = cv2.imread(n, cv2.IMREAD_UNCHANGED); im = im[y:y + h, x:x + w, :3]; k = 760 / w; q = cv2.resize(im, (760, round(h * k)), interpolation=cv2.INTER_CUBIC)
    for v in range((x // 10 + 1) * 10, x + w, 10): c = round((v - x) * k); cv2.line(q, (c, 0), (c, q.shape[0]), (0, 0, 0) if v % 50 else (0, 0, 255), 1); (v % 20 == 0) and cv2.putText(q, str(v), (c + 1, 10), 0, 0.36, (255, 0, 0), 1)
    for v in range((y // 10 + 1) * 10, y + h, 10): c = round((v - y) * k); cv2.line(q, (0, c), (760, c), (0, 0, 0) if v % 50 else (0, 0, 255), 1); cv2.putText(q, str(v), (1, c - 1), 0, 0.36, (255, 0, 0), 1)
    T.append(q)
H = max(t.shape[0] for t in T); rows = [T[i:i + 2] for i in range(0, len(T), 2)]
out = []
for r in rows: h = max(t.shape[0] for t in r); r = [cv2.copyMakeBorder(t, 0, h - t.shape[0] + 6, 0, 6, cv2.BORDER_CONSTANT) for t in r]; r += [np.zeros_like(r[0])] * (2 - len(r)); out.append(np.hstack(r))
cv2.imwrite(sys.argv[1], np.vstack(out), [cv2.IMWRITE_JPEG_QUALITY, 88])

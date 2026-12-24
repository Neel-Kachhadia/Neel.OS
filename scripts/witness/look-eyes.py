# where the marks of marks.json lie on the paintings as the kit now makes them:  python scripts/witness/look-eyes.py out.jpg
import sys, os, json, cv2, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import kit
M = json.load(open('scripts/witness/marks.json')); rows = []
for y, names in (('58', dict(f='near-58-a', a='near-58-aside-sees-a', o='near-58-other-a')), ('26', dict(f='near-26-worried-a', a='near-26-aside-a', o='near-26-other-worried-a'))):
    F = kit.rd(names['f'])
    for k, n in names.items():
        im = kit.rd(n); im = kit.fit(im, F, 560) if k != 'f' else im; E = M[y][k]; pts = np.array(sum([e['open'] for e in E], [])); x0, y0 = pts.min(0).astype(int) - 16; x1, y1 = x0 + 150, y0 + 52; S = 6; q = cv2.resize(im[y0:y1, x0:x1], None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC); q = (np.clip(q, 0, 1) * 255).astype(np.uint8).copy(); b = q.copy()
        for e in E: cv2.polylines(q, [((np.array(e['open']) - [x0, y0]) * S).astype(np.int32)], True, (0, 255, 0), 1); c = e['iris']; cv2.ellipse(q, (int((c[0] - x0) * S), int((c[1] - y0) * S)), (int(c[2] * S), int(c[3] * S)), 0, 0, 360, (0, 0, 255), 1)
        for g in range(0, 150, 10): cv2.putText(q, str(x0 + g), (g * S, 9), 0, 0.33, (255, 255, 255), 1); cv2.line(q, (g * S, 10), (g * S, 14), (255, 255, 255), 1)
        for g in range(0, 52, 10): cv2.putText(q, str(y0 + g), (0, g * S + 14), 0, 0.33, (255, 255, 0), 1)
        rows.append(np.hstack([q, b])); 
cv2.imwrite(sys.argv[1], np.vstack(rows))

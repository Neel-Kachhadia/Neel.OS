"""Real frames with their times, for judges. judge-sheet.py video out.jpg cols width f,f,f"""
import cv2, sys, numpy as np
v, out, cols, w, fr = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), [int(x) for x in sys.argv[5].split(',')]
c = cv2.VideoCapture(v); F = [];
while True:
    ok, f = c.read()
    if not ok: break
    F.append(f)
t = []
for i in fr:
    f = F[i]; h = round(w * f.shape[0] / f.shape[1]); f = cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA); b = np.full((h + 30, w + 8, 3), 20, np.uint8); b[30:, 4:4 + w] = f; cv2.putText(b, f'{i / 24:.2f} s', (8, 22), 0, .65, (255, 255, 255), 1, cv2.LINE_AA); t.append(b)
while len(t) % cols: t.append(t[0] * 0)
cv2.imwrite(out, np.vstack([np.hstack(t[i:i + cols]) for i in range(0, len(t), cols)]), [1, 92])

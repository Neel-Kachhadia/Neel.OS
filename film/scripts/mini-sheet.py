"""mini-sheet.py folder out.jpg cols f,f,f: test frames side by side"""
import cv2, sys, numpy as np
d, o, c, f = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4].split(','); t = [cv2.imread(f'{d}/{int(i):03d}.png') for i in f]
while len(t) % c: t.append(t[0] * 0)
cv2.imwrite(o, np.vstack([np.hstack(t[i:i + c]) for i in range(0, len(t), c)]), [1, 91])

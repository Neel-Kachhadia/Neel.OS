"""The openings of the arches, where rain may fall. masks.py"""
import cv2, numpy as np
W = 'D:/Neel.OS/film/work/'
for n, y0, y1, add, cut in (('wide', 170, 548, [(335, 325, 420, 400), (1190, 300, 1295, 410), (235, 180, 300, 480)], []), ('tall', 315, 866, [(222, 560, 330, 730), (700, 620, 792, 730)], [(880, 660, 1024, 900)])):
    i = cv2.imread(W + n + '.jpg').astype(int); m = ((i[..., 0] - i[..., 2]) > 8).astype(np.uint8) * 255; m[y1:] = 0; m[:y0] = 0
    m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7))), cv2.MORPH_CLOSE, np.ones((41, 41)))
    k, l, s, _ = cv2.connectedComponentsWithStats(m)
    for j in range(1, k):
        if s[j, 4] < 6000: m[l == j] = 0
    for a, b, c, d in add[:2]: m[b:d, a:c] = 255
    for a, b, c, d in cut: m[b:d, a:c] = 0
    m = cv2.GaussianBlur(cv2.erode(m, np.ones((3, 3))), (0, 0), 1.2); cv2.imwrite(f'{W}{n}-sky.png', np.dstack([np.full(m.shape, 255, np.uint8)] * 3 + [m]))

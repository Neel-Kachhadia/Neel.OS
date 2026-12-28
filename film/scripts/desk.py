"""Lifts the desk and the balance out of the first hall picture (the empty hall is painted behind them). desk.py"""
import cv2, numpy as np
R = 'D:/Neel.OS/film/'; a = cv2.imread(R + 'pictures/03-hall-wide.png'); S = 4; ox, oy = 900, 360
m = np.zeros((1024 * S, 1536 * S), np.uint8); P = lambda pts: ((np.array(pts, float) + (ox, oy)) * S).astype(np.int32)
cv2.fillPoly(m, [P([(31, 222), (92, 221), (640, 221), (640, 523), (175, 523), (175, 543), (39, 543), (38, 503), (44, 498), (44, 471), (50, 467), (50, 295), (41, 290), (41, 253), (31, 247)])], 255)
cv2.fillPoly(m, [P([(494, 222), (497, 210), (510, 202), (524, 199), (530, 186), (531, 78), (527, 64), (500, 61), (476, 71), (463, 60), (468, 50), (500, 47), (528, 46), (529, 34), (534, 28), (532, 18), (540, 11), (548, 18), (546, 28), (551, 34), (552, 46), (580, 50), (606, 60), (608, 68), (597, 74), (578, 68), (553, 64), (549, 78), (550, 186), (556, 199), (572, 203), (584, 211), (587, 222)])], 255)
for cx, cy, w in ((478, 158, 33), (597, 160, 32)):
    cv2.fillPoly(m, [P([(cx - w, cy), (cx + w, cy), (cx + w * .7, cy + 14), (cx + w * .3, cy + 19), (cx - w * .3, cy + 19), (cx - w * .7, cy + 14)])], 255)
    for dx in (-w + 5, 0, w - 5): cv2.line(m, tuple(P([(cx, cy - 92)])[0]), tuple(P([(cx + dx, cy)])[0]), 255, 5 * S)
m = cv2.resize(m, (1536, 1024), interpolation=cv2.INTER_AREA)
cv2.imwrite(R + 'work/desk.png', np.dstack([a, m])[300:910, 920:1536]); print('desk layer at 920,300')
b = cv2.imread(R + 'pictures/07-hall-wide-empty.png'); cv2.imwrite(R + 'work/wide.jpg', b, [1, 95]); cv2.imwrite(R + 'work/tall.jpg', cv2.imread(R + 'pictures/05-hall-tall.png'), [1, 95])
d = np.dstack([a, m])[300:910, 920:1536].astype(float); al = d[..., 3:] / 255; cv2.imwrite('C:/Users/Neel/AppData/Local/Temp/claude/s/398308914079/scratchpad/desk.png', d[..., :3] * al + np.array((200, 120, 220.)) * (1 - al))

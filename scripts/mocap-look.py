"""Strips of moving skeletons, for choosing clips. python scripts/mocap-look.py in.json out.jpg [poses per row] [seconds from-to]"""
import json, sys
from PIL import Image, ImageDraw
D = json.load(open(sys.argv[1])); n = int(sys.argv[3]) if len(sys.argv) > 3 else 16
W, H = 118, 172; im = Image.new('RGB', (150 + n * W, H * len(D)), (205, 220, 200)); d = ImageDraw.Draw(im)
import math
def P(p, ox, oy, hx, hz, a=0.62):
    x, y, z = p[0] - hx, p[1], p[2] - hz; X = x * math.cos(a) - z * math.sin(a); return (ox + X * 78, oy - y * 78 - (x * math.sin(a) + z * math.cos(a)) * -10)
for r, (k, F) in enumerate(D.items()):
    d.text((4, r * H + 6), f'{k}\n{len(F)/30:.1f} s', fill=(20, 20, 40)); d.line([(0, r * H), (im.width, r * H)], fill=(120, 140, 120))
    for i in range(n):
        f = round(i * (len(F) - 1) / (n - 1)); B = F[f]; ox, oy = 150 + i * W + W / 2, (r + 1) * H - 14; hx, hz = B[0][0], B[0][2]; q = lambda p: P(p, ox, oy, hx, hz); J = [q(b) for b in B]
        tip = lambda b, l, ax=3: q([b[j] + b[ax + j] * l for j in range(3)])
        d.line([(ox - 50, oy), (ox + 50, oy)], fill=(150, 165, 150))
        for ch, c in (([J[0], J[1], J[2], J[3], J[4]], (30, 35, 60)), ([J[5], J[6], J[7], tip(B[7], .16)], (150, 40, 40)), ([J[8], J[9], J[10], tip(B[10], .16)], (30, 95, 90)), ([J[0], J[11], J[12], J[13]], (150, 40, 40)), ([J[0], J[14], J[15], J[16]], (30, 95, 90)), ([J[5], J[8]], (30, 35, 60))): d.line(ch, fill=c, width=4, joint='curve')
        for b, c in ((B[13], (150, 40, 40)), (B[16], (30, 95, 90))):
            hl = [b[j] + b[3 + j] * .075 - b[6 + j] * .055 for j in range(3)]; ba = [b[j] + b[3 + j] * .075 + b[6 + j] * .17 for j in range(3)]; d.line([q(b[:3]), q(hl), q(ba), q(b[:3])], fill=c, width=2)
        hc = tip(B[4], -.1); d.ellipse([hc[0] - 9, hc[1] - 11, hc[0] + 9, hc[1] + 11], fill=(30, 35, 60)); ns = [B[4][j] - B[4][3 + j] * .1 + B[4][6 + j] * .2 for j in range(3)]; d.line([hc, q(ns)], fill=(200, 120, 40), width=3)
        d.text((ox - 46, r * H + 4), f'{f/30:.1f}', fill=(90, 100, 90))
im.save(sys.argv[2], quality=88); print(im.size)

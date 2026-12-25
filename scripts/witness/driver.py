# The tram's side view (picture 31) gave the driver our hero's hat, glasses and tie. Painted over by hand here: a khaki cap with a dark peak, a plain khaki tunic.
#   python scripts/witness/driver.py art/third-witness/raw/tram-side-a.png art/third-witness/raw/tram-side-b.png
import sys, numpy as np
from PIL import Image, ImageDraw
im = Image.open(sys.argv[1]).convert('RGB'); K = 8; x0, y0, x1, y1 = 1335, 440, 1465, 640; c = im.crop((x0, y0, x1, y1))
MAG, INK, KH, SH, SKIN, DK = (255, 0, 255), (19, 35, 28), (172, 152, 104), (118, 102, 68), (214, 132, 44), (124, 70, 30)
# the green cloth becomes khaki, its brushwork kept
a = np.array(c).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]; yy = np.arange(y0, y1)[:, None]; cloth = (g > r - 4) & (g > b + 12) & (g > 70) & (yy > 530); v = np.clip(a.mean(2, keepdims=True) / 135, .55, 1.12); a = np.where(cloth[..., None], np.array(KH) * v, a)
big = Image.fromarray(a.clip(0, 255).astype(np.uint8)).resize((c.width * K, c.height * K), Image.LANCZOS); d = ImageDraw.Draw(big); P = lambda p: [(x * K / 5, y * K / 5) for x, y in p] # (measured on a five times larger view)
d.polygon(P([(30, 190), (34, 112), (330, 112), (392, 196), (452, 250), (452, 312), (372, 318), (330, 322), (120, 322), (70, 372), (28, 372)]), fill=MAG)
d.polygon(P([(78, 372), (92, 296), (330, 290), (372, 318), (366, 336), (300, 340), (246, 392), (200, 350), (160, 400), (110, 440), (84, 410)]), fill=INK) # hair
d.polygon(P([(92, 318), (84, 262), (104, 214), (170, 190), (262, 188), (336, 212), (362, 262), (358, 318)]), fill=INK); d.polygon(P([(98, 266), (114, 224), (174, 202), (258, 200), (326, 222), (348, 262), (340, 276), (108, 280)]), fill=KH); d.polygon(P([(250, 200), (326, 222), (348, 262), (340, 276), (262, 278)]), fill=SH); d.polygon(P([(300, 300), (420, 322), (424, 336), (300, 332)]), fill=INK)
d.polygon(P([(248, 340), (352, 338), (366, 372), (352, 392), (300, 396), (240, 380)]), fill=SKIN); d.line(P([(306, 350), (352, 346)]), fill=INK, width=9); d.ellipse([*P([(326, 360)])[0], *P([(340, 374)])[0]], fill=INK); d.line(P([(312, 382), (338, 384)]), fill=DK, width=5) # no glasses
d.polygon(P([(310, 432), (344, 420), (372, 432), (366, 452), (336, 446), (312, 458)]), fill=(150, 146, 132)); d.line(P([(310, 458), (336, 446), (366, 452)]), fill=INK, width=5) # a grey moustache
d.polygon(P([(180, 486), (268, 548), (330, 560), (334, 606), (372, 700), (346, 762), (246, 640)]), fill=KH); d.polygon(P([(284, 552), (330, 560), (334, 606), (372, 700), (346, 762), (318, 700)]), fill=SH); d.line(P([(276, 552), (300, 640), (344, 752)]), fill=INK, width=8); d.line(P([(180, 486), (268, 548), (330, 560)]), fill=INK, width=9)
for x, y in ((302, 610), (322, 668)): d.ellipse([*P([(x, y)])[0], *P([(x + 9, y + 9)])[0]], fill=(200, 164, 90))
im.paste(big.resize(c.size, Image.LANCZOS), (x0, y0)); im.save(sys.argv[2])

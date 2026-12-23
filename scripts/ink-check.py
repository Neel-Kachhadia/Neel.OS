"""The ink-style and jury-review look at a picture: python scripts/ink-check.py out.jpg picture [picture...]
Per picture, a row: the picture, 160 px wide, three values, blurred (where does the eye land). Prints how much of it is dark, light and
brown-olive mid-tone. For reference, measured inside the panel: the comic film's page 1 reads dark 22 %, light 8 %, brown mid 16 %; InferScale's room 20 / 25 / 33 %."""
import sys, numpy as np
from PIL import Image, ImageOps, ImageFilter
out, names = sys.argv[1], sys.argv[2:]; H = 300; rows = []
for n in names:
    im = Image.open(n).convert('RGB'); w = round(im.width * H / im.height); s = im.resize((w, H), Image.LANCZOS); tw = 160 if im.width > im.height else 74
    row = [s, im.resize((tw, round(tw * im.height / im.width)), Image.LANCZOS).resize((w, H), 0), ImageOps.posterize(s.convert('L'), 2).convert('RGB'), s.filter(ImageFilter.GaussianBlur(14))]
    a = np.asarray(im)[..., :3].reshape(-1, 3) / 255; l = a @ [.2126, .7152, .0722]; brown = (a[:, 0] > a[:, 2] + .12) & (l > .2) & (l < .5)
    print(f'{n}: dark {(l < .2).mean():.0%}  light {(l > .6).mean():.0%}  brown mid {brown.mean():.0%}')
    r = Image.new('RGB', (sum(i.width for i in row) + 30, H)); x = 0
    for i in row: r.paste(i, (x, 0)); x += i.width + 10
    rows.append(r)
sheet = Image.new('RGB', (max(r.width for r in rows), len(rows) * (H + 10)))
for k, r in enumerate(rows): sheet.paste(r, (0, k * (H + 10)))
sheet.save(out, quality=88)

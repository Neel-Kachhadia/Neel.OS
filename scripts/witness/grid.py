# a close look with a pixel grid, for placing eyes and landmarks by hand:  python scripts/witness/grid.py out.png scale file x0 y0 x1 y1 [file ...]
import sys
from PIL import Image, ImageDraw
out, k = sys.argv[1], float(sys.argv[2]); a = sys.argv[3:]; ims = []; st = 5 if k >= 7 else 20
for i in range(0, len(a), 5):
    b = [int(v) for v in a[i + 1:i + 5]]; im = Image.open(a[i]).convert('RGB').crop(b); im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS); d = ImageDraw.Draw(im)
    for x in range((b[0] // st + 1) * st, b[2], st): d.line([((x - b[0]) * k, 0), ((x - b[0]) * k, im.height)], fill=(255, 255, 255) if x % (st * 4) == 0 else (90, 170, 230)); x % (st * 2) or d.text(((x - b[0]) * k + 2, 1), str(x), fill='white', stroke_width=1, stroke_fill='black')
    for y in range((b[1] // st + 1) * st, b[3], st): d.line([(0, (y - b[1]) * k), (im.width, (y - b[1]) * k)], fill=(255, 255, 255) if y % (st * 4) == 0 else (90, 170, 230)); d.text((1, (y - b[1]) * k + 1), str(y), fill='white', stroke_width=1, stroke_fill='black')
    ims.append(im)
s = Image.new('RGB', (max(i.width for i in ims), sum(i.height + 6 for i in ims))); y = 0
for i in ims: s.paste(i, (0, y)); y += i.height + 6
s.save(out)

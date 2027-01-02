# Contact sheet: python scripts/sheet.py out.jpg <cell width> <columns> img [img ...]   (each cell is labelled with its file name)
import sys, os
from PIL import Image, ImageDraw, ImageFont
out, w, cols, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
ims = []
for f in files:
    i = Image.open(f).convert('RGB'); ims.append((os.path.basename(f), i.resize((w, round(i.height * w / i.width)))))
rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]; H = [max(i.height for _, i in r) + 22 for r in rows]
s = Image.new('RGB', (cols * (w + 8), sum(H)), 'white'); d = ImageDraw.Draw(s); font = ImageFont.load_default(15); y = 0
for r, h in zip(rows, H):
    for c, (n, i) in enumerate(r): d.text((c * (w + 8) + 4, y + 2), n, 'black', font=font); s.paste(i, (c * (w + 8), y + 22))
    y += h
s.save(out, quality=84); print(out, s.size)

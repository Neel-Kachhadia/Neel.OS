"""Cuts the book film's paintings (art/book-film/raw, kept out of git) into art/book-film/tex: eye.png (the white cut out, so the iris
moves behind the lids), props.png (one sheet: telegram, wad, iris, token, stamp, ruler, and the counted mark, drawn here), cloth.png.
`python scripts/book-art.py webp` instead packs the first picture and the stills that book-shots.mjs art took."""
import math, sys, glob, os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
if sys.argv[1:] == ['webp']:
    for f in glob.glob('art/book-film/raw/still-*.png') + ['art/book-film/raw/first.png']:
        im = Image.open(f).convert('RGB'); n = os.path.basename(f)[:-4]; im = im.resize((900, 900) if n == 'first' else (1080, 675) if 'wide' in n else (780, 1688), Image.LANCZOS); im.save(f'public/lab/book/{n}.webp', quality=78 if n == 'first' else 72, method=6); print(n, os.path.getsize(f'public/lab/book/{n}.webp')//1024, 'KB')
    sys.exit()
R, O = 'art/book-film/raw/', 'art/book-film/tex/'
os.makedirs(O, exist_ok=True)
im = Image.open(R + 'book-eye.png').convert('RGB'); a = np.asarray(im).astype(int)
pale = (a.min(2) > 150) & (a[..., 1] > a[..., 0] - 8)            # the paper colour (and its thin shadow) and nothing of the skin
lab = Image.fromarray((pale*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
seed = lab.copy(); ys, xs = np.where(np.asarray(lab) > 0); ImageDraw.floodfill(seed, (int(np.median(xs)), int(np.median(ys))), 128); hole = np.asarray(seed) == 128
soft = Image.fromarray(((~hole)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)); rgba = im.convert('RGBA'); col = np.asarray(rgba).copy(); col[hole] = (19, 35, 28, 0); rgba = Image.fromarray(col); rgba.putalpha(soft)
rgba.resize((1024, 684), Image.LANCZOS).save(O + 'eye.png'); y, x = np.where(hole); h, w = hole.shape
print('eye hole, fractions of the picture: x %.3f..%.3f y %.3f..%.3f' % (x.min()/w, x.max()/w, y.min()/h, y.max()/h), 'skin at the edges', [tuple(a[p]) for p in ((8, w//2), (h//2, w - 8), (h - 8, w//2))])
pr = np.asarray(Image.open(R + 'book-props.png').convert('RGB')).astype(float); H, W, _ = pr.shape
mag = np.minimum(pr[..., 0], pr[..., 2]) - pr[..., 1]; alpha = np.clip((190 - mag)/110, 0, 1)
un = pr.copy(); k = alpha[..., None]; un = np.where(k > .02, (pr - (1 - k)*np.array([255, 0, 255]))/np.maximum(k, .05), 0); spill = np.clip(np.minimum(un[..., 0], un[..., 2]) - un[..., 1] - 25, 0, None)*(alpha < .98); un[..., 0] -= spill; un[..., 2] -= spill
full = Image.fromarray(np.dstack([np.clip(un, 0, 255), alpha*255]).astype('uint8'), 'RGBA')
boxes = {'telegram': (0, 0, 460, 300), 'wad': (470, 0, 300, 300), 'iris': (0, 310, 330, 330), 'token': (340, 310, 330, 330), 'mark': (690, 310, 330, 330), 'stamp': (0, 660, 640, 360), 'ruler': (0, 0, 0, 0)}
sheet = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)); out = {}
for i, n in enumerate(['telegram', 'wad', 'iris', 'token', 'stamp', 'ruler']):
    c, r = i % 3, i // 3; cell = full.crop((W*c//3, H*r//2, W*(c+1)//3, H*(r+1)//2)); bb = Image.fromarray(((np.asarray(cell)[..., 3] > 40)*255).astype('uint8')).getbbox(); cell = cell.crop(bb)
    X, Y, w, h = boxes[n] if n != 'ruler' else (652, 700, 366, 110); s = min((w - 8)/cell.width, (h - 8)/cell.height); cell = cell.resize((round(cell.width*s), round(cell.height*s)), Image.LANCZOS)
    x, y = X + (w - cell.width)//2, Y + (h - cell.height)//2; sheet.paste(cell, (x, y)); out[n] = (x, y, cell.width, cell.height)
m = Image.new('L', (1320, 1320), 0); d = ImageDraw.Draw(m); c = 660   # the counted mark: a thick inked ring and a tick, a little dry at the edge
rng = np.random.default_rng(4)
pts = lambda r, a: [(c + (r + rng.uniform(-a, a))*math.cos(t), c + (r + rng.uniform(-a, a))*math.sin(t)) for t in np.linspace(0, 2*math.pi, 90, False)]
d.polygon(pts(600, 7), fill=255); d.polygon(pts(480, 7), fill=0); d.line([(400, 690), (590, 880), (950, 440)], fill=255, width=150, joint='curve')
for q in ((400, 690), (950, 440)): d.ellipse([q[0] - 75, q[1] - 75, q[0] + 75, q[1] + 75], fill=255)
m = m.resize((322, 322), Image.LANCZOS); ink = Image.new('RGBA', (322, 322), (19, 35, 28, 0)); ink.putalpha(m); sheet.paste(ink, (694, 314)); out['mark'] = (694, 314, 322, 322)
bleed = np.asarray(sheet).copy(); blur = np.asarray(sheet.filter(ImageFilter.GaussianBlur(0))); sheet.save(O + 'props.png'); print({k: tuple(v) for k, v in out.items()})
if os.path.exists(R + 'book-cloth.png'):
    cl = Image.open(R + 'book-cloth.png').convert('RGB'); w, h = cl.size; t = 2.0/2.7; cw = min(w, round(h*t)); ch = min(h, round(w/t)); cl.crop(((w - cw)//2, (h - ch)//2, (w + cw)//2, (h + ch)//2)).resize((760, 1024), Image.LANCZOS).save(O + 'cloth.png'); print('cloth', cl.size)

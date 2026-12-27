"""Cuts the book film's paintings (art/book-film/raw, kept out of git) into art/book-film/tex: eye.png (the white cut out, so the iris
moves behind the lids), props.png (one sheet: telegram, wad, iris, token, ruler, the stamp's side view, its arm, a paper clip, and the counted
mark, drawn here), cloth.png. Prints the stamp's outline for lib/book/cards.ts, which turns it on a lathe.
`python scripts/book-art.py webp` instead packs the first picture and the stills that book-shots.mjs art took."""
import math, sys, glob, os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
if sys.argv[1:] == ['webp']:
    for f in glob.glob('art/book-film/raw/still-*.png') + ['art/book-film/raw/first.png']:
        im = Image.open(f).convert('RGB'); n = os.path.basename(f)[:-4]; im = im.resize((900, 900) if n == 'first' else (1080, 675) if 'wide' in n else (780, 1688), Image.LANCZOS); im.save(f'public/lab/book/{n}.webp', quality=78 if n == 'first' else 72, method=6); print(n, os.path.getsize(f'public/lab/book/{n}.webp')//1024, 'KB')
    sys.exit()
R, O = 'art/book-film/raw/', 'art/book-film/tex/'
os.makedirs(O, exist_ok=True)
im = Image.open(R + 'book2-eye.png').convert('RGB'); a = np.asarray(im).astype(int)
pale = (a.min(2) > 150) & (a[..., 1] > a[..., 0] - 8)            # the paper colour (and its thin shadow) and nothing of the skin
lab = Image.fromarray((pale*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
seed = lab.copy(); ys, xs = np.where(np.asarray(lab) > 0); ImageDraw.floodfill(seed, (int(np.median(xs)), int(np.median(ys))), 128); hole = np.asarray(seed) == 128
soft = Image.fromarray(((~hole)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)); rgba = im.convert('RGBA'); col = np.asarray(rgba).copy(); col[hole] = (19, 35, 28, 0); rgba = Image.fromarray(col); rgba.putalpha(soft)
rgba.resize((1024, 684), Image.LANCZOS).save(O + 'eye.png'); y, x = np.where(hole); h, w = hole.shape
print('eye hole, fractions of the picture: x %.3f..%.3f y %.3f..%.3f' % (x.min()/w, x.max()/w, y.min()/h, y.max()/h), 'skin at the edges', [tuple(a[p]) for p in ((8, w//2), (h//2, w - 8), (h - 8, w//2))])
pr = np.asarray(Image.open(R + 'book-props.png').convert('RGB')).astype(float); H, W, _ = pr.shape
mag = np.minimum(pr[..., 0], pr[..., 2]) - pr[..., 1]; alpha = np.clip((190 - mag)/110, 0, 1)
def lift(px, al, key):
    """takes the key colour out of the soft edge. Nothing painted here has more blue than green, or a purple tint: what is left of either is the key"""
    k = al[..., None]; un = np.where(k > .02, (px - (1 - k)*np.array(key))/np.maximum(k, .05), 0); un = np.clip(un, 0, 255)
    un[..., 2] = np.minimum(un[..., 2], un[..., 1] + 6); red = un[..., 0] > 2.2*un[..., 1] + 30; soft = (al < .995) & ~red; un[..., 0] = np.where(soft & (un[..., 1] < 70), np.minimum(un[..., 0], un[..., 1] + 14), un[..., 0])
    return Image.fromarray(np.dstack([un, al*255]).astype('uint8'), 'RGBA')
def shrink(im, by):
    """the outer pixels are mostly key: the edge moves in by that many"""
    r, g, b_, al = im.split(); return Image.merge('RGBA', (r, g, b_, al.filter(ImageFilter.MinFilter(2*by + 1)).filter(ImageFilter.GaussianBlur(.8))))
full = shrink(lift(pr, alpha, (255, 0, 255)), 1)
st = np.asarray(Image.open(R + 'book2-stamp.png').convert('RGB')).astype(float); blue = st[..., 2] - np.maximum(st[..., 0], st[..., 1]); st = shrink(lift(st, np.clip((190 - blue)/130, 0, 1), (0, 0, 255)), 1)
def tight(cell): return cell.crop(Image.fromarray(((np.asarray(cell)[..., 3] > 40)*255).astype('uint8')).getbbox())
cells = {n: tight(full.crop((W*(i % 3)//3, H*(i//3)//2, W*(i % 3 + 1)//3, H*(i//3 + 1)//2))) for i, n in enumerate(['telegram', 'wad', 'iris', 'token', '', 'ruler']) if n}
w3 = st.width; cells |= {'stamp': tight(st.crop((0, 0, int(w3*.29), st.height))), 'arm': tight(st.crop((int(w3*.29), 0, int(w3*.7), st.height))), 'clip': tight(st.crop((int(w3*.7), 0, w3, st.height)))}
boxes = {'telegram': (0, 0, 460, 300), 'wad': (470, 0, 300, 300), 'clip': (786, 0, 230, 300), 'iris': (0, 310, 330, 330), 'token': (340, 310, 330, 330), 'mark': (690, 310, 330, 330), 'stamp': (0, 656, 300, 364), 'arm': (320, 660, 320, 130), 'ruler': (652, 700, 366, 110)}
sheet = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)); out = {}
for n, cell in cells.items():
    X, Y, w, h = boxes[n]; s = min((w - 8)/cell.width, (h - 8)/cell.height); cell = cell.resize((round(cell.width*s), round(cell.height*s)), Image.LANCZOS)
    x, y = X + (w - cell.width)//2, Y + (h - cell.height)//2; sheet.paste(cell, (x, y)); out[n] = (x, y, cell.width, cell.height)
q = np.asarray(sheet)[..., 3]; x, y, w, h = out['stamp']; row = lambda f: np.where(q[min(y + h - 1, y + round(f*(h - 1))), x:x + w] > 128)[0]
print('stamp outline [half width, height from the foot], in widths:', [[float(round((r.max() - r.min() + 1)/2/w, 3)), float(round((1 - f)*h/w, 3))] for f in np.linspace(.004, .996, 40) if len(r := row(f))])
m = Image.new('L', (1320, 1320), 0); d = ImageDraw.Draw(m); c = 660   # the counted mark: a thick inked ring and a tick, a little dry at the edge
rng = np.random.default_rng(4)
pts = lambda r, a: [(c + (r + rng.uniform(-a, a))*math.cos(t), c + (r + rng.uniform(-a, a))*math.sin(t)) for t in np.linspace(0, 2*math.pi, 90, False)]
d.polygon(pts(600, 7), fill=255); d.polygon(pts(480, 7), fill=0); d.line([(400, 690), (590, 880), (950, 440)], fill=255, width=150, joint='curve')
for q in ((400, 690), (950, 440)): d.ellipse([q[0] - 75, q[1] - 75, q[0] + 75, q[1] + 75], fill=255)
m = m.resize((322, 322), Image.LANCZOS); ink = Image.new('RGBA', (322, 322), (240, 236, 210, 0)); ink.putalpha(m); sheet.paste(ink, (694, 314)); out['mark'] = (694, 314, 322, 322)
# under the soft edges and in the smaller copies of the picture the empty pixels count too: they take the colour of their neighbour
px = np.asarray(sheet).copy(); known = px[..., 3] > 200; col = np.where(known[..., None], px[..., :3], 0).astype(float)
for _ in range(14):
    n = np.zeros(known.shape); c2 = np.zeros(col.shape)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): k = np.roll(known, (dy, dx), (0, 1)); n += k; c2 += np.roll(col, (dy, dx), (0, 1))*k[..., None]
    new = ~known & (n > 0); col[new] = c2[new]/n[new][:, None]; known |= new
col[~known] = (19, 35, 28); px[..., :3] = col; Image.fromarray(px).save(O + 'props.png'); print({k: tuple(v) for k, v in out.items()})
if os.path.exists(R + 'book-cloth.png'):
    cl = Image.open(R + 'book-cloth.png').convert('RGB'); w, h = cl.size; t = 2.0/2.7; cw = min(w, round(h*t)); ch = min(h, round(w/t)); cl.crop(((w - cw)//2, (h - ch)//2, (w + cw)//2, (h + ch)//2)).resize((760, 1024), Image.LANCZOS).save(O + 'cloth.png'); print('cloth', cl.size)

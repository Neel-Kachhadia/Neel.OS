"""Round 3: cuts the painted sheets (art/book-film/raw/r3-*.png, flat green behind, kept out of git) into loose layers in art/book-film/raw/cut.
Green is taken out of the soft edge, the edge moves in by a pixel, and the empty pixels take their neighbour's colour, so no line shows
when a layer is drawn small. `python scripts/book-cut.py <sheet.png> name,name,...` (names in reading order; '-' leaves one out)"""
import sys, os, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
OUT = 'art/book-film/raw/cut/'

def key(im, shrink=1):
    a = np.asarray(im.convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    over = g - np.maximum(r, b)                                   # how much of the screen is in a pixel
    al = 1 - np.clip((over - 12) / 150, 0, 1)
    k = al[..., None]; un = np.where(k > .03, (a - (1 - k) * np.array([0, 255, 0])) / np.maximum(k, .06), 0).clip(0, 255)
    un[..., 1] = np.minimum(un[..., 1], np.maximum(un[..., 0], un[..., 2]) + 4)  # nothing painted here is greener than it is red or blue
    A = Image.fromarray((al * 255).astype('uint8'))
    if shrink: A = A.filter(ImageFilter.MinFilter(2 * shrink + 1)).filter(ImageFilter.GaussianBlur(.7))
    return bleed(un, np.asarray(A))

def bleed(rgb, al, n=24):
    known = al > 235; idx = nd.distance_transform_edt(~known, return_distances=False, return_indices=True)
    near = nd.distance_transform_edt(~known) <= n; col = rgb[idx[0], idx[1]]; col[~near] = rgb[known].mean(0) if known.any() else 0
    return Image.fromarray(np.dstack([col, al]).astype('uint8'), 'RGBA')

def parts(im, least=900):
    """every separate thing, in reading order (rows, then left to right)"""
    al = np.asarray(im)[..., 3] > 60; lab, n = nd.label(nd.binary_dilation(al, iterations=7)); out = []
    for i, s in enumerate(nd.find_objects(lab), 1):
        if (al[s] & (lab[s] == i)).sum() < least: continue
        o = [j for j, q in enumerate(nd.find_objects(lab), 1) if q[0].start >= s[0].start and q[0].stop <= s[0].stop and q[1].start >= s[1].start and q[1].stop <= s[1].stop]
        if any(j != i and q[0].start <= s[0].start and q[0].stop >= s[0].stop and q[1].start <= s[1].start and q[1].stop >= s[1].stop for j, q in enumerate(nd.find_objects(lab), 1)): continue  # it lies inside another thing's box and belongs to it
        a = np.asarray(im).copy(); a[..., 3][~np.isin(lab, o)] = 0; ys, xs = np.where(a[..., 3] > 8); out.append((ys.min(), xs.min(), ys.max() + 1, xs.max() + 1, a))
    H = im.height; rows = []
    for p in sorted(out, key=lambda p: (p[0] + p[2]) / 2):
        c = (p[0] + p[2]) / 2
        if rows and c - rows[-1][0] < H * .16: rows[-1][1].append(p)
        else: rows.append([c, [p]])
    return [q for _, r in rows for q in sorted(r, key=lambda p: p[1])]

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); im = key(Image.open(sys.argv[1])); ps = parts(im); names = sys.argv[2].split(',')
    print(len(ps), 'things for', len(names), 'names')
    for n, (y0, x0, y1, x1, a) in zip(names, ps):
        if n == '-': continue
        p = 3; c = Image.fromarray(a).crop((x0 - p, y0 - p, x1 + p, y1 + p)); c.save(f'{OUT}{n}.png'); print(n, c.size, 'at', (int(x0), int(y0)))

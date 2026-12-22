"""Ink kit for the opening film's placeholder art (scripts/film-art.py): flat inks, brush-cut edges, Ben-Day dots and hatching, as SVG.
Every shape is generated from a seed, so the same script always writes the same files."""
import math, random
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

INK, DEEP, TEAL, SKY, CEL, PAPER = '#13231C', '#16353A', '#1F4B55', '#3E7A80', '#C3D1BC', '#D5DFCE'
BRASS, LIT, LAMP, OX, DUSK, GREEN = '#A9853F', '#D9C48B', '#F4DFA0', '#7B1F24', '#B56A40', '#175C39'
R = random.Random(7)
n1 = lambda v: ('%.1f' % v).rstrip('0').rstrip('.') if '.' in '%.1f' % v else '%.1f' % v
def d_of(pts, close=True):
    out = 'M' + ' '.join(f'{n1(x)} {n1(y)}' for x, y in pts[:1]); px, py = pts[0]
    for x, y in pts[1:]: out += f'L{n1(x)} {n1(y)}'
    return out + ('Z' if close else '')

def cut(pts, j=1.6, seg=70, close=True):
    """A polygon as if cut by a brush: long edges broken up, each point nudged."""
    out = []; m = len(pts)
    for i in range(m if close else m - 1):
        (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % m]; L = math.hypot(x1 - x0, y1 - y0); k = max(1, int(L / seg)); nx, ny = -(y1 - y0) / (L or 1), (x1 - x0) / (L or 1)
        for s in range(k):
            t = (s + (R.uniform(-.25, .25) if s else 0)) / k; o = R.uniform(-j, j) if s else R.uniform(-j, j) * .4
            out.append((x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o))
    if not close: out.append(pts[-1])
    return out

def smooth(pts, n=8, close=False):
    """Catmull-Rom through the points."""
    P = pts[:]; out = []; m = len(P)
    g = (lambda i: P[i % m]) if close else (lambda i: P[max(0, min(m - 1, i))])
    for i in range(m if close else m - 1):
        a, b, c, e = g(i - 1), g(i), g(i + 1), g(i + 2)
        for s in range(n):
            t = s / n; q = lambda k: .5 * ((2 * b[k]) + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (-a[k] + 3 * b[k] - 3 * c[k] + e[k]) * t ** 3)
            out.append((q(0), q(1)))
    if not close: out.append(P[-1])
    return out

def brush(pts, w, taper=(0.15, 0.15), j=.12):
    """A stroke with a brush's swell: thin at its ends, uneven along it."""
    L = [0.0]
    for a, b in zip(pts, pts[1:]): L.append(L[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    T = L[-1] or 1; l, r = [], []
    for i, p in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]; D = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; nx, ny = -(b[1] - a[1]) / D, (b[0] - a[0]) / D; t = L[i] / T
        k = min(1, (t / taper[0]) if taper[0] else 1, ((1 - t) / taper[1]) if taper[1] else 1); h = w / 2 * (.18 + .82 * math.sqrt(max(0, k))) * (1 + R.uniform(-j, j))
        l.append((p[0] + nx * h, p[1] + ny * h)); r.append((p[0] - nx * h, p[1] - ny * h))
    return l + r[::-1]

def line(a, b, w, taper=(.12, .12), j=.15, wob=.8):
    k = max(2, int(math.hypot(b[0] - a[0], b[1] - a[1]) / 80)); return brush([(a[0] + (b[0] - a[0]) * i / k + (R.uniform(-wob, wob) if 0 < i < k else 0), a[1] + (b[1] - a[1]) * i / k + (R.uniform(-wob, wob) if 0 < i < k else 0)) for i in range(k + 1)], w, taper, j)

class Art:
    """One layer: W x H units plus a bleed of 8% all round (the film's layers move)."""
    def __init__(s, W=1440, H=900, bleed=.08): s.W, s.H, s.B, s.defs, s.body, s.n = W, H, bleed, [], [], 0; s._pat = {}
    def add(s, x): s.body.append(x); return s
    def fill(s, pts, c, j=1.6, seg=46, o=None, curve=False):
        s.add(f'<path fill="{c}"' + (f' opacity="{o}"' if o else '') + f' d="{d_of(smooth(pts, 7, True) if curve else cut(pts, j, seg) if j else pts)}"/>'); return s
    def many(s, polys, c, o=None): s.add(f'<path fill="{c}"' + (f' opacity="{o}"' if o else '') + ' d="' + ''.join(d_of(p) for p in polys) + '"/>'); return s
    def rules(s, segs, c, w):
        """Plain ruled strokes (roof tiles, railings): many at once, a few bytes each."""
        s.add(f'<path fill="none" stroke="{c}" stroke-width="{n1(w)}" d="' + ''.join(f'M{n1(a[0])} {n1(a[1])}L{n1(b[0])} {n1(b[1])}' for a, b in segs) + '"/>'); return s
    def pat(s, kind, c, gap, size, ang):
        k = (kind, c, gap, size, ang)
        if k not in s._pat:
            i = 'p%d' % len(s._pat); s._pat[k] = i
            inner = f'<circle cx="{gap/2}" cy="{gap/2}" r="{size}" fill="{c}"/>' if kind == 'dot' else f'<path d="M0 {gap/2}H{gap*9}" stroke="{c}" stroke-width="{size}"/>'
            w = gap if kind == 'dot' else gap * 9
            s.defs.append(f'<pattern id="{i}" width="{w}" height="{gap}" patternUnits="userSpaceOnUse" patternTransform="rotate({ang})">{inner}</pattern>')
        return f'url(#{s._pat[k]})'
    def dots(s, pts, c, gap=8, size=2.4, ang=30, **k): return s.fill(pts, s.pat('dot', c, gap, size, ang), k.pop('j', 0), **k)
    def hatch(s, pts, c, gap=7, size=1.6, ang=-35, **k): return s.fill(pts, s.pat('line', c, gap, size, ang), k.pop('j', 0), **k)
    def fade_dots(s, box, c, gap=9, lo=.6, hi=4.2, ang=30, bands=9, up=True):
        """Ben-Day shading: rows of dots growing across a box, top to bottom (or the other way)."""
        x, y, w, h = box; a = math.radians(ang); ca, sa = math.cos(a), math.sin(a); by = [[] for _ in range(bands)]; N = int(math.hypot(w, h) / gap) + 2; cx, cy = x + w / 2, y + h / 2
        for i in range(-N, N):
            for k in range(-N, N):
                px, py = cx + (i * ca - k * sa) * gap, cy + (i * sa + k * ca) * gap
                if x <= px <= x + w and y <= py <= y + h: t = (py - y) / h; t = t if up else 1 - t; by[min(bands - 1, int(t * bands))].append((px, py))
        for b, ps in enumerate(by):
            if ps: s.add(f'<path stroke="{c}" stroke-linecap="round" stroke-width="{n1((lo + (hi - lo) * b / (bands - 1)) * 2)}" d="' + ''.join(f'M{px:.0f} {py:.0f}h0' for px, py in ps) + '"/>')
        return s
    def clip(s, pts):
        i = 'c%d' % s.n; s.n += 1; s.defs.append(f'<clipPath id="{i}"><path d="{d_of(pts)}"/></clipPath>'); return i
    def about(s, x, y, k, dx=0, dy=0):
        """Everything drawn so far, scaled by k about (x, y) and moved."""
        s.body = [f'<g transform="translate({n1(x * (1 - k) + dx)} {n1(y * (1 - k) + dy)}) scale({k})">'] + s.body + ['</g>']; return s
    def save(s, name, box=None):
        """box = (x, y, w, h): only that part of the art (a small moving piece; content film.json gives the same box)."""
        bx, by = s.W * s.B, s.H * s.B; vb = box or (-bx, -by, s.W + 2 * bx, s.H + 2 * by)
        with open(f'public/film/{name}.svg', 'w', encoding='utf8', newline='\n') as f:
            f.write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{n1(vb[2])}" height="{n1(vb[3])}" viewBox="{" ".join(n1(v) for v in vb)}">' + (f'<defs>{"".join(s.defs)}</defs>' if s.defs else '') + ''.join(s.body) + '</svg>')

FONTS = {}
def text(t, font, size, x, y, anchor='start', rot=0, track=0):
    """A line of lettering as one path (the site's own fonts, OFL)."""
    if font not in FONTS: f = TTFont(f'public/fonts/{font}.woff2'); FONTS[font] = (f, f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm)
    f, gs, cm, u = FONTS[font]; k = size / u; adv = [gs[cm[ord(c)]].width * k + track for c in t]; w = sum(adv) - track; X = x - (w / 2 if anchor == 'middle' else w if anchor == 'end' else 0); ca, sa = math.cos(math.radians(rot)), math.sin(math.radians(rot)); out = ''
    for c, a in zip(t, adv):
        dx, dy = X - x, 0; ox, oy = x + dx * ca - dy * sa, y + dx * sa + dy * ca; p = SVGPathPen(gs, ntos=lambda v: n1(v)); gs[cm[ord(c)]].draw(TransformPen(p, (k * ca, k * sa, k * sa, -k * ca, ox, oy))); out += p.getCommands(); X += a
    return out

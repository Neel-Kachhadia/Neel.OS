"""The opening film's art, "How the Investigator began" (placeholders until Neel's final art): writes public/film/<panel>-<layer>.svg.
Run from the repo root: python scripts/film-art.py [names...]. Any layer can be replaced by a picture: put the file in public/film
and name it in content/film.json. The Investigator is only ever a silhouette, a shadow, or a hat and a lamp."""
import math, sys
sys.path.insert(0, 'scripts')
from film_kit import *
from film_kit import R
import film_kit as K

# ---------- him: hat, collar, coat ----------
def fedora(cx, cy, s, flip=1):
    """A fedora from behind and a little to one side; (cx, cy) is where the brim sits, s = the brim's width."""
    p = lambda u, v: (cx + u * s * flip, cy + v * s)
    crown = [p(-.27, .01), p(-.285, -.12), p(-.26, -.27), p(-.19, -.345), p(-.09, -.335), p(0, -.30), p(.09, -.34), p(.19, -.35), p(.255, -.27), p(.275, -.12), p(.265, .01)]
    brim = [p(-.52, .035), p(-.42, -.035), p(-.25, -.055), p(0, -.045), p(.25, -.055), p(.40, -.02), p(.50, .055), p(.44, .085), p(.25, .06), p(0, .085), p(-.25, .09), p(-.44, .085)]
    band = smooth([p(-.281, -.125), p(-.14, -.098), p(0, -.09), p(.14, -.1), p(.272, -.125)], 6) + smooth([p(.268, -.035), p(.14, -.026), p(0, -.02), p(-.14, -.024), p(-.277, -.035)], 6)
    return crown, brim, band
def coat(cx, cy, s, h):
    """Shoulders and a turned-up collar below the brim, from behind, down to cy + h."""
    p = lambda u, v: (cx + u * s, cy + v * s)
    return [p(-.20, .02), p(-.25, .12), p(-.27, .27), p(-.42, .33), p(-.66, .42), p(-.80, .58), p(-.87, .85), p(-.90, 1.2), (cx - .92 * s, cy + h), (cx + .92 * s, cy + h), p(.90, 1.2), p(.87, .85), p(.80, .58), p(.66, .42), p(.42, .33), p(.27, .27), p(.25, .12), p(.20, .02)]
def him(a, cx, cy, s, h, rim=None, side=-1, base=INK):
    c = coat(cx, cy, s, h); a.fill(c, base, 0, curve=False)
    a.fill(smooth(c[:9], 6) + smooth(c[9:], 6), base, 0)
    crown, brim, band = fedora(cx, cy, s)
    a.fill([(cx - .2 * s, cy), (cx + .2 * s, cy), (cx + .22 * s, cy + .2 * s), (cx - .22 * s, cy + .2 * s)], base, 0)
    for q in (crown, brim): a.fill(q, base, 0, curve=True)
    if rim: a.fill(band, OX, 0)
    if rim: # the light at his edge: one brushed line down a side, the hat's crown and brim, the shoulder, the coat
        E = (lambda q: q) if side < 0 else (lambda q: [(2 * cx - x, y) for x, y in q])
        a.many([brush(smooth(E(q), 6), w, (.3, .3)) for q, w in [(crown[:5], s * .022), (brim[:3][::-1], s * .02), (c[2:8], s * .03), ([c[7], c[8]], s * .022), (c[1:3], s * .016)]], rim)
        # the coat's centre seam and folds, barely there
    a.many([brush(smooth([(cx + .02 * s, cy + .36 * s), (cx + .0 * s, cy + .8 * s), (cx + .03 * s, cy + h)], 6), s * .012), brush(smooth([(cx - .42 * s, cy + .5 * s), (cx - .5 * s, cy + .9 * s), (cx - .46 * s, cy + h)], 6), s * .01), brush(smooth([(cx + .44 * s, cy + .5 * s), (cx + .52 * s, cy + .95 * s), (cx + .5 * s, cy + h)], 6), s * .01)], TEAL, .8)
    return c

# ---------- 1: Bombay at dusk: the bay, the domes, one street of light ----------
CAM, LOOK, FOV = (-9, -62, 88), (1, 214, 0), 930
def cam():
    d = [LOOK[i] - CAM[i] for i in range(3)]; L = math.hypot(*d); f = [v / L for v in d]; r = [f[1], -f[0], 0]; m = math.hypot(*r); r = [v / m for v in r]
    return f, r, [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
F, RT, UP = cam()
def P3(x, y, z=0):
    v = (x - CAM[0], y - CAM[1], z - CAM[2]); dot = lambda a: sum(i * k for i, k in zip(v, a)); d = max(4, dot(F)); return (720 + dot(RT) * FOV / d, 470 - dot(UP) * FOV / d)
def px(x, y): # px per world unit there
    v = (x - CAM[0], y - CAM[1], -CAM[2]); return FOV / max(4, sum(i * k for i, k in zip(v, F)))
SW = 8.5 # half the street
def bend(y): return 5.5 * math.sin(y / 92) # the street's slow curve
SHORE = smooth([(-250, 96), (-150, 120), (-96, 158), (-72, 214), (-74, 286), (-104, 372), (-170, 470), (-285, 566), (-450, 640), (-640, 660)], 10) # Back Bay, round to the hill
def at_sea(x, y):
    """Left of the bay's shore, or past the island's far edge."""
    if y > 650: return True
    for (x0, y0), (x1, y1) in zip(SHORE, SHORE[1:]):
        if min(y0, y1) <= y <= max(y0, y1) and y1 != y0: return x < x0 + (x1 - x0) * (y - y0) / (y1 - y0) + 5
    return False
def off_road(x, y, o): # a point o units inland of the shore line
    i = min(range(len(SHORE)), key=lambda k: (SHORE[k][0] - x) ** 2 + (SHORE[k][1] - y) ** 2); a, b = SHORE[max(0, i - 1)], SHORE[min(len(SHORE) - 1, i + 1)]; D = math.hypot(b[0] - a[0], b[1] - a[1]); return (x + (b[1] - a[1]) / D * o, y - (b[0] - a[0]) / D * o)
AVE = [(-7, 118), (-30, 146), (-52, 176), (-70, 204)] # the avenue down to the bay
def near_ave(x, y, w): return any((x - (ax + (bx - ax) * t)) ** 2 + (y - (ay + (by - ay) * t)) ** 2 < w * w for (ax, ay), (bx, by) in zip(AVE, AVE[1:]) for t in (0, .25, .5, .75, 1))
STONE, STONE2, SHADE, TILE, TILE2 = '#D0AE6C', '#B99552', '#7F6536', '#7C3A33', '#64302E'

def arch(x, z, w, h): # a pointed window
    return [(x - w / 2, z), (x - w / 2, z + h * .6), (x - w * .3, z + h * .84), (x, z + h), (x + w * .3, z + h * .84), (x + w / 2, z + h * .6), (x + w / 2, z)]
def dome(x, z, r, h): return [(x + r * math.cos(t) * (1.06 if math.sin(t) < .5 else 1), z + h * math.sin(t) ** .86) for t in [i * math.pi / 16 for i in range(17)]]
class Stand:
    """A building drawn upright at a place in the city (x right, z up, in world units), lit from the right, in shade on its left."""
    def __init__(s, a, wx, wy, k=1): s.a, (s.X, s.Y), s.u = a, P3(wx, wy), px(wx, wy) * k
    def p(s, q): return [(s.X + x * s.u, s.Y - z * s.u) for x, z in q]
    def fill(s, q, c, j=.5): s.a.fill(s.p(q), c, j); return s
    def many(s, qs, c): s.a.many([s.p(q) for q in qs], c); return s
    def edge(s, q, w, c=INK, shut=False): P = s.p(q + q[:1] if shut else q); s.a.many([line(a, b, w, (0, 0)) for a, b in zip(P, P[1:])], c); return s
    def wall(s, x0, x1, z0, z1, sh=.36):
        s.fill([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], STONE); m = x0 + (x1 - x0) * sh; q = [(x0, z0), (m, z0), (m, z1), (x0, z1)]; s.fill(q, STONE2, 0); s.a.hatch(s.p(q), SHADE, 6, 2, 68); s.edge([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], 2.2, INK, True); return s
    def cap(s, x, z, r, h, c=OX): # a pointed roof on a turret
        q = [(x - r, z), (x, z + h), (x + r, z)]; s.fill(q, c, 0).fill([(x - r, z), (x, z + h), (x - r * .1, z)], INK if c != INK else c, 0).edge(q, 1.8, INK, True).edge([(x, z + h), (x, z + h * 1.35)], 2); return s
    def cupola(s, x, z, r, h, c=SKY):
        s.fill(dome(x, z, r, h), c, 0); s.fill([(x, z), *[(a * 1 + 0, b) for a, b in dome(x, z, r, h) if a <= x]][::-1], TEAL, 0)
        P = [s.p([(x + r * k * math.sin(t), z + h * math.cos(t) ** .86) for t in [i * math.pi / 2 / 8 for i in range(9)]]) for k in (-.62, -.22, .24, .64)]; s.a.many([brush(q, 1.9, (0, 0)) for q in P], INK)
        s.edge(dome(x, z, r, h), 2, INK).fill([(x - r * .16, z + h * .97), (x + r * .16, z + h * .97), (x + r * .13, z + h * 1.18), (x - r * .13, z + h * 1.18)], STONE, 0).edge([(x, z + h * 1.16), (x, z + h * 1.55)], 2.2); return s

def terminus(a, wx, wy, k): # a Gothic railway terminus: arcades, gables, corner turrets, the great ribbed dome
    s = Stand(a, wx, wy, k); s.wall(-30, 30, 0, 11).wall(-30, -20, 0, 15).wall(20, 30, 0, 15).wall(-8, 8, 0, 19)
    s.many([arch(-18 + i * 2.6, 1, 1.5, 3.6) for i in range(4)] + [arch(10 + i * 2.6, 1, 1.5, 3.6) for i in range(4)] + [arch(-18 + i * 2.6, 6, 1.3, 3.4) for i in range(4)] + [arch(-5 + i * 3.3, 1, 2, 5) for i in range(4)] + [arch(-27 + i * 3, 8, 1.4, 4) for i in range(2)], INK)
    s.many([arch(10 + i * 2.6, 6, 1.3, 3.4) for i in range(4)] + [arch(23.6 + i * 3, 8, 1.4, 4) for i in range(2)] + [arch(-3.4 + i * 3.4, 9, 1.8, 6) for i in range(3)], LAMP)
    for x in (-14, 14): s.fill([(x - 4, 11), (x, 17), (x + 4, 11)], STONE, 0).edge([(x - 4, 11), (x, 17), (x + 4, 11)], 2)
    for x in (-30, -20, 20, 30): s.fill([(x - 1.4, 11), (x + 1.4, 11), (x + 1.4, 18), (x - 1.4, 18)], STONE2, 0).edge([(x - 1.4, 11), (x + 1.4, 11), (x + 1.4, 18), (x - 1.4, 18)], 1.6, INK, True).cap(x, 18, 2, 6)
    s.wall(-6, 6, 19, 24, .4).many([arch(-4 + i * 2.7, 19.6, 1.4, 3.4) for i in range(4)], LAMP); s.cupola(0, 24, 6.4, 10)
    for x in (-8, 8): s.fill([(x - 1.3, 19), (x + 1.3, 19), (x + 1.3, 25), (x - 1.3, 25)], STONE2, 0).edge([(x - 1.3, 19), (x + 1.3, 19), (x + 1.3, 25), (x - 1.3, 25)], 1.6, INK, True).cap(x, 25, 1.9, 5)
def clock_tower(a, wx, wy, k): # the university's tower: buttressed, tiered, a lit face, a crown of pinnacles
    s = Stand(a, wx, wy, k); s.wall(-15, 15, 0, 9).many([arch(-13 + i * 3.7, 1, 2, 6) for i in range(8)], INK); s.fill([(-15, 9), (-11, 14), (11, 14), (15, 9)], TILE, 0).edge([(-15, 9), (-11, 14), (11, 14), (15, 9)], 2, INK, True)
    s.wall(-5, 5, 0, 34).many([[(x - .5, 0), (x + .5, 0), (x + .4, 36), (x - .4, 36)] for x in (-5, 5)], SHADE).many([arch(x, 15, 1.7, 7) for x in (-2, 2)], LAMP).edge([(-5.6, 25), (5.6, 25)], 3).edge([(-5.8, 34), (5.8, 34)], 3.4)
    c, r = (0, 29.6), 3.5; ring = lambda r: [(c[0] + r * math.cos(i * math.pi / 14), c[1] + r * math.sin(i * math.pi / 14)) for i in range(28)]
    s.fill(ring(r + .7), INK, 0).fill(ring(r), PAPER, 0).edge([c, (c[0] + .3, c[1] + 2.7)], 2.8).edge([c, (c[0] + 1.9, c[1] - .7)], 3.4)
    s.wall(-4, 4, 34, 42, .4).many([arch(x, 35, 1.7, 5.6) for x in (-1.9, 1.9)], INK)
    for x in (-5, 5): s.cap(x, 34, 1.1, 7)
    s.fill([(-4.4, 42), (-2.6, 47), (0, 56), (2.6, 47), (4.4, 42)], OX, 0).fill([(-4.4, 42), (-2.6, 47), (0, 56), (-.6, 42)], '#4F1217', 0).edge([(-4.4, 42), (-2.6, 47), (0, 56), (2.6, 47), (4.4, 42)], 2.2, INK, True).edge([(0, 56), (0, 60)], 2.2)
def domes(a, wx, wy, k): # an office of the Raj: one great dome, two small
    s = Stand(a, wx, wy, k); s.wall(-20, 20, 0, 12).many([arch(-17.5 + i * 3.2, 1.4, 1.7, 4) for i in range(12)], INK).many([arch(-17.5 + i * 3.2, 7, 1.5, 3.4) for i in range(12) if i % 3], LAMP).edge([(-21, 12), (21, 12)], 3)
    s.wall(-6, 6, 12, 18).many([arch(-4 + i * 2.7, 12.6, 1.4, 4) for i in range(4)], LAMP); s.cupola(0, 18, 7, 11)
    for x in (-17, 17): s.wall(x - 3, x + 3, 12, 15.5); s.cupola(x, 15.5, 3.3, 5.4)

def city():
    sky = Art(); B = [(-120, -80), (1560, -80), (1560, 420), (-120, 420)]; hz = P3(0, 4000)[1]
    sky.fill(B, TEAL, 0).fade_dots((-120, -80, 1680, hz + 90), SKY, 12, .6, 6)
    # the low sun on the water's edge, its band cut in strips, long clouds
    for y, h, c in [(hz - 58, 70, DUSK), (hz - 26, 40, '#C98A55'), (hz - 92, 11, DUSK), (hz - 116, 5, DUSK)]: sky.fill([(-120, y), (1560, y - 5), (1560, y + h), (-120, y + h)], c, 2.6, 120)
    sx = 330; sky.fill([(sx + 46 * math.cos(math.pi + i * math.pi / 14), hz + 4 + 46 * math.sin(math.pi + i * math.pi / 14)) for i in range(15)], LAMP, 0)
    for x0, x1, y, w in [(-120, 470, hz - 134, 22), (820, 1560, hz - 150, 28), (420, 1000, hz - 186, 14), (1000, 1500, hz - 84, 10), (180, 560, hz - 34, 7)]: sky.many([brush(smooth([(x0, y + 5), (x0 * .6 + x1 * .4, y - 5), (x1, y + 3)], 12), w, (.45, .45), .3)], DEEP)
    sky.save('1-sky')
    a = Art(); lo = 1010
    a.fill([(-120, hz), (1560, hz), (1560, hz + 240), (-120, hz + 520)], SKY, 0) # the sea
    a.many([line((x, y), (x + w, y), 2 + (y - hz) / 60) for x, y, w in [(R.uniform(-110, 900), hz + 5 + R.random() ** 1.5 * 190, R.uniform(30, 130)) for _ in range(74)]], '#2C6168')
    a.many([line((sx - w / 2 + R.uniform(-9, 9), y), (sx + w / 2 + R.uniform(-9, 9), y), 3 + (y - hz) / 45) for y, w in [(hz + 6 + i * 8.5, 96 - i * 3) for i in range(17)]], '#E0A468') # the sun's road
    ship = lambda x, y, s: a.many([[(x - 34 * s, y), (x + 38 * s, y - 1), (x + 28 * s, y + 10 * s), (x - 28 * s, y + 10 * s)], [(x - 8 * s, y), (x - 8 * s, y - 12 * s), (x + 10 * s, y - 12 * s), (x + 10 * s, y)], [(x - 1 * s, y - 11 * s), (x - 1 * s, y - 27 * s), (x + 4 * s, y - 27 * s), (x + 4 * s, y - 11 * s)]], INK)
    ship(150, hz + 6, .8); ship(505, hz + 3, .5)
    for x, y, s in [(120, hz + 74, 1.1), (236, hz + 118, 1.5), (420, hz + 62, .8)]: a.many([[(x - 16 * s, y), (x + 18 * s, y - 2 * s), (x + 10 * s, y + 6 * s), (x - 11 * s, y + 6 * s)]], INK).many([[(x - 1 * s, y - 2 * s), (x + 16 * s, y - 4 * s), (x + 2 * s, y - 34 * s)]], PAPER) # dhows
    # the island: its far edge, the hill across the bay
    land = [P3(*p) for p in SHORE] + [P3(-640, 800), P3(900, 800), (1560, hz + 14), (1560, lo), (-120, lo)]; a.fill(land, DEEP, 0)
    hill = [P3(-660, 655), P3(-560, 655, 22), P3(-430, 640, 40), P3(-330, 610, 30), P3(-250, 560, 12), P3(-180, 490, 2), P3(-60, 700), P3(-660, 700)]; a.fill(smooth(hill[:6], 8) + [P3(-180, 480), P3(-285, 566), P3(-450, 640), P3(-660, 655)], INK, 0)
    a.many([line(P3(x, y, z), P3(x + 9, y, z), 3, (0, 0)) for x, y, z in [(R.uniform(-560, -290), 600, R.uniform(3, 20)) for _ in range(16)]], LAMP)
    # mills far off, their chimneys smoking
    for x, h in ((250, 74), (292, 92), (350, 66), (520, 84)): p0 = P3(x, 640); p1 = (p0[0], P3(x, 640, h)[1]); a.many([[(p0[0] - 4, p0[1]), (p0[0] + 4, p0[1]), (p1[0] + 2.6, p1[1]), (p1[0] - 2.6, p1[1])]], INK).many([brush(smooth([p1, (p1[0] + 26, p1[1] - 9), (p1[0] + 74, p1[1] - 11), (p1[0] + 130, p1[1] - 20)], 8), 11, (.1, .6), .3)], DEEP)
    # the shore road: a sea wall, the road in lamplight, its lamps strung round the bay, palms
    road = SHORE + [off_road(x, y, 7) for x, y in SHORE][::-1]; a.fill([P3(*p) for p in road], '#C9A865', 0); a.many([brush([P3(*off_road(x, y, 3.6)) for x, y in SHORE], 4, (0, .7))], LAMP).many([brush([P3(x, y) for x, y in SHORE], 3.4, (0, .6))], INK)
    for i, (x, y) in enumerate(SHORE):
        if i % 2 == 0 and i > 4: X, Y = P3(x, y, 5); r = max(1.7, px(x, y) * .62); a.fill([(X + r * math.cos(t * math.pi / 5), Y + r * math.sin(t * math.pi / 5)) for t in range(10)], '#FBEFC8', 0)
        if i % 5 == 2 and 8 < i < 50:
            q, u = off_road(x, y, 9), px(x, y); X, Y = P3(*q); a.many([line((X, Y), (X + u, Y - 9 * u), 1.6 + u * .3)] + [brush(smooth([(X + u, Y - 9 * u), (X + u + 3 * u * math.cos(t), Y - 9 * u - 2.4 * u * abs(math.sin(t)) - u), (X + u + 4.6 * u * math.cos(t), Y - 9 * u + 1.2 * u)], 4), 1.2 + u * .7) for t in (0, .7, 1.6, 2.4, 3.14)], INK)
    # the avenue to the bay, dimmer than the street; then the street of light
    aL, aR = [P3(x - 2.6, y - 2) for x, y in AVE], [P3(x + 2.6, y + 2) for x, y in AVE]; a.fill(aL + aR[::-1], '#A9853F', 0).many([brush([P3(*p) for p in smooth(AVE, 5)], 3.4, (0, 0))], LIT)
    ys = [-54 + i * 14 for i in range(46)]; L = [P3(bend(y) - SW, y) for y in ys]; Q = [P3(bend(y) + SW, y) for y in ys]
    a.fill(L + Q[::-1], '#C9A865', 0); mid = lambda u: [P3(bend(y) + u, y) for y in ys]
    a.fill(mid(-5.4) + mid(5.4)[::-1], LIT, 0); a.fill(mid(-2.6) + mid(3)[::-1], LAMP, 0)
    a.many([brush(mid(u), 2.6, (.0, .4)) for u in (-2.2, -.6, 1.2, 2.8)], '#8A6A34')
    # the lanes across, each a different width, some lit
    lanes, y = [], 470
    blocks = []
    while y > -46:
        d = R.uniform(13, 19) * (1 + max(0, y) / 330); gap = R.choice([1.6, 2.2, 5.5]) * (1 + max(0, y) / 500)
        if gap > 5 or R.random() < .3: lanes.append((y - gap, y, gap > 5))
        for sgn in (-1, 1):
            u = SW + 1.2; k = 0
            while u < 210 + max(0, y) * .9:
                w = R.uniform(9, 24) * (1 + max(0, y) / 330) if k else R.uniform(12, 16); H = R.uniform(6, 15) if k else R.uniform(12, 19)
                if y < -12: H *= .62
                off = R.uniform(-3, 3) if k else 0; x0 = bend(y) + sgn * u; x1 = x0 + sgn * w; blocks.append((y + off, min(x0, x1), max(x0, x1), d - R.uniform(.5, 3), H, sgn, k)); u += w + R.choice([1, 1.6, 2.4, 5]); k += 1
        y -= d + gap
    for y0, y1, lit in lanes:
        for sgn in (-1, 1):
            u = 90 if lit else 40
            while u > SW and at_sea(bend(y0) + sgn * u - 12, y0): u -= 3
            a.fill([P3(bend(y0) + sgn * SW, y0), P3(bend(y0) + sgn * u, y0), P3(bend(y0) + sgn * u, y1), P3(bend(y0) + sgn * SW, y1)], '#A9853F' if lit else '#5C5730', 0)
    marks = [(150, 58, terminus, .92), (112, -34, clock_tower, .98), (262, 26, domes, 1.1), (246, -44, domes, .72)]
    free = lambda b: all(not (my - (62 if f is terminus else 34) * mk < b[0] < my + 16 and b[1] < mx + r * mk and b[2] > mx - r * mk) for my, mx, f, mk in marks for r in ((32,) if f is terminus else (17,) if f is clock_tower else (22,)))
    blocks = [b for b in blocks if not at_sea(b[1] - 8, b[0]) and not at_sea(b[1] - 8, b[0] + b[3]) and not near_ave((b[1] + b[2]) / 2, b[0] + b[3] / 2, 4 + (b[2] - b[1]) / 2) and free(b)]
    order = sorted([(-b[0], 0, b) for b in blocks] + [(-m[0], 1, m) for m in marks], key=lambda t: t[:2])
    q = P3
    for _, kind, b in order:
        if kind: b[2](a, b[1], b[0], b[3]); continue
        by, x0, x1, d, H, sgn, k = b; y0, y1 = by, by + d; t = min(1, max(0, (by + 40) / 300)); near = 1 - t; ym, xm = (y0 + y1) / 2, (x0 + x1) / 2
        fr = [q(x0, y0, H), q(x1, y0, H), q(x1, y0, 0), q(x0, y0, 0)]
        if max(p[0] for p in fr) < -110 or min(p[0] for p in fr) > 1550 or min(p[1] for p in fr) > 985: continue
        inner = x1 if sgn < 0 else x0; lit = k == 0; lw = .8 + 2 * near; rh = min(6.5, .3 * min(d, x1 - x0)) + 1; flat = R.random() < .16
        side = inner if (inner - CAM[0]) * sgn > 0 else inner; sd = [q(side, y0, H), q(side, y1, H), q(side, y1, 0), q(side, y0, 0)]
        a.fill(sd, (STONE2 if R.random() < .6 else '#A9853F') if lit else INK, .4); a.fill(fr, '#1B3F47' if lit else DEEP, .4)
        dark, wins = [], []
        if lit:
            nz, ny = max(2, int(H / 4.4)), max(2, int(d / 3.6))
            for i in range(nz):
                for j in range(ny): z, yy = (i + .24) * H / nz, y0 + (j + .25) * d / ny; (wins if R.random() < .5 else dark).append([q(inner, yy, z + H / nz * .56), q(inner, yy + d / ny * .5, z + H / nz * .56), q(inner, yy + d / ny * .5, z), q(inner, yy, z)])
        # the front: a chawl's long galleries, or windows
        if near > .3 and R.random() < .45 and H > 8:
            nz = max(2, int(H / 4)); a.rules([(q(x0 + .4, y0, (i + .3) * H / nz), q(x1 - .4, y0, (i + .3) * H / nz)) for i in range(nz)], SKY, lw * 1.2).rules([(q(x0 + 1 + j * (x1 - x0 - 2) / 5, y0, H * .95), q(x0 + 1 + j * (x1 - x0 - 2) / 5, y0, 0)) for j in range(6)], SKY, lw * .65)
        nz, nx = max(2, int(H / 5)), max(2, int((x1 - x0) / 4))
        for i in range(nz):
            for j in range(nx):
                if R.random() < (.22 if near > .3 else .13): z, xx = (i + .3) * H / nz, x0 + (j + .25) * (x1 - x0) / nx; wins.append([q(xx, y0, z + H / nz * .5), q(xx + (x1 - x0) / nx * .45, y0, z + H / nz * .5), q(xx + (x1 - x0) / nx * .45, y0, z), q(xx, y0, z)])
        if near > .3: a.hatch(fr, INK, 6, 1.5, 62)
        if dark: a.many(dark, INK)
        if wins: a.many(wins, LIT)
        # the roof: tiles on a pitch (along the street or across it), a few flat ones with a parapet
        red = R.random() < .5; c1, c2 = (TILE, TILE2) if red else (('#2F6067', '#234A52') if R.random() < .6 else ('#4B6A5C', '#33504A')); e = .7
        if flat:
            rf = [q(x0, y0, H), q(x1, y0, H), q(x1, y1, H), q(x0, y1, H)]; a.fill(rf, SKY if near > .5 else '#2F6067', .4).many([line(rf[0], rf[1], lw), line(rf[1], rf[2], lw * .7), line(rf[3], rf[0], lw * .7), line(rf[2], rf[3], lw * .6)], INK)
        elif (x1 - x0) >= d * .9: # the ridge runs across: its near slope shows, hipped at its ends
            A, Bq, C_, D_ = q(x0 - e, y0 - e, H), q(x1 + e, y0 - e, H), q(x1 - rh, ym, H + rh), q(x0 + rh, ym, H + rh); s2 = [Bq, q(x1 + e, y1 + e, H), C_] if xm < CAM[0] else [q(x0 - e, y1 + e, H), A, D_]
            a.fill([D_, C_, q(x1 + e, y1 + e, H), q(x0 - e, y1 + e, H)], c2, 0).fill(s2, c2, 0).fill([A, Bq, C_, D_], c1, 0)
            if near > .12: n = max(3, int((x1 - x0) / 2.4)); a.rules([((A[0] + (Bq[0] - A[0]) * i / n, A[1] + (Bq[1] - A[1]) * i / n), (D_[0] + (C_[0] - D_[0]) * i / n, D_[1] + (C_[1] - D_[1]) * i / n)) for i in range(1, n)], c2, lw * .55)
            a.many([line(D_, C_, lw * .9, (0, 0))], LIT if lit or R.random() < .3 else INK).many([line(A, Bq, lw, (0, 0)), line(A, D_, lw * .7, (0, 0)), line(Bq, C_, lw * .7, (0, 0))], INK)
        else: # the ridge runs away: a gable to the front, a slope each side
            Lf, Rt_, g0, g1, L1, R1 = q(x0 - e, y0 - e, H), q(x1 + e, y0 - e, H), q(xm, y0 - e, H + rh), q(xm, y1 + e, H + rh), q(x0 - e, y1 + e, H), q(x1 + e, y1 + e, H); la, lb = (c1, c2) if sgn > 0 else (c2, c1)
            a.fill([Lf, g0, g1, L1], la, 0).fill([Rt_, g0, g1, R1], lb, 0).fill([q(x0, y0, H), q(x1, y0, H), g0], '#1B3F47' if lit else DEEP, 0)
            if near > .12: n = max(3, int(d / 2.4)); a.rules([((A[0] + (B2[0] - A[0]) * i / n, A[1] + (B2[1] - A[1]) * i / n), (g0[0] + (g1[0] - g0[0]) * i / n, g0[1] + (g1[1] - g0[1]) * i / n)) for A, B2 in ((Lf, L1), (Rt_, R1)) for i in range(1, n)], '#3E2323' if red else DEEP, lw * .55)
            a.many([line(g0, g1, lw * .9, (0, 0))], LIT if lit else INK).many([line(Lf, g0, lw, (0, 0)), line(g0, Rt_, lw, (0, 0)), line(Lf, L1, lw * .6, (0, 0)), line(Rt_, R1, lw * .6, (0, 0))], INK)
        if lit: a.many([line(sd[0], sd[1], lw * 1.1)], LAMP)
        if near > .3 and not flat and R.random() < .3: xx = x0 + (x1 - x0) * R.uniform(.25, .7); a.fill([q(xx, ym, H + rh + 3), q(xx + 1.8, ym, H + rh + 3), q(xx + 1.8, ym, H + rh * .6), q(xx, ym, H + rh * .6)], INK, 0) # a chimney
    a.save('1-city')
    # everyone in the street: a cap, a body, a long shadow
    c = Art(); caps, bod, sh, ox = [], [], [], []
    for _ in range(210):
        y = -40 + R.random() ** 1.35 * 300; u = R.choice([-1, 1]) * R.uniform(3.4, 7.9) if R.random() < .82 else R.uniform(-3, 3)
        if -1.6 < u < 3.4 and y < 120: continue
        X, Y = P3(bend(y) + u, y); X2, Y2 = P3(bend(y) + u, y, 1.9); h = Y - Y2; sx, sy = P3(bend(y) + u - 3.6, y - 1.8); w = h * .34
        sh.append([(X - w * .5, Y), (X + w * .5, Y), (sx + w * .3, sy), (sx - w * .3, sy)]); (ox if R.random() < .16 else bod).append([(X - w, Y), (X - w * .8, Y2 + h * .3), (X, Y2 + h * .16), (X + w * .8, Y2 + h * .3), (X + w, Y)])
        r = h * .17; caps.append([(X + r * math.cos(i * 1.05), Y2 + h * .08 + r * math.sin(i * 1.05)) for i in range(6)])
    c.many(sh, '#8A6A34', .75).many(bod, INK).many(ox, OX).many(caps, PAPER); c.save('1-crowd')
    # the tram, small and red, drawn at one place on the street; it moves by the layer
    t = Art(); box = lambda x0, x1, y0, y1, z0, z1: ([P3(x0, y0, z1), P3(x1, y0, z1), P3(x1, y0, z0), P3(x0, y0, z0)], [P3(x0, y0, z1), P3(x1, y0, z1), P3(x1, y1, z1), P3(x0, y1, z1)])
    b0 = bend(52) - 1.7; fr, tp = box(b0, b0 + 4.4, 48, 64, .6, 5.8); t.fill([P3(b0 - 4, 47), P3(b0 + 4, 47), P3(b0 + 4, 63), P3(b0 - 4, 63)], '#8A6A34', 0, o=.7)
    t.fill(tp, '#9A2D30', .3).fill(fr, OX, .3); m = lambda u, v: (fr[0][0] + (fr[1][0] - fr[0][0]) * u + (fr[3][0] - fr[0][0]) * v, fr[0][1] + (fr[1][1] - fr[0][1]) * u + (fr[3][1] - fr[0][1]) * v)
    t.many([[m(u, .2), m(u + .22, .2), m(u + .22, .52), m(u, .52)] for u in (.08, .39, .7)], LAMP).many([[m(.06, .66), m(.94, .66), m(.94, .74), m(.06, .74)]], CEL)
    t.many([line(tp[0], tp[1], 3), line(tp[1], tp[2], 2), line(tp[2], tp[3], 2), line(tp[3], tp[0], 2), line(fr[0], fr[3], 2.4), line(fr[1], fr[2], 2.4), line(fr[2], fr[3], 3)], INK).many([line(P3(b0 + 2.2, 56, 5.8), P3(b0 + 2.2, 48, 12), 2)], INK)
    X, Y = P3(b0 + 2.2, 52); bx = (round(X - 60), round(Y - 90), 120, 150); t.save('1-tram', bx)
    # where the layer goes for the tram to run down the street: its box's own %, and its size there (film-json.py)
    print('tram', bx, [(y, round((P3(bend(y) + .5, y)[0] - X) / 1.2, 1), round((P3(bend(y) + .5, y)[1] - Y) / 1.5, 1), round(px(bend(y), y) / px(b0, 52), 2)) for y in (150, 100, 60, 25, 0)])
    # nearest: a roof's edge with a tank, a wire and crows, dark against it all
    g = Art(); g.fill([(-120, 772), (210, 800), (330, 842), (420, 980), (-120, 980)], INK, 3).fill([(1080, 980), (1160, 838), (1290, 806), (1560, 786), (1560, 980)], INK, 3)
    g.fill([(34, 640), (170, 632), (176, 772), (30, 776)], INK, 2).many([line((52, 770), (48, 812), 9), line((156, 770), (160, 812), 9)], INK).many([line((34, 640), (170, 632), 4), line((170, 634), (175, 770), 3)], LAMP)
    g.many([line((210, 800), (332, 842), 4), line((1160, 838), (1290, 806), 4), line((1290, 806), (1560, 786), 4)], LAMP).many([brush(smooth([(1290, 700), (1420, 728), (1570, 700)], 14), 2.4, (0, 0)), line((1300, 806), (1296, 690), 7)], INK)
    for x, y, s in [(1352, 717, 1), (1390, 723, .9), (1484, 721, 1.05), (262, 812, 1.2)]: g.fill([(x - 15 * s, y - 3 * s), (x - 3 * s, y - 12 * s), (x + 5 * s, y - 20 * s), (x + 12 * s, y - 19 * s), (x + 20 * s, y - 15 * s), (x + 11 * s, y - 12 * s), (x + 6 * s, y - 2 * s), (x - 4 * s, y + 1 * s), (x - 24 * s, y + 7 * s)], INK, 0)
    g.many([[(1392, 694), (1412, 694), (1414, 730), (1390, 730)], [(1420, 700), (1446, 702), (1444, 744), (1422, 742)]], OX); g.save('1-near')

# ---------- 2: everyone watches the board ----------
def head(a, x, y, r, cap, body, rim=LIT):
    """Someone in the crowd, from behind: shoulders, neck, a cap. Flat ink with the board's light along the top."""
    lo = 990; a.fill([(x - r * 2.62, lo), (x - r * 2.45, y + r * 2.6), (x - r * 1.9, y + r * 1.75), (x - r * .7, y + r * 1.25), (x - r * .5, y + r * .5), (x + r * .5, y + r * .5), (x + r * .7, y + r * 1.25), (x + r * 1.9, y + r * 1.75), (x + r * 2.45, y + r * 2.6), (x + r * 2.62, lo)], body, 0, curve=False)
    a.many([brush(smooth([(x + r * u, y + r * 2.1), (x + r * u * 1.25, y + r * 3.6), (x + r * u * 1.1, y + r * 5.6)], 6), r * .09) for u in (-1.5, .1, 1.45)], TEAL if body == INK else INK)
    a.many([brush(smooth([(x - r * 2.4, y + r * 2.5), (x - r * 1.9, y + r * 1.75), (x - r * .75, y + r * 1.27)], 6), r * .13), brush(smooth([(x + r * 2.4, y + r * 2.5), (x + r * 1.9, y + r * 1.75), (x + r * .75, y + r * 1.27)], 6), r * .13)], rim)
    c = lambda k, a0=0, a1=360: [(x + r * k * .86 * math.cos(math.radians(t)), y + r * k * math.sin(math.radians(t))) for t in range(a0, a1, 24)]
    a.fill(c(1), INK, 0, curve=True)
    for sx in (-1, 1): a.fill([(x + sx * r * .8, y - r * .1), (x + sx * r * 1.02, y - r * .12), (x + sx * r * .98, y + r * .3), (x + sx * r * .8, y + r * .3)], INK, 0, curve=True)
    if cap == 'gandhi': a.fill([(x - r * .92, y - r * .28), (x - r * .8, y - r * .95), (x, y - r * 1.12), (x + r * .8, y - r * .95), (x + r * .92, y - r * .28), (x, y - r * .1)], PAPER, .6).many([brush(smooth([(x - r * .9, y - r * .45), (x, y - r * .28), (x + r * .9, y - r * .45)], 6), r * .09)], '#7F9A8C')
    if cap == 'topi': a.fill([(x - r * .92, y - r * .22), (x - r * .78, y - r * 1.2), (x + r * .78, y - r * 1.2), (x + r * .92, y - r * .22), (x, y - r * .06)], INK, .6).many([brush([(x - r * .76, y - r * 1.2), (x, y - r * 1.24), (x + r * .76, y - r * 1.2)], r * .13)], rim)
    if cap == 'pheta':
        a.fill([(x - r * 1.05, y - r * .1), (x - r * 1.15, y - r * .7), (x - r * .6, y - r * 1.25), (x + r * .3, y - r * 1.3), (x + r * 1.05, y - r * .85), (x + r * 1.05, y - r * .1), (x, y + r * .06)], OX, 0, curve=True)
        a.many([brush(smooth([(x - r * 1.1, y - r * (.2 + k * .3)), (x, y - r * (.05 + k * .36)), (x + r * 1.05, y - r * (.35 + k * .3))], 6), r * .07) for k in range(3)], INK)
    if cap == 'none': a.many([brush(smooth([(x - r * .8, y - r * .5), (x, y - r * 1.0), (x + r * .8, y - r * .5)], 6), r * .1)], rim)
CH = [[(0, .1), (.3, -.25), (.6, .05)], [(.5, -.7), (.2, 0), (.05, .7)], [(.05, -.35), (.3, -.6), (.45, -.1), (.3, .6)], [(0, -.2), (.22, .35), (.4, -.3), (.62, .3)], [(.1, -.6), (.12, .2), (.5, .55)], [(.05, .5), (.25, -.5), (.4, .45), (.6, -.45)], [(.55, -.5), (.15, -.2), (.45, .2), (.1, .5)]]
def chalk(x, y, w, k): # a price nobody can read: quick strokes, no two alike, never a figure
    out = []; u = w / 5; X = x
    for i in range(k): q = R.choice(CH); z = u * R.uniform(.92, 1.08); out.append(brush(smooth([(X + a * z + R.uniform(-2, 2), y + b * z + R.uniform(-2, 2)) for a, b in q], 5), 4.6, (.2, .3), .35)); X += u * (1.7 if i == k - 3 and k > 3 else 1.12)
    return out
def board():
    a = Art(1000, 900); a.fill([(-90, -80), (1090, -80), (1090, 980), (-90, 980)], '#C9A865', 0).dots([(-90, -80), (1090, -80), (1090, 980), (-90, 980)], BRASS, 11, 3, 24)
    a.fill([(-90, -80), (1090, -80), (1090, 26), (-90, 60)], INK, 2)
    # the lamps over it, their light as cut shapes
    for x in (170, 500, 830): a.many([[(x - 40, 98), (x + 40, 98), (x + 150, 200), (x - 150, 200)]], LAMP).many([line((x, 30), (x, 74), 5)], INK).fill([(x - 46, 100), (x - 18, 70), (x + 18, 70), (x + 46, 100)], GREEN, .5)
    a.fill([(26, 128), (972, 118), (980, 742), (20, 750)], '#6B5226', 2).fill([(48, 150), (950, 140), (958, 722), (42, 728)], INK, 2).dots([(48, 150), (950, 140), (958, 722), (42, 728)], '#1D3A30', 9, 2.4, 30)
    a.many([line((335, 150), (333, 720), 4), line((640, 146), (643, 720), 4), line((52, 236), (948, 230), 4)], BRASS); a.save('2-board')
    m = Art(1000, 900); rows = []
    for i in range(6):
        y = 288 + i * 72; rows += chalk(76, y, 150, 6 if i % 2 else 5); up = i in (0, 2, 3)
        rows += chalk(384, y, 120, 4)
        x = 736; m.many([brush([(x, y + (18 if up else -18)), (x + 34, y + (-18 if up else 18))], 7, (.2, .1)), brush([(x + 14, y + (-20 if up else 20)), (x + 36, y + (-20 if up else 20)), (x + 36, y + (2 if up else -2))], 6, (.1, .2))], '#6FC58C' if up else '#E27A78'); rows += chalk(812, y, 84, 3)
    m.many(rows, PAPER).many([brush(smooth([(80 + 300 * k, 208), (130 + 300 * k, 184), (190 + 300 * k, 206), (250 + 300 * k, 186)], 6), 5) for k in range(3)], LIT); m.save('2-marks')
    b = Art(1000, 900)
    for x, y, r_, c in [(60, 640, 30, 'gandhi'), (190, 618, 31, 'topi'), (318, 646, 30, 'none'), (446, 622, 32, 'gandhi'), (580, 640, 31, 'pheta'), (706, 616, 31, 'gandhi'), (838, 642, 30, 'none'), (960, 620, 32, 'topi')]: head(b, x, y, r_, c, DEEP)
    b.save('2-far')
    c = Art(1000, 900)
    for x, y, r_, k in [(-10, 742, 56, 'topi'), (178, 772, 58, 'gandhi'), (392, 748, 55, 'pheta'), (930, 800, 58, 'gandhi')]: head(c, x, y, r_, k, INK)
    # an arm up, a slip in its hand
    c.fill([(470, 990), (486, 800), (494, 690), (506, 612), (544, 610), (562, 700), (584, 820), (596, 990)], INK, 0, curve=False).fill([(500, 616), (548, 612), (552, 640), (498, 646)], PAPER, .6)
    c.fill([(507, 560), (571, 542), (580, 486), (514, 502)], PAPER, 1).many([line((524, 520), (566, 509), 4), line((522, 534), (554, 526), 3)], OX)
    c.fill([(506, 618), (500, 588), (504, 562), (514, 552), (526, 556), (538, 548), (550, 556), (556, 580), (546, 618)], INK, 0, curve=True).fill([(552, 594), (566, 568), (564, 544), (554, 546), (548, 572)], INK, 0, curve=True)
    c.many([brush(smooth([(546, 616), (556, 582), (550, 556)], 6), 4), brush(smooth([(562, 700), (584, 820), (596, 980)], 6), 6), brush([(515, 556), (518, 578)], 3), brush([(530, 555), (531, 578)], 3)], LIT); c.save('2-crowd')
    h = Art(1000, 900); him(h, 742, 720, 268, 440, LAMP, 1); h.save('2-him')

def behind():
    a = Art(620, 900); a.fill([(-60, -80), (680, -80), (680, 980), (-60, 980)], TEAL, 0).fade_dots((-60, -80, 740, 760), DEEP, 11, 1.2, 5.4, 30, up=False)
    # the wall his shadow falls on: one slab of light from the hall
    a.fill([(250, -80), (680, -80), (680, 660), (330, 700)], '#C9A865', 2).dots([(250, -80), (680, -80), (680, 660), (330, 700)], BRASS, 11, 3, 24)
    a.fill([(-60, 690), (330, 700), (680, 660), (680, 980), (-60, 980)], DEEP, 2).hatch([(-60, 690), (330, 700), (680, 660), (680, 980), (-60, 980)], INK, 9, 2.6, 8); a.fill([(330, 700), (680, 660), (680, 800), (420, 860)], '#8A6A34', 1.5, o=.9); a.save('2-wall')
    s_ = Art(620, 900) # the shadow itself, stretched up the wall
    c = coat(470, 330, 300, 380); s_.fill(smooth(c[:9], 6) + smooth(c[9:], 6), INK, 0); crown, brim, band = fedora(470, 330, 300)
    for q in (crown, brim, [(410, 330), (530, 330), (540, 390), (400, 390)]): s_.fill(q, INK, 0, curve=q is not band)
    s_.save('2-shadow')
    b = Art(620, 900) # the board's back: planks, braces, a slot, and what has piled up under it
    P = [(-60, -80), (212, -80), (276, 742), (-60, 760)]; b.fill(P, '#4A3A20', 1.5).hatch(P, INK, 13, 2.2, 88)
    for x in (30, 112, 190): b.many([line((x, -80), (x + 34 + x * .1, 748), 6, (0, 0))], INK)
    for q in ([(-60, 96), (226, 84), (230, 128), (-60, 142)], [(-60, 560), (262, 548), (266, 594), (-60, 608)], [(-60, 470), (200, 128), (232, 132), (-30, 560), (-60, 560)]): b.fill(q, '#6B5226', 1.4); b.many([line(q[0], q[1], 3.4), line(q[2], q[3], 4)], INK)
    b.many([line((212, -80), (277, 744), 7, (0, 0))], LAMP)
    b.fill([(66, 300), (214, 292), (218, 336), (70, 346)], INK, 1)
    for i in range(34):
        x, y, t = R.uniform(-20, 420), 770 + R.random() * 100, R.uniform(-.6, .6); w, h = 46, 26; ca, sa = math.cos(t), math.sin(t); q = [(x + u * ca - v * sa, y + (u * sa + v * ca) * .6) for u, v in [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]]
        b.fill([(X + 4, Y + 6) for X, Y in q], INK, 0).fill(q, [PAPER, CEL, LIT][i % 3], .6).many([line(((q[0][0] * 3 + q[1][0]) / 4, (q[0][1] + q[3][1]) / 2), ((q[0][0] + q[1][0] * 3) / 4, (q[1][1] + q[2][1]) / 2), 3)], OX if i % 4 == 0 else '#5E7A6E')
    b.save('2-back')
    c = Art(620, 900); c.fill([(112, 300), (176, 296), (182, 392), (120, 398)], PAPER, 1).many([line((126, 326), (170, 322), 4), line((128, 346), (172, 342), 4), line((130, 366), (156, 364), 4)], OX); c.save('2-slip', (100, 286, 96, 122))

# ---------- 3: the clock, the receipt, the telegram ----------
def clock():
    a = Art(900, 900); Z = [(-80, -80), (980, -80), (980, 980), (-80, 980)]; a.fill(Z, OX, 0).fade_dots((-80, -80, 1060, 1060), '#4F1217', 15, 1.5, 8, 30, up=True)
    ring = lambda r, n=48, x=450, y=430: [(x + r * math.cos(i * 2 * math.pi / n), y + r * math.sin(i * 2 * math.pi / n)) for i in range(n)]
    a.fill([(x + 26, y + 34) for x, y in ring(292)], '#3E0E12', 0).fill(ring(292), INK, 1.5, 30).fill(ring(280), BRASS, 1, 30).fill(ring(246), INK, 0).fill(ring(238), PAPER, 0)
    a.many([brush([(450 + 262 * math.cos(t), 430 + 262 * math.sin(t)) for t in [math.radians(d) for d in range(150, 292, 8)]], 13)], LAMP)
    # the time that has gone by: from the hour to where the hand is (oxblood, dotted)
    sect = lambda a0, a1, r: [(450, 430)] + [(450 + r * math.sin(math.radians(t)), 430 - r * math.cos(math.radians(t))) for t in range(a0, a1 + 1, 4)]
    a.fill(sect(0, 96, 206), '#D9A79A', 0).dots(sect(0, 96, 206), OX, 13, 3.8, 20)
    for i in range(60):
        t = math.radians(i * 6); L = 30 if i % 5 == 0 else 11; r0 = 228; a.many([line((450 + r0 * math.sin(t), 430 - r0 * math.cos(t)), (450 + (r0 - L) * math.sin(t), 430 - (r0 - L) * math.cos(t)), 11 if i % 5 == 0 else 4, (.05, .05), .1, 0)], INK)
    h = math.radians(158); a.many([[(450 - 11, 430 + 8), (450 + 128 * math.sin(h) - 12, 430 - 128 * math.cos(h)), (450 + 156 * math.sin(h), 430 - 156 * math.cos(h)), (450 + 128 * math.sin(h) + 12, 430 - 128 * math.cos(h) + 6), (450 + 11, 430 - 8)]], INK); a.save('3-clock')
    b = Art(900, 900, 0.08); b.many([[(441, 474), (439, 300), (450, 214), (461, 300), (459, 474)]], INK).fill(ring(20), INK, 0).fill(ring(8), BRASS, 0); b.save('3-hand', (420, 200, 60, 290))

def rot(pts, x, y, t): ca, sa = math.cos(math.radians(t)), math.sin(math.radians(t)); return [(x + (u - x) * ca - (v - y) * sa, y + (u - x) * sa + (v - y) * ca) for u, v in pts]
def stamp(a, x, y, t, c=OX):
    bx = lambda w, h: rot([(x - w, y - h), (x + w, y - h), (x + w, y + h), (x - w, y + h)], x, y, t); O, I = cut(bx(136, 58), 2, 24), cut(bx(122, 45), 2, 24)
    a.add(f'<path fill="{c}" fill-rule="evenodd" d="{d_of(O)}{d_of(I)}"/><path fill="{c}" d="{text("PAID", "rozha-latin", 92, x + 31 * math.sin(math.radians(-t)) , y + 31 * math.cos(math.radians(t)), "middle", 0, 0) if t == 0 else text("PAID", "rozha-latin", 92, x - 104 * math.cos(math.radians(t)) - 31 * math.sin(math.radians(t)), y - 104 * math.sin(math.radians(t)) + 31 * math.cos(math.radians(t)), "start", t, 4)}"/>')
def receipt():
    Z = [(-80, -80), (1280, -80), (1280, 780), (-80, 780)]
    a = Art(1200, 700); a.fill(Z, SKY, 0).dots(Z, TEAL, 15, 5, 30).fill([(-80, 520), (1280, 430), (1280, 780), (-80, 780)], TEAL, 2).hatch([(-80, 520), (1280, 430), (1280, 780), (-80, 780)], DEEP, 10, 3, -4); a.save('3-desk')
    b = Art(1200, 700); q = rot([(330, 60), (870, 60), (870, 660), (330, 660)], 600, 360, -5); zig = []
    for i in range(19): x = 870 - i * 30; zig.append((x, 660 + (12 if i % 2 else -6)))
    Q = rot([(330, 60), (870, 60)] + zig, 600, 360, -5); b.fill([(x + 20, y + 24) for x, y in Q], INK, 0, o=.75).fill(Q, PAPER, 0)
    T = lambda t, f, z, x, y, c=INK, an='start': b.add(f'<path fill="{c}" d="{text(t, f, z, *rot([(x, y)], 600, 360, -5)[0], an, -5, 2)}"/>')
    T('RECEIPT', 'rozha-latin', 78, 430, 150); L = lambda x0, y0, x1, y1, w=4: line(rot([(x0, y0)], 600, 360, -5)[0], rot([(x1, y1)], 600, 360, -5)[0], w)
    b.many([L(364, 178, 836, 178, 6), L(364, 188, 836, 188, 2.4)] + [L(364, 250 + i * 48, 836, 250 + i * 48, 2.2) for i in range(5)], INK)
    b.many([brush(smooth([rot([(376 + k * 17, 240 + i * 48 - (k % 2) * 13 - R.random() * 5)], 600, 360, -5)[0] for k in range(6 + (i * 5) % 9)], 5), 4) for i in range(5)] + [brush(smooth([rot([(730 + k * 15, 240 + i * 48 - (k % 2) * 13)], 600, 360, -5)[0] for k in range(6)], 5), 4) for i in range(5)], '#1F4B55')
    b.about(600, 360, 0.76, 0, -8).save('3-receipt')
    c = Art(1200, 700); stamp(c, 560, 546, -13); c.about(600, 360, 0.76, 0, -8).save('3-paid', (448, 413, 243, 161)); e = Art(1200, 700); stamp(e, 676, 500, 6); e.about(600, 360, 0.76, 0, -8).save('3-paid2', (539, 390, 237, 137))

def telegram():
    Z = [(-80, -80), (1280, -80), (1280, 780), (-80, 780)]
    a = Art(1200, 700); a.fill(Z, '#C9A865', 0).dots(Z, BRASS, 13, 3.6, 24).fill([(-80, 470), (1280, 560), (1280, 780), (-80, 780)], '#6B5226', 2).hatch([(-80, 470), (1280, 560), (1280, 780), (-80, 780)], INK, 11, 2.4, 4); a.save('3-table')
    b = Art(1200, 700); Q = rot([(250, 90), (950, 90), (950, 610), (250, 610)], 600, 350, 4); b.fill([(x + 18, y + 22) for x, y in Q], INK, 0, o=.7).fill(Q, CEL, 1.2)
    p = lambda x, y: rot([(x, y)], 600, 350, 4)[0]; T = lambda t, f, z, x, y, c=INK, an='start', tr=2: b.add(f'<path fill="{c}" d="{text(t, f, z, *p(x, y), an, 4, tr)}"/>')
    T('TELEGRAM', 'rozha-latin', 88, 292, 186, OX, 'start', 5); b.many([line(p(286, 212), p(914, 212), 7), line(p(286, 224), p(914, 224), 2.6)], OX)
    b.many([line(p(290, 286 + i * 44), p(914, 286 + i * 44), 2.4) for i in range(3)], INK).many([brush(smooth([p(304 + k * 20, 276 + i * 44 - (k % 2) * 15 - R.random() * 6) for k in range([26, 20, 23][i])], 5), 4.4) for i in range(3)], '#1F4B55')
    bx = [p(290, 420), p(914, 420), p(914, 572), p(290, 572)]; b.fill(bx, PAPER, 0).many([line(bx[i], bx[(i + 1) % 4], 5, (0, 0)) for i in range(4)], INK); T('REPLY', 'mukta-semibold-latin', 40, 312, 468, OX, 'start', 4); b.about(600, 350, .84).save('3-telegram')
    s_ = Art(1200, 700); crown, brim, band = fedora(760, 640, 620); q = coat(760, 640, 620, 300)
    for z in (crown, brim): s_.fill(rot(z, 760, 640, -16), INK, 0, curve=True, o=.82 if False else None)
    s_.fill(rot([(560, 640), (960, 640), (1000, 900), (520, 900)], 760, 640, -16), INK, 0);

# ---------- 4: the lamp ----------
def room(a, on):
    C = (lambda lit, dark: lit) if on else (lambda lit, dark: dark); Z = [(-120, -80), (1560, -80), (1560, 980), (-120, 980)]
    a.fill(Z, C('#C9A865', INK), 0)
    if on: a.dots(Z, BRASS, 12, 3.4, 24)
    a.fill([(-120, 760), (1560, 730), (1560, 980), (-120, 980)], C('#8A6A34', '#0F1C17'), 0)
    if on: a.hatch([(-120, 760), (1560, 730), (1560, 980), (-120, 980)], '#6B5226', 12, 3, -1)
    a.fill([(560, 30), (1500, 10), (1500, 744), (560, 758)], C('#6B5226', '#0F1C17'), 0)
    st = R.getstate(); R.seed(44)
    cw, chh = 154, 116
    for i in range(6):
        for j in range(6):
            x, y = 580 + i * (cw + 2), 48 + j * (chh + 2) - i * 3; q = [(x, y), (x + cw - 10, y - 1), (x + cw - 10, y + chh - 10), (x, y + chh - 9)]; a.fill(q, C(INK, '#16282A'), 0)
            if on: a.many([line((x, y + chh - 9), (x + cw - 10, y + chh - 10), 6, (0, 0))], LAMP)
            if (i, j) in ((2, 2), (3, 2), (3, 3), (4, 2), (5, 2)): continue
            n = R.choice([2, 3, 3, 4]); w = (cw - 26) / n
            for k in range(n):
                X, h = x + 8 + k * w, R.uniform(.5, .9) * (chh - 14); t = R.uniform(-3, 5); q = [(X + t, y + chh - 11 - h), (X + w - 5 + t, y + chh - 11 - h), (X + w - 5, y + chh - 11), (X, y + chh - 11)]; col = R.choice([PAPER, CEL, LIT, SKY, OX])
                a.fill(q, C(col, '#1B3236'), 0)
                if on: a.many([line((X + 3, y + chh - 11 - h * .45), (X + w - 7, y + chh - 11 - h * .45), 5)], INK if col == OX else OX)
    R.setstate(st)
    # the three that nobody asked about, pinned where the shelf is empty
    X, Y = 898, 286
    q = [(X, Y), (X + 150, Y - 8), (X + 154, Y + 96), (X + 4, Y + 104)]; a.fill(q, C(PAPER, '#22403F'), 0)
    cl = lambda x, y, r_: [(x + r_ * math.cos(i * math.pi / 14), y + r_ * math.sin(i * math.pi / 14)) for i in range(28)]
    q2 = [(X + 176, Y + 22), (X + 300, Y + 8), (X + 312, Y + 168), (X + 188, Y + 180)]; a.fill(q2, C(CEL, '#22403F'), 0); q3 = [(X + 330, Y - 4), (X + 480, Y + 4), (X + 476, Y + 96), (X + 326, Y + 90)]; a.fill(q3, C(LAMP, '#22403F'), 0)
    if on:
        a.fill(cl(X + 48, Y + 48, 31), INK, 0).fill(cl(X + 48, Y + 48, 25), PAPER, 0).many([line((X + 48, Y + 48), (X + 48, Y + 27), 5), line((X + 48, Y + 48), (X + 64, Y + 56), 5)], INK).many([line((X + 92, Y + 28 + k * 20), (X + 136, Y + 25 + k * 20), 5) for k in range(3)], '#1F4B55')
        for dx, dy, t in ((238, 78, -12), (252, 116, 7)): a.add(f'<path fill="{OX}" d="{text("PAID", "rozha-latin", 44, X + dx - 48, Y + dy + 12, "start", t, 1)}"/>')
        a.add(f'<path fill="{OX}" d="{text("REPLY?", "rozha-latin", 36, X + 340, Y + 42, "start", 3, 1)}"/>').many([line((X + 344, Y + 62), (X + 456, Y + 67), 4)], OX)
        for x, y in ((X + 76, Y - 2), (X + 242, Y + 16), (X + 404, Y)): a.fill(cl(x, y, 9), OX, 0).many([line((x - 3, y + 3), (x + 14, y + 26), 4)], INK)
def lamp():
    a = Art(); room(a, False); a.save('4-dark'); b = Art(); room(b, True); b.save('4-lit')
    h = Art(); him(h, 402, 392, 300, 640, LAMP, 1)
    # his arm out, the hand lamp in it
    h.fill([(560, 566), (640, 636), (716, 610), (722, 646), (650, 714), (560, 700)], INK, 0, curve=True).fill([(706, 598), (738, 592), (752, 616), (742, 644), (712, 650), (698, 626)], INK, 0, curve=True)
    h.many([brush(smooth([(590, 600), (642, 640), (706, 612)], 6), 8)], LAMP)
    h.fill([(716, 602), (786, 574), (796, 604), (728, 632)], BRASS, 0).fill([(782, 562), (816, 548), (834, 602), (800, 616)], INK, 0).fill([(814, 550), (826, 548), (842, 596), (832, 602)], LAMP, 0).many([line((720, 606), (786, 580), 4)], LAMP); h.save('4-him')

# ---------- 5: the ledger ----------
BOOK = [(150, 120), (1290, 120), (1330, 800), (110, 800)]
import json
FIG = {f['id']: f['quote'] for f in json.load(open('content/evidence.json', encoding='utf8'))['figures']}
# (the case's own words, broken over two lines; the note in brackets is the figure's scope)
CASES = [('ARTC', 'artc.soak.ok', ['900,000 of 900,000 scheduled', 'requests succeeded'], ' (one-hour soak)'), ('InferScale', 'is.default', ['FIFO remains the', 'recommended default.'], ''), ('FleetRight', 'fr.measures', ['It measures how much load', 'a service shape can carry'], ''),
    ('KavachPay', 'kp.motto', ['Authority is not access.', 'It is a bound contract.'], ''), ('BharatTerminal', 'bt.scope', ['BharatTerminal does not', 'place live broker orders'], ''), ('NeuroFin', 'nf.tax', ['Tax optimization and', 'expense classification'], '')]
for _, i, ls, _n in CASES: assert ' '.join(ls) in FIG[i], i
def wide(t, size): text(t, 'kalam-ledger', size, 0, 0); f, gs, cm, u = K.FONTS['kalam-ledger']; return sum(gs[cm[ord(c)]].width for c in t) * size / u
def SRC(x, y, size, gap, step, room): # (a case whose line is too long for the column is written a little smaller)
    out = ''
    for i, (_, _, ls, n) in enumerate(CASES):
        T = [ls[0], ls[1] + n]; z = size * min(1, room / max(wide(t, size) for t in T)); out += ''.join(text(t, 'kalam-ledger', z, x, y + i * step + k * gap) for k, t in enumerate(T))
    return out
def book():
    a = Art(); Z = [(-120, -80), (1560, -80), (1560, 980), (-120, 980)]; a.fill(Z, DEEP, 0).hatch(Z, INK, 13, 3.4, 3)
    pool = [(720 + 780 * math.cos(t * math.pi / 16), 430 + 470 * math.sin(t * math.pi / 16)) for t in range(32)]; a.fill(pool, '#2C5F60', 2).dots(pool, SKY, 13, 3.6, 28); a.save('5-desk')
    b = Art(); b.fill([(122, 116), (1330, 112), (1364, 846), (92, 850)], INK, 2, o=.85).fill([(112, 96), (1328, 92), (1356, 826), (84, 830)], OX, 2).many([line((96, 824), (1346, 820), 7)], '#4F1217')
    L, Q = [(134, 88), (716, 98), (716, 806), (106, 800)], [(724, 98), (1306, 84), (1334, 796), (724, 806)]
    for off in (12, 6): b.fill([(x - off * .7, y + off) for x, y in L], CEL if off == 6 else '#9DB3A2', 0).fill([(x + off * .7, y + off) for x, y in Q], CEL if off == 6 else '#9DB3A2', 0)
    b.fill(L, PAPER, .8).fill(Q, PAPER, .8); b.fill([(660, 97), (716, 98), (716, 806), (650, 804)], CEL, 0).dots([(640, 97), (716, 98), (716, 806), (630, 804)], '#8FA898', 9, 2.6, 30).fill([(724, 98), (764, 97), (770, 805), (724, 806)], CEL, 0)
    b.many([[(136, 236 + i * 92), (690, 236 + i * 92), (690, 238.4 + i * 92), (136, 238.4 + i * 92)] for i in range(7)] + [[(760, 236 + i * 92), (1310, 236 + i * 92), (1310, 238.4 + i * 92), (760, 238.4 + i * 92)] for i in range(7)], '#8FB0A6').many([line((228, 92), (218, 800), 3, (0, 0)), line((1196, 88), (1212, 798), 3, (0, 0)), line((1204, 88), (1220, 798), 2, (0, 0))], OX)
    b.add(f'<path fill="{OX}" d="{text("Cases", "rozha-latin", 66, 256, 188, "start", 0, 1)}{text("Source", "rozha-latin", 66, 800, 188, "start", 0, 1)}"/>')
    names = ['ARTC', 'InferScale', 'FleetRight', 'KavachPay', 'BharatTerminal', 'NeuroFin']
    b.add(f'<path fill="{INK}" d="' + ''.join(text(str(i + 1), 'kalam-ledger', 54, 172, 312 + i * 92, 'middle') + text(n, 'kalam-ledger', 60, 262, 312 + i * 92) for i, n in enumerate(names)) + SRC(792, 280, 29, 33, 92, 392) + '"/>'); b.save('5-book')
    for i in range(6): # what covers each line until the pen has written it
        c = Art(); y = 239 + i * 92; c.fill([(236, y), (632, y), (632, y + 88), (236, y + 88)], PAPER, 0); c.save(f'5-hide{i + 1}', (236, y, 396, 88))
        d = Art(); y = 239 + i * 92; d.fill([(774, y), (1190, y), (1190, y + 88), (774, y + 88)], PAPER, 0); d.save(f'5-src{i + 1}', (774, y, 416, 88))
        e = Art(); y = 296 + i * 92; e.many([brush(smooth([(1236, y - 14), (1252, y + 8), (1262, y + 6), (1296, y - 42)], 6), 12, (.2, .5))], OX); e.save(f'5-tick{i + 1}', (1220, y - 60, 90, 84))
    p = Art() # the pen, a hand and a sleeve in silhouette, the nib at (262, 300)
    p.fill([(262, 302), (272, 282), (372, 150), (388, 162), (284, 292)], INK, 0).fill([(262, 302), (270, 284), (282, 293)], BRASS, 0).many([line((284, 278), (374, 158), 3)], LIT)
    p.fill([(296, 268), (322, 232), (352, 214), (384, 222), (412, 250), (436, 296), (426, 352), (386, 366), (350, 356), (322, 332), (306, 304)], INK, 0, curve=True)
    # the fingers folded behind, each with its own knuckle; the forefinger and thumb on the pen
    for k, (x, y) in enumerate([(318, 344), (330, 356), (346, 364)]): p.fill([(x - 26, y - 34), (x - 8, y - 46), (x + 26, y - 30), (x + 34, y - 6), (x + 12, y + 6), (x - 20, y - 8)], INK, 0, curve=True).many([brush(smooth([(x - 25, y - 30), (x - 20, y - 8), (x + 10, y + 5)], 6), 4)], SKY)
    p.fill([(282, 284), (296, 252), (326, 222), (356, 212), (366, 230), (338, 248), (316, 272), (298, 292)], INK, 0, curve=True).fill([(290, 296), (306, 276), (334, 268), (356, 280), (346, 300), (318, 304), (300, 306)], INK, 0, curve=True)
    p.many([brush(smooth([(283, 284), (297, 252), (326, 221), (356, 211), (388, 222)], 8), 4), brush(smooth([(298, 292), (316, 272), (338, 249)], 6), 3), brush(smooth([(291, 297), (306, 306), (345, 301), (357, 282)], 6), 3.4), brush(smooth([(322, 226), (330, 236)], 4), 2.4), brush(smooth([(352, 316), (380, 330), (410, 326)], 6), 2.6)], LIT)
    p.many([line((284, 290), (374, 158), 5)], INK)
    p.fill([(396, 262), (452, 292), (700, 620), (1040, 1240), (590, 1240), (380, 360)], INK, 0).many([brush(smooth([(440, 286), (560, 430), (700, 620)], 8), 5)], LAMP).fill([(392, 268), (440, 284), (418, 362), (376, 352)], PAPER, 0); p.save('5-pen', (250, 140, 800, 1100))
    s_ = Art(); crown, brim, band = fedora(1180, 860, 760)
    for z in (crown, brim): s_.fill(rot(z, 1180, 860, 10), INK, 0, curve=True)
    s_.save('5-hat')

# ---------- pages 4 and 5 for a phone: tall ----------
PW, PH = 780, 1560
def room_p(a, on):
    C = (lambda lit, dark: lit) if on else (lambda lit, dark: dark); Z = [(-70, -130), (850, -130), (850, 1690), (-70, 1690)]
    a.fill(Z, C('#6B5226', '#0F1C17'), 0); st = R.getstate(); R.seed(45); cw, ch = 196, 158
    for i in range(5):
        for j in range(10):
            x, y = -62 + i * cw, -60 + j * ch - i * 4; q = [(x, y), (x + cw - 14, y - 1), (x + cw - 14, y + ch - 14), (x, y + ch - 13)]; a.fill(q, C(INK, '#16282A'), 0)
            if on: a.many([line((x, y + ch - 12), (x + cw - 14, y + ch - 13), 8, (0, 0))], LAMP)
            n = R.choice([2, 3, 3, 4]); w = (cw - 34) / n
            for k in range(n):
                X, h = x + 10 + k * w, R.uniform(.5, .9) * (ch - 20); t = R.uniform(-4, 6); b = y + ch - 15; q = [(X + t, b - h), (X + w - 6 + t, b - h), (X + w - 6, b), (X, b)]; col = R.choice([PAPER, CEL, LIT, SKY, OX]); a.fill(q, C(col, '#1B3236'), 0)
                if on: a.many([line((X + 4, b - h * .55), (X + w - 9, b - h * .55), 6)], INK if col == OX else OX)
    R.setstate(st); cl = lambda x, y, r_: [(x + r_ * math.cos(i * math.pi / 14), y + r_ * math.sin(i * math.pi / 14)) for i in range(28)]
    A, B, D = [(300, 330), (520, 318), (526, 462), (306, 476)], [(556, 410), (738, 392), (752, 612), (574, 630)], [(330, 560), (536, 570), (530, 700), (322, 690)]
    for q, col in ((A, PAPER), (B, CEL), (D, LAMP)): a.fill(q, C(col, '#22403F'), 0)
    if on:
        a.fill(cl(366, 398, 46), INK, 0).fill(cl(366, 398, 37), PAPER, 0).many([line((366, 398), (366, 367), 7), line((366, 398), (390, 410), 7)], INK).many([line((430, 366 + k * 30), (500, 362 + k * 30), 7) for k in range(3)], '#1F4B55')
        for x, y, t in ((592, 508, -12), (596, 566, 7)): a.add(f'<path fill="{OX}" d="{text("PAID", "rozha-latin", 62, x, y, "start", t, 1)}"/>')
        a.add(f'<path fill="{OX}" d="{text("REPLY?", "rozha-latin", 50, 346, 632, "start", 3, 1)}"/>').many([line((350, 660), (510, 667), 6)], OX)
        for x, y in ((410, 326), (648, 402), (434, 566)): a.fill(cl(x, y, 13), OX, 0).many([line((x - 4, y + 4), (x + 20, y + 36), 5)], INK)
def lamp_p():
    a = Art(PW, PH); room_p(a, False); a.save('4-dark-p'); b = Art(PW, PH); room_p(b, True); b.save('4-lit-p')
    h = Art(PW, PH); him(h, 250, 960, 330, 800, LAMP, 1)
    h.fill([(420, 1180), (540, 1190), (606, 1100), (640, 1120), (580, 1260), (430, 1330)], INK, 0, curve=True).fill([(590, 1104), (612, 1076), (644, 1080), (656, 1112), (636, 1140), (600, 1134)], INK, 0, curve=True)
    h.many([brush(smooth([(452, 1176), (536, 1190), (600, 1104)], 6), 9)], LAMP)
    h.fill([(610, 1100), (596, 1016), (632, 1008), (646, 1094)], BRASS, 0).fill([(580, 1020), (570, 978), (638, 966), (644, 1006)], INK, 0).fill([(569, 980), (567, 966), (636, 954), (638, 968)], LAMP, 0).many([line((612, 1092), (600, 1018), 5)], LAMP); h.save('4-him-p')
def book_p():
    a = Art(PW, PH); Z = [(-70, -130), (850, -130), (850, 1690), (-70, 1690)]; a.fill(Z, DEEP, 0).hatch(Z, INK, 15, 4, 3); pool = [(390 + 470 * math.cos(t * math.pi / 16), 760 + 830 * math.sin(t * math.pi / 16)) for t in range(32)]; a.fill(pool, '#2C5F60', 2).dots(pool, SKY, 16, 4.4, 28)
    a.fill([(26, 256), (770, 250), (778, 1478), (20, 1486)], INK, 2, o=.85).fill([(14, 232), (758, 226), (766, 1456), (8, 1462)], OX, 2)
    for off in (14, 7): a.fill([(36 - off, 236 + off), (742 + off, 232 + off), (748 + off, 1436 + off), (30 - off, 1442 + off)], CEL if off == 7 else '#9DB3A2', 0)
    q = [(36, 232), (742, 228), (748, 1436), (30, 1442)]; a.fill(q, PAPER, .8); a.many([[(40, 408 + i * 160), (742, 408 + i * 160), (742, 411 + i * 160), (40, 411 + i * 160)] for i in range(7)], '#8FB0A6').many([line((128, 234), (124, 1438), 4, (0, 0)), line((628, 232), (632, 1436), 4, (0, 0)), line((638, 232), (642, 1436), 3, (0, 0))], OX)
    a.add(f'<path fill="{OX}" d="{text("Six cases", "rozha-latin", 92, 160, 366, "start", 0, 1)}"/>'); names = ['ARTC', 'InferScale', 'FleetRight', 'KavachPay', 'BharatTerminal', 'NeuroFin']
    a.add(f'<path fill="{INK}" d="' + ''.join(text(str(i + 1), 'kalam-ledger', 74, 84, 522 + i * 160, 'middle') + text(n, 'kalam-ledger', 64, 158, 484 + i * 160) for i, n in enumerate(names)) + f'"/><path fill="{TEAL}" d="' + SRC(158, 524, 33, 34, 160, 452) + '"/>'); a.save('5-book-p')
    for i in range(6):
        y = 408 + i * 160; c = Art(PW, PH); c.fill([(140, y + 6), (618, y + 6), (618, y + 90), (140, y + 90)], PAPER, 0); c.save(f'5-hide{i + 1}-p', (140, y + 6, 476, 84))
        d = Art(PW, PH); d.fill([(140, y + 90), (616, y + 90), (616, y + 158), (140, y + 158)], PAPER, 0); d.save(f'5-src{i + 1}-p', (140, y + 90, 476, 68))
        e = Art(PW, PH); e.many([brush(smooth([(662, y + 84), (684, y + 116), (696, y + 113), (736, y + 40)], 6), 17, (.2, .5))], OX); e.save(f'5-tick{i + 1}-p', (646, y + 22, 104, 110))

# ---------- the ledger's cover, shut across the page ----------
def cover():
    a = Art(); Z = [(-120, -80), (1560, -80), (1560, 980), (-120, 980)]; a.fill(Z, OX, 0).dots(Z, '#6B191E', 9, 2.6, 45)
    a.fill([(-120, -80), (96, -80), (90, 980), (-120, 980)], '#4F1217', 1.5).many([line((96, -80), (90, 980), 5, (0, 0))], INK)
    box = lambda m: [(150 + m, 60 + m), (1380 - m, 56 + m), (1384 - m, 842 - m), (146 + m, 846 - m)]
    for m, w in ((0, 8), (20, 3)): q = box(m); a.many([line(q[i], q[(i + 1) % 4], w, (0, 0)) for i in range(4)], BRASS)
    for x, y, sx, sy in ((176, 84, 1, 1), (1354, 80, -1, 1), (1358, 818, -1, -1), (172, 822, 1, -1)): a.many([[(x, y), (x + 92 * sx, y), (x, y + 92 * sy)]], BRASS).many([line((x + 104 * sx, y), (x, y + 104 * sy), 4)], BRASS)
    a.save('cover')
    t = Art(); T = lambda s_, z, y, tr: ''.join(f'<path fill="{c}" transform="translate({d} {d})" d="{text(s_, "rozha-latin", z, 768, y, "middle", 0, tr)}"/>' for c, d in ((INK, z * .045), (LIT, 0)))
    t.add(T('THE', 62, 300, 8) + T('DALAL STREET', 150, 452, 5) + T('LEDGER', 218, 660, 12)).many([line((480, 286), (650, 284), 6), line((884, 284), (1056, 286), 6)], BRASS); t.save('cover-title')
    # and for a phone, tall
    a = Art(780, 1688); Z = [(-70, -140), (850, -140), (850, 1830), (-70, 1830)]; a.fill(Z, OX, 0).dots(Z, '#6B191E', 13, 3.8, 45).fill([(-70, -140), (58, -140), (54, 1830), (-70, 1830)], '#4F1217', 1.5).many([line((58, -140), (54, 1830), 7, (0, 0))], INK)
    box = lambda m: [(96 + m, 60 + m), (742 - m, 56 + m), (744 - m, 1628 - m), (94 + m, 1632 - m)]
    for m, w in ((0, 11), (26, 4)): q = box(m); a.many([line(q[i], q[(i + 1) % 4], w, (0, 0)) for i in range(4)], BRASS)
    for x, y, sx, sy in ((130, 94, 1, 1), (708, 90, -1, 1), (710, 1594, -1, -1), (128, 1598, 1, -1)): a.many([[(x, y), (x + 100 * sx, y), (x, y + 100 * sy)]], BRASS).many([line((x + 116 * sx, y), (x, y + 116 * sy), 5)], BRASS)
    a.save('cover-p'); t = Art(780, 1688); T = lambda s_, z, y, tr: ''.join(f'<path fill="{c}" transform="translate({d} {d})" d="{text(s_, "rozha-latin", z, 418, y, "middle", 0, tr)}"/>' for c, d in ((INK, z * .045), (LIT, 0)))
    t.add(T('THE', 66, 590, 9) + T('DALAL', 178, 760, 5) + T('STREET', 146, 910, 4) + T('LEDGER', 146, 1066, 4)).many([line((190, 572), (320, 570), 7), line((516, 570), (646, 572), 7)], BRASS); t.save('cover-title-p')

# ---------- 6: out into the street ----------
def street():
    h = Art(); him(h, 742, 430, 330, 700, LAMP, 1)
    h.fill([(960, 760), (1120, 744), (1132, 868), (970, 884)], BRASS, 0).many([line((960, 760), (1120, 744), 6), line((966, 800), (1126, 786), 3)], LAMP); h.save('6-him')

if __name__ == '__main__':
    import os; os.makedirs('public/film', exist_ok=True); want = sys.argv[1:]
    for f in [v for k, v in list(globals().items()) if k in ('city', 'board', 'behind', 'clock', 'receipt', 'telegram', 'lamp', 'book', 'lamp_p', 'book_p', 'cover', 'street')]:
        if not want or f.__name__ in want: R.seed(f.__name__); f(); print(f.__name__)
    import gzip
    for n in sorted(os.listdir('public/film')):
        b = open(f'public/film/{n}', 'rb').read(); print(f'{n:22} {len(b)/1024:7.1f} KB {len(gzip.compress(b, 9))/1024:6.1f} gz')

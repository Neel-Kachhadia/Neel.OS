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

# ---------- 1: the city at dusk, one street of light ----------
CAM, LOOK, FOV = (-9, -62, 88), (3, 160, 0), 930
def cam():
    d = [LOOK[i] - CAM[i] for i in range(3)]; L = math.hypot(*d); f = [v / L for v in d]; r = [f[1], -f[0], 0]; m = math.hypot(*r); r = [v / m for v in r]
    return f, r, [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
F, RT, UP = cam()
def P3(x, y, z=0):
    v = (x - CAM[0], y - CAM[1], z - CAM[2]); dot = lambda a: sum(i * k for i, k in zip(v, a)); d = max(4, dot(F)); return (720 + dot(RT) * FOV / d, 470 - dot(UP) * FOV / d)
SW = 8.5 # half the street
def bend(y): return 5.5 * math.sin(y / 92) # the street's slow curve
def city():
    sky = Art(); B = [(-120, -80), (1560, -80), (1560, 300), (-120, 300)]
    sky.fill(B, TEAL, 0).fade_dots((-120, -80, 1680, 330), SKY, 12, .6, 6)
    hz = P3(0, 2600)[1]
    # the low sun's band behind the harbour, cut in strips
    for y, h, c, o in [(hz - 46, 60, DUSK, None), (hz - 20, 34, '#C98A55', None), (hz - 78, 9, DUSK, None), (hz - 98, 4, DUSK, None)]: sky.fill([(-120, y), (1560, y - 5), (1560, y + h), (-120, y + h)], c, 2.6, 120)
    for x0, x1, y, w in [(-120, 420, hz - 128, 20), (820, 1560, hz - 142, 26), (300, 900, hz - 178, 13), (1050, 1500, hz - 70, 9)]: sky.many([brush(smooth([(x0, y + 5), (x0 * .6 + x1 * .4, y - 5), (x1, y + 3)], 12), w, (.45, .45), .3)], DEEP)
    sky.save('1-sky')
    a = Art(); lo = 1010
    # the sea, then the ground the blocks stand on
    a.fill([(-120, hz), (1560, hz), (1560, hz + 70), (-120, hz + 70)], SKY, 0).many([line((x, y), (x + w, y), 2.4) for x, y, w in [(R.uniform(-100, 1400), hz + 5 + R.random() ** 1.6 * 44, R.uniform(30, 150)) for _ in range(46)]], '#C98A55', .8)
    for x, s in [(188, 1), (330, .6), (1130, 1.2), (1265, .7)]:
        a.many([[(x - 34 * s, hz + 2), (x + 36 * s, hz + 1), (x + 28 * s, hz + 11 * s), (x - 28 * s, hz + 11 * s)], [(x - 8 * s, hz + 2), (x - 8 * s, hz - 11 * s), (x + 9 * s, hz - 11 * s), (x + 9 * s, hz + 2)], [(x - 1 * s, hz - 10 * s), (x - 1 * s, hz - 25 * s), (x + 3 * s, hz - 25 * s), (x + 3 * s, hz - 10 * s)]], INK)
    a.fill([(-120, hz + 48), (1560, hz + 44), (1560, lo), (-120, lo)], INK, 2, 90).fill([(-120, hz + 40), (260, hz + 34), (420, hz + 43), (820, hz + 38), (1180, hz + 42), (1560, hz + 32), (1560, hz + 78), (-120, hz + 84)], DEEP, 2, 60)
    # the street of light
    ys = [-54 + i * 14 for i in range(38)]; L = [P3(bend(y) - SW, y) for y in ys]; Q = [P3(bend(y) + SW, y) for y in ys]
    a.fill(L + Q[::-1], '#C9A865', 0); mid = lambda u: [P3(bend(y) + u, y) for y in ys]
    a.fill(mid(-5.4) + mid(5.4)[::-1], LIT, 0); a.fill(mid(-2.6) + mid(3)[::-1], LAMP, 0)
    a.many([brush(mid(u), 2.6, (.0, .4)) for u in (-2.2, -.6, 1.2, 2.8)], '#8A6A34')
    # the blocks, far to near, each with a roof, a front in shade, and (beside the street) a side in its light
    blocks = []; y = 420
    while y > -46:
        d = R.uniform(15, 21) * (1 + max(0, y) / 420)
        for sgn in (-1, 1):
            u = SW + 1.2
            for k in range(8):
                w = R.uniform(14, 24) * (1 + max(0, y) / 300) if k else R.uniform(12, 16); H = R.uniform(9, 20) if k else R.uniform(15, 25)
                if y < -12: H *= .62
                x0 = bend(y) + sgn * u; x1 = x0 + sgn * w; blocks.append((y + R.uniform(-1, 1), min(x0, x1), max(x0, x1), d - R.uniform(1.5, 3.5), H, sgn, k)); u += w + R.uniform(1.4, 3.2)
        y -= d
    blocks = [b for b in blocks if not (b[5] == 1 and 74 < b[0] < 112 and b[6] < 2)]; blocks.append((94, bend(94) + SW + 1.6, bend(94) + SW + 20, 17, 47, 1, -1))
    blocks.sort(key=lambda b: (-b[0], -abs(b[1] + b[2])))
    lines, wins, dark, side, roofs, pale, fr2 = [], [], [], [], [], [], []
    for by, x0, x1, d, H, sgn, k in blocks:
        q = lambda x, y, z: P3(x, y, z); y0, y1 = by, by + d; t = min(1, max(0, (by + 40) / 300)); near = 1 - t
        fr = [q(x0, y0, H), q(x1, y0, H), q(x1, y0, 0), q(x0, y0, 0)]
        if max(p[0] for p in fr) < -110 or min(p[0] for p in fr) > 1550 or min(p[1] for p in fr) > 985: continue
        inner = x1 if sgn < 0 else x0; sd = [q(inner, y0, H), q(inner, y1, H), q(inner, y1, 0), q(inner, y0, 0)]; rf = [q(x0, y0, H), q(x1, y0, H), q(x1, y1, H), q(x0, y1, H)]
        a.fill(rf, ['#28555C', '#2F6067', '#234A52'][int(R.random() * 3)] if k >= 0 else '#3E7A80', .5); a.fill(fr, DEEP if k else '#1B3F47', .5)
        lit = k <= 0; a.fill(sd, ('#B99552' if R.random() < .6 else '#A9853F') if lit else INK, .5)
        lw = .8 + 2.2 * near
        if lit: # the side the street lights: windows and a cornice in ink
            nz, ny = max(2, int(H / 5)), max(2, int(d / 4))
            for i in range(nz):
                for j in range(ny):
                    z, yy = (i + .28) * H / nz, y0 + (j + .25) * d / ny
                    (wins if R.random() < .5 else dark).append([q(inner, yy, z + H / nz * .5), q(inner, yy + d / ny * .5, z + H / nz * .5), q(inner, yy + d / ny * .5, z), q(inner, yy, z)])
        nz, nx = max(2, int(H / 6)), max(2, int((x1 - x0) / 4.4))
        for i in range(nz):
            for j in range(nx):
                if R.random() > (.2 if near > .3 else .12): continue
                z, xx = (i + .3) * H / nz, x0 + (j + .25) * (x1 - x0) / nx; wins.append([q(xx, y0, z + H / nz * .45), q(xx + (x1 - x0) / nx * .5, y0, z + H / nz * .45), q(xx + (x1 - x0) / nx * .5, y0, z), q(xx, y0, z)])
        if near > .25: a.dots(rf, DEEP, 6, 1.6, 28); a.hatch(fr, INK, 6, 1.7, 62)
        if dark: a.many(dark, INK)
        if wins: a.many(wins, LIT)
        dark, wins = [], []
        # its edges, brushed; a lit parapet along the street
        a.many([line(rf[0], rf[1], lw), line(rf[1], rf[2], lw * .7), line(rf[3], rf[0], lw * .7)] if near > .2 else [line(rf[0], rf[1], lw)], INK)
        if lit: a.many([line(sd[0], sd[1], lw * 1.1)], LAMP)
        # on the roof: a stair head, a water tank
        if near > .2 and R.random() < .7:
            xx, yy, w = x0 + (x1 - x0) * R.uniform(.2, .6), y0 + d * R.uniform(.3, .6), 3.2; f2 = [q(xx, yy, H + 3), q(xx + w, yy, H + 3), q(xx + w, yy, H), q(xx, yy, H)]; a.fill([q(xx, yy, H + 3), q(xx + w, yy, H + 3), q(xx + w, yy + w, H + 3), q(xx, yy + w, H + 3)], SKY, .3); a.fill(f2, INK, .3)
        if k == -1: # the exchange: its stepped tower and its clock
            for i in range(6): xx = x0 + 1.4 + i * (x1 - x0 - 2.8) / 5; a.many([line(q(xx, y0, H - 1), q(xx, y0, 3), 2.2)], CEL)
            c0, c1 = x0 + 4, x1 - 4; T = [q(c0, y0 + 2, H + 13), q(c1, y0 + 2, H + 13), q(c1, y0 + 2, H), q(c0, y0 + 2, H)]; a.fill([q(c0, y0 + 2, H + 13), q(c1, y0 + 2, H + 13), q(c1, y0 + 12, H + 13), q(c0, y0 + 12, H + 13)], SKY, .4); a.fill([q(c0, y0 + 2, H + 13), q(c0, y0 + 12, H + 13), q(c0, y0 + 12, H), q(c0, y0 + 2, H)], '#C9A865', .4); a.fill(T, TEAL, .4)
            X, Y = q((c0 + c1) / 2, y0 + 2, H + 6.6); r = 24; circ = lambda r: [(X + r * math.cos(i * math.pi / 14), Y + r * math.sin(i * math.pi / 14)) for i in range(28)]
            a.fill(circ(r + 4), BRASS, 0).fill(circ(r), PAPER, 0).many([line((X, Y), (X + 3, Y - 18), 3.4), line((X, Y), (X + 13, Y + 5), 4)], INK)
            a.many([line(q((c0 + c1) / 2, y0 + 5, H + 13), q((c0 + c1) / 2, y0 + 5, H + 24), 2.6)], INK)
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
    t = Art(); X, Y = P3(bend(52) + .4, 52); box = lambda x0, x1, y0, y1, z0, z1: ([P3(x0, y0, z1), P3(x1, y0, z1), P3(x1, y0, z0), P3(x0, y0, z0)], [P3(x0, y0, z1), P3(x1, y0, z1), P3(x1, y1, z1), P3(x0, y1, z1)])
    b0 = bend(52) - 1.7; fr, tp = box(b0, b0 + 4.4, 48, 64, .6, 5.8); t.fill([P3(b0 - 4, 47), P3(b0 + 4, 47), P3(b0 + 4, 63), P3(b0 - 4, 63)], '#8A6A34', 0, o=.7)
    t.fill(tp, '#9A2D30', .3).fill(fr, OX, .3); m = lambda u, v: (fr[0][0] + (fr[1][0] - fr[0][0]) * u + (fr[3][0] - fr[0][0]) * v, fr[0][1] + (fr[1][1] - fr[0][1]) * u + (fr[3][1] - fr[0][1]) * v)
    t.many([[m(u, .2), m(u + .22, .2), m(u + .22, .52), m(u, .52)] for u in (.08, .39, .7)], LAMP).many([[m(.06, .66), m(.94, .66), m(.94, .74), m(.06, .74)]], CEL)
    t.many([line(tp[0], tp[1], 3), line(tp[1], tp[2], 2), line(tp[2], tp[3], 2), line(tp[3], tp[0], 2), line(fr[0], fr[3], 2.4), line(fr[1], fr[2], 2.4), line(fr[2], fr[3], 3)], INK).many([line(P3(b0 + 2.2, 56, 5.8), P3(b0 + 2.2, 48, 12), 2)], INK); t.save('1-tram', (690, 600, 120, 150))
    # nearest: a roof's edge with a tank, a wire and crows, dark against it all
    g = Art(); g.fill([(-120, 772), (210, 800), (330, 842), (420, 980), (-120, 980)], INK, 3).fill([(1080, 980), (1160, 838), (1290, 806), (1560, 786), (1560, 980)], INK, 3)
    g.fill([(34, 640), (170, 632), (176, 772), (30, 776)], INK, 2).many([line((52, 770), (48, 812), 9), line((156, 770), (160, 812), 9)], INK).many([line((34, 640), (170, 632), 4), line((170, 634), (175, 770), 3)], LAMP)
    g.many([line((210, 800), (332, 842), 4), line((1160, 838), (1290, 806), 4), line((1290, 806), (1560, 786), 4)], LAMP).many([brush(smooth([(1290, 700), (1420, 728), (1570, 700)], 14), 2.4, (0, 0)), line((1300, 806), (1296, 690), 7)], INK)
    for x, y, s in [(1352, 717, 1), (1390, 723, .9), (1484, 721, 1.05), (262, 812, 1.2)]: g.fill([(x - 15 * s, y - 3 * s), (x - 3 * s, y - 12 * s), (x + 5 * s, y - 20 * s), (x + 12 * s, y - 19 * s), (x + 20 * s, y - 15 * s), (x + 11 * s, y - 12 * s), (x + 6 * s, y - 2 * s), (x - 4 * s, y + 1 * s), (x - 24 * s, y + 7 * s)], INK, 0)
    g.many([[(1392, 694), (1412, 694), (1414, 730), (1390, 730)], [(1420, 700), (1446, 702), (1444, 744), (1422, 742)]], OX); g.save('1-near')

# ---------- 2: everyone watches the board ----------
def head(a, x, y, r, cap, body, rim=LIT):
    """Someone in the crowd, from behind: shoulders, neck, a cap. Flat ink with the board's light along the top."""
    a.fill([(x - r * 2.5, y + r * 6), (x - r * 2.45, y + r * 2.6), (x - r * 1.9, y + r * 1.75), (x - r * .7, y + r * 1.25), (x - r * .5, y + r * .5), (x + r * .5, y + r * .5), (x + r * .7, y + r * 1.25), (x + r * 1.9, y + r * 1.75), (x + r * 2.45, y + r * 2.6), (x + r * 2.5, y + r * 6)], body, 0, curve=False)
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
def chalk(x, y, w, k): # a price nobody can read: strokes, never figures
    out = []; u = w / 5
    for i in range(k): X = x + i * u * 1.25; out.append(brush(smooth([(X, y - u * .6), (X + u * .5, y - u * .8 * R.random()), (X + u * .3, y + u * .1), (X + u * .7, y + u * .5 * R.random() + u * .2), (X + u * .1, y + u * .7)], 4), 4.4, (.3, .3), .4))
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
    c.fill([(476, 960), (498, 720), (512, 590), (536, 590), (548, 730), (556, 960)], INK, 0).fill([(506, 596), (502, 566), (514, 548), (536, 548), (544, 570), (538, 598)], INK, 0, curve=True).fill([(498, 552), (560, 536), (568, 500), (506, 514)], PAPER, 1).many([line((516, 532), (552, 522), 4), line((514, 543), (540, 536), 3)], OX); c.save('2-crowd')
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
    s_.fill(rot([(560, 640), (960, 640), (1000, 900), (520, 900)], 760, 640, -16), INK, 0); s_.save('3-hat')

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
    b.add(f'<path fill="{INK}" d="' + ''.join(text(str(i + 1), 'kalam-ledger', 54, 172, 312 + i * 92, 'middle') + text(n, 'kalam-ledger', 60, 262, 312 + i * 92) + text('README, line by line', 'kalam-ledger', 38, 800, 308 + i * 92) for i, n in enumerate(names)) + '"/>'); b.save('5-book')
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
    a.add(f'<path fill="{INK}" d="' + ''.join(text(str(i + 1), 'kalam-ledger', 74, 84, 522 + i * 160, 'middle') + text(n, 'kalam-ledger', 66, 158, 506 + i * 160) for i, n in enumerate(names)) + f'"/><path fill="{TEAL}" d="' + ''.join(text('README, line by line', 'kalam-ledger', 40, 160, 556 + i * 160) for i in range(6)) + '"/>'); a.save('5-book-p')
    for i in range(6):
        y = 408 + i * 160; c = Art(PW, PH); c.fill([(140, y + 6), (618, y + 6), (618, y + 112), (140, y + 112)], PAPER, 0); c.save(f'5-hide{i + 1}-p', (140, y + 6, 476, 106))
        d = Art(PW, PH); d.fill([(140, y + 112), (616, y + 112), (616, y + 156), (140, y + 156)], PAPER, 0); d.save(f'5-src{i + 1}-p', (140, y + 112, 476, 44))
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

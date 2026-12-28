"""The hall of the cotton exchange and the city behind it, as a table-top set. Clouds and bales are cotton, the rain is thread, the city is carved wood."""
from kit import *
import clerk as K
DESK = .80; BOOK = V((1.02, 0, DESK + .052))
def arch(cx, y, w, h, top, mat, C, d=.34, seed=0, turn=None):
    T = turn or Matrix(); n = 14; R = w * .5; pts = []  # one bay: a wall with a pointed opening
    for i in range(n + 1): a = math.pi * .5 * (i / n); pts.append((-R + (1 - math.cos(a * .86)) * R / (1 - math.cos(math.pi * .43)), h + math.sin(a * .86) / math.sin(math.pi * .43) * R * 1.25))
    prof = pts + [(-x, z) for x, z in pts[-2::-1]]; P = w * .5 + .2; vs, fs = [], []
    for yy in (-d / 2, d / 2):
        for x, z in prof: vs += [(cx + x, y + yy, z), (cx + (x / R) * P, y + yy, top)]
    m = len(prof)
    for s in (0, 1):
        for i in range(m - 1): a = s * 2 * m + 2 * i; f = (a, a + 1, a + 3, a + 2); fs.append(f if s == 0 else f[::-1])
    for i in range(m - 1): a = 2 * i; b = a + 2 * m; fs.append((a + 2, b + 2, b, a))
    mesh('wall', [T @ V(v) for v in vs], fs, mat['stone'], False, vs, C)
    for sx in (-1, 1): box('pier', (.21, d - .004, top - h), mat['stone'], T @ Matrix.Translation((cx + sx * (R + .1), y, (top + h) / 2)), 0, C)
    for r, yo in ((.05, -d / 2 - .01), (.028, -d / 2 - .045)): limb('mould', [T @ V((cx + x * 1.05, y + yo, z + .02)) for x, z in prof], [(r, r)] * len(prof), mat['stone2'], 60, seg=10, coll=C, seed=seed)
def column(x, y, h, mat, C, T=Matrix()):
    prof = [(.24, 0), (.24, .1), (.2, .12), (.215, .17), (.17, .2), (.135, .25), (.128, h * .5), (.12, h - .32), (.15, h - .3), (.13, h - .27), (.16, h - .16), (.215, h - .07), (.22, h - .05), (.22, h)]
    lathe('col', prof, mat['stone2'], T @ Matrix.Translation((x, y, 0)), 28, C)
    for k in range(10): a = k / 10 * 2 * math.pi; c, s = math.cos(a), math.sin(a); limb('leaf', [T @ V((x + c * .13, y + s * .13, h - .28)), T @ V((x + c * .175, y + s * .175, h - .17)), T @ V((x + c * .235, y + s * .235, h - .115))], [(.032, .014), (.034, .014), (.012, .008)], mat['stone2'], 8, seg=8, coll=C, seed=k)
def bale(x, y, z, s, rot, mat, C, seed):
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z'); a, b, c = s; R = random.Random(seed)
    limb('bale', [T @ V((-a / 2 + .02, 0, 0)), T @ V((0, 0, 0)), T @ V((a / 2 - .02, 0, 0))], [(b / 2, c / 2)] * 3, mat['sack'], 16, seg=26, coll=C, power=5, wob=.05, seed=seed)
    for k in (-.33, 0, .33): limb('hoop', [T @ V((k * a + math.sin(j * 1.7) * .004, math.cos(t) * b * .53 * (abs(math.cos(t)) ** 5 + abs(math.sin(t)) ** 5) ** -.2, math.sin(t) * c * .53 * (abs(math.cos(t)) ** 5 + abs(math.sin(t)) ** 5) ** -.2)) for j, t in enumerate([i / 20 * 2 * math.pi for i in range(21)])], [.008] * 21, mat['rope'], 60, seg=6, coll=C)
    fl = [(R.uniform(-.5, .5) * a, R.uniform(-.5, .5) * b, c * .5, .05, .05, .03) for _ in range(9)] + [(a / 2 * R.choice((-1, 1)), R.uniform(-.4, .4) * b, R.uniform(-.3, .4) * c, .03, .05, .05) for _ in range(8)]
    return [tuple(T @ V(f[:3])) + f[3:] for f in fl]
def tower(x, y, z, k, mat, C):
    B = lambda s, dz, m=mat['city'], dx=0, dy=0, b=.03: box('tw', [q * k for q in s], m, Matrix.Translation((x + dx * k, y + dy * k, z + dz * k)), b * k, C, seed=int(dz * 10))
    B((1.3, 1.3, 1.4), .7); B((1.0, 1.0, 3.4), 3.0); B((1.2, 1.2, .16), 4.7); B((1.0, 1.0, 1.0), 5.3); B((1.24, 1.24, .14), 5.85)
    for dx, dy, ax in ((0, -.52, 'X'), (.52, 0, 'Y')): lathe('clock', [(.36 * k, 0), (.36 * k, .05 * k)], mat['dial'], Matrix.Translation((x + dx * k, y + dy * k, z + 5.3 * k)) @ Matrix.Rotation(math.pi / 2, 4, ax), 32, C)
    for a, l in ((-.6, .3), (.9, .2)): box('clockhand', (.035 * k, .02 * k, l * k), mat['dark'], Matrix.Translation((x, y - .59 * k, z + 5.3 * k)) @ Matrix.Rotation(a, 4, 'Y') @ Matrix.Translation((0, 0, l * k / 2)), .002, C)
    for i in range(4): a = i * math.pi / 2 + math.pi / 4; lathe('pin', [(.09 * k, 0), (.08 * k, .5 * k), (.12 * k, .52 * k), (.01, .95 * k)], mat['city2'], Matrix.Translation((x + math.cos(a) * .78 * k, y + math.sin(a) * .78 * k, z + 5.9 * k)), 10, C)
    lathe('spire', [(.62 * k, 0), (.6 * k, .3 * k), (.45 * k, .75 * k), (.2 * k, 1.15 * k), (.16 * k, 1.5 * k), (.2 * k, 1.53 * k), (.03 * k, 2.1 * k), (.01, 2.7 * k)], mat['roof'], Matrix.Translation((x, y, z + 5.9 * k)), 20, C)
    for j in range(3):
        for dx in (-.25, .25): box('win', (.16 * k, .04 * k, .55 * k), mat['lit'] if (j + (dx > 0)) % 3 == 0 else mat['dark'], Matrix.Translation((x + dx * k, y - .5 * k, z + (1.9 + j * .95) * k)), .01, C)
def city(mat, C):
    R = random.Random(11); far = []
    for i in range(64):
        x = R.uniform(-17, 9); y = R.uniform(7.5, 15.5); w, h = R.uniform(.7, 1.6), R.uniform(.9, 2.7) * (1 if y < 12 else 1.4); m = mat[R.choice(('city', 'city2', 'city3'))]; b = -1.8
        box('house', (w, 1.0, h), m, Matrix.Translation((x, y, b + h / 2)), .03, C, seed=i)
        if R.random() < .55: vs = [(-w / 2 - .08, -.58, 0), (w / 2 + .08, -.58, 0), (w / 2 + .08, .58, 0), (-w / 2 - .08, .58, 0), (-w / 2, 0, .42), (w / 2, 0, .42)]; mesh('gable', [V(v) + V((x, y, b + h)) for v in vs], [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5), (3, 2, 1, 0)], mat['roof'], False, vs, C)
        else: box('parapet', (w + .1, 1.08, .1), mat['city2'], Matrix.Translation((x, y, b + h)), .02, C)
        for a in range(int(w / .33)):
            for c in range(int(h / .55)): box('win', (.13, .03, .26), mat['lit'] if R.random() < .22 else mat['dark'], Matrix.Translation((x - w / 2 + .25 + a * .33, y - .5, b + .4 + c * .55)), .004, C)
    tower(-6.2, 10.5, -1.8, 1.0, mat, C)
    for x, y, s in ((-10.5, 12.5, 1.3), (.6, 13, 1.1)): lathe('dome', [(1.0 * s, 0), (1.0 * s, 1.9 * s), (1.12 * s, 1.95 * s), (1.0 * s, 2.05 * s), (1.02 * s, 2.3 * s), (.85 * s, 2.8 * s), (.5 * s, 3.2 * s), (.14 * s, 3.38 * s), (.16 * s, 3.6 * s), (.02, 4.1 * s)], mat['roof'], Matrix.Translation((x, y, -1.8)), 28, C)
    for i, (x, y) in enumerate(((-3.4, 12), (-2.7, 12.4), (-13, 11))): lathe('chimney', [(.24, 0), (.16, 4.6 + i * .3), (.21, 4.65 + i * .3), (.2, 4.85 + i * .3)], mat['city3'], Matrix.Translation((x, y, -1.8)), 16, C); far += [(x + j * .3 + .1, y, 3.3 + i * .3 + j * .26, .16 + j * .07, .16 + j * .06, .13 + j * .05) for j in range(6)]
    fluff('smoke', far, mat['smoke'], 700, .22, 3, .005, .5, C)
    cl = []  # the storm is cotton wool
    for i in range(70):
        x, y, z = R.uniform(-24, 12), R.uniform(17.5, 21), 1.0 + 9 * (i / 70); s = R.uniform(.7, 1.7)
        for j in range(7): cl.append((x + R.uniform(-1.6, 1.6) * s, y + R.uniform(-.4, .4), z + R.uniform(-.45, .5) * s, .85 * s * R.uniform(.5, 1), .7 * s, .6 * s * R.uniform(.5, 1)))
    for i in range(34):
        x, y, z = R.uniform(-21, -18), R.uniform(-9, 14), .5 + 8 * (i / 34); s = R.uniform(1, 1.8)
        for j in range(6): cl.append((x + R.uniform(-.4, .4), y + R.uniform(-1.6, 1.6) * s, z + R.uniform(-.45, .5) * s, .7 * s, .85 * s * R.uniform(.5, 1), .6 * s * R.uniform(.5, 1)))
    for i in range(20):
        x, y = R.uniform(-15, -9), R.uniform(-7, 6); w, h = R.uniform(.8, 1.5), R.uniform(1.6, 3.6); box('house', (1.0, w, h), mat[R.choice(('city', 'city2', 'city3'))], Matrix.Translation((x, y, -1.8 + h / 2)), .03, C, seed=i)
        for a in range(int(w / .33)):
            for c in range(int(h / .55)): box('win', (.03, .13, .26), mat['lit'] if R.random() < .22 else mat['dark'], Matrix.Translation((x + .5, y - w / 2 + .25 + a * .33, -1.4 + c * .55)), .004, C)
    for c in cl: ball('cloudcore', [q * .86 for q in c[3:]], mat['cloud'], Matrix.Translation(c[:3]), 2, C)
    fluff('cloud', cl, mat['cloud'], 330, .55, 5, .013, .84, C)
def balance(sw, mat, C, at=V((1.62, .16, DESK))):
    T = Matrix.Translation(at) @ Matrix.Rotation(math.radians(-24), 4, 'Z'); b = mat['brass']; lathe('base', [(.13, 0), (.13, .02), (.1, .035), (.045, .05), (.022, .09), (.017, .3), (.024, .33), (.015, .36), (.014, .5), (.028, .53), (.01, .57)], b, T, 28, C); a = math.radians(sw); L = .25; c = T @ V((0, 0, .5)); u = (T.to_3x3() @ V((math.cos(a), 0, math.sin(a)))); limb('beam', [c - u * L, c - u * L * .5 + V((0, 0, .014)), c, c + u * L * .5 + V((0, 0, .014)), c + u * L], [.007, .011, .016, .011, .007], b, 16, seg=10, coll=C); out = []
    for s in (-1, 1):
        e = c + u * L * s; q = e - V((0, 0, .3)) + (T.to_3x3() @ V((math.sin(a) * .1, 0, 0)))
        for k in range(3): t = k * 2.094; limb('cord', [e, q + V((math.cos(t) * .1, math.sin(t) * .1, .006))], [.0022, .0022], b, 2, seg=5, coll=C)
        lathe('pan', [(.02, -.03), (.07, -.022), (.1, 0), (.105, .008), (.098, .006), (.066, -.014), (.01, -.02)], b, Matrix.Translation(q), 28, C); out.append(q)
    return out
def book(lift, mat, C):
    """lift: 0..1, how far the blow's wind has thrown the loose pages"""
    c = BOOK; box('cover', (.56, .42, .02), mat['red'], Matrix.Translation(c + V((0, 0, -.042))), .006, C); w = .265
    for s in (-1, 1):
        for k in range(7): z0 = -.034 + k * .0048; limb('leafblock', [c + V((s * .004, 0, z0 - .004)), c + V((s * w * .22, 0, z0 + .011)), c + V((s * w * .6, 0, z0 + .006)), c + V((s * (w - .002 * k), 0, z0 - .001))], [(.195 - .0012 * k, .0024)] * 4, mat['paper'], 12, seg=12, coll=C, power=8, up=V((0, 1, 0)).cross(V((s, 0, 0))) * s)
    for i, l in enumerate(lift):
        if l < .02: continue
        a = l * (.78 - i * .14); L = w; q = [c + V((.004, 0, .004))]; 
        for j in range(1, 6): t = a * (1 - .45 * (1 - j / 5)) ; q.append(q[-1] + V((math.cos(t), 0, math.sin(t))) * L / 5)
        limb('page', q, [(.19, .0012)] * 6, mat['paper'], 16, seg=10, coll=C, power=8, up=V((-1, 0, 1)))
    limb('ribbon', [c + V((.0, -.2, .006)), c + V((.03, -.225, -.02)), c + V((.05, -.235, -.05)), c + V((.045, -.24, -.12))], [(.012, .0016)] * 4, mat['red'], 12, seg=8, coll=C)
    for r in range(9): box('rule', (.2, .0016, .0006), mat['ink'], Matrix.Translation(c + V((-.135, -.15 + r * .034, .0085))), 0, C)
def stage(C):
    m = dict(stone=carved('stone', '#6e5238', '#8a6238', cut=11, tilt=.24, grain=1.8, wear=.5, rough=.75), stone2=carved('stone2', '#84663f', '#8a6238', cut=13, tilt=.3, grain=1.6, wear=.5, rough=.7), teak=carved('teak', '#5a2c17', '#a06a38', cut=9, tilt=.22, wear=.8, rough=.5), sack=cloth('sack', '#c3ae84', 210), rope=plain('rope', '#4a3420', .9), brass=K.M['brass'], red=K.M['red'], paper=paper(), ink=plain('ink', '#2b2f4a', .8), dark=plain('dark', '#0c1416', .5), lit=glow('lit', '#ffb45a', 5), dial=glow('dial', '#ffe2a8', 2.4), city=carved('city', '#4b6f72', '#5c4a3c', cut=5, wear=.6), city2=carved('city2', '#6d7f74', '#5c4a3c', cut=5, wear=.6), city3=carved('city3', '#35555e', '#5c4a3c', cut=5, wear=.6), roof=carved('roof', '#5b2f2b', '#5c4a3c', cut=6, wear=.6), cloud=cotton('cloud', '#a9bcc0', .5), smoke=cotton('smoke', '#8d9a9a'), cotton=cotton(), thread=plain('thread', '#7f9da3', .4), floor=carved('floor', '#6a5a48', '#8a6a44', cut=3, tilt=.03, wear=.5, rough=.22), water=water(), iron=plain('iron', '#1d1a19', .45, Metallic=.6))
    # floor: worn boards, wet
    R = random.Random(3)
    for i in range(34):
        y = -4.2 + i * .235; x = -9 + R.uniform(-1, 0)
        while x < 5: L = R.uniform(1.4, 2.8); box('board', (L - .012, .225, .06), m['floor'], Matrix.Translation((x + L / 2, y, -.03 + R.uniform(-.002, .002))), .006, C, seed=R.randint(0, 99)); x += L
    for i in range(-5, 3): arch(i * 1.9 + .3, 3.45, 1.5, 1.75, 3.6, m, C, seed=i); column(i * 1.9 + 1.25, 3.25, 1.95, m, C)
    TL = Matrix.Translation((-5.6, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')
    for i in range(-2, 3): arch(i * 1.9, 0, 1.5, 1.75, 3.6, m, C, seed=i, turn=TL); column(i * 1.9 + .95, -.2, 1.95, m, C, TL)
    for y in (3.45,): box('sill', (18, .5, .62), m['stone'], Matrix.Translation((-2, y, .31)), .03, C)
    for i in range(8): box('beam', (.2, 9, .24), m['teak'], Matrix.Translation((-6 + i * 1.5, 0, 3.55)), .02, C, seed=i)
    for i in range(24):  # the roof: boards, and one of them leaks
        box('roofboard', (13, .36, .05), m['teak'], Matrix.Translation((-2, -4.2 + i * .37, 3.72)), .01, C, seed=i)
    # desk
    box('top', (1.32, .72, .07), m['teak'], Matrix.Translation((1.42, .02, DESK - .035)), .018, C, seed=4); box('front', (1.2, .6, .7), m['teak'], Matrix.Translation((1.44, .03, .38)), .01, C, seed=5); box('plinth', (1.28, .68, .08), m['teak'], Matrix.Translation((1.44, .02, .04)), .012, C, seed=6)
    for x in (1.1, 1.46, 1.8): box('panel', (.26, .03, .42), m['teak'], Matrix.Translation((x, -.28, .4)), .012, C, seed=int(x * 9))
    for y in (-.13, .19): box('panelside', (.03, .24, .42), m['teak'], Matrix.Translation((.835, y, .4)), .012, C, seed=int(y * 90))
    for x, y in ((.79, -.32), (2.05, -.32)): box('corner', (.07, .07, .06), m['brass'], Matrix.Translation((x, y, DESK - .035)), .008, C)
    fl = []; bl = [(-1.15, 2.7, .22, .1), (-2.05, 2.75, .22, -.05), (-1.6, 2.75, .62, .03), (-3.1, 2.7, .22, .06), (-3.9, 2.75, .22, -.1), (-3.5, 2.75, .62, .05), (-3.2, 2.72, 1.02, -.04), (.2, 2.8, .22, .04), (1.1, 2.8, .22, -.03), (.65, 2.8, .62, .02), (2.1, 2.8, .22, 0), (2.0, 2.8, .62, .06), (-4.75, 1.4, .22, 1.5), (-4.75, .5, .22, 1.6), (-4.75, 1.0, .62, 1.55), (-4.8, -.8, .22, 1.6)]
    for i, (x, y, z, r) in enumerate(bl): fl += bale(x, y, z, (.84, .5, .4), r, m, C, i)
    fluff('balefluff', fl, m['cotton'], 420, .06, 4, .0011, .7, C); city(m, C)
    # hanging lamp over the desk
    lathe('shade', [(.02, .2), (.05, .18), (.07, .12), (.24, 0), (.235, -.01), (.06, .1), (.01, .17)], m['iron'], Matrix.Translation((.72, .42, 2.62)), 32, C); ball('bulb', .05, glow('bulb', '#ffd08a', 60), Matrix.Translation((.72, .42, 2.62)), 3, C); limb('cordlamp', [(.72, .42, 2.8), (.72, .42, 3.6)], [.006, .006], m['iron'], 2, seg=6, coll=C)
    return m
def rain(f, m, C):
    """rain is cut thread, hung in the arches, moved down on every second frame"""
    R = random.Random(5); cu = bpy.data.hair_curves.new('rain'); n = 1900; P = []; 
    for i in range(n): side = i % 5 == 0; x, y, z, l = R.uniform(-9, -6.2) if side else R.uniform(-15, 7), R.uniform(-5, 4) if side else R.uniform(3.9, 9.5), R.uniform(0, 7), R.uniform(.12, .4); z = 6.4 - ((z + f / 24 * 7.5) % 7.4); P += [(x, y, z), (x + l * .1, y, z + l)]
    cu.add_curves([2] * n); cu.attributes['position'].data.foreach_set('vector', np.asarray(P, np.float32).ravel()); r = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT'); r.data.foreach_set('value', np.full(2 * n, .0026, np.float32)); o = bpy.data.objects.new('rain', cu); C.objects.link(o); cu.materials.append(m['thread'])
def light(C):
    def area(nm, loc, to, size, col, e, sh='RECTANGLE', sy=None):
        l = bpy.data.lights.new(nm, 'AREA'); l.energy = e; l.color = rgb(col)[:3]; l.shape = sh; l.size = size; l.size_y = sy or size; o = bpy.data.objects.new(nm, l); o.location = loc; o.rotation_euler = (V(to) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); C.objects.link(o); return l
    s = bpy.data.lights.new('lampspot', 'SPOT'); s.energy = 380; s.color = rgb('#ffcf98')[:3]; s.spot_size = 2.1; s.spot_blend = .7; s.shadow_soft_size = .06; o = bpy.data.objects.new('lampspot', s); o.location = (.72, .42, 2.56); C.objects.link(o)
    area('key', (3.3, -2.6, 2.9), (.4, 0, 1.0), .4, '#ffd9ae', 185); area('rim', (-3.2, 2.2, 2.6), (.3, 0, 1.1), 1.0, '#7fd3e0', 520); area('sky', (-3, 22, 14), (-4, 12, 2), 16, '#7cb6c2', 30000); area('dusk', (-22, 9, 2.5), (-6, 13, 4), 7, '#ffa45c', 16000); area('cityfill', (-3, 4.6, 7), (-4, 12, 0), 8, '#7fbfca', 1500); area('west', (-9, 0, 8), (-17, 0, 2), 7, '#ffa869', 2600); area('hallfill', (1, -5, 3.2), (-1, 2, .6), 4, '#8fb0b0', 14)
    w = bpy.context.scene.world or bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = rgb('#1c4350'); bg.inputs[1].default_value = .16

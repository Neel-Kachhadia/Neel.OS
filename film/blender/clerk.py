"""The clerk: a carved, painted wooden figure. Every pose is carved again from its joints (no rig), like replacement stop-motion."""
from kit import *
M = {}
def mats():
    M.update(skin=carved('skin', '#8f6248', cut=40, tilt=.34, wear=.1, rough=.66, grain=1.6), shirt=carved('shirt', '#cfc6b0', cut=22, tilt=.42, wear=.45), vest=carved('vest', '#1d4a3e', cut=22, tilt=.42, wear=.6), trouser=carved('trouser', '#4d3029', cut=18, tilt=.42, wear=.5), hair=carved('hair', '#16100e', cut=30, tilt=.4, wear=.05, rough=.72, grain=1.5), shoe=carved('shoe', '#2a1712', cut=16, wear=.55, rough=.4),
             eye=plain('eye', '#efe6d2', .28), pupil=plain('pupil', '#120b09', .12), lip=carved('lip', '#6e2f25', cut=30, tilt=.2, wear=0), mouth=plain('mouthdark', '#3a100e', .7), teeth=plain('teeth', '#e8dfc8', .4), brass=brass(), knob=carved('knob', '#5b2414', cut=20, tilt=.22, wear=.5, rough=.3), red=cloth('red', '#8e1b16'), wood=carved('barewood', '#8a5a32', cut=14, wear=.3), rubber=plain('rubber', '#7a1512', .6), glint=glow('glint', '#ffffff', 3))

def ik(a, c, l1, l2, hint):
    d = c - a; L = min(d.length, (l1 + l2) * .9995); u = d.normalized(); x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(0, l1 * l1 - x * x)); s = hint - u * hint.dot(u); s.normalize(); return a + u * x + s * h, a + u * L

def basis(x, y, z, o): return Matrix(((x.x, y.x, z.x, o.x), (x.y, y.y, z.y, o.y), (x.z, y.z, z.z, o.z), (0, 0, 0, 1)))

def stamp(g, ax, side, C):
    """g: middle of the grip; ax: from the brass block up to the knob"""
    ax = ax.normalized(); x = (side - ax * side.dot(ax)).normalized(); T = basis(x, ax.cross(x), ax, g)
    lathe('handle', [(.012, -.17), (.04, -.165), (.046, -.15), (.03, -.13), (.024, -.09), (.026, 0), (.024, .13), (.03, .155), (.052, .175), (.06, .207), (.049, .243), (.022, .262), (.004, .267)], M['knob'], T, coll=C)
    B = T @ Matrix.Translation((0, 0, -.215)); box('block', (.27, .22, .105), M['brass'], B, .012, C); box('collar', (.15, .13, .03), M['brass'], T @ Matrix.Translation((0, 0, -.155)), .008, C)
    box('rubber', (.255, .205, .016), M['rubber'], T @ Matrix.Translation((0, 0, -.275)), .003, C); return T

def hand(T, h, flip, wrist, C):
    """a fist round the handle at height h; the wrist comes in from wrist"""
    o = T @ V((0, 0, h)); ax = (T.to_3x3() @ V((0, 0, 1))).normalized(); w = wrist - o; w = (w - ax * w.dot(ax)).normalized(); s = ax.cross(w)
    P = lambda a, r, z: o + (w * math.cos(a) + s * math.sin(a) * flip) * r + ax * z
    limb('palm', [P(0, .078, -.052), P(.1, .074, 0), P(.05, .076, .05)], [(.036, .044)] * 3, M['skin'], 8, seg=14, coll=C, up=w)
    for i in range(4):
        z = -.057 + i * .0365; r = .047 + (.002 if i in (1, 2) else 0); limb(f'finger{i}', [P(.35, .084, z * .92), P(1.0, .076 + (.004 if i in (1, 2) else 0), z), P(1.35, .066, z), P(2.15, .056, z + .002), P(2.6, .049, z + .002), P(3.5, .046, z)], [.019, .0215, .0175, .0195, .0165, .0145], M['skin'], 18, seg=12, coll=C, up=ax)
    limb('thumb', [P(-.55, .078, .02), P(-1.3, .06, .045), P(-2.2, .05, .052), P(-2.9, .046, .05)], [.026, .023, .02, .016], M['skin'], 10, seg=10, coll=C, up=ax); return o + w * .1

def head(T, e, C):
    """T: head space, x forward, y to his left, z up, origin at the middle of the skull. e: expression"""
    b = [('skull', (-.012, 0, .035), (.128, .112, .125)), ('face', (.03, 0, -.035), (.098, .092, .125)), ('jaw', (.045, 0, -.098 - .02 * e['open']), (.078, .07, .062)), ('chin', (.09, 0, -.135 - .024 * e['open']), (.034, .036, .028)), ('cheekL', (.066, .05, -.045), (.045, .036, .04)), ('cheekR', (.066, -.05, -.045), (.045, .036, .04)), ('brow', (.094, 0, .036), (.034, .078, .022)), ('nose1', (.122, 0, .008), (.024, .018, .042)), ('nose2', (.146, 0, -.03), (.03, .024, .024)), ('nostL', (.128, .02, -.036), (.017, .014, .014)), ('nostR', (.128, -.02, -.036), (.017, .014, .014)), ('earL', (-.012, .112, -.01), (.026, .015, .038)), ('earR', (-.012, -.112, -.01), (.026, .015, .038))]
    import bmesh
    bm = bmesh.new()
    for _, c, r in b: bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1, matrix=Matrix.Translation(c) @ Matrix.Diagonal((*r, 1)))
    me = bpy.data.meshes.new('h'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('h', me); C.objects.link(o)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .0055; s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = 5
    ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); q = ev.to_mesh(); v = np.zeros(len(q.vertices) * 3, np.float32); q.vertices.foreach_get('co', v); v = v.reshape(-1, 3); f = [tuple(p.vertices) for p in q.polygons]; ev.to_mesh_clear(); bpy.data.objects.remove(o)
    for sy in (1, -1):  # eye sockets, cut in
        d = np.linalg.norm((v - (.118, sy * .042, .004)) / (.03, .03, .024), axis=1); v[:, 0] -= np.clip(1 - d, 0, 1) * .022
    R = np.array(T.to_3x3()); G = 1.22; t = np.array(T.translation); W = lambda p: V(tuple(R @ np.asarray(p, float) + t)); mesh('head', v @ R.T + t, f, M['skin'], True, v, C)
    for sy in (1, -1):
        c = (.088, sy * .042, .004); ball('eye', (.026, .027, .025), M['eye'], T @ Matrix.Translation(c), 3, C); lx, lz = e['look']; g = V((1, sy * -.06 + lx * .55, lz * .6)).normalized(); pc = V(c) + V((g.x * .0225, g.y * .0235, g.z * .022)); pr = .0098 * e.get('pupil', 1); ball('pupil', pr, M['pupil'], T @ Matrix.Translation(pc), 3, C); ball('glint', .0026, M['glint'], T @ Matrix.Translation(pc + V((.0085, -.004, .005))), 2, C)
        op = e['lid']; limb('lid', [W((.094, sy * .012, .004 + .012 * op)), W((.119, sy * .042, .007 + .023 * op)), W((.092, sy * .072, .002 + .012 * op))], [.006, .0095, .006], M['skin'], 10, seg=10, coll=C)
        limb('lidlow', [W((.094, sy * .014, -.006)), W((.113, sy * .042, -.013 - .010 * min(1, op))), W((.090, sy * .070, -.007))], [.005, .007, .005], M['skin'], 10, seg=8, coll=C)
        bi, bo = e['brow']; limb('browhair', [W((.127, sy * .013, .036 + .024 * bi)), W((.127, sy * .042, .046 + .012 * (bi + bo))), W((.098, sy * .082, .036 + .024 * bo))], [(.009, .013), (.009, .012), (.005, .006)], M['hair'], 10, seg=10, coll=C)
    w, op = e['wide'], e['open']; z0 = -.079; mx = .121
    if op > .12 or e['teeth']:
        h = .012 + .026 * op; ball('mouth', (.022, .030 * w + .006, h), M['mouth'], T @ Matrix.Translation((mx - .009, 0, z0)), 3, C)
        if e['teeth']: zt = z0 + (h - .020 if op > .4 else 0); limb('teeth', [W((mx - .012, .033 * w, zt)), W((mx + .010, .014, zt)), W((mx + .010, -.014, zt)), W((mx - .012, -.033 * w, zt))], [(.004, .0065 if op > .4 else h * .72)] * 4, M['teeth'], 12, seg=10, coll=C, power=4)
    k = e['corner'] * .012; hh = .013 + .027 * op if (op > .12 or e['teeth']) else .002
    limb('lipU', [W((mx - .03, .036 * w, z0 + k)), W((mx + .006, .016 * w, z0 + hh)), W((mx + .010, 0, z0 + hh - .001)), W((mx + .006, -.016 * w, z0 + hh)), W((mx - .03, -.036 * w, z0 + k))], [.003, .006, .006, .006, .003], M['lip'], 14, seg=8, coll=C)
    limb('lipL', [W((mx - .03, .034 * w, z0 + k)), W((mx + .004, .017 * w, z0 - hh - .003)), W((mx + .004, -.017 * w, z0 - hh - .003)), W((mx - .03, -.034 * w, z0 + k))], [.003, .007, .007, .003], M['lip'], 12, seg=8, coll=C)
    rnd = random.Random(7); fl = e['wind']  # hair: a cap and thick carved locks that lie along the skull; the wind lifts their ends
    hc, hr = V((-.022, 0, .035)), V((.136, .121, .134)); S = lambda th, ph, k: hc + V((hr.x * math.sin(th) * math.cos(ph), hr.y * math.sin(ph), hr.z * math.cos(th) * math.cos(ph))) * k  # th: 0 on top, + to the front; ph: to his left
    ball('haircap', (.134, .118, .121), M['hair'], T @ Matrix.Translation((-.024, 0, .050)), 4, C)
    L = [(.86, ph, .95 + .15 * abs(ph), 1.09) for ph in (-.9, -.45, .0, .42, .85)] + [(.30, ph, 1.05, 1.12) for ph in (-1.05, -.62, -.2, .22, .64, 1.05)] + [(-.35, ph, 1.05, 1.08) for ph in (-1.1, -.6, -.1, .4, .9, 1.2)] + [(-.95, ph, .85, 1.04) for ph in (-1.1, -.55, 0, .55, 1.1)]
    for i, (th, ph, ln, k) in enumerate(L):
        th += rnd.uniform(-.1, .1); ph += rnd.uniform(-.08, .08); part = .35 if ph > -.35 else -.45; q = []
        for j in range(5): u = j / 4; lift = (V((-.13 * fl[0], fl[1] * .05, .035 * abs(fl[0]) + fl[2] * .05)) * u ** 1.6) * rnd.uniform(.8, 1.2); q.append(W(S(th - ln * u, ph + part * u * .7 + .10 * math.sin(u * 5.5 + i * 2.1), k + .045 * math.sin(math.pi * min(1, u * 1.15)) - .03 * u * u) + lift))
        limb('lock', q, [(.040, .015), (.052, .020), (.052, .019), (.040, .014), (.008, .004)], M['hair'], 18, seg=16, coll=C, seed=i, up=(W(hc) - q[1]).normalized())
    for i, (ph, dz, bx) in enumerate(((-.72, -.034, -.004), (-.36, -.060, .010), (.02, -.044, .012), (.36, -.052, .008), (.70, -.026, -.002))):  # the fringe
        r0 = S(.72, ph, 1.1); li = V((-.10 * fl[0], .03 * fl[1], .04 * abs(fl[0]) + .04 * fl[2])); q = [W(r0 + V((-.03, 0, .02))), W(r0 + V((.018, .012, .012)) + li * .4), W(r0 + V((.03 + bx, .03, dz * .5)) + li), W(r0 + V((.016 + bx, .05, dz)) + li * 1.5)]
        limb('fringe', q, [(.026, .014), (.031, .016), (.021, .012), (.003, .003)], M['hair'], 12, seg=10, coll=C, seed=i + 50, up=(W(hc) - q[1]).normalized())
    for sy in (1, -1): limb('sideburn', [W((.018, sy * .101, .04)), W((.026, sy * .101, 0)), W((.034, sy * .094, -.036))], [(.017, .009), (.013, .008), (.007, .005)], M['hair'], 8, seg=8, coll=C)

FACE = dict(look=(0, 0), lid=.6, brow=(0, 0), open=0, wide=1, teeth=0, corner=0, wind=(0, 0, 0), pupil=1)
def clerk(p, C):
    """p: hip, lean (deg forward), bend, twist (deg, + turns his chest to camera), roll, head (yaw, pitch, roll), grip, axis, feet ((x, y, z, pitch) back, front), face"""
    H = V(p['hip']); r = math.radians; ln, bn, tw, ro = [r(p[k]) for k in ('lean', 'bend', 'twist', 'roll')]
    up1 = V((math.sin(ln - bn * .5), math.sin(ro), math.cos(ln - bn * .5))).normalized(); up2 = V((math.sin(ln + bn * .5), math.sin(ro) * 1.3, math.cos(ln + bn * .5))).normalized(); waist = H + up1 * .17; chest = waist + up2 * .25; neck = chest + up2 * .125
    fx = V((math.cos(tw), -math.sin(tw), 0)); fx = (fx - up2 * fx.dot(up2)).normalized(); sy = up2.cross(fx).normalized()
    T = stamp(V(p['grip']), V(p['axis']), V(p.get('side', (1, 0, 0))), C)
    limb('trunk', [H + up1 * .11, waist, chest, chest + up2 * .085], [(.12, .09), (.140, .108), (.182, .128), (.12, .09)], M['shirt'], 18, seg=28, coll=C, up=-fx, power=2.4)
    # waistcoat: a shell with a real front edge and tails that swing
    tail = V(p.get('tail', (0, 0, 0))); g = smooth_path([H - up1 * .075 + tail * .35, H + up1 * .035 + tail * .1, waist, chest, chest + up2 * .06], [(.192, .156), (.174, .138), (.158, .127), (.194, .14), (.142, .108)], 30); e0 = g[-1]; loft('vest', [(g[0][0] + up1 * .05, .160, .126), (g[0][0] + up1 * .004, .178, .143)] + g + [(e0[0] + up2 * .02, .12, .09), (e0[0] + up2 * .035, .08, .06)], M['vest'], seg=44, coll=C, up=-fx, power=2.4, seed=5, folds=((.45, .12, .045),))
    for s2 in (1, -1): limb('tailflap', [waist + sy * s2 * .1 - fx * .09, H + sy * s2 * .11 - fx * .115 + tail * .5 - up1 * .03, H + sy * s2 * .11 - fx * .11 + tail * 1.2 - up1 * .11], [(.07, .02), (.082, .018), (.03, .008)], M['vest'], 12, seg=14, coll=C, up=-fx)
    f0 = chest + fx * .122 + up2 * .03; limb('shirtfront', [f0 + up2 * .062, f0, chest + fx * .146 - up2 * .08], [(.058, .03), (.04, .026), (.004, .012)], M['shirt'], 10, seg=12, coll=C, up=-fx)
    for i in range(4): ball('button', (.011, .011, .011), M['brass'], Matrix.Translation(waist.lerp(chest, .58 - i * .3) + fx * (.143 + .004 * i) ), 2, C)
    ch = [waist + fx * .125 + sy * .012, waist + fx * .15 - sy * .05 - up1 * .055 + tail * .3, waist + fx * .125 - sy * .1 + up1 * .01]
    for i in range(18): q = smooth_path(ch, [(1, 1)] * 3, 17)[i][0]; ball('link', (.0075, .0075, .0075), M['brass'], Matrix.Translation(q), 1, C)
    lathe('belt', [(.15, -.018), (.158, -.012), (.158, .012), (.15, .018)], M['shoe'], basis(-sy, fx, up1, H + up1 * .012) @ Matrix.Diagonal((1.04, .82, 1, 1)), coll=C); box('buckle', (.05, .012, .042), M['brass'], basis(-sy, fx, up1, H + up1 * .012 + fx * .128), .005, C)
    # head
    hy, hp, hr = [r(a) for a in p['head']]; hx = V((math.cos(hp) * math.cos(hy), -math.cos(hp) * math.sin(hy), math.sin(hp))); hz = V((-math.sin(hp) * math.cos(hy), math.sin(hp) * math.sin(hy), math.cos(hp))); hyv = hz.cross(hx); hz = Matrix.Rotation(hr, 3, hx) @ hz; hyv = Matrix.Rotation(hr, 3, hx) @ hyv
    hc = neck + up2 * .045 + hz * .135 + hx * .032; limb('neck', [chest + up2 * .06, neck, hc - hz * .07 - hx * .025], [.068, .058, .06], M['skin'], 8, seg=16, coll=C); head(basis(hx, hyv, hz, hc + hz * .03) @ Matrix.Scale(1.22, 4), {**FACE, **p['face']}, C)
    for s2 in (1, -1): limb('collar', [neck - fx * .055 + sy * s2 * .03 + up2 * .008, neck + sy * s2 * .076 + up2 * .0, neck + fx * .062 + sy * s2 * .05 - up2 * .02, neck + fx * .092 + sy * s2 * .058 - up2 * .062], [(.03, .012), (.03, .012), (.028, .012), (.006, .006)], M['shirt'], 12, seg=12, coll=C)
    # arms: his left hand (far) above, right hand (near) below
    for s2, h, nm in ((1, .078, 'far'), (-1, -.078, 'near')):
        sh = chest + sy * s2 * .2 + up2 * (.035 + p.get('shrug', 0) * .05) + fx * (.02 + p.get('push', 0) * .06); o = T @ V((0, 0, h)); hint = V(p.get('elbow', (-.2, 0, -1))) + sy * s2 * .75; el, _ = ik(sh, o, .30, .315, hint); wr = hand(T, h, 1 if s2 < 0 else -1, el, C); el, _ = ik(sh, wr, .29, .25, hint)
        limb('sleeve' + nm, [sh - sy * s2 * .05, sh + (el - sh) * .12 + up2 * .008, sh.lerp(el, .55), el, el.lerp(wr, .26)], [.066, .083, .074, .072, .070], M['shirt'], 40, seg=36, coll=C, seed=8 + s2, folds=((.70, .13, .13), (.14, .08, .09), (.95, .05, .10))); a, b = el.lerp(wr, .20), el.lerp(wr, .34); limb('cuff', [a, b], [.071, .069], M['shirt'], 6, seg=18, coll=C)
        limb('forearm', [el.lerp(wr, .2), el.lerp(wr, .55), wr + (o - wr) * .12], [.05, .05, .036], M['skin'], 12, seg=16, coll=C); M['wrist_' + nm] = (el, wr)
    # legs
    pf = V((math.cos(tw * .4), -math.sin(tw * .4), 0)); py = V((0, 0, 1)).cross(pf)
    for (fx0, fy, fz, fp), s2 in zip(p['feet'], (-1, 1)):
        yaw = r(-14 * -s2 - 10); d = V((math.cos(yaw), math.sin(yaw), 0)); a = r(fp); toe = V((d.x * math.cos(a), d.y * math.cos(a), -math.sin(a))); nz = V((d.x * math.sin(a), d.y * math.sin(a), math.cos(a))); ball0 = V((fx0, fy, fz)); an = ball0 - toe * .14 + nz * .105; hj = H + py * s2 * .080 - up1 * .035; kn, _ = ik(hj, an, .40, .40, V((1, s2 * .28 - .1, .15)))
        hem = an - nz * .028; limb('leg', [hj + up1 * .05, hj.lerp(kn, .22), hj.lerp(kn, .6), kn, kn.lerp(an, .5), hem], [(.070, .078), (.098, .108), (.098, .104), (.090, .094), (.088, .096), (.094, .104)], M['trouser'], 46, seg=40, coll=C, up=-d, seed=3 + s2, folds=((.56, .10, .12), (.93, .07, .13), (.14, .08, .09)))
        limb('shoe', [ball0 - toe * .185 + nz * .048, ball0 - toe * .08 + nz * .054, ball0 + toe * .03 + nz * .042, ball0 + toe * .10 + nz * .03], [(.05, .044), (.052, .05), (.058, .038), (.036, .024)], M['shoe'], 16, seg=18, coll=C, up=-nz, power=2.6); box('sole', (.32, .108, .016), M['wood'], basis(toe, nz.cross(toe), nz, ball0 - toe * .04 + nz * .007), .006, C)
    limb('seat', [H - up1 * .09, H, H + up1 * .10], [(.112, .097), (.143, .112), (.138, .106)], M['trouser'], 10, seg=24, coll=C, up=-fx, power=2.3); return T

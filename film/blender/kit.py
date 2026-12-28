"""The workshop: materials and shapes for the handmade miniature. Everything is made of wood, cotton, thread, brass or cloth."""
import bpy, math, random
import numpy as np
from mathutils import Vector, Matrix
V = Vector

def rgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c) + (1,)

class N:
    """tiny helper to wire shader nodes"""
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.b = next(n for n in s.t.nodes if n.type == 'BSDF_PRINCIPLED')
    def n(s, kind, **k):
        x = s.t.nodes.new('ShaderNode' + kind)
        for a, v in k.items(): setattr(x, a, v)
        return x
    def l(s, a, b): s.t.links.new(a, b)
    def math(s, op, a, b=0.0, clamp=False):
        x = s.n('Math', operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b)):
            if hasattr(v, 'links'): s.l(v, x.inputs[i])
            else: x.inputs[i].default_value = v
        return x.outputs[0]
    def mix(s, f, a, b, kind='MIX'):
        x = s.n('Mix', data_type='RGBA', blend_type=kind); I = [i for i in x.inputs if i.enabled]
        for i, v in zip(I, (f, a, b)):
            if hasattr(v, 'links'): s.l(v, i)
            else: i.default_value = v
        return next(o for o in x.outputs if o.enabled)
    def coord(s): return s.n('Attribute', attribute_name='rest').outputs['Vector']
    def scale(s, v, k):
        x = s.n('VectorMath', operation='MULTIPLY'); s.l(v, x.inputs[0]); x.inputs[1].default_value = k if hasattr(k, '__len__') else (k,) * 3; return x.outputs[0]
    def noise(s, v, sc, d=4, r=.55):
        x = s.n('TexNoise'); s.l(v, x.inputs['Vector']); x.inputs['Scale'].default_value = sc; x.inputs['Detail'].default_value = d; x.inputs['Roughness'].default_value = r; return x.outputs[0]

def carved(name, col, wood='#9a6a3c', cut=16, tilt=.34, rough=.62, wear=.5, grain=1.0):
    """hand-cut wood: every knife cut is a flat facet with its own tilt; the paint is thin, and gone where hands have touched"""
    s = N(name); p = s.coord()
    vor = s.n('TexVoronoi', feature='F1'); s.l(s.scale(p, (1, 1, .42)), vor.inputs['Vector']); vor.inputs['Scale'].default_value = cut; vor.inputs['Randomness'].default_value = .85
    sub = s.n('VectorMath', operation='SUBTRACT'); s.l(vor.outputs['Color'], sub.inputs[0]); sub.inputs[1].default_value = (.5, .5, .5)
    geo = s.n('NewGeometry'); add = s.n('VectorMath', operation='ADD'); s.l(geo.outputs['Normal'], add.inputs[0]); s.l(s.scale(sub.outputs[0], tilt), add.inputs[1])
    nor = s.n('VectorMath', operation='NORMALIZE'); s.l(add.outputs[0], nor.inputs[0])
    fib = s.noise(s.scale(p, (95, 95, 7)), 1, 3); wide = s.noise(p, 5, 3)
    chip = s.math('MULTIPLY', s.math('SUBTRACT', s.math('ADD', s.noise(p, 21, 6, .7), s.math('MULTIPLY', wide, .35)), .92 - wear * .16), 14, True)
    paint = s.mix(s.math('MULTIPLY', fib, .30 * grain), rgb(col), tuple(x * .42 for x in rgb(col)[:3]) + (1,)); paint = s.mix(s.math('MULTIPLY', wide, .28), paint, tuple(min(1, x * 1.5) for x in rgb(col)[:3]) + (1,))
    bare = s.mix(fib, rgb(wood), tuple(x * .45 for x in rgb(wood)[:3]) + (1,))
    s.l(s.mix(chip, paint, bare), s.b.inputs['Base Color'])
    bump = s.n('Bump'); bump.inputs['Strength'].default_value = .16; bump.inputs['Distance'].default_value = .004; s.l(s.math('SUBTRACT', fib, chip), bump.inputs['Height']); s.l(nor.outputs[0], bump.inputs['Normal']); s.l(bump.outputs[0], s.b.inputs['Normal'])
    s.b.inputs['Roughness'].default_value = rough; s.b.inputs['Specular IOR Level'].default_value = .35
    return s.m

def brass(name='brass', col='#c8923a', rough=.24):
    s = N(name); p = s.coord(); n = s.noise(p, 14, 6, .65); s.l(s.mix(s.math('MULTIPLY', s.math('SUBTRACT', n, .42), 3.2, True), rgb(col), rgb('#5e3f1a')), s.b.inputs['Base Color']); s.b.inputs['Metallic'].default_value = 1
    s.l(s.math('ADD', s.math('MULTIPLY', n, .38), rough - .1), s.b.inputs['Roughness'])
    b = s.n('Bump'); b.inputs['Strength'].default_value = .12; b.inputs['Distance'].default_value = .004; s.l(s.noise(p, 38, 3), b.inputs['Height']); s.l(b.outputs[0], s.b.inputs['Normal']); return s.m

def cloth(name, col, sc=260, rough=.9):
    s = N(name); p = s.coord(); w = [s.n('TexWave', bands_direction=d) for d in ('X', 'Y')]
    for x in w: s.l(p, x.inputs['Vector']); x.inputs['Scale'].default_value = sc / 6.28; x.inputs['Distortion'].default_value = .6
    h = s.math('MULTIPLY', w[0].outputs[1], w[1].outputs[1]); s.l(s.mix(s.math('MULTIPLY', h, .5), rgb(col), tuple(x * .4 for x in rgb(col)[:3]) + (1,)), s.b.inputs['Base Color'])
    b = s.n('Bump'); b.inputs['Strength'].default_value = .4; b.inputs['Distance'].default_value = .002; s.l(h, b.inputs['Height']); s.l(b.outputs[0], s.b.inputs['Normal']); s.b.inputs['Roughness'].default_value = rough; s.b.inputs['Sheen Weight'].default_value = .3; return s.m

def plain(name, col, rough=.6, **k):
    s = N(name); s.b.inputs['Base Color'].default_value = rgb(col); s.b.inputs['Roughness'].default_value = rough
    for a, v in k.items(): s.b.inputs[a.replace('_', ' ')].default_value = v
    return s.m

def paper(name='paper'):
    s = N(name); p = s.coord(); s.l(s.mix(s.math('MULTIPLY', s.noise(p, 9, 5), .5), rgb('#e9d9ae'), rgb('#c9b27c')), s.b.inputs['Base Color']); s.b.inputs['Roughness'].default_value = .85; s.b.inputs['Subsurface Weight'].default_value = .12; return s.m

def water(name='water'):
    m = plain(name, '#f2fcff', .02, IOR=1.33, Transmission_Weight=.9); b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Emission Color'].default_value = rgb('#a8e4ee'); b.inputs['Emission Strength'].default_value = .13; return m

def glow(name, col, k):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = rgb(col); e.inputs[1].default_value = k; o = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0], o.inputs[0]); return m

def cotton(name='cotton', col='#e9e2d2', tr=.35):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); d = t.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = rgb(col); q = t.nodes.new('ShaderNodeBsdfTranslucent'); q.inputs[0].default_value = rgb(col); x = t.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value = tr
    o = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(d.outputs[0], x.inputs[1]); t.links.new(q.outputs[0], x.inputs[2]); t.links.new(x.outputs[0], o.inputs[0]); return m

# ---------- shapes
def mesh(name, v, f, mat, smooth=True, rest=None, coll=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, x)) for x in v], [], f); a = me.attributes.new('rest', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.asarray(rest if rest is not None else v, np.float32).ravel())
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me); (coll or bpy.context.scene.collection).objects.link(o); me.materials.append(mat); return o

def frame_from(d, up=V((0, 0, 1))):
    d = d.normalized(); x = up.cross(d)
    if x.length < 1e-4: x = V((1, 0, 0)).cross(d)
    x.normalize(); return x, d.cross(x), d

def loft(name, rings, mat, seg=20, smooth=True, rest=None, coll=None, power=2.0, bevel=0, up=V((0, 0, 1)), wob=0.0, seed=1, folds=()):
    """rings: list of (centre, radius sideways, radius up/front). A swept solid with a rounded-square option (power > 2)."""
    P = [V(r[0]) for r in rings]; vs, rs, fs = [], [], []; L = 0; rnd = random.Random(seed); prev = None
    for i, r in enumerate(rings):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]); x, y, _ = frame_from(d, up)
        if prev is not None and x.dot(prev) < 0: x, y = -x, -y
        prev = x; L += (P[i] - P[i - 1]).length if i else 0
        for k in range(seg):
            a = 2 * math.pi * k / seg; c, s = math.cos(a), math.sin(a); q = (abs(c) ** power + abs(s) ** power) ** (-1 / power); w = 1 + wob * (rnd.random() - .5)
            for at, wide, amp in folds:  # cloth creases, cut as grooves that cross where a joint bends
                g = math.exp(-((i / (len(rings) - 1) - at) / wide) ** 2)
                if g > .02: w -= amp * g * (max(0, 1 - abs(math.sin(a + L * 24 + seed)) * 1.7) + .8 * max(0, 1 - abs(math.sin(-a + L * 31 + seed * 2)) * 1.9))
            vs.append(P[i] + x * (r[1] * c * q * w) + y * (r[2] * s * q * w)); rs.append((r[1] * c * q + seed * .37, r[2] * s * q, L))
    n = len(rings)
    for i in range(n - 1):
        for k in range(seg): a, b = i * seg + k, i * seg + (k + 1) % seg; fs.append((a, b, b + seg, a + seg))
    fs.append(tuple(range(seg - 1, -1, -1))); fs.append(tuple(range((n - 1) * seg, n * seg)))
    o = mesh(name, vs, fs, mat, smooth, rs, coll)
    if bevel: m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 2; m.limit_method = 'ANGLE'
    return o

def smooth_path(P, R, n):
    """Catmull-Rom through points with radii"""
    P = [V(p) for p in P]; out = []; m = len(P) - 1
    for j in range(n + 1):
        t = j / n * m; i = min(int(t), m - 1); u = t - i; a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, m)]
        q = .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3); e = u * u * (3 - 2 * u); r = [R[i][k] * (1 - e) + R[i + 1][k] * e for k in (0, 1)]; out.append((q, r[0], r[1]))
    return out

def limb(name, P, R, mat, n=16, **k):
    R = [(r, r) if not hasattr(r, '__len__') else r for r in R]; g = smooth_path(P, R, n); a, b = g[0], g[-1]; da, db = (g[0][0] - g[1][0]).normalized(), (g[-1][0] - g[-2][0]).normalized()
    cap = lambda q, d: [(q[0] + d * q[1] * .45, q[1] * .62, q[2] * .62), (q[0] + d * q[1] * .22, q[1] * .9, q[2] * .9)]
    return loft(name, cap(a, da) + g + cap(b, db)[::-1], mat, **k)

def lathe(name, prof, mat, M=Matrix(), seg=32, coll=None, smooth=True):
    """prof: (radius, height) from bottom to top"""
    vs, fs, rs = [], [], []
    for r, h in prof:
        for k in range(seg): a = 2 * math.pi * k / seg; q = V((r * math.cos(a), r * math.sin(a), h)); rs.append(tuple(q)); vs.append(M @ q)
    for i in range(len(prof) - 1):
        for k in range(seg): a, b = i * seg + k, i * seg + (k + 1) % seg; fs.append((a, b, b + seg, a + seg))
    fs.append(tuple(range(seg - 1, -1, -1))); fs.append(tuple(range((len(prof) - 1) * seg, len(prof) * seg))); return mesh(name, vs, fs, mat, smooth, rs, coll)

def box(name, size, mat, M=Matrix(), bevel=.008, coll=None, seed=0, wob=0):
    x, y, z = [s / 2 for s in size]; rnd = random.Random(seed); w = lambda: 1 + wob * (rnd.random() - .5); v = [V((a * x * w(), b * y * w(), c * z * w())) for c in (-1, 1) for b in (-1, 1) for a in (-1, 1)]; f = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]
    g = 6  # finer faces so the knife cuts and the grain have points to hold on to
    o = mesh(name, [M @ q for q in v], f, mat, False, [q + V((seed * .71, seed * .33, 0)) for q in v], coll)
    if bevel: m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 3; o.data.polygons.foreach_set('use_smooth', [True] * 6); m.harden_normals = True
    return o

def fluff(name, centres, mat, strands=60, length=.05, seed=1, thick=.0011, shell=.8, coll=None):
    """real cotton: loose bent fibres round soft balls. centres: (x, y, z, rx, ry, rz)"""
    R = np.random.default_rng(seed); C = np.asarray(centres, float); n = len(C) * strands; c = np.repeat(C, strands, 0); d = R.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]
    p0 = c[:, :3] + d * c[:, 3:] * (shell + (1 - shell) * R.random((n, 1))); K = 6; pts = np.zeros((n, K, 3)); p = p0; dr = d * .55 + R.normal(size=(n, 3)) * .8; dr /= np.linalg.norm(dr, axis=1)[:, None]; L = length * (0.5 + R.random((n, 1)))
    for k in range(K): pts[:, k] = p; p = p + dr * L / K; dr = dr + R.normal(size=(n, 3)) * .55 - d * .16; dr /= np.linalg.norm(dr, axis=1)[:, None]
    cu = bpy.data.hair_curves.new(name); cu.add_curves([K] * n); cu.attributes['position'].data.foreach_set('vector', pts.astype(np.float32).ravel())
    r = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT'); r.data.foreach_set('value', (np.tile(np.linspace(1, .4, K), n) * thick).astype(np.float32)); o = bpy.data.objects.new(name, cu); (coll or bpy.context.scene.collection).objects.link(o); cu.materials.append(mat); return o

def ball(name, r, mat, M=Matrix(), sub=3, coll=None):
    import bmesh
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=sub, radius=1); v = [x.co.copy() for x in b.verts]; f = [[q.index for q in x.verts] for x in b.faces]; b.free(); r = r if hasattr(r, '__len__') else (r,) * 3; w = [V((q.x * r[0], q.y * r[1], q.z * r[2])) for q in v]; return mesh(name, [M @ q for q in w], f, mat, True, w, coll)

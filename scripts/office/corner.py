# The desk corner of the office, Bombay 1950 to 1960, built by hand in Blender (part 3 D of the order). Only surfaces come from outside (Poly Haven,
# CC0, SOURCES.md): plaster, worn wood, leather. blender -b -P corner.py -- <work folder> <still|layers|bake> [samples]
# Metres, z up; the back wall is y = 0, the window wall is x = -2.1, the visitor comes from +x, -y.
import bpy, math, sys, random, json, os
from mathutils import Vector
OUT, WHAT, *R = sys.argv[sys.argv.index('--') + 1:]; SAMPLES = int(R[0]) if R else 96; TEX = 'C:/people-work/assets/tex/'; random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = bpy.context.collection
def srgb(h): h = h.lstrip('#'); return tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)
# ---- materials: our colours; the photographed surface only makes them lighter and darker, and rough
def mat(name, col, tex=None, scale=1., amount=.6, rough=.7, metal=0., bump=.3, col2=None, emit=0., box=True, glass=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; b.inputs['Base Color'].default_value = srgb(col); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = srgb(col); b.inputs['Emission Strength'].default_value = emit
    if glass: b.inputs['Transmission Weight'].default_value = 1; b.inputs['IOR'].default_value = 1.1
    if tex:
        co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,) * 3 if not isinstance(scale, tuple) else scale; l.new(co.outputs['Object'], mp.inputs[0])
        def img(k, cs):
            t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{TEX}{tex}_{k}.jpg', check_existing=True); t.image.colorspace_settings.name = cs; t.projection = 'BOX'; t.projection_blend = .25; l.new(mp.outputs[0], t.inputs[0]); return t
        d = img('diff', 'sRGB'); bw = n.new('ShaderNodeRGBToBW'); l.new(d.outputs[0], bw.inputs[0]); r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = .05; r.inputs[2].default_value = .6; r.inputs[3].default_value = 1 - amount; r.inputs[4].default_value = 1 + amount * .55; r.clamp = False; l.new(bw.outputs[0], r.inputs[0])
        v = n.new('ShaderNodeMix'); v.data_type = 'RGBA'; v.blend_type = 'MULTIPLY'; v.inputs[0].default_value = 1; v.inputs[6].default_value = srgb(col); l.new(r.outputs[0], v.inputs[7]); m['mul'] = v.name
        l.new(v.outputs[2], b.inputs['Base Color']); nr = img('nor', 'Non-Color'); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .004; l.new(bw.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    return m
def wallmat(name, top, low, line, damp):  # limewash above, a painted dado below, a thin line between; damp and peeling near the floor
    m = mat(name, top, 'blue_plaster_weathered', .55, .42, .92, bump=.5); n, l = m.node_tree.nodes, m.node_tree.links; mul = n[m['mul']]; g = n.new('ShaderNodeNewGeometry'); x = n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'], x.inputs[0]); z = x.outputs[2]
    def step(a, b):
        r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = a; r.inputs[2].default_value = b; l.new(z, r.inputs[0]); return r.outputs[0]
    def mix(f, a, c):
        q = n.new('ShaderNodeMix'); q.data_type = 'RGBA'; l.new(f, q.inputs[0]); (l.new(a, q.inputs[6]) if hasattr(a, 'links') or hasattr(a, 'is_linked') else setattr(q.inputs[6], 'default_value', srgb(a))); q.inputs[7].default_value = srgb(c); return q.outputs[2]
    a = mix(step(1.095, 1.1), low, line); a = mix(step(1.125, 1.13), a, top)
    no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 3.2; no.inputs['Detail'].default_value = 9; ad = n.new('ShaderNodeMath'); ad.operation = 'SUBTRACT'; l.new(g.outputs['Position'], no.inputs['Vector']); l.new(no.outputs[0], ad.inputs[0]); k = n.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = .55; l.new(z, k.inputs[0]); l.new(k.outputs[0], ad.inputs[1])
    e = n.new('ShaderNodeMapRange'); e.inputs[1].default_value = .43; e.inputs[2].default_value = .47; l.new(ad.outputs[0], e.inputs[0]); l.new(mix(e.outputs[0], a, damp), mul.inputs[6]); return m
M = dict(wall=wallmat('wall', '#8FB39C', '#1F4B55', '#7B1F24', '#B9B99C'), ceil=mat('ceil', '#C3D1BC', 'painted_plaster_wall', .6, .3, .95),
 teak=mat('teak', '#7A4A2A', 'wood_table_worn', (1.1, 1.1, 1.1), .6, .42, bump=.25), teakd=mat('teakd', '#54301C', 'wood_table_worn', 1.3, .55, .5), leather=mat('leather', '#5E1A20', 'brown_leather', 2.2, .5, .5), cane=mat('cane', '#B89455', None, rough=.6),
 brass=mat('brass', '#B8903F', None, rough=.28, metal=.85), iron=mat('iron', '#23302C', None, rough=.55, metal=.3), enamel=mat('enamel', '#175C39', None, rough=.16), white=mat('white', '#E2E8DA', None, rough=.3), paper=mat('paper', '#D9DFC9', None, rough=.95), paper2=mat('paper2', '#C9B98E', None, rough=.95), ink=mat('ink', '#13231C', None, rough=.35), blot=mat('blot', '#3F7A62', None, rough=.95),
 clay=mat('clay', '#A4573A', 'damaged_plaster', 2., .3, .9), cord=mat('cord', '#C8B994', None, rough=.95), bulb=mat('bulb', '#FFD58A', None, emit=14.), shutter=mat('shutter', '#2F6A58', 'wood_table_worn', 1.6, .5, .6), ox=mat('ox', '#7B1F24', None, rough=.8), tea=mat('tea', '#8A4A1E', None, rough=.1), day=mat('day', '#F2D9A4', None, emit=0.), steel=mat('steel', '#A9B5AE', None, rough=.25, metal=.9),
 gR=mat('gR', '#A3201F', None, rough=.1, glass=True), gG=mat('gG', '#1F7A4C', None, rough=.1, glass=True), gY=mat('gY', '#D9961F', None, rough=.1, glass=True), out=mat('out', '#C79A5E', 'blue_plaster_weathered', .3, .4, 1., emit=.9), outw=mat('outw', '#D8C79A', None, rough=1., emit=.85), outs=mat('outs', '#3F7A62', None, rough=1., emit=.5), sky=mat('sky', '#9CC4BC', None, rough=1., emit=1.1))
for i, c in enumerate(['#7B1F24', '#175C39', '#1F4B55', '#A9853F', '#3E5A3C', '#5B3A52']): M[f'cloth{i}'] = mat(f'cloth{i}', c, 'brown_leather', 3.5, .35, .95, bump=.5)
GROUP = 'room'; ALL = []
def put(o, m, name=None, bev=0., smooth=False):
    if name: o.name = name
    o.data.materials.clear(); o.data.materials.append(M[m]); o['group'] = GROUP; ALL.append(o)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2; b.limit_method = 'ANGLE'
    if smooth == 2: q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 2
    if smooth: [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    return o
def box(x, y, z, w, d, h, m, rot=(0, 0, 0), bev=.004):  # centre in x and y, foot at z
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + h / 2), rotation=rot); o = bpy.context.object; o.scale = (w, d, h); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return put(o, m, bev=min(bev, w / 4, d / 4, h / 4))
def lathe(x, y, z, prof, m, seg=28, rot=(0, 0, 0)):
    vs = [(r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), h) for r, h in prof for i in range(seg)]; k = len(prof); fs = [(a * seg + i, a * seg + (i + 1) % seg, (a + 1) * seg + (i + 1) % seg, (a + 1) * seg + i) for a in range(k - 1) for i in range(seg)]
    me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('l', me); C.objects.link(o); o.location = (x, y, z); o.rotation_euler = rot; return put(o, m, smooth=2 if k > 8 and prof[2][0] > .1 else True)
def tube(pts, r, m, cyc=False, res=2):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; cu.resolution_u = 6; s = cu.splines.new('NURBS' if len(pts) > 3 else 'POLY'); s.points.add(len(pts) - 1); [setattr(s.points[i], 'co', (*p, 1)) for i, p in enumerate(pts)]; s.use_cyclic_u = cyc
    if len(pts) > 3: s.order_u = 3; s.use_endpoint_u = True
    o = bpy.data.objects.new('t', cu); C.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH'); return put(bpy.context.object, m, smooth=True)
def plane(vs, m, n=1):
    me = bpy.data.meshes.new('p'); me.from_pydata(vs, [], [tuple(range(len(vs)))]); o = bpy.data.objects.new('p', me); C.objects.link(o); return put(o, m)
# ---- the floor: cement tiles with a pattern, as they were laid all over Bombay (drawn here: a star in a ring, four colours)
def tiles():
    import numpy as np
    n = 256; y, x = np.mgrid[0:n, 0:n] / n * 2 - 1; a, r = np.arctan2(y, x), np.hypot(x, y); P = lambda h: np.array(srgb(h)[:3]); im = np.ones((n, n, 3)) * P('#B9C4A8'); im[np.hypot(abs(x) - 1, abs(y) - 1) < .62] = P('#7B1F24'); im[np.hypot(abs(x) - 1, abs(y) - 1) < .5] = P('#C9B98E'); star = r < .34 + .3 * abs(np.cos(2 * a)) ** 2; im[star] = P('#1F4B55'); im[r < .2] = P('#C9B98E'); im[r < .1] = P('#7B1F24'); im[(abs(x) > .985) | (abs(y) > .985)] = P('#3C463C')
    im = im ** (1 / 2.2); g = bpy.data.images.new('tile', n, n); g.pixels = np.dstack([im, np.ones((n, n))]).astype('f').ravel(); g.pack(); return g
m = mat('floor', '#FFFFFF', 'painted_plaster_wall', .9, .5, .45, bump=.15); n, l = m.node_tree.nodes, m.node_tree.links; co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (5, 5, 5); l.new(co.outputs['Object'], mp.inputs[0]); t = n.new('ShaderNodeTexImage'); t.image = tiles(); l.new(mp.outputs[0], t.inputs[0]); l.new(t.outputs[0], n[m['mul']].inputs[6]); M['floor'] = m
# ---- the room
plane([(-2.1, 0, 0), (2.6, 0, 0), (2.6, -4.6, 0), (-2.1, -4.6, 0)][::-1], 'floor').name = 'floor'; plane([(-2.1, 0, 0), (-2.1, 0, 3.1), (2.6, 0, 3.1), (2.6, 0, 0)][::-1], 'wall'); plane([(-2.1, 0, 3.1), (-2.1, -4.6, 3.1), (2.6, -4.6, 3.1), (2.6, 0, 3.1)][::-1], 'ceil')
W0, W1, Z0, Z1 = -2.0, -.75, .85, 2.35  # the window's opening in the left wall (y from, to; z from, to)
for a, b, c, d in [(-4.6, W0, 0, 3.1), (W1, 0, 0, 3.1), (W0, W1, 0, Z0), (W0, W1, Z1, 3.1)]: box(-2.2, (a + b) / 2, c, .2, b - a, d - c, 'wall', bev=0)
box(1.2, 0, 3.0, 7, .06, .1, 'teakd'); box(.25, -.012, 0, 4.7, .024, .13, 'teakd')
for y in (W0, W1): box(-2.13, y, Z0 - .04, .1, .07, Z1 - Z0 + .08, 'shutter')
for z in (Z0 - .05, 2.0, Z1): box(-2.13, (W0 + W1) / 2, z, .12, W1 - W0 + .07, .06, 'shutter')
box(-2.06, (W0 + W1) / 2, Z0 - .08, .2, W1 - W0 + .2, .035, 'teak')
for i in range(3): y = W0 + .08 + (i + .5) * (W1 - W0 - .16) / 3; box(-2.13, y, 2.05, .008, (W1 - W0 - .2) / 3, .3, ['gG', 'gY', 'gR'][i], bev=0); box(-2.13, W0 + .05 + i * (W1 - W0 - .1) / 3, 2.04, .03, .025, .32, 'shutter') if i else None
for i in range(1, 7): tube([(-2.16, W0 + i * (W1 - W0) / 7, Z0), (-2.16, W0 + i * (W1 - W0) / 7, 2.0)], .007, 'iron')
tube([(-2.16, W0, 1.42), (-2.16, W1, 1.42)], .007, 'iron')
def leaf(y, s):  # a louvred shutter, folded back against the wall inside
    o = s * .3; box(-2.055, y + o, Z0, .03, .05, 1.15, 'shutter'); box(-2.055, y + o * 1 + s * .27, Z0, .03, .05, 1.15, 'shutter'); [box(-2.055, y + o + s * .135, Z0 + z, .032, .27, .07, 'shutter') for z in (0, .54, 1.08)]
    for i in range(22): z = Z0 + .09 + i * .0485; z += .07 if i > 9 else 0; box(-2.055, y + o + s * .135, z, .028, .23, .006, 'shutter', rot=(0, .6, 0), bev=0) if z < Z0 + 1.07 else None
leaf(W1 - .26, 1)
# ---- the desk
GROUP = 'desk'; DX, DY = -.1, -1.25
box(DX, DY, .735, 1.62, .8, .035, 'teak', bev=.008); box(DX, DY - .02, .7705, 1.02, .5, .004, 'leather', bev=0)
for s in (-1, 1):
    x = DX + s * .56; box(x, DY, .07, .42, .7, .665, 'teakd'); [box(x, DY - .355, z, .37, .02, h, 'teak', bev=.006) for z, h in ((.11, .2), (.325, .18), (.52, .18))]; [box(x, DY + .355, z, .37, .02, h, 'teak', bev=.006) for z, h in ((.11, .59),)]
    for z in (.21, .415, .61): tube([(x - .05, DY - .366, z), (x - .045, DY - .39, z - .012), (x + .045, DY - .39, z - .012), (x + .05, DY - .366, z)], .006, 'brass')
    [box(x + a * .17, DY + b * .3, 0, .05, .05, .07, 'teakd') for a in (-1, 1) for b in (-1, 1)]
box(DX, DY + .1, .6, .74, .02, .13, 'teak')
# ---- the chair behind it: teak arms, cane seat and back
GROUP = 'back'; CX, CY = -.02, -.52
for s in (-1, 1): tube([(CX + s * .25, CY + .24, 0), (CX + s * .25, CY + .22, .45), (CX + s * .24, CY + .28, .8), (CX + s * .22, CY + .36, 1.06)], .019, 'teak'); tube([(CX + s * .27, CY - .24, 0), (CX + s * .27, CY - .24, .68)], .019, 'teak'); tube([(CX + s * .27, CY - .28, .69), (CX + s * .285, CY - .1, .7), (CX + s * .275, CY + .1, .69), (CX + s * .245, CY + .26, .72)], .024, 'teak')
tube([(CX - .22, CY + .36, 1.05), (CX - .1, CY + .385, 1.1), (CX + .1, CY + .385, 1.1), (CX + .22, CY + .36, 1.05)], .026, 'teak'); tube([(CX - .24, CY + .27, .72), (CX + .24, CY + .27, .72)], .014, 'teak'); box(CX, CY, .42, .54, .5, .04, 'teak', bev=.01); box(CX, CY, .461, .44, .4, .006, 'cane')
for i in range(15): x = CX - .19 + i * .0271; tube([(x, CY + .285, .73), (x, CY + .37, 1.06)], .0032, 'cane', res=0)
for i in range(13): z = .745 + i * .0255; y = CY + .283 + (z - .73) * .26; tube([(CX - .21, y, z), (CX + .21, y, z)], .0032, 'cane', res=0)
# ---- on the desk: lamp, blotter, the case file, ink, stamp, glass of tea, letters under a paperweight
GROUP = 'desk'; T = .77
LX, LY = DX - .58, DY + .16; lathe(LX, LY, T, [(0, .0), (.095, 0), (.1, .012), (.07, .026), (.02, .035), (.012, .06)], 'brass'); tube([(LX, LY, T + .04), (LX, LY, T + .3), (LX + .02, LY - .02, T + .43), (LX + .12, LY - .06, T + .47)], .008, 'brass')
sh = [(.022, .1), (.03, .085), (.045, .07), (.1, .03), (.135, -.015), (.14, -.02), (.133, -.018), (.095, .024), (.04, .062), (.02, .08)]; lathe(LX + .15, LY - .075, T + .4, sh[:6][::-1], 'enamel', rot=(-.18, .3, 0)); lathe(LX + .15, LY - .075, T + .4, sh[5:][::-1], 'white', rot=(-.18, .3, 0)); lathe(LX + .15, LY - .075, T + .4, [(0, -.012), (.02, -.005), (.028, .018), (.016, .05), (0, .055)], 'bulb', 14, rot=(-.18, .3, 0))
box(DX + .02, DY - .06, T + .004, .5, .36, .005, 'blot'); box(DX + .0, DY - .07, T + .01, .31, .23, .012, 'cloth3', rot=(0, 0, .09)); box(DX + .002, DY - .07, T + .022, .29, .21, .006, 'paper', rot=(0, 0, .11), bev=.001); box(DX + .0, DY - .07, T + .028, .31, .23, .002, 'cloth3', rot=(0, 0, .09), bev=0); box(DX + .0, DY - .07, T + .0302, .15, .07, .001, 'paper', rot=(0, 0, .09), bev=0)
for a in ((-.16, 0), (.16, 0)): pass
tube([(DX - .155, DY - .085, T + .0325), (DX + .155, DY - .057, T + .0325)], .0022, 'ox', res=0)
IX, IY = DX + .42, DY + .1; box(IX, IY, T, .2, .1, .02, 'teakd'); [lathe(IX + a, IY, T + .02, [(0, 0), (.027, 0), (.03, .01), (.028, .036), (.014, .044), (.014, .052), (0, .053)], k, 18) for a, k in ((-.05, 'ink'), (.05, 'ox'))]; tube([(IX - .09, IY - .065, T + .012), (IX + .09, IY - .06, T + .012)], .0045, 'ink')
lathe(DX + .36, DY - .2, T + .004, [(0, 0), (.018, 0), (.018, .012), (.008, .02), (.008, .045), (.016, .06), (.014, .078), (0, .084)], 'teakd', 18); box(DX + .45, DY - .2, T + .004, .075, .05, .014, 'ox')
gx, gy = DX + .64, DY - .12; lathe(gx, gy, T, [(0, .004), (.026, .004), (.03, .07)], 'tea', 20); lathe(gx, gy, T, [(.027, 0), (.0335, .09)], 'steel', 20); lathe(gx, gy, T, [(.062, .009), (.05, .001), (0, 0)], 'white', 24)
for i in range(6): box(DX + .62 + random.uniform(-.01, .01), DY + .2, T + i * .003, .2, .13, .002, ['paper', 'paper2'][i % 2], rot=(0, 0, random.uniform(-.14, .14)), bev=0)
lathe(DX + .63, DY + .2, T + .018, [(0, 0), (.032, 0), (.034, .012), (.02, .024), (.008, .03), (.012, .042), (0, .047)], 'brass', 20)
# ---- behind: shelf with the six ledgers, pigeonholes, calendar, switch and wire, umbrella; the clay pot by the window
GROUP = 'back'; SX, SZ = .78, 1.62
box(SX, -.14, SZ, 1.5, .27, .028, 'teak'); [box(SX + a, -.12, SZ - .2, .03, .2, .2, 'teakd') for a in (-.55, .55)]; x = SX - .66
for i, (w, h) in enumerate([(.075, .33), (.09, .3), (.065, .34), (.085, .31), (.07, .33), (.08, .29)]):
    lean = .0 if i < 5 else .12; box(x + w / 2 + lean * .1, -.15, SZ + .028, w, .22, h, f'cloth{i}', rot=(0, -lean, 0), bev=.007); box(x + w / 2 + lean * .1, -.2605, SZ + .028 + h * .55, w * .72, .002, .07, 'paper', rot=(0, -lean, 0), bev=0); [box(x + w / 2 + lean * .1, -.15, SZ + .028 + h * k, w + .004, .224, .004, 'cord', rot=(0, -lean, 0), bev=0) for k in (.25, .42)]; x += w + .006
for i in range(4): box(SX + .28 + random.uniform(-.01, .01), -.15, SZ + .028 + i * .045, .3, .22, .042, f'cloth{(i * 2 + 1) % 6}', rot=(0, 0, random.uniform(-.06, .06)), bev=.007)
box(SX + .6, -.15, SZ + .028, .12, .12, .17, 'iron', bev=.01)
PX, PZ = .95, .76; box(PX, -.16, 0, .95, .3, PZ, 'teakd'); [box(PX + a, -.315, .06, .44, .015, PZ - .12, 'teak', bev=.006) for a in (-.23, .23)]; [lathe(PX + a, -.325, .42, [(0, .02), (.012, .018), (.012, .004), (.006, 0)], 'brass', 12, rot=(math.pi / 2, 0, 0)) for a in (-.03, .03)]
box(PX, -.15, PZ, 1.0, .33, .025, 'teak'); H, K = 3, 5
box(PX, -.03, PZ + .025, .9, .02, .5, 'teakd'); [box(PX - .45 + j * .9 / K, -.15, PZ + .025, .014, .24, .5, 'teak', bev=.002) for j in range(K + 1)]; [box(PX, -.15, PZ + .025 + i * .5 / H, .914, .24, .014, 'teak', bev=.002) for i in range(H + 1)]
for j in range(K):
    for i in range(H):
        for k in range(random.randint(0, 5)): box(PX - .45 + (j + .5) * .9 / K, -.15 - random.uniform(0, .02), PZ + .042 + i * .5 / H + k * .014, .135, .2, .011, random.choice(['paper', 'paper2', 'paper', 'blot', 'cloth0']), rot=(0, 0, random.uniform(-.05, .05)), bev=0)
KX, KZ = -.72, 1.5; box(KX, -.008, KZ, .3, .01, .42, 'paper', bev=0); box(KX, -.015, KZ + .28, .3, .008, .14, 'ox', bev=0); [box(KX - .105 + c * .035, -.0145, KZ + .215 - r * .038, .018, .002, .016, 'ink' if (r, c) != (2, 4) else 'ox', bev=0) for r in range(5) for c in range(7)]; tube([(KX, -.005, KZ + .46), (KX, -.02, KZ + .46)], .005, 'brass')
box(-1.55, -.02, 1.32, .16, .035, .1, 'teakd', bev=.008); [lathe(-1.55 + a, -.038, 1.37, [(0, .024), (.022, .02), (.027, .008), (.028, 0)], 'ink', 18, rot=(math.pi / 2, 0, 0)) for a in (-.038, .038)]; tube([(-1.55, -.008, 1.42), (-1.55, -.008, 3.0)], .005, 'cord')
tube([(1.85, -.01, 1.75), (1.85, -.07, 1.74), (1.85, -.08, 1.78)], .008, 'brass'); tube([(1.85, -.05, 1.72), (1.845, -.1, 1.78), (1.84, -.13, 1.73), (1.84, -.1, 1.62), (1.84, -.1, 1.5)], .012, 'teakd'); lathe(1.84, -.1, .88, [(.004, -.06), (.01, 0), (.04, .3), (.034, .55), (.012, .62)], 'ink', 12)
GX, GY = -1.68, -.42; [tube([(GX + .15 * math.cos(a), GY + .15 * math.sin(a), 0), (GX + .11 * math.cos(a), GY + .11 * math.sin(a), .52)], .014, 'teakd') for a in (.5, 2.1, 3.7, 5.3)]; tube([(GX + .13 * math.cos(i * math.pi / 6), GY + .13 * math.sin(i * math.pi / 6), .5) for i in range(12)], .014, 'teakd', cyc=True)
lathe(GX, GY, .5, [(0, 0), (.08, .01), (.15, .08), (.175, .17), (.15, .26), (.08, .32), (.066, .345), (.09, .37), (.088, .378), (.06, .35)], 'clay', 36); lathe(GX, GY, .87, [(.1, 0), (.1, .008), (.02, .014), (.012, .03), (0, .034)], 'teakd', 24); lathe(GX, GY, .9, [(0, .1), (.038, .098), (.036, .01), (.03, 0)][::-1], 'steel', 20)
# ---- outside: the house across the street in the late sun, its shutters, a strip of sky (seen by the eye only, it throws no shadow on us)
GROUP = 'outside'; N0 = len(ALL); plane([(-7, -9, -3), (-7, 4, -3), (-7, 4, 3.4), (-7, -9, 3.4)], 'out'); plane([(-7.2, -12, 3), (-7.2, 8, 3), (-7.2, 8, 9), (-7.2, -12, 9)], 'sky')
for i in range(8):
    y = -8.2 + i * 1.5
    for z in (-1.2, 1.1): box(-6.98, y, z, .06, .95, 1.6, 'outw', bev=0); [box(-6.93, y + a * .25, z + .06, .05, .42, 1.1, 'outs', bev=0) for a in (-1, 1)]; box(-6.9, y, z + 1.62, .2, 1.1, .07, 'outw', bev=0)
box(-6.8, -2.5, .72, .5, 13, .1, 'outw', bev=0); box(-6.85, -2.5, 3.3, .5, 13, .16, 'outw', bev=0)
for o in ALL[N0:]: o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
# ---- light: a low sun through the window, the sky, the street's warm wall, the lamp
def light(kind, loc, e, col, **k):
    d = bpy.data.lights.new(kind, kind); d.energy = e; d.color = srgb(col)[:3]; [setattr(d, a, b) for a, b in k.items()]; o = bpy.data.objects.new(kind, d); C.objects.link(o); o.location = loc; return o
sun = light('SUN', (0, 0, 5), 15., '#FFDDA8', angle=.014); sun.rotation_euler = Vector((1, .5, -.5)).to_track_quat('-Z', 'Y').to_euler()
sky = light('AREA', (-2.45, (W0 + W1) / 2, 1.7), 230, '#D6E8DC', shape='RECTANGLE', size=1.5, size_y=1.7); sky.rotation_euler = (0, -math.pi / 2, 0)
fill = light('AREA', (1.2, -4.4, 2.5), 95, '#D3E2D2', size=2.6); fill.rotation_euler = (math.radians(62), 0, math.radians(18)); bulb = light('POINT', (LX + .165, LY - .09, T + .37), 9., '#FFC46B', shadow_soft_size=.03)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = srgb('#9DB7A6'); w.node_tree.nodes['Background'].inputs[1].default_value = .5
# ---- the way in: from the door to the desk, at the height of the eyes
WAY = [((1.55, -4.15, 1.58), (-.15, -.9, 1.06)), ((.62, -2.75, 1.5), (-.1, -1.0, .96))]
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); C.objects.link(cam); S.camera = cam; cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = math.radians(40)
def look(u, lens=None): a, b = WAY; p, t = (Vector(a[i]).lerp(Vector(b[i]), u) for i in (0, 1)); cam.location = p; cam.rotation_euler = (t - p).to_track_quat('-Z', 'Y').to_euler()
S.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices(); [setattr(d, 'use', d.type == 'OPTIX') for d in pr.devices]; S.cycles.device = 'GPU'; S.cycles.samples = SAMPLES; S.cycles.use_denoising = True; S.cycles.max_bounces = 8; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.render.image_settings.file_format = 'PNG'
def shot(path, w=1440, h=900, alpha=False): S.render.resolution_x, S.render.resolution_y, S.render.film_transparent, S.render.filepath = w, h, alpha, path; S.render.image_settings.color_mode = 'RGBA' if alpha else 'RGB'; bpy.ops.render.render(write_still=True)
if WHAT == 'still':
    for u in (0, 1): look(u); shot(f'{OUT}/still{u}.png')
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ways.py')).read()) if WHAT in ('layers', 'bake') else None

# How the corner gets on the site, both ways (run by corner.py, in its scope): `layers` four pictures from one place, each thing behind another
# whole; `bake` only what the visitor can see, as small meshes with the light in their pictures, highlights as seen on the way in.
import numpy as np, bmesh
from mathutils.bvhtree import BVHTree
if WHAT == 'layers':
    look(0); order = ['outside', 'room', 'back', 'desk']
    for g in order:
        for o in ALL: o.visible_camera = o['group'] == g
        shot(f'{OUT}/layer-{g}.png', 2160, 1350, True)
if WHAT == 'bake':
    for k, c in (('gR', '#C23A32'), ('gG', '#3FA070'), ('gY', '#E8B23F')):  # (the panes glow by themselves in the picture)
        n = M[k].node_tree.nodes['Principled BSDF']; n.inputs['Transmission Weight'].default_value = 0; n.inputs['Base Color'].default_value = (0, 0, 0, 1); n.inputs['Emission Color'].default_value = srgb(c); n.inputs['Emission Strength'].default_value = .8
    sets = {'outside': ('outside', 512), 'room': ('room', 2048), 'things': ('desk back', 2048)}; made = {}
    for o in ALL:
        if len(o.data.polygons) == 1 and o['group'] == 'room':
            b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.subdivide_edges(b, edges=b.edges[:], cuts=22, use_grid_fill=True); b.to_mesh(o.data); b.free()
    lists = {k: [o for o in ALL if o['group'] in gs.split()] for k, (gs, _) in sets.items()}
    for k, (gs, px) in sets.items():
        bpy.ops.object.select_all(action='DESELECT'); L = lists[k]; [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o = bpy.context.object; o.name = k; made[k] = o
    # what can be seen from anywhere on the way, a step to either side, a head higher or lower
    eyes = []
    for u in (0, .33, .66, 1):
        p, t = (Vector(WAY[0][i]).lerp(Vector(WAY[1][i]), u) for i in (0, 1)); side = (t - p).cross(Vector((0, 0, 1))).normalized(); eyes += [p + side * a + Vector((0, 0, b)) for a, b in ((0, 0), (.3, .12), (-.3, .12), (.3, -.15), (-.3, -.15))]
    vs, fs = [], []
    for o in made.values(): k = len(vs); vs += [o.matrix_world @ v.co for v in o.data.vertices]; fs += [[k + i for i in p.vertices] for p in o.data.polygons]
    tree = BVHTree.FromPolygons(vs, fs)
    for k, o in made.items():
        if k == 'outside': continue
        b = bmesh.new(); b.from_mesh(o.data); mw = o.matrix_world; drop = []
        for f in b.faces:
            if f.calc_area() > .006: continue  # (large ones may show through a slit)
            c = f.calc_center_median(); pts = [c] + [c.lerp(v.co, .86) for v in f.verts]; seen = False
            for e in eyes:
                for q in pts:
                    q = mw @ q; d = e - q; L = d.length
                    if tree.ray_cast(q + d.normalized() * .0012, d.normalized(), L - .002)[0] is None: seen = True; break
                if seen: break
            if not seen: drop.append(f)
        print(k, 'faces', len(b.faces), 'never seen', len(drop)); bmesh.ops.delete(b, geom=drop, context='FACES'); b.to_mesh(o.data); b.free()
    S.cycles.bake_type = 'COMBINED'; S.render.bake.view_from = 'ACTIVE_CAMERA'; S.render.bake.margin = 6; look(.6); S.render.bake.use_clear = True
    for k, o in made.items():
        px = sets[k][1]; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
        o.data.uv_layers.new(name='a'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.0, area_weight=0); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin_method='FRACTION', margin=.0022, rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
        im = bpy.data.images.new(k, px, px, float_buffer=True)
        for m in o.data.materials: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; n.name = 'BAKE'; m.node_tree.nodes.active = n
        bpy.ops.object.bake(type='COMBINED'); S.render.image_settings.color_mode = 'RGB'; im.save_render(f'{OUT}/bake-{k}.png', scene=S); [m.node_tree.nodes.remove(m.node_tree.nodes['BAKE']) for m in o.data.materials if 'BAKE' in m.node_tree.nodes]; print('baked', k)
    # the meshes: places and picture places as 16-bit numbers in one file, three parts
    head, body = {'way': WAY, 'fov': 40, 'parts': []}, b''
    for k, o in made.items():
        me = o.data; me.calc_loop_triangles(); uv = me.uv_layers[0].data; idx, V, I = {}, [], []
        for t in me.loop_triangles:
            for l, v in zip(t.loops, t.vertices):
                p = o.matrix_world @ me.vertices[v].co; key = (*(round(c, 5) for c in p), round(uv[l].uv[0], 5), round(uv[l].uv[1], 5)); I.append(idx.setdefault(key, len(V)) if key in idx else idx.setdefault(key, len(V))); V.append(key) if idx[key] == len(V) else None
        a = np.array(V); lo, hi = a[:, :3].min(0), a[:, :3].max(0); P = np.round((a[:, :3] - lo) / (hi - lo) * 65535).astype('<u2'); U = np.round(a[:, 3:].clip(0, 1) * 65535).astype('<u2'); J = np.array(I, '<u2' if len(V) < 65536 else '<u4'); part = {'name': k, 'lo': lo.round(5).tolist(), 'size': (hi - lo).round(5).tolist(), 'n': len(V), 'i': len(J), 'at': len(body), 'wide': J.dtype.itemsize}; P4 = np.zeros((len(V), 4), '<u2'); P4[:, :3] = P
        body += P4.tobytes() + U.tobytes() + J.tobytes(); body += b'\0' * (-len(body) % 4); head['parts'].append(part); print(k, 'points', len(V), 'triangles', len(J) // 3)
    open(f'{OUT}/corner.bin', 'wb').write(body); json.dump(head, open(f'{OUT}/corner.json', 'w'))

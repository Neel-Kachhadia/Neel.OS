"""Models the red ledger and bakes its two movements into one GLB. Blender is a tool here, nothing runs on a server.
   blender -b --factory-startup -P art/book-film/blender/book.py -- <out.glb> <fall.py> <jolt.py>

Site axes: x right, y up, z towards the camera (Blender: x, -z, y). One armature, two places:
  cover.0-4   the front board, hinged at the spine (x = -1), turning about y; bones run left to right
  sheet.0-7   the page that is the paper sky, hinged at y 2, z 8, running 14 units to its free edge at z -6; + lifts a bone's tip
  pole        the pole's foot at (1.55, 0, -1.2); + lays it down to the left (90 = flat)
  ground      the whole inside: y, for the thud
A movement file is pure Python with no bpy: see fall_a.py and jolt.py for what it must offer."""
import importlib.util, math, sys
import bpy
from mathutils import Matrix, Quaternion, Vector

out, fall_file, jolt_file = sys.argv[sys.argv.index('--') + 1:][:3]
def load(path):
    s = importlib.util.spec_from_file_location('move', path); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
FALL, JOLT = load(fall_file), load(jolt_file)
FPS, SUB, NC, NS = 24, 4, 5, 8                    # keys at 96 a second: smooth at 60 and 144
W, H, D, HINGE, EDGE = 2.0, 2.7, 0.36, (2.0, 8.0), -6.0
v = lambda x, y, z: Vector((x, -z, y))

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.fps = FPS * SUB
arm = bpy.data.objects.new('rig', bpy.data.armatures.new('rig')); sc.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
def bone(name, a, b, z, parent=None):
    e = arm.data.edit_bones.new(name); e.head, e.tail = a, b; e.align_roll(z)
    if parent: e.parent = arm.data.edit_bones[parent]
for i in range(NC): bone(f'cover.{i}', v(-W/2 + W*i/NC, 0, D/2), v(-W/2 + W*(i+1)/NC, 0, D/2), v(0, 0, 1), f'cover.{i-1}' if i else None)
bone('ground', v(0, 0, 0), v(0, 1, 0), v(0, 0, 1))
L = (HINGE[1] - EDGE) / NS
for i in range(NS): bone(f'sheet.{i}', v(0, HINGE[0], HINGE[1] - L*i), v(0, HINGE[0], HINGE[1] - L*(i+1)), v(0, 1, 0), f'sheet.{i-1}' if i else 'ground')
bone('pole', v(1.55, 0, -1.2), v(1.55, 1, -1.2), v(0, 0, 1), 'ground')
bpy.ops.object.mode_set(mode='OBJECT')

def mesh(name, verts, faces, uvs, mat, weights=None):
    me = bpy.data.meshes.new(name); me.from_pydata([v(*p) for p in verts], [], faces); uv = me.uv_layers.new(name='UVMap')
    for lp in me.loops: uv.data[lp.index].uv = uvs[lp.vertex_index]
    m = bpy.data.materials.get(mat) or bpy.data.materials.new(mat); me.materials.append(m)
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    if weights:
        for vi, ws in enumerate(weights):
            for b, w in ws: (ob.vertex_groups.get(b) or ob.vertex_groups.new(name=b)).add([vi], w, 'REPLACE')
        ob.parent = arm; ob.modifiers.new('rig', 'ARMATURE').object = arm
    return ob
def chain(prefix, n, t):
    """soft weights along a chain, t from 0 to 1"""
    x = min(max(t*n - .5, 0), n - 1); i = min(int(x), n - 2); f = x - i; return [(f'{prefix}.{i}', 1 - f), (f'{prefix}.{i+1}', f)]
def box(name, x0, x1, y0, y1, z0, z1, mat, weight=None, nx=1):
    """a box cut into nx slices along x, its faces kept separate so that edges stay hard"""
    V, F, U, WT = [], [], [], []
    def quad(p, uv):
        k = len(V); V.extend(p); U.extend(uv); F.append((k, k+1, k+2, k+3))
        if weight: WT.extend(weight((q[0] - x0) / (x1 - x0)) for q in p)
    for i in range(nx):
        a, b = x0 + (x1-x0)*i/nx, x0 + (x1-x0)*(i+1)/nx; s, t = i/nx, (i+1)/nx
        quad([(a,y0,z1),(b,y0,z1),(b,y1,z1),(a,y1,z1)], [(s,0),(t,0),(t,1),(s,1)]); quad([(b,y0,z0),(a,y0,z0),(a,y1,z0),(b,y1,z0)], [(t,0),(s,0),(s,1),(t,1)])
        quad([(a,y1,z1),(b,y1,z1),(b,y1,z0),(a,y1,z0)], [(s,.98),(t,.98),(t,1),(s,1)]); quad([(a,y0,z0),(b,y0,z0),(b,y0,z1),(a,y0,z1)], [(s,0),(t,0),(t,.02),(s,.02)])
    quad([(x1,y0,z1),(x1,y0,z0),(x1,y1,z0),(x1,y1,z1)], [(.98,0),(1,0),(1,1),(.98,1)]); quad([(x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(x0,y1,z0)], [(0,0),(.02,0),(.02,1),(0,1)])
    return mesh(name, V, F, U, mat, WT if weight else None)
box('front', -W/2, W/2 + .05, -H/2, H/2, D/2, D/2 + .06, 'cloth', lambda t: chain('cover', NC, t), 20)
box('back', -W/2 - .05, W/2 + .05, -H/2, H/2, -D/2 - .06, -D/2, 'cloth')
box('spine', -W/2 - .09, -W/2, -H/2, H/2, -D/2 - .06, D/2 + .06, 'cloth')
box('block', -W/2, W/2 - .04, -H/2 + .06, H/2 - .06, -D/2 + .012, D/2 - .012, 'paper')
for i in range(6): box(f'tab{i}', W/2 - .2, W/2 + .2, H/2 - .55 - i*.36, H/2 - .27 - i*.36, D/2 - .05 - i*.05, D/2 - .035 - i*.05, f'tab{i}')
SW, nx, nz = 26, 2, 40
V, F, U, WT = [], [], [], []
for j in range(nz + 1):
    for i in range(nx + 1): V.append((SW*(i/nx - .5), HINGE[0], HINGE[1] + (EDGE - HINGE[1])*j/nz)); U.append((i/nx, j/nz)); WT.append(chain('sheet', NS, j/nz))
for j in range(nz):
    for i in range(nx): k = j*(nx+1) + i; F.append((k, k + nx + 1, k + nx + 2, k + 1))
mesh('sheet', V, F, U, 'sky', WT)

def bake(name, seconds, pose):
    """pose(film frame) gives {bone: (axis, degrees)} and ground's drop; sampled SUB times a frame"""
    act = bpy.data.actions.new(name); arm.animation_data_create().action = act
    for pb in arm.pose.bones: pb.rotation_mode = 'QUATERNION'; pb.matrix_basis = Matrix()
    for k in range(int(round(seconds * SUB)) + 1):
        for n, (axis, deg) in pose(k / SUB).items():
            pb = arm.pose.bones[n]
            if axis == 'drop': pb.location = (0, deg, 0); pb.keyframe_insert('location', frame=k); continue
            world = Quaternion(v(*axis), math.radians(deg)); rest = pb.bone.matrix_local.to_quaternion()
            pb.rotation_quaternion = rest.inverted() @ world @ rest; pb.keyframe_insert('rotation_quaternion', frame=k)
    tr = arm.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, 0, act).name = name; arm.animation_data.action = None

def fall(f):
    p = FALL.pose(f); assert len(p['sheet']) == NS
    return {**{f'sheet.{i}': ((1, 0, 0), d) for i, d in enumerate(p['sheet'])}, 'pole': ((0, 0, 1), p['pole']), 'ground': ('drop', p.get('ground', 0))}
def jolt(f):
    c = JOLT.pose(f); assert len(c) == NC; return {f'cover.{i}': ((0, 1, 0), -d) for i, d in enumerate(c)}
bake('PageFall', 18, fall); bake('Jolt', 8, jolt)
for pb in arm.pose.bones: pb.matrix_basis = Matrix()
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animation_mode='NLA_TRACKS', export_force_sampling=False, export_optimize_animation_size=False, export_yup=True, export_normals=True, export_materials='EXPORT', export_skins=True, export_def_bones=False)
print('WROTE', out)

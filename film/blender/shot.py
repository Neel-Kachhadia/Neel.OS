"""blender -b -P shot.py -- <wide|tall> <out folder> <samples> <scale %> <frames f,f,f or a-b>"""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
from kit import *; import clerk as K, hall as H
from moves import pose, extras, camera
a = sys.argv[sys.argv.index('--') + 1:]; fmt, out, spp, sc, fr = a[0], a[1], int(a[2]), int(a[3]), a[4]; fr = list(range(int(fr.split('-')[0]), int(fr.split('-')[1]) + 1)) if '-' in fr else [int(x) for x in fr.split(',')]
S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'GPU'; P = bpy.context.preferences.addons['cycles'].preferences; P.compute_device_type = 'OPTIX'; P.get_devices(); [setattr(d, 'use', d.type == 'OPTIX') for d in P.devices]
S.cycles.samples = spp; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .03; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.denoising_use_gpu = True; S.cycles.max_bounces = 7; S.cycles.transmission_bounces = 7; S.cycles.sample_clamp_indirect = 4; S.cycles.seed = 3
S.render.use_persistent_data = True; S.render.resolution_x, S.render.resolution_y = (1920, 1080) if fmt == 'wide' else (1080, 1920); S.render.resolution_percentage = sc; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .22; S.render.image_settings.file_format = 'PNG'
K.mats(); st = bpy.data.collections.new('set'); S.collection.children.link(st); m = H.stage(st); H.light(st)
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); S.collection.objects.link(cam); S.camera = cam; os.makedirs(out, exist_ok=True)
for f in fr:
    t = time.time(); C = bpy.data.collections.new('now'); S.collection.children.link(C); T = K.clerk(pose(f), C); extras(f, T, m, C)
    loc, to, lens, fst, foc, roll = camera(f, fmt); cam.location = loc; cam.rotation_euler = ((V(to) - V(loc)).to_track_quat('-Z', 'Y').to_matrix() @ Matrix.Rotation(roll, 3, 'Z')).to_euler(); cd.lens = lens; cd.sensor_width = 36; cd.sensor_fit = 'AUTO'; cd.dof.use_dof = True; cd.dof.focus_distance = foc; cd.dof.aperture_fstop = fst; cd.dof.aperture_blades = 7
    S.render.filepath = os.path.join(out, f'{f:03d}.png'); bpy.ops.render.render(write_still=True); print('DONE', f, round(time.time() - t, 1), 's', flush=True)
    for o in list(C.objects):
        d = o.data; bpy.data.objects.remove(o); 
        if d and d.users == 0: (bpy.data.meshes if isinstance(d, bpy.types.Mesh) else bpy.data.hair_curves).remove(d)
    bpy.data.collections.remove(C)

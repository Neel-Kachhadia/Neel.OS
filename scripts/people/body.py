# One CC0 body (MPFB / MakeHuman), dressed, posed by weight (planted foot, hips, load), and photographed twice: which piece is where, and how the light falls.
import bpy, sys, json, math, os
_h=math.hypot
from mathutils import Vector, Matrix, Euler, Quaternion
from bl_ext.user_default.mpfb.services.humanservice import HumanService
S='C:/people-work'; DATA=S+'/blender-user/extensions/.user/user_default/mpfb/data'
job=json.load(open(sys.argv[sys.argv.index('--')+1])); OUT=job['out']; os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True) if False else None
for o in list(bpy.data.objects): bpy.data.objects.remove(o,do_unlink=True)
m={"gender":1,"age":.55,"muscle":.5,"weight":.45,"proportions":.5,"height":.5,"cupsize":.5,"firmness":.5,"race":{"asian":.45,"caucasian":.45,"african":.1}}; r=job.get('body',{}); m.update({k:v for k,v in r.items()})
base=HumanService.create_human(macro_detail_dict=m); rig=HumanService.add_builtin_rig(base,'game_engine')
def add(kind,name,typ):
    d=f'{DATA}/{kind}/{name}'; f=[x for x in os.listdir(d) if x.endswith('.mhclo')][0]; return HumanService.add_mhclo_asset(f'{d}/{f}',base,asset_type=typ,subdiv_levels=0)
parts={'skin':base}; 
for i,(k,n,t,tag) in enumerate(job['wear']): parts[tag]=add(k,n,t)
if base.data.shape_keys: # the body's own build becomes its plain shape, so the clothes cut from it fit
    base.shape_key_add(name='mix',from_mix=True); ks=base.data.shape_keys.key_blocks; co=[k.co.copy() for k in ks['mix'].data]; base.shape_key_clear()
    for v,q in zip(base.data.vertices,co): v.co=q
bpy.context.view_layer.update(); H=max((base.matrix_world@v.co).z for v in base.data.vertices if v.co.z<2.6); H=(rig.matrix_world@rig.data.bones['head'].tail_local).z*1.0
print('HEIGHT',H,[b.name for b in rig.data.bones][:3])
W=lambda u,v,s=0: Vector((s*H,-u*H,v*H))  # u forward, v up, s to his left
# flat piece colours (read back exactly)
ID=job['ids']
def flat(name,rgb):
    mt=bpy.data.materials.new('id_'+name); mt.use_nodes=True; n=mt.node_tree.nodes; n.clear(); o=n.new('ShaderNodeOutputMaterial'); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*[c/255 for c in rgb],1); mt.node_tree.links.new(e.outputs[0],o.inputs[0]); return mt
grey=bpy.data.materials.new('grey'); grey.use_nodes=True; grey.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.8,.8,.8,1); grey.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=1
# trousers become shorts, sleeves are cut at the elbow: cloth above, skin below
def zones(ob,fn):
    """each face its own piece, by where its middle lies on the standing body"""
    names=[]; ob.data.materials.clear(); mw=ob.matrix_world
    for p in ob.data.polygons:
        c=mw@p.center; n=fn(c)
        if n not in names: names.append(n); ob.data.materials.append(MID[n])
        p.material_index=names.index(n)
MID={k:flat(k,v) for k,v in ID.items()}
def suit(c): # upper or lower part of the clothes, by height and by how far out the arm is
    if job.get('tie') and c.y<-.03*H and .68*H<c.z<.86*H and abs(c.x)<(c.z/H-.68)*.26*H: return 'tie' if abs(c.x)<.012*H else 'shirt'
    return 'legs' if c.z<H*job.get('waist',.575) and abs(c.x)<H*.16 else 'coat'
def headz(c):
    return 'skin'
for t,ob in parts.items():
    if t=='suit': zones(ob,suit)
    elif t=='skin': zones(ob,lambda c:'shoe' if job.get('sole') and c.z<.014*H else 'hand' if abs(c.x)>H*.2 and c.z<H*.9 else 'face' if c.z>H*.845 else 'skin')
    elif t=='eye':
        vs=[ob.matrix_world@v.co for v in ob.data.vertices]; mid={s:sum((v for v in vs if (v.x>0)==(s>0)),Vector())/max(1,sum((v.x>0)==(s>0) for v in vs)) for s in (1,-1)}
        zones(ob,lambda c:'brow' if (lambda m:_h(c.x-m.x,c.z-m.z)<.0042*H and c.y<m.y)(mid[1 if c.x>0 else -1]) else 'eye')
    else: ob.data.materials.clear(); ob.data.materials.append(MID[t])
if job.get('shorts'):
    z0=job['shorts']*H; ob=parts['suit']; import bmesh; bm=bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=ob.matrix_world.inverted()@Vector((0,0,z0)),plane_no=(0,0,1),clear_inner=True); bm.to_mesh(ob.data); bm.free()
def onarm(c,s):
    a=rig.data.bones['upperarm_'+s].head_local; b=rig.data.bones['hand_'+s].head_local; d=b-a; k=max(0,min(1.2,(c-a).dot(d)/d.length_squared)); return (c-a-d*k).length<.075*H and (c.x>0)==(a.x>0)
def armcut(s,f): a=rig.data.bones['upperarm_'+s].head_local; b=rig.data.bones['upperarm_'+s].tail_local; return a+(b-a)*f,(b-a).normalized()
if job.get('sleeve'):
    ob=parts['suit']; import bmesh; bm=bmesh.new(); bm.from_mesh(ob.data); iw=ob.matrix_world.inverted()
    for s in 'lr':
        c,n=armcut(s,job['sleeve']); g=[v for v in bm.verts if ((ob.matrix_world@v.co)-c).dot(n)>-.12 and onarm(ob.matrix_world@v.co,s)]; gs=set(g); gg=g+[e for e in bm.edges if all(v in gs for v in e.verts)]+[q for q in bm.faces if all(v in gs for v in q.verts)]
        bmesh.ops.bisect_plane(bm,geom=gg,plane_co=iw@c,plane_no=n,clear_outer=True)
    bm.to_mesh(ob.data); bm.free()
if job.get('shorts') or job.get('sleeve'): # the body under what was cut away shows again
    for g in [g for g in base.vertex_groups if g.name.lower().startswith('delete')]:
        for v in base.data.vertices:
            c=base.matrix_world@v.co
            if (job.get('shorts') and c.z<job['shorts']*H+.01*H and c.z>.06*H) or (job.get('sleeve') and any((c-armcut(s,job['sleeve'])[0]).dot(armcut(s,job['sleeve'])[1])>-.02 and onarm(c,s) for s in 'lr')): g.remove([v.index])
    for md in parts['suit'].modifiers: print('mod',md.name,md.type)
if 'shoe' in parts:
    vg=base.vertex_groups.new(name='inshoe'); vg.add([v.index for v in base.data.vertices if (base.matrix_world@v.co).z<job.get('sock',.1)*H],1,'REPLACE'); mk=base.modifiers.new('inshoe','MASK'); mk.vertex_group='inshoe'; mk.invert_vertex_group=True
# loose cloth: pushed out a little along its normals
if 'suit' in parts:
    d=parts['suit'].modifiers.new('loose','DISPLACE'); d.strength=job.get('loose',.006)*H; d.mid_level=0
    sd=parts['suit'].modifiers.new('sm','SUBSURF'); sd.levels=sd.render_levels=1
sd=base.modifiers.new('sm','SUBSURF'); sd.levels=sd.render_levels=1
# clothes cut from the body's helper shapes (they bend with the same bones)
import bmesh, math as _m
def cloth(c):
    src='helper-'+c['from']; gi=base.vertex_groups[src].index; keep={v.index for v in base.data.vertices if any(e.group==gi for e in v.groups)}
    ob=base.copy(); ob.data=base.data.copy(); ob.name='cl_'+c['tag']; bpy.context.collection.objects.link(ob); ob.parent=base.parent
    for md in list(ob.modifiers):
        if md.type!='ARMATURE': ob.modifiers.remove(md)
    if ob.data.shape_keys: ob.shape_key_clear()
    pos={v.index:base.matrix_world@v.co for v in base.data.vertices}
    bm=bmesh.new(); bm.from_mesh(ob.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.index not in keep],context='VERTS'); iw=ob.matrix_world.inverted()
    def cut(z,low): bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=iw@Vector((0,0,z*H)),plane_no=(0,0,1),clear_inner=low,clear_outer=not low)
    if 'z0' in c: cut(c['z0'],True)
    if 'z1' in c: cut(c['z1'],False)
    if c.get('arm') is not None:
        for s in 'lr':
            p,n=armcut(s,c['arm']); g=[v for v in bm.verts if ((ob.matrix_world@v.co)-p).dot(n)>-.12*H and onarm(ob.matrix_world@v.co,s)]; gs=set(g); gg=g+[e for e in bm.edges if all(v in gs for v in e.verts)]+[q for q in bm.faces if all(v in gs for v in q.verts)]; bmesh.ops.bisect_plane(bm,geom=gg,plane_co=iw@p,plane_no=n,clear_outer=True)
    bm.normal_update(); pu=c.get('push',.01)*H
    for v in bm.verts:
        w=ob.matrix_world@v.co; f=0
        if c.get('folds'): a=_m.atan2(w.x,-w.y-.02); d=max(0,min(1,(.56-w.z/H)/.25)); f=_m.sin(a*c.get('n',11)+_m.sin(a*3)*.8)*c['folds']*H*d; r=Vector((w.x,w.y+.02*H,0)); r=r.normalized() if r.length>1e-5 else r; v.co+=r*(pu+f+c.get('flare',0)*H*d)
        else: v.co+=v.normal*pu
    bm.to_mesh(ob.data); bm.free(); ob.data.materials.clear(); ob.data.materials.append(MID[c['tag']])
    for p in ob.data.polygons: p.material_index=0
    sb=ob.modifiers.new('sm','SUBSURF'); sb.levels=sb.render_levels=1; parts[c['tag']+str(len(parts))]=ob
for c in job.get('cloth',[]): cloth(c)
if job.get('hide'): # the body under the clothes: it never shows through them
    vg=base.vertex_groups.new(name='under'); z0,z1,af=job['hide']
    ix=[v.index for v in base.data.vertices if z0*H<(base.matrix_world@v.co).z<z1*H and not any(onarm(base.matrix_world@v.co,s) and ((base.matrix_world@v.co)-armcut(s,af)[0]).dot(armcut(s,af)[1])>-.01 for s in 'lr') and v.index<13380]
    vg.add(ix,1,'REPLACE'); mk=base.modifiers.new('under','MASK'); mk.vertex_group='under'; mk.invert_vertex_group=True; base.modifiers.move(len(base.modifiers)-1,1)
# what he carries or wears, modelled here
def prim(tag,verts,faces,bone):
    me=bpy.data.meshes.new(tag); me.from_pydata([Vector(v)*H for v in verts],[],faces); ob=bpy.data.objects.new(tag,me); bpy.context.collection.objects.link(ob); ob.data.materials.append(MID[tag]); sb=ob.modifiers.new('s','SUBSURF' if tag!='bag' else 'BEVEL'); (setattr(sb,'levels',2),setattr(sb,'render_levels',2)) if tag!='bag' else (setattr(sb,'width',.012*H),setattr(sb,'segments',3))
    ob.parent=rig; ob.parent_type='BONE'; ob.parent_bone=bone; b=rig.data.bones[bone]; ob.matrix_parent_inverse=(rig.matrix_world@b.matrix_local@Matrix.Translation((0,b.length,0))).inverted(); parts[tag+bone]=ob; return ob
def ring(cx,cy,z,rx,ry,n=16): return [(cx+math.cos(a*2*math.pi/n)*rx,cy+math.sin(a*2*math.pi/n)*ry,z) for a in range(n)]
def loft(rings,cap=True):
    n=len(rings[0]); v=[p for r in rings for p in r]; f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(rings)-1) for j in range(n)]
    if cap: f.append(tuple(range((len(rings)-1)*n,len(rings)*n)))
    return v,f
hv=[base.matrix_world@v.co for v in base.data.vertices if (base.matrix_world@v.co).z>.9*H and v.index<13380]; top=max(v.z for v in hv)/H; hx=max(abs(v.x) for v in hv)/H; hy0=min(v.y for v in hv if v.z>.95*H)/H; hy1=max(v.y for v in hv if v.z>.95*H)/H; cy=(hy0+hy1)/2; ry=(hy1-hy0)/2
print('HEAD',top,hx,hy0,hy1)
if job.get('hat')=='cap': # a messenger's round cap with a stiff peak; over the hair
    R=hx*1.36; Q=ry*1.36; up=.014; C=cy+.002
    v,f=loft([ring(0,C,top-.05+up,R,Q),ring(0,C,top-.022+up,R*1.02,Q*1.02),ring(0,C-.006,top+.004+up,R*1.2,Q*1.2),ring(0,C-.006,top+.018+up,R*1.1,Q*1.12),ring(0,C,top+.024+up,R*.4,Q*.4)]); prim('hat',v,f,'head')
    n=9; A=lambda i:(i/(n-1)-.5)*2.5; a=[(math.sin(A(i))*R*.98,C-math.cos(A(i))*Q*.99,top-.046+up) for i in range(n)]; b=[(x*1.04,y-.036*max(0,math.cos(A(i)*1.15)),z-.006*max(0,math.cos(A(i)))) for i,(x,y,z) in enumerate(a)]; prim('peak',a+b+[(x,y,z-.005) for x,y,z in a]+[(x,y,z-.005) for x,y,z in b],[(i,i+1,n+i+1,n+i) for i in range(n-1)]+[(2*n+i,3*n+i,3*n+i+1,2*n+i+1) for i in range(n-1)],'head')
hat=job.get('hat'); R=hx*1.3; Q=ry*1.3; C=cy+.002
if hat in('side','topi'): # a boat-shaped cap: the messenger's khaki one, the white topi
    rows=[(top-.043,1,1,.014),(top-.012,.93,1.02,.012),(top+.018,.5,.98,.008),(top+.03,.1,.9,.006)] if hat=='side' else [(top-.043,1,1,.008),(top+.004,.95,1.02,.008),(top+.026,.62,1.0,.004),(top+.03,.14,.9,.002)]
    v,f=loft([[(x,y+(0),z+d*-((y-C)/Q)) for x,y,z in ring(0,C,z0,R*a,Q*b)] for z0,a,b,d in rows]); prim('hat',v,f,'head')
if hat=='round': v,f=loft([ring(0,C,top-.05,R*1.0,Q*1.0),ring(0,C,top-.0,R*.99,Q*.99),ring(0,C,top+.022,R*.93,Q*.93),ring(0,C,top+.026,R*.4,Q*.4)]); prim('hat',v,f,'head')
if hat=='turban':
    for j,(z0,a,h2,ti) in enumerate([(top-.034,1.07,.032,.01),(top-.015,1.17,.034,-.014),(top+.006,1.1,.032,.012),(top+.022,.84,.03,-.008)]):
        v,f=loft([[(x,y,z+ti*x/R) for x,y,z in ring(0,C,z0+dz*h2,R*a*k,Q*a*k)] for dz,k in ((-.5,.8),(-.3,1),(.3,1.02),(.55,.84),(.6,.3))]); prim('hat',v,f,'head'); parts['hat'+str(j)]=parts.pop('hathead')
if hat=='hood': # a sack folded into a hood against the rain: over the head, down the back
    v,f=loft([ring(0,.045,.56,.15,.045),ring(0,.045,.7,.155,.06),ring(0,.03,.82,.15,.075),ring(0,C+.012,top-.1,R*1.35,Q*1.2),ring(0,C+.008,top-.03,R*1.28,Q*1.22),ring(0,C+.02,top+.03,R*.7,Q*.85),ring(0,C+.045,top+.05,R*.1,Q*.1)]); ob=prim('hat',v,f,'head')
    bm=bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.delete(bm,geom=[q for q in bm.faces if q.calc_center_median().y<(C-.012)*H and (top-.11)*H<q.calc_center_median().z<(top+.0)*H],context='FACES'); bm.to_mesh(ob.data); bm.free()
fy=min(v.y for v in hv if abs(v.x)<.02*H and .905*H<v.z<.93*H)/H if False else None
lip=[v for v in (base.matrix_world@q.co for q in base.data.vertices if q.index<13380) if abs(v.x)<.012*H]; nose=min((v for v in lip if v.z>.86*H and v.z<.96*H),key=lambda v:v.y); mz=nose.z/H-.0115; my=min(v.y for v in lip if abs(v.z/H-mz)<.004)/H
if job.get('tash'):
    L=job['tash']; n=7; a=[((i/(n-1)-.5)*.052*L,my-.002+abs(i/(n-1)-.5)**2*.05,mz-abs(i/(n-1)-.5)*.014*L) for i in range(n)]; prim('tash',[(x,y-.004,z+.0052*(1-abs(i/(n-1)-.5)*1.2)) for i,(x,y,z) in enumerate(a)]+[(x,y-.005,z-.005) for x,y,z in a],[(i,i+1,n+i+1,n+i) for i in range(n-1)],'head')
if job.get('specs'):
    ez=(rig.data.bones['head'].head_local.z/H); eye=[v for v in (parts['eye'].matrix_world@q.co for q in parts['eye'].data.vertices)] if 'eye' in parts else []
    e0=sum((v.z for v in eye))/len(eye)/H; ex=max(abs(v.x) for v in eye)/H*.72; ey=min(v.y for v in eye)/H-.008; V=[];F=[]
    for s in (-1,1):
        for i in range(14):
            a=i/14*6.2832; b=len(V); V+=[(s*ex+_m.cos(a)*.0135,ey,e0+_m.sin(a)*.012),(s*ex+_m.cos(a)*.0165,ey,e0+_m.sin(a)*.015)]
        b=len(V)-28; F+=[(b+2*i,b+2*i+1,b+2*((i+1)%14)+1,b+2*((i+1)%14)) for i in range(14)]
        b=len(V); V+=[(s*(ex+.016),ey,e0+.003),(s*(ex+.016),ey,e0-.001),(s*hx*1.03,ey+.055,e0+.003),(s*hx*1.03,ey+.055,e0-.001)]; F.append((b,b+1,b+3,b+2))
    b=len(V); V+=[(-.006,ey,e0+.004),(.006,ey,e0+.004),(.006,ey,e0+.001),(-.006,ey,e0+.001)]; F.append((b,b+1,b+2,b+3)); ob=prim('specs',V,F,'head'); ob.modifiers.clear()
if job.get('pallu'): # the sari's end: from the right hip across the breast, over the left shoulder, hanging down the back
    pal=bpy.data.objects.new('pallu',bpy.data.meshes.new('pallu')); bpy.context.collection.objects.link(pal); parts['pallu']=pal
    def drape():
        from mathutils.bvhtree import BVHTree
        dg=bpy.context.evaluated_depsgraph_get(); tr=BVHTree.FromObject(next(o for k,o in parts.items() if k.startswith('blouse')),dg); fr=PB['spine_03'].matrix.to_quaternion()@rig.data.bones['spine_03'].matrix_local.to_quaternion().inverted(); ch=(PB['spine_03'].head+PB['spine_02'].head)/2; A=lambda x,y,z: ch+fr@(Vector((x,y,z))*H)
        L=[(A(-.09,-.06,-.14),A(-.02,-.1,-.16)),(A(-.075,-.1,-.05),A(.04,-.11,-.1)),(A(-.03,-.12,.05),A(.085,-.1,-.02)),(A(.03,-.1,.13),A(.12,-.06,.07)),(A(.045,-.02,.185),A(.125,-.01,.15)),(A(.045,.06,.15),A(.13,.05,.12)),(A(.04,.1,.02),A(.135,.08,.0)),(A(.035,.11,-.14),A(.13,.09,-.16)),(A(.04,.11,-.3),A(.125,.09,-.32))]
        V=[];F=[];N=7
        for a,b in L:
            for j in range(N):
                q=a.lerp(b,j/(N-1)); co,n,_,d=tr.find_nearest(q); off=(.012+.005*_m.sin(j*2.2))*H
                if co and ((q-co).dot(n)<off): q=co+n*off
                V.append(q)
        for i in range(len(L)-1):
            for j in range(N-1): F.append((i*N+j,i*N+j+1,(i+1)*N+j+1,(i+1)*N+j))
        pal.data.clear_geometry(); pal.data.from_pydata(V,[],F); pal.data.materials.clear(); pal.data.materials.append(MID['pallu']); pal.data.update(); pal.modifiers.clear(); s2=pal.modifiers.new('s','SUBSURF'); s2.levels=s2.render_levels=2
if job.get('bag'):
    bx,by,bz=job['bag']; w,hh,dd=.085,.13,.028; prim('bag',[(bx+sx*dd,by+sy*w,bz+sz*hh/2) for sz in (-1,1) for sy in (-1,1) for sx in (-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],'pelvis')
    st=bpy.data.objects.new('strap',bpy.data.meshes.new('strap')); bpy.context.collection.objects.link(st); st.data.materials.append(MID['strap']); parts['strap']=st
    from mathutils.bvhtree import BVHTree
    def strap(): # from the bag's front corner over the chest and the far shoulder, down the back to the bag's other corner: lying on the cloth
        dg=bpy.context.evaluated_depsgraph_get(); tr=BVHTree.FromObject(parts['suit'],dg); bw=parts['bagpelvis'].matrix_world; c=lambda y:bw@(Vector((bx,by+y*w*.8,bz+hh*.48))*H); sh=(PB['upperarm_l'].head*.5+PB['neck_01'].head*.5); fr=PB['spine_03'].matrix.to_quaternion()@rig.data.bones['spine_03'].matrix_local.to_quaternion().inverted(); ch=(PB['spine_03'].head+PB['spine_02'].head)/2
        way=[c(-1),ch+fr@(Vector((-.045,-.085,-.06))*H),ch+fr@(Vector((.03,-.1,.06))*H),sh+fr@(Vector((0,-.02,.05))*H),sh+fr@(Vector((0,.05,.035))*H),ch+fr@(Vector((.0,.1,.02))*H),ch+fr@(Vector((-.06,.085,-.08))*H),c(1)]
        pts=[]
        for a,b in zip(way,way[1:]):
            for k in range(6): pts.append(a.lerp(b,k/6))
        pts.append(way[-1]); out=[]
        for k,q in enumerate(pts):
            co,n,_,d=tr.find_nearest(q)
            if (q-co).dot(n)<.008*H or d<.05*H and 3<k<len(pts)-4: q=co+n*.008*H
            out.append((q,n))
        for _ in range(6): out=[out[0]]+[((out[k-1][0]+out[k][0]*2+out[k+1][0])/4,(out[k-1][1]+out[k][1]*2+out[k+1][1]).normalized()) for k in range(1,len(out)-1)]+[out[-1]]
        V=[];F=[]
        for k,(q,n) in enumerate(out):
            d=(out[min(k+1,len(out)-1)][0]-out[max(k-1,0)][0]).normalized(); a=d.cross(n).normalized()*.0115*H; V+=[q+a,q-a]
            if k: F.append((2*k-2,2*k-1,2*k+1,2*k))
        st.data.clear_geometry(); st.data.from_pydata(V,[],F); st.data.materials.clear(); st.data.materials.append(MID['strap']); st.data.update()
# --- the pose: hands and feet reach their places, the trunk tips from the hips
rig.select_set(True); bpy.context.view_layer.objects.active=rig; bpy.ops.object.mode_set(mode='POSE'); PB=rig.pose.bones
RB=rig.data.bones
rest={s:{n:RB[n+s].head_local.copy() for n in ('foot_','hand_','thigh_','upperarm_')} for s in 'lr'}
def frame(d,h): d=d.normalized(); h=(h-d*h.dot(d)).normalized(); return Matrix((d,h,d.cross(h))).transposed()
def reach(up,lo,end,goal,pole):
    # the middle joint bends toward `pole`; each bone turns from its rest without twisting
    a=PB[up].head.copy(); l1=(RB[lo].head_local-RB[up].head_local).length; l2=(RB[end].head_local-RB[lo].head_local).length; D=goal-a; L=min(D.length,(l1+l2)*.9985); D=D.normalized(); goal=a+D*L; c=(l1*l1-l2*l2+L*L)/(2*L); k=math.sqrt(max(0,l1*l1-c*c)); o=pole-a; o=(o-D*o.dot(D)).normalized(); mid=a+D*c+o*k
    r1=RB[lo].head_local-RB[up].head_local; r2=RB[end].head_local-RB[lo].head_local; hr=r1.cross(r2)
    if hr.length<1e-4 or 'thigh' in up: hr=Vector((1,0,0)); hp=(mid-a).cross(goal-mid); hp=hp if hp.length>1e-6 else Vector((1,0,0)); hp=hp if 'thigh' not in up else hp*(1 if hp.x>0 else -1)
    else: hp=(mid-a).cross(goal-mid)
    for b,at,rd,pd in ((up,a,r1,mid-a),(lo,mid,r2,goal-mid)):
        R=frame(pd,hp)@frame(rd,hr).transposed(); PB[b].matrix=Matrix.Translation(at)@R.to_4x4()@RB[b].matrix_local.to_3x3().to_4x4(); bpy.context.view_layer.update()
def worldrot(pb,q): # turn a bone about world axes, keeping its place
    m=pb.matrix.copy(); loc=m.to_translation(); pb.matrix=Matrix.Translation(loc)@q.to_matrix().to_4x4()@Matrix.Translation(-loc)@m; bpy.context.view_layer.update()
X=Vector((1,0,0)); Y=Vector((0,1,0)); Z=Vector((0,0,1))
def pose(p):
    for b in PB: b.matrix_basis=Matrix()
    bpy.context.view_layer.update()
    hu,hv=p.get('hip',(0,0))[:2]; PB['pelvis'].matrix=Matrix.Translation(W(hu,hv))@PB['pelvis'].matrix; bpy.context.view_layer.update()
    worldrot(PB['pelvis'],Quaternion(X,math.radians(p.get('lean',0)*.45))@Quaternion(Y,math.radians(p.get('tilt',0)))@Quaternion(Z,math.radians(p.get('turnhip',0))))
    for b,f in (('spine_01',.2),('spine_02',.2),('spine_03',.15)): worldrot(PB[b],Quaternion(X,math.radians(p.get('lean',0)*f))@Quaternion(Z,math.radians(p.get('turn',0)/3))@Quaternion(Y,math.radians(p.get('side',0)/3)))
    for s,sg in (('l',1),('r',-1)): worldrot(PB['clavicle_'+s],Quaternion(Y,math.radians(-sg*p.get('shrug'+s,0))))
    worldrot(PB['neck_01'],Quaternion(X,math.radians(p.get('nod',0)*.4-p.get('lean',0)*.35))@Quaternion(Z,math.radians(p.get('look',0)*.4))); worldrot(PB['head'],Quaternion(X,math.radians(p.get('nod',0)*.6-p.get('lean',0)*.35))@Quaternion(Z,math.radians(p.get('look',0)*.6)))
    for s,sg in (('l',1),('r',-1)):
        fu,fv,fs=(list(p['foot'+s])+[0])[:3]; an=rest[s]['foot_']; g=W(fu,fv,fs*sg)+Vector((an.x,0,an.z)); reach('thigh_'+s,'calf_'+s,'foot_'+s,g,(PB['thigh_'+s].head+g)/2+W(1,.1,.12*sg))
        u,v,side=p['hand'+s]; g=W(u,v,side*sg); e=p.get('elbow'+s,(-.35,-.3,.25)); reach('upperarm_'+s,'lowerarm_'+s,'hand_'+s,g,(PB['upperarm_'+s].head+g)/2+W(e[0],e[1],e[2]*sg))
    for s,sg in (('l',1),('r',-1)):
        # the sole stays level unless the heel lifts; the hand turns to what it holds
        rm=rig.data.bones['foot_'+s].matrix_local.to_3x3(); loc=PB['foot_'+s].matrix.to_translation(); PB['foot_'+s].matrix=Matrix.Translation(loc)@(Quaternion(X,math.radians(p.get('heel'+s,0)))@Quaternion(Z,math.radians(sg*p.get('toe'+s,8)))).to_matrix().to_4x4()@rm.to_4x4(); bpy.context.view_layer.update()
        if p.get('heel'+s,0)>0: worldrot(PB['ball_'+s],Quaternion(X,math.radians(-p['heel'+s])))
        w=p.get('wrist'+s,(0,0,0)); worldrot(PB['hand_'+s],Euler([math.radians(a) for a in w]).to_quaternion()); g=p.get('grip'+s,.35)
        for f,c in (('index',1),('middle',1.06),('ring',1.1),('pinky',1.14)):
            for j,a in ((1,52),(2,70),(3,44)):
                b=PB[f'{f}_0{j}_{s}']; b.rotation_mode='XYZ'; ax=job.get('curl',['X',1]); setattr(b.rotation_euler,ax[0].lower(),math.radians(a*g*c)*ax[1]*(1 if s=='l' or len(ax)<3 else ax[2]))
        for j,a in ((1,18),(2,26),(3,24)): b=PB[f'thumb_0{j}_{s}']; b.rotation_mode='XYZ'; b.rotation_euler.x=math.radians(a*g)
    bpy.context.view_layer.update()
    if job.get('bag'): strap()
    if job.get('pallu'): drape()
sc=bpy.context.scene; cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.type='ORTHO'; cam.data.ortho_scale=job.get('span',1.25)*H
sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); sc.collection.objects.link(sun); sun.data.energy=3.2; sun.data.angle=.02
sc.render.resolution_x=sc.render.resolution_y=job.get('px',1250); sc.render.film_transparent=True; sc.view_settings.view_transform='Raw'; sc.render.image_settings.color_mode='RGBA'; sc.render.engine=[e for e in ('BLENDER_EEVEE','BLENDER_EEVEE_NEXT') if e in {i.identifier for i in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items}][0]
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.color=(0,0,0)
def shoot(fr):
    az=math.radians(fr.get('az',job.get('az',24))); mid=Vector((0,-job.get('mid',0)*H,job.get('midz',.5)*H)); d=Vector((-math.cos(az),-math.sin(az),math.sin(math.radians(job.get('down',4))))); cam.location=mid+d*6; cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    rt=cam.matrix_world.to_3x3() if False else cam.rotation_euler.to_matrix(); L=rt@Vector((.62 if fr.get('flip') else -.62,.75,.8)); sun.rotation_euler=L.to_track_quat('Z','Y').to_euler()
    sc.render.filter_size=.01; sc.eevee.taa_render_samples=1; sc.render.dither_intensity=0; sc.render.filepath=f"{OUT}/{fr['name']}-id.png"; bpy.ops.render.render(write_still=True)
    sv=[]
    for o in parts.values():
        for sl in o.material_slots: sv.append((sl,sl.material)); sl.material=grey
    sc.render.filter_size=1.2; sc.eevee.taa_render_samples=16; sc.render.filepath=f"{OUT}/{fr['name']}-light.png"; bpy.ops.render.render(write_still=True)
    for sl,mt in sv: sl.material=mt
    from bpy_extras.object_utils import world_to_camera_view as wc
    N=job.get('px',1250); J={b:[round(c*N,1) for c in (lambda q:(q.x,1-q.y))(wc(sc,cam,rig.matrix_world@PB[b].matrix.to_translation()))] for b in ('hand_l','hand_r','head','foot_l','foot_r','middle_02_r','middle_02_l','pelvis')}; return J
info={}
DEF={'lean':0,'tilt':0,'side':0,'turn':0,'turnhip':0,'nod':0,'look':0,'shrugl':0,'shrugr':0,'heell':0,'heelr':0,'toel':8,'toer':8,'gripl':.35,'gripr':.35,'hip':(0,0),'wristl':(0,0,0),'wristr':(0,0,0),'elbowl':(-.35,-.3,.25),'elbowr':(-.35,-.3,.25)}
def blend(a,b,k):
    o={}
    for n in set(a)|set(b):
        p,q=a.get(n,DEF.get(n)),b.get(n,DEF.get(n))
        if isinstance(p,(list,tuple)): p=list(p)+[0]*(3-len(p)); q=list(q)+[0]*(3-len(q)); o[n]=[x+(y-x)*k for x,y in zip(p,q)]
        else: o[n]=p+(q-p)*k
    return o
POSES={f['name']:f['pose'] for f in job['frames'] if 'pose' in f}
for f in job['frames']:
    if 'mix' in f: a,b,k=f['mix']; f['pose']=blend(POSES[a],POSES[b],k)
for fr in job['frames']: pose(fr['pose']); info[fr['name']]=shoot(fr)
json.dump({'joints':info,'px':job.get('px',1250),'span':job.get('span',1.25)},open(OUT+'/info.json','w'))
if job.get('save'): bpy.ops.wm.save_as_mainfile(filepath=OUT+'/body.blend')

# all people of one room in one file: colours once, each pose a list of [piece, lit outlines, shaded outlines], flat numbers: the first point, then each step from the last (lib/person.ts adds them up)
import json,glob,gzip,sys,os
S='C:/people-work'; OUT='D:/Neel.OS-site/public/people'; os.makedirs(OUT,exist_ok=True)
import rooms
# pack.py room...: whole rooms from scratch · pack.py +room person...: only these people's poses, laid into the file that is there (their old poses of the same names replaced; -person: all of his)
K=[]; add=sys.argv[1:2] and sys.argv[1][0]=='+'; who=[a.lstrip('-') for a in sys.argv[2:]] if add else None
for room in ([sys.argv[1][1:]] if add else sys.argv[1:] or sorted({v[0] for v in rooms.C.values()})):
    o=json.load(open(f'{OUT}/{room}.json')) if add else {}
    for n,(r,c,fr,e) in rooms.C.items():
        if r!=room or (who and n.split('-',1)[1] not in who): continue
        try: d=json.load(open(f'{S}/people/out/{n}/shapes.json'))
        except Exception as x: print('missing',room,n); continue
        J=json.load(open(f'{S}/people/out/{n}/info.json'))['joints']; HP=c.get('px',1250)/c.get('span',1.25); jt=lambda f,j:[round((J[f][j][0]-c.get('px',1250)/2)/HP*1000),round((c.get('px',1250)/2+c.get('midz',.5)*HP-J[f][j][1])/HP*1000)]
        if 'pallu' in c['colours']: h=c['colours']['skirt']; c['colours']['pallu']='#'+''.join(f'{round(int(h[i:i+2],16)*.84+v*.16):02X}' for i,v in ((1,242),(3,244),(5,234)))  # one cloth: the skirt and what goes over the shoulder
        fl=lambda R:[[v if i<1 else v-q[i-1][k] for i,p in enumerate(q) for k,v in enumerate(p)] for q in R]; used={l['k'] for f in d.values() for l in f['layers']}
        new={'c':{k:v for k,v in c['colours'].items() if k in used},'p':{f:{'l':[[l['k'],fl(l['light']),fl(l['dark'])] for l in q['layers']],'h':[*q['hands']['r'],*q['hands']['l'],*q['hands']['head'],*jt(f,'foot_r'),*jt(f,'foot_l')]} for f,q in d.items()}}
        m=n.split('-',1)[1]; old=o.get(m) if add and '-'+m not in sys.argv else None; o[m]={'c':{**old['c'],**new['c']},'p':{**old['p'],**new['p']}} if old else new
    s=json.dumps(o,separators=(',',':')); open(f'{OUT}/{room}.json','w').write(s); print(room,len(o),'people',sum(len(v['p']) for v in o.values()),'poses',round(len(s)/1024),'KB,',round(len(gzip.compress(s.encode(),9))/1024),'KB sent')

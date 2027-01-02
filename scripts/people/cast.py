# who is who: bodies, ages, faces and dress of Bombay 1950 to 1960 (checked against photographs of the time), and every pose they take
import json,copy,sys
S='C:/people-work'
SK=['#6E4630','#8A5A3C','#9C6A45','#7A4E35']
ids="skin face hand coat legs shoe hair brow eye hat peak bag strap skirt blouse pallu shirt tie tash specs".split()
IDS={n:[(40+(i*53)%200)//8*8,(20+(i*97)%220)//8*8,(60+(i*151)%190)//8*8] for i,n in enumerate(ids)}; IDS['eye']=[255,255,255]
EYE=[["eyebrows","eyebrow001","Eyebrows","brow"],["eyes","low-poly","Eyes","eye"]]
def who(kind,skin=1,body=None,hair='short02',**k):
    c={'body':{'gender':1,'age':.55,'muscle':.45,'weight':.45,'height':.5,**(body or {})},'ids':IDS,'wear':copy.deepcopy(EYE),'colours':{'skin':SK[skin],'face':SK[skin],'hand':SK[skin],'hair':'#1C1A18','brow':'#1C1A18','eye':'#DEDCC8','tash':'#1C1A18','specs':'#13231C','shoe':'#2A211B'}}
    if hair: c['wear'].append(['hair',hair,'Hair','hair'])
    K={'kurta':dict(cloth=[dict(**{'from':'tights'},tag='legs',z0=.045,z1=.34,push=.016),dict(**{'from':'tights'},tag='coat',z0=.5,arm=1.62,push=.016),dict(**{'from':'skirt'},tag='coat',z0=.3,z1=.58,push=.004,folds=.006,flare=.01)],hide=[.06,.83,1.5],sole=1),
       'dhoti':dict(cloth=[dict(**{'from':'skirt'},tag='legs',z0=.3,z1=.58,push=.002,folds=.012,n=9,flare=-.006),dict(**{'from':'tights'},tag='legs',z0=.17,z1=.45,push=.03),dict(**{'from':'tights'},tag='coat',z0=.47,arm=1.5,push=.018)],hide=[.2,.83,1.4],sole=1),
       'sari':dict(cloth=[dict(**{'from':'skirt'},tag='skirt',z0=.03,z1=.625,push=.004,folds=.009,n=10),dict(**{'from':'tights'},tag='blouse',z0=.6,arm=.7,push=.006)],hide=[.06,.82,.6],pallu=1,sole=1),
       'shirt':dict(),'shorts':dict(shorts=.3,sleeve=.72),'suit':dict(tie=1),'overalls':dict()}[kind]
    c.update(copy.deepcopy(K))
    if kind in('shirt','shorts'): c['wear'].append(['clothes','male_casualsuit01','Clothes','suit'])
    if kind=='suit': c['wear'].append(['clothes','male_elegantsuit01','Clothes','suit'])
    if kind=='overalls': c['wear'].append(['clothes','male_worksuit01','Clothes','suit'])
    if kind in('shirt','shorts','suit','overalls') and not k.get('sole'): c['wear'].append(['clothes','shoes03','Clothes','shoe'])
    col=k.pop('col',{}); c['colours'].update(col); c.update(k)
    for t in ('coat','legs','skirt','blouse','pallu','shirt','tie','hat','peak','bag','strap'): c['colours'].setdefault(t,'#8A7443')
    return c
STAND={"hip":[-0.01,-0.012],"lean":1,"tilt":3,"side":-4,"footr":[0.03,0],"footl":[-0.05,0,0.01],"toel":18,"handr":[0.02,0.47,0.13],"handl":[0.03,0.47,0.13],"gripr":0.35,"gripl":0.35,"nod":2,"look":-16}
def emit(name,c,frames): c=dict(c); c['frames']=frames; c['out']=f'{S}/people/out/{name}'; json.dump(c,open(f'{S}/people/jobs/{name}.json','w')); return name

WK=json.load(open(S+'/people/walks24.json')) # gait24.py: every cycle at 24 moments
def gait(kind='walk',n=24,**o): # the recorded cycle, with what he carries laid over it
    P=WK[kind]['poses']; return [{"name":f"w{i}","pose":{**P[round(i*24/n)%24],"gripr":.4,"gripl":.4,"look":-14,**o}} for i in range(n)]

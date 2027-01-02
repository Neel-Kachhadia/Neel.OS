# walks24.json: the same recorded cycles (same clip, same moment) read at 24 moments instead of 8
import sys,json; sys.path.insert(0,'.')
src=open('C:/people-work/bvh.py',encoding='utf-8').read(); i=src.index('def best(f):'); exec(src[:i]); old=json.load(open('C:/people-work/people/walks.json')); W={}
for n,f in(('walk','Neutral_FW'),('rush','Rushed_FW')):
    hit=None
    for t in np.arange(3,40,1.5):
        try: c=cycle(f,t)
        except Exception: continue
        d=sum(abs(a['footr'][0]-b['footr'][0])+abs(a['handr'][0]-b['handr'][0]) for a,b in zip(c['poses'],old[n]['poses']))
        if hit is None or d<hit[0]: hit=(d,t)
    W[n]=cycle(f,hit[1],24); print(n,hit,W[n]['stride'],old[n]['stride'])
exec(open('C:/people-work/runcycle.py',encoding='utf-8').read().split('for f in sys.argv[1:]:')[0]); _c['104_54']=get('104_54'); W['run']=cycle('104_54',1.325,24)
for q in W['run']['poses']: q['lean']=round(q['lean']*.48,1)
print('run',W['run']['stride'],old['run']['stride'],[(a['footr'],b['footr']) for a,b in list(zip(W['run']['poses'][::3],old['run']['poses']))[:3]])
json.dump(W,open('C:/people-work/people/walks24.json','w'))

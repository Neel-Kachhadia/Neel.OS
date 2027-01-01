# The photographs become flat cut shapes: every piece one outline in two tones, a few dark lines where pieces meet; numbers only, drawn by our own code.
import cv2, numpy as np, json, sys
job=json.load(open(sys.argv[1])); OUT=job['out']; PX=job.get('px',1250); info=json.load(open(OUT+'/info.json')); ids={k:np.array(v) for k,v in job['ids'].items()}; eps=job.get('eps',1.5); AK=max(1,(eps/1.5)**1.5)
H=PX/job.get('span',1.25); cx=PX/2; foot=PX/2+job.get('midz',.5)*H
ORDER=job.get('order',['skirt','legs','shoe','skin','coat','blouse','pallu','shirt','tie','strap','bag','face','hair','brow','eye','tash','specs','hat','peak','hand'])
def rings(mask,amin,e,holes=False):
    c,h=cv2.findContours(mask.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); out=[]
    for i,q in enumerate(c):
        if (h[0][i][3]>=0)!=holes or abs(cv2.contourArea(q))<amin: continue
        # a light smoothing of the staircase, then only the corners that matter
        p=q[:,0,:].astype(float); n=len(p); k=3
        if n>14: w=np.array([1,2,3,4,3,2,1.]); w/=w.sum(); p=sum(np.roll(p,j-k,0)*w[j] for j in range(7))
        a=cv2.approxPolyDP(p.astype(np.float32)[:,None,:],e,True)[:,0,:]
        if len(a)>2: out.append([[round((x-cx)/H*1000),round((foot-y)/H*1000)] for x,y in a])
    return out
res={}
for fr in job['frames']:
    n=fr['name']; I=cv2.imread(f'{OUT}/{n}-id.png',-1); L=cv2.cvtColor(cv2.imread(f'{OUT}/{n}-light.png',-1)[:,:,:3],cv2.COLOR_BGR2GRAY).astype(float)/255; a=I[:,:,3]>127; rgb=I[:,:,2::-1].astype(int); names=list(ids); D=np.stack([np.abs(rgb-ids[k]).sum(2) for k in names]); lab=np.where(a,D.argmin(0),-1)
    L0=cv2.GaussianBlur(L,(0,0),1.8)/np.maximum(cv2.GaussianBlur(a.astype(float),(0,0),1.8),.3); L=cv2.GaussianBlur(L,(0,0),6); layers=[]; al=cv2.GaussianBlur(a.astype(float),(0,0),6); L=L/np.maximum(al,.3)
    for k in ORDER:
        if k not in names: continue
        m=lab==names.index(k); 
        if m.sum()<(12 if k=='eye' else 30): continue
        m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3)))>0; small=k in('eye','brow','tash','specs'); e=eps*(.45 if small else .7 if k in('face','hand') else 1.15); under=cv2.dilate(m.astype(np.uint8),np.ones((5,5) if k in('eye','tash') else (4,4) if k=='brow' else (3,3)))>0
        th=job.get('dark',{}).get(k,.3); fine=k in('face','hand','hat'); d=m&((L0 if fine else L)<th); d=cv2.morphologyEx(d.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5) if fine else (13,13)))>0
        layers.append({'k':k,'light':rings(m,40,e,True) if k=='specs' else rings(under,20 if small else 60*AK,e),'dark':[] if small else rings(d,(700 if not fine else 110)*AK,e)})
    res[n]={'layers':layers,'hands':{s:[round((info['joints'][n][j][0]-cx)/H*1000),round((foot-info['joints'][n][j][1])/H*1000)] for s,j in (('r','middle_02_r'),('l','middle_02_l'),('head','head'))}}
json.dump(res,open(OUT+'/shapes.json','w'),separators=(',',':'))
s=json.dumps(res,separators=(',',':')); import gzip; print('points',sum(len(r) for f in res.values() for l in f['layers'] for r in l['light']+l['dark']),'bytes',len(s),'gzip',len(gzip.compress(s.encode())))

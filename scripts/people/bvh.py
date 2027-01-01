# the recorded walks (100STYLE, Ian Mason, CC BY 4.0) become our poses: one even cycle each, eight moments of it
import numpy as np, json, math
D='D:/Neel.OS/art/film-second/raw/mocap/100style/'
def load(f):
    L=open(f).read().split('\n'); J=[];st=[];i=0
    while not L[i].startswith('MOTION'):
        w=L[i].split(); i+=1
        if not w: continue
        if w[0] in('ROOT','JOINT'): J.append(dict(n=w[1],p=st[-1] if st else -1,ch=[])); cur=len(J)-1
        elif w[0]=='End': J.append(dict(n=J[cur]['n']+'End',p=st[-1],ch=[])); cur=len(J)-1
        elif w[0]=='{': st.append(cur)
        elif w[0]=='}': st.pop(); cur=st[-1] if st else 0
        elif w[0]=='OFFSET': J[cur]['o']=np.array(list(map(float,w[1:4])))
        elif w[0]=='CHANNELS': J[cur]['ch']=w[2:]
    M=np.array([list(map(float,q.split())) for q in L[i+3:] if q.strip()]); return J,M
def rot(a,d): c,s=math.cos(d),math.sin(d); return np.array({'X':[[1,0,0],[0,c,-s],[0,s,c]],'Y':[[c,0,s],[0,1,0],[-s,0,c]],'Z':[[c,-s,0],[s,c,0],[0,0,1]]}[a])
def fk(J,m):
    P={};R=[];X=[];k=0
    for j in J:
        r=np.eye(3); o=j['o'].copy()
        for c in j['ch']:
            v=m[k];k+=1
            if c.endswith('position'): o['XYZ'.index(c[0])]=v if j['p']<0 else o['XYZ'.index(c[0])]+0*v if False else (v if j['p']<0 else v)
            else: r=r@rot(c[0],math.radians(v))
        if j['p']<0: R.append(r);X.append(o)
        else: R.append(R[j['p']]@r); X.append(X[j['p']]+R[j['p']]@o)
        P[j['n']]=X[-1]
    return P
_c={}
def cycle(name,t0,N=8,out=None):
    J,M=_c.setdefault(name,None) or _c.__setitem__(name,load(D+name+'.bvh')) or _c[name]; F=[fk(J,m) for m in M[int(t0*60):int(t0*60)+420]]
    hip=np.array([f['Hips'] for f in F]); d=hip[90]-hip[0]; d[1]=0; u=d/np.linalg.norm(d) ; lat=np.cross(np.array([0,1,0]),u) # his left
    rel=lambda f,j:F[f][j]-F[f]['Hips']; ra=np.array([rel(i,'RightAnkle')@u for i in range(len(F))]); pk=[i for i in range(4,len(F)-4) if ra[i]==ra[max(0,i-16):i+17].max()]
    a,b=pk[0],pk[1]; sp=np.linalg.norm(hip[b]-hip[a]); ground=min(F[i]['RightToe'][1] for i in range(a,b)); leg=lambda s:np.linalg.norm(F[a][s+'Hip']-F[a][s+'Knee'])+np.linalg.norm(F[a][s+'Knee']-F[a][s+'Ankle']); Lg=leg('Right'); H=max(f['HeadEnd'][1] for f in F)-ground; k=.475/Lg; ank=min(F[i]['RightAnkle'][1] for i in range(a,b)) ; hk=1/H
    res=[]; hv=[]
    fp=lambda f,s:(lambda v:math.degrees(math.atan2(-v[1],v@u)))(F[f][s+'Toe']-F[f][s+'Ankle']); flat={s:np.median(sorted(fp(f,s) for f in range(a,b) if F[f][s+'Ankle'][1]<ank*1.12+1)) for s in('Right','Left')}
    for q in range(N):
        f=round(a+(b-a)*q/N); o=F[f]['Hips'].copy(); P=F[f]; g=lambda j,kk:[float((P[j]-o)@u)*kk,0,float((P[j]-o)@lat)*kk]
        p={}; top=max((P['RightHip'][1]+P['LeftHip'][1])/2-ank,0)*k; hv.append(top)
        ch=P['Neck']-P['Hips']; p['lean']=round(math.degrees(math.atan2(ch@u,ch[1]))*.9,1); sh=P['LeftShoulder']-P['RightShoulder']; p['turn']=round(-math.degrees(math.atan2(sh@u,sh@lat))*.8,1); hp=P['LeftHip']-P['RightHip']; p['turnhip']=round(-math.degrees(math.atan2(hp@u,hp@lat))*.6,1)
        for s,t in(('Right','r'),('Left','l')):
            x=g(s+'Ankle',k); p['foot'+t]=[round(x[0],3),round(max(0,(P[s+'Ankle'][1]-ank)*k),3),0]; p['heel'+t]=round(float(np.clip(fp(f,s)-flat[s],-22,55)),1)
            w=g(s+'Wrist',hk); p['hand'+t]=[round(w[0],3),round(float((P[s+'Wrist'][1]-ground)*hk),3),round(abs(w[2]),3)]
        res.append(p)
    for p,t in zip(res,hv): p['hip']=[0,round(min(0,t-.475)-.004,3)]
    return dict(poses=res,stride=round(float(sp*k),3))
def best(f):
    out=[]
    for t in np.arange(3,40,1.5):
        try: c=cycle(f,t)
        except Exception: continue
        P=c['poses']; e=sum(abs(P[i]['turn']+P[(i+4)%8]['turn']) for i in range(4))/8+120*sum(abs(P[i]['footr'][0]-P[(i+4)%8]['footl'][0])+abs(P[i]['footr'][1]-P[(i+4)%8]['footl'][1])+.5*abs(P[i]['handr'][0]-P[(i+4)%8]['handl'][0]) for i in range(8))/8+abs(np.mean([p['turnhip'] for p in P]))
        if .15<c['stride']<1.6: out.append((e,t,c))
    e,t,c=min(out,key=lambda q:q[0]); print(f,'at',t,'s, unevenness',round(float(e),2),'stride',c['stride']); return c
W={n:best(f) for n,f in(('walk','Neutral_FW'),('old','Old_FW'),('rush','Rushed_FW'),('heavy','Heavyset_FW'),('run','Rushed_FR'))}
json.dump(W,open('walks.json','w'))


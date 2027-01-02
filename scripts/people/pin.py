# pin.py room...: reads every walk's own drawings in public/people/<room>.json and writes its measures beside them (lib/person.ts Walk), so that
# the drawn shoe that carries the weight stands still on the ground. Per foot, near then far: where its toe is in each drawing (t), which
# drawings it stands in, and how far it has to go from its drawing (e), also until the next one (v), to stay on its mark; y: down to its ground.
import json,sys,numpy as np
OUT='D:/Neel.OS-site/public/people'; rep=[]
def rings(q):
    o=[]
    for k,lit,_ in q['l']:
        if k!='shoe': continue
        for r in lit:
            p=np.array(r,float).reshape(-1,2).cumsum(0); o.append(p)
    return o
def measure(P,name):
    n=len(P); toe=np.full((2,n),np.nan); low=np.full((2,n),np.nan); ank=np.array([[q['h'][6] for q in P],[q['h'][8] for q in P]],float); ay=np.array([[q['h'][7] for q in P],[q['h'][9] for q in P]],float)
    for k,q in enumerate(P):
        R=[r for r in rings(q) if r[:,1].min()<170]
        own=[[],[]]
        for r in R:
            a,b=r[:,0].min()-25,r[:,0].max()+25; ins=[i for i in (0,1) if a<ank[i][k]<b]
            if len(ins)==2: f=0 if ank[0][k]>ank[1][k] else 1; own[f].append((r[:,0].max(),r[:,1].min(),1))
            elif ins: own[ins[0]].append((r[:,0].max(),r[:,1].min(),0))
        for i in (0,1):
            if own[i]: toe[i][k]=max(o[0] for o in own[i]); low[i][k]=min(o[1] for o in own[i]) if all(o[2]==0 for o in own[i]) else np.nan
    for i in (0,1):  # hidden behind the other foot: from the ankle, as far ahead of it as in the drawings around
        d=toe[i]-ank[i]; ok=~np.isnan(d); ks=np.arange(n); d=np.interp(ks,np.r_[ks[ok]-n,ks[ok],ks[ok]+n],np.tile(d[ok],3)); toe[i]=np.where(ok,toe[i],ank[i]+d)
        d=low[i]-ay[i]; ok=~np.isnan(d); d=np.interp(ks,np.r_[ks[ok]-n,ks[ok],ks[ok]+n],np.tile(d[ok],3)); low[i]=np.where(ok,low[i],ay[i]+d)
    down=np.zeros((2,n),int); span=[]; slope=[]
    for i in (0,1):
        v=(np.roll(toe[i],-1)-np.roll(toe[i],1))/2; g=np.percentile(low[i],15); c=(v<-6)&(low[i]<g+22); best=(0,0)
        for s in range(n):
            L=0
            while L<n and c[(s+L)%n]: L+=1
            if L>best[1]: best=(s,L)
        s,L=best; assert L>=4,(name,i,L,v.round(),low[i]); ks=np.arange(s,s+L); down[i][ks%n]=1; span.append((s,L)); slope.append(-np.polyfit(ks,toe[i][ks%n],1)[0]*n)
    S=float(np.mean(slope)); e=np.zeros((2,n)); y=np.zeros((2,n)); mid=[]; half=[]
    for i,(s,L) in enumerate(span):
        ks=np.arange(s,s+L); 
        for k in ks%n: # (the shoe it is by its tip; two shoes in one outline: the lowest point is the one that stands)
            R=[r for r in rings(P[k]) if r[:,1].min()<170]; near=[r for r in R if abs(r[:,0].max()-toe[i][k])<3]; low[i][k]=min(r[:,1].min() for r in (near or R))
        m=s+L/2; c=np.mean(toe[i][ks%n]+S*(ks-m)/n); g=np.median(low[i][ks%n])
        e[i][ks%n]=c-S*(ks-m)/n-toe[i][ks%n]; y[i][ks%n]=g-low[i][ks%n]; sw=np.arange(s+L,s+n) # (a drawing stands for the time until the next one: he carries on it until s+L)
        e[i][sw%n]=np.interp(sw,[s+L,s+n],[c-S*L/2/n-toe[i][(s+L)%n],e[i][s]]); y[i][sw%n]=np.interp(sw,[s+L-1,s+n],[y[i][(s+L-1)%n],y[i][s]])
        y[i][sw%n]=np.maximum(y[i][sw%n],np.minimum(0,0)+np.maximum(0,g-low[i][sw%n])) # (in the air never under its ground)
        mid.append((m%n)/n); half.append(L/2/n)
    at=toe+e; v=np.roll(at,-1,1)-at
    for i,(s,L) in enumerate(span): v[i][np.arange(s,s+L)%n]=-S/n
    r=lambda a:[[round(float(q),1) for q in z] for z in a]
    rep.append(f"{name}: stride {S/1000:.3f} ({slope[0]/1000:.3f} {slope[1]/1000:.3f}), down {span[0][1]} and {span[1][1]} of {n}, farthest moved {abs(e[down==1]).max():.0f}, {abs(y[down==1]).max():.0f}")
    return {'n':n,'s':round(S,1),'mid':[round(x,4) for x in mid],'half':[round(x,4) for x in half],'t':r(toe),'e':r(e),'v':r(v),'y':r(y),'down':down.tolist()}
for room in sys.argv[1:]:
    f=f'{OUT}/{room}.json'; d=json.load(open(f))
    for n,w in d.items():
        g={}
        for a in ('w','u','b'):
            P=[w['p'].get(f'{a}{k}') or w['p'].get(f'{a}{k}~') for k in range(24)]
            if all(P): g[a]=measure(P,f'{room} {n} {a}')
        if g: w['g']=g
    json.dump(d,open(f,'w'),separators=(',',':'))
print('\n'.join(rep))

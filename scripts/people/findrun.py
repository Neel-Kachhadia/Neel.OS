# a true run among the recordings on disk: a long stride, both feet off the ground between steps
import numpy as np, math, glob, os, sys
s=open('bvh.py',encoding='utf-8').read(); exec(s[:s.index('def best(f):')])
C='D:/Neel.OS/art/film-second/raw/mocap/cmu/'
def quick(path):
    J,M=load(path); names=[j['n'] for j in J]; fps=120; M=M[::2]; need=['Hips','RightFoot','LeftFoot','RightToeBase','LeftToeBase','RightUpLeg','RightLeg']
    if any(n not in names for n in need) or len(M)<80: return
    M=M[:900]; F=[fk(J,m) for m in M[::2]]; h=30.0
    hip=np.array([f['Hips'] for f in F]); L=np.linalg.norm(F[9]['RightUpLeg']-F[9]['RightLeg'])+np.linalg.norm(F[9]['RightLeg']-F[9]['RightFoot']); H=L/.475
    v=np.linalg.norm((hip[6:]-hip[:-6])[:,[0,2]],axis=1)/(6/h)/H
    lo=min(min(f['RightToeBase'][1],f['LeftToeBase'][1]) for f in F[3:]); air=np.array([min(f['RightToeBase'][1],f['LeftToeBase'][1],f['RightFoot'][1]-.0*H,f['LeftFoot'][1])-lo for f in F])/H
    i=int(v.argmax()); print(os.path.basename(path),'s',round(len(M)/60,1),'top speed',round(float(v.max()),2),'heights/s; share of frames off the ground',round(float((air[6:]>.035)[v>1.8].mean()) if (v>1.8).any() else 0,2),'seconds over 1.8:',round(float((v>1.8).sum()/h),1),'at',round(i/h,1))
for f in sys.argv[1:]: 
    try: quick(C+f+'.bvh')
    except Exception as e: print(f,'-',type(e).__name__,e)

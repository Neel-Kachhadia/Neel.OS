# one even cycle of a recorded run (CMU), as eight of our poses, in the same terms as bvh.py's walks
import sys
s=open('bvh.py',encoding='utf-8').read(); i=s.index('def best(f):'); exec(s[:i])
C='D:/Neel.OS/art/film-second/raw/mocap/cmu/'
NAMES={'RightUpLeg':'RightHip','RightLeg':'RightKnee','RightFoot':'RightAnkle','RightToeBase':'RightToe','LeftUpLeg':'LeftHip','LeftLeg':'LeftKnee','LeftFoot':'LeftAnkle','LeftToeBase':'LeftToe','RightHand':'RightWrist','LeftHand':'LeftWrist','RightArm':'RightShoulder','LeftArm':'LeftShoulder'}
_load=load
def get(f):
    J,M=_load(C+f+'.bvh'); have={j['n'] for j in J}
    for j in J:
        if j['n'] in('RightShoulder','LeftShoulder'): j['n']+='Collar'
    for j in J: j['n']=NAMES.get(j['n'],j['n'])
    if 'Neck' not in {j['n'] for j in J}: 
        for j in J:
            if j['n'] in('Neck1','LowerNeck'): j['n']='Neck'; break
    return J,M[1::2]
print([j['n'] for j in get('127_06')[0]][:40])
src=s[s.index('def cycle('):i]
# a run is shorter and quicker than a walk: peaks may lie closer together, and the clip may be short
src=src.replace("+420]","+420]").replace("hip[90]-hip[0]","hip[min(40,len(hip)-1)]-hip[0]").replace("range(4,len(F)-4)","range(2,len(F)-2)").replace("i-16):i+17","i-12):i+13")
exec(src)
for f in sys.argv[1:]:
    _c[f]=get(f); n=len(_c[f][1])
    for t in np.arange(0,n/60-.6,.1):
        try: c=cycle(f,t)
        except Exception as e: continue
        P=c['poses']; air=sum(min(p['footr'][1],p['footl'][1])>.02 for p in P); un=100*sum(abs(P[i]['footr'][0]-P[(i+4)%8]['footl'][0])+abs(P[i]['footr'][1]-P[(i+4)%8]['footl'][1]) for i in range(8))/8
        print(f,round(float(t),1),'stride',c['stride'],'frames in the air',air,'unevenness',round(float(un),1),'lean',P[0]['lean'])

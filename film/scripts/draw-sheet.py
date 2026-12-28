import cv2,json,numpy as np
W='D:/Neel.OS/film/work/d/'; R=json.load(open(W+'rods.json')); t=[]
for n,r in R.items():
    i=cv2.imread(W+n+'.png',-1).astype(float); a=i[...,3:]/255; o=(i[...,:3]*a+np.array((90,80,30.))*(1-a)).astype(np.uint8)
    cv2.line(o,(int(r[0]+60),int(r[1]+90)),(int(r[2]+60),int(r[3]+90)),(0,255,255),4)
    for x in (212,286,746,910): cv2.line(o,(x+60,1040),(x+60,1090),(255,255,255),2)
    o=cv2.resize(o[:,200:1120],(276,336),interpolation=cv2.INTER_AREA); cv2.putText(o,n,(8,28),0,.8,(255,255,255),2); t.append(o)
while len(t)%7: t.append(t[0]*0)
cv2.imwrite('C:/Users/Neel/AppData/Local/Temp/claude/s/398308914079/scratchpad/draws.jpg',np.vstack([np.hstack(t[i:i+7]) for i in range(0,len(t),7)]))

import json,sys
from PIL import Image,ImageDraw
job=json.load(open(sys.argv[1])); res=json.load(open(job['out']+'/shapes.json')); C=job['colours']; h=int(sys.argv[2]) if len(sys.argv)>2 else 900; z=3
def dk(c,t=.34): a=[int(c[i:i+2],16) for i in (1,3,5)]; b=(19,35,28); return tuple(round(v+(w-v)*t) for v,w in zip(a,b))
W=Image.new('RGB',(len(res)*int(h*1.05),int(h*1.12)),'#C3D1BC')
for i,(n,f) in enumerate(res.items()):
    im=Image.new('RGB',(int(h*1.05)*z,int(h*1.12)*z),'#C3D1BC'); d=ImageDraw.Draw(im); P=lambda r:[((h*.5+x/1000*h)*z,(h*1.06-y/1000*h)*z) for x,y in r]
    for l in f['layers']:
        for r in l['light']: d.polygon(P(r),fill=C[l['k']]) if l['k']!='specs' else d.line(P(r)+P(r)[:1],fill=C['specs'],width=int(h*z*.0045))
        for r in l['dark']: d.polygon(P(r),fill=dk(C[l['k']]))
    W.paste(im.resize((int(h*1.05),int(h*1.12)),3),(i*int(h*1.05),0))
W.save(job['out']+'/drawn.png')

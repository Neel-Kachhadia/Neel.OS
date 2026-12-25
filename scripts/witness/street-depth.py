# How far every place of our two street paintings stands in front of or behind the flat walls they are laid on (Depth Anything V2 Small, local; see depth.py).
import sys,cv2,numpy as np; sys.path.insert(0,'scripts/witness'); from depth import depth
H,F,Y,A=.557,1.25,1.5,1.5; out=[]
for n in('p58','p26'):
    im=cv2.imread(f'public/lab/witness/{n}.webp',cv2.IMREAD_UNCHANGED).astype(np.float32)/255
    if im.shape[2]==3: im=np.dstack([im,np.ones(im.shape[:2],np.float32)])
    d=depth(im); h,w=d.shape; x=(np.arange(w)[None]+.5)/w; y=(np.arange(h)[:,None]+.5)/h; rx=(x-.5)*A/F; ry=(H-y)/F   # X=rx*Z, Yv=ry*Z
    zw=np.where(rx<0,-5.5/np.minimum(rx,-1e-3),6/np.maximum(rx,1e-3)); zr=np.where(ry<0,-Y/np.minimum(ry,-1e-3),1e9); Z=np.minimum(zw,zr)*np.ones_like(d); ok=(Z<45); road=(zr*np.ones_like(d)<zw)&(Z<30)
    a,b=np.polyfit(1/Z[road],d[road],1); 
    wall=~road&ok; A2=np.polyfit(1/Z[wall],d[wall],1); print(n,a,b,A2)
    Ze=A2[0]/np.maximum(d-A2[1],1e-3); r=np.clip(Ze/np.minimum(Z,60),.5,1.6); out+= [cv2.resize((d*255).astype(np.uint8),(768,512)),cv2.resize((np.clip((r-.6)/1.0,0,1)*255*ok).astype(np.uint8),(768,512))]
cv2.imwrite('art/third-witness/raw/petal2/st.jpg',np.vstack([np.hstack(out[:2]),np.hstack(out[2:])]))
# what the page uses: how far each place of the painting stands in front of (<.5) or behind (>.5) its flat wall
for i,n in enumerate(('p58','p26')):
    im=cv2.imread(f'public/lab/witness/{n}.webp',cv2.IMREAD_UNCHANGED).astype(np.float32)/255
    if im.shape[2]==3: im=np.dstack([im,np.ones(im.shape[:2],np.float32)])
    d=depth(im); h,w=d.shape; x=(np.arange(w)[None]+.5)/w; y=(np.arange(h)[:,None]+.5)/h; rx=(x-.5)*A/F; ry=(H-y)/F
    zw=np.where(rx<0,-5.5/np.minimum(rx,-1e-3),6/np.maximum(rx,1e-3))*np.ones_like(d); zr=np.where(ry<0,-Y/np.minimum(ry,-1e-3),1e9)*np.ones_like(d); wall=(zr>zw)&(zw<26)
    A2=np.polyfit(1/zw[wall],d[wall],1); Ze=A2[0]/np.maximum(d-A2[1],2e-2); r=np.clip(Ze/zw,.4,1.9).astype(np.float32); r[~wall]=np.nan
    s=cv2.resize(r,(384,256),interpolation=cv2.INTER_AREA); W=~np.isnan(s); f=np.where(W,s,1); wt=((f>.72)&(f<1.5)&W).astype(np.float32); k=(0,0); base=cv2.GaussianBlur(f*wt,k,26)/np.maximum(cv2.GaussianBlur(wt,k,26),1e-3)
    q=np.where(W,np.clip(f/base,.55,1.4),1).astype(np.float32); edge=cv2.GaussianBlur(W.astype(np.float32),k,3); q=1+(q-1)*np.clip(edge*2-1,0,1); q=cv2.GaussianBlur(q,k,.8)
    cv2.imwrite(f'public/lab/witness/petal2/{n}-r.webp',cv2.merge([np.clip((q-.5)*255,0,255).astype(np.uint8)]*3),[cv2.IMWRITE_WEBP_QUALITY,92]); print(n,q.min(),q.max())

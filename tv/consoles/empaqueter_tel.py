# Même film pour le téléphone : les images hautes (HAUT=1) complètent celles où la cartouche ou la console dépassent du cadre. usage : empaqueter_tel.py s sortie
import sys,json,io,os,struct
import numpy as np
from PIL import Image
G='/tmp/g/'; co=json.load(open(G+'coins.json')); meta=[]; corps=b''
for f in range(101):
    h=os.path.exists(G+'bh/%03d.png'%f) and os.path.exists(G+'mh/%03d.png'%f); b,m=('bh/','mh/') if h else ('b2/','m2/'); dy=-540 if h else 0
    a=np.asarray(Image.open(G+b+'%03d.png'%f)).astype('f4')/255; mm=np.asarray(Image.open(G+m+'%03d.png'%f)).astype('f4')/255; al=a[...,3]; c=a[...,:3]*al[...,None]; mm=mm[...,:2]*mm[...,3:]; Hh,Ww=al.shape
    ys,xs=np.where(al>.004); x0,x1,y0,y1=[int(v) for v in (xs.min()//4*4,min(Ww,(xs.max()+5)//4*4),ys.min()//4*4,min(Hh,(ys.max()+5)//4*4))]; w,hh=x1-x0,y1-y0; c=c[y0:y1,x0:x1]; al=al[y0:y1,x0:x1]; mm=mm[y0//2:y0//2+hh//2,x0//2:x0//2+w//2]; R=[x0*1.2,y0*1.2+dy,w*1.2,hh*1.2]
    if f>=86:
        red=lambda z,W,H:np.stack([np.asarray(Image.fromarray(z[...,i]).resize((W,H),Image.LANCZOS)) for i in range(z.shape[2])],-1).clip(0,1)
        w,hh=int(w*.6)//4*4,int(hh*.6)//4*4; c=red(c.astype('f4'),w,hh); mm=red(mm.astype('f4'),w//2,hh//2)
    av=f<21; im=np.zeros((hh+hh//2+(hh if av else 0),w,3),'f4'); im[:hh]=c; im[hh:hh+hh//2,:w//2]=mm[...,:1]; im[hh:hh+hh//2,w//2:w//2*2]=mm[...,1:2]
    if av: im[hh+hh//2:]=al[...,None]
    o=io.BytesIO(); Image.fromarray((im*255+.5).astype('u1')).save(o,'WEBP',quality=84,method=6); o=o.getvalue(); corps+=o; meta.append(dict(r=[round(v,1) for v in R],h=[hh,im.shape[0]],a=int(av),e=co[f]['e'],l=co[f]['l'],n=len(o)))
j=json.dumps(meta,separators=(',',':')).encode(); open(sys.argv[2],'wb').write(struct.pack('<I',len(j))+j+corps); print('film',os.path.getsize(sys.argv[2])//1024,'Ko')

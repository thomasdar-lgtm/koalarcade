# Range la cinématique à 60 images par seconde, pour le téléphone (.bin) et la TV (.js). usage : empaqueter60.py s sortie.bin|sortie.js
import sys,json,io,os,struct,base64
import numpy as np
from PIL import Image
G='/tmp/g/'; s,sortie=sys.argv[1:3]; TV=sortie.endswith('.js'); co=[json.load(open(G+n)) for n in ('coins.json','coinsd.json')]; meta=[]; corps=b''
def charger(f,demi):
    for b,m in ((('bd/','md/'),) if demi else ((('b2/','m2/'),) if TV else (('bh/','mh/'),('b2/','m2/')))):
        p=G+b+'%03d.png'%f
        if os.path.exists(p): break
    a,mm=[np.asarray(Image.open(G+x+'%03d.png'%f)).astype('f4')/255 for x in (b,m)]; dy=0
    if a.shape[0]==1800:
        if TV: a=a[450:1350]; mm=mm[225:675]
        else: dy=-540
    return a,mm,dy
for i in range(201):
    f,demi=divmod(i,2); a,mm,dy=charger(f,demi); al=a[...,3]; c=a[...,:3]*al[...,None]; mm=mm[...,:2]*mm[...,3:]
    if 26<=i<34 and dy: q=(i-25)/9; c[:600]*=q; al=al.copy(); al[:600]*=q; mm[:300]*=q # la cartouche naît dans le noir, sans surgir
    Hh,Ww=al.shape
    ys,xs=np.where(al>.004); x0,x1,y0,y1=[int(v) for v in (xs.min()//4*4,min(Ww,(xs.max()+5)//4*4),ys.min()//4*4,min(Hh,(ys.max()+5)//4*4))]; w,hh=x1-x0,y1-y0; c=c[y0:y1,x0:x1]; al=al[y0:y1,x0:x1]; mm=mm[y0//2:y0//2+hh//2,x0//2:x0//2+w//2]; R=[round(x0*1.2,1),round(y0*1.2+dy,1),round(w*1.2,1),round(hh*1.2,1)]
    if i>=171:
        red=lambda z,W,H:np.stack([np.asarray(Image.fromarray(z[...,k]).resize((W,H),Image.LANCZOS)) for k in range(z.shape[2])],-1).clip(0,1)
        w,hh=int(w*.6)//4*4,int(hh*.6)//4*4; c=red(c.astype('f4'),w,hh); mm=red(mm.astype('f4'),w//2,hh//2)
    av=i<41; im=np.zeros((hh+hh//2+(hh if av else 0),w,3),'f4'); im[:hh]=c; im[hh:hh+hh//2,:w//2]=mm[...,:1]; im[hh:hh+hh//2,w//2:w//2*2]=mm[...,1:2]
    if av: im[hh+hh//2:]=al[...,None]
    o=io.BytesIO(); Image.fromarray((im*255+.5).astype('u1')).save(o,'WEBP',quality=84,method=6); o=o.getvalue(); z=dict(r=R,h=[hh,im.shape[0]],a=int(av),e=co[demi][f]['e'],l=co[demi][f]['l'])
    if TV: z['d']=base64.b64encode(o).decode()
    else: z['n']=len(o); corps+=o
    meta.append(z)
j=json.dumps(meta,separators=(',',':'))
if TV: open(sortie,'w').write('window.CINE=window.CINE||{};CINE.'+s+'='+j+';')
else: open(sortie,'wb').write(struct.pack('<I',len(j))+j.encode()+corps)
print(sortie,os.path.getsize(sortie)//1024,'Ko')

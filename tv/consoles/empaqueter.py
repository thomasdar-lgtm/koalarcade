# Range la cinématique : app/cine/<s>.js (une image par pas, recadrée, avec ses deux masques) et src/img/<s>_*.webp (console posée). usage : empaqueter.py s
import sys,json,base64,io,os
import numpy as np
from PIL import Image
s=sys.argv[1]; A='/home/claude/tv3d/appli/'; B,M='/tmp/g/b2/','/tmp/g/m2/'; NA=21
co=json.load(open('/tmp/g/coins.json')); out=[]; tot=0
def carre(q): return q
for f in range(101):
    a=np.asarray(Image.open(B+'%03d.png'%f)).astype('f4')/255; m=np.asarray(Image.open(M+'%03d.png'%f)).astype('f4')/255
    al=a[...,3]; c=a[...,:3]*al[...,None]; mm=m[...,:2]*m[...,3:]
    ys,xs=np.where(al>.004); x0,x1,y0,y1=xs.min()//4*4,min(1600,(xs.max()+5)//4*4),ys.min()//4*4,min(900,(ys.max()+5)//4*4); x1=min(1600,x1); w,h=int(x1-x0),int(y1-y0)
    c=c[y0:y1,x0:x1]; mm=mm[y0//2:y0//2+h//2,x0//2:x0//2+w//2]; avec=f<NA
    R0=[int(x0)*1.2,int(y0)*1.2,w*1.2,h*1.2]
    if f>=86: # plongée : tout est flou de vitesse, sauf l'écran que l'appli dessine elle-même
        red=lambda z,W,H:np.stack([np.asarray(Image.fromarray(z[...,i]).resize((W,H),Image.LANCZOS)) for i in range(z.shape[2])],-1).clip(0,1)
        w,h=int(w*.6)//4*4,int(h*.6)//4*4; c=red(c.astype('f4'),w,h); mm=red(mm.astype('f4'),w//2,h//2)
    im=np.zeros((h+h//2+(h if avec else 0),w,3),'f4'); im[:h]=c; im[h:h+h//2,:w//2]=mm[...,:1]; im[h:h+h//2,w//2:w//2*2]=mm[...,1:2]
    if avec: im[h+h//2:]=al[y0:y1,x0:x1,None]
    b=io.BytesIO(); Image.fromarray((im*255+.5).astype('u1')).save(b,'WEBP',quality=86,method=6); tot+=len(b.getvalue())
    out.append(dict(r=R0,h=[h,im.shape[0]],a=int(avec),e=co[f]['e'],l=co[f]['l'],d=base64.b64encode(b.getvalue()).decode()))
os.makedirs(A+'app/cine',exist_ok=True); open(A+f'app/cine/{s}.js','w').write('window.CINE=window.CINE||{};CINE.'+s+'='+json.dumps(out,separators=(',',':'))+';'); print('film',tot//1024,'Ko')
def pose(n): return np.asarray(Image.open(f'/tmp/g/s_{n}.png')).astype('f4')/255
b,m,k=pose('base'),pose('masque'),pose('socle'); X1,Y0,Y1=692,270,650
bord=np.ones((Y1-Y0,X1)); r=lambda n:np.clip(np.arange(n)/36,0,1); bord*=r(X1)[::-1][None]; bord*=r(Y1-Y0)[:,None]; bord*=r(Y1-Y0)[::-1][:,None]; bord*=np.clip(np.arange(X1)/36,0,1)[None]
def sauver(a,n,**o):
    z=a[Y0:Y1,:X1].copy(); z[...,3]*=bord; i=Image.fromarray((z*255+.5).clip(0,255).astype('u1')); i.save(A+f'src/img/{n}.webp','WEBP',method=6,**o); print(n,os.path.getsize(A+f'src/img/{n}.webp')//1024,'Ko')
sauver(b,s+'_pose',quality=92); sauver(k,s+'_socle',quality=92)
e=m[Y0:Y1,:X1,1]*m[Y0:Y1,:X1,3]; Image.fromarray((e*255).astype('u1')).convert('RGB').save(A+f'src/img/{s}_ecran.webp','WEBP',quality=90)

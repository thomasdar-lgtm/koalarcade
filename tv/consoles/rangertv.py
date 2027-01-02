# Film de la TV : une soixantaine d'images clés, toutes prêtes avant le départ, et le mouvement complet à 60 par seconde à côté. usage : rangertv.py gba|gbc|gb
import sys,json,io,os,base64
import numpy as np
from PIL import Image
s=sys.argv[1]; G='/tmp/g/' if s=='gba' else f'/tmp/g/{s}/'; B,M=('b2/','m2/') if s=='gba' else ('b/','m/'); co=[json.load(open(G+n)) for n in ('coins.json','coinsd.json')]
CLES=sorted(set([*range(0,32,4),*range(32,51),*range(52,63,2),66,70,74,*range(77,97,3),97,98,100,103,106,*range(104,146,2),*range(150,201,5)]))
# dans l'ordre de préparation : d'abord un squelette du film entier, puis le détail
BASE=[0,16,32,40,48,58,77,89,98,120,150,170,185,200]; SUITE=[8,24,36,44,52,66,83,95,106,112,126,135,140,160,180,190]
def lire(p): return np.asarray(Image.open(p)).astype('f4')/255
def red(z,W,H): return np.stack([np.asarray(Image.fromarray(z[...,i]).resize((W,H),Image.LANCZOS)) for i in range(z.shape[2])],-1).clip(0,1)
im=[]; mem=0; tot=0
for i in [*BASE,*SUITE,*[k for k in CLES if k not in BASE+SUITE]]:
    f,d=divmod(i,2); a,mm=lire(G+('bd/' if d else B)+'%03d.png'%f),lire(G+('md/' if d else M)+'%03d.png'%f)
    if a.shape[0]==1800: a=a[450:1350]; mm=mm[225:675]
    al=a[...,3:]; c=a[...,:3]*al; mm=mm[...,:2]*mm[...,3:]
    if s=='gb' and i>160: u=min(1,(i-160)/21); c=c*(1-u*u*(3-2*u))
    ys,xs=np.where(al[...,0]>.004); x0,x1,y0,y1=int(xs.min())//4*4,min(1600,(int(xs.max())+5)//4*4),int(ys.min())//4*4,min(900,(int(ys.max())+5)//4*4); w,h=x1-x0,y1-y0; c=c[y0:y1,x0:x1]; al=al[y0:y1,x0:x1]; mm=mm[y0//2:y0//2+h//2,x0//2:x0//2+w//2]; R=[round(v*1.2,1) for v in (x0,y0,w,h)]
    e=.5 if i>=170 else .7 if i<54 or i>=150 else .75 if 103<i<138 else .9; W,H=int(w*e)//4*4,int(h*e)//4*4; c=red(c,W,H); mm=red(mm,W//2,H//2); al=red(al,W,H)[...,0]; w,h=W,H
    av=i<41; z=np.zeros((h+h//2+(h if av else 0),w,3),'f4'); z[:h]=c; z[h:h+h//2,:w//2]=mm[...,:1]; z[h:h+h//2,w//2:w//2*2]=mm[...,1:2]
    if av: z[h+h//2:]=al[...,None]
    o=io.BytesIO(); Image.fromarray((z*255+.5).astype('u1')).save(o,'WEBP',quality=90,method=6); o=o.getvalue(); tot+=len(o); mem+=z.shape[0]*z.shape[1]*4
    im.append(dict(i=i,r=R,h=[h,z.shape[0]],a=int(av),e=co[d][f]['e'],l=co[d][f]['l'],d=base64.b64encode(o).decode()))
r1=lambda q,p:[round((u+v)/2,1) for a,b in zip(q,p) for u,v in zip(a,b)]
tr=[]
for i in range(201):
    f,d=divmod(i,2); k=co[d][f]; l0,l1=k['l']; tr.append([r1(*k['e']),r1(l0,l1)])
p=f'/home/claude/tv3d/appli/app/cine/{s}.js'; open(p,'w').write('window.CINE=window.CINE||{};CINE.'+s+'='+json.dumps(dict(base=len(BASE),im=im,tr=tr),separators=(',',':'))+';')
print(s,len(im),'images,',tot//1024,'Ko, en mémoire',mem//2**20,'Mo, squelette',sum(x['h'][1]*x['r'][2]/1.2*(.5 if x['i']>=170 else .7 if x['i']<54 or x['i']>=150 else .75 if 103<x['i']<138 else .9)*4 for x in im[:len(BASE)])//2**20,'Mo')

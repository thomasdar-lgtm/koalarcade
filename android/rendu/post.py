"""Détoure chaque pièce au plus près de sa forme (bord fondu) et l'enregistre en webp."""
import sys,os,glob,math,numpy as np
from PIL import Image
K=math.cos(math.radians(16))
ID,px,qual=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]) if len(sys.argv)>3 else 90
D=sys.argv[4] if len(sys.argv)>4 else f'web/{ID}';os.makedirs(D,exist_ok=True)
def seg(x,y,a,b):
    ax,ay=a;bx,by=b;t=np.clip(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/max((bx-ax)**2+(by-ay)**2,1e-6),0,1);return np.hypot(x-ax-t*(bx-ax),y-ay-t*(by-ay))
def boite(x,y,w,h,r):
    qx=np.abs(x)-w/2+r;qy=np.abs(y)-h/2+r;return np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r
for f in sorted(glob.glob(f'out/{ID}/*.png')):
    n=os.path.basename(f)[:-4];im=Image.open(f).convert('RGBA');a=np.asarray(im).astype('float32');h,w=a.shape[:2]
    y,x=np.mgrid[0:h,0:w];x=(x-w/2+.5)/px;y=(h/2-y-.5)/px/K
    b=n.split('_')[0]
    d=None;pl=5
    if b=='croix':d=np.hypot(x,y)-86-1
    elif b=='abxy':d=np.hypot(x,y)-86-1
    elif b=='puits':d=np.hypot(x,y)-60-3
    elif b=='six':
        r=math.radians(14.6);co,si=23*math.cos(r),23*math.sin(r);d=seg(x,y,(-3+co,6+si),(-3-co,6-si))-60-1
    elif b=='ab':d=seg(x,y,(38,25/K),(-38,-25/K))-43-1
    elif b in('menu','rapide'):d=boite(x,y,51,42/K+5,15)-1
    elif b in('l','r'):d=boite(x,y,93,42/K+5,18)-1
    elif b in('select','start'):d=boite(x,y,93,34/K+5,19)-1
    elif b=='grille':d=boite(x,y,92,58,6);pl=6
    elif b=='plaque':d=boite(x,y,206,24,4);pl=4
    elif b=='diode':d=np.hypot(x,y)-10;pl=5
    elif b=='vitre':
        # fondu à l'extérieur de la gorge seulement
        W,H=276,276/K;r=np.where((x>0)&(y<0),46,20);qx=np.abs(x)-W/2+r;qy=np.abs(y)-H/2+r;d=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r-1;pl=6
    if d is not None:
        t=np.clip(1-d/pl,0,1);a[...,3]*=t*t*(3-2*t)
    if b=='trou':
        q=np.maximum(boite(x,y,160,120/K,6),0);t=np.clip(1-(q-3)/5,0,1);a[...,3]*=t
    Image.fromarray(a.astype('uint8')).save(f'{D}/{n}.webp',quality=qual,method=6,alpha_quality=95)
print(ID,sum(os.path.getsize(p) for p in glob.glob(D+'/*.webp'))//1024,'Ko')

import json,sys,numpy as np,os
from PIL import Image
import bpy
O='/home/claude/fr/out/';cam=json.load(open('/home/claude/fr/cam.json'));cr=json.load(open('/home/claude/fr/crops.json'));D='/home/claude/koalarcade/img/fj/';os.makedirs(D,exist_ok=True)
Y0,Y1=156,1600;b=Image.open(O+'base.png');S=b.width/cam['W'];bx=(0,round(Y0*S),b.width,round(Y1*S))
def exr(n):
    f=[x for x in os.listdir(O) if x.startswith(n+'.exr') or x==n+'.exr'][0];i=bpy.data.images.load(O+f);w,h=i.size;return np.array(i.pixels[:],dtype=np.float32).reshape(h,w,-1)[::-1,:,0]
ds={n:exr(n) for n in('depth','depth_open')};fond=(ds['depth']<1)|(ds['depth']>200)
from PIL import ImageFilter
fm=np.array(Image.fromarray((fond*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8)))[...,None]/255.
def grade(i,x0=0,y0=0):
    a=np.array(i.convert('RGB')).astype('float32');h,w=a.shape[:2];Y,X=np.mgrid[y0:y0+h,x0:x0+w];l=a.mean(2)
    eg=75-(Y-1200)*.1;ed=1150+(Y-1200)*.07;k=np.clip(np.maximum(eg-X,X-ed)/8,0,1)*np.clip((Y-960)/160,0,1)*np.clip((1890-Y)/20,0,1);g=np.where(l>40,(40+(l-40)*.12)/np.maximum(l,1),1)[...,None];t=np.where(l[...,None]>40,np.array([1.35,.82,.62]),1)
    a=a*(1-k[...,None])+a*g*t*k[...,None]
    k=np.clip((X-1000)/20,0,1)*(X<1085)*(Y>1600)*(Y<1880);l2=a.mean(2);g=np.where(l2>85,(85+(l2-85)*.3)/np.maximum(l2,1),1);a*=(1-k*(1-g))[...,None]
    k=((X>1108)&(X<1166)&(Y>1816)&(Y<1925)&(a.min(2)>120)&(a.max(2)-a.min(2)<60));a[k]*=[1,.3,.62]
    m=fm[y0:y0+h,x0:x0+w];bg=np.array([7,20,24])*(1.5-.9*(Y[...,None]/2088))
    return np.clip(a*(1-m)+bg*m,0,255).astype('uint8')
B=grade(b);Image.fromarray(B).crop(bx).save(D+'base.webp',quality=86,method=6);Image.fromarray(np.maximum(grade(Image.open(O+'on.png')),B)).crop(bx).save(D+'on.webp',quality=82,method=6);Image.open(O+'ramp.png').convert('RGBA').crop(bx).save(D+'ramp.webp',quality=84,method=6)
ds={n:np.where(fond,999,a)[bx[1]:bx[3]] for n,a in ds.items()};v=ds['depth'][ds['depth']<900];z0=float(v.min());z1=float(np.percentile(v,99.9));print('prof',z0,z1)
for n,a in ds.items():Image.fromarray(np.clip((a-z0)/(z1-z0)*255,0,255).astype('uint8')).save(D+n+'.png',optimize=True)
names=['croc1','croc2','croc3','hit']+[f'flip{i}' for i in range(7)]+[f'spin{i}' for i in range(8)]+[f'plun{i}' for i in range(6)];ims={n:Image.open(O+n+'.png') for n in names};print(cr['plun0'],ims['plun0'].size,cr['flip0'],ims['flip0'].size);ims={n:Image.fromarray(grade(i,round(cr[n][0]*S),round(cr[n][1]*S))) for n,i in ims.items()}
W=1000;x=y=h=0;sp={}
for n in sorted(names,key=lambda n:-ims[n].height):
    i=ims[n]
    if x+i.width>W:x=0;y+=h+2;h=0
    sp[n]=cr[n]+[x,y,i.width,i.height];x+=i.width+2;h=max(h,i.height)
at=Image.new('RGB',(W,y+h));[at.paste(ims[n],(sp[n][4],sp[n][5])) for n in names];at.save(D+'sprites.webp',quality=88,method=6)
json.dump({'W':cam['W'],'H':cam['H'],'S':S,'m':[[round(v,7) for v in r] for r in cam['m']],'z0':z0,'z1':z1,'sp':sp},open('/home/claude/fq/art.json','w'))
print({f:os.path.getsize(D+f)//1024 for f in os.listdir(D)},S,at.size)

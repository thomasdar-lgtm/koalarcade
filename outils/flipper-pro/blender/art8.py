# plateau peint d'Ad Astra
import numpy as np,math
from PIL import Image,ImageDraw,ImageFilter,ImageFont
K=100;W,H=20*K,30*K;rng=np.random.default_rng(4)
def fbm(w,h,o,seed,sx=1):
    r=np.random.default_rng(seed);a=np.zeros((h,w),np.float32);amp=1
    for i in range(o):
        n=2**(i+2);g=Image.fromarray(r.random((int(n*1.5)+2,n+2)).astype('float32')).resize((w,h),Image.BICUBIC);a+=amp*np.asarray(g);amp*=.55
    return (a-a.min())/(a.max()-a.min())
y,x=np.mgrid[0:H,0:W].astype('float32');X=x/K;Y=30-y/K
a=fbm(W,H,7,1);b=fbm(W,H,7,2);c=fbm(W,H,6,3)
im=np.zeros((H,W,3),np.float32)+np.array([7,10,34])
def add(m,c):
    global im;im=im+m[...,None]*np.array(c,np.float32)
g=lambda cx,cy,r:np.exp(-((X-cx)**2+(Y-cy)**2)/(2*r*r))
add(g(9.4,13,5.5),[18,30,95]);add(g(10,24,4),[70,20,105]);add(g(2,9,4),[95,15,80]);add(g(18,8,4),[0,65,110]);add(g(9,4,4),[20,20,80])
add(np.clip(a-.45,0,1)**1.5*3.2*g(6,18,6),[190,60,210]);add(np.clip(b-.45,0,1)**1.5*3.2*g(13,10,6.5),[40,120,255]);add(np.clip(c-.5,0,1)**1.5*3*g(9,24,5),[255,90,120])
im*=(1-.55*np.clip(a*b*2.1-.35,0,1))[...,None]
im=Image.fromarray(im.clip(0,255).astype('uint8'));d=ImageDraw.Draw(im,'RGBA')
for i in range(1100):
    px,py=rng.random()*W,rng.random()*H;r=rng.choice([1,1,1.5,2,3],p=[.4,.3,.15,.1,.05]);q=int(80+rng.random()*170);d.ellipse([px-r,py-r,px+r,py+r],fill=(255,255,255,q))
def P(x,y):return(x*K,(30-y)*K)
# carte du ciel
def ring(cx,cy,r,w,c):a,b=P(cx,cy);R=r*K;d.ellipse([a-R,b-R,a+R,b+R],outline=c,width=w)
cx,cy=P(9.4,13);ov=Image.new('RGBA',im.size);o=ImageDraw.Draw(ov);o.ellipse([cx-500,cy-500,cx+500,cy+500],fill=(3,6,24,175));im.paste(ov,(0,0),ov);d=ImageDraw.Draw(im,'RGBA')
ring(9.4,13,5.28,10,(255,196,70,255));ring(9.4,13,5.06,4,(255,255,255,200))
for i in range(72):
    t=i*math.pi/36;r1=5.28;r2=5.5 if i%6 else 5.72;d.line([P(9.4+r1*math.cos(t),13+r1*math.sin(t)),P(9.4+r2*math.cos(t),13+r2*math.sin(t))],fill=(255,196,70,230),width=5 if i%6 else 9)
for r in(1.7,3.4):ring(9.4,13,r,2,(120,170,255,90))
for i in range(6):t=i*math.pi/6;d.line([P(9.4-5*math.cos(t),13-5*math.sin(t)),P(9.4+5*math.cos(t),13+5*math.sin(t))],fill=(120,170,255,55),width=2)
# titre entre les batteurs
def txt(x,y,s,sz,c,st=(5,6,24)):
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',sz);d.text(P(x,y),s,font=f,fill=c,anchor='mm',stroke_width=max(3,sz//12),stroke_fill=st)
#txt(9.35,6.35,'AD ASTRA',125,(255,206,84));txt(9.35,5.35,'RELIE LES ÉTOILES',48,(200,225,255))
# flèches de tir
def arrow(x,y,ang,c,l=1.5):
    ca,sa=math.cos(ang),math.sin(ang);pts=[(0,.62),(.5,0),(.2,0),(.2,-l*.5),(-.2,-l*.5),(-.2,0),(-.5,0)];q=[P(x+u*ca-v*sa,y+u*sa+v*ca) for u,v in pts];d.polygon(q,fill=c,outline=(255,255,255,255),width=7)
# couloirs
for x,y in((.775,7),(2.2,7),(16.6,7),(18.025,7),(8.6,26.7),(10,26.7),(11.4,26.7)):a,b=P(x,y);d.ellipse([a-52,b-52,a+52,b+52],fill=(255,255,255,230));d.ellipse([a-40,b-40,a+40,b+40],fill=(0,70,80,255))
# panneaux de coque gravés le long des couloirs, lignes de guidage
def line(p,c,w):d.line([P(*q) for q in p],fill=c,width=w,joint='curve')
for x,y,r in((8.9,8.0,.09),):pass
for t in range(-60,61,12):
    a=math.radians(90+t);x0,y0=9.4+6.15*math.cos(a),13+6.15*math.sin(a);a_,b_=P(x0,y0);d.ellipse([a_-26,b_-26,a_+26,b_+26],fill=(5,8,30,255),outline=(255,255,255,255),width=7)
txt(9.35,6.55,'AD ASTRA',150,(255,214,96));txt(9.35,5.35,'RELIE LES ÉTOILES',50,(210,232,255))
im.save('art8.png');

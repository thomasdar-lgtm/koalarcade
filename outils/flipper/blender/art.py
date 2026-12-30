from PIL import Image,ImageDraw,ImageFilter,ImageFont,ImageChops
import math,random,json,numpy as np
random.seed(9);S=3;W,H=500*S,1000*S
geo=json.load(open('geo.json'))
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',int(s*S))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);x=xx/S;y=yy/S
def rad(cx,cy,r):return np.clip(1-np.hypot(x-cx,y-cy)/r,0,1)[...,None]
b=np.zeros((H,W,3),np.float32)+np.array([10,58,60],np.float32)
b+=rad(232,430,420)*np.array([10,105,80]);b+=rad(245,185,260)*np.array([170,95,10]);b+=rad(232,900,330)*np.array([95,5,90]);b+=rad(30,420,220)*np.array([0,60,90]);b+=rad(430,420,220)*np.array([90,45,0]);b+=rad(232,670,190)*np.array([40,60,10])
im=Image.fromarray(np.clip(b,0,255).astype('uint8')).convert('RGBA')
def layer():
    l=Image.new('RGBA',(W,H),(0,0,0,0));return l,ImageDraw.Draw(l)
p=lambda q:[(a*S,b*S) for a,b in q]
# chemins de couleur : de la zone de jeu vers chaque tir
col={'liane':(140,70,255),'grotte':(30,130,255),'croco':(255,40,60),'cascade':(255,140,10),'arbre':(60,210,60)}
def path(ax,ay,wa,bx,by,wb,c):
    global im
    l,d=layer();dx,dy=bx-ax,by-ay;n=math.hypot(dx,dy);nx,ny=-dy/n,dx/n
    q=[(ax+nx*wa,ay+ny*wa),(bx+nx*wb,by+ny*wb),(bx-nx*wb,by-ny*wb),(ax-nx*wa,ay-ny*wa)];d.polygon(p(q),fill=c+(120,));d.line(p([q[0],q[1]]),fill=(255,255,255,120),width=3*S//2);d.line(p([q[2],q[3]]),fill=(255,255,255,120),width=3*S//2)
    m=np.asarray(l).copy();m[...,3]=(m[...,3]*np.clip((ay+10-y)/max(1,(ay-by))*1.25,0,1)).astype('uint8');im=Image.alpha_composite(im,Image.fromarray(m))
for l in geo['lanes']:
    a,_,_,d=l['q'];ex,ey=(a[0]+d[0])/2,(a[1]+d[1])/2;w=math.hypot(a[0]-d[0],a[1]-d[1])/2-3;q=232+(ex-232)*.62;path(q,ey+118,w*.55,ex,ey-20,w,col[l['id']])
path(98,610,8,34,470,17,(0,200,175));path(366,610,8,430,470,17,(0,200,175))
def leaf(d,X,Y,L,a,c,o,v):
    pts=[]
    for s in(1,-1):
        r=range(0,25) if s>0 else range(24,-1,-1)
        for i in r:u=i/24;w=(math.sin(u*math.pi)**.75)*L*.23*(1-.25*u);pts.append((X+u*L*math.cos(a)-s*w*math.sin(a),Y+u*L*math.sin(a)+s*w*math.cos(a)))
    d.polygon(p(pts),fill=c);d.line(p(pts+[pts[0]]),fill=o,width=int(1.7*S));e=(X+L*.93*math.cos(a),Y+L*.93*math.sin(a));d.line(p([(X,Y),e]),fill=v,width=int(1.5*S))
    for k in(.25,.42,.59,.75):
        bx,by=X+k*L*math.cos(a),Y+k*L*math.sin(a)
        for s in(1,-1):d.line(p([(bx,by),(bx+L*.15*math.cos(a+s*.8),by+L*.15*math.sin(a+s*.8))]),fill=v,width=S)
def cluster(X,Y,n,L,a0,sp,bright):
    global im
    l,d=layer()
    for i in range(n):
        a=a0+(i/(n-1)-.5)*sp+(random.random()-.5)*.15;g=random.choice(bright);leaf(d,X,Y,L*random.uniform(.75,1.1),a,g+(255,),(4,34,30,255),(190,255,170,130))
    sh=Image.new('RGBA',(W,H),(0,10,12,0));sh.putalpha(l.split()[3].filter(ImageFilter.GaussianBlur(5*S)).point(lambda v:int(v*.6)));im=Image.alpha_composite(im,ImageChops.offset(sh,2*S,4*S));im=Image.alpha_composite(im,l)
G1=[(16,104,72),(22,128,80),(12,86,66)];G2=[(48,166,74),(82,190,70),(30,142,78)]
for X,Y,n,L,a,sp in[(0,560,7,95,-.1,2.2),(0,760,8,120,-.25,2.0),(0,905,7,110,-.5,1.6),(464,560,7,95,3.24,2.2),(464,760,8,120,3.4,2.0),(464,905,7,110,3.64,1.6),(10,300,7,90,-.3,2),(480,300,7,80,3.4,2),(100,60,6,80,.8,2),(400,60,6,80,2.3,2)]:cluster(X,Y,n,L,a,sp,G1);cluster(X,Y,n-2,L*.68,a+.1,sp*.8,G2)
# fleurs
l,d=layer()
for X,Y,r,c in[(78,742,13,(255,90,170)),(388,748,12,(255,170,40)),(60,880,11,(255,170,40)),(404,872,12,(255,90,170)),(120,300,9,(255,90,170)),(352,300,9,(255,170,40)),(150,235,8,(255,255,255)),(338,240,8,(255,255,255))]:
    for i in range(6):
        a=i*math.pi/3;cx,cy=X+r*.75*math.cos(a),Y+r*.75*math.sin(a);d.ellipse(p([(cx-r*.55,cy-r*.55),(cx+r*.55,cy+r*.55)]),fill=c+(255,),outline=(60,10,40,255),width=S)
    d.ellipse(p([(X-r*.4,Y-r*.4),(X+r*.4,Y+r*.4)]),fill=(255,230,90,255),outline=(120,60,0,255),width=S)
im=Image.alpha_composite(im,l)
# anneau du haut autour des champignons
l,d=layer()
for u in geo['bump']:
    for r,c in((44,(255,214,90,255)),(40,(150,20,40,255)),(36,(255,240,200,255)),(33,(190,60,20,255))):d.ellipse(p([(u['x']-r,u['y']-r),(u['x']+r,u['y']+r)]),fill=c)
im=Image.alpha_composite(im,l)
# médaillon
C=(232,672);l,d=layer()
for i in range(24):
    a=i*math.pi/12+math.pi/24;r=132 if i%2 else 124;d.polygon(p([(C[0]+112*math.cos(a-.12),C[1]+112*math.sin(a-.12)),(C[0]+112*math.cos(a+.12),C[1]+112*math.sin(a+.12)),(C[0]+r*math.cos(a),C[1]+r*math.sin(a))]),fill=(255,190,40,255),outline=(90,40,0,255))
for r,c in((118,(90,40,0)),(116,(255,196,50)),(113,(28,16,70)),(92,(255,196,50)),(89,(16,28,70))):d.ellipse(p([(C[0]-r,C[1]-r),(C[0]+r,C[1]+r)]),fill=c+(255,))
im=Image.alpha_composite(im,l);k=Image.open('/home/claude/koalarcade/img/run.webp').convert('RGBA').resize((190*S,190*S),Image.LANCZOS);m=Image.new('L',k.size,0);ImageDraw.Draw(m).ellipse([6*S,6*S,184*S,184*S],fill=255);im.paste(k,(int((C[0]-95)*S),int((C[1]-95)*S)),m)
d=ImageDraw.Draw(im)
def txt(X,Y,t,s,c,o=(20,8,50),w=None):d.text((X*S,Y*S),t,font=F(s),fill=c,anchor='mm',stroke_width=int((w or s*.13)*S),stroke_fill=o)
txt(232,797,'KOALA JUNGLE',25,(255,214,70));txt(232,846,'BONUS',10,(255,255,255))
txt(232,122,'',1,(0,0,0))
for X,t in((63,'COMBO'),(401,'COMBO')):pass
im.convert('RGB').save('art.png');print(im.size)

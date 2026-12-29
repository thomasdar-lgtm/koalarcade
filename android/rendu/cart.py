from lib import *
import time
px=float(sys.argv[1]);seuls=sys.argv[2].split(',');os.makedirs('out/etagere',exist_ok=True)
K=math.cos(TILT)
# corps (l,h), étiquette (l,h,décalage), couleur, rainures : nombre de chaque côté
CARTS={'cart':(250,300,212,212,-6,'#4a4d63',5),'cart_nes':(236,312,166,232,-14,'#8d8c93',3),'cart_snes':(268,250,236,171,-12,'#a9a7b8',7),'cart_md':(268,236,206,152,-14,'#15161b',4),'cart_sms':(236,280,176,176,-16,'#20222b',5)}
for nomc,(BW,BH,LW,LH,cy,coul,nr) in CARTS.items():
    if nomc not in seuls:continue
    reset(96,True);sun(e=2.3);g=mat('g',coul,.42,coat=.15,bump=.03,bs=1);f=mat('f','#12131d',.8);o_=mat('or','#e0a52e',.25,metal=1)
    H=BH/K
    def cont(d):
        w,h=BW/2-d,H/2-d;c=16;return rr(2*w,2*h,[max(14-d,1)]*2+[max(6-d,1)]*2,10)
    lab=rect(LW,LH/K,8)
    cy/=K
    # façade percée de la fenêtre d'étiquette
    ext=loft('e',cont,[(4,-30),(0,-26)]+arrondi(5,8,0),g,close=False)
    trous=[[(x,y+cy) for x,y in lab(0)]]+[[(x+s*(38+i*(17 if nr!=7 else 13)),y+H/2-27) for x,y in rect(7,26,3.5)(0)] for s in(-1,1) for i in range(nr)]+[[(x,y+H/2-27) for x,y in rect(58,13,6.5)(0)]]
    cu=bpy.data.curves.new('p','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH'
    for P in [cont(5)]+trous:
        s=cu.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=True
        for i,(x,y) in enumerate(P):s.points[i].co=(x,y,0,1)
    link(bpy.data.objects.new('p',cu),g)
    def paroi(c,x,y,p,fond):
        a=loft('q',c,[(0,0)]+[(1.6*math.sin(a),-1.6+1.6*math.cos(a)) for a in [math.pi/2*i/6 for i in range(1,7)]]+[(1.7,-p)],g,close=False);a.location=(x,y,0)
        if fond:b=loft('q',c,[(0,-p+.1),(.1,-p+.1)],f);b.location=(x,y,0)
    paroi(lab,0,cy,4,False)
    for s in(-1,1):
        for i in range(nr):paroi(rect(7,26,3.5),s*(38+i*(17 if nr!=7 else 13)),H/2-27,8,True)
    paroi(rect(58,13,6.5),0,H/2-27,5,True)
    cadrer(270,320,z=0,px=px,f=os.path.abspath(f'out/etagere/{nomc}.png'))
CO={'gb':'#ffb800','gbc':'#00a396','gba':'#5b33dd','nes':'#b80f1f','snes':'#a9a6bd','md':'#0f1014','sms':'#0d4da8','3ds':'#d4145a','nds':'#2a9d5c','psp':'#dc4e06'}
for i,c in CO.items():
    if 'fente_'+i not in seuls:continue
    reset(96,True);sun(d=(-.4,-.45,1),e=2.3);m=mat('c',c,.5,coat=.08,coatr=.3,spec=.25);n=mat('n','#0a0814',.8)
    A=math.radians(24)
    # bloc vu de face, légèrement plongeant ; dessus à z=0, percé de la fente
    D=120;ct=rect(520,D,30,20);fe=rect(272,34,9)
    loft('b',ct,[(0,-700),(0,-16)]+[(16*(1-math.cos(math.pi/2*t/12)),-16+16*math.sin(math.pi/2*t/12)) for t in range(13)],m,close=False)
    cu=bpy.data.curves.new('p','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH'
    for P in [ct(16),fe(0)]:
        s=cu.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=True
        for k,(x,y) in enumerate(P):s.points[k].co=(x,y,0,1)
    link(bpy.data.objects.new('p',cu),m)
    loft('f',fe,[(0,0)]+[(3*math.sin(a),-3+3*math.cos(a)) for a in [math.pi/2*j/8 for j in range(1,9)]]+[(3.1,-12)],m,close=False);loft('f2',rect(265.6,27.6,6),[(0,-11.9),(.1,-60)],n,close=False);loft('f',fe,[(0,-59),(.1,-59)],n)
    cadrer(540,220,z=-60,px=px,tilt=math.pi/2-A,f=os.path.abspath(f'out/etagere/fente_{i}.png'))

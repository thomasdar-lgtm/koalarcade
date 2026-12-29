from lib import *
import json,time
C={'gb':dict(nom='Koala Classic',corps='#ffb800',sombre='#7a3a02',action='#d41424',lettre='#ffffff',metal='#5a3205',fl='#ffd76a'),
   'gbc':dict(nom='Koala Color',corps='#00a396',sombre='#07504d',action='#ffb400',lettre='#4a2c00',metal='#d8fffb',fl='#7ff0e6'),
   'gba':dict(nom='Koala Advance',corps='#5b33dd',sombre='#331a92',action='#d8142a',lettre='#ffffff',metal='#e8e0ff',fl='#b9a4ff')}
C['nes']=dict(nom='Koala 8',corps='#b80f1f',sombre='#4a060f',action='#f3e4c6',lettre='#8a0f1a',metal='#fff',fl='#ffc9bd')
C['snes']=dict(nom='Koala 16',corps='#a9a6bd',sombre='#3a3852',action='#d8142a',lettre='#ffffff',metal='#fff',fl='#cfcde6')
C['md']=dict(nom='Koala Méga',corps='#0f1014',sombre='#5e0d18',action='#33343f',lettre='#ffffff',metal='#fff',fl='#e8475a')
C['sms']=dict(nom='Koala Master',corps='#0d4da8',sombre='#06245a',action='#e3182b',lettre='#ffffff',metal='#fff',fl='#8fc0ff')
C['nds']=dict(nom='Koala Duo',corps='#2a9d5c',sombre='#0a3f22',action='#d8142a',lettre='#ffffff',metal='#fff',fl='#a8f0c6')
C['3ds']=dict(nom='Koala 3D',corps='#d4145a',sombre='#5e0628',action='#d8142a',lettre='#ffffff',metal='#fff',fl='#ff9cc0')
C['psp']=dict(nom='Koala Pocket',corps='#dc4e06',sombre='#6b2204',action='#d8142a',lettre='#ffffff',metal='#fff',fl='#ffc49c')
# Mega Drive : A B C en bas, X Y Z plus petits au-dessus, en biais (unités d'écran, y vers le haut)
SIX=dict(a=(-46,-29,24),b=(0,-17,24),c=(46,-5,24),x=(-52,17,16),y=(-10,29,16),z=(32,41,16))
ABXY=dict(a=(46,0,'#d01226'),b=(0,-46,'#ffae00'),x=(0,46,'#1a55d0'),y=(-46,0,'#0b9244'))
args=sys.argv[1:];ID=args[0];px=float(args[1]);seuls=args[2].split(',') if len(args)>2 else None
c=C[ID];OUT=f'out/{ID}';os.makedirs(OUT,exist_ok=True)
K=math.cos(TILT)
def debut(samples=40,film=False):
    global corps,noir,action,lettre,sombre,verre,metal,caout,rep,fond
    reset(samples,film);sun(e=2.3)
    corps=mat('corps',c['corps'],.4,coat=.25,coatr=.22);noir=mat('noir','#17142a',.4,coat=.25,coatr=.18);action=mat('act',c['action'],.2,coat=.9,coatr=.04)
    lettre=mat('let',c['lettre'],.4);sombre=mat('som',c['sombre'],.32,coat=.4,coatr=.12);verre=mat('ver','#07060d',.12,coat=1,coatr=.03,spec=.6);metal=mat('met',{'gb':'#ffd98a','gbc':'#a9f5ec','gba':'#cfc2ff','nes':'#ffd9cf','snes':'#e6e4f5','md':'#ff8a96','sms':'#cfe2ff','3ds':'#ffd3e2','nds':'#d6ffe6','psp':'#ffe2cf'}[ID],.3,coat=.6);caout=mat('cao','#201c36',.6);rep=mat('rep',c['fl'],.4);fond=mat('fond','#05040a',.9)
def veut(n): return not seuls or any(n.startswith(s) for s in seuls)
def rendre(n,w,h,**k):
    t=time.time();cadrer(w,h,px=px,f=os.path.abspath(f'{OUT}/{n}.png'),**k);print('RENDU',n,round(time.time()-t,1),flush=True)
def levre(contour,prof,m,r=3):
    """Bord arrondi d'un creux, puis paroi verticale jusqu'au fond."""
    loft('lv',contour,[(0,0)]+[(r*math.sin(a),-r+r*math.cos(a)) for a in [math.pi/2*i/8 for i in range(1,9)]]+[(r+.2,-prof)],m,close=False)
def capsule(L,r,rot=0,seg=24):
    def f(d):
        P=[];q=max(r-d,.05)
        for i in range(seg+1):a=-math.pi/2+math.pi*i/seg;P.append((L/2+q*math.cos(a),q*math.sin(a)))
        for i in range(seg+1):a=math.pi/2+math.pi*i/seg;P.append((-L/2+q*math.cos(a),q*math.sin(a)))
        co,si=math.cos(rot),math.sin(rot);return [(x*co-y*si,x*si+y*co) for x,y in P]
    return f
def creux_doux(contour,prof,m,r=3,larg=36):
    loft('cr',contour,[(0,0)]+[(r*math.sin(a),-r+r*math.cos(a)) for a in [math.pi/2*i/8 for i in range(1,9)]]+[(r+larg*t,-r-(prof-r)*math.sin(math.pi/2*t)) for t in [i/16 for i in range(1,17)]],m)

# ---- croix
def croix(d,b=49.3/2,L=74,q=7):
    b-=d;L-=d;q=max(q-d,.5);k=3.4+d;Q=[]
    for i in range(9):a=math.pi/2*i/8;Q.append((L-q+q*math.sin(a),-(b-q)-q*math.cos(a)))
    for i in range(9):a=math.pi/2*i/8;Q.append((L-q+q*math.cos(a),(b-q)+q*math.sin(a)))
    for i in range(9):a=math.pi/2*i/8;Q.append((b+k-k*math.sin(a),b+k-k*math.cos(a)))
    P=[]
    for co,s in((1,0),(0,1),(-1,0),(0,-1)):P+=[(x*co-y*s,x*s+y*co) for x,y in Q]
    return P
ETATS=dict(n=(0,0),h=(0,1),hd=(1,1),d=(1,0),bd=(1,-1),b=(0,-1),bg=(-1,-1),g=(-1,0),hg=(-1,1))
if any(veut('croix_'+e) for e in ETATS):
    debut();R=86;sol(corps,[cercle(R)(0)]);creux_doux(cercle(R),13,corps,3.5,46)
    # collerette sombre sous la croix : l'interstice
    G=bpy.data.objects.new('G',None);link(G)
    def g(o):o.parent=G;return o
    # dessus incurvé : les bras remontent vers leur bout
    o=g(loft('croix',croix,[(0,-14),(0,9)]+arrondi(4.5,8,13.5),noir))
    g(loft('c',cercle(13),[(0,13.52),(1.2,13.4)]+[(13*t,13.4-3.2*math.sin(math.pi/2*t)) for t in [.2,.35,.5,.65,.8,.99]],noir))
    for a in range(4):
        # flèches gravées et peintes
        t=g(loft('f',lambda d:[(0,8.5-d*2),(-9.5+d*1.7,-6+d),(9.5-d*1.7,-6+d)],[(0,13.55),(.8,13.95)],rep,smooth=False));v=Vector((0,53,0));t.rotation_euler=(0,0,a*math.pi/2);t.location=Matrix.Rotation(a*math.pi/2,3,'Z')@v
    for e,(x,y) in ETATS.items():
        if not veut('croix_'+e):continue
        G.rotation_euler=(-y*math.radians(5.5)/(1.3 if x and y else 1),x*math.radians(5.5)/(1.3 if x and y else 1),0);G.location.z=-2.5 if x or y else 0
        rendre('croix_'+e,196,190)
# ---- A et B
if ID not in('snes','md','3ds','nds','psp') and any(veut('ab_'+e) for e in('0','a','b','ab')):
    debut();ax,ay=38,25/K;rot=math.atan2(ay,ax);L=2*math.hypot(ax,ay);R=43
    sol(corps,[capsule(L,R,rot)(0)]);creux_doux(capsule(L,R,rot),11,corps,3.5,30)
    B={}
    for l,sx in(('a',1),('b',-1)):
        G=bpy.data.objects.new(l,None);link(G);G.location=(sx*ax,sx*ay,0);B[l]=G
        b=loft(l,cercle(36),[(0,-14)]+dome(36,4,7,bombe=-3.4,z=18)[1:],action);b.parent=G
        t=texte(l.upper() if ID!='sms' else {'a':'2','b':'1'}[l],33,lettre,.35,.12,(0,0,15.2));t.parent=G
        # manchon sombre autour du bouton
        a=loft('an',cercle(39),[(0,-10),(0,-6.5),(1,-5.8),(2.2,-5.8),(2.9,-8),(2.95,-12)],noir,close=False);a.location=(sx*ax,sx*ay,0)
    for e in('0','a','b','ab'):
        if not veut('ab_'+e):continue
        for l in 'ab':B[l].location.z=-9 if l in e else 0
        rendre('ab_'+e,196,164)
# ---- A, B, X et Y : tous relevés, puis tous enfoncés (l'appli mélange les deux images bouton par bouton)
if ID in('snes','3ds','nds') and (veut('abxy')):
    for e in '01':
        debut();R=86;sol(corps,[cercle(R)(0)]);creux_doux(cercle(R),11,corps,3.5,40)
        for l,(x,y,co) in ABXY.items():
            y/=K;m=mat('b'+l,co,.2,coat=.9,coatr=.04);dz=-9 if e=='1' else 0
            b=loft(l,cercle(29),[(0,-14)]+dome(29,4,6,bombe=-2.8,z=18)[1:],m);b.location=(x,y,dz)
            texte(l.upper(),26,mat('l'+l,'#ffffff' if l!='b' else '#4a2c00',.4),.35,.1,(x,y,15.7+dz))
            a=loft('an',cercle(32),[(0,-10),(0,-6.5),(1,-5.8),(2.2,-5.8),(2.9,-8),(2.95,-12)],noir,close=False);a.location=(x,y,0)
        rendre('abxy_'+e,196,190)
# ---- PSP : croix, rond, carré et triangle
def signe(l,m,z):
    P=[(0,z-1),(0,z+.8),(.5,z+1.3),(2.7,z+1.3),(3.2,z+.8),(3.2,z-1)]
    if l=='b':return [loft('x',capsule(19,1.7,a),[(0,z-1),(0,z+.8+e),(.5,z+1.3+e),(1.6,z+1.35+e)],m) for a,e in((math.pi/4,0),(-math.pi/4,.25))]
    if l=='a':return [loft('o',cercle(11.6),P,m,close=False)]
    if l=='y':return [loft('c',rect(20.5,20.5,1.6),P,m,close=False)]
    return [loft('t',lambda d:[(0,12.6-2*d),(-11.9+1.732*d,-8+d),(11.9-1.732*d,-8+d)],P,m,close=False,smooth=False)]
if ID=='psp' and veut('abxy'):
    for e in '01':
        debut();R=86;sol(corps,[cercle(R)(0)]);creux_doux(cercle(R),11,corps,3.5,40)
        for l,(x,y,_) in ABXY.items():
            y/=K;dz=-9 if e=='1' else 0
            b=loft(l,cercle(29),[(0,-14)]+dome(29,4,6,bombe=-2.8,z=18)[1:],mat('b'+l,'#1b1930',.2,coat=.9,coatr=.04));b.location=(x,y,dz)
            for o in signe(l,mat('l'+l,'#ffe9d6',.4),15.6):o.location=(x,y,dz)
            a=loft('an',cercle(32),[(0,-10),(0,-6.5),(1,-5.8),(2.2,-5.8),(2.9,-8),(2.95,-12)],noir,close=False);a.location=(x,y,0)
        rendre('abxy_'+e,196,190)
# ---- six boutons : même principe
if ID=='md' and veut('six'):
    for e in '01':
        debut();ct=capsule(46,60,math.radians(14.6));sol(corps,[[(x-3,y+6) for x,y in ct(0)]]);q=creux_doux(ct,11,corps,3.5,34);bpy.data.objects['cr'].location=(-3,6,0)
        for l,(x,y,r) in SIX.items():
            y/=K;gr=l in'abc';m=mat('b'+l,'#c8142a' if gr else '#4a4c5a',.2,coat=.9,coatr=.04);dz=-8 if e=='1' else 0;z=17 if gr else 13
            b=loft(l,cercle(r),[(0,-14)]+dome(r,4,5.5 if gr else 4,bombe=-2.4 if gr else -1.5,z=z)[1:],m);b.location=(x,y,dz)
            texte(l.upper(),23 if gr else 16,mat('l'+l,'#ffffff',.4),.35,.1,(x,y,z-(1.9 if gr else 1.1)+dz))
            a=loft('an',cercle(r+2.6),[(0,-10),(0,-6.5),(.9,-5.8),(1.8,-5.8),(2.4,-8),(2.45,-12)],noir,close=False);a.location=(x,y,0)
        rendre('six_'+e,184,170)
# ---- touches rectangulaires
def touche(nom,w,h,r,etats,dessin,m=None,capot=5,larg=20,haut=20):
    for e in etats:
        if not veut(f'{nom}_{e}'):continue
        debut();mm=m() if m else sombre
        if e=='2':mm=mat('on','#ffb400',.25,coat=.6)
        ct=rect(w+5,h/K+5,r+2.5);sol(corps,[ct(0)]);levre(ct,14,corps,2);loft('f',ct,[(0,-13),(.1,-13)],fond)
        G=bpy.data.objects.new('g',None);link(G)
        o=loft('t',rect(w,h/K,r),[(0,-13),(0,9-capot)]+arrondi(capot,8,9),mm);o.parent=G
        for q in dessin(e,9):q.parent=G
        G.location.z=-7.5 if e=='1' else (-3.5 if e=='2' else 0)
        rendre(f'{nom}_{e}',w+larg,h+haut)
def barres(e,z):return [setattr(o,'location',Vector((0,y,0))) or o for y in(7,0,-7) for o in [loft('b',rect(20,3.4,1.7),[(0,z-.5),(0,z+.5)]+arrondi(.8,4,z+1.3)[1:],mat('ic','#ffffff' if ID!='gbc' else '#e6fffc',.35))]]
def avance(e,z):
    m=mat('ic','#ffffff' if e!='2' else '#3a2600',.35);R=[]
    for x in(-8.5,3.5):
        o=loft('a',lambda d:[(12.5-2*d,0),(d,9-1.6*d),(d,-9+1.6*d)],[(0,z-.5),(0,z+.7),(.5,z+1.2)],m,smooth=False);o.location=(x-1,0,0);R.append(o)
    return R
touche('menu',46,42,13,'01',barres);touche('rapide',46,42,13,'012',avance)
bl=lambda t,s:lambda e,z:[texte(t,s,mat('ic','#ffffff',.35),.5,.12,(0,0,z+.2))]
if ID!='md' and ID!='sms':touche('l',88,42,16,'01',bl('L',23));touche('r',88,42,16,'01',bl('R',23))
if ID!='sms':touche('select',88,34,17,'01',lambda e,z:[texte('Mode' if ID=='md' else 'Select',17,mat('ic','#cfc8ee',.4),.4,.08,(0,0,z+.1))],lambda:caout,6)
touche('start',88,34,17,'01',lambda e,z:[texte('Pause' if ID=='sms' else 'Start',17,mat('ic','#cfc8ee',.4),.4,.08,(0,0,z+.1))],lambda:caout,6)
# ---- stick : le puits, puis la molette seule (l'appli la déplace sous le pouce)
if ID in('3ds','psp') and veut('puits'):
    debut();R=60;sol(corps,[cercle(R)(0)]);levre(cercle(R),17,corps,3);loft('f',cercle(R+3),[(0,-16.5),(.1,-16.5)],fond)
    loft('an',cercle(R-1),[(0,-9),(0,-6),(1,-5.2),(3,-5.2),(4,-7),(4.1,-16)],noir,close=False)
    rendre('puits',140,136)
if ID in('3ds','psp') and veut('molette'):
    debut(48,True);R=37
    loft('m',cercle(R),[(3,-12),(0,-2),(0,4)]+[(5*(1-math.cos(a)),4+5*math.sin(a)) for a in [math.pi/2*i/8 for i in range(1,9)]]+[(8,8.8),(10,7.4)]+[(10+(R-10.5)*t,7.4-2.6*math.sin(math.pi/2*t)) for t in [i/12 for i in range(1,13)]],noir)
    # crans du bord, pour l'accroche du pouce
    for i in range(24):
        a=math.pi*2*i/24;b=loft('c',cercle(1.1,12),dome(1.1,1,.4,n=5,z=10),rep);b.location=((R-5)*math.cos(a),(R-5)*math.sin(a),-.6)
    rendre('molette',96,96,z=0)
# ---- haut-parleur
if veut('grille'):
    debut();T=[]
    for i in range(4):
        f=capsule(44-i*3,3.6,math.radians(52));T.append((f,(-28+i*17,-(i*2.5))))
    sol(corps,[[(x+o[0],y+o[1]) for x,y in f(0)] for f,o in T])
    for f,o in T:
        a=loft('g',f,[(0,0),(.4,-.2),(.9,-.9),(1,-9)],corps,close=False);a.location=(o[0],o[1],0);b=loft('g',f,[(0,-8.9),(.5,-9)],fond);b.location=(o[0],o[1],0)
    rendre('grille',110,76)
# ---- coque (découpée en 9 morceaux par l'appli)
for n,ray,W,H in(('coque_v',(38,38,78,38),300,320),('coque_h',(42,42,42,42),300,260)):
    if veut(n):
        debut(48,True)
        e=11
        loft('co',rect(W-4,(H-4-26*math.sin(TILT))/K,ray,28),[(8,-44),(3,-40),(0,-34),(0,-17.2),(1.4,-16.8),(1.4,-15.6),(0,-15.2)]+[(d,z) for d,z in arrondi(e,16,0)],corps)
        rendre(n,W,H,z=-4)
# ---- vitre noire de l'écran
if veut('vitre'):
    debut(48);W,H=300,300;ray=(20,20,46,20);o=rect(W-24,(H-24)/K,ray,24);sol(corps,[o(0)])
    # gorge puis verre bombé sur son bord
    loft('go',o,[(0,0)]+[(3*math.sin(a),-3+3*math.cos(a)) for a in [math.pi/2*i/8 for i in range(1,9)]]+[(3.1,-7),(4.2,-7)],corps,close=False)
    loft('ve',lambda d:o(d+3.6),[(0,-8),(0,-1.5)]+[(q,z) for q,z in arrondi(3.2,10,1.6)],verre)
    rendre('vitre',W,H)
if veut('trou'):
    debut(48,True);o=rect(160,120/K,6);sol(verre,[o(0)],400,400)
    loft('tr',o,[(0,0)]+[(1.6*math.sin(a),-1.6+1.6*math.cos(a)) for a in [math.pi/2*i/6 for i in range(1,7)]]+[(1.7,-6)],verre,close=False)
    rendre('trou',200,160)
if veut('plaque'):
    debut(48);sol(verre,(),600,200)
    gr=mat('g1','#8d99cc',.3,metal=.6);cl=mat('g2','#c3ccf2',.28,metal=.5);ro=mat('g3','#f2c3d8',.4)
    X=-84
    for s in(-1,1):
        a=loft('o',cercle(6),dome(6,2,1.4,bombe=0,z=2.2),gr);a.location=(X+s*9.5,6,0);a=loft('o',cercle(3.6),dome(3.6,1,.6,bombe=0,z=2.9),ro);a.location=(X+s*9.5,6,0)
    a=loft('t',lambda d:[(x*1.08,y) for x,y in cercle(11)(d)],[(0,0),(0,1.5)]+[(11*(1-math.cos(math.pi/2*t)),1.5+4*math.sin(math.pi/2*t)) for t in [i/12 for i in range(1,12)]],cl);a.location=(X,0,0)
    for s in(-1,1):
        a=loft('y',cercle(1.8),dome(1.8,2,.6,z=6),noir);a.location=(X+s*5.4,1.6,0)
    a=loft('n',rect(5.4,8.4,2.7),[(0,3),(0,5.8)]+arrondi(1.6,5,7.4),noir);a.location=(X,-2,0)
    texte(c['nom'],17,metal,.7,.12,(-64,0,.6),'LEFT',space=1.02)
    rendre('plaque',216,40,cx=4,cy=1)
if veut('diode'):
    debut(64);sol(verre,(),200,200);loft('d',cercle(6.5),[(0,0),(0,1.2),(.8,1.8),(1.8,1.8),(2.2,.6)],metal,close=False);loft('r',cercle(4.4),dome(4.4,1,3,z=2.4),mat('led','#ff1020',.3,emis=2.2))
    rendre('diode',40,38)

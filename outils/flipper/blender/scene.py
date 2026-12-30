import bpy,math,random,json,sys,os
from mathutils import Vector,Matrix
import warnings;warnings.filterwarnings('ignore')
random.seed(3);D='/home/claude/fr/';geo=json.load(open(D+'geo.json'))
MODE=sys.argv[1];Q=float(sys.argv[2]) if len(sys.argv)>2 else .3;SPP=int(sys.argv[3]) if len(sys.argv)>3 else 24
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;col=sc.collection
X=lambda x:x/50;Y=lambda y:(1000-y)/50;P=lambda q,z=0:(q[0]/50,(1000-q[1])/50,z)
tag={}
def bsdf(m):return next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
def mat(n,c,rough=.4,metal=0,emit=0,coat=0,alpha=1,sss=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=bsdf(m);i=b.inputs;i['Base Color'].default_value=(*c,1);i['Roughness'].default_value=rough;i['Metallic'].default_value=metal;i['Coat Weight'].default_value=coat;i['Alpha'].default_value=alpha
    if sss:i['Subsurface Weight'].default_value=sss;i['Subsurface Radius'].default_value=(.3,.2,.1)
    if emit:i['Emission Color'].default_value=(*c,1);i['Emission Strength'].default_value=emit
    return m
def hx(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)];return tuple(((a+.055)/1.055)**2.4 if a>.04 else a/12.92 for a in v)
def noisy(m,a,b,scale,stretch=(1,1,1),bump=.0):
    nt=m.node_tree;n=nt.nodes.new;t=n('ShaderNodeTexNoise');mp=n('ShaderNodeMapping');tc=n('ShaderNodeTexCoord');cr=n('ShaderNodeValToRGB');mp.inputs['Scale'].default_value=stretch;t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=8;cr.color_ramp.elements[0].position=.36;cr.color_ramp.elements[1].position=.66;cr.color_ramp.elements[0].color=(*a,1);cr.color_ramp.elements[1].color=(*b,1);nt.links.new(tc.outputs['Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],t.inputs['Vector']);nt.links.new(t.outputs[0],cr.inputs[0]);nt.links.new(cr.outputs[0],bsdf(m).inputs['Base Color'])
    if bump:bp=n('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.1;nt.links.new(t.outputs[0],bp.inputs['Height']);nt.links.new(bp.outputs[0],bsdf(m).inputs['Normal'])
    return m
CH=mat('chrome',(.92,.94,.97),.1,1);STEEL=mat('acier',(.6,.64,.7),.25,1);GOLD=mat('or',(1,.62,.16),.2,1)
WOOD=noisy(mat('bois',(.2,.07,.03),.3,coat=.7),(.05,.013,.005),(.2,.065,.02),3,(3,.3,3));RUB=mat('caoutchouc',(.9,.88,.82),.55)
WHITE=mat('blanc',(.9,.9,.92),.25,coat=.6);BLACK=mat('noir',(.008,.008,.01),.4);PINK=mat('rose',hx('#ff2f95'),.22,coat=.7);RED=mat('rouge',hx('#f01828'),.2,coat=.8);YEL=mat('jaune',hx('#ffb000'),.22,coat=.7);BLUE=mat('bleu',hx('#1590ff'),.2,coat=.8)
ROCK=noisy(mat('roche',(.2,.2,.2),.85),(.035,.06,.05),(.2,.27,.17),4.5,(1,1,1),.9);BARK=noisy(mat('ecorce',(.1,.05,.02),.9),(.05,.02,.008),(.26,.12,.045),3,(1,1,.35),.9);HEART=noisy(mat('coeur',(.5,.3,.1),.7),(.5,.27,.1),(.72,.45,.2),5)
CROC=noisy(mat('croco',(.1,.4,.1),.38,coat=.35),hx('#1f7d2c'),hx('#5cc23c'),2.6,(1,1,1),.35);CROCB=mat('ventre',hx('#d9dd7a'),.45,coat=.2);MOUTH=mat('gueule',hx('#c2122e'),.35,coat=.5);TOOTH=mat('dent',(.95,.92,.8),.25,coat=.5)
LEAF=[mat('f1',hx('#2f9e4a'),.4,coat=.3),mat('f2',hx('#63c23f'),.4,coat=.3),mat('f3',hx('#157048'),.45,coat=.2)];FUR=mat('poil',hx('#b9b4cc'),.8);FURL=mat('poilclair',hx('#eceaf6'),.85);SUIT=mat('combi',hx('#17275c'),.45,coat=.2)
PLA={'liane':mat('pl1',hx('#8d4dff'),.05,coat=1,alpha=.34),'cascade':mat('pl2',hx('#ff8a10'),.05,coat=1,alpha=.34)}
def link(o,m,smooth=True):
    if o.name not in col.objects:col.objects.link(o)
    o.data.materials.append(m)
    if smooth and hasattr(o.data,'polygons'):
        for p in o.data.polygons:p.use_smooth=True
    return o
def bev(o,w=.04,s=3):
    b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=s;b.limit_method='ANGLE';return o
def mesh(n,v,f,m,smooth=False):
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.update();return link(bpy.data.objects.new(n,me),m,smooth)
def prism(q,z0,z1,m,b=.04):
    a=sum(q[i][0]*q[(i+1)%len(q)][1]-q[(i+1)%len(q)][0]*q[i][1] for i in range(len(q)))
    if a>0:q=q[::-1]
    n=len(q);v=[P(p,z0) for p in q]+[P(p,z1) for p in q];o=mesh('p',v,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m);return bev(o,b) if b else o
def lathe(x,y,prof,m,n=56):
    v=[(X(x)+r*math.cos(i*2*math.pi/n),Y(y)+r*math.sin(i*2*math.pi/n),z) for r,z in prof for i in range(n)];k=len(prof);f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(k-1) for i in range(n)]+[tuple(range((k-1)*n,k*n))];o=mesh('l',v,f,m,True);es=o.modifiers.new('e','EDGE_SPLIT');es.split_angle=.7;return o
def sph(loc,r,m,sc_=(1,1,1),seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=r,location=loc);o=bpy.context.object;o.scale=sc_;return link(o,m)
def tube(pts,r,m,cyc=False):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;c.use_fill_caps=True;s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts):p.co=(*q,1)
    s.use_cyclic_u=cyc;s.use_smooth=True;o=bpy.data.objects.new('c',c);col.objects.link(o);c.materials.append(m);return o
def rail(q,h=.42):tube([P(p,.13) for p in q],.05,STEEL);tube([P(p,h) for p in q],.065,CH)
def text(t,x,y,z,s,m,rot=0,rx=0,ext=.01):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.size=s;c.align_x='CENTER';c.align_y='CENTER';c.extrude=ext;c.offset=.012;o=bpy.data.objects.new('t',c);col.objects.link(o);o.location=(X(x),Y(y),z);o.rotation_euler=(rx,0,rot);c.materials.append(m);return o
# ---------------- plateau et caisse
me=bpy.data.meshes.new('pf');me.from_pydata([(0,0,0),(10,0,0),(10,20,0),(0,20,0)],[],[(0,1,2,3)]);uv=me.uv_layers.new()
for l,c in zip(uv.data,[(0,0),(1,0),(1,1),(0,1)]):l.uv=c
pm=mat('plateau',(1,1,1),.32,coat=.45);t=pm.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(D+'art.png');bsdf(pm).inputs['Coat Roughness'].default_value=.1;pm.node_tree.links.new(t.outputs[0],bsdf(pm).inputs['Base Color']);link(bpy.data.objects.new('pf',me),pm,False)
def box(x0,x1,y0,y1,z0,z1,m,b=.08):return prism([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],z0,z1,m,b)
box(-34,6,-40,1010,-.6,1.5,WOOD);box(494,534,-40,1010,-.6,1.5,WOOD);box(-34,534,-44,4,-.6,1.5,WOOD);box(-34,534,1000,1045,-.6,1.2,WOOD)
for x in(7,493):tube([P((x,0),1.52),P((x,1000),1.52)],.06,CH)
# coins du haut (hors de l'arc) : pierre
arc=geo['arc'];h=len(arc)//2
prism([(6,4)]+[(6,262)]+[p for p in arc[:h+1]],0,.75,ROCK,.05);prism([p for p in arc[h:]]+[(494,262),(494,4)],0,.75,ROCK,.05)
rail([(10,1000),(10,665),(44,640),(44,575),(10,540),(10,262)]+arc[1:]+[(490,1000)]);rail([(454,1000),(454,665),(420,640),(420,575),(455,540),(455,252),(462,252),(462,1000)])
prism([(6,540),(10,540),(44,575),(44,640),(10,665),(6,665)],0,.5,ROCK,.03);prism([(455,540),(420,575),(420,640),(454,665),(461,665),(461,540)],0,.5,ROCK,.03)
rail([(146,26),(178,80)]);
for g in geo['guides']:rail(g)
for x in(178,223,268,313):
    prism([(x-4,76),(x+4,76),(x+4,118),(x-4,118)],0,.55,YEL,.05);lathe(x,76,[(.12,0),(.12,.62),(.05,.68)],CH);lathe(x,118,[(.12,0),(.12,.62),(.05,.68)],CH)
# ---------------- lampes
ON=MODE in('on',)or MODE.endswith('_on')
for L in geo['lamps']:
    x,y,r=L['x'],L['y'],L['r'];c=hx(L['c']);m=mat('lp',c,.25,coat=.8,emit=(1.25 if ON else 0));
    if not ON:bsdf(m).inputs['Base Color'].default_value=(*[v*.34+.015 for v in c],1)
    a=L['a'];rt=lambda u,v:(x+u*math.cos(a)-v*math.sin(a),y+u*math.sin(a)+v*math.cos(a))
    q=[(x+r*math.cos(i*math.pi/16),y+r*math.sin(i*math.pi/16)) for i in range(32)] if L['s']=='o' else [rt(u*r,v*r) for u,v in((0,-1.35),(1.1,.1),(.5,.1),(.5,1.1),(-.5,1.1),(-.5,.1),(-1.1,.1))]
    prism(q,0,.018,m,0);tube([P(p,.018) for p in q],.022,WHITE,True)
    if L['t']:text(L['t'],x,y,.022,r/50*(1.5 if len(L['t'])==1 else .92),BLACK if L['c'] in('#ffc400','#ff3fa8') else WHITE)
# ---------------- structure de pierre
lanes={l['id']:l['q'] for l in geo['lanes']}
face=[(56,486),(56,345),(232,286),(408,345),(408,486)]
for i in['arbre','cascade','croco','grotte','liane']:a,b,c,d=lanes[i];face+=[d,c,b,a]
prism(face,0,.62,ROCK,.06);tube([P(p,.66) for p in[(56,486),(56,345),(232,286),(408,345),(408,486)]],.06,CH)
def rock(x,y,z,r):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=r,location=(X(x),Y(y),z));o=bpy.context.object;s=random.uniform(0,99)
    for v in o.data.vertices:
        from mathutils import noise
        k=1+.32*noise.noise(v.co*2.1/r*.6+Vector((s,0,0)));v.co*=k
    o.scale=(1,1,.75);link(o,ROCK,False)
for x,y,r in[(80,362,.42),(120,350,.4),(150,344,.42),(186,330,.36),(276,330,.34),(314,344,.42),(352,350,.36),(386,366,.44),(128,430,.17),(188,418,.17),(277,418,.17),(338,432,.17)]:rock(x,y,.6,r)
def leaf3(x,y,z,L,a,up,m,w=.2):
    n=9;v=[];f=[]
    for i in range(n+1):
        u=i/n;ww=L*w*math.sin(math.pi*min(1,u*.93+.07))**.8;d=u*L;hh=z+math.sin(u*2.3)*up*L
        for k in(-1,0,1):v.append((X(x)+d*math.cos(a)-k*ww*math.sin(a),Y(y)+d*math.sin(a)+k*ww*math.cos(a),hh+abs(k)*ww*.4))
    for i in range(n):
        for k in(0,1):f.append((i*3+k,i*3+k+1,i*3+k+4,i*3+k+3))
    o=mesh('f',v,f,m,True);o.modifiers.new('s','SOLIDIFY').thickness=.012
def plant(x,y,z,n,L,up=(.25,.6)):
    for i in range(n):leaf3(x,y,z,L*random.uniform(.7,1.1),i*6.28/n+random.uniform(-.3,.3),random.uniform(*up),random.choice(LEAF))
for x,y,z,n,L in[(66,350,.65,8,.62),(398,350,.65,8,.62),(160,322,.75,7,.5),(306,322,.75,7,.5),(20,24,.75,10,1.7),(480,24,.75,10,1.7),(24,120,.75,7,1.0),(478,120,.75,7,1.0),(250,10,1.0,8,.8)]:plant(x,y,z,n,L)
# ---------------- couloirs : couleurs et trous
for id,c in(('grotte','#1f8fff'),('arbre','#38d430')):
    x,y=geo['hole'][id];lathe(x,y,[(.42,.0),(.42,.05),(.34,.06),(.3,.03)],GOLD);lathe(x,y,[(.3,0),(.3,.035)],BLACK)
for i,l in lanes.items():rail([l[0],l[1]],.5);rail([l[3],l[2]],.5)
# arche de la grotte
x,y=geo['hole']['grotte'];cv=[(X(x)+.62*math.cos(a),Y(y-10)+.0,.15+.95*math.sin(a)) for a in[i*math.pi/14 for i in range(15)]];tube(cv,.2,ROCK)
# souche de l'arbre creux
def stump(x,y,R,hh):
    n=72;rings=[(0,1.25),(.25,1.02),(.7,.92),(1,.95)];v=[]
    for z,r in rings:
        for i in range(n):a=i*2*math.pi/n;q=R*r*(1+.05*math.sin(a*9)+.03*math.sin(a*23+1)+(.12*math.sin(a*5)**2 if z==0 else 0));v.append((X(x)+q*math.cos(a),Y(y)+q*math.sin(a),z*hh))
    f=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(3) for i in range(n)];mesh('s',v,f,BARK,True);lathe(x,y,[(R*.93,hh-.02),(R*.9,hh),(R*.6,hh+.01)],HEART)
stump(401,402,.55,1.5);plant(401,418,1.35,6,.5)
# koala assis sur la souche
def koala(x,y,z,s):
    C=lambda a,b,c:(X(x)+a*s,Y(y)+b*s,z+c*s)
    sph(C(0,.1,.45),.5*s,SUIT,(1,.85,1.05));sph(C(0,0,1.25),.56*s,FUR,(1.08,.92,.95))
    for k in(-1,1):
        sph(C(k*.62,.12,1.62),.34*s,FUR,(1,.5,1));sph(C(k*.62,-.02,1.62),.22*s,FURL,(1,.5,1))
        for j in range(7):a=-.6+j*.32;q=C(k*(.62+.3*math.cos(a)),.1,1.62+.3*math.sin(a+.5));bpy.ops.mesh.primitive_cone_add(vertices=10,radius1=.12*s,depth=.36*s,location=q,rotation=(0,k*(math.pi/2-a-.4),0));link(bpy.context.object,FURL)
        sph(C(k*.22,-.46,1.36),.105*s,BLACK);sph(C(k*.22+.035,-.555,1.4),.035*s,WHITE);sph(C(k*.46,-.22,.6),.17*s,FUR,(1,1,1.5));sph(C(k*.28,-.4,.08),.2*s,FUR,(1,1.3,.8));sph(C(k*.3,-.4,1.1),.12*s,mat('joue',hx('#ffb3c8'),.8),(1,.5,.7))
    sph(C(0,-.55,1.2),.17*s,BLACK,(.8,.7,1.25));bpy.ops.mesh.primitive_torus_add(location=C(0,.02,.84),major_radius=.36*s,minor_radius=.07*s);link(bpy.context.object,YEL)
koala(401,404,1.5,.62)
# ---------------- crocodile
OPEN={'croc1':.35,'croc2':.75,'croc3':1.0}.get(MODE.replace('_on',''),0) if not MODE.startswith('open') else 1.0
def loft(sec,m,mtx,n=28):
    v=[];
    for(yy_,w,h,z,fl) in sec:
        for i in range(n):
            a=i*2*math.pi/n;ca,sa=math.cos(a),math.sin(a);e=.75;v.append(mtx@Vector((w*abs(ca)**e*(1 if ca>0 else -1),yy_,z+(h*abs(sa)**e if sa>0 else -fl*abs(sa)**e))))
    k=len(sec);f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(k-1) for i in range(n)]+[tuple(range(n))[::-1],tuple(range((k-1)*n,k*n))];o=mesh('lo',[tuple(q) for q in v],f,m,True);s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=2;return o
cx=X(232);yb=Y(318);HIT=MODE.startswith('hit')
hinge=Vector((cx,yb-.15,.42));Mu=Matrix.Translation(hinge)@Matrix.Rotation(-OPEN*.95,4,'X')@Matrix.Translation((0,0,.05 if not HIT else .16));Ml=Matrix.Translation((cx,yb-.15,.3))
up=[(.75,.34,.3,.1,.1),(.55,.62,.5,.1,.16),(.15,.74,.62,.1,.2),(-.3,.7,.5,.08,.2),(-.75,.56,.32,.06,.18),(-1.3,.5,.27,.05,.16),(-1.75,.52,.34,.06,.16),(-2.05,.44,.32,.07,.16),(-2.2,.24,.2,.06,.1)]
loft(up,CROC,Mu);T=lambda a,b,c:tuple(Mu@Vector((a,b,c)));TL=lambda a,b,c:tuple(Ml@Vector((a,b,c)))
if OPEN>0:
    lo=[(.6,.5,.02,-.02,.25),(-.3,.66,.02,-.02,.26),(-1.0,.5,.02,-.02,.24),(-1.7,.48,.02,-.02,.22),(-2.05,.36,.02,-.02,.16)];loft(lo,CROCB,Ml);loft([(.4,.38,.05,.02,.02),(-.4,.5,.06,.02,.02),(-1.0,.37,.06,.02,.02),(-1.8,.33,.05,.02,.02)],MOUTH,Ml);sph(TL(0,-.9,.05),.26,mat('langue',hx('#ff6f8d'),.4,coat=.6),(1,2.6,.35));lathe(232,geo['hole']['croco'][1],[(.36,.36),(.36,.42),(.3,.4)],BLACK)
    loft([(.3,.5,.0,-.02,.05),(-1.0,.42,.0,-.05,.05),(-2.0,.36,.0,-.05,.05)],MOUTH,Mu)
EYE=mat('oeil',(1,.75,.05) if not HIT else (1,.12,.02),.12,coat=1,emit=.9 if ON or HIT else .15)
for k in(-1,1):
    sph(T(k*.42,.12,.62),.27,CROC);sph(T(k*.44,-.02,.69),.2,EYE);sph(T(k*.45,-.17,.72),.1,BLACK,(.42,.6,1.25));sph(T(k*.4,-.2,.79),.035,WHITE);sph(T(k*.2,-1.98,.36),.11,CROC);sph(T(k*.2,-2.06,.41),.05,BLACK)
    for i in range(7):
        yy_=-.55-i*.24;w=[.6,.55,.52,.5,.51,.5,.42][i];bpy.ops.mesh.primitive_cone_add(vertices=12,radius1=.075,depth=.25 if i%2 else .19,location=T(k*w*.93,yy_,-.14),rotation=(math.pi-OPEN*.95,0,0));link(bpy.context.object,TOOTH)
        if OPEN>0:bpy.ops.mesh.primitive_cone_add(vertices=12,radius1=.065,depth=.2,location=TL(k*(w-.1),yy_-.05,.08));link(bpy.context.object,TOOTH)
    for i in range(4):bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=.09,depth=.17,location=T(k*.13,.45-i*.32,.62-(i>1)*(i-1)*.13),rotation=(-OPEN*.95,0,0));link(bpy.context.object,LEAF[2])
for i in(-1,0,1):bpy.ops.mesh.primitive_cone_add(vertices=12,radius1=.07,depth=.22,location=T(i*.18,-2.12,-.1),rotation=(math.pi-OPEN*.95,0,0));link(bpy.context.object,TOOTH)
# ---------------- champignons
def spots(x,y,R,z):
    for a,d,r in((.3,.0,.3),(0,.62,.18),(1.25,.62,.2),(2.5,.62,.18),(3.77,.62,.2),(5.02,.62,.18)):
        px,py=X(x)+d*R*math.cos(a),Y(y)+d*R*math.sin(a);zz=z+.36*math.sqrt(max(0,1-d*d));sph((px,py,zz-.02),r*R,WHITE,(1,1,.22))
for i,u in enumerate(geo['bump']):
    c=['#ff2836','#ffb400','#1fa2ff'][i];x,y=u['x'],u['y'];lathe(x,y,[(.74,0),(.74,.07),(.66,.1)],WHITE);bm=mat('corps',hx(c),.3,emit=1.8 if ON else .12);lathe(x,y,[(.44,.1),(.4,.35),(.42,.6)],bm)
    bpy.ops.mesh.primitive_torus_add(location=(X(x),Y(y),.3),major_radius=.56,minor_radius=.045);link(bpy.context.object,CH)
    cm=mat('chapeau',hx(c),.18,coat=1,emit=.55 if ON else 0);prof=[(.5,.6),(.62,.62)]+[(.62*math.cos(a),.66+.38*math.sin(a)) for a in[j*math.pi/2/10 for j in range(10)]]+[(.02,1.04)];lathe(x,y,prof,cm);spots(x,y,.62,.68)
# ---------------- cibles, poteaux, lance-balles
for i,t_ in enumerate(geo['targets']):
    x,y=t_['x'],t_['y'];s=1 if i<2 else -1;prism([(x-3,y-12),(x+3,y-12),(x+3,y+12),(x-3,y+12)],.08,.62,PINK,.04);sph((X(x+s*3.4),Y(y),.36),.13,WHITE,(.35,1,1))
for p in geo['posts']:lathe(p['x'],p['y'],[(p['r']/50+.03,0),(p['r']/50+.03,.1),(p['r']/50-.01,.12),(p['r']/50-.01,.5),(p['r']/50+.03,.52),(p['r']/50+.03,.6),(.02,.66)],PINK if p['r']<5 else CH)
for i,s in enumerate(geo['slings']):
    cxy=(sum(p[0] for p in s)/3,sum(p[1] for p in s)/3);q=[(cxy[0]+(p[0]-cxy[0])*1.12,cxy[1]+(p[1]-cxy[1])*1.06) for p in s];prism(s,0,.06,mat('slb',hx('#ff2f95'),.3,emit=1.0 if ON else .0),.01);prism(q,.56,.62,mat('slp',hx('#ff3f9f'),.12,coat=1),.02);tube([P(p,.625) for p in q],.025,GOLD,True);tube([P(p,.33) for p in s],.075,RUB,True)
    text('★',cxy[0]+(-3 if i==0 else 3),cxy[1]-4,.63,.62,YEL)
# ---------------- rampes
rampo=[]
def ramp(id,m):
    before=set(col.objects);pt=geo['ramp'][id];top=geo['rtop'][id];Ln=pt[-1][2];Z=[]
    for x,y,s in pt:
        z=1.55*min(1,s/(top*.95)) if s<top else 1.55-(.85)*((s-top)/(Ln-top));Z.append(.04+z)
    V=[];l1=[];l2=[];n=len(pt);w=.27;prof=[(-w,.26),(-w,.05),(-w*.75,0),(w*.75,0),(w,.05),(w,.26)]
    for i,(x,y,s) in enumerate(pt):
        a=pt[max(0,i-1)];b=pt[min(n-1,i+1)];d=Vector(((b[0]-a[0]),-(b[1]-a[1]),0)).normalized();r=Vector((d.y,-d.x,0));c=Vector((X(x),Y(y),Z[i]))
        V+=[tuple(c+r*u+Vector((0,0,h_))) for u,h_ in prof];l1.append(tuple(c-r*w+Vector((0,0,.27))));l2.append(tuple(c+r*w+Vector((0,0,.27))))
        if i%26==13 and Z[i]>.7:
            for u in(-w-.02,w+.02):e=c+r*u;tube([(e.x,e.y,0),(e.x,e.y,Z[i]+.2)],.03,CH)
    k=6;mesh('r',V,[(i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j) for i in range(n-1) for j in range(k-1)],m,True);tube(l1,.036,CH);tube(l2,.036,CH)
    rampo.extend(o for o in col.objects if o not in before)
ramp('liane',PLA['liane']);ramp('cascade',PLA['cascade'])
b4=set(col.objects)
def sign(t,x,y,z,m,w):
    prism([(x-w,y-1.5),(x+w,y-1.5),(x+w,y+1.5),(x-w,y+1.5)],z-.17,z+.17,m,.03);text(t,x,y+2.2,z,.25,WHITE,0,math.pi/2*.8,.012)
sign('LIANE',84,470,1.05,mat('pan1',hx('#6a28e0'),.25,coat=.8),25);sign('CASCADE',314,436,1.05,mat('pan2',hx('#e06a00'),.25,coat=.8),32);sign('GROTTE',152,388,1.32,mat('pan3',hx('#0c62c8'),.25,coat=.8),30);sign('ARBRE',368,440,1.0,mat('pan4',hx('#1f8a2c'),.25,coat=.8),24)
signs=[o for o in col.objects if o not in b4]
# ---------------- bas : tablier, lanceur, batteurs
AP=mat('tablier',hx('#2a1468'),.3,coat=.9);prism([(12,1000),(12,945),(60,930),(150,915),(196,1000)],.0,.5,AP,.05);prism([(452,1000),(452,945),(404,930),(314,915),(268,1000)],.0,.5,AP,.05)
text('KOALARCADE',92,970,.52,.33,YEL);text('KOALA JUNGLE',372,970,.52,.3,YEL)
F=geo['F'];fi={f'flip{i}':i/6 for i in range(7)}.get(MODE.replace('_on',''),0)
for f in F:
    a=f['rest']+(f['up']-f['rest'])*fi;ca,sa=math.cos(a),math.sin(a)
    def out(r1,r2,n=16):
        o=[]
        for i in range(n+1):t_=a+math.pi/2+math.pi*i/n;o.append((f['x']+r1*math.cos(t_),f['y']+r1*math.sin(t_)))
        for i in range(n+1):t_=a-math.pi/2+math.pi*i/n;o.append((f['x']+76*ca+r2*math.cos(t_),f['y']+76*sa+r2*math.sin(t_)))
        return o
    prism(out(9,5),.08,.56,WHITE,.05);tube([P(p,.3) for p in out(10,6)],.085,PINK,True);lathe(f['x'],f['y'],[(.13,.5),(.13,.62),(.04,.66)],GOLD)
pl={f'plun{i}':i/5 for i in range(6)}.get(MODE.replace('_on',''),0);py=954+pl*26
lathe(476,py+3,[(.2,.0),(.2,.45)],CH);n=int(90);tube([(X(476)+.17*math.cos(i*.55),Y(py+8+(1000-py-8)*i/n),.24+.17*math.sin(i*.55)) for i in range(n+1)],.025,STEEL)
sp={f'spin{i}':i/8 for i in range(8)}.get(MODE.replace('_on',''),0);bpy.ops.mesh.primitive_cube_add(size=1,location=(X(33),Y(455),.42));o=bpy.context.object;o.scale=(.78,.03,.5);o.rotation_euler=(sp*math.pi,0,0);link(o,YEL if sp<.5 else RED,False);bev(o,.02);tube([(X(12),Y(455),.42),(X(55),Y(455),.42)],.03,CH)
# ---------------- lumière et caméra
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');bg.inputs[0].default_value=(.16,.2,.36,1);bg.inputs[1].default_value=.42
def area(x,y,z,sx,sy,e,c,tx,ty):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=c;o=bpy.data.objects.new('a',l);col.objects.link(o);o.location=(x,y,z);o.rotation_euler=(Vector((tx,ty,0))-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler()
k=.62 if ON else 1;area(-5,13,11,3,9,1150*k,(1,.9,.76),5,11);area(14,8,11,3,10,850*k,(.74,.86,1),5,9);area(5,23,14,10,2,420*k,(1,.82,.92),5,12);area(5,-5,9,9,2,260*k,(.9,.85,1),5,5)
if ON:
    for x,y,z,e,c in((245,195,1.6,120,(1,.55,.2)),(100,860,.9,30,(1,.3,.7)),(364,860,.9,30,(1,.3,.7)),(232,400,2.4,60,(1,.35,.3))):
        l=bpy.data.lights.new('p','POINT');l.energy=e;l.color=c;l.shadow_soft_size=.4;o=bpy.data.objects.new('p',l);col.objects.link(o);o.location=(X(x),Y(y),z)
RW,RH=1000,1740;cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);col.objects.link(co);sc.camera=co;co.location=(5,-14.5,33);tgt=Vector((5,9.5,0));co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler();cam.sensor_fit='HORIZONTAL';cam.lens=126;cam.clip_end=200
r=sc.render;r.resolution_x=RW;r.resolution_y=RH;r.resolution_percentage=int(Q*100);bpy.context.view_layer.update()
Pm=co.calc_matrix_camera(bpy.context.evaluated_depsgraph_get(),x=RW,y=RH)@co.matrix_world.inverted()
def pj(x,y,z):
    v=Pm@Vector((X(x),Y(y),z,1));return((v.x/v.w+1)/2*RW,(1-v.y/v.w)/2*RH,v.w)
if MODE=='base':
    # matrice : unités du jeu -> pixels
    S_=Matrix(((1/50,0,0,0),(0,-1/50,0,20),(0,0,1/50,0),(0,0,0,1)));M=Pm@S_;json.dump({'W':RW,'H':RH,'m':[list(q) for q in M]},open(D+'cam.json','w'))
print('coins',[tuple(round(c) for c in pj(*q)[:2]) for q in((0,0,0),(500,0,0),(0,1000,0),(500,1000,0))])
r.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=SPP;c.use_denoising=True;c.max_bounces=6;c.transparent_max_bounces=10;c.sample_clamp_indirect=3;sc.view_settings.view_transform='Filmic';sc.view_settings.look='High Contrast';sc.view_settings.exposure=.18
def crop(pts,z1=1.2,pad=6):
    q=[pj(x,y,z) for x,y in pts for z in(0,z1)];x0=max(0,min(a[0] for a in q)-pad);x1=min(RW,max(a[0] for a in q)+pad);y0=max(0,min(a[1] for a in q)-pad);y1=min(RH,max(a[1] for a in q)+pad)
    x0,x1,y0,y1=[int(v//10*10) for v in(x0,x1+9,y0,y1+9)];r.use_border=True;r.use_crop_to_border=True;r.border_min_x=x0/RW;r.border_max_x=x1/RW;r.border_min_y=1-y1/RH;r.border_max_y=1-y0/RH
    cr=json.load(open(D+'crops.json')) if os.path.exists(D+'crops.json') else {};cr[MODE]=[x0,y0,x1-x0,y1-y0];json.dump(cr,open(D+'crops.json','w'))
M0=MODE.replace('_on','')
if M0[:4]=='flip':crop([(120,835),(344,835),(120,925),(344,925)],.6)
if M0[:4]in('croc','open')or M0=='hit':crop([(180,300),(284,300),(180,430),(284,430)],2.3 if M0!='hit' else 1.6)
if M0[:4]=='plun':crop([(464,925),(488,925),(464,1000),(488,1000)],.5,1)
if M0[:4]=='spin':crop([(12,440),(55,440),(12,470),(55,470)],.75,2)
if M0!='ramp':
    for o in rampo:o.hide_render=True
if M0=='ramp':
    r.film_transparent=True;r.image_settings.color_mode='RGBA'
    for o in col.objects:
        if o.type in('MESH','CURVE','FONT') and o not in rampo and o not in signs:o.visible_camera=False
else:
    for o in signs:o.hide_render=True
if MODE in('depth','depth_open'):
    sc.view_layers[0].use_pass_z=True;c.samples=1;c.use_denoising=False;r.image_settings.file_format='OPEN_EXR_MULTILAYER' if False else 'OPEN_EXR';dm=bpy.data.materials.new('dp');dm.use_nodes=True;nt=dm.node_tree;nt.nodes.clear();cd=nt.nodes.new('ShaderNodeCameraData');em=nt.nodes.new('ShaderNodeEmission');ou=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(cd.outputs['View Z Depth'],em.inputs[1]);nt.links.new(em.outputs[0],ou.inputs[0]);sc.view_layers[0].material_override=dm;sc.view_settings.view_transform='Raw';r.image_settings.color_depth='32'
r.filepath=D+'out/'+MODE+('' if MODE.startswith('depth') else '.png');bpy.ops.render.render(write_still=True)

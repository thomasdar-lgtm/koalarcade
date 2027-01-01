import sys,json,math,random,os
MODE=sys.argv[1];Q=float(sys.argv[2]);SPP=int(sys.argv[3])
exec(open('/home/claude/b3/outils.py').read())
import warnings;warnings.filterwarnings('ignore')
random.seed(5);D='/home/claude/b3/';bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;col=sc.collection
X=lambda x:x;Y=lambda y:y;P=lambda q,z=0:(q[0],q[1],z)
ON=MODE in('on','hero');T=json.load(open('/tmp/vp/shared-assets/tables/table7.json'));f=float
CH=mat('chrome',(.92,.94,.97),.1,1);STEEL=mat('acier',(.55,.6,.7),.28,1);GOLD=mat('or',(1,.62,.16),.2,1);WHITE=mat('blanc',(.85,.87,.92),.25,coat=.6);BLACK=mat('noir',(.01,.01,.016),.35);RUB=mat('caoutchouc',(.85,.83,.8),.55)
PINK=mat('rose',hx('#ff2f95'),.22,coat=.7);YEL=mat('jaune',hx('#ffb000'),.22,coat=.7);BLUE=mat('bleu',hx('#1b6fff'),.2,coat=.8);RED=mat('rouge',hx('#f01828'),.2,coat=.8)
FUR=mat('poil',hx('#b9b4cc'),.8);FURL=mat('poilclair',hx('#eceaf6'),.85);SUIT=mat('combi',hx('#f4f4fb'),.4,coat=.3)
HULL=noisy(mat('coque',(.1,.12,.25),.38,.55,coat=.3),hx('#2b3568'),hx('#5363a8'),2.2);DARK=noisy(mat('chassis',(.02,.025,.06),.45,.3),hx('#0c1030'),hx('#1b2250'),1.5)
LED=lambda n,h,e:mat(n,hx(h),.3,emit=e)
CYAN=LED('neon',"#4fc3ff",0.9);VIO=LED('neonv','#b070ff',0.84);ORA=LED('neono','#ffb040',0.84)
def glass(n,h,a):
    m=mat(n,hx(h),.04,coat=1,alpha=a);return m
# --- géométrie
def arc(e,n=None):
    rx=f(e.get('radius',e.get('xradius',1)));ry=f(e.get('radius',e.get('yradius',1)));a,b=f(e['minangle']),f(e['maxangle']);n=n or max(8,int(abs(b-a)/3.5));cx,cy=map(f,e['center'])
    return[(cx+rx*math.cos(math.radians(a+(b-a)*i/n)),cy+ry*math.sin(math.radians(a+(b-a)*i/n))) for i in range(n+1)]
def strip(p,w,z0,z1,m,b=.03):
    L=[];R=[]
    for i,q in enumerate(p):
        a=p[max(0,i-1)];c=p[min(len(p)-1,i+1)];dx,dy=c[0]-a[0],c[1]-a[1];l=math.hypot(dx,dy) or 1;nx,ny=-dy/l*w/2,dx/l*w/2;L.append((q[0]+nx,q[1]+ny));R.append((q[0]-nx,q[1]-ny))
    return prism(L+R[::-1],z0,z1,m,b)
WH=.8
TUBE=mat('tube',hx('#bfe9ff'),.05,coat=1,alpha=.28);NEO=LED('neon8','#38b6ff',1.4);NEOP=LED('neonp','#ff3fb4',1.4)
def lg(p):return sum(math.dist(a,b) for a,b in zip(p,p[1:]))
def long(p,pas):
    o=[];L=lg(p);n=max(1,int(L/pas));st=L/n;acc=0;t=st/2
    for a,b in zip(p,p[1:]):
        l=math.dist(a,b)
        while t<=acc+l+1e-6 and len(o)<n:u=(t-acc)/max(l,1e-6);o.append((a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,math.atan2(b[1]-a[1],b[0]-a[0])));t+=st
        acc+=l
    return o
def poteau(x,y,h=WH):
    lathe(x,y,[(.17,0),(.17,.1),(.12,.14),(.12,h+.02),(.16,h+.05),(.16,h+.13),(.1,h+.19),(0,h+.2)],CH,24);bpy.ops.mesh.primitive_torus_add(location=(x,y,.42),major_radius=.15,minor_radius=.075);link(bpy.context.object,RUBB)
RUBB=mat('caout8',hx('#ff3fa8'),.5,coat=.2)
BRONZE=mat('bronze',hx('#c98a45'),.3,1);NEO2=LED('neo2','#2a7bff',1.3)
def mur(p,neon=None,metal=False):
    L=lg(p);mx=sum(q[0] for q in p)/len(p);ext=any(q[0]<.4 or q[0]>19.3 or q[1]>29.3 for q in p) and L>3;neon=neon or (NEO2 if ext else NEO);K=BRONZE if ext else STEEL
    strip(p,.26,0,.16,STEEL,.03);strip(p,.2,.16,WH-.16,HULL,.03);strip(p,.27 if ext else .25,WH-.16,WH,K,.04);strip(p,.07,WH-.01,WH+.035,neon,0)
    if L>1.2:
        for x,y,a in long(p,.62):
            for sg in(-1,1):sph((x-math.sin(a)*.1*sg,y+math.cos(a)*.1*sg,WH+.0),.035,GOLD,seg=10)
            o=box(-.03,.03,-.125,.125,.16,WH-.16,STEEL,.01);o.matrix_world=Matrix.Translation((x,y,0))@Matrix.Rotation(a,4,'Z')
    for q in(p[0],p[-1]):poteau(*q)
def ufo(x,y,c,z=0,s=1):
    k=hash((round(x,2),round(y,2)));lathe(x,y,[(.34*s,z),(.3*s,z+.12),(.26*s,z+.42*s)],CH,36);lathe(x,y,[(.24*s,z+.40*s),(.62*s,z+.5*s),(.7*s,z+.58*s),(.66*s,z+.64*s),(.4*s,z+.76*s),(.34*s,z+.78*s)],mat('sou%d'%k,(.62,.66,.78),.22,1),56)
    bpy.ops.mesh.primitive_torus_add(location=(x,y,z+.58*s),major_radius=.69*s,minor_radius=.045*s,major_segments=56);link(bpy.context.object,LED('an%d'%k,c,1.5 if ON else 0.75))
    for i in range(8):a=i*math.pi/4;sph((x+.53*s*math.cos(a),y+.53*s*math.sin(a),z+.71*s),.062*s,LED('l%d%d'%(k,i),'#ffd870',1.5 if ON else 0.7),seg=12)
    sph((x,y,z+.74*s),.34*s,mat('dome%d'%k,hx(c),.12,coat=.6,emit=.55 if ON else .25),(1,1,.9))
E_=T['elements'];cl=lambda e:e['class'].split('.')[-1]
DYN={'LaunchBarrier','BallSaver-left','BallSaver-right'}
TG=MODE in('tg','hero')
HERO=MODE=='hero';solo=MODE[0]=='L' or MODE[:4]=='flip'
if not solo:
    # plateau
    me=bpy.data.meshes.new('pl');me.from_pydata([(0,0,0),(20,0,0),(20,30,0),(0,30,0)],[],[(0,1,2,3)]);uv=me.uv_layers.new()
    for l,c in zip(uv.data,((0,0),(1,0),(1,1),(0,1))):l.uv=c
    m=mat('plateau',(1,1,1),.42,coat=.0);t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(D+'art8.png');m.node_tree.links.new(t.outputs[0],bsdf(m).inputs['Base Color']);m.node_tree.links.new(t.outputs[0],bsdf(m).inputs['Emission Color']);bsdf(m).inputs['Emission Strength'].default_value=.85
    o=bpy.data.objects.new('pl',me);col.objects.link(o);me.materials.append(m)
    # cadre et coins
    arch=arc({'center':(10,23),'xradius':9.9,'yradius':7,'minangle':0,'maxangle':180},70)
    prism([(20.3,23)]+[(a[0]*1.0+.02*(a[0]-10)/10,a[1]) for a in arch][0:36]+[(10,30.6),(20.3,30.6)],0,.8,DARK,.05);prism([(10,30.6),(10,30)]+arch[36:]+[(-.3,23),(-.3,30.6)],0,.8,DARK,.05)
    box(-.6,20.6,-1,.02,0,.3,DARK,.05);box(-.6,0,-.6,30.6,0,.9,DARK,.1);box(20,20.6,-.6,30.6,0,.9,DARK,.1)
    for e in E_:
        k=cl(e)
        if e.get('layer') or e.get('ignoreBall') or e.get('kill') or e.get('kick') and k!='BumperElement':
            if not(k=='WallElement' and not e.get('layer') and e.get('kick') and e.get('id') not in DYN):
                continue
        if k=='WallElement':
            a,b=e['position'][:2],e['position'][2:];p=[tuple(map(f,a)),tuple(map(f,b))]
            if e.get('id') in DYN:continue
            if e.get('kick'):strip(p,.24,.12,.5,mat('k%f'%p[0][0],hx('#ff3fa0'),.3,coat=.6,emit=.7 if ON else .25),.05);continue
            mur(p)
        elif k=='WallArcElement':mur(arc(e))
        elif k=='BumperElement':ufo(*map(f,e['position']),'#38d8ff')
    # frondes : plaque pleine avec décor
    for s in(0,1):
        m_=(lambda q:(18.8-q[0],q[1])) if s else (lambda q:q)
        q=[m_(a) for a in((2.95,9.2),(3.2,8.77),(5.7,4.43),(5.95,4),(2.95,5.8))];prism(q,0,.5,mat('fr%d'%s,hx('#2a1f6e'),.25,coat=.8),.03)
        x,y=m_((3.95,6.35));sph((x,y,.62),.62,noisy(mat('pla%d'%s,(.5,.3,.1),.5),hx('#ff7a2a') if s else hx('#2fa0ff'),hx('#ffd27a') if s else hx('#b0f0ff'),2.5,(.3,.3,4)),seg=40)
        bpy.ops.mesh.primitive_torus_add(location=(x,y,.66),major_radius=.92,minor_radius=.07,rotation=(.45,.35*(-1)**s,0));o=bpy.context.object;o.scale=(1,1,.3);link(o,GOLD)
    # îlots du centre
    isl=[(6.63,19.78),(8.7,20.9),(6.72,24.44)]+arc({'center':(7.1,23),'radius':1.5,'minangle':105,'maxangle':180},8)+arc({'center':(10,23),'xradius':4.4,'yradius':5,'minangle':180,'maxangle':220},12)
    prism(isl,0,.52,HULL,.03);isr=[(20-a,b) for a,b in isl];prism(isr,0,.52,HULL,.03)
    for q in(isl,isr):
        strip(q+[q[0]],.07,.52,.57,NEOP,0)
    for (x,y) in((7.9,21.6),(7.4,22.6)):lathe(x,y,[(.26,.52),(.26,.62),(.2,.66),(0,.67)],LED('bt%f'%x,'#ffb040',1.12),28)
    def fusee(x,y,z,s,rot):
        n0=set(col.objects);V=lambda r,h:(r*s,h*s);o=lathe(0,0,[V(.0,-1.02),V(.3,-1),V(.42,-.5),V(.44,.2),V(.34,.8),V(.16,1.2),V(.0,1.38)],WHITE,40);lathe(0,0,[V(.345,.79),V(.17,1.2),V(.01,1.42)],RED,40);lathe(0,0,[V(.2,-1.25),V(.3,-1.0)],STEEL,30)
        for i in range(3):
            a=i*2.094+.52;c,sn=math.cos(a),math.sin(a);v=[(.36*c*s,.36*sn*s,-.35*s),(.9*c*s,.9*sn*s,-1.15*s),(.8*c*s,.8*sn*s,-1.3*s),(.3*c*s,.3*sn*s,-.95*s)];o=mesh('ail',v,[(0,1,2,3)],RED);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.09*s;so.offset=0
        sph((0,-.4*s,.3*s),.17*s,mat('hublot',hx('#5fd4ff'),.05,coat=1,emit=.8),(1,.5,1));bpy.ops.mesh.primitive_torus_add(location=(0,-.42*s,.3*s),major_radius=.19*s,minor_radius=.04*s,rotation=(1.57,0,0));link(bpy.context.object,GOLD)
        R=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')@Matrix.Rotation(-1.25,4,'X')
        for o in set(col.objects)-n0:bpy.context.view_layer.update();o.matrix_world=R@o.matrix_world
    fusee(13.25,21.95,1.15,1.12,-.28)
    # bas de table
    for s in(0,1):
        q=[(.12,.1),(.12,3.8),(6,.85),(6,.1)] if not s else [(18.58,.1),(18.58,3.8),(12.7,.85),(12.7,.1)];prism(q,0,.45,DARK,.04);strip([q[1],q[2]],.08,.45,.5,NEOP,0)
    koala(1.6,1.05,.45,1.12);sph((1.6,1.05,.45+1.25*1.12),1.02,glass('casque','#dff2ff',.1),seg=48)
    bpy.ops.mesh.primitive_torus_add(location=(1.6,1.07,.45+.84),major_radius=.74,minor_radius=.1);link(bpy.context.object,GOLD)
    sph((16.9,1.35,.5),.95,noisy(mat('lune',(.5,.5,.5),.9),(.28,.28,.33),(.75,.75,.8),3,(1,1,1),.8),(1,.85,.6),seg=48)
    # couloir de lancement : chevrons lumineux
    for i in range(9):
        y=1.5+i*1.25;
        for k in(-1,1):o=strip([(19.3,y+.28),(19.3+k*.33,y)],.1,.0,.03,LED('ch%d%d'%(i,k),'#ffb040',1.4 if ON else 0.55),0)
    lathe(19.3,.35,[(.3,0),(.3,.5),(.0,.52)],PINK,30)
    for q,c in(([(4.25,17.74),(3.7,18.7),(3.7,19.39),(4.3,19.05),(4.85,18.09)],'#20ff9a'),([(15.75,17.74),(16.3,18.7),(16.3,19.39),(15.7,19.05),(15.15,18.09)],'#20ff9a'),([(16.74,16.86),(17.35,17.9),(18.1,18.26),(18.17,17.42),(17.56,16.38)],'#ffd040')):
        cx=sum(a for a,_ in q)/5;cy=sum(b for _,b in q)/5;prism([(cx+(a-cx)*1.12,cy+(b-cy)*1.12) for a,b in q],0,.05,WHITE,.02);prism([(cx+(a-cx)*.92,cy+(b-cy)*.92) for a,b in q],.0,.09,LED('fl'+c+str(cx),c,1.12 if ON else 0.15),.03)
    # voyants des couloirs
    for x,y in((.775,7),(2.2,7),(16.6,7),(18.025,7),(8.6,26.7),(10,26.7),(11.4,26.7)):lathe(x,y,[(.4,0),(.38,.03),(0,.05)],mat('v%f'%x,hx('#00c8d8'),.1,coat=1,emit=1.0 if ON else .1),36)
    for t in range(-60,61,12):
        a=math.radians(90+t);lathe(9.4+6.15*math.cos(a),13+6.15*math.sin(a),[(.2,0),(.19,.05),(0,.09)],LED('pt%d'%t,'#ffc93c' if t%24 else '#ff5fb8',1.4 if ON else 0.15),24)
    bpy.ops.mesh.primitive_torus_add(location=(9.4,13,.02),major_radius=5.17,minor_radius=.07,major_segments=160);o=bpy.context.object;o.scale=(1,1,.6);link(o,GOLD)
    if TG:
        def tgts(e,c,z):
            a=[f(v) for v in e['wallStart']];b=[f(v) for v in e['wallEnd']];L=math.dist(a,b);ux,uy=(b[0]-a[0])/L,(b[1]-a[1])/L;w=f(e['targetWidth']);g=f(e['gapBetweenTargets']);d=f(e['gapFromWall']);s=f(e['startDistanceAlongWall'])
            # même calcul que le jeu : décalage perpendiculaire
            nx,ny=-uy*d,ux*d
            for i in range(int(e['numTargets'])):
                t=s+i*(w+g);p=[(a[0]+ux*t+nx,a[1]+uy*t+ny),(a[0]+ux*(t+w)+nx,a[1]+uy*(t+w)+ny)];strip(p,.24,z,z+.82,CH,.05);mx,my=(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2;ip=[(mx+(q[0]-mx)*.8,my+(q[1]-my)*.8) for q in p];strip(ip,.3,z+.1,z+.72,mat('c%f%f'%p[0],hx(c),.2,coat=.8,emit=.55),.05)
        for e in E_:
            if cl(e)=='DropTargetGroupElement' and not e.get('layer'):tgts(e,'#2fe070',0)
            if e.get('id') in DYN:
                p=[tuple(map(f,e['position'][:2])),tuple(map(f,e['position'][2:]))]
                strip(p,.2,0,.55,mat('b'+e['id'],hx('#2fe070' if 'Saver' in e['id'] else '#c8d0e0'),.25,coat=.7,emit=.9 if 'Saver' in e['id'] else .1),.04)
for n in([int(MODE[1])] if MODE[0]=='L' else [2,3,4,1] if HERO else []):
    pass;HZ={1:1.6,2:.85,3:.85,4:1.3}[n];C={1:'#ff4060',2:'#25e08a',3:'#25e08a',4:'#ffd040'}[n];NE=LED('nr',C,.95);GL=mat('verre',hx(C),.03,coat=1,alpha=.2)
    def rail(p,z0=None):
        N=len(p);zz=[HZ]*N if z0 is None else z0
        tube([(q[0],q[1],z+.08) for q,z in zip(p,zz)],.075,CH);tube([(q[0],q[1],z+.48) for q,z in zip(p,zz)],.06,NE);tube([(q[0],q[1],z+.28) for q,z in zip(p,zz)],.03,CH)
        ac=0
        for i in range(1,N):
            ac+=math.dist(p[i-1],p[i])
            if ac>.95:ac=0;tube([(p[i][0],p[i][1],zz[i]+.05),(p[i][0],p[i][1],zz[i]+.48)],.04,CH)
    def lisse(p,n=14):
        o=[]
        for a,b in zip(p,p[1:]):o+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
        return o+[p[-1]]
    def haut(p,entree=False):# montée à l'entrée, descente au bout du retour
        r=[];sm=lambda k:(lambda k:k*k*(3-2*k))(min(1,max(0,k)))
        for x,y in p:
            k=1
            if n in(2,3):k=sm((y-16.6)/4.5) if entree else sm((y-5.6)/3.4)
            elif x>15:k=sm((y-15.8)/4)
            r.append(.05+(HZ-.05)*k)
        return r
    def doux(p):
        for _ in range(3):p=[p[0]]+[q for a,b in zip(p,p[1:]) for q in((a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75))]+[p[-1]]
        return p
    for e in E_:
        if e.get('layer')!=n:continue
        k=cl(e)
        if not HERO and (MODE=='L1t')!=(k=='DropTargetGroupElement'):continue
        if k=='DropTargetGroupElement':
            a=[f(v) for v in e['wallStart']];b=[f(v) for v in e['wallEnd']];L=math.dist(a,b);ux,uy=(b[0]-a[0])/L,(b[1]-a[1])/L;w=f(e['targetWidth']);g=f(e['gapBetweenTargets']);d=f(e['gapFromWall']);s0=f(e['startDistanceAlongWall'])
            for i in range(int(e['numTargets'])):
                t=s0+i*(w+g);p=[(a[0]+ux*t-uy*d,a[1]+uy*t+ux*d),(a[0]+ux*(t+w)-uy*d,a[1]+uy*(t+w)+ux*d)];strip(p,.2,HZ,HZ+.4,mat('c%f%f'%p[0],hx('#c050ff'),.25,coat=.7,emit=.6),.04)
        if k=='WallArcElement':p=arc(e,60);rail(p,haut(p,n in(2,3) and abs(f(e['center'][0])-10)<.1))
        elif k=='WallPathElement':p=lisse(doux([tuple(map(f,q)) for q in e['positions']]),3);rail(p,haut(p))
        elif k=='WallElement':p=[tuple(map(f,e['position'][:2])),tuple(map(f,e['position'][2:]))];rail(p)
        elif k=='BumperElement':ufo(*map(f,e['position']),'#ff4fb0',HZ-.1)
        elif k=='RolloverGroupElement':
            x,y=map(f,e['rollovers'][0]['position']);bpy.ops.mesh.primitive_torus_add(location=(x,y,HZ+.03),major_radius=.47,minor_radius=.06);link(bpy.context.object,GOLD)
    if n==1 and MODE!='L1t':# plateau supérieur en verre
        q=arc({'center':(10,23),'xradius':9.9,'yradius':12.5,'minangle':180,'maxangle':208},14)+[(2.08,18.47),(7.52,20.68),(7.52,29.77),(2,29.77),(.1,27.87)];prism(q,HZ-.2,HZ,noisy(mat('sol',hx('#5a1f6e'),.35,coat=.4),hx('#2a0f4e'),hx('#7a2f9e'),1.1),.0);strip(q+[q[0]],.12,HZ-.22,HZ-.1,STEEL,0)
        for R in(.9,1.25):bpy.ops.mesh.primitive_torus_add(location=(3.8,23.0,HZ+.01),major_radius=R,minor_radius=.03,major_segments=64);link(bpy.context.object,NEOP)
        text('LABO',3.8,23.0,HZ+.01,.62,LED('tx','#ffc0e4',1.12))
    if n==4:
        prism([(18.4,25.6),(19.9,25.6),(19.9,29.5),(18.4,29.5)],HZ-.1,HZ,mat('sol',hx('#6e5a10'),.1,coat=1,alpha=.5),.02)
def batteur(px,py,z,L,s,ang):
    n0=set(col.objects)
    def fl(r1,r2,z0,z1,m,b):
        q=[(s*r1*math.cos(t),r1*math.sin(t)) for t in[math.pi/2+math.pi*j/18 for j in range(19)]]+[(s*(L-.24+r2*math.cos(t)),r2*math.sin(t)) for t in[-math.pi/2+math.pi*j/18 for j in range(19)]];return prism(q,z0,z1,m,b)
    fl(.4,.25,.08,.16,STEEL,.02);fl(.42,.27,.16,.5,RUBB,.07);fl(.35,.2,.5,.6,CH,.03);fl(.27,.13,.6,.63,NEOP,0);fl(.22,.09,.63,.67,WHITE,.02)
    lathe(0,0,[(.2,.6),(.2,.76),(.14,.82),(0,.83)],GOLD,32)
    st=[((.13 if j%2 else .28)*math.cos(j*math.pi/5+.3)*.55+s*L*.45,(.13 if j%2 else .28)*math.sin(j*math.pi/5+.3)*.55) for j in range(10)];prism(st,.66,.7,GOLD,0)
    bpy.context.view_layer.update();M=Matrix.Translation((px,py,z))@Matrix.Rotation(ang,4,'Z')
    for o in set(col.objects)-n0:o.matrix_world=M@o.matrix_world
if MODE[:4]=='flip':
    i=int(MODE[4]);batteur(10,15,0,2.5 if i<2 else 1.75,1 if i%2==0 else -1,0)
if HERO:
    D2=math.radians
    batteur(6.35,2.2,0,2.5,1,D2(-22));batteur(12.35,2.2,0,2.5,-1,D2(-20));batteur(1.45,21.5,1.6,1.75,1,D2(-20));batteur(6.2,21.5,1.6,1.75,-1,D2(20))
    BALL=mat('bille',(.86,.9,1),.3,.85,emit=.16,coat=1)
    for x,y,z in((11.9,9.2,.5),(8.1,17.6,.5),(15.35,13.1,1.2)):sph((x,y,z),.52,BALL,(1,.84,.6),seg=64)
    import random as rd
    et=[(6.6,14.2),(8.0,15.3),(9.6,14.9),(10.2,13.4),(8.6,13.6),(11.6,12.2),(12.9,12.9),(10.9,10.6)];li=[(0,1),(1,2),(2,3),(3,4),(4,1),(3,5),(5,6),(5,7)]
    for a,b in li:tube([(*et[a],.05),(*et[b],.05)],.03,LED('li%d%d'%(a,b),'#ffffff',1.12))
    for i,(x,y) in enumerate(et):sph((x,y,.06),.13,LED('e%d'%i,'#ffd83c',1.5),seg=20)
# --- lumières
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');bg.inputs[0].default_value=(.1,.13,.34,1);bg.inputs[1].default_value=.42
area(-10,24,13,3,12,2500,(.7,.82,1),9,14);area(30,20,13,3,12,1700,(1,.62,.86),11,15);area(10,-12,15,14,3,1000,(1,.9,.78),10,7);area(10,42,18,20,3,700,(.75,.7,1),10,22)
def point(x,y,z,e,c,r=.3):
    l=bpy.data.lights.new('p','POINT');l.energy=e;l.color=c;l.shadow_soft_size=r;o=bpy.data.objects.new('p',l);col.objects.link(o);o.location=(x,y,z)
if ON and not solo:
    for x,y,z,e,c in((10,23.7,1.9,190,(.25,.8,1)),(4,23,3,120,(1,.35,.8)),(2,7.5,1.5,55,(.2,.9,1)),(16.8,7.5,1.5,55,(.2,.9,1)),(4.6,6.5,1.5,60,(1,.3,.7)),(14.2,6.5,1.5,60,(1,.3,.7)),(1.6,-.9,2.6,38,(1,.9,.8)),(9.35,1.5,2,60,(1,.4,.8)),(13.2,20.2,2.0,90,(1,.55,.25)),(19.2,27.6,2.6,60,(1,.8,.2)),(6.9,19.4,1.2,35,(.2,1,.6)),(13.1,19.4,1.2,35,(.2,1,.6))):point(x,y,z,e,c)
# --- caméra : droite au-dessus, décalée vers le joueur (le plateau reste non déformé)
HC,DY=90.,66.;RW,RH=1000,1540;X0,X1,Y0,Y1=-.0,20.,-.2,31.7
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);col.objects.link(co);sc.camera=co;co.location=(10,15.2-DY,HC);co.rotation_euler=(0,0,0);cam.sensor_fit='HORIZONTAL';cam.sensor_width=36;cam.lens=36*HC/20;cam.clip_end=300;cam.shift_x=0;cam.shift_y=DY/20
RH=round(RW*(Y1-Y0)/20)
r=sc.render;r.resolution_x=RW;r.resolution_y=RH;r.resolution_percentage=int(Q*100)
json.dump({'W':RW,'H':RH,'HC':HC,'cx':10,'cy':15.2-DY,'Y0':Y0,'Y1':Y1},open(D+'cam8.json','w'))
r.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=SPP;c.use_denoising=True;c.max_bounces=7;c.transparent_max_bounces=14;c.sample_clamp_indirect=3;sc.view_settings.view_transform='Standard';sc.view_settings.look='None';sc.view_settings.exposure=-.12
r.film_transparent=solo;r.image_settings.color_mode='RGBA' if solo else 'RGB'
if MODE=='haut':# carte des hauteurs
    r.film_transparent=False;c.samples=1;c.use_denoising=False;c.pixel_filter_type='BLACKMAN_HARRIS';c.filter_width=.01;m=bpy.data.materials.new('h');m.use_nodes=True;n=m.node_tree;n.nodes.clear();g=n.nodes.new('ShaderNodeNewGeometry');s=n.nodes.new('ShaderNodeSeparateXYZ');e=n.nodes.new('ShaderNodeEmission');o=n.nodes.new('ShaderNodeOutputMaterial');n.links.new(g.outputs['Position'],s.inputs[0]);n.links.new(s.outputs[2],e.inputs[0]);n.links.new(e.outputs[0],o.inputs[0]);bpy.context.view_layer.material_override=m;sc.view_settings.view_transform='Raw';sc.view_settings.look='None';sc.view_settings.exposure=0;r.image_settings.file_format='OPEN_EXR';r.image_settings.color_depth='32'
if MODE[:4]=='flip':r.use_border=True;r.use_crop_to_border=True;r.border_min_x=.3;r.border_max_x=.7;r.border_min_y=.42;r.border_max_y=.57
r.filepath=D+'out/'+MODE+('.exr' if MODE=='haut' else '.png');bpy.ops.render.render(write_still=True)

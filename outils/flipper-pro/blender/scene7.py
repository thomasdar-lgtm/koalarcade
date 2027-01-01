import sys,json,math,random,os
MODE=sys.argv[1];Q=float(sys.argv[2]);SPP=int(sys.argv[3])
exec(open('/home/claude/b3/outils.py').read())
import warnings;warnings.filterwarnings('ignore')
random.seed(5);D='/home/claude/b3/';bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;col=sc.collection
X=lambda x:x;Y=lambda y:y;P=lambda q,z=0:(q[0],q[1],z)
ON=MODE=='on';T=json.load(open('/tmp/vp/shared-assets/tables/table7.json'));f=float
CH=mat('chrome',(.92,.94,.97),.1,1);STEEL=mat('acier',(.55,.6,.7),.28,1);GOLD=mat('or',(1,.62,.16),.2,1);WHITE=mat('blanc',(.85,.87,.92),.25,coat=.6);BLACK=mat('noir',(.01,.01,.016),.35);RUB=mat('caoutchouc',(.85,.83,.8),.55)
PINK=mat('rose',hx('#ff2f95'),.22,coat=.7);YEL=mat('jaune',hx('#ffb000'),.22,coat=.7);BLUE=mat('bleu',hx('#1b6fff'),.2,coat=.8);RED=mat('rouge',hx('#f01828'),.2,coat=.8)
FUR=mat('poil',hx('#b9b4cc'),.8);FURL=mat('poilclair',hx('#eceaf6'),.85);SUIT=mat('combi',hx('#f4f4fb'),.4,coat=.3)
HULL=noisy(mat('coque',(.1,.12,.25),.38,.55,coat=.3),hx('#2b3568'),hx('#5363a8'),2.2);DARK=noisy(mat('chassis',(.02,.025,.06),.45,.3),hx('#0c1030'),hx('#1b2250'),1.5)
LED=lambda n,h,e:mat(n,hx(h),.3,emit=e)
CYAN=LED('neon',"#4fc3ff",3.2);VIO=LED('neonv','#b070ff',3);ORA=LED('neono','#ffb040',3)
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
WH=.62
def mur(p,neon=CYAN):
    strip(p,.2,0,WH,HULL,.04);strip(p,.085,WH-.01,WH+.05,neon,.0)
    for q in(p[0],p[-1]):lathe(q[0],q[1],[(.13,0),(.13,WH+.02),(.09,WH+.07),(.0,WH+.08)],STEEL,20)
def ufo(x,y,c,z=0,s=1):
    lathe(x,y,[(.3*s,z),(.27*s,z+.3*s)],STEEL,32);lathe(x,y,[(.3*s,z+.3*s),(.6*s,z+.42*s),(.62*s,z+.47*s),(.56*s,z+.52*s),(.34*s,z+.64*s),(.3*s,z+.66*s)],CH,48)
    for i in range(10):a=i*math.pi/5;sph((x+.5*s*math.cos(a),y+.5*s*math.sin(a),z+.55*s),.05*s,LED('l%f%f%d'%(x,y,i),'#ffe28a',8 if ON else 1.2),seg=12)
    sph((x,y,z+.64*s),.31*s,mat('dome%f%f'%(x,y),hx(c),.06,coat=1,emit=3.2 if ON else .5),(1,1,.85))
E_=T['elements'];cl=lambda e:e['class'].split('.')[-1]
DYN={'LaunchBarrier','BallSaver-left','BallSaver-right'}
TG=MODE=='tg'
solo=MODE[0]=='L' or MODE[:4]=='flip'
if not solo:
    # plateau
    me=bpy.data.meshes.new('pl');me.from_pydata([(0,0,0),(20,0,0),(20,30,0),(0,30,0)],[],[(0,1,2,3)]);uv=me.uv_layers.new()
    for l,c in zip(uv.data,((0,0),(1,0),(1,1),(0,1))):l.uv=c
    m=mat('plateau',(1,1,1),.42,coat=.0);t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(D+'art7.png');m.node_tree.links.new(t.outputs[0],bsdf(m).inputs['Base Color']);m.node_tree.links.new(t.outputs[0],bsdf(m).inputs['Emission Color']);bsdf(m).inputs['Emission Strength'].default_value=.42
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
            if e.get('kick'):strip(p,.24,.12,.5,mat('k%f'%p[0][0],hx('#ff3fa0'),.3,coat=.6,emit=2.6 if ON else .35),.05);continue
            mur(p)
        elif k=='WallArcElement':mur(arc(e))
        elif k=='BumperElement':ufo(*map(f,e['position']),'#38d8ff')
    # frondes : plaque pleine avec décor
    for s in(0,1):
        m_=(lambda q:(18.8-q[0],q[1])) if s else (lambda q:q)
        q=[m_(a) for a in((2.95,9.2),(3.2,8.77),(5.7,4.43),(5.95,4),(2.95,5.8))];prism(q,0,.5,mat('fr%d'%s,hx('#2a1f6e'),.25,coat=.8),.03)
        x,y=m_((3.75,6.25));sph((x,y,.5),.46,noisy(mat('pla%d'%s,(.5,.3,.1),.5),hx('#ff7a2a') if s else hx('#2fa0ff'),hx('#ffd27a') if s else hx('#b0f0ff'),2.5,(.3,.3,4)),seg=40)
        bpy.ops.mesh.primitive_torus_add(location=(x,y,.52),major_radius=.66,minor_radius=.05,rotation=(.5,.35*(-1)**s,0));o=bpy.context.object;o.scale=(1,1,.3);link(o,GOLD)
    # îlots du centre
    isl=[(6.63,19.78),(8.7,20.9),(6.72,24.44)]+arc({'center':(7.1,23),'radius':1.5,'minangle':105,'maxangle':180},8)+arc({'center':(10,23),'xradius':4.4,'yradius':5,'minangle':180,'maxangle':220},12)
    prism(isl,0,.52,HULL,.03);isr=[(20-a,b) for a,b in isl];prism(isr,0,.52,HULL,.03)
    # planète à anneau (gauche), fusée (droite)
    sph((6.72,22.1,.95),.72,noisy(mat('sat',(.6,.4,.2),.5,coat=.2),hx('#c77a3a'),hx('#ffe0a0'),2.2,(.4,.4,5)),seg=48)
    for R,w,mm in((1.0,.06,GOLD),(1.17,.09,mat('ann',hx('#ffd9a0'),.3,.6)),(1.36,.05,GOLD)):
        bpy.ops.mesh.primitive_torus_add(location=(6.72,22.1,.98),major_radius=R,minor_radius=w,rotation=(.35,-.45,0),major_segments=72);o=bpy.context.object;o.scale=(1,1,.25);link(o,mm)
    def fusee(x,y,z,s,rot):
        n0=set(col.objects);V=lambda r,h:(r*s,h*s);o=lathe(0,0,[V(.0,-1.02),V(.3,-1),V(.42,-.5),V(.44,.2),V(.34,.8),V(.16,1.2),V(.0,1.38)],WHITE,40);lathe(0,0,[V(.345,.79),V(.17,1.2),V(.01,1.42)],RED,40);lathe(0,0,[V(.2,-1.25),V(.3,-1.0)],STEEL,30)
        for i in range(3):
            a=i*2.094+.52;c,sn=math.cos(a),math.sin(a);v=[(.36*c*s,.36*sn*s,-.35*s),(.9*c*s,.9*sn*s,-1.15*s),(.8*c*s,.8*sn*s,-1.3*s),(.3*c*s,.3*sn*s,-.95*s)];o=mesh('ail',v,[(0,1,2,3)],RED);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.09*s;so.offset=0
        sph((0,-.4*s,.3*s),.17*s,mat('hublot',hx('#5fd4ff'),.05,coat=1,emit=.8),(1,.5,1));bpy.ops.mesh.primitive_torus_add(location=(0,-.42*s,.3*s),major_radius=.19*s,minor_radius=.04*s,rotation=(1.57,0,0));link(bpy.context.object,GOLD)
        R=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')@Matrix.Rotation(-1.25,4,'X')
        for o in set(col.objects)-n0:bpy.context.view_layer.update();o.matrix_world=R@o.matrix_world
    fusee(13.25,22.0,1.0,.98,-.28)
    # bas de table
    for s in(0,1):
        q=[(.12,.1),(.12,3.8),(6,.85),(6,.1)] if not s else [(18.58,.1),(18.58,3.8),(12.7,.85),(12.7,.1)];prism(q,0,.45,DARK,.04)
    koala(1.55,1.0,.45,.95);sph((1.55,1.0,.45+1.25*.95),.86,glass('casque','#bfe6ff',.13),seg=48)
    bpy.ops.mesh.primitive_torus_add(location=(1.55,1.02,.45+.72),major_radius=.62,minor_radius=.09);link(bpy.context.object,GOLD)
    sph((16.9,1.35,.5),.85,noisy(mat('lune',(.5,.5,.5),.9),(.28,.28,.33),(.75,.75,.8),3,(1,1,1),.8),seg=48)
    for a,b,r in((-.3,-.35,.2),(.3,-.1,.15),(.0,.3,.17),(.45,-.5,.1),(-.5,.1,.1)):
        h=math.sqrt(max(0,.85**2-a*a-b*b));bpy.ops.mesh.primitive_torus_add(location=(16.9+a,1.35+b,.5+h),major_radius=r,minor_radius=.035,rotation=Vector((a,b,h)).to_track_quat('Z','Y').to_euler());link(bpy.context.object,mat('crat',(.6,.6,.66),.9))
    # couloir de lancement : chevrons lumineux
    for i in range(9):
        y=1.5+i*1.25;
        for k in(-1,1):o=strip([(19.3,y+.28),(19.3+k*.33,y)],.1,.0,.03,LED('ch%d%d'%(i,k),'#ffb040',5 if ON else 1.1),0)
    lathe(19.3,.35,[(.3,0),(.3,.5),(.0,.52)],PINK,30)
    # voyants des couloirs
    for x,y in((.775,7),(2.2,7),(16.6,7),(18.025,7),(8.6,26.7),(10,26.7),(11.4,26.7)):lathe(x,y,[(.4,0),(.38,.03),(0,.05)],mat('v%f'%x,hx('#00c8d8'),.1,coat=1,emit=6 if ON else .12),36)
    bpy.ops.mesh.primitive_torus_add(location=(9.4,13,.02),major_radius=5.17,minor_radius=.07,major_segments=160);o=bpy.context.object;o.scale=(1,1,.6);link(o,GOLD)
    if TG:
        def tgts(e,c,z):
            a=[f(v) for v in e['wallStart']];b=[f(v) for v in e['wallEnd']];L=math.dist(a,b);ux,uy=(b[0]-a[0])/L,(b[1]-a[1])/L;w=f(e['targetWidth']);g=f(e['gapBetweenTargets']);d=f(e['gapFromWall']);s=f(e['startDistanceAlongWall'])
            # même calcul que le jeu : décalage perpendiculaire
            nx,ny=-uy*d,ux*d
            for i in range(int(e['numTargets'])):
                t=s+i*(w+g);p=[(a[0]+ux*t+nx,a[1]+uy*t+ny),(a[0]+ux*(t+w)+nx,a[1]+uy*(t+w)+ny)];strip(p,.2,z,z+.6,mat('c%f%f'%p[0],hx(c),.25,coat=.7,emit=.9),.04);strip(p,.1,z+.6,z+.63,WHITE,0)
        for e in E_:
            if cl(e)=='DropTargetGroupElement' and not e.get('layer'):tgts(e,'#2fe070',0)
            if e.get('id') in DYN:
                p=[tuple(map(f,e['position'][:2])),tuple(map(f,e['position'][2:]))]
                strip(p,.2,0,.55,mat('b'+e['id'],hx('#2fe070' if 'Saver' in e['id'] else '#c8d0e0'),.25,coat=.7,emit=.9 if 'Saver' in e['id'] else .1),.04)
if MODE[0]=='L':
    n=int(MODE[1]);HZ={1:.95,2:.85,3:.85,4:.9}[n];C={1:'#ff4060',2:'#25e08a',3:'#25e08a',4:'#ffd040'}[n];NE=LED('nr',C,2.6);GL=mat('verre',hx(C),.03,coat=1,alpha=.2)
    def rail(p,z0=None):
        N=len(p);zz=[HZ]*N if z0 is None else z0
        for dz,r,m in((.05,.05,CH),(.4,.045,NE)):tube([(q[0],q[1],z+dz) for q,z in zip(p,zz)],r,m)
        for i in range(0,N-1):
            a,b=p[i],p[i+1];mesh('v',[(*a,zz[i]),(*b,zz[i+1]),(*b,zz[i+1]+.4),(*a,zz[i]+.4)],[(0,1,2,3)],GL)
    def lisse(p,n=14):
        o=[]
        for a,b in zip(p,p[1:]):o+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
        return o+[p[-1]]
    def haut(p):# la rampe monte depuis le plateau
        r=[]
        for x,y in p:
            k=1
            if n in(2,3):k=min(1,max(0,(y-16.6)/4.5)) if (x<5.6 if n==2 else x>14.4) and not(5.6<y<9.3) else 1;k=min(k,max(.0,(y-5.6)/3.2)) if y<9.3 else k
            if n in(1,4):k=min(1,max(0,(y-15.8)/4)) if x>15 else k
            r.append(.05+(HZ-.05)*k*k*(3-2*k))
        return r
    for e in E_:
        if e.get('layer')!=n:continue
        k=cl(e)
        if (MODE=='L1t')!=(k=='DropTargetGroupElement'):continue
        if k=='DropTargetGroupElement':
            a=[f(v) for v in e['wallStart']];b=[f(v) for v in e['wallEnd']];L=math.dist(a,b);ux,uy=(b[0]-a[0])/L,(b[1]-a[1])/L;w=f(e['targetWidth']);g=f(e['gapBetweenTargets']);d=f(e['gapFromWall']);s0=f(e['startDistanceAlongWall'])
            for i in range(int(e['numTargets'])):
                t=s0+i*(w+g);p=[(a[0]+ux*t-uy*d,a[1]+uy*t+ux*d),(a[0]+ux*(t+w)-uy*d,a[1]+uy*(t+w)+ux*d)];strip(p,.2,HZ,HZ+.4,mat('c%f%f'%p[0],hx('#c050ff'),.25,coat=.7,emit=1.1),.04)
        if k=='WallArcElement':p=arc(e,60);rail(p,haut(p))
        elif k=='WallPathElement':p=lisse([tuple(map(f,q)) for q in e['positions']]);rail(p,haut(p))
        elif k=='WallElement':p=[tuple(map(f,e['position'][:2])),tuple(map(f,e['position'][2:]))];rail(p)
        elif k=='BumperElement':ufo(*map(f,e['position']),'#ff4fb0',HZ-.1)
        elif k=='RolloverGroupElement':
            x,y=map(f,e['rollovers'][0]['position']);bpy.ops.mesh.primitive_torus_add(location=(x,y,HZ+.03),major_radius=.47,minor_radius=.06);link(bpy.context.object,GOLD)
    if n==1 and MODE!='L1t':# plateau supérieur en verre
        q=arc({'center':(10,23),'xradius':9.9,'yradius':12.5,'minangle':180,'maxangle':208},14)+[(2.08,18.47),(7.52,20.68),(7.52,29.77),(2,29.77),(.1,27.87)];prism(q,HZ-.12,HZ,mat('sol',hx('#5a1f6e'),.7,alpha=.4),.0);text('LABO',3.75,23.6,HZ+.01,.62,LED('tx','#ff9ad0',1.5))
    if n==4:
        prism([(18.4,25.6),(19.9,25.6),(19.9,29.5),(18.4,29.5)],HZ-.1,HZ,mat('sol',hx('#6e5a10'),.1,coat=1,alpha=.5),.02)
if MODE[:4]=='flip':
    i=int(MODE[4]);L=2.5 if i<2 else 1.75;s=1 if i%2==0 else -1
    def fl(r1,r2,z0,z1,m,b):
        q=[(10+s*r1*math.cos(t),15+r1*math.sin(t)) for t in[math.pi/2+math.pi*j/16 for j in range(17)]]+[(10+s*(L-.22+r2*math.cos(t)),15+r2*math.sin(t)) for t in[-math.pi/2+math.pi*j/16 for j in range(17)]];return prism(q,z0,z1,m,b)
    fl(.37,.22,.1,.5,PINK,.05);fl(.27,.12,.5,.56,WHITE,.03);lathe(10,15,[(.15,.5),(.15,.66),(.1,.7),(0,.71)],GOLD,28)
    fl(.395,.245,.22,.34,mat('bande',hx('#7a0f48'),.5),0)
# --- lumières
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');bg.inputs[0].default_value=(.16,.2,.42,1);bg.inputs[1].default_value=.55
k=.55 if ON else 1
area(-9,20,16,5,18,2600*k,(.75,.84,1),9,15);area(29,12,16,5,18,2300*k,(1,.82,.94),11,14);area(10,40,26,18,4,900*k,(.8,.75,1),10,20);area(10,-14,16,18,5,1300*k,(1,.93,.85),10,8)
# --- caméra : droite au-dessus, décalée vers le joueur (le plateau reste non déformé)
HC,DY=90.,52.;RW,RH=1000,1540;X0,X1,Y0,Y1=-.0,20.,-.2,30.8
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);col.objects.link(co);sc.camera=co;co.location=(10,15.2-DY,HC);co.rotation_euler=(0,0,0);cam.sensor_fit='HORIZONTAL';cam.sensor_width=36;cam.lens=36*HC/20;cam.clip_end=300;cam.shift_x=0;cam.shift_y=DY/20
RH=round(RW*(Y1-Y0)/20)
r=sc.render;r.resolution_x=RW;r.resolution_y=RH;r.resolution_percentage=int(Q*100)
json.dump({'W':RW,'H':RH,'HC':HC,'cx':10,'cy':15.2-DY,'Y0':Y0,'Y1':Y1},open(D+'cam.json','w'))
r.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=SPP;c.use_denoising=True;c.max_bounces=7;c.transparent_max_bounces=14;c.sample_clamp_indirect=3;sc.view_settings.view_transform='Filmic';sc.view_settings.look='High Contrast';sc.view_settings.exposure=.25
r.film_transparent=solo;r.image_settings.color_mode='RGBA' if solo else 'RGB'
if MODE=='haut':# carte des hauteurs
    r.film_transparent=False;c.samples=1;c.use_denoising=False;c.pixel_filter_type='BLACKMAN_HARRIS';c.filter_width=.01;m=bpy.data.materials.new('h');m.use_nodes=True;n=m.node_tree;n.nodes.clear();g=n.nodes.new('ShaderNodeNewGeometry');s=n.nodes.new('ShaderNodeSeparateXYZ');e=n.nodes.new('ShaderNodeEmission');o=n.nodes.new('ShaderNodeOutputMaterial');n.links.new(g.outputs['Position'],s.inputs[0]);n.links.new(s.outputs[2],e.inputs[0]);n.links.new(e.outputs[0],o.inputs[0]);bpy.context.view_layer.material_override=m;sc.view_settings.view_transform='Raw';sc.view_settings.look='None';sc.view_settings.exposure=0;r.image_settings.file_format='OPEN_EXR';r.image_settings.color_depth='32'
if MODE[:4]=='flip':r.use_border=True;r.use_crop_to_border=True;r.border_min_x=.3;r.border_max_x=.7;r.border_min_y=.42;r.border_max_y=.57
r.filepath=D+'out/'+MODE+('.exr' if MODE=='haut' else '.png');bpy.ops.render.render(write_still=True)

from lib import *
import time
P=math.radians(13);LAC=math.radians(28)
px=float(sys.argv[1]);seuls=sys.argv[2].split(',')
os.makedirs('out/etagere',exist_ok=True)
def veut(n):return any(n.startswith(s) for s in seuls)
def rendre(n,w,h,**k):
    t=time.time();cadrer(w,h,px=k.pop('px',px),tilt=math.pi/2-P,f=os.path.abspath(f'out/etagere/{n}.png'),**k);print('RENDU',n,round(time.time()-t,1),flush=True)
def bois(nom,clair,moyen,fonce,sx=.0045,sy=.05,rough=.42,coat=.25,axe='X',graine=0):
    """Bois : veines étirées dans le sens de la planche, cernes déformés, pores fins."""
    m=bpy.data.materials.new(nom);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');l.new(tc.outputs['Object'],mp.inputs[0])
    mp.inputs['Scale'].default_value=(sx,sy,sy) if axe=='X' else (sy,sy,sx);mp.inputs['Location'].default_value=(graine,graine*1.7,0)
    a=n.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=1.2;a.inputs['Detail'].default_value=6;a.inputs['Distortion'].default_value=1.4;l.new(mp.outputs[0],a.inputs['Vector'])
    # cernes
    w=n.new('ShaderNodeMath');w.operation='MULTIPLY';l.new(a.outputs['Fac'],w.inputs[0]);w.inputs[1].default_value=26
    s=n.new('ShaderNodeMath');s.operation='SINE';l.new(w.outputs[0],s.inputs[0]);r=n.new('ShaderNodeMapRange');l.new(s.outputs[0],r.inputs[0]);r.inputs[1].default_value=-1
    mp2=n.new('ShaderNodeMapping');l.new(tc.outputs['Object'],mp2.inputs[0]);mp2.inputs['Scale'].default_value=(sx*3,1.1,1.1) if axe=='X' else (1.1,1.1,sx*3)
    f=n.new('ShaderNodeTexNoise');f.inputs['Scale'].default_value=1;f.inputs['Detail'].default_value=4;l.new(mp2.outputs[0],f.inputs['Vector'])
    mx=n.new('ShaderNodeMath');mx.operation='MULTIPLY_ADD';l.new(r.outputs[0],mx.inputs[0]);mx.inputs[1].default_value=.30;l.new(f.outputs['Fac'],mx.inputs[2])
    cr=n.new('ShaderNodeValToRGB');l.new(mx.outputs[0],cr.inputs[0]);e=cr.color_ramp.elements;e[0].position=.33;e[0].color=lin(fonce);e[1].position=.92;e[1].color=lin(clair);q=cr.color_ramp.elements.new(.6);q.color=lin(moyen)
    l.new(cr.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.25
    u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=.35;u.inputs['Distance'].default_value=.5;l.new(mx.outputs[0],u.inputs['Height']);l.new(u.outputs[0],b.inputs['Normal']);return m
def pave(nom,w,d,h,r,m,loc=(0,0,0),seg=6):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.name=nom;o.scale=(w,d,h);bpy.ops.object.transform_apply(scale=True);o.location=loc
    v=o.modifiers.new('b','BEVEL');v.width=r;v.segments=seg;v.limit_method='ANGLE';o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def lumiere(film=False,samples=64):
    """Lumière d'intérieur : grande source au-dessus, un peu à gauche, qui creuse le dessous des planches."""
    s=reset(samples,film);w=s.world.node_tree;n=w.nodes;n.clear();bg=n.new('ShaderNodeBackground');out=n.new('ShaderNodeOutputWorld');w.links.new(bg.outputs[0],out.inputs[0]);bg.inputs[0].default_value=(.75,.83,1,1);bg.inputs[1].default_value=.42
    sun((.62,-.62,1.0),3.6,12);s.view_settings.exposure=-.2;return s
# Repère : X à droite, Y vers le mur, Z en haut. Le dessus des planches est à z=0, le bord avant à y=-46.
EP,PROF=36,100
def planche(m,L=2400,cx=0):return pave('pl',L,PROF,EP,6,m,(cx,0,-EP/2))
if veut('planche'):
    # planche + ombre portée au mur : fond transparent, ombres captées
    lumiere(True,96);b=bois('b','#c07a3a','#96561f','#5e3010',.0032,.085,.36,.45);planche(b,3000)
    W=780;H=70
    # tasseau sous la planche
    rendre('planche',W,H,cx=0,cy=-PROF/2,z=-6)
if veut('ombre'):
    lumiere(True,96);mur=mat('mur','#ffffff',.9);planche(mat('n','#000000',1),3000).visible_camera=False
    bpy.ops.mesh.primitive_plane_add(size=4000,rotation=(math.pi/2,0,0),location=(0,PROF/2,0));q=bpy.context.object;q.is_shadow_catcher=True
    rendre('ombre',60,220,cx=0,cy=PROF/2,z=-110)
if veut('mur'):
    lumiere(False,64)
    for i in range(-9,10):
        pave('v',77.4,12,900,3.2,bois(f'm{i%6}','#2c4488','#263c7c','#1c2e64',.006,.055,.5,.15,'Z',(i%6)*7.3),(i*78+39,6,0),4)
    pave('fd',3000,2,900,.1,mat('fd','#050a20',.9),(0,14,0))
    rendre('mur',468,320,cx=0,cy=0,z=0)
if veut('boite') or veut('contact'):
    # boîte en carton L x H : face = X, tranche à gauche ; pivotée de LAC autour de Z. Marges fixes autour de la boîte.
    L,H=[float(v)*100 for v in (sys.argv[3].split(',') if len(sys.argv)>3 else ('1','1'))];suf=sys.argv[4] if len(sys.argv)>4 else ''
    LT=.8829*L+10.33;HT=.9744*H+.10562*L+4.37
    def boite(m,T=22):
        o=pave('bt',L,T,H,.9,m,(0,0,H/2),3);bpy.context.view_layer.update();o.rotation_euler=(0,0,LAC);return o
    if veut('boite'):
        lumiere(True,128);m=mat('ct','#ffffff',.5,coat=.35,coatr=.18);boite(m)
        rendre('boite'+suf,LT+17.4,HT+11.6,cx=0,cy=0,z=H/2,px=px*1.5)
    if veut('contact'):
        lumiere(True,128);o=boite(mat('ct','#888888',.6));o.visible_camera=False
        bpy.ops.mesh.primitive_plane_add(size=PROF,location=(0,0,0));q=bpy.context.object;q.scale=(8,1,1);q.is_shadow_catcher=True
        bpy.ops.mesh.primitive_plane_add(size=2000,rotation=(math.pi/2,0,0),location=(0,PROF/2,0));q=bpy.context.object;q.is_shadow_catcher=True
        rendre('contact'+suf,LT+131.4,HT+77.6,cx=20,cy=0,z=H/2)
if veut('laiton'):
    # porte-étiquette en laiton (9 morceaux), avec ses deux vis
    lumiere(True,96);la=mat('la','#c9932f',.28,metal=1,bump=.04,bs=.6);so=mat('so','#6e4a10',.35,metal=1);pa=mat('pa','#f3e2b8',.8,bump=.05,bs=.5)
    def debout(o):o.rotation_euler=(math.pi/2,0,0);return o
    debout(loft('p',rect(150,24,4),[(0,0),(0,1.6)]+arrondi(1.2,5,2.8)+[(3.2,2.8),(3.8,2.4),(4.0,1.4),(4.2,1.4)],la,close=False));debout(loft('q',rect(142,16,2),[(0,1.3),(.1,1.3)],pa))
    rendre('laiton',164,34,cx=0,cy=0,z=0,px=px*1.5)

import bpy, math, sys, os
from mathutils import Vector, Matrix
TILT=math.radians(16); PX=3.0
FONT='/home/claude/koalarcade/android/app/src/main/res/font/raleway_black.ttf'
def lin(h):
    h=h.lstrip('#');f=lambda v:(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
def reset(samples=48,film=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles
    c.device='CPU'; c.samples=samples; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=5; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.caustics_reflective=False; c.caustics_refractive=False
    s.render.film_transparent=film; s.view_settings.view_transform='Standard'; s.view_settings.look='None'; s.view_settings.exposure=-.78
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.render.threads_mode='AUTO'; s.render.use_persistent_data=True
    world()
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; o=bpy.data.objects.new('c',cam); s.collection.objects.link(o); s.camera=o
    return s
def world():
    """Studio : grande boîte à lumière en haut à gauche, contre-jour doux à droite, sol sombre. Tout est à l'infini : l'éclairage est le même partout."""
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; n.clear()
    g=n.new('ShaderNodeTexCoord'); out=n.new('ShaderNodeOutputWorld'); bg=n.new('ShaderNodeBackground'); l.new(bg.outputs[0],out.inputs[0])
    def lobe(d,a,b,gain):
        # tache lumineuse douce autour de la direction d (cosinus entre a et b)
        v=n.new('ShaderNodeVectorMath'); v.operation='DOT_PRODUCT'; l.new(g.outputs['Generated'],v.inputs[0]); v.inputs[1].default_value=Vector(d).normalized()
        r=n.new('ShaderNodeMapRange'); r.interpolation_type='SMOOTHSTEP'; l.new(v.outputs['Value'],r.inputs[0]); r.inputs[1].default_value=a; r.inputs[2].default_value=b; r.inputs[3].default_value=0; r.inputs[4].default_value=gain
        return r.outputs[0]
    lp=n.new('ShaderNodeLightPath')
    # le remplissage éclaire les matières mais ne se reflète presque pas : les noirs restent noirs
    fill=lobe((0,.2,1),-.4,1,.5);mg=n.new('ShaderNodeMapRange');l.new(lp.outputs['Is Glossy Ray'],mg.inputs[0]);mg.inputs[3].default_value=1;mg.inputs[4].default_value=.09
    mf=n.new('ShaderNodeMath');mf.operation='MULTIPLY';l.new(fill,mf.inputs[0]);l.new(mg.outputs[0],mf.inputs[1])
    acc=None
    for q in (lobe((-.5,.75,.75),.86,.93,7.0),lobe((.9,-.1,.45),.9,.97,1.6),mf.outputs[0],lobe((0,-1,.25),.8,.95,.4)):
        if acc is None: acc=q
        else:
            m=n.new('ShaderNodeMath'); m.operation='ADD'; l.new(acc,m.inputs[0]); l.new(q,m.inputs[1]); acc=m.outputs[0]
    m=n.new('ShaderNodeMath'); m.operation='ADD'; l.new(acc,m.inputs[0]); m.inputs[1].default_value=.03
    l.new(m.outputs[0],bg.inputs[1]); bg.inputs[0].default_value=(1,.985,.96,1)
def sun(d=(-.42,.62,1),e=2.0,angle=9):
    L=bpy.data.lights.new('s','SUN'); L.energy=e; L.angle=math.radians(angle); o=bpy.data.objects.new('s',L); bpy.context.scene.collection.objects.link(o)
    o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler(); return o
def mat(name,col,rough=.35,metal=0,coat=0,coatr=.08,bump=0,bs=6,spec=.5,emis=0,sss=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; c=lin(col) if isinstance(col,str) else col
    b.inputs['Base Color'].default_value=c; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=coatr; b.inputs['Specular IOR Level'].default_value=spec
    if emis: b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=emis
    if bump:
        n=m.node_tree.nodes;l=m.node_tree.links;t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=bs;t.inputs['Detail'].default_value=3;tc=n.new('ShaderNodeTexCoord');l.new(tc.outputs['Object'],t.inputs['Vector']);u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.3;l.new(t.outputs['Fac'],u.inputs['Height']);l.new(u.outputs[0],b.inputs['Normal'])
    return m
def link(o,m=None):
    bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    return o
def rr(w,h,r,seg=16,cx=0,cy=0):
    """Contour de rectangle arrondi ; r = rayon ou (hg,hd,bd,bg)."""
    if not isinstance(r,(tuple,list)): r=(r,)*4
    P=[]
    for (sx,sy,a0,R) in((1,1,0,r[1]),(-1,1,90,r[0]),(-1,-1,180,r[3]),(1,-1,270,r[2])):
        R=max(R,.01);x=cx+sx*(w/2-R);y=cy+sy*(h/2-R)
        for i in range(seg+1):
            a=math.radians(a0+90*i/seg);P.append((x+R*math.cos(a),y+R*math.sin(a)))
    return P
def loft(name,ring,prof,m,close=True,flip=False,smooth=True):
    """Volume tourné : le contour ring(d) rentré de d, à la hauteur z, pour chaque (d,z) du profil. Dernière section fermée."""
    V=[];F=[]
    N=None
    for d,z in prof:
        p=ring(d);N=len(p);V+=[(x,y,z) for x,y in p]
    for k in range(len(prof)-1):
        for i in range(N):
            a=k*N+i;b=k*N+(i+1)%N;c=b+N;e=a+N;F.append((a,b,c,e) if not flip else (e,c,b,a))
    if close:
        t=[(len(prof)-1)*N+i for i in range(N)];F.append(t if not flip else t[::-1])
    me=bpy.data.meshes.new(name);me.from_pydata(V,[],F);me.update()
    if smooth:
        for p in me.polygons:p.use_smooth=len(p.vertices)==4
    o=link(bpy.data.objects.new(name,me),m);return o
def arrondi(r,n=10,z=0,top=True):
    """Profil de congé convexe : de (0, z-r) à (r, z)."""
    return [(r-r*math.cos(math.pi/2*i/n),z-r+r*math.sin(math.pi/2*i/n)) for i in range(n+1)]
def dome(R,h,bord,n=14,bombe=0,z=0):
    """Bouton rond : congé puis dessus légèrement creux (bombe<0) ou bombé. Contour = cercle R."""
    p=[(0,z-h)]+arrondi(bord,8,z)
    for i in range(1,n+1):
        t=i/n;d=bord+(R-bord)*t*.995;p.append((d,z+bombe*(1-(1-t)**2)))
    return p
def cercle(R,seg=96): return lambda d:[((R-d)*math.cos(2*math.pi*i/seg),(R-d)*math.sin(2*math.pi*i/seg)) for i in range(seg)]
def rect(w,h,r,seg=16):
    def f(d):
        q=r if isinstance(r,(tuple,list)) else (r,)*4
        return rr(w-2*d,h-2*d,[max(k-d,.02) for k in q],seg)
    return f
def texte(t,size,m,depth=.6,bevel=.15,loc=(0,0,0),align='CENTER',rot=0,font=FONT,space=1):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.font=bpy.data.fonts.load(font);c.size=size;c.extrude=depth;c.bevel_depth=bevel;c.bevel_resolution=3;c.align_x=align;c.align_y='CENTER';c.space_character=space
    o=bpy.data.objects.new('t',c);link(o,m);o.location=loc;o.rotation_euler=(0,0,rot);bpy.context.view_layer.update()
    # centrage optique
    if align=='CENTER':
        bb=[Vector(v) for v in o.bound_box];mx=(min(v.x for v in bb)+max(v.x for v in bb))/2;my=(min(v.y for v in bb)+max(v.y for v in bb))/2;o.location=Vector(loc)-Matrix.Rotation(rot,3,'Z')@Vector((mx,my,0))
    return o
def sol(m,trous=(),w=600,h=600,z=0):
    """Plan de la coque percé de trous (contours) pour laisser passer les creux."""
    cu=bpy.data.curves.new('p','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH'
    for P in [[(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)]]+list(trous):
        s=cu.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=True
        for i,(x,y) in enumerate(P):s.points[i].co=(x,y,0,1)
    o=bpy.data.objects.new('p',cu);link(o,m);o.location.z=z;return o
def cadrer(w,h,cx=0,cy=0,z=0,px=PX,tilt=TILT,f=None):
    """Caméra inclinée ; w,h en unités d'écran, (cx,cy) point du plan z placé au centre."""
    s=bpy.context.scene;c=s.camera;c.data.ortho_scale=max(w,h);s.render.resolution_x=round(w*px);s.render.resolution_y=round(h*px)
    d=Vector((0,-math.sin(tilt),math.cos(tilt)));c.location=Vector((cx,cy,z))+d*900;c.data.clip_end=4000;c.rotation_euler=(tilt,0,0)
    if f: s.render.filepath=f;bpy.ops.render.render(write_still=True)

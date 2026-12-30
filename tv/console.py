# Console du lancement (Blender). Caméra du lancement : horizon à 182 px, 250 px par unité au plan de la cartouche.
import bpy, sys, math
sortie, passe, spp = sys.argv[1], sys.argv[2], int(sys.argv[3])
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=spp; S.cycles.use_denoising=True; S.cycles.max_bounces=6; S.view_settings.view_transform='Standard'
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[1].default_value=0
def mat(n,c,r,coat=0,em=None):
    m=bpy.data.materials.new(n); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(*c,1); p.inputs['Roughness'].default_value=r; p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.1
    if em: p.inputs['Emission Color'].default_value=(1,1,1,1); p.inputs['Emission Strength'].default_value=em
    return m
n=passe=='neon'; noir=passe=='brillance'
A=(0,0,0) if noir else (.62,.62,.62)
corps=mat('corps',A,.33,.7); sombre=mat('sombre',(0,0,0) if noir else (.03,.03,.035),.28,.5); trou=mat('trou',(.002,.002,.002),.6); tube=mat('tube',(0,0,0) if noir else (.25,.25,.25),.3,0,16 if n else None)
def boite(x0,x1,y0,y1,z0,z1,m,b=0,seg=6):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)); o=bpy.context.object; o.scale=(x1-x0,y1-y0,z1-z0); bpy.ops.object.transform_apply(location=False,rotation=False)
    if b: k=o.modifiers.new('b','BEVEL'); k.width=b; k.segments=seg; k.limit_method='NONE'; bpy.ops.object.shade_smooth()
    o.data.materials.append(m); return o
def moins(o,c):
    k=o.modifiers.new('x','BOOLEAN'); k.object=c; k.operation='DIFFERENCE'; k.solver='EXACT'; c.hide_render=True; c.hide_set(True)
H=-1.1
c=boite(-2.45,2.45,-.8,.8,H-2.2,H,corps,.13,8)
moins(c,boite(-1.36,1.36,-.42,.5,H-.05,H+.3,sombre)); moins(c,boite(-1.04,1.04,-.2,.2,H-1.6,H+.3,trou))
p=boite(-1.35,1.35,-.41,.49,H-.3,H-.035,sombre,.012,3); moins(p,boite(-1.04,1.04,-.2,.2,H-1.6,H+.3,trou))
f=boite(-1.03,1.03,-.19,.19,H-1.6,H-.5,trou)
# néon autour de la fente
for a in ((-1.12,1.12,-.275,-.235),(-1.12,1.12,.235,.275)): boite(*a,H-.06,H-.02,tube,.015,3)
for x in (-1.1,1.1): boite(x-.02,x+.02,-.27,.27,H-.06,H-.02,tube,.015,3)
# ouïes et façade
for s in (-1,1):
    for i in range(6): moins(c,boite(s*(1.62+i*.115)-.026,s*(1.62+i*.115)+.026,-.36,.44,H-.12,H+.2,trou,.02,3))
moins(c,boite(-2.1,2.1,-1,-.775,H-.52,H-.47,trou)); boite(-2.09,2.09,-.815,-.77,H-.505,H-.485,tube,.008,3)
moins(c,boite(-2.1,-1.3,-1,-.77,H-.98,H-.72,trou,.03,3)); boite(-2.07,-1.33,-.8,-.74,H-.955,H-.745,sombre,.03,4)
bpy.context.view_layer.update()
for o in (c,p):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    for k in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=k.name)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(24)); k=o.modifiers.new('n','WEIGHTED_NORMAL'); k.keep_sharp=True; k.weight=100
def aire(loc,rot,sx,sy,w,co=(1,1,1)):
    d=bpy.data.lights.new('l','AREA'); d.shape='RECTANGLE'; d.size=sx; d.size_y=sy; d.energy=w; d.color=co; o=bpy.data.objects.new('l',d); o.location=loc; o.rotation_euler=rot; S.collection.objects.link(o)
if not n:
    aire((-1.2,1.9,1.9),(math.radians(-38),0,0),5,.5,95); aire((-4.6,-1.6,1.2),(0,math.radians(-62),0),.7,3,60,(1,.9,.8)); aire((4.6,-1.2,.8),(0,math.radians(66),0),.6,3,34,(.8,.88,1)); aire((0,-6,2.4),(math.radians(62),0,0),3,.8,75)
cam=bpy.data.cameras.new('c'); cam.sensor_width=36; X,Y=1500,420; cam.lens=1625/X*36; cam.shift_y=-((1080-Y/2)-182)/X; k=bpy.data.objects.new('c',cam); k.location=(0,-6.5,1.2); k.rotation_euler=(math.pi/2,0,0); S.collection.objects.link(k); S.camera=k
S.render.film_transparent=True; S.render.resolution_x=X; S.render.resolution_y=Y; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.render.filepath=sortie; bpy.ops.render.render(write_still=True)

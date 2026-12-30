# Rendu de la pièce (Blender). Unités : 1 = 250 px au plan des boîtes ; x à droite, y vers le fond, z en haut ; z=0 dessus de la planche.
import bpy, sys, math
sortie, passe, spp, ech = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=spp; S.cycles.use_denoising=True; S.cycles.max_bounces=6
S.view_settings.view_transform='Standard'; S.view_settings.look='None'
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[1].default_value=0
def mat(n):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; return m,t,t.nodes['Principled BSDF']
def boite(n,x0,x1,y0,y1,z0,z1,m,bis=.0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)); o=bpy.context.object; o.name=n; o.scale=(x1-x0,y1-y0,z1-z0); bpy.ops.object.transform_apply(location=False,rotation=False)
    if bis: b=o.modifiers.new('b','BEVEL'); b.width=bis; b.segments=4; b.limit_method='NONE'; bpy.ops.object.shade_smooth()
    o.data.materials.append(m); return o
# bois verni
bois,t,p=mat('bois'); N,L=t.nodes,t.links
co=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.55,7,7); L.new(co.outputs['Object'],mp.inputs['Vector'])
n1=N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=2.2; n1.inputs['Detail'].default_value=9; n1.inputs['Roughness'].default_value=.62; n1.inputs['Distortion'].default_value=1.1; L.new(mp.outputs[0],n1.inputs['Vector'])
mf=N.new('ShaderNodeMapping'); mf.inputs['Scale'].default_value=(1.6,75,75); L.new(co.outputs['Object'],mf.inputs['Vector'])
n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=2; n2.inputs['Detail'].default_value=4; L.new(mf.outputs[0],n2.inputs['Vector'])
cr=N.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=.3; e[0].color=(.045,.016,.007,1); e[1].position=.72; e[1].color=(.36,.155,.06,1); k=cr.color_ramp.elements.new(.5); k.color=(.17,.066,.025,1); L.new(n1.outputs['Fac'],cr.inputs['Fac'])
mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.55; L.new(cr.outputs[0],mx.inputs[6]); r2=N.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position=.35; r2.color_ramp.elements[0].color=(.35,.3,.28,1); r2.color_ramp.elements[1].position=.6; L.new(n2.outputs['Fac'],r2.inputs[0]); L.new(r2.outputs[0],mx.inputs[7]); L.new(mx.outputs[2],p.inputs['Base Color'])
p.inputs['Roughness'].default_value=.42; p.inputs['Coat Weight'].default_value=.8; p.inputs['Coat Roughness'].default_value=.12
bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.12; bp.inputs['Distance'].default_value=.02; L.new(n2.outputs['Fac'],bp.inputs['Height']); L.new(bp.outputs[0],p.inputs['Normal'])
# lambris laqués bleu nuit
mur,t,p=mat('mur'); N,L=t.nodes,t.links; co=N.new('ShaderNodeTexCoord'); oi=N.new('ShaderNodeObjectInfo')
mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(16,16,.55); L.new(co.outputs['Object'],mp.inputs['Vector']); ad=N.new('ShaderNodeVectorMath'); ad.operation='ADD'; L.new(mp.outputs[0],ad.inputs[0]); cb=N.new('ShaderNodeCombineXYZ'); mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=90; L.new(oi.outputs['Random'],mu.inputs[0]); L.new(mu.outputs[0],cb.inputs[2]); L.new(cb.outputs[0],ad.inputs[1])
n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.6; n.inputs['Detail'].default_value=8; n.inputs['Distortion'].default_value=.6; L.new(ad.outputs[0],n.inputs['Vector'])
cr=N.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=.3; e[0].color=(.045,.06,.17,1); e[1].position=.7; e[1].color=(.075,.105,.29,1); L.new(n.outputs['Fac'],cr.inputs[0])
hs=N.new('ShaderNodeHueSaturation'); mr=N.new('ShaderNodeMapRange'); mr.inputs[3].default_value=.78; mr.inputs[4].default_value=1.15; L.new(oi.outputs['Random'],mr.inputs[0]); L.new(mr.outputs[0],hs.inputs['Value']); L.new(cr.outputs[0],hs.inputs['Color']); L.new(hs.outputs[0],p.inputs['Base Color'])
p.inputs['Roughness'].default_value=.36; p.inputs['Coat Weight'].default_value=.6; p.inputs['Coat Roughness'].default_value=.14
bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.16; bp.inputs['Distance'].default_value=.03; L.new(n.outputs['Fac'],bp.inputs['Height']); L.new(bp.outputs[0],p.inputs['Normal'])
PAS=1.93; MUR=.42; AV=-.45; EP=.26
for k in (-1,0,1): boite('pl%d'%k,-6,6,AV,MUR,k*PAS-EP,k*PAS,bois,.028)
l=.64
for i in range(-9,10): boite('mu%d'%i,(i-.5)*l+.006,(i+.5)*l-.006,MUR,MUR+.12,-3,4,mur,.022)
fond,_,p=mat('noir'); p.inputs['Base Color'].default_value=(.002,.002,.004,1); boite('fond',-7,7,MUR+.1,MUR+.2,-3,4,fond)
def aire(n,loc,rot,sx,sy,w,c=(1,1,1)):
    d=bpy.data.lights.new(n,'AREA'); d.shape='RECTANGLE'; d.size=sx; d.size_y=sy; d.energy=w; d.color=c; o=bpy.data.objects.new(n,d); o.location=loc; o.rotation_euler=rot; S.collection.objects.link(o); return o
if passe=='led':
    for k in (0,1): aire('led%d'%k,(0,MUR-.16,k*PAS-EP-.012),(math.radians(-14),0,0),9.4,.05,44)
    # la même lumière effleure le chant de la planche du dessous
elif passe=='cle':
    aire('cle',(0,-8,2.0),(math.radians(82),0,0),10,.8,1500)
cam=bpy.data.cameras.new('c'); cam.sensor_width=36; cam.lens=3250/1920*36; cam.shift_y=-594/1920; c=bpy.data.objects.new('c',cam); c.location=(0,-13,3); c.rotation_euler=(math.pi/2,0,0); S.collection.objects.link(c); S.camera=c
S.render.resolution_x=1920; S.render.resolution_y=500; S.render.resolution_percentage=int(ech*100); S.render.image_settings.file_format='PNG'; S.render.image_settings.color_depth='16'; S.render.filepath=sortie; bpy.ops.render.render(write_still=True)

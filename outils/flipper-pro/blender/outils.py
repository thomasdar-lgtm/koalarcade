import bpy,math,random,json,sys,os
from mathutils import Vector,Matrix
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
def text(t,x,y,z,s,m,rot=0,rx=0,ext=.01):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.size=s;c.align_x='CENTER';c.align_y='CENTER';c.extrude=ext;c.offset=.012;o=bpy.data.objects.new('t',c);col.objects.link(o);o.location=(X(x),Y(y),z);o.rotation_euler=(rx,0,rot);c.materials.append(m);return o
def box(x0,x1,y0,y1,z0,z1,m,b=.08):return prism([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],z0,z1,m,b)
def koala(x,y,z,s):
    C=lambda a,b,c:(X(x)+a*s,Y(y)+b*s,z+c*s)
    sph(C(0,.1,.45),.5*s,SUIT,(1,.85,1.05));sph(C(0,0,1.25),.56*s,FUR,(1.08,.92,.95))
    for k in(-1,1):
        sph(C(k*.62,.12,1.62),.34*s,FUR,(1,.5,1));sph(C(k*.62,-.02,1.62),.22*s,FURL,(1,.5,1))
        for j in range(7):a=-.6+j*.32;q=C(k*(.62+.3*math.cos(a)),.1,1.62+.3*math.sin(a+.5));bpy.ops.mesh.primitive_cone_add(vertices=10,radius1=.12*s,depth=.36*s,location=q,rotation=(0,k*(math.pi/2-a-.4),0));link(bpy.context.object,FURL)
        sph(C(k*.22,-.46,1.36),.105*s,BLACK);sph(C(k*.22+.035,-.555,1.4),.035*s,WHITE);sph(C(k*.46,-.22,.6),.17*s,FUR,(1,1,1.5));sph(C(k*.28,-.4,.08),.2*s,FUR,(1,1.3,.8));sph(C(k*.3,-.4,1.1),.12*s,mat('joue',hx('#ffb3c8'),.8),(1,.5,.7))
    sph(C(0,-.55,1.2),.17*s,BLACK,(.8,.7,1.25));bpy.ops.mesh.primitive_torus_add(location=C(0,.02,.84),major_radius=.36*s,minor_radius=.07*s);link(bpy.context.object,YEL)
def loft(sec,m,mtx,n=28):
    v=[];
    for(yy_,w,h,z,fl) in sec:
        for i in range(n):
            a=i*2*math.pi/n;ca,sa=math.cos(a),math.sin(a);e=.75;v.append(mtx@Vector((w*abs(ca)**e*(1 if ca>0 else -1),yy_,z+(h*abs(sa)**e if sa>0 else -fl*abs(sa)**e))))
    k=len(sec);f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(k-1) for i in range(n)]+[tuple(range(n))[::-1],tuple(range((k-1)*n,k*n))];o=mesh('lo',[tuple(q) for q in v],f,m,True);s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=2;return o
def area(x,y,z,sx,sy,e,c,tx,ty):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=c;o=bpy.data.objects.new('a',l);col.objects.link(o);o.location=(x,y,z);o.rotation_euler=(Vector((tx,ty,0))-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler()

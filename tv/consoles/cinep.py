# Console portable originale + cinématique. usage: con.py sortie mode(fixe|film) largeur spp [i0 i1]
import bpy, bmesh, sys, math
from mathutils import Vector, Euler, Matrix
out,mode,LX,spp=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
D='/home/claude/tv3d/essai/'
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; c=S.cycles; c.samples=spp; c.use_denoising=True; c.max_bounces=4; c.transmission_bounces=5; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.caustics_reflective=False; c.caustics_refractive=False
S.view_settings.view_transform='Standard'; S.render.film_transparent=True; W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[1].default_value=0
def mat(n,col,r,met=0,coat=0,bump=0,ech=260,sss=0,trans=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; p=t.nodes['Principled BSDF']; I=p.inputs; I['Base Color'].default_value=(*col,1); I['Roughness'].default_value=r; I['Metallic'].default_value=met; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.06; I['Subsurface Weight'].default_value=sss; I['Transmission Weight'].default_value=trans
    if sss: I['Subsurface Radius'].default_value=(.05,.04,.03); I['Subsurface Scale'].default_value=.5
    if bump:
        o=t.nodes.new('ShaderNodeTexCoord'); z=t.nodes.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=ech; z.inputs['Detail'].default_value=3; b=t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.004; t.links.new(o.outputs['Object'],z.inputs['Vector']); t.links.new(z.outputs['Fac'],b.inputs['Height']); t.links.new(b.outputs[0],I['Normal'])
    return m
coque=mat('coque',(.80,.745,.66),.34,0,.22,.10,170); dosm=mat('dos',(.055,.056,.064),.42,0,.1,.12,170); verre=mat('verre',(.004,.004,.006),.09,0,1); cuivre=mat('cuivre',(.93,.50,.29),.20,1); caout=mat('caout',(.022,.022,.027),.46,0,.15,.10,300); trou=mat('trou',(.002,.002,.002),.8); plast=mat('plast',(.065,.07,.085),.40,0,.1,.12,150); grav=mat('grav',(.30,.26,.22),.5)
racine=bpy.data.objects.new('racine',None); S.collection.objects.link(racine); cart=bpy.data.objects.new('cart',None); S.collection.objects.link(cart); cart.parent=racine
def fin(o,m,par=racine): o.data.materials.append(m); o.parent=par; return o
def plaque(x,z,w,h,r,y0,y1,m,b=0,par=racine,seg=10): # plaque à coins ronds, face vers -y
    me=bpy.data.meshes.new('p'); bm=bmesh.new(); v=[]
    for cx,cz,a in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(seg+1): t=math.radians(a+90*i/seg); v.append(bm.verts.new((x+cx+r*math.cos(t),y0,z+cz+r*math.sin(t))))
    f=bm.faces.new(v); e=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,verts=[q for q in e['geom'] if isinstance(q,bmesh.types.BMVert)],vec=(0,y1-y0,0)); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new('p',me); S.collection.objects.link(o)
    if b: k=o.modifiers.new('b','BEVEL'); k.width=b; k.segments=5; k.limit_method='ANGLE'; k.angle_limit=math.radians(40)
    return fin(o,m,par)
def lisser(o,a=32):
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    for k in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=k.name)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(a)); k=o.modifiers.new('n','WEIGHTED_NORMAL'); k.keep_sharp=True
def moins(o,cut): k=o.modifiers.new('x','BOOLEAN'); k.object=cut; k.operation='DIFFERENCE'; k.solver='EXACT'; cut.hide_render=True
def cyl(x,z,r,y0,y1,m,b=0,n=64,par=racine):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=abs(y1-y0),vertices=n,location=(x,(y0+y1)/2,z),rotation=(math.pi/2,0,0)); o=bpy.context.object; bpy.ops.object.transform_apply(location=True,rotation=True)
    if b: k=o.modifiers.new('b','BEVEL'); k.width=b; k.segments=5; k.limit_method='ANGLE'; k.angle_limit=math.radians(40)
    return fin(o,m,par)
def texte(s,x,z,t_,y,m,par=racine):
    cu=bpy.data.curves.new('t','FONT'); cu.body=s; cu.size=t_; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.space_character=1.5; cu.extrude=.0012; cu.font=bpy.data.fonts.load(D+'r.ttf'); o=bpy.data.objects.new('t',cu); S.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(math.pi/2,0,0); o.data.materials.append(m); o.parent=par

def em(n,c,f):
    m=mat(n,(.02,.02,.02),.3); I=m.node_tree.nodes['Principled BSDF'].inputs; I['Emission Color'].default_value=(*c,1); I['Emission Strength'].default_value=f; return m
def poly(pts,y0,y1,m,b=0,seg=4):
    me=bpy.data.meshes.new('p'); bm=bmesh.new(); f=bm.faces.new([bm.verts.new((x,y0,z)) for x,z in pts]); e=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,verts=[q for q in e['geom'] if isinstance(q,bmesh.types.BMVert)],vec=(0,y1-y0,0)); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('p',me); S.collection.objects.link(o)
    if b: q=o.modifiers.new('b','BEVEL'); q.width=b; q.segments=seg; q.limit_method='ANGLE'; q.angle_limit=math.radians(25)
    return fin(o,m)
def octo(w,h,c,d=0): a,b=w/2-d,h/2-d; c=c-d*.586; return [(-a+c,-b),(a-c,-b),(a,-b+c),(a,b-c),(a-c,b),(-a+c,b),(-a,b-c),(-a,-b+c)]
def image(w,h,x,z,y,f,force):
    me=bpy.data.meshes.new('e'); me.from_pydata([(x-w/2,y,z-h/2),(x+w/2,y,z-h/2),(x+w/2,y,z+h/2),(x-w/2,y,z+h/2)],[],[(0,1,2,3)]); uv=me.uv_layers.new(); [setattr(uv.data[i],'uv',q) for i,q in enumerate(((0,0),(1,0),(1,1),(0,1)))]
    o=bpy.data.objects.new('e',me); S.collection.objects.link(o); m=mat('im',(.004,.004,.006),.08,0,1); t=m.node_tree; i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(D+f); i.interpolation='Closest'; p=t.nodes['Principled BSDF']; t.links.new(i.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=force; return fin(o,m)
def vis(x,z,y,r=.03):
    lisser(cyl(x,z,r,y-.012,y+.01,acier,.005,32)); cyl(x,z,r*.5,y-.0135,y,trou,0,6)
def bouton(x,z,r,y,h,m,col,creux=True):
    a=cyl(x,z,r*1.22,y-.018,y+.01,col,.008); lisser(a); b=cyl(x,z,r,y-h,y+.02,m,.02)
    if creux:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r*2.6,segments=64,ring_count=32,location=(x,y-h-r*2.6+.022,z)); c=bpy.context.object; c.parent=racine; c.data.materials.append(m); moins(b,c)
    lisser(b,40)
acier=mat('acier',(.55,.56,.6),.25,1); bleu=mat('bleu',(.012,.028,.12),.36,0,.35,.14,190); jaune=mat('jaune',(.95,.55,.03),.24,0,.6); noirp=mat('noirp',(.012,.012,.016),.35,0,.3,.1,220); neon=em('neon',(.05,.42,1),7); cadre=mat('cadre',(.006,.006,.009),.12,0,1); blanc=mat('blanc',(.85,.83,.78),.35)
laiton=mat('laiton',(.90,.62,.27),.42,1); ivoire=mat('ivoire',(.82,.76,.64),.28,0,.5)
def ecran(w,h,z,y,bord=.10): lisser(plaque(0,z,w+2*bord,h+2*bord,.07,y-.03,y+.04,cadre,.014)); image(w,h,0,z,y-.0305,'jeu6.png',1.05)

def nd(m): return m.node_tree.nodes,m.node_tree.links,m.node_tree.nodes['Principled BSDF']
# noyer huilé, même famille que la planche de l'étagère
import os
TEINTES={'noyer':((.040,.021,.012),(.082,.044,.025),(.135,.074,.042)),'fume':((.011,.0095,.009),(.022,.019,.017),(.040,.034,.030)),'miel':((.27,.145,.062),(.40,.235,.110),(.52,.325,.165)),'cendre':((.115,.098,.080),(.185,.160,.132),(.27,.238,.200))}
K0,K1,K2=TEINTES[dict(gbc='miel',gb='fume')[os.environ['CONSOLE']]]
bois=mat('bois',(.2,.08,.03),.58,0,0); N,Lk,p=nd(bois); co=N.new('ShaderNodeTexCoord')
def bruit(ech,sc,det,dist): mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=ech; Lk.new(co.outputs['Object'],mp.inputs[0]); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=det; n.inputs['Distortion'].default_value=dist; Lk.new(mp.outputs[0],n.inputs['Vector']); return n
n1=bruit((5,5,.42),2.1,8,.9); n2=bruit((95,95,1.6),2,4,.1); cr=N.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=.30; e[0].color=(*K0,1); e[1].position=.74; e[1].color=(*K2,1); q=e.new(.5); q.color=(*K1,1); Lk.new(n1.outputs['Fac'],cr.inputs[0])
r2=N.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position=.36; r2.color_ramp.elements[0].color=(.62,.58,.55,1); r2.color_ramp.elements[1].position=.56; Lk.new(n2.outputs['Fac'],r2.inputs[0]); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.55; Lk.new(cr.outputs[0],mx.inputs[6]); Lk.new(r2.outputs[0],mx.inputs[7]); Lk.new(mx.outputs[2],p.inputs['Base Color'])
bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.10; bp.inputs['Distance'].default_value=.01; Lk.new(n2.outputs['Fac'],bp.inputs['Height']); Lk.new(bp.outputs[0],p.inputs['Normal'])
# façade gainée de cuir noir grainé
cuir=mat('cuir',(.013,.012,.012),.42,0,.12); N,Lk,p=nd(cuir); co=N.new('ShaderNodeTexCoord'); v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=34; v.feature='DISTANCE_TO_EDGE'; Lk.new(co.outputs['Object'],v.inputs['Vector']); bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.006; Lk.new(v.outputs['Distance'],bp.inputs['Height']); Lk.new(bp.outputs[0],p.inputs['Normal'])
laiton=mat('laiton',(.93,.63,.27),.30,.86); brosse=mat('brosse',(.95,.66,.30),.40,.62); grave=mat('grave',(.022,.011,.004),.6); ambre=em('ambre',(1,.42,.06),5)

CO=os.environ['CONSOLE']
if CO=='gbc':
    # Trois portables droites originales : a galet vertical, b deux matières, c coins de laiton
    F='b'; Y=-.2; R_={'a':.98,'b':.95,'c':.95}[F]; H_={'a':3.06,'b':3.0,'c':3.0}[F]; C_=.62
    def arc(d=0):
        A,B=R_-d,H_/2-d
        if F=='a':
            r=[]
            for i in range(240): t=math.tau*i/240; c_,s_=math.cos(t),math.sin(t); r.append((A*math.copysign(abs(c_)**(2/4.2),c_),B*math.copysign(abs(s_)**(2/6.2),s_)))
            return r
        q={'b':.30,'c':.17}[F]; q=max(.02,q-d); return [(sx*(A-q)+q*math.cos(math.radians(a+90*i/16)),sz*(B-q)+q*math.sin(math.radians(a+90*i/16))) for sx,sz,a in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)) for i in range(17)]
    laque=mat('laque',(.010,.010,.012),.16,0,1); resine=mat('resine',(.62,.035,.018),.16,0,1); creme=mat('creme',(.90,.80,.60),.4)
    lisser(poly(arc(),Y,-.02,bois,.085 if F!='c' else .05,7)); ar=poly(arc(),.005,.27,bois,.085 if F!='c' else .05,7); moins(ar,plaque(0,H_/2,.96,1.34,.03,.055,.205,trou)); lisser(ar); lisser(poly(arc(-.006),-.022,.007,laiton,.006))
    def anneau(d,l,y0,y1,m): o=poly(arc(d),y0,y1,m); moins(o,poly(arc(d+l),y0-.1,y1+.1,trou)); lisser(o)
    if F!='b': anneau(.085 if F=='a' else .07,.012,Y-.0035,Y+.02,laiton)
    SW,SH,SZ=1.26,1.134,C_+.02
    if F=='b': # moitié basse gainée de cuir, jonc de laiton entre les deux matières
        o=poly(arc(.075),Y-.008,Y+.03,cuir,.004); moins(o,plaque(0,1.0,4,2.32,.01,Y-.2,Y+.2,trou)); lisser(o); lisser(plaque(0,-.160,2*(R_-.06),.030,.014,Y-.016,Y+.02,laiton,.006))
    if F=='c': # quatre coins de laiton vissés, comme une malle
        for sx in (-1,1):
            for sz in (-1,1):
                o=poly(arc(-.012),Y-.016,.285,laiton,.030,5); moins(o,plaque(0,0,2*(R_-.30),8,.01,-1,1,trou)) ; moins(o,plaque(-sx*1.0,0,2.0,8,.01,-1,1,trou)); moins(o,plaque(0,-sz*(.30+.0),8,2*(H_/2),.01,-1,1,trou)); moins(o,plaque(sx*(R_-.36),sz*(H_/2-.36),.44,.44,.20,-1,Y+.0,trou)); lisser(o)
                cyl(sx*(R_-.075),sz*(H_/2-.075),.020,Y-.026,Y,brosse,.005,24)
    lisser(plaque(0,SZ,SW+.29,SH+.27,.12,Y-.012,Y+.04,laiton,.008)); lisser(plaque(0,SZ,SW+.26,SH+.24,.105,Y-.016,Y+.04,cuir if F!='b' else laque,.010)); lisser(plaque(0,SZ,SW+.10,SH+.10,.06,Y-.022,Y+.04,cadre,.010)); pass
    X,Z=-.46,C_-1.18
    o=cyl(X,Z,.262,Y-.014,Y+.03,laiton,.008,96); moins(o,cyl(X,Z,.244,Y-.1,Y+.1,trou,0,96)); lisser(o); cyl(X,Z,.246,Y-.0095,Y+.02,noirp,0,96)
    L_,l_=.204,.068; r_=[(-l_,-L_),(l_,-L_),(l_,-l_),(L_,-l_),(L_,l_),(l_,l_),(l_,L_),(-l_,L_),(-l_,l_),(-L_,l_),(-L_,-l_),(-l_,-l_)]
    o=poly([(X+x,Z+z) for x,z in r_],Y-.066,Y+.01,laque,.014)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.18,segments=64,ring_count=32,location=(X,Y-.066-.18+.012,Z)); q=bpy.context.object; q.parent=racine; q.data.materials.append(laque); moins(o,q); lisser(o)
    for i in range(4): t_=i*math.pi/2; o=poly([(-.024,-.015),(.024,-.015),(0,.023)],Y-.0672,Y-.06,creme); o.location=(X+.148*math.sin(t_),0,Z+.148*math.cos(t_)); o.rotation_euler=(0,t_,0)
    bx=.46; o=plaque(bx,Z,.70,.37,.18,Y-.014,Y+.03,laiton,.008); moins(o,plaque(bx,Z,.668,.338,.165,Y-.1,Y+.1,trou)); lisser(o); plaque(bx,Z,.672,.342,.167,Y-.0095,Y+.02,noirp)
    for dx,t_ in ((-.163,'B'),(.163,'A')): lisser(cyl(bx+dx,Z,.134,Y-.064,Y+.01,resine,.030,96),40); texte(t_,bx+dx,Z-.002,.13,Y-.0655,creme)
    for x,t_ in ((-.17,'SELECT'),(.17,'START')): z=C_-1.575; lisser(plaque(x,z,.23,.070,.034,Y-.012,Y+.02,laiton,.005)); lisser(plaque(x,z,.204,.046,.022,Y-.030,Y+.01,laque,.010)); texte(t_,x,z-.080,.040,Y-.0085,creme)
    pz=C_-1.845; lisser(plaque(0,pz,.98,.150,.03,Y-.020,Y+.01,brosse,.007)); lisser(plaque(0,pz,.945,.113,.018,Y-.0208,Y,grave)); lisser(plaque(0,pz,.937,.105,.016,Y-.0216,Y,brosse)); texte('KOALARCADE',.075,pz-.002,.069,Y-.0222,grave)
    kx,kz=-.375,pz; Yk=Y+.0042
    for dx in (-.046,.046):
        for ex,ez,er in ((0,.006,.026),(.014*(1 if dx>0 else -1),.014,.017),(.017*(1 if dx>0 else -1),-.006,.016)): cyl(kx+dx+ex,kz+ez,er,Yk-.0262,Y,grave,0,40)
        cyl(kx+dx,kz+.006,.012,Yk-.0268,Y,brosse,0,30)
    plaque(kx,kz-.006,.080,.080,.038,Yk-.0264,Y,grave); plaque(kx,kz-.013,.020,.032,.010,Yk-.0272,Y,brosse)
    for dx in (-.022,.022): cyl(kx+dx,kz+.006,.0053,Yk-.0272,Y,brosse,0,20)
    cyl(.66,pz,.026,Y-.014,Y+.02,laiton,.004,40); cyl(.66,pz,.016,Y-.020,Y,ambre,.004,24)
    for i in range(3): cyl(-.66,pz+(i-1)*.045,.013,Y-.0095,Y,trou,0,20); cyl(-.615,pz+(i-1)*.045,.013,Y-.0095,Y,trou,0,20); cyl(-.705,pz+(i-1)*.045,.013,Y-.0095,Y,trou,0,20)
else:
    # Trois portables droites originales : a galet vertical, b deux matières, c coins de laiton
    F='c'; Y=-.2; R_=.97; H_=2.92; C_=.575; DOS=.46
    def arc(d=0):
        A,B=R_-d,H_/2-d
        if F=='a':
            r=[]
            for i in range(240): t=math.tau*i/240; c_,s_=math.cos(t),math.sin(t); r.append((A*math.copysign(abs(c_)**(2/5.0),c_),B*math.copysign(abs(s_)**(2/7.0),s_)))
            return r
        q=.105; q=max(.02,q-d); return [(sx*(A-q)+q*math.cos(math.radians(a+90*i/16)),sz*(B-q)+q*math.sin(math.radians(a+90*i/16))) for sx,sz,a in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)) for i in range(17)]
    laque=mat('laque',(.010,.010,.012),.16,0,1); resine=mat('resine',(.62,.035,.018),.16,0,1); creme=mat('creme',(.90,.80,.60),.4)
    lisser(poly(arc(),Y,-.02,bois,.055,7)); ar=poly(arc(),.005,DOS,bois,.055,7); moins(ar,plaque(0,H_/2,.96,1.34,.03,.055,.205,trou)); lisser(ar); lisser(poly(arc(-.006),-.022,.007,laiton,.006))
    def anneau(d,l,y0,y1,m): o=poly(arc(d),y0,y1,m); moins(o,poly(arc(d+l),y0-.1,y1+.1,trou)); lisser(o)
    if F=='a': anneau(.095,.012,Y-.0035,Y+.02,laiton)
    SW,SH,SZ=1.26,1.134,C_+.02
    if F=='b': # moitié basse gainée de cuir, jonc de laiton entre les deux matières
        o=poly(arc(.075),Y-.008,Y+.03,cuir,.004); moins(o,plaque(0,1.0,4,2.32,.01,Y-.2,Y+.2,trou)); lisser(o); lisser(plaque(0,-.160,2*(R_-.06),.030,.014,Y-.016,Y+.02,laiton,.006))
    if F=='d': # grande façade de cuir cerclée de laiton, dans un cadre de bois
        lisser(poly(arc(.072),Y-.007,Y+.03,laiton,.005)); lisser(poly(arc(.086),Y-.0085,Y+.03,cuir,.003))
    if F=='c': # l'inverse : cuir autour de l'écran, bois sous les boutons, flancs gainés
        o=poly(arc(.075),Y-.008,Y+.03,cuir,.004); moins(o,plaque(0,-2.17,4,4.0,.01,Y-.2,Y+.2,trou)); lisser(o); lisser(plaque(0,-.185,2*(R_-.06),.030,.014,Y-.016,Y+.02,laiton,.006))
    lisser(plaque(0,SZ,SW+.29,SH+.27,.065,Y-.012,Y+.04,laiton,.008)); lisser(plaque(0,SZ,SW+.26,SH+.24,.052,Y-.016,Y+.04,cuir if F=='a' else laque,.010)); lisser(plaque(0,SZ,SW+.10,SH+.10,.035,Y-.022,Y+.04,cadre,.010)); pass
    X,Z=-.46,C_-1.18
    o=cyl(X,Z,.262,Y-.014,Y+.03,laiton,.008,96); moins(o,cyl(X,Z,.244,Y-.1,Y+.1,trou,0,96)); lisser(o); cyl(X,Z,.246,Y-.0095,Y+.02,noirp,0,96)
    L_,l_=.204,.068; r_=[(-l_,-L_),(l_,-L_),(l_,-l_),(L_,-l_),(L_,l_),(l_,l_),(l_,L_),(-l_,L_),(-l_,l_),(-L_,l_),(-L_,-l_),(-l_,-l_)]
    o=poly([(X+x,Z+z) for x,z in r_],Y-.066,Y+.01,laque,.014)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.18,segments=64,ring_count=32,location=(X,Y-.066-.18+.012,Z)); q=bpy.context.object; q.parent=racine; q.data.materials.append(laque); moins(o,q); lisser(o)
    for i in range(4): t_=i*math.pi/2; o=poly([(-.024,-.015),(.024,-.015),(0,.023)],Y-.0672,Y-.06,creme); o.location=(X+.148*math.sin(t_),0,Z+.148*math.cos(t_)); o.rotation_euler=(0,t_,0)
    bx=.46; o=plaque(bx,Z,.70,.37,.18,Y-.014,Y+.03,laiton,.008); moins(o,plaque(bx,Z,.668,.338,.165,Y-.1,Y+.1,trou)); lisser(o); plaque(bx,Z,.672,.342,.167,Y-.0095,Y+.02,noirp)
    for dx,t_ in ((-.163,'B'),(.163,'A')): lisser(cyl(bx+dx,Z,.134,Y-.064,Y+.01,resine,.030,96),40); texte(t_,bx+dx,Z-.002,.13,Y-.0655,creme)
    for x,t_ in ((-.17,'SELECT'),(.17,'START')): z=C_-1.575; lisser(plaque(x,z,.23,.070,.034,Y-.012,Y+.02,laiton,.005)); lisser(plaque(x,z,.204,.046,.022,Y-.030,Y+.01,laque,.010)); texte(t_,x,z-.080,.040,Y-.0085,creme)
    pz=C_-1.845; lisser(plaque(0,pz,.98,.150,.03,Y-.020,Y+.01,brosse,.007)); lisser(plaque(0,pz,.945,.113,.018,Y-.0208,Y,grave)); lisser(plaque(0,pz,.937,.105,.016,Y-.0216,Y,brosse)); texte('KOALARCADE',.075,pz-.002,.069,Y-.0222,grave)
    kx,kz=-.375,pz; Yk=Y+.0042
    for dx in (-.046,.046):
        for ex,ez,er in ((0,.006,.026),(.014*(1 if dx>0 else -1),.014,.017),(.017*(1 if dx>0 else -1),-.006,.016)): cyl(kx+dx+ex,kz+ez,er,Yk-.0262,Y,grave,0,40)
        cyl(kx+dx,kz+.006,.012,Yk-.0268,Y,brosse,0,30)
    plaque(kx,kz-.006,.080,.080,.038,Yk-.0264,Y,grave); plaque(kx,kz-.013,.020,.032,.010,Yk-.0272,Y,brosse)
    for dx in (-.022,.022): cyl(kx+dx,kz+.006,.0053,Yk-.0272,Y,brosse,0,20)
    cyl(.66,pz,.026,Y-.014,Y+.02,laiton,.004,40); cyl(.66,pz,.016,Y-.020,Y,ambre,.004,24)
    for i in range(3): cyl(-.66,pz+(i-1)*.045,.013,Y-.0095,Y,trou,0,20); cyl(-.615,pz+(i-1)*.045,.013,Y-.0095,Y,trou,0,20); cyl(-.705,pz+(i-1)*.045,.013,Y-.0095,Y,trou,0,20)
EE,XX,D1,D2,DQ,PL=dict(gbc=(.325,-3.11,4.30,4.52,4.78,.53),gb=(.374,-3.06,4.80,5.06,5.32,.62))[CO]
me=bpy.data.meshes.new('e'); me.from_pydata([(-SW/2,Y-.0225,SZ-SH/2),(SW/2,Y-.0225,SZ-SH/2),(SW/2,Y-.0225,SZ+SH/2),(-SW/2,Y-.0225,SZ+SH/2)],[],[(0,1,2,3)]); uv=me.uv_layers.new(); [setattr(uv.data[i],'uv',q) for i,q in enumerate(((0,0),(1,0),(1,1),(0,1)))]
ecr=bpy.data.objects.new('ecran',me); S.collection.objects.link(ecr)
em=bpy.data.materials.new('em'); em.use_nodes=True; t=em.node_tree; p=t.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(.004,.004,.006,1); p.inputs['Roughness'].default_value=.09; p.inputs['Coat Weight'].default_value=1; p.inputs['Coat Roughness'].default_value=.04
ta=t.nodes.new('ShaderNodeTexImage'); ta.image=bpy.data.images.load(D+'boot.png'); tb=t.nodes.new('ShaderNodeTexImage'); tb.image=bpy.data.images.load(D+dict(gbc='ecran_gbc.png',gb='ecran_gb.png')[CO]); tb.interpolation='Closest'; mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; t.links.new(ta.outputs[0],mx.inputs[6]); t.links.new(tb.outputs[0],mx.inputs[7]); t.links.new(mx.outputs[2],p.inputs['Emission Color']); fin(ecr,em)
ps=p; ps.inputs['Emission Strength'].default_value=1; mx.inputs[0].default_value=1

H=H_
cuivre=laiton; plast=mat('plast',(.036,.034,.033),.42,0,.1,.12,150)
# cartouche : repère au bas, glissée dans la fente
CW,CH=.90,1.0
k=plaque(0,CH/2,CW,CH,.045,.066,.189,plast,.014,cart); moins(k,plaque(0,CH*.55,.74,.62,.03,0,.074,trou,0,cart)); moins(k,plaque(0,CH*.55,.74,.62,.03,.181,.3,trou,0,cart))
for i in range(5): moins(k,plaque(0,CH-.035-i*.022+.0,.34,.009,.004,0,.074,trou,0,cart))
lisser(k); me=bpy.data.meshes.new('l'); x,z0,z1=.362,CH*.55-.302,CH*.55+.302
me.from_pydata([(-x,.0725,z0),(x,.0725,z0),(x,.0725,z1),(-x,.0725,z1),(x,.1825,z0),(-x,.1825,z0),(-x,.1825,z1),(x,.1825,z1)],[],[(0,1,2,3),(4,5,6,7)]); uv=me.uv_layers.new(); [setattr(uv.data[i],'uv',((0,0),(1,0),(1,1),(0,1))[i%4]) for i in range(8)]
lb=bpy.data.objects.new('l',me); S.collection.objects.link(lb); lm=mat('lab',(0,0,0),.5,0,0); lm.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.10; fin(lb,lm,cart)
plaque(0,.012,.78,.05,.01,.09,.165,trou,0,cart)
for i in range(16): plaque(-.33+i*.044,.055,.026,.10,.004,.060,.0675,cuivre,0,cart)
IN=H/2-.60; VC=[o for o in cart.children if not o.hide_render]
lp=ambre.node_tree.nodes['Principled BSDF']
if mode!='film':
    for o in VC: o.hide_render=True
def aire(loc,vers,sx,sy,w,co,gl=True): d=bpy.data.lights.new('l','AREA'); d.shape='RECTANGLE'; d.size=sx; d.size_y=sy; d.energy=w; d.color=co; o=bpy.data.objects.new('l',d); o.location=loc; o.rotation_euler=(Vector(vers)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o); o.visible_glossy=gl
PASSE=os.environ.get('PASSE','base')
def masquer(): # rouge : lumière reçue par l'étiquette ; vert : écran ; tout le reste noir
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        t=m.node_tree; I=t.nodes['Principled BSDF'].inputs
        for n in ('Base Color','Emission Color','Emission Strength'):
            for l in list(I[n].links): t.links.remove(l)
        if t.animation_data: t.animation_data_clear()
        for n in ('Specular IOR Level','Coat Weight','Metallic','Subsurface Weight','Transmission Weight','Emission Strength'): I[n].default_value=0
        I['Base Color'].default_value=(.5,0,0,1) if m is lm else (0,0,0,1)
        if m is em: I['Emission Color'].default_value=(0,1,0,1); I['Emission Strength'].default_value=1
    for l in bpy.data.lights: l.color=(1,1,1)
S.render.resolution_x=LX; HAUT=os.environ.get('HAUT'); S.render.resolution_y=LX*9//(8 if HAUT else 16); S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
if PASSE=='apercu':
    t_=lm.node_tree; ti=t_.nodes.new('ShaderNodeTexImage'); ti.image=bpy.data.images.load(D+'etiq.png'); t_.links.new(ti.outputs[0],t_.nodes['Principled BSDF'].inputs['Base Color'])
if mode=='film':
    cam=bpy.data.cameras.new('c'); cam.sensor_width=36; cam.lens=3250/1920*36; cam.shift_y=-688/1920; cam.clip_start=.05; cam.sensor_fit='HORIZONTAL'; K=bpy.data.objects.new('c',cam); K.location=(0,-13,3); K.rotation_euler=(math.pi/2,0,0); S.collection.objects.link(K); S.camera=K

    def aire(loc,vers,sx,sy,w,co,gl=True):
        d=bpy.data.lights.new('l','AREA'); d.shape='RECTANGLE'; d.size=sx; d.size_y=sy; d.energy=w; d.color=co; o=bpy.data.objects.new('l',d); o.location=loc; o.rotation_euler=(Vector(vers)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o); o.visible_glossy=gl and co!=(1,.95,.90); return d
    AX=(0,1/math.hypot(1,688/3250),-(688/3250)/math.hypot(1,688/3250)) # axe du regard au centre de l'image
    def axe(dist,x=0,dy=0): a=Vector(AX); return Vector((x,-13,3))+a*dist+Vector((0,0,dy))
    INC=-math.atan(688/3250) # pour faire face à la caméra
    IPS=30; S.render.fps=IPS; S.render.use_motion_blur=True; S.render.motion_blur_shutter=.45
    li=lambda a,b,t:max(0,min(1,(t-a)/(b-a))); ss=lambda a,b,t:(lambda x:x*x*x*(x*(6*x-15)+10))(li(a,b,t)); out3=lambda a,b,t:1-(1-li(a,b,t))**3
    X=XX; E=EE; r=math.radians; CHOC=1.62; A0=(Vector((X,0,.075+H/2*E)),(r(-10),0,r(13)))
    P1=(axe(D1,.02,-.24),(r(34),r(-5),r(-24))); P2=(axe(D2,0,-.06),(0,0,0)); dF=E*SH*3250/1080; P3=(axe(dF)+Vector((0,.2225*E,-SZ*E)),(0,0,0))
    T=(X,0,.45); Lx=[aire((X-2.4,-5.0,4.4),T,2.2,1.2,300,(1,.88,.74)),aire((X+2.2,-1.2,1.9),T,.5,2.2,95,(.62,.52,1)),aire((X-2.2,-.6,1.5),T,.4,1.8,42,(1,.66,.38)),aire((X,-.05,2.3),T,2.6,.16,48,(.62,.48,1)),aire((X+.3,-7,1.0),T,3,1.2,60,(1,.95,.88),False),aire((X+1.3,-5,3.2),T,.25,2.2,14,(1,.95,.9))]
    Q=axe(DQ); q=lambda x,y,z:tuple(Q+Vector((x,y,z)))
    Ls=[aire(q(-2.3,-1.3,2.3),Q,1.7,1.1,430,(1,.92,.82)),aire(q(1.9,1.7,.7),Q,.35,2.6,215,(.58,.42,1)),aire(q(-1.9,2.0,.2),Q,.3,2.4,170,(1,.62,.34)),aire(q(0,1.0,2.4),Q,3.2,.22,190,(1,.95,.92)),aire(q(.5,-3.2,-.5),Q,2.6,.8,105,(1,.95,.90)),aire(q(1.25,-2.0,.95),Q,.10,1.6,2.2,(.95,.95,1))]
    ex=[l.energy for l in Lx]; es=[l.energy for l in Ls]
    fl=bpy.data.lights.new('f','POINT'); fl.color=(.56,.34,1); fl.shadow_soft_size=.12; fo=bpy.data.objects.new('f',fl); S.collection.objects.link(fo); fo.parent=racine; fo.location=(0,.13,H/2+.16)
    racine.rotation_mode=cart.rotation_mode='XYZ'; racine.scale=(E,)*3
    def etat(t):
        a=ss(0,1.0,t); b=ss(1.72,2.42,t); k=ss(2.42,3.25,t)
        def m(i): return A0[i],P1[i],P2[i],P3[i]
        p0,p1,p2,p3=m(0); L_=p0.lerp(p1,a)+Vector((0,-1.2,.5))*math.sin(a*math.pi)*.35; L_=L_.lerp(p2,b).lerp(p3,k)
        R=[((m(1)[0][i]*(1-a)+m(1)[1][i]*a)*(1-b)+m(1)[2][i]*b) for i in range(3)]; R[2]+=math.sin(a*math.pi)*r(-16)
        u=t-CHOC; rec=math.exp(-u*13)*math.sin(u*38)*.035 if u>0 else 0; L_=L_+Vector((0,0,-rec)); R[0]+=rec*.5
        d=out3(.42,1.34,t); z=IN+(1.07+2.6*(1-d)); z+=-(1.07-.50)*ss(1.24,1.44,t); g=li(1.46,CHOC,t)**2.2; z=z+(IN-z)*g
        cz=(1-d)*math.tau*.95+r(24)*(1-ss(.9,1.34,t)); 
        return L_,R,(1.2*(1-d)**1.5,.0-.5*(1-d),z),(r(-16)*(1-d),r(10)*(1-d),cz)
    CZ=.1275 # axe de la cartouche
    N=int(3.3*IPS)+1
    for f in range(-1,N+2):
        t=f/IPS; l,R,cl,cr=etat(t); racine.location=l; racine.rotation_euler=R; M=Matrix.Translation((0,CZ,0))@Euler(cr).to_matrix().to_4x4()@Matrix.Translation((0,-CZ,0)); cart.location=Vector(cl)+M.to_translation(); cart.rotation_euler=Euler(cr)
        for o in (racine,cart): o.keyframe_insert('location',frame=f); o.keyframe_insert('rotation_euler',frame=f)
        for w,e in zip(Lx,ex): w.energy=e*(1-ss(.08,.85,t)); w.keyframe_insert('energy',frame=f)
        for w,e in zip(Ls,es): w.energy=e*ss(.08,.85,t)*(1-.6*ss(2.55,3.2,t)); w.keyframe_insert('energy',frame=f)
        fl.energy=(9*math.exp(-(t-CHOC)*5) if t>=CHOC else 0); fl.keyframe_insert('energy',frame=f)
        lp.inputs['Emission Strength'].default_value=5*(1-ss(.05,.4,t)) if t<1 else 9*li(CHOC,CHOC+.06,t); lp.inputs['Emission Strength'].keyframe_insert('default_value',frame=f)
        ps.inputs['Emission Strength'].default_value=0
        if PASSE=='apercu': ps.inputs['Emission Strength'].default_value=.95*(1-ss(.3,.95,t)) if t<1.5 else ss(1.86,2.1,t); ps.inputs['Emission Strength'].keyframe_insert('default_value',frame=f); mx.inputs[0].default_value=1 if t<1.5 else ss(2.28,2.52,t); mx.inputs[0].keyframe_insert('default_value',frame=f)
        for o in VC: o.hide_render=t<.43; o.keyframe_insert('hide_render',frame=f)
    L_=[int(x) for x in sys.argv[7].split(',')] if len(sys.argv)>7 else range(int(sys.argv[5]),int(sys.argv[6]))
    import json
    DEMI=.5 if os.environ.get('DEMI') else 0 # images intermédiaires, pour 60 par seconde
    from bpy_extras.object_utils import world_to_camera_view as vue
    if PASSE=='coins':
        R_=[]
        def coins(o,ids): return [[round(q.x*1920,2),round((1-q.y)*1080,2)] for q in (vue(S,K,o.matrix_world@o.data.vertices[i].co) for i in ids)]
        for f in L_:
            d={'e':[],'l':[]}
            for g in (f+DEMI-.225,f+DEMI+.225):
                S.frame_set(math.floor(g),subframe=g-math.floor(g)); bpy.context.view_layer.update(); d['e'].append(coins(ecr,(0,1,2,3)))
            vus=[]
            for g in (f+DEMI-.225,f+DEMI+.225):
                S.frame_set(math.floor(g),subframe=g-math.floor(g)); bpy.context.view_layer.update(); M=lb.matrix_world; n=(M.to_3x3()@Vector((0,1,0))); vers=K.location-M.translation; vus.append(n.dot(vers)>0)
                d['l'].append(coins(lb,(4,5,6,7) if vus[0] else (0,1,2,3)))
            R_.append(d)
        json.dump(R_,open(out,'w')); sys.exit()
    if PASSE=='masque': masquer(); S.render.use_motion_blur=True
    for f in L_:
        n=out%f
        if os.path.exists(n): continue
        S.frame_set(f,subframe=DEMI); S.render.filepath=n+'.tmp.png'; bpy.ops.render.render(write_still=True); os.rename(n+'.tmp.png',n)

    sys.exit()
if mode=='etagere':
    E=EE; X0=XX; racine.scale=(E,)*3; racine.rotation_euler=(math.radians(-10),0,math.radians(13)); racine.location=(X0,0,.075+H_/2*E)
    socb=bois
    def bloc(x,y,z,sx,sy,sz,m,b): bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z)); o=bpy.context.object; o.scale=(sx,sy,sz); bpy.ops.object.transform_apply(location=False,rotation=False); q=o.modifiers.new('b','BEVEL'); q.width=b; q.segments=4; o.rotation_euler=(0,0,math.radians(13)); o.data.materials.append(m); bpy.ops.object.shade_smooth_by_angle(angle=.6)
    bloc(X0,.03,.035,PL,.36,.07,socb,.016); bloc(X0+.034,-.145,.090,PL-.10,.018,.05,laiton,.006)
    for loc,rot in (((0,0,0),(0,0,0)),((0,.42,1),(math.pi/2,0,0))): bpy.ops.mesh.primitive_plane_add(size=14,location=loc,rotation=rot); o=bpy.context.object; o.is_shadow_catcher=True; o.data.materials.append(mat('sc',(.3,.3,.3),.5))
    T=(X0,0,.45); aire((X0-2.4,-5.0,4.4),T,2.2,1.2,300,(1,.88,.74)); aire((X0+2.2,-1.2,1.9),T,.5,2.2,95,(.62,.52,1)); aire((X0-2.2,-.6,1.5),T,.4,1.8,42,(1,.66,.38)); aire((X0,-.05,2.3),T,2.6,.16,48,(.62,.48,1)); aire((X0+.3,-7,1.0),T,3,1.2,60,(1,.95,.88),False); aire((X0+1.3,-5,3.2),T,.25,2.2,14,(1,.95,.9))
    cam=bpy.data.cameras.new('c'); cam.sensor_width=36; cam.lens=3250/1920*36; cam.shift_y=-688/1920; K=bpy.data.objects.new('c',cam); K.location=(0,-13,3); K.rotation_euler=(math.pi/2,0,0)
    S.render.use_border=True; S.render.border_min_x=0; S.render.border_max_x=.36; S.render.border_min_y=1-650/1080; S.render.border_max_y=1-200/1080
    ps.inputs['Emission Strength'].default_value=0 if PASSE!='apercu' else .95
    if PASSE=='socle':
        for o in racine.children: o.hide_render=True
    if PASSE=='masque': masquer()
else:
    racine.rotation_euler=(math.radians(-7),0,math.radians(15)); racine.location=(0,0,H_/2+.03); bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.data.materials.append(mat('sol',(.004,.004,.006),.16)); S.render.film_transparent=False; T=(0,0,.9)
    aire((-3.2,-4.2,4.6),T,2.4,1.6,420,(1,.93,.85)); aire((3.6,1.8,2.2),T,.5,3.5,230,(.5,.4,1)); aire((-3.4,1.6,1.2),T,.4,3,120,(1,.55,.25)); aire((1.0,-6,1.4),T,3,1.5,170,(1,.96,.9),False); aire((0,1.6,4),T,4,.4,150,(1,.9,.8)); aire((3.4,-3.4,3.0),T,.6,2.4,60,(1,.95,.9),False)
    cam=bpy.data.cameras.new('c'); cam.lens=70; K=bpy.data.objects.new('c',cam); K.location=(0,-15,2.5); K.rotation_euler=(Vector((0,0,1.5))-K.location).to_track_quat('-Z','Y').to_euler()
S.collection.objects.link(K); S.camera=K; S.render.filepath=out; bpy.ops.render.render(write_still=True)

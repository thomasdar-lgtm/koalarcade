# Range une console calculée par cinep.py : images posées et film, pour la TV et le téléphone. usage : ranger.py gbc|gb ; écrit aussi /tmp/g/<s>/mesures.json
import sys,json,io,os,struct,base64
import numpy as np
from PIL import Image
s=sys.argv[1]; G=f'/tmp/g/{s}/'; TVD='/home/claude/tv3d/appli/'; TEL='/home/claude/kar/img/r3d/'; co=[json.load(open(G+n)) for n in ('coins.json','coinsd.json')]
def lire(p): return np.asarray(Image.open(p)).astype('f4')/255
# ---- posée
b,m,k=[lire(G+f's_{n}.png') for n in ('base','masque','socle')]; X1,Y0,Y1=470,205,650; W,H=X1,Y1-Y0
t=lambda n:np.clip(np.arange(n)/36,0,1); bord=t(W)[None]*t(W)[::-1][None]*t(H)[:,None]*t(H)[::-1][:,None]
for a,n in ((b,'pose'),(k,'socle')):
    z=a[Y0:Y1,:X1].copy(); z[...,3]*=bord; i=Image.fromarray((z*255+.5).clip(0,255).astype('u1'))
    for d in (TVD+'src/img/',TEL): i.save(d+f'{s}_{n}.webp','WEBP',method=6,quality=92)
e=m[Y0:Y1,:X1,1]*m[Y0:Y1,:X1,3]; Image.fromarray((e*255).astype('u1')).convert('RGB').save(TVD+f'src/img/{s}_ecran.webp','WEBP',quality=90)
q=b[...,3]>.8; ys,xs=np.where(q); q0=co[0][0]['e']; mes=dict(g=int(xs.min()),d=int(xs.max()),haut=int(ys.min()),sol=int(ys.max()),w=W,h=H,y0=Y0,ecran=[[round((u[j]+v[j])/2,2) for j in (0,1)] for u,v in zip(*q0)])
# ---- film
def film(TV):
    meta=[]; corps=b''; boites=[]; lum=[]
    for i in range(201):
        f,demi=divmod(i,2); a,mm=lire(G+('bd/' if demi else 'b/')+'%03d.png'%f),lire(G+('md/' if demi else 'm/')+'%03d.png'%f); dy=0
        if a.shape[0]==1800:
            if TV: a=a[450:1350]; mm=mm[225:675]
            else: dy=-540
        al=a[...,3]; c=a[...,:3]*al[...,None]; mm=mm[...,:2]*mm[...,3:]
        if 26<=i<34 and dy: r=(i-25)/9; c[:600]*=r; al=al.copy(); al[:600]*=r; mm[:300]*=r
        if s=='gb' and i>160: u=min(1,(i-160)/21); c*=1-u*u*(3-2*u) # la console passe devant ses lampes : on l'éteint en douceur avant
        Hh,Ww=al.shape; ys,xs=np.where(al>.004); x0,x1,y0,y1=[int(v) for v in (xs.min()//4*4,min(Ww,(xs.max()+5)//4*4),ys.min()//4*4,min(Hh,(ys.max()+5)//4*4))]; w,hh=x1-x0,y1-y0; c=c[y0:y1,x0:x1]; al=al[y0:y1,x0:x1]; mm=mm[y0//2:y0//2+hh//2,x0//2:x0//2+w//2]; R=[round(x0*1.2,1),round(y0*1.2+dy,1),round(w*1.2,1),round(hh*1.2,1)]; boites.append(R); lum.append(float(c.sum()))
        if i>=171:
            red=lambda z,W,H:np.stack([np.asarray(Image.fromarray(z[...,k]).resize((W,H),Image.LANCZOS)) for k in range(z.shape[2])],-1).clip(0,1)
            w,hh=int(w*.6)//4*4,int(hh*.6)//4*4; c=red(c.astype('f4'),w,hh); mm=red(mm.astype('f4'),w//2,hh//2)
        av=i<41; im=np.zeros((hh+hh//2+(hh if av else 0),w,3),'f4'); im[:hh]=c; im[hh:hh+hh//2,:w//2]=mm[...,:1]; im[hh:hh+hh//2,w//2:w//2*2]=mm[...,1:2]
        if av: im[hh+hh//2:]=al[...,None]
        o=io.BytesIO(); Image.fromarray((im*255+.5).astype('u1')).save(o,'WEBP',quality=84,method=6); o=o.getvalue(); z=dict(r=R,h=[hh,im.shape[0]],a=int(av),e=co[demi][f]['e'],l=co[demi][f]['l'])
        if TV: z['d']=base64.b64encode(o).decode()
        else: z['n']=len(o); corps+=o
        meta.append(z)
    j=json.dumps(meta,separators=(',',':')); p=TVD+f'app/cine/{s}.js' if TV else TEL+f'{s}_film1.bin'
    if TV: open(p,'w').write('window.CINE=window.CINE||{};CINE.'+s+'='+j+';')
    else: open(p,'wb').write(struct.pack('<I',len(j))+j.encode()+corps)
    print(p,os.path.getsize(p)//1024,'Ko'); return boites,np.array(lum)
film(True); B,L=film(False)
d=np.abs(L[1:-1]-(L[:-2]+L[2:])/2)/L[1:-1]; print('écarts de lumière %',[(int(i)+1,round(float(d[i])*100,1)) for i in np.argsort(-d)[:6]])
P=B[64:150]; x0,x1=min(r[0] for r in P),max(r[0]+r[2] for r in P); y0,y1=min(r[1] for r in P),max(r[1]+r[3] for r in P); mes.update(larg=round(x1-x0),haute=round(y1-y0),cx=round((x0+x1)/2),cy=round((y0+y1)/2))
json.dump(mes,open(G+'mesures.json','w')); print(mes)

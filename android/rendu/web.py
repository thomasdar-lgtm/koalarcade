from PIL import Image
import numpy as np,os
D='out/etagere/';O='/home/claude/koalarcade/img/r3d/';os.makedirs(O,exist_ok=True)
S=lambda n:Image.open(D+n+'.png').convert('RGBA')
def ec(im,n,q=84,**k):im.save(O+n+'.webp',quality=q,method=6,**k)
m=S('mur').convert('RGB');o=Image.new('RGB',(m.width,m.height*2));o.paste(m,(0,0));o.paste(m.transpose(1),(0,m.height));ec(o,'mur',72)
# planche : raccord fondu entre les deux bouts
p=np.asarray(S('planche')).astype(float);f=150;t=np.linspace(0,1,f)[None,:,None];p[:,:f]=p[:,:f]*t+p[:,-f:]*(1-t);p=p[:,:-f];ec(Image.fromarray(p.astype('uint8')),'planche',82);print('planche',p.shape)
# ombre de la planche : on garde ce qui est sous elle, sans la bande noire cachée derrière
a=np.asarray(S('ombre')).copy();a[...,:3]=(3,6,20);h=a.shape[0];k=int(h*.125);y=np.arange(h);
al=a[...,3].astype(float);al[:k]=al[k+2];a[...,3]=al;ec(Image.fromarray(a).resize((30,h)),'ombre',90)
for suf in('','_nes','_snes'):
    a=np.asarray(S('contact'+suf)).copy();a[...,:3]=(6,5,14);ec(Image.fromarray(a),'contact'+suf,85)
    # lumière de la boîte : assombrit ou éclaircit la jaquette (référence : le milieu de la face, commune à tous les formats)
    b=np.asarray(S('boite'+suf)).astype(float);al=b[...,3]/255;L=b[...,:3].mean(-1)/255;H,W=al.shape
    r=np.median(L[int(H*.4):int(H*.6),int(W*.45):int(W*.6)]);v=L/r;som=np.clip(1-v,0,1);cla=np.clip(v-1,0,1)*.55
    z=np.zeros(b.shape);z[...,:3]=np.where((cla>som)[...,None],255,[8,4,20]);z[...,3]=np.maximum(som*1.05,cla).clip(0,1)*al*255
    # reflet du carton verni, en biais sur la face
    yy,xx=np.mgrid[0:H,0:W];d=(xx+yy*.58)/435;c0=(W+H*.58)/435;bord=(8.7+10.33)*3.75
    g=np.exp(-((d-c0*.383)/.07)**2)*.13+np.exp(-((d-c0*.494)/.03)**2)*.09;face=(al>.9)&(xx>bord)
    q=(g*255*face);u=q>z[...,3];z[u,:3]=255;z[...,3]=np.where(u,q,z[...,3]);ec(Image.fromarray(z.astype('uint8')),'lum'+suf,90,alpha_quality=95)
l=S('laiton');l=l.crop(l.point(lambda v:v).getchannel('A').point(lambda v:255 if v>40 else 0).getbbox());ec(l,'laiton',92);print('laiton',l.size);[ec(S(n),n,88) for n in('cart','cart_nes','cart_snes','cart_md','cart_sms')]
for i in('gb','gbc','gba','nes','snes','md','sms','3ds','nds','psp'):ec(S('fente_'+i),'fente_'+i,88)
print({n:os.path.getsize(O+n)//1024 for n in sorted(os.listdir(O))})

for i in('gb','gbc','gba','nes','snes','md','sms','3ds','nds','psp'):
    q=np.asarray(S('fente_'+i));print(i,'#%02x%02x%02x'%tuple(q[-6,q.shape[1]//3:q.shape[1]*2//3,:3].mean(0).astype(int)))

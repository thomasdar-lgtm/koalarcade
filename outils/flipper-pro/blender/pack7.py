import os,json,numpy as np
from PIL import Image
import bpy
O='/home/claude/b3/out/';D='/home/claude/koalarcade/img/vp7/';os.makedirs(D,exist_ok=True)
b=Image.open(O+'base.png').convert('RGB');b.save(D+'base.webp',quality=88,method=6)
Image.fromarray(np.maximum(np.array(Image.open(O+'on.png').convert('RGB')),np.array(b))).save(D+'on.webp',quality=84,method=6);Image.open(O+'tg.png').convert('RGB').save(D+'tg.webp',quality=86,method=6)
for n in('L1','L2','L3','L4','L1t','flip0','flip1','flip2','flip3'):Image.open(O+n+'.png').convert('RGBA').save(D+n+'.webp',quality=86,method=6)
i=bpy.data.images.load(O+'haut.exr');w,h=i.size;a=np.array(i.pixels[:],dtype=np.float32).reshape(h,w,-1)[::-1,:,0];print(a.min(),a.max());Image.fromarray(np.clip(a*80,0,255).astype('uint8')).save(D+'haut.png',optimize=True)
print({f:os.path.getsize(D+f)//1024 for f in sorted(os.listdir(D))},b.size,sum(os.path.getsize(D+f) for f in os.listdir(D))//1024,'Ko')

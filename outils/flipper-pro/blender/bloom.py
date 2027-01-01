import sys,numpy as np
from PIL import Image,ImageFilter
i=Image.open(sys.argv[1]).convert('RGB');a=np.asarray(i).astype('float32')/255;k=i.width/1000
l=a.max(2,keepdims=True);b=Image.fromarray((a*np.clip((l-.8)/.2,0,1)**1.5*255).astype('uint8'))
g=sum(w*np.asarray(b.filter(ImageFilter.GaussianBlur(r*k))).astype('float32')/255 for r,w in((3,.15),(12,.28),(36,.3)))
o=1-(1-a)*(1-np.clip(g,0,1));Image.fromarray((o*255).clip(0,255).astype('uint8')).save(sys.argv[2])

from PIL import Image, ImageDraw, ImageFont
import math, random
from fontTools.ttLib import TTFont; f=TTFont('raleway-900.woff2'); f.flavor=None; f.save('r.ttf'); FT='r.ttf'
random.seed(4); W,H=240,160
im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im); pal=[(20,14,58),(38,22,92),(74,32,120),(128,46,132),(196,72,118),(244,124,92),(255,190,104)]
B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
for y in range(H):
    t=min(.999,y/112)*(len(pal)-1); i=int(t); k=t-i
    for x in range(W): im.putpixel((x,y),pal[min(6,i+(1 if k>(B[y%4][x%4]+.5)/16 else 0))])
for _ in range(46): x,y=random.randrange(W),random.randrange(50); im.putpixel((x,y),(255,244,220))
d.ellipse((168,60,206,98),fill=(255,236,190)); d.ellipse((175,66,182,73),fill=(246,214,160)); d.ellipse((190,78,199,87),fill=(246,214,160))
def monts(b,a,c,g):
    r=random.Random(g); p=[r.random()*6 for _ in range(4)]
    for x in range(W): d.line((x,int(b+a*(math.sin(x/31+p[0])+.55*math.sin(x/13+p[1])+.25*math.sin(x/5+p[2]))),x,H),fill=c)
monts(104,9,(92,38,112),1); monts(118,7,(54,26,86),2); monts(133,4,(26,18,56),3)
for x in (14,34,52,196,214,232):
    b=138+random.randrange(6)
    for k in range(3): d.polygon([(x-9+k*2,b-k*8),(x+9-k*2,b-k*8),(x,b-15-k*8)],fill=(14,10,34))
fond=im.copy()
def txt(s,y,z,c,o=(20,10,44)):
    m=Image.new('1',(W,H)); ImageDraw.Draw(m).text((W/2,y),s,font=ImageFont.truetype(FT,z),fill=1,anchor='mm'); m=m.convert('L')
    for a in (-1,0,1):
        for b in (-1,0,1,2): im.paste(o,(a,b,a+W,b+H),m)
    im.paste(c,(0,0,W,H),m)
txt('KOALA',30,36,(255,214,92)); txt('QUEST',60,26,(255,246,230)); txt('PRESS START',146,11,(255,246,230))
im.save('jeu.png'); im.resize((1440,960),0).save('jeu6.png'); im.crop((0,0,240,149)).resize((1680,1040),0).resize((840,520),Image.LANCZOS).save('etiq.png')
b=Image.new('RGB',(1440,960),(0,0,0)); ImageDraw.Draw(b).text((720,480),'KOALA',font=ImageFont.truetype(FT,190),fill=(255,244,228),anchor='mm'); b.save('boot.png')

# Sons de l'accueil et du lancement, entièrement synthétisés.
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; G=np.random.default_rng(7)
def bruit(d): return G.standard_normal(int(d*SR))
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def t(d): return np.arange(int(d*SR))/SR
def modes(d,l,attaque=.0006):
    x=t(d); y=sum(a*np.sin(2*np.pi*f*x+G.uniform(0,6))*np.exp(-x/tau) for f,a,tau in l); return y*np.minimum(1,x/attaque)
def salle(x,d=.45,mouille=.16):
    r=[]
    for _ in range(2):
        h=lp(bruit(d),4200)*np.exp(-t(d)/(d/5)); h/=np.sqrt((h**2).sum()); r.append(x*(1-mouille)+0 if False else np.concatenate([x,np.zeros(len(h)-1)])+mouille*fftconvolve(x,h))
    return np.stack(r,1)
def pose(p,x,a,g=1): i=int(a*SR); n=min(len(x),len(p)-i); p[i:i+n]+=g*x[:n]
def sauver(n,x,crete):
    x=x/np.abs(x).max()*crete; f=int(.02*SR); x[-f:]*=np.linspace(1,0,f)[:,None]; wavfile.write('rendu/%s.wav'%n,SR,(x*32767).astype('int16'))
# une boîte en carton qui avance sur le bois : frottement court puis petit toc
def toc(k):
    p=np.zeros(int(.22*SR)); fr=bp(bruit(.05),900,3800)*np.hanning(int(.05*SR)); pose(p,fr,0,.10)
    pose(p,modes(.14,[(238*k,.9,.022),(412*k,.5,.015),(690*k,.28,.010),(1180*k,.14,.006)]),.028); pose(p,bp(bruit(.012),1200,5200)*np.exp(-t(.012)/.003),.028,.10); return p
for i,k in enumerate((1,1.06,.95)): sauver('toc%d'%i,salle(toc(k),.25,.10),.30)
# changement d'étagère : bois plus grave et souffle du néon qui change
p=np.zeros(int(.6*SR)); pose(p,modes(.3,[(132,1,.05),(205,.6,.035),(330,.3,.02),(560,.15,.012)]),0); x=t(.55); v=sum(np.sin(2*np.pi*f*x)*a for f,a in((220,.5),(330,.35),(440,.2)))*np.sin(np.pi*np.minimum(1,x/.55))**2; pose(p,v,.02,.10); pose(p,bp(bruit(.5),500,2200)*np.hanning(int(.5*SR)),.0,.05); sauver('etage',salle(p,.5,.16),.34)
# lancement : une seule piste, calée sur l'animation
D=3.5; p=np.zeros(int(D*SR))
pose(p,modes(.08,[(1500,.5,.006),(2600,.3,.004),(420,.4,.014)]),0,.30)                                   # l'interrupteur
def souffle(d,f0,f1,g,a):
    n=bruit(d); N=len(n); k=12; y=np.zeros(N); w=np.hanning(2*N//k+2)
    for i in range(k):
        c=int((i+.5)*N/k); f=f0*(f1/f0)**((i+.5)/k); s=max(0,c-len(w)//2); e=min(N,s+len(w)); y[s:e]+=bp(n[s:e],f*.7,min(f*1.4,20000))*w[:e-s]
    pose(p,y*np.hanning(N)**.7,a,g)
souffle(.55,1500,380,.16,.02)                                                                               # la pièce s'éteint, la boîte vient
fr=bp(bruit(.42),1400,6200)*(np.hanning(int(.42*SR))**.6)*(1+.5*np.sin(2*np.pi*47*t(.42)))*.6; pose(p,fr,.50,.13); pose(p,modes(.05,[(1900,.5,.006),(3100,.3,.004)]),.92,.14)  # la cartouche glisse hors de la boîte
souffle(.62,420,1300,.13,1.0)                                                                               # elle tourne
x=t(.62); pose(p,np.sin(2*np.pi*(46+10*x)*x)*np.hanning(len(x))**.6,.92,.22); pose(p,modes(.25,[(74,1,.05),(118,.5,.035),(240,.2,.015)]),1.50,.34)        # la console monte et se cale
def clac(g): return modes(.12,[(880,.6,.012),(1420,.8,.009),(2350,.6,.006),(3900,.35,.004),(6100,.15,.002)],.0002)*g
C=1.80; pose(p,clac(1),C,.62); pose(p,clac(.8)*1,C+.038,.5); pose(p,modes(.4,[(92,1,.075),(154,.7,.05),(310,.35,.02)]),C+.004,.85); pose(p,bp(bruit(.03),1500,9000)*np.exp(-t(.03)/.006),C,.18)
x=t(1.55); ac=np.zeros(len(x))                                                                              # le courant arrive : accord chaud qui s'ouvre
for f,a in((73.42,.9),(146.83,.8),(220,.6),(329.63,.45),(369.99,.42),(587.33,.2)):
    for dt in(-.0022,.0019): 
        for h in range(1,7): ac+=a/h**1.7*np.sin(2*np.pi*f*(1+dt)*h*x+G.uniform(0,6))*np.minimum(1,x/(.05+.07*h))/2
pose(p,ac*np.exp(-x/.62)*np.clip((1.55-x)/.6,0,1)**1.5,C+.10,.16)
for i,(f,d) in enumerate(((1174.66,0),(1479.98,.07),(1760,.14))): pose(p,modes(.9,[(f,1,.22),(f*2.01,.2,.09)],.004),C+.13+d,.055)
sauver('lancement',salle(p,.9,.20),.72)

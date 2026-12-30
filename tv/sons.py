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
D=3.7; p=np.zeros(int(D*SR))
pose(p,modes(.08,[(1500,.5,.006),(2600,.3,.004),(420,.4,.014)]),0,.30)                                   # l'interrupteur
def souffle(d,f0,f1,g,a):
    n=bruit(d); N=len(n); k=12; y=np.zeros(N); w=np.hanning(2*N//k+2)
    for i in range(k):
        c=int((i+.5)*N/k); f=f0*(f1/f0)**((i+.5)/k); s=max(0,c-len(w)//2); e=min(N,s+len(w)); y[s:e]+=bp(n[s:e],f*.7,min(f*1.4,20000))*w[:e-s]
    pose(p,y*np.hanning(N)**.7,a,g)
souffle(.55,1500,380,.16,.02)                                                                               # la pièce s'éteint, la boîte vient
fr=bp(bruit(.42),1400,6200)*(np.hanning(int(.42*SR))**.6)*(1+.5*np.sin(2*np.pi*47*t(.42)))*.6; pose(p,fr,.50,.13); pose(p,modes(.05,[(1900,.5,.006),(3100,.3,.004)]),.92,.14)  # la cartouche glisse hors de la boîte
souffle(.62,420,1300,.13,1.0)                                                                               # elle tourne
x=t(.62); pose(p,np.sin(2*np.pi*(46+10*x)*x)*np.hanning(len(x))**.6,.92,.11); pose(p,modes(.25,[(74,1,.05),(118,.5,.035),(240,.2,.015)]),1.50,.20)        # la console monte et se cale
C=1.96
x=t(1.55); ac=np.zeros(len(x))                                                                              # le courant arrive : accord chaud qui s'ouvre
for f,a in((73.42,.9),(146.83,.8),(220,.6),(329.63,.45),(369.99,.42),(587.33,.2)):
    for dt in(-.0022,.0019): 
        for h in range(1,7): ac+=a/h**1.7*np.sin(2*np.pi*f*(1+dt)*h*x+G.uniform(0,6))*np.minimum(1,x/(.05+.07*h))/2
pose(p,ac*np.exp(-x/.62)*np.clip((1.55-x)/.6,0,1)**1.5,C+.16,.17)
for i,(f,d) in enumerate(((1174.66,0),(1479.98,.07),(1760,.14))): pose(p,modes(.9,[(f,1,.22),(f*2.01,.2,.09)],.004),C+.24+d,.055)
sauver('lancement',salle(p,.9,.20),.5)

# ---- insertion : pose (0 s), frottement des contacts, enclenchement (0,22 s). Trois caractères.
def frappe(d,l,dur,dose=.5):
    # objet frappé : chaque mode est excité par un contact bref et granuleux plutôt que par un sinus pur
    e=np.hanning(max(8,int(dur*SR)))*(1+dose*G.standard_normal(max(8,int(dur*SR)))); x=t(d)
    r=sum(a*np.sin(2*np.pi*f*x+.2)*np.exp(-x/tau) for f,a,tau in l); y=fftconvolve(e,r)[:len(x)]*np.minimum(1,np.arange(len(x))[::-1]/(len(x)*.3)); return y/np.abs(y).max()
def eparpille(l,n=.03): return [(f*(1+G.normal(0,n)),a,tau) for f,a,tau in l]
PLAST=[(620,.7,.013),(1040,1,.010),(1530,.8,.008),(2280,.6,.006),(3350,.42,.004),(4700,.25,.003),(6900,.12,.002)]
CAISSE=[(148,.8,.040),(232,1,.034),(347,.7,.026),(505,.5,.019),(760,.35,.013)]
def contacts(d,n,f0,f1):
    # les broches une à une contre les lamelles, serrées vers la fin
    p=np.zeros(int((d+.05)*SR))
    for i in range(n):
        u=(i+.5)/n; a=d*u**.85+G.normal(0,.0008); f=f0+(f1-f0)*u
        pose(p,frappe(.02,eparpille([(f,1,.0022),(f*1.62,.6,.0016),(f*2.4,.3,.001)],.05),.0004),max(0,a),(.35+.65*u)*G.uniform(.6,1))
    fr=bp(bruit(d),1700,7500)*np.linspace(.35,1,int(d*SR))*np.minimum(1,np.arange(int(d*SR))[::-1]/300); pose(p,fr,0,.16); return p
def insertion(v):
    p=np.zeros(int(1.1*SR)); K=.22
    pose(p,frappe(.10,eparpille(PLAST),.0007),0,.26); pose(p,frappe(.10,eparpille(PLAST),.0006),.011,.15); pose(p,frappe(.16,CAISSE,.002),0,.20)      # elle se pose, un bord puis l'autre
    if v=='A':   # franche : cartouche pleine, siège net
        pose(p,contacts(.12,14,2300,3000),.03,.38)
        pose(p,frappe(.12,eparpille(PLAST),.0005),K,.62); pose(p,frappe(.25,CAISSE,.0022),K+.001,.85); pose(p,frappe(.4,[(58,.7,.075),(88,1,.060),(131,.6,.045)],.004),K+.002,.80)
        pose(p,frappe(.08,eparpille([(1850,1,.007),(2900,.8,.005),(4300,.4,.003)]),.0004),K+.034,.34)
    if v=='B':   # mécanique : ressort comprimé puis verrou
        pose(p,contacts(.13,20,2700,3700),.03,.46)
        x=t(.10); pose(p,np.sin(2*np.pi*(310*x+2300*x*x))*np.sin(np.pi*x/.10)**2*(1+.4*np.sin(2*np.pi*92*x)),K-.10,.07)
        pose(p,frappe(.10,eparpille([(980,.8,.009),(1720,1,.008),(2650,.9,.006),(3900,.6,.004),(5600,.35,.0025)]),.0003),K,.75); pose(p,frappe(.22,CAISSE,.0018),K+.001,.62); pose(p,frappe(.3,[(96,1,.045),(143,.6,.035)],.003),K+.002,.50)
        pose(p,frappe(.09,eparpille([(1400,.8,.008),(2450,1,.006),(3600,.6,.004)]),.0003),K+.058,.55); pose(p,frappe(.15,CAISSE,.0015),K+.059,.30)
        z=t(.35); pose(p,sum(a*np.sin(2*np.pi*f*z)*np.exp(-z/.09) for f,a in((1210,.5),(1874,.35),(2510,.2)))*(1+.5*np.sin(2*np.pi*31*z)),K+.06,.030)
    if v=='C':   # lourde : grosse machine, graves de cinéma
        pose(p,contacts(.12,10,1500,2100),.03,.38)
        pose(p,frappe(.14,eparpille([(f*.72,a,tau*1.4) for f,a,tau in PLAST]),.0009),K,.50); pose(p,frappe(.35,[(f*.72,a,tau*1.6) for f,a,tau in CAISSE],.003),K+.001,.80)
        x=t(.7); pose(p,np.sin(2*np.pi*(46*x+3.4*(1-np.exp(-x/.035))))*np.exp(-x/.16)*np.minimum(1,x/.002),K,.95); pose(p,lp(bruit(.3),420)*np.exp(-t(.3)/.05),K,.45)
        pose(p,frappe(.10,eparpille([(1150,1,.010),(1900,.7,.007),(2900,.3,.004)]),.0006),K+.045,.26)
    return np.tanh(p*1.15)/1.15
for v,m,cr in(('A',.07,.86),('B',.08,.80),('C',.20,.88)): sauver('clac'+v,salle(insertion(v),.35 if v!='C' else .8,m),cr)

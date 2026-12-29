"""Fabrique les fichiers de codes de l'appli : android/app/src/main/assets/retro/codes/<console>.txt (sommaire) et <console>-<n>.bin (paquets).
Usage : python3 construire.py <dossier cht de libretro-database> <dossier assets/retro/codes>"""
import sys,os,re,zlib,unicodedata
from lire import SYS,lire
from traduire import traduire
ALIAS={'pokemonleafgreenversion':'pokemonleafgreenversion','pokemonrubyversionv11':'pokemonrubyversion'}
def cle(n):
    """même règle que Codes.cle() dans l'appli"""
    n=re.sub(r'\s*[(\[].*','',n)
    m=re.match(r'(.*?), (The|A|An|Les?|La|Der|Die|Das)\b(.*)',n)
    if m:n=m[1]+m[3]
    n=unicodedata.normalize('NFD',n);n=''.join(c for c in n if not unicodedata.combining(c)).lower()
    return ALIAS.get(k:=re.sub(r'[^a-z0-9]+','',re.sub(r'^(the|les?|la) ','',n)),k)
REG=[('France','France'),('Europe','Europe'),('UK','Europe'),('Australia','Europe'),('World','Monde'),('USA','USA'),('(G)','Allemagne'),('Germany','Allemagne'),('Italy','Italie'),('Spain','Espagne'),('Japan','Japon'),('Korea','Corée'),('Unknown','')]
def region(n):
    """étiquette de version ; même règle que Codes.version() dans l'appli"""
    b=' '.join(re.findall(r'\([^)]*\)',n));e=''
    if 'USA' in b:e='USA'      # « (USA, Europe) » est presque toujours la version américaine
    else:
        for k,v in REG:
            if k in b:e=v;break
    m=re.search(r'\(Rev (\w+)\)|[ (]v1?\.?([1-9])\b',b,re.I)
    return e+(', révision '+(m[1] or m[2]) if e and m else '')
def francais():
    """francais.txt, avec les renvois « <autre jeu » remplacés par leur contenu"""
    J={};k=None
    for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'francais.txt'),encoding='utf8'):
        l=l.rstrip()
        if not l or l[0]==';':continue
        if l[0]=='=':k=l;J[k]=[]
        elif l[0]=='<':
            o=J['='+l[1:]];deja={x[0] for x in J[k]}
            J[k]+=[x for x in o if x[0] not in '#!@&' or ('#' not in deja and not(x[0]=='&' and '&' in deja))]
        else:J[k].append(l)
    return [x for k,l in J.items() for x in [k]+l]
def main(src,dst):
    os.makedirs(dst,exist_ok=True)   # les fichiers nds* viennent de ds.py
    total=0
    for s in SYS:
        J={}
        for f,l,_ in lire(src,s):
            if l:J.setdefault(cle(f),[]).append((region(f),l))
        paquets=[];cour=[];t=0;som=[]
        for k in sorted(J):
            bloc=['='+k];vus=set()
            V={}
            for r,l in J[k]:V.setdefault(r,[]).extend(l)
            for r,l in sorted(V.items(),key=lambda x:({'France':0,'Europe':1,'Monde':2,'USA':3}.get(x[0].split(',')[0],4),x[0])):
                l=list({c:(d,c) for d,c in reversed(l) if c not in vus}.values())[::-1];vus|={c for _,c in l}
                if not l:continue
                bloc.append('#'+r)
                for d,c in l:
                    y=traduire(d);bloc.append((y or d).replace('\t',' ')+'\t'+c+('' if y is None or y==d else '\t'+d));total+=1
            x='\n'.join(bloc)+'\n'
            if t+len(x)>400_000 and cour:paquets.append(''.join(cour));cour=[];t=0
            cour.append(x);t+=len(x);som.append(f'{k}\t{len(paquets)}')
        paquets.append(''.join(cour))
        open(f'{dst}/{s}.txt','w').write('\n'.join(som)+'\n')
        for i,p in enumerate(paquets):
            z=zlib.compressobj(9,zlib.DEFLATED,31);open(f'{dst}/{s}-{i}.bin','wb').write(z.compress(p.encode())+z.flush())
        print(s,len(J),'jeux',len(paquets),'paquets')
    open(f'{dst}/francais.txt','w').write('\n'.join(francais())+'\n')
    print(total,'codes')
if __name__=='__main__':main(*sys.argv[1:])

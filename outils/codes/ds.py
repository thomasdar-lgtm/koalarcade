"""Codes de triche de la Nintendo DS. Fabrique nds.txt (sommaire), nds-<n>.bin (paquets) et nds-jeux.txt (code inscrit dans la cartouche → nom officiel).
Usage : python3 ds.py <dossier cht de libretro-database> <dossier des noms PokéAPI (csv)> <« Nintendo - Nintendo DS.dat » no-intro> <dossier assets/retro/codes>"""
import sys,os,re,csv,glob,html,zlib,unicodedata,collections
from construire import cle,region
from traduire import traduire
import ds_mots
REGIONS=('France','Europe','USA')
ECARTE=re.compile(r'anti-?\s?piracy|\bWFC\b|bypass code \(v|overlay check|\bAP fix|flashcart|piracy|wierd kanji',re.I)
simple=lambda t:re.sub(r'[^a-z0-9]+','',''.join(c for c in unicodedata.normalize('NFD',t.replace('♀','female').replace('♂','male')) if not unicodedata.combining(c)).lower())

def noms(d):
    """anglais simplifié -> français officiel, d'après PokéAPI (langue 5 = français, 9 = anglais). Les Pokémon passent avant les objets, les attaques, etc."""
    r={}
    for f in('pokemon_species_names','item_names','move_names','ability_names','nature_names','type_names','location_names'):
        L=collections.defaultdict(dict)
        for l in csv.reader(open(f'{d}/{f}.csv',encoding='utf8')):
            if l[1] in('5','9'):L[l[0]][l[1]]=l[2]
        for x in L.values():
            if '5' in x and '9' in x:r.setdefault(simple(x['9']),x['5'])
    return r
class Noms:
    def __init__(s,d):s.p=noms(d)
    def pokemon(s,t):
        """nom de Pokémon, d'objet, d'attaque, de nature…, avec ce qui l'entoure"""
        t=t.strip();k=simple(t)
        if k in ds_mots.EXACT:return ds_mots.EXACT[k]
        if k in s.p:return s.p[k]
        m=re.fullmatch(r'(.+?) \(([^()]*)\)',t)
        if m:
            a,b=s.pokemon(m[1]),s.pokemon(m[2])
            if a and b:return f'{a} ({b})'
            if a:return f'{a} ({m[2]})'
        m=re.fullmatch(r'(.+?)( - |, | / | and | & )(.+)',t)
        if m:
            a,b=s.pokemon(m[1]),s.pokemon(m[3])
            if a and b:return a+{' and ':' et ',' & ':' et '}.get(m[2],m[2])+b
        m=re.fullmatch(r'Slot #?(\d+) - (.+)',t)
        if m:return f'Emplacement {m[1]} - {s.pokemon(m[2]) or m[2]}'
        m=re.fullmatch(r'(?:Route) (\d+)(.*)',t)
        if m and not m[2].strip():return f'Route {m[1]}'
        m=re.fullmatch(r'x ?([\d,.]+)',t)
        if m:return 'x '+m[1].replace(',','\u202f')
        m=re.fullmatch(r'(?:Lv\.?|Level) ?(\d+)',t)
        if m:return f'Niveau {m[1]}'
        if re.fullmatch(r'[\d,.:%+-]+',t):return t
    def nom(s,t,pk):
        # le bouton à presser est montré par l'appli, lu dans le code lui-même
        x=re.sub(r'^[\[(](?:select|start|press [a-z+]+)[\])]\s*|\s*[\[(](?:select|start|press [a-z+]+)[\])]$','',t,flags=re.I)
        if x!=t and x:return s.nom(x,pk) or x
        for a,b in ds_mots.DEBUTS:
            if t.lower().startswith(a.lower()):
                x=t[len(a):];y=s.nom(x,pk);return b+(y or x)
        return (s.pokemon(t) if pk else ds_mots.EXACT.get(simple(t))) or traduire(t) or (s.pokemon(t) if re.fullmatch(r'x ?[\d,.]+|Level \d+|[\d,.:%+-]+',t) else None)
    def groupe(s,t,pk):
        g=re.sub(r'\s+Codes?$','',t.strip(' -:=*~_'),flags=re.I).strip()
        return ds_mots.groupe(g,lambda x:s.nom(x,pk)) or g

def code(c):
    u=re.findall(r'[0-9A-F]+',c.upper())
    u=[y for x in u for y in ([x[:8],x[8:]] if len(x)==16 else [x])]
    if not u or len(u)%2 or any(len(x)!=8 for x in u):return None
    return '+'.join(f'{a} {b}' for a,b in zip(u[::2],u[1::2]))

def lire(f):
    """-> [(groupe, description, code)]"""
    t=open(f,encoding='utf8',errors='replace').read()
    D=dict(re.findall(r'^\s*cheat(\d+)_desc\s*=\s*"(.*)"\s*$',t,re.M));K=dict(re.findall(r'^\s*cheat(\d+)_code\s*=\s*"(.*?)"',t,re.M))
    g='';l=[];vus=set()
    for n in sorted(D,key=int):
        d=re.sub(r'\s+',' ',html.unescape(html.unescape(D[n]))).strip();c=K.get(n,'')
        if not c.strip():g=d;continue
        c=code(c)
        if not c or not d or len(c)>6000 or ECARTE.search(d) or ECARTE.search(g) or c in vus:continue
        vus.add(c);l.append((g,d,c))
    return l

def main(cht,poke,dat,dst):
    T=Noms(poke);src=os.path.join(cht,'Nintendo - Nintendo DS');J=collections.defaultdict(dict);non=collections.Counter();tot=0;tr=0
    for f in sorted(os.listdir(src)):
        # « Titre (Région) (Rev n) » : le reste est un jeu modifié par des fans
        m=re.fullmatch(r'(.*?) \(((?:USA|Europe|France|UK|Australia)[^)]*)\)((?: \((?:Rev \w+|v[\d.]+|(?:En|Fr)[^)]*|NDSi Enhanced)\))*)\.cht',f)
        if m:J[cle(f)].setdefault(region(f[:-4]),[]).extend(lire(os.path.join(src,f)))
    paquets=[];cour=[];t=0;som=[]
    for k in sorted(J):
        V={r:l for r,l in J[k].items() if l}
        if any(r.split(',')[0] in('France','Europe') for r in V):V={r:l for r,l in V.items() if r.split(',')[0]!='USA'}
        if not V:continue
        pk='pokemon' in k;bloc=['='+k]
        for r in sorted(V,key=lambda r:(REGIONS.index(r.split(',')[0]) if r.split(',')[0] in REGIONS else 9,r)):
            bloc.append('#'+r);g0=None;net=lambda x:re.sub(r'^[#!@&*=]+\s*','',x.replace('\t',' ')) or x.replace('\t',' ')
            for g,d,c in V[r]:
                if g!=g0:
                    bloc.append('*'+(net(T.groupe(g,pk)) if g else ''));g0=g
                y=T.nom(d,pk);tot+=1;tr+=y is not None
                if y is None:non[d]+=1
                y=y[:1].upper()+y[1:] if y else None
                bloc.append(net(y or d)+'\t'+c+('' if y is None or y==d or re.fullmatch(r'x ?[\d,.]+',d) else '\t'+net(d)))
        x='\n'.join(bloc)+'\n'
        if t+len(x)>1_200_000 and cour:paquets.append(''.join(cour));cour=[];t=0
        cour.append(x);t+=len(x);som.append(f'{k}\t{len(paquets)}')
    paquets.append(''.join(cour))
    for f in glob.glob(f'{dst}/nds*'):os.remove(f)
    open(f'{dst}/nds.txt','w').write('\n'.join(som)+'\n');poids=0
    for i,p in enumerate(paquets):
        z=zlib.compressobj(9,zlib.DEFLATED,31);b=z.compress(p.encode())+z.flush();poids+=len(b);open(f'{dst}/nds-{i}.bin','wb').write(b)
    cles={x.split('\t')[0] for x in som};R=[]
    for m in re.finditer(r'rom \( name "(.*?)\.nds" .*?crc (\w{8}).*?serial "(\w{4})"',open(dat,encoding='utf8').read()):
        n,crc,s=m.groups()
        if re.search(r'\((?:Beta|Proto|Demo|Kiosk)',n):continue
        v=re.search(r'\(Rev (\w+)\)',n);v=0 if not v else int(v[1]) if v[1].isdigit() else ord(v[1][0])-64
        R.append((s,v,n,crc))
    utiles={s[:3] for s,v,n,c in R if cle(n) in cles}
    L=[f'{s}\t{v}\t{n}\t{c}' for s,v,n,c in sorted(R) if s[:3] in utiles and s[3] not in 'JKC']
    open(f'{dst}/nds-jeux.txt','w').write('\n'.join(L)+'\n')
    print(len(som),'jeux',tot,'codes',f'{tr*100//tot} % en français',len(paquets),'paquets',poids//1024,'Ko ;',len(L),'cartouches connues')
    return non
if __name__=='__main__':
    n=main(*sys.argv[1:5])
    if len(sys.argv)>5:
        for d,k in n.most_common(int(sys.argv[5])):print(k,d)

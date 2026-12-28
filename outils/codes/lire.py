"""Lit la base publique libretro-database (dossier cht/) et ne garde que les codes que les moteurs de Koalarcade acceptent."""
import os,re,html
SYS={'gb':'Nintendo - Game Boy','gbc':'Nintendo - Game Boy Color','gba':'Nintendo - Game Boy Advance','nes':'Nintendo - Nintendo Entertainment System','snes':'Nintendo - Super Nintendo Entertainment System'}
H='[0-9A-F]'
GG='[APZLGITYEOXUKSVN]'
def gb(p):
    p=p.lstrip('$')
    if re.fullmatch(f'{H}{{3}}-{H}{{3}}(-{H}{{3}})?',p):return p
    if re.fullmatch(f'{H}{{8}}',p):
        a=int(p[6:8]+p[4:6],16)
        # Le moteur n'applique que le type 01 : les types 80/90/91 visent la même mémoire tant que la banque est la 1.
        if p[:2] in('01','00','80','81','90','91') and (0xA000<=a<0xE000 or a>=0xFF80):return '01'+p[2:]
def nes(p):
    if re.fullmatch(f'{H}{{4}}(\\?{H}{{2}})?:{H}{{2}}',p) or re.fullmatch(f'{GG}{{6}}|{GG}{{8}}',p):return p
def snes(p):
    if re.fullmatch(f'{H}{{8}}|{H}{{4}}-{H}{{4}}|{H}{{6}}:{H}{{2}}',p):return p
def gba(c):
    t=[x for x in re.split(r'[+\s]+',c) if x];out=[];i=0
    u=[]
    for x in t:
        if re.fullmatch(f'{H}{{12}}|{H}{{16}}',x):u+=[x[:8],x[8:]]
        else:u.append(x)
    while i<len(u):
        if i+1>=len(u) or not re.fullmatch(f'{H}{{8}}',u[i]) or not re.fullmatch(f'{H}{{4}}|{H}{{8}}',u[i+1]):return None
        out.append(u[i]+' '+u[i+1]);i+=2
    return '+'.join(out) or None
def code(s,c):
    c=c.upper().strip()
    if s=='gba':return gba(c)
    f={'gb':gb,'gbc':gb,'nes':nes,'snes':snes}[s];out=[]
    for p in re.split(r'[+;\s]+',c):
        if not p:continue
        q=f(p)
        if not q:return None
        out.append(q)
    return '+'.join(out) or None
def lire(racine,s):
    """-> (nom du fichier, [(description, code)…], nombre écarté)"""
    d=os.path.join(racine,SYS[s])
    for f in sorted(os.listdir(d)):
        if not f.endswith('.cht'):continue
        t=open(os.path.join(d,f),encoding='utf8',errors='replace').read()
        D=dict(re.findall(r'^\s*cheat(\d+)_desc\s*=\s*"(.*)"\s*$',t,re.M));K=dict(re.findall(r'^\s*cheat(\d+)_code\s*=\s*"(.*?)"',t,re.M))
        l=[];non=0;vus=set()
        for n in sorted(D,key=int):
            c=code(s,K.get(n,''));x=re.sub(r'\s+',' ',html.unescape(html.unescape(D[n]))).strip()
            if not c or not x or len(c)>900:non+=1;continue
            if c in vus:continue
            vus.add(c);l.append((x,c))
        yield f[:-4],l,non

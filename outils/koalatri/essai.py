"""Essai de Koalatri sous Windows : une fausse bibliothèque RomStation, sans aucun vrai jeu (empreintes officielles fabriquées)."""
import os,sys,zlib,zipfile,subprocess,shutil,hashlib,struct
R=os.path.abspath('essai-koalatri');os.makedirs(R);S=R+'\\Jeux en vrac & co (à trier)';D=R+'\\Mon Drive\\Jeux Rétro'
T=[]
for i in range(256):
    c=i
    for _ in range(8):c=(c>>1)^0xEDB88320 if c&1 else c>>1
    T.append(c)
INV={T[i]>>24:i for i in range(256)}
def forge(d,cible):
    """Ajoute 4 octets pour obtenir l'empreinte voulue."""
    c=zlib.crc32(d)^0xFFFFFFFF;w=int(cible,16)^0xFFFFFFFF;idx=[]
    for _ in range(4):i=INV[w>>24];idx.append(i);w=((w^T[i])<<8)&0xFFFFFFFF
    o=b''
    for i in reversed(idx):b=(c^i)&255;o+=bytes([b]);c=T[i]^(c>>8)
    assert zlib.crc32(d+o)==int(cible,16);return d+o
def rom(g,n=32764,cgb=0,seg=False):
    d=bytearray(hashlib.sha256(g.encode()).digest()*(n//32+1))[:n];d[0x143]=cgb
    if seg:d[0x100:0x110]=b'SEGA MEGA DRIVE '
    return bytes(d)
def ec(p,d):p=S+'\\'+p;os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'wb').write(d)
def zp(p,**k):
    p=S+'\\'+p;os.makedirs(os.path.dirname(p),exist_ok=True)
    with zipfile.ZipFile(p,'w',zipfile.ZIP_DEFLATED) as z:
        for n,d in k['f'].items():z.writestr(n,d)
bleue=forge(rom('bleue'),'50E2FC1D')
zp('Pokémon Version Bleue - 1234\\files\\55\\1234_55.zip',f={'1234_55.gbc':bleue,'lisezmoi.txt':b'x'})
ec('Copie\\encore\\pokemon bleu.gb',bleue)                                                   # doublon
zp('Pokémon Bleu Abysse - 88400\\files\\77884\\88400_77884.zip',f={'jeu/88400_77884.gbc':rom('abysse',cgb=0x80)}) # jeu modifié : pas dans la liste
ec('gba\\a\\b\\c\\x.gba',forge(rom('emeraude'),'A3FDCCB1'))
ec('Super Mario Bros. 3 - 77\\files\\1\\77_1.nes',b'NES\x1a'+bytes(12)+rom('smb3'))
ec('snes\\Super_Jeu_Inventé (Europe) [!].smc',bytes(512)+rom('sj',32768))
ec('Docs\\readme.md',b'# bonjour')
ec('Sonique - 12\\files\\3\\12_3.md',rom('sonic',seg=True))
ec('Course 64 - 99\\files\\3\\99_3.z64',rom('n64'))
zp('Dragon Conte - 501\\files\\9\\501_9.zip',f={'dc.cue':b'FILE "dc (Track 1).bin" BINARY\r\n  TRACK 01 MODE2/2352\r\nFILE "dc (Track 2).bin" BINARY\r\n','dc (Track 1).bin':rom('p1'),'dc (Track 2).bin':rom('p2')})
ec('Incomplet - 502\\x.cue',b'FILE "absent.bin" BINARY\r\n')
ec('casse\\abime.zip',b'PK pas un zip')
ec('DS\\jeu.nds',rom('ds'))
ec('Même Nom - 21\\files\\1\\a.gb',rom('n1'));ec('Même Nom - 22\\files\\1\\b.gb',rom('n2'))
sept=r'C:\Program Files\7-Zip\7z.exe'
if os.path.exists(sept):
    ec('tmp7\\Jeu Sept.gb',rom('sept'));os.makedirs(S+'\\Archive 7z - 31\\files\\2');subprocess.run([sept,'a',S+'\\Archive 7z - 31\\files\\2\\31_2.7z',S+'\\tmp7\\Jeu Sept.gb'],check=True,capture_output=True);os.remove(S+'\\tmp7\\Jeu Sept.gb')
long=S+'\\'+'\\'.join(['un dossier au nom vraiment tres long numero %d'%i for i in range(5)]);os.makedirs('\\\\?\\'+long);open('\\\\?\\'+long+'\\Loin.gb','wb').write(rom('loin'))
def etat(d):return {os.path.relpath(os.path.join(a,f),d):hashlib.md5(open('\\\\?\\'+os.path.join(a,f),'rb').read()).hexdigest() for a,_,l in os.walk(d) for f in l}
avant=etat(S)
def lancer():
    r=subprocess.run(['cmd','/c',os.path.abspath('outils/koalatri/Koalatri.bat'),S,D],capture_output=True,timeout=300,stdin=subprocess.DEVNULL);print(r.stdout.decode('utf-8','replace'),r.stderr.decode('utf-8','replace'));return r
lancer();un=etat(D);print('\n'.join(sorted(un)));print(open(D+'\\Rapport Koalatri.txt',encoding='utf-8-sig').read())
import json
att=['Game Boy\\Pokémon - Version Bleue.gb','Game Boy Color\\Pokémon Bleu Abysse.gbc','Game Boy Advance\\Pokémon - Version Emeraude.gba','NES\\Super Mario Bros. 3.nes','Super Nintendo\\Super Jeu Inventé.smc','Mega Drive\\Sonique.md','Nintendo 64\\Course 64.z64','PlayStation\\Dragon Conte\\dc.cue','PlayStation\\Dragon Conte\\dc (Track 1).bin','PlayStation\\Dragon Conte\\dc (Track 2).bin','Game Boy\\Même Nom.gb','Game Boy\\Même Nom (2).gb','Game Boy\\Loin.gb']+(['Game Boy\\Archive 7z.gb'] if os.path.exists(sept) else [])
ko=[]
def v(n,c):print('OK  ' if c else 'RATE',n);c or ko.append(n)
for a in att:v(a,a in un)
v('rien en trop',set(un)-set(att)=={'Rapport Koalatri.txt'});print(set(un)-set(att))
v('originaux intacts',etat(S)==avant)
v('contenu identique',un.get(att[0])==hashlib.md5(bleue).hexdigest())
lancer();deux=etat(D);v('deuxième passage : rien de recopié',{k:x for k,x in un.items() if 'Rapport' not in k}=={k:x for k,x in deux.items() if 'Rapport' not in k})
v('dossier temporaire nettoyé',not [x for x in os.listdir(os.environ['TEMP']) if x.startswith('koalatri-')])
# Double-clic, sans rien préciser : les deux fenêtres s'ouvrent sur les derniers dossiers choisis, on valide avec Entrée.
E2=R+'\\Mon Drive 2';os.makedirs(E2);open(os.environ['APPDATA']+'\\koalatri.txt','w',encoding='utf-8',newline='').write(S+'\r\n'+E2+'\r\n')
p=subprocess.Popen(['cmd','/c',os.path.abspath('outils/koalatri/Koalatri.bat')],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL)
import ctypes,time
U=ctypes.windll.user32
def fenetre():
    t=[]
    @ctypes.WINFUNCTYPE(ctypes.c_bool,ctypes.c_void_p,ctypes.c_void_p)
    def f(h,_):
        b=ctypes.create_unicode_buffer(200);U.GetClassNameW(ctypes.c_void_p(h),b,200)
        if b.value=='#32770' and U.IsWindowVisible(ctypes.c_void_p(h)):t.append(h)
        return True
    U.EnumWindows(f,None);return t
clics=0;fin=time.time()+90
while time.time()<fin and p.poll() is None and clics<2:
    for h in fenetre():
        time.sleep(2);U.PostMessageW(ctypes.c_void_p(h),0x111,1,0);clics+=1;print('fenêtre validée',clics);time.sleep(3);break # bouton OK
    time.sleep(1)
try:print(p.communicate(timeout=90)[0].decode('utf-8','replace'))
except subprocess.TimeoutExpired:p.kill();print('bloqué')
v('double-clic : deux fenêtres',clics==2)
trois=etat(E2);v('double-clic : dossier Jeux Rétro créé et rempli',all('Jeux Rétro\\'+a in trois for a in att))
print('BILAN',ko or 'TOUT OK');sys.exit(bool(ko))

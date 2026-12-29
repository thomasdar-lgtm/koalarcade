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
M=[x[1:].rstrip('\n') for f in('md','sms') for x in open(f'android/app/src/main/assets/retro/{f}.txt',encoding='utf-8') if x[0]=='C']
co=lambda n:[x[:8] for x in M if x[8:]==n][0]
ec('Soleil VF - 13\\files\\4\\13_4.gen',forge(rom('soleil',seg=True),co('Soleil (France)')))
ec('Vrac\\alex.sms',forge(rom('alex'),[x[:8] for x in M if x[8:].startswith('Alex Kidd in Miracle World (USA, Europe')][0]))
ec('Course 64 - 99\\files\\3\\99_3.z64',rom('n64'))
zp('Dragon Conte - 501\\files\\9\\501_9.zip',f={'dc.cue':b'FILE "dc (Track 1).bin" BINARY\r\n  TRACK 01 MODE2/2352\r\nFILE "dc (Track 2).bin" BINARY\r\n','dc (Track 1).bin':rom('p1'),'dc (Track 2).bin':rom('p2')})
ec('Incomplet - 502\\x.cue',b'FILE "absent.bin" BINARY\r\n')
ec('casse\\abime.zip',b'PK pas un zip')
ec('PSP\\jeu.iso',rom('iso'))
def ds(g,code,cible=None,chiffre=False,n=0x30000):
    d=bytearray(rom(g,n));d[0xC:0x10]=code.encode();d[0x20:0x24]=struct.pack('<I',0x4000);d[0x4000:0x4008]=b'\x12\x34\x56\x78'*2 if chiffre else b'\xff\xde\xff\xe7'*2;return forge(bytes(d),cible) if cible else bytes(d)
NDS=[x.rstrip('\n') for x in open('outils/koalatri/nds.txt',encoding='utf-8')]
nc=lambda t:[x[:8] for x in NDS if x[8:].startswith(t)][0]
platine=ds('platine','CPUF',nc('Pokemon - Version Platine (France)'));ec('DS\\3541 - Pokemon Version Platine (F).nds',platine)
ec('DS\\Pokemon Platinum (U).nds',ds('platinum','CPUE'))
zp('Pokémon HeartGold - 777\\files\\8\\777_8.zip',f={'777_8.nds':ds('hg','IPKF')});ec('DS\\Pokemon Or HeartGold.nds',ds('hgc','IPKF',chiffre=True))
ec('DS\\Pokemon Platine Fan.nds',ds('fan','CPUF'));ec('DS\\2049 - Jeu Chiffre (Europe).nds',ds('ch','AAAP',chiffre=True));ec('DS\\coupe.nds',b'x'*300)
ec('Même Nom - 21\\files\\1\\a.gb',rom('n1'));ec('Même Nom - 22\\files\\1\\b.gb',rom('n2'))
def gba(g,l,cible=None):
    d=bytearray(rom(g));d[0xAF]=ord(l);return forge(bytes(d),cible) if cible else bytes(d)
import re as _re
L=[x[1:].rstrip('\n') for x in open('android/app/src/main/assets/retro/gba.txt',encoding='utf-8') if x[0]=='C']
crc=lambda n:[x[:8] for x in L if x[8:]==n][0]
# Les cas de la capture : plusieurs versions du même jeu
ml_eu=gba('ml eu','P',[x[:8] for x in L if x[8:].startswith('Mario & Luigi - Superstar Saga (Europe')][0]);ec('Mario & Luigi- Superstar Saga - 300\\files\\1\\a.gba',ml_eu)
ec('Mario & Luigi- Superstar Saga - 301\\files\\2\\b.gba',gba('ml modifié','E'))
for i,(n,l) in enumerate([('Pokémon Émeraude FULL','F'),('Pokémon Emeraude FULL','F'),('Pokémon Emeraude FULL 2','F'),('Pokémon Émeraude FULL 2','E'),('Pokémon Émeraude +','F'),('Pokémon CHROME','E'),('Pokémon Éclat Pourpre','F')]):ec(f'{n} - {400+i}\\files\\{900+i}\\{i}.gba',gba('hack%d'%i,l))
rubis=gba('rubis fr','F',crc('Pokemon - Version Rubis (France)'));ec('Pokémon Version Rubis - 500\\files\\5\\r.gba',rubis);ec('Pokémon Ruby - 501\\files\\6\\r.gba',gba('ruby us','E',crc('Pokemon - Ruby Version (USA)') if any(x[8:]=='Pokemon - Ruby Version (USA)' for x in L) else None))
ec('Jeu Fan v1.0 - 600\\files\\10\\f.gb',rom('fan1'));fan2=rom('fan2');ec('Jeu Fan v1.2 - 600\\files\\11\\f.gb',fan2)
sept=r'C:\Program Files\7-Zip\7z.exe'
if os.path.exists(sept):
    ec('tmp7\\Jeu Sept.gb',rom('sept'));os.makedirs(S+'\\Archive 7z - 31\\files\\2');subprocess.run([sept,'a',S+'\\Archive 7z - 31\\files\\2\\31_2.7z',S+'\\tmp7\\Jeu Sept.gb'],check=True,capture_output=True);os.remove(S+'\\tmp7\\Jeu Sept.gb')
long=S+'\\'+'\\'.join(['un dossier au nom vraiment tres long numero %d'%i for i in range(5)]);os.makedirs('\\\\?\\'+long);open('\\\\?\\'+long+'\\Loin.gb','wb').write(rom('loin'))
def etat(d):return {os.path.relpath(os.path.join(a,f),d):hashlib.md5(open('\\\\?\\'+os.path.join(a,f),'rb').read()).hexdigest() for a,_,l in os.walk(d) for f in l}
avant=etat(S)
def lancer(bat='Koalatri.bat',D=D):
    r=subprocess.run(['cmd','/c',os.path.abspath('outils/koalatri/'+bat),S,D],capture_output=True,timeout=300,stdin=subprocess.DEVNULL);print(r.stdout.decode('utf-8','replace'),r.stderr.decode('utf-8','replace'));return r
lancer();un=etat(D);print('\n'.join(sorted(un)));print(open(D+'\\Rapport Koalatri.txt',encoding='utf-8-sig').read())
import json
att=['Game Boy\\Pokémon - Version Bleue.gb','Game Boy Color\\Pokémon Bleu Abysse.gbc','Game Boy Advance\\Pokémon - Version Emeraude.gba','NES\\Super Mario Bros. 3.nes','Super Nintendo\\Super Jeu Inventé.smc','Mega Drive\\Sonique.md','Mega Drive\\Soleil.md','Master System\\Alex Kidd in Miracle World.sms','Nintendo 64\\Course 64.z64','PlayStation\\Dragon Conte\\dc.cue','PlayStation\\Dragon Conte\\dc (Track 1).bin','PlayStation\\Dragon Conte\\dc (Track 2).bin','Game Boy\\Même Nom.gb','Game Boy\\Jeu Fan v1.2.gb','Game Boy Advance\\Mario & Luigi - Superstar Saga.gba','Game Boy Advance\\Pokémon Emeraude FULL.gba','Game Boy Advance\\Pokémon Emeraude FULL 2.gba','Game Boy Advance\\Pokémon Émeraude +.gba','Game Boy Advance\\Pokémon CHROME.gba','Game Boy Advance\\Pokémon Éclat Pourpre.gba','Game Boy Advance\\Pokémon - Version Rubis.gba','Game Boy\\Loin.gb']+(['Game Boy\\Archive 7z.gb'] if os.path.exists(sept) else [])
att+=['Nintendo DS\\Pokémon - Version Platine.nds','Nintendo DS\\Pokémon HeartGold.nds','Nintendo DS\\Pokémon Platine Fan.nds','Nintendo DS\\Jeu Chiffre.nds']
ko=[]
def v(n,c):print('OK  ' if c else 'RATE',n);c or ko.append(n)
for a in att:v(a,a in un)
v('rien en trop',set(un)-set(att)=={'Rapport Koalatri.txt'});print(set(un)-set(att))
v('originaux intacts',etat(S)==avant)
v('contenu identique',un.get(att[0])==hashlib.md5(bleue).hexdigest())
lancer();deux=etat(D);v('deuxième passage : rien de recopié',{k:x for k,x in un.items() if 'Rapport' not in k}=={k:x for k,x in deux.items() if 'Rapport' not in k})
v('dossier temporaire nettoyé',not [x for x in os.listdir(os.environ['TEMP']) if x.startswith('koalatri-')])
md=lambda b:hashlib.md5(b).hexdigest()
v('garde la version européenne officielle',un.get('Game Boy Advance\\Mario & Luigi - Superstar Saga.gba')==md(ml_eu))
v('DS : garde Platine française officielle',un.get('Nintendo DS\\Pokémon - Version Platine.nds')==md(platine))
rap=open(D+'\\Rapport Koalatri.txt',encoding='utf-8-sig').read();v('DS : jeu chiffré signalé','Jeu Chiffre : copie encore chiffrée' in rap);v('DS : fichier coupé signalé','coupe.nds : fichier DS incomplet' in rap);v('PSP laissée de côté','jeu.iso' in rap)
v('garde Rubis française',un.get('Game Boy Advance\\Pokémon - Version Rubis.gba')==md(rubis))
v('garde la version la plus récente',un.get('Game Boy\\Jeu Fan v1.2.gb')==md(fan2))
# Le cas de Thomas : dossier déjà rempli par l'ancien Koalatri, on relance le nouveau dessus.
if os.path.exists('outils/koalatri/ancien.bat'):
    D3=R+'\\Mon Drive 3\\Jeux Rétro';lancer('ancien.bat',D3);a3=etat(D3);open(D3+'\\Game Boy\\Perso.gb','wb').write(rom('perso'))
    print('ANCIEN',len(a3));lancer(D=D3);n3=etat(D3);db=etat(R+'\\Mon Drive 3\\Doublons');print('\n'.join('DOUBLON '+x for x in sorted(db)))
    v('ménage : même résultat qu\'un dossier neuf',{k:x for k,x in n3.items() if 'Rapport' not in k and 'Perso' not in k}=={k:x for k,x in un.items() if 'Rapport' not in k})
    v('ménage : fichier inconnu laissé en place','Game Boy\\Perso.gb' in n3)
    v('ménage : rien de perdu',set(x for k,x in a3.items() if 'Rapport' not in k)<=set(n3.values())|set(db.values()));v('ménage : doublons déplacés',len(db)>=6)
v('originaux toujours intacts',etat(S)==avant)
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
fen=set();fin=time.time()+150;sortie=[]
import threading
th=threading.Thread(target=lambda:sortie.append(p.stdout.read()),daemon=True);th.start()
while time.time()<fin and p.poll() is None:
    for h in fenetre():
        time.sleep(3)
        if h in fenetre():print('clic sur la fenêtre',h);fen.add(h);U.PostMessageW(ctypes.c_void_p(h),0x111,1,0)
        time.sleep(2);break
    time.sleep(1)
if p.poll() is None:print('bloqué après 150 s, fenêtres :',fenetre());subprocess.run(['taskkill','/T','/F','/PID',str(p.pid)],capture_output=True)
th.join(20);print((sortie or [b''])[0].decode('utf-8','replace'))
v('double-clic : deux fenêtres',len(fen)==2);trois=etat(E2)
v('double-clic : dossier Jeux Rétro créé et rempli',all('Jeux Rétro\\'+a in trois for a in att))
print('BILAN',ko or 'TOUT OK');sys.exit(bool(ko))

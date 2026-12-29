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
def iso(sys_,fichiers,g):
    '''Petite image de disque ISO 9660 : juste de quoi être reconnue.'''
    b=bytearray(b'\0'*0x8000);b[:32]=b'\0'*32;v=bytearray(2048);v[0:6]=b'\1CD001';v[8:40]=sys_.encode().ljust(32);v[158:162]=struct.pack('<I',20);v[166:170]=struct.pack('<I',2048)
    d=bytearray(2048);p=0;lba=21;corps=b''
    for n,x in [('\0',b''),('\1',b'')]+fichiers:
        n=n.encode();l=33+len(n)+(33+len(n))%2;e=bytearray(l);e[0]=l;e[2:6]=struct.pack('<I',lba if x else 20);e[10:14]=struct.pack('<I',len(x) or 2048);e[32]=len(n);e[33:33+len(n)]=n;d[p:p+l]=e;p+=l
        if x:corps+=x.ljust(2048,b'\0');lba+=1
    return bytes(b)+bytes(v)+bytes(2048*3)+bytes(d)+corps+rom(g,100000)
brut=lambda b:b''.join(b'\0'+b'\xff'*10+b'\0'+b'\0\0\0\2'+bytes(8)+b[i:i+2048].ljust(2048,b'\0')+bytes(280) for i in range(0,len(b),2048))
def cube(i,wii=False,disque=0,g='c'):
    d=bytearray(rom(g+i,70000));d[:6]=i.encode();d[6]=disque;d[0x18:0x20]=struct.pack('>II',0x5D1C9EA3 if wii else 0,0 if wii else 0xC2339F3D);return bytes(d)
def rvz(i,wii):
    d=bytearray(rom('rvz'+i,70000));d[:4]=b'RVZ\1';d[0x48:0x4C]=struct.pack('>I',2 if wii else 1);d[0x58:0xD8]=cube(i,wii)[:0x80];return bytes(d)
def trois(code,g,clair=True):
    d=bytearray(rom(g,70000));d[0x100:0x104]=b'NCSD';d[0x120:0x124]=struct.pack('<I',0x20);d[0x4100:0x4104]=b'NCCH';d[0x4150:0x415A]=code.encode();d[0x418F]=4 if clair else 0;return bytes(d)
P2=lambda c:[('SYSTEM.CNF;1',('BOOT2 = cdrom0:\\%s_123.45;1\r\n'%c).encode())]
zp('Course Portable - 610\\files\\1\\610_1.zip',f={'610_1.iso':open('android/essai/KoalaPSP.iso','rb').read()})
ps2eu=iso('PLAYSTATION',P2('SLES'),'ps2eu');zp('Grand Jeu - 611\\files\\1\\611_1.zip',f={'611_1.iso':ps2eu});ec('Grand Jeu - 612\\files\\2\\612_2.iso',iso('PLAYSTATION',P2('SLUS'),'ps2us'))
ec('Saga (Disc 1).iso',iso('PLAYSTATION',P2('SLES'),'d1'));ec('Saga (Disc 2).iso',iso('PLAYSTATION',P2('SLES'),'d2'))
ec('Vieux Jeu - 613\\files\\1\\613_1.iso',iso('PLAYSTATION',[('SYSTEM.CNF;1',b'BOOT = cdrom:\\SLES_000.01;1\r\n')],'ps1iso'))
ec('Cube Un - 614\\files\\1\\614_1.iso',cube('GABP01'));ec('Cube Deux - 615\\files\\1\\615_1.rvz',rvz('GCDP01',False));ec('Duo - 616\\files\\1\\a.gcm',cube('GDUP01'));ec('Duo - 616\\files\\1\\b.gcm',cube('GDUP01',disque=1))
ec('Tennis - 617\\files\\1\\617_1.rvz',rvz('RSPP01',True));w=bytearray(rom('wbfs',70000));w[0x200:0x207]=b'RMCP01\0';ec('Karts - 618\\files\\1\\618_1.wbfs',bytes(w))
ec('ordinateur\\Installation Windows.iso',iso('',[('SETUP.EXE;1',b'MZ')],'pc'));ec('Dreamcast\\Bateau (France).chd',b'MComprHD'+rom('chd'));ec('vrac\\Mystere Total.chd',b'MComprHD'+rom('chd2'))
ec('Poche - 619\\files\\1\\619_1.gg',rom('gg'));ec('Conte 3D.3ds',trois('CTR-P-AAAF','3d'));ec('Bloque 3D (Europe).3ds',trois('CTR-P-BBBP','3dc',False));ec('Conte.cia',rom('cia'))
zp('borne\\puck2.zip',f={'p1.6e':rom('a1',4096),'p2.6f':rom('a2',4096),'p3.6h':rom('a3',4096)});zp('MAME\\zorg.zip',f={'x.dat':b'1'})
zp('divers\\photos.zip',f={'a.jpg':b'1','b.jpg':b'2','c.jpg':b'3'})
sat=bytearray(iso('',[],'sat'));sat[:16]=b'SEGA SEGASATURN ';ec('Saturne - 620\\files\\1\\s.cue',b'FILE "s.bin" BINARY\r\n  TRACK 01 MODE1/2352\r\n');ec('Saturne - 620\\files\\1\\s.bin',brut(bytes(sat)).replace(b'\0\0\0\2'+bytes(8)+b'SEGA SEGASATURN ',b'\0\0\0\1SEGA SEGASATURN '+bytes(8),1))
ec('Reve - 621\\files\\1\\r.gdi',b'2\r\n1 0 4 2352 "piste 1.bin" 0\r\n2 600 0 2352 piste2.raw 0\r\n');ec('Reve - 621\\files\\1\\piste 1.bin',rom('g1'));ec('Reve - 621\\files\\1\\piste2.raw',rom('g2'))
def ds(g,code,cible=None,chiffre=False,n=0x30000):
    d=bytearray(rom(g,n));d[0xC:0x10]=code.encode();d[0x20:0x24]=struct.pack('<I',0x4000);d[0x4000:0x4008]=b'\x12\x34\x56\x78'*2 if chiffre else b'\xff\xde\xff\xe7'*2;return forge(bytes(d),cible) if cible else bytes(d)
import zlib as _z
def png(l,h,g):
    c=hashlib.md5(g.encode()).digest();b=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',_z.crc32(t+d));r=os.urandom(l*3)
    return b'\x89PNG\r\n\x1a\n'+b(b'IHDR',struct.pack('>IIBBBBB',l,h,8,2,0,0,0))+b(b'IDAT',_z.compress(b''.join(b'\0'+c+r[16:] for _ in range(h)),1))+b(b'IEND',b'')
def jpg(l,h):return b'\xff\xd8\xff\xe0\0\x10JFIF\0\1\1\0\0\1\0\1\0\0'+b'\xff\xc0\0\x11\x08'+struct.pack('>HH',h,l)+b'\3\1\x22\0\2\x11\1\3\x11\1'+b'\xff\xda'+os.urandom(3000)+b'\xff\xd9'
abysse=png(300,300,'abysse');ec('Pokémon Bleu Abysse - 88400\\images\\1.png',png(320,288,'capture'));ec('Pokémon Bleu Abysse - 88400\\images\\2.png',abysse)      # capture d'écran, puis pochette
chrome=jpg(500,492);ec('Pokémon CHROME - 405\\cover',chrome);ec('Pokémon CHROME - 405\\back.jpg',jpg(500,493))                                      # sans extension, et dos de boîte
eclat=png(200,180,'eclat');ec('Covers\\406.png',eclat);fan=png(210,200,'fan');ec('Covers\\Jeu Fan.png',fan);ec('Jeu Fan v1.0 - 600\\screenshot.png',png(400,400,'non'))
sept_=png(220,200,'gg');zp('Poche - 619\\files\\1\\image.zip',f={'jaquette.png':sept_});ec('Covers\\Rien A Voir.png',png(200,200,'rien'))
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
att+=['PSP\\Course Portable.iso','Nintendo 3DS\\Conte 3D.3ds','Nintendo 3DS\\Bloque 3D.3ds']
attA=['Pochettes\\Game Gear\\Poche.png','PlayStation 2\\Grand Jeu.iso','PlayStation 2\\Saga (Disque 1).iso','PlayStation 2\\Saga (Disque 2).iso','PlayStation\\Vieux Jeu.iso','GameCube\\Cube Un.iso','GameCube\\Cube Deux.rvz','GameCube\\Duo.gcm','GameCube\\Duo (Disque 2).gcm','Wii\\Tennis.rvz','Wii\\Karts.wbfs','Dreamcast\\Bateau.chd','Disques CHD\\Mystere Total.chd','Game Gear\\Poche.gg','Nintendo 3DS (CIA)\\Conte.cia','Arcade\\puck2.zip','Arcade\\zorg.zip','Saturn\\Saturne\\s.cue','Saturn\\Saturne\\s.bin','Dreamcast\\Reve\\r.gdi','Dreamcast\\Reve\\piste 1.bin','Dreamcast\\Reve\\piste2.raw']
ko=[]
def v(n,c):print('OK  ' if c else 'RATE',n);c or ko.append(n)
for a in att:v(a,a in un)
v('rien en trop',{x for x in set(un)-set(att) if not x.startswith('Pochettes')}=={'Rapport Koalatri.txt'});print(set(un)-set(att))
P={k:x for k,x in un.items() if k.startswith('Pochettes')};H=lambda b:hashlib.md5(b).hexdigest()
v('pochettes : les bonnes images, au nom des jeux',P=={'Pochettes\\Game Boy Color\\Pokémon Bleu Abysse.png':H(abysse),'Pochettes\\Game Boy Advance\\Pokémon CHROME.jpg':H(chrome),'Pochettes\\Game Boy Advance\\Pokémon Éclat Pourpre.png':H(eclat),'Pochettes\\Game Boy\\Jeu Fan v1.2.png':H(fan)});print('POCHETTES',sorted(P))
DA=os.path.dirname(D)+'\\Autres consoles';autres=etat(DA);print('\n'.join('AUTRES '+x for x in sorted(autres)))
for a in attA:v('autres : '+a,a in autres)
v('autres : rien en trop',set(autres)==set(attA));print(set(autres)^set(attA))
v('originaux intacts',etat(S)==avant)
v('contenu identique',un.get(att[0])==hashlib.md5(bleue).hexdigest())
lancer();deux=etat(D);v('deuxième passage : rien de recopié',{k:x for k,x in un.items() if 'Rapport' not in k}=={k:x for k,x in deux.items() if 'Rapport' not in k})
v('dossier temporaire nettoyé',not [x for x in os.listdir(os.environ['TEMP']) if x.startswith('koalatri-')])
md=lambda b:hashlib.md5(b).hexdigest()
v('garde la version européenne officielle',un.get('Game Boy Advance\\Mario & Luigi - Superstar Saga.gba')==md(ml_eu))
v('DS : garde Platine française officielle',un.get('Nintendo DS\\Pokémon - Version Platine.nds')==md(platine))
rap=open(D+'\\Rapport Koalatri.txt',encoding='utf-8-sig').read();v('DS : jeu chiffré signalé','Jeu Chiffre : copie encore chiffrée' in rap);v('DS : fichier coupé signalé','coupe.nds : fichier DS incomplet' in rap);v('PS2 : version européenne gardée',autres.get('PlayStation 2\\Grand Jeu.iso')==md(ps2eu));v('disque de PC signalé, pas copié','Installation Windows.iso' in rap);v('archive sans jeu signalée','photos.zip (archive sans jeu reconnu)' in rap);v('3DS chiffrée signalée','Bloque 3D : copie encore chiffrée' in rap and 'Conte 3D : copie' not in rap);v('autres : deuxième passage identique',etat(DA)==autres)
v('garde Rubis française',un.get('Game Boy Advance\\Pokémon - Version Rubis.gba')==md(rubis))
v('garde la version la plus récente',un.get('Game Boy\\Jeu Fan v1.2.gb')==md(fan2))
# Le cas de Thomas : dossier déjà rempli par l'ancien Koalatri, on relance le nouveau dessus.
if os.path.exists('outils/koalatri/ancien.bat'):
    D3=R+'\\Mon Drive 3\\Jeux Rétro';lancer('ancien.bat',D3);a3=etat(D3);open(D3+'\\Game Boy\\Perso.gb','wb').write(rom('perso'))
    print('ANCIEN',len(a3));lancer(D=D3);n3=etat(D3);db=etat(R+'\\Mon Drive 3\\Doublons');print('\n'.join('DOUBLON '+x for x in sorted(db)))
    print('ECART',{k for k in set(n3)^set(un) if 'Rapport' not in k},{k for k in set(n3)&set(un) if n3[k]!=un[k] and 'Rapport' not in k})
    v('ménage : même résultat qu\'un dossier neuf',{k:x for k,x in n3.items() if 'Rapport' not in k and 'Perso' not in k and 'Saturne' not in k}=={k:x for k,x in un.items() if 'Rapport' not in k})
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
v('double-clic : deux fenêtres',len(fen)>=2);trois=etat(E2)
v('double-clic : dossier Jeux Rétro créé et rempli',all('Jeux Rétro\\'+a in trois for a in att))
print('BILAN',ko or 'TOUT OK');sys.exit(bool(ko))

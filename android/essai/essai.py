"""Essai complet sur téléphone virtuel : dossier, liste, jaquettes, jeu, menu, sauvegarde, reprise."""
import os, re, subprocess, sys, time
OUT = 'essai-out'; os.makedirs(OUT, exist_ok=True); n = 0; rate = []

def adb(*a, b=False, t=60):
    r = subprocess.run(['adb', *a], capture_output=True, timeout=t); return r.stdout if b else r.stdout.decode('utf-8', 'replace')
def sh(c): return adb('shell', c)
def photo(nom):
    global n; n += 1
    open(f'{OUT}/{n:02d}-{nom}.png', 'wb').write(adb('exec-out', 'screencap', '-p', b=True))
def ecran():
    for _ in range(4):
        sh('rm -f /sdcard/u.xml; uiautomator dump /sdcard/u.xml'); x = sh('cat /sdcard/u.xml')
        if '<node' in x: return x
        time.sleep(1)
    return ''
def trouve(m, x):
    for nd in re.findall(r'<node [^>]*>', x):
        t = ' '.join(re.findall(r'(?:text|content-desc)="([^"]*)"', nd)).strip()
        if re.search(m, t, re.I):
            a, b, c, d = map(int, re.search(r'bounds="\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]"', nd).groups())
            if c > a and d > b: return (a + c) // 2, (b + d) // 2
def tape(m, attente=20):
    fin = time.time() + attente
    while time.time() < fin:
        x = ecran(); a = trouve("^Wait$", x)
        if a and 'responding' in x: sh(f'input tap {a[0]} {a[1]}'); time.sleep(2); continue
        p = trouve(m, x)
        if p: sh(f'input tap {p[0]} {p[1]}'); return p
        time.sleep(1)
    print('INTROUVABLE', m); photo('introuvable'); open(f'{OUT}/ecran.xml', 'w').write(ecran()); return None
def verif(nom, ok):
    print('OK  ' if ok else 'RATÉ', nom, flush=True)
    if not ok: rate.append(nom)
def log(m, attente=25):
    fin = time.time() + attente
    while time.time() < fin:
        g = re.findall(m, adb('logcat', '-d', '-s', 'KoalaRetro'))
        if g: return g[-1] or True
        time.sleep(.5)
def actif(): return 'JeuActivity' in sh('dumpsys activity activities | grep -E "topResumedActivity|mResumedActivity"')

sh('settings put global hide_error_dialogs 1'); sh('settings put secure immersive_mode_confirmations confirmed; settings put system accelerometer_rotation 0; svc power stayon true')
for _ in range(30):
    if 'Download' in sh('ls /sdcard/'): break
    time.sleep(2)
adb('reverse', 'tcp:8000', 'tcp:8000')
sh('mkdir -p /sdcard/Jeux/Advance'); adb('logcat', '-c')
for f in os.listdir('roms'):
    r = subprocess.run(['adb', 'push', f'roms/{f}', '/sdcard/Jeux/' + ('Advance/' if f.endswith('.gba') else '') + f], capture_output=True, text=True); print(r.stdout, r.stderr)
print(sh('ls -laR /sdcard/Jeux'))
print(adb('install', '-r', 'app.apk', t=300))
sh('am start -W -n com.koala.arcade/.MainActivity'); time.sleep(12); photo('accueil')
verif('entrée Rétro', tape('^Rétro|Tes jeux Game Boy') is not None); time.sleep(2); photo('retro-vide')
tape('^Choisir le dossier$'); time.sleep(5); photo('selecteur')
if not trouve('USE THIS FOLDER', ecran()) or trouve('^Jeux', ecran()): tape('^Jeux')
time.sleep(2); tape('USE THIS FOLDER'); time.sleep(2); tape('^ALLOW$'); time.sleep(12); photo('liste')
print(adb('logcat', '-d', '-s', 'KoalaRetro'))
x = ecran(); verif('jeux listés', all(trouve(m, x) for m in ('Libbet', 'arm', 'Rouge Feu')))

if not trouve('Libbet', x):
    open(f'{OUT}/log.txt', 'w').write(adb('logcat', '-d')[-200000:]); print('BILAN liste vide'); sys.exit(1)

# Game Boy
tape('Libbet'); photo('cartouche'); verif('Game Boy démarre', bool(log('PRET (\\w+) reprise=false'))); time.sleep(5); photo('gb-portrait'); verif('jeu au premier plan', actif())
w, h = map(int, re.search(r'(\d+)x(\d+)', sh('wm size')).groups())
sh('input keyevent KEYCODE_BUTTON_START'); time.sleep(3); photo('gb-manette')
sh(f'input tap {w//2} {h//4}'); time.sleep(1); photo('gb-tactile-revenu')
sh('wm user-rotation lock 1'); time.sleep(4); photo('gb-paysage'); sh('wm user-rotation lock 0'); time.sleep(3)
sh('input keyevent KEYCODE_BACK'); time.sleep(2); photo('menu')
tape('^Sauver$'); time.sleep(2); photo('apres-sauver')
sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Charger$'); time.sleep(2); photo('apres-charger'); verif('toujours en jeu après charger', actif())
sh('input keyevent KEYCODE_HOME'); time.sleep(3); verif('sauvé en quittant', bool(log('SAUVE (\\w+)')))
sh('am start -n com.koala.arcade/.MainActivity'); time.sleep(4); photo('retour'); verif('jeu toujours là', actif())
sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Quitter$'); time.sleep(4); photo('liste-recents')
adb('logcat', '-c'); tape('Libbet'); verif('reprise automatique', bool(log('PRET (\\w+) reprise=true'))); time.sleep(3); photo('gb-reprise')

# Les boutons agissent-ils dans le jeu ?
def bouton(c, ms=120):
    g = re.findall(r'BOUTONS (.*)', adb('logcat', '-d', '-s', 'KoalaRetro'))[-1]; x, y = re.search(rf'(?:^| ){c}=(\d+),(\d+)', g).groups()
    sh(f'input swipe {x} {y} {x} {y} {ms}')
def jeu():
    from PIL import Image; import io
    i = Image.open(io.BytesIO(adb('exec-out', 'screencap', '-p', b=True))).convert('L'); return i.crop((0, 160, w, 160 + w * 9 // 10)).resize((160, 144))
def change(a, b):
    from PIL import ImageChops; return sum(1 for v in ImageChops.difference(a, b).getdata() if v > 40)
a = jeu(); bouton(108); time.sleep(4); b1 = jeu(); photo('gb-start'); verif('START tactile agit', change(a, b1) > 300)
time.sleep(1); repos = change(b1, jeu()) # le jeu bouge-t-il tout seul ?
bouton('droite', 200); time.sleep(2); b2 = jeu(); photo('gb-droite'); d1 = change(b1, b2)
g = re.findall(r'BOUTONS (.*)', adb('logcat', '-d', '-s', 'KoalaRetro'))[-1]; x, y = map(int, re.search(r'droite=(\d+),(\d+)', g).groups())
sh(f'input swipe {int(x - 98 * w / 360)} {y} {int(x - 98 * w / 360)} {y} 200'); time.sleep(2); d2 = change(b2, jeu()); print('croix', repos, d1, d2); verif('croix tactile agit', max(d1, d2) > max(30, repos * 3))
sh('input keyevent --longpress KEYCODE_DPAD_LEFT'); time.sleep(2); b3 = jeu(); photo('gb-gauche-manette')
sh(f'input tap {w//2} {h//4}'); time.sleep(1); bouton(-2); time.sleep(2); photo('gb-rapide')
sh('input keyevent KEYCODE_BACK'); time.sleep(1); m1 = jeu(); time.sleep(3); verif('menu = pause', change(m1, jeu()) < 5)
tape('^Couleurs'); tape('^Couleurs'); tape('^Image'); sh('input keyevent KEYCODE_BACK'); time.sleep(2); photo('gb-vert-lcd'); verif('jeu vivant après réglages', actif())
sh('wm size 1980x2800; wm density 320'); time.sleep(5); photo('tablette-portrait')
sh('wm user-rotation lock 1'); time.sleep(4); photo('tablette-paysage'); verif('tablette pivotée', int.from_bytes(open(sorted(f'{OUT}/' + f for f in os.listdir(OUT) if f.endswith('.png'))[-1], 'rb').read()[16:20], 'big') > 2000); sh('input keyevent KEYCODE_BACK'); time.sleep(2); photo('tablette-menu'); sh('input keyevent KEYCODE_BACK')
sh('wm user-rotation lock 0; wm size reset; wm density reset'); time.sleep(5); verif('tablette ok', actif())
sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Quitter$'); time.sleep(3)

# Game Boy Advance
adb('logcat', '-c'); tape('^arm|GBA arm'); verif('Advance démarre', bool(log('PRET (\\w+) reprise=false'))); time.sleep(4); photo('gba-portrait')
sh('wm user-rotation lock 1'); time.sleep(4); photo('gba-paysage'); sh('wm user-rotation lock 0'); time.sleep(2)
sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Quitter$'); time.sleep(3); photo('fin')
j = adb('logcat', '-d', '-b', 'crash'); verif('aucun plantage', 'com.koala.arcade' not in j)
open(f'{OUT}/crash.txt', 'w').write(j); open(f'{OUT}/log.txt', 'w').write(adb('logcat', '-d')[-400000:])
sh('su 0 ls -laR /data/data/com.koala.arcade/files/retro /data/data/com.koala.arcade/no_backup/retro > /sdcard/f.txt 2>&1'); open(f'{OUT}/fichiers.txt', 'w').write(sh('cat /sdcard/f.txt'))
open(f'{OUT}/resultat.txt', 'w').write('RATÉ : ' + ', '.join(rate) if rate else 'TOUT OK')
print('BILAN', rate or 'TOUT OK'); sys.exit(1 if rate else 0)

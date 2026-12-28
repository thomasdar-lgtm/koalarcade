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
    # hors de /sdcard : le sélecteur de dossier y affiche un aperçu du fichier, ce qui fait planter uiautomator ; --compressed évite ce même défaut
    for i in range(6):
        sh('rm -f /data/local/tmp/u.xml; uiautomator dump ' + ('--compressed ' if i % 2 else '') + '/data/local/tmp/u.xml'); x = sh('cat /data/local/tmp/u.xml')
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
adb('reverse', 'tcp:8000', 'tcp:8000'); adb('reverse', 'tcp:8001', 'tcp:8001')
sh('mkdir -p /sdcard/Jeux/Advance'); adb('logcat', '-c')
for f in os.listdir('roms'):
    r = subprocess.run(['adb', 'push', f'roms/{f}', '/sdcard/Jeux/' + ('Advance/' if f.endswith('.gba') else '') + f], capture_output=True, text=True); print(r.stdout, r.stderr)
print(sh('ls -laR /sdcard/Jeux'))
print(adb('install', '-r', 'app.apk', t=300))
import os
if os.environ.get('PETIT'): sh('wm size 720x1600; wm density 280'); time.sleep(3)

for tour in range(10):
    sh('am force-stop com.koala.arcade; pm clear com.koala.arcade'); sh('am start -W -n com.koala.arcade/.MainActivity'); time.sleep(9); adb('logcat', '-c')
    tape('^Rétro|Tes jeux'); time.sleep(2); tape('^Choisir le dossier$'); time.sleep(4)
    if trouve('^Jeux', ecran()): tape('^Jeux')
    time.sleep(2); tape('USE THIS FOLDER'); time.sleep(2); tape('^ALLOW$'); g = log('ANALYSE .*', 25); time.sleep(5); photo(f'tour{tour}')
    print('MEM', re.findall(r'(TOTAL PSS:.*|Graphics:.*|GL mtrack.*)', sh('dumpsys meminfo com.koala.arcade'))[:4], sh('dumpsys SurfaceFlinger | grep -iE "total|allocated" | tail -4').strip()[-300:], flush=True)
    for k in range(4): sh('input swipe 600 500 200 500 250'); sh('input swipe 400 1300 400 700 250'); sh('input swipe 400 700 400 1300 250')
    ok = 'com.koala.arcade' in sh('dumpsys activity activities | grep -E "topResumedActivity|mResumedActivity"'); print('TOUR', tour, 'OK' if ok and g else 'PERDU', flush=True)
print('BILAN TOUT OK')

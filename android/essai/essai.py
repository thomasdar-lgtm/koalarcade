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
def rayon(m):
    """Fait défiler les étagères jusqu'au jeu voulu : il y a trop de consoles pour qu'elles tiennent sur un écran."""
    for _ in range(5):
        p = trouve(m, ecran())
        if p and p[1] < 2050: return p
        sh('input swipe 1050 1700 1050 1000 700'); time.sleep(2)
def tape(m, attente=20):
    fin = time.time() + attente
    while time.time() < fin:
        x = ecran(); a = trouve("^Wait$", x)
        if a and 'responding' in x: sh(f'input tap {a[0]} {a[1]}'); time.sleep(2); continue
        p = trouve(m, x)
        if p: sh(f'input tap {p[0]} {p[1]}'); return p
        if m in ('^Quitter$', '^Recommencer le jeu$') and trouve('^Reprendre$|^Réglages$|^Avance rapide', x): (lambda c: sh(f'input swipe {c[0]} {c[1] + 250} {c[0]} {max(60, c[1] - 700)} 300'))(trouve('^Reprendre$|^Réglages$|^Avance rapide', x)) # bas du menu, debout ou couché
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
time.sleep(200) # les services Google redémarrent dans les premières minutes et emportent l'appli avec eux
adb('reverse', 'tcp:8000', 'tcp:8000'); adb('reverse', 'tcp:8001', 'tcp:8001')
sh('mkdir -p /sdcard/Jeux/Advance'); adb('logcat', '-c')
for f in os.listdir('roms'):
    r = subprocess.run(['adb', 'push', f'roms/{f}', '/sdcard/Jeux/' + ('Advance/' if f.endswith('.gba') else '') + f], capture_output=True, text=True); print(r.stdout, r.stderr)
print(sh('ls -laR /sdcard/Jeux'))
print(adb('install', '-r', 'app.apk', t=300))
sh('am start -W -n com.koala.arcade/.MainActivity'); time.sleep(12); photo('accueil')
verif('entrée Rétro', tape('^Rétro|Tes jeux Game Boy') is not None); time.sleep(2); photo('retro-vide')
tape('^Choisir le dossier$'); time.sleep(5); photo('selecteur')
if not trouve('USE THIS FOLDER', ecran()) or trouve('^Jeux', ecran()): tape('^Jeux')
time.sleep(2)
if tape('USE THIS FOLDER') is None: print('PANNE : le sélecteur du téléphone virtuel ne s\'est pas ouvert'); sys.exit(3)
time.sleep(2); tape('^ALLOW$'); time.sleep(12); photo('liste')
print(adb('logcat', '-d', '-s', 'KoalaRetro'))
if 'com.koala.arcade' not in sh('dumpsys activity activities | grep -E "topResumedActivity|mResumedActivity"'):
    print('APPLI FERMÉE, rouverte.', sh('dumpsys activity exit-info com.koala.arcade | grep -m4 -E "reason=|description="')); sh('am start -W -n com.koala.arcade/.MainActivity'); time.sleep(10); tape('^Rétro|Tes jeux'); time.sleep(3)
    if trouve('^Choisir le dossier$', ecran()): tape('^Choisir le dossier$'); time.sleep(4); tape('^Jeux$') if trouve('^Jeux$', ecran()) else None; time.sleep(2); tape('USE THIS FOLDER'); time.sleep(2); tape('^ALLOW$'); time.sleep(12)
x = ecran(); verif('jeux listés', all(rayon(m) for m in ('Cartouche', 'arm', 'Rouge Feu', 'Libbet')))

x = ecran()
if not trouve('Libbet', x):
    open(f'{OUT}/log.txt', 'w').write(adb('logcat', '-d', t=120)[-3000000:]); j = adb('logcat', '-d', '-b', 'crash'); print('CRASH', j[-6000:]); print(sh('dumpsys activity exit-info com.koala.arcade')[:3000]); print('BILAN liste vide'); sys.exit(1)

# Game Boy
rayon('Libbet'); tape('Libbet'); photo('cartouche'); verif('Game Boy démarre', bool(log('PRET (\\w+) reprise=false'))); time.sleep(5); photo('gb-portrait'); verif('jeu au premier plan', actif())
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
adb('logcat', '-c'); rayon('Libbet'); tape('Libbet'); verif('reprise automatique', bool(log('PRET (\\w+) reprise=true'))); time.sleep(3); photo('gb-reprise')

# Les boutons agissent-ils dans le jeu ?
places = ''
def bouton(c, ms=120):
    global places
    places = (re.findall(r'BOUTONS (.*)', adb('logcat', '-d', '-s', 'KoalaRetro')) or [places])[-1]; g = places; x, y = re.search(rf'(?:^| ){c}=(\d+),(\d+)', g).groups()
    sh(f'input swipe {x} {y} {x} {y} {ms}')
def jeu():
    from PIL import Image; import io
    i = Image.open(io.BytesIO(adb('exec-out', 'screencap', '-p', b=True))).convert('L'); return i.crop((0, 160, w, 160 + w * 9 // 10)).resize((160, 144))
def change(a, b):
    from PIL import ImageChops; return sum(1 for v in ImageChops.difference(a, b).getdata() if v > 40)
for _ in range(12): # le jeu ignore START pendant son fondu d'ouverture
    a = jeu(); time.sleep(2)
    if change(a, jeu()) < 5 and a.getextrema()[0] < 90: break
for i in range(3): # un appui bref peut tomber dans une saccade du téléphone virtuel : on compte les essais, on ne les cache pas
    bouton(108, 120 if i < 2 else 400); time.sleep(5); b1 = jeu(); print('gb START', i + 1, change(a, b1))
    if change(a, b1) > 300: break
photo('gb-start'); verif('START tactile agit', change(a, b1) > 300)
time.sleep(1); repos = change(b1, jeu()) # le jeu bouge-t-il tout seul ?
bouton('droite', 200); time.sleep(2); b2 = jeu(); photo('gb-droite'); d1 = change(b1, b2)
bouton('gauche', 200); time.sleep(2); d2 = change(b2, jeu()); print('croix', repos, d1, d2); verif('croix tactile agit', max(d1, d2) > max(8, repos * 3))
sh('input keyevent --longpress KEYCODE_DPAD_LEFT'); time.sleep(2); b3 = jeu(); photo('gb-gauche-manette')
sh(f'input tap {w//2} {h//4}'); time.sleep(1); bouton(-2); time.sleep(2); photo('gb-rapide')
sh('input keyevent KEYCODE_BACK'); time.sleep(1); m1 = jeu(); time.sleep(3); verif('menu = pause', change(m1, jeu()) < 5)
tape('^Couleurs'); tape('^Couleurs'); tape('^Image'); sh('input keyevent KEYCODE_BACK'); time.sleep(2); photo('gb-vert-lcd'); verif('jeu vivant après réglages', actif())
sh('wm size 1980x2800; wm density 320'); time.sleep(5); photo('tablette-portrait')
sh('wm user-rotation lock 1'); time.sleep(4); photo('tablette-paysage'); verif('tablette pivotée', int.from_bytes(open(sorted(f'{OUT}/' + f for f in os.listdir(OUT) if f.endswith('.png'))[-1], 'rb').read()[16:20], 'big') > 2000); sh('input keyevent KEYCODE_BACK'); time.sleep(2); photo('tablette-menu'); sh('input keyevent KEYCODE_BACK')
sh('wm user-rotation lock 0; wm size reset; wm density reset'); time.sleep(5); sh('wm user-rotation lock 0'); time.sleep(3); verif('tablette ok', actif())
sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Quitter$'); time.sleep(3)

# Game Boy Advance
adb('logcat', '-c'); sh('input swipe 1050 700 1050 2000 500'); time.sleep(2); rayon('^arm|GBA arm'); tape('^arm|GBA arm'); verif('Advance démarre', bool(log('PRET (\\w+) reprise=false'))); time.sleep(4); photo('gba-portrait')
sh('wm user-rotation lock 1'); time.sleep(4); photo('gba-paysage'); sh('wm user-rotation lock 0'); time.sleep(2)
sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Quitter$'); time.sleep(3); photo('fin')

# Color, NES, Super Nintendo : on les cherche par leur nom, comme au quotidien
def presente():
    # Android arrête parfois l'appli quand les services Google se mettent à jour pendant l'essai : on la rouvre, et on le dit.
    if 'com.koala.arcade' in sh('dumpsys activity activities | grep -E "topResumedActivity|mResumedActivity"'): return
    print('APPLI FERMÉE, rouverte.', sh('dumpsys activity exit-info com.koala.arcade | grep -m4 -E "reason=|description="')); sh('am start -W -n com.koala.arcade/.MainActivity'); time.sleep(10); tape('^Rétro|Tes jeux'); time.sleep(4)
def toucheJeu(m):
    for nd in re.findall(r'<node [^>]*class="android.widget.Button"[^>]*>', ecran()):
        if re.search(m, ' '.join(re.findall(r'(?:text|content-desc)="([^"]*)"', nd)), re.I):
            q = list(map(int, re.search(r'bounds="\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]"', nd).groups())); sh(f'input tap {(q[0]+q[2])//2} {(q[1]+q[3])//2}'); return True
def lancer(nom, m, encore=True):
    presente()
    tape('^Chercher un jeu$'); time.sleep(1); sh('input text ' + m); time.sleep(2); sh('input keyevent KEYCODE_ESCAPE')
    adb('logcat', '-c'); time.sleep(1); photo('cherche-' + nom); touche = toucheJeu(m)
    ok = touche and bool(log('PRET (\\w+) reprise=false', 60 if '3ds' in nom or 'psp' in nom else 25))
    if not ok and encore and 'com.koala.arcade' not in sh('dumpsys activity activities | grep -E "topResumedActivity|mResumedActivity"') and not adb('logcat', '-d', '-b', 'crash').count('com.koala.arcade'): return lancer(nom, m, False)
    verif(nom + ' démarre', ok)
    if not ok: open(f'{OUT}/echec-{nom}.txt', 'w').write(adb('logcat', '-d', '-b', 'crash') + '\n=====\n' + '\n'.join(l for l in adb('logcat', '-d').split('\n') if not re.search('Phenotype|NamespaceManager|gms|SearchService', l))[-400000:])
    time.sleep(5); photo(nom + '-portrait'); return ok
def quitter(): sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Quitter$'); time.sleep(3); tape('^Chercher un jeu$'); time.sleep(1)
def paysage(nom): sh('wm user-rotation lock 1'); time.sleep(4); photo(nom + '-paysage'); sh('wm user-rotation lock 0'); time.sleep(3)

# Codes de triche : l'écran du petit jeu dit ce qui se trouve dans sa mémoire
def teinte():
    from PIL import Image; import io
    i = Image.open(io.BytesIO(adb('exec-out', 'screencap', '-p', b=True))).convert('RGB'); r, v, b = i.getpixel((i.width // 2, int(i.height * .22)))
    return 'rouge' if r > 180 and v < 80 else 'vert' if v > 150 and r < 80 else 'bleu' if b > 100 and v < 60 else 'gris' if abs(r - v) < 25 and abs(v - b) < 25 and 30 < r < 120 else str((r, v, b))
def ouvreCodes(): sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Codes de triche'); time.sleep(3)
if lancer('codes', 'KoalaCodes'):
    print('codes départ', teinte()); verif('codes : jeu en place', teinte() == 'bleu')
    ouvreCodes(); photo('codes-liste'); print('CODES', log(r'TROUVES (.*)')); x = ecran(); verif('codes : liste française', trouve('99 Master Balls', x) and trouve('Version France', x)); verif('codes : rien annoncé comme sûr', not trouve('Pour ta version', x))
    time.sleep(1); tape('99 Master Balls'); time.sleep(2); photo('codes-attente'); tape('99 Hyper Balls'); time.sleep(1); tape('99 Master Balls'); time.sleep(1); verif('codes : attend le bon moment', 'attente=true' in (log(r'(CODES .*)') or ''))
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); photo('codes-menu'); verif('codes : compte dans le menu', bool(trouve('Codes de triche : 1 allumé', ecran()))); sh('input keyevent KEYCODE_BACK'); time.sleep(3); verif('codes : rien écrit trop tôt', teinte() == 'bleu')
    bouton(96, 300); time.sleep(6); photo('codes-vert'); print('après A', teinte()); verif('codes : démarre tout seul', teinte() == 'vert' and 'attente=false' in (log(r'(CODES .*)') or ''))
    ouvreCodes(); tape('^Ajouter un code$'); time.sleep(2); photo('codes-ajout'); sh('input text Argent'); time.sleep(1); tape('^Le code$'); time.sleep(1); sh('input text bonjour'); time.sleep(1); photo('codes-clavier'); sh('input keyevent KEYCODE_ESCAPE') if False else None
    tape('^Ajouter et allumer$'); time.sleep(1); verif('codes : mauvaise forme refusée', bool(trouve('pas une forme connue', ecran())))
    for _ in range(7): sh('input keyevent KEYCODE_DEL')
    sh('input text 82025BC4%s423F'); time.sleep(1); tape('^Ajouter et allumer$'); time.sleep(2); photo('codes-deux'); sh('input keyevent KEYCODE_BACK'); time.sleep(1); sh('input keyevent KEYCODE_BACK'); time.sleep(3); print('manuel', teinte()); verif('codes : ajouté à la main', teinte() == 'rouge')
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Quitter$'); time.sleep(4); adb('logcat', '-c'); toucheJeu('KoalaCodes'); verif('codes : gardés au lancement suivant', bool(log(r'CODES (3) attente=false'))); time.sleep(3); verif('codes : toujours actifs', teinte() == 'rouge')
    sh('wm user-rotation lock 1'); time.sleep(4); ouvreCodes(); photo('codes-paysage'); sh('input keyevent KEYCODE_BACK'); time.sleep(1); sh('input keyevent KEYCODE_BACK'); sh('wm user-rotation lock 0'); time.sleep(3)
    ouvreCodes(); tape("^Reprendre la partie d'avant"); time.sleep(1); tape("^Reprendre la partie d'avant"); time.sleep(3); photo('codes-avant'); print('avant', teinte()); verif("codes : partie d'avant reprise", teinte() == 'bleu')
    ouvreCodes(); x = ecran(); verif('codes : éteints mais gardés', bool(trouve('Ajoutés par toi', x)) and not trouve('^Allumés$', x)); sh('input keyevent KEYCODE_BACK'); time.sleep(1); sh('input keyevent KEYCODE_BACK'); time.sleep(1)
quitter()

# Nintendo 3DS : couleur en haut selon le bouton, carré blanc en bas sous le doigt, bleu vif si la sauvegarde a survécu
def ecran3ds():
    g = re.findall(r'BOUTONS (.*)', adb('logcat', '-d', '-s', 'KoalaRetro'))[-1]
    B = {int(c): (int(x), int(y)) for c, x, y in re.findall(r'(?:^| )(-?\d+)=(\d+),(\d+)', g)}
    for d in ('droite', 'gauche'): B[d] = tuple(map(int, re.search(d + r'=(\d+),(\d+)', g).groups()))
    return B, tuple(map(int, re.search(r'stick=(\d+),(\d+)', g).groups())), int(re.search(r'rayon=(\d+)', g).group(1)), tuple(map(int, re.search(r'ecran=(\d+),(\d+),(\d+),(\d+)', g).groups()))
def pixels(*pts):
    from PIL import Image; import io
    i = Image.open(io.BytesIO(adb('exec-out', 'screencap', '-p', b=True))).convert('RGB'); return [i.getpixel(p) for p in pts]
def pres(a, b): return all(abs(x - y) < 28 for x, y in zip(a, b))
def tenu(x, y, x2, y2, ms=5000):
    import threading
    th = threading.Thread(target=lambda: sh(f'input swipe {x} {y} {x2} {y2} {ms}')); th.start(); return th
def essai3ds(nom, haut, bas, stick=True, stylet=True):
    """haut et bas : où se trouvent les deux écrans dans l'image (gauche, haut, droite, bas, de 0 à 1)"""
    B, st, ray, (g, t, d, b) = ecran3ds(); W, H = d - g, b - t
    P = lambda z, u, v: (int(g + W * (z[0] + (z[2] - z[0]) * u)), int(t + H * (z[1] + (z[3] - z[1]) * v)))
    mh = P(haut, .5, .5); mb = P(bas, .2, .2); c, cb = pixels(mh, mb); print(nom, 'repos', c, cb); verif(nom + ' repos', pres(c, (40, 40, 40)))
    for k, l, voulu in ((96, 'A', (0, 220, 0)), (97, 'B', (220, 0, 0)), (99, 'X', (0, 0, 220)), (100, 'Y', (220, 220, 0)), (102, 'L', (220, 0, 220)), (103, 'R', (0, 220, 220)), (108, 'Start', (240, 240, 240)), (109, 'Select', (240, 130, 0)), ('droite', 'croix droite', (90, 90, 0)), ('gauche', 'croix gauche', (0, 0, 90))):
        th = tenu(*B[k], *B[k]); time.sleep(2.2); c = pixels(mh)[0]; photo(f'{nom}-{l}'.replace(' ', '-')) if l in ('A', 'croix droite') else None; th.join(); time.sleep(.6); print(nom, l, c); verif(f'{nom} {l}', pres(c, voulu))
    if stick:
     for l, dx, dy, voulu in (('droite', 1, 0, (160, 80, 0)), ('gauche', -1, 0, (0, 80, 160)), ('haut', 0, -1, (160, 0, 80)), ('bas', 0, 1, (80, 160, 80))):
        th = tenu(*st, int(st[0] + dx * ray * 2), int(st[1] + dy * ray * 2), 4000); time.sleep(3.6); c = pixels(mh)[0]; photo(f'{nom}-stick-{l}'); th.join(); time.sleep(.6); print(nom, 'stick', l, c); verif(f'{nom} stick {l}', pres(c, voulu))
    for u, v in ((.25, .3), (.8, .75)) if stylet else ():
        q = P(bas, u, v); autre = P(bas, 1 - u, 1 - v); th = tenu(*q, *q); time.sleep(2.2); c, a = pixels(q, autre); photo(f'{nom}-stylet'); th.join(); time.sleep(.6); print(nom, 'stylet', c, a); verif(f'{nom} stylet {u}', min(c) > 200 and a[0] < 60)
DEBOUT = ((0, 0, 1, .5), (.1, .5, .9, 1))
if lancer('3ds', 'KoalaTroisDS'):
    essai3ds('3ds', *DEBOUT); B, st, ray, (g, t, d, b) = ecran3ds(); fond = lambda: pixels((g + (d - g) // 4, t + (b - t) * 9 // 10))[0]
    print('3ds bas', fond()); verif('3ds premier lancement', fond()[2] < 60)
    sh('wm user-rotation lock 1'); time.sleep(6); photo('3ds-paysage')
    # grand écran à 2,5 : 1000 x 600 et 320 x 240 dans une image de 2 pour 1
    essai3ds('3ds-couche', (0, 1 / 22, 25 / 33, 21 / 22), (25 / 33, 13 / 22, 1, 21 / 22)); sh('wm user-rotation lock 0'); time.sleep(5); photo('3ds-redresse')
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); photo('3ds-menu'); adb('logcat', '-c'); tape('^Sauver$'); time.sleep(8); photo('3ds-sauve'); verif('3ds : toujours vivant après sauver', actif()); print(adb('logcat', '-d', '-s', 'KoalaRetro')[-600:])
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Charger$'); time.sleep(6); verif('3ds : toujours vivant après charger', actif())
    sh('input keyevent KEYCODE_HOME'); time.sleep(3); sh('am start -n com.koala.arcade/.MainActivity'); time.sleep(4); c = pixels(((g + d) // 2, t + (b - t) // 4))[0]; print('3ds retour', c); verif('3ds : revient de l\'arrière-plan', actif() and pres(c, (40, 40, 40))); photo('3ds-retour')
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); adb('logcat', '-c'); tape('^Quitter$'); g2 = log(r'SAUVE (\w+ taille=\d+)', 30); print('3DS', g2); verif('3ds : état gardé en quittant', bool(g2)); time.sleep(4)
    adb('logcat', '-c'); toucheJeu('KoalaTroisDS'); verif('3ds : reprise', bool(log(r'PRET (\w+) reprise=true', 60))); time.sleep(3); photo('3ds-reprise'); verif('3ds : image après reprise', pres(pixels(((g + d) // 2, t + (b - t) // 4))[0], (40, 40, 40)))
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Recommencer le jeu$'); time.sleep(1); tape('Touche encore'); time.sleep(8); print('3ds recommencé', fond()); photo('3ds-recommence'); verif('3ds : la sauvegarde du jeu a survécu', fond()[2] > 85)
quitter(); time.sleep(3)
tape('^Chercher un jeu$'); time.sleep(1); sh('input text verrouille'); time.sleep(2); sh('input keyevent KEYCODE_ESCAPE'); time.sleep(1); adb('logcat', '-c'); x = ecran()
for nd in re.findall(r'<node [^>]*class="android.widget.Button"[^>]*>', x):
    if 'verrouille' in nd: q = list(map(int, re.search(r'bounds="\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]"', nd).groups())); sh(f'input tap {(q[0]+q[2])//2} {(q[1]+q[3])//2}'); break
verif('3ds : jeu chiffré expliqué', bool(log(r'ECHEC (Ce jeu 3DS est encore chiffré.*)', 20))); time.sleep(3); tape('^Chercher un jeu$'); time.sleep(1)

# PlayStation Portable : même jeu de couleurs, depuis une image de disque, avec une sauvegarde sur la carte mémoire
if lancer('psp', 'KoalaPSP'):
    PSP = ((0, 0, 1, .5), (0, .5, 1, 1)); psp = lambda: (lambda g, t, d, b: pixels(((g + d) // 2, t + (b - t) // 4), ((g + d) // 2, t + (b - t) * 3 // 4)))(*ecran3ds()[3])
    print('psp au lancement', psp()); verif('psp premier lancement', psp()[1][2] < 60); essai3ds('psp', *PSP, True, False)
    sh('wm user-rotation lock 1'); time.sleep(6); photo('psp-paysage'); essai3ds('psp-couche', *PSP, True, False); sh('wm user-rotation lock 0'); time.sleep(5)
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); photo('psp-menu'); tape("^Finesse de l'image"); time.sleep(1); sh('input keyevent KEYCODE_BACK'); time.sleep(3); print('psp plus fin', psp()); verif('psp : finesse changée en jeu', pres(psp()[0], (40, 40, 40))); photo('psp-finesse')
    # Trop lourd pour la carte graphique simulée, qui fait alors attendre Android jusqu'à ce qu'il ferme l'appli : retour à x1
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape("^Finesse de l'image"); tape("^Finesse de l'image"); time.sleep(1); sh('input keyevent KEYCODE_BACK'); time.sleep(2)
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Sauver$'); time.sleep(6); photo('psp-sauve'); print(adb('logcat', '-d', '-s', 'KoalaRetro')[-600:]); verif('psp : vivant après sauver', actif() and pres(psp()[0], (40, 40, 40)))
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Charger$'); time.sleep(6); verif('psp : vivant après charger', actif() and pres(psp()[0], (40, 40, 40)))
    sh('input keyevent KEYCODE_HOME'); time.sleep(4); sh('am start -n com.koala.arcade/.MainActivity'); time.sleep(5); print('psp retour', psp()); verif("psp : revient de l'arrière-plan", actif() and pres(psp()[0], (40, 40, 40)))
    th = tenu(*ecran3ds()[0][97], *ecran3ds()[0][97]); time.sleep(2.2); verif('psp : boutons encore vivants au retour', pres(psp()[0], (220, 0, 0))); th.join()
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); adb('logcat', '-c'); tape('^Quitter$'); g2 = log(r'SAUVE (\w+ taille=\d+)', 30); print('PSP', g2); verif('psp : état gardé en quittant', bool(g2)); time.sleep(4)
    adb('logcat', '-c'); toucheJeu('KoalaPSP'); verif('psp : reprise', bool(log(r'PRET (\w+) reprise=true', 60))); time.sleep(3); photo('psp-reprise'); print('psp reprise', psp()); verif('psp : image après reprise', pres(psp()[0], (40, 40, 40)))
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Recommencer le jeu$'); time.sleep(1); tape('Touche encore'); time.sleep(9); photo('psp-recommence'); print('psp recommencé', psp()); verif('psp : la sauvegarde du jeu a survécu', psp()[1][2] > 80)
    # Comme sur un second appareil : seule la pile est là, ni carte mémoire ni reprise
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Quitter$'); time.sleep(5); D = '/data/data/com.koala.arcade'; print(sh(f'su 0 sh -c "ls -la {D}/files/retro/saves; find {D}/no_backup/retro/psp/cartes -type f; ls -la {D}/no_backup/retro/states3ds"'))
    sh(f'su 0 sh -c "rm -r {D}/no_backup/retro/psp/cartes; rm {D}/no_backup/retro/states3ds/U*"'); adb('logcat', '-c'); toucheJeu('KoalaPSP'); verif('psp : départ sans reprise', bool(log(r'PRET (\w+) reprise=false', 60))); time.sleep(6); photo('psp-pile-seule')
    if 'JeuActivity' not in sh('dumpsys activity activities | grep topResumedActivity'): presente(); print('JEU FERMÉ par Android, relancé'); sh('input keyevent KEYCODE_BACK'); time.sleep(2); tape('^Rétro|Tes jeux'); time.sleep(4); toucheJeu('KoalaPSP'); time.sleep(12)
    print('psp pile seule', psp()); verif('psp : sauvegarde relue seule', psp()[1][2] > 80)
quitter(); time.sleep(3)

# Nintendo DS : même jeu de couleurs, avec une vraie mémoire de cartouche
if lancer('nds', 'KoalaCartouche'):
    essai3ds('nds', (0, 0, 1, .5), (0, .5, 1, 1), False); B, st, ray, (g, t, d, b) = ecran3ds(); fond = lambda: pixels((g + (d - g) // 8, t + (b - t) * 19 // 20))[0]; milieu = lambda: pixels(((g + d) // 2, t + (b - t) // 4))[0]
    print('nds bas', fond()); verif('nds premier lancement', fond()[2] < 60)
    sh('wm user-rotation lock 1'); time.sleep(6); photo('nds-paysage'); essai3ds('nds-couche', (0, 0, 2 / 3, 1), (2 / 3, .5, 1, 1), False)
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); [sh('input swipe 1200 900 1200 200') for _ in range(2)]; time.sleep(1); tape('^Téléphone couché'); time.sleep(1); sh('input keyevent KEYCODE_BACK'); time.sleep(4); photo('nds-cote'); essai3ds('nds-cote', (0, 0, .5, 1), (.5, 0, 1, 1), False)
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); [sh('input swipe 1200 900 1200 200') for _ in range(2)]; time.sleep(1); tape('^Téléphone couché'); time.sleep(1); sh('input keyevent KEYCODE_BACK'); time.sleep(2)
    sh('wm user-rotation lock 0'); time.sleep(5); sh('input keyevent KEYCODE_BACK'); time.sleep(1); photo('nds-menu'); tape('^Sauver$'); time.sleep(3); sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Charger$'); time.sleep(3); verif('nds : vivant après sauver et charger', actif() and pres(milieu(), (40, 40, 40)))
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Quitter$'); time.sleep(5); adb('logcat', '-c'); toucheJeu('KoalaCartouche'); verif('nds : reprise', bool(log(r'PRET (\w+) reprise=true', 40))); time.sleep(3); verif('nds : image après reprise', pres(milieu(), (40, 40, 40)))
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Recommencer le jeu$'); time.sleep(1); tape('Touche encore'); time.sleep(6); photo('nds-recommence'); print('nds recommencé', fond()); verif('nds : la cartouche a gardé sa sauvegarde', fond()[2] > 85)
    # Codes de triche : la cartouche porte le code d'un vrai jeu (A2DP), la liste montre donc les siens ; ceux qu'on allume ici visent la case prévue du programme
    triche = lambda: (sh('input keyevent KEYCODE_BACK'), time.sleep(1), tape('^Codes de triche'), time.sleep(4)); ferme = lambda: (sh('input keyevent KEYCODE_BACK'), time.sleep(1), sh('input keyevent KEYCODE_BACK'), time.sleep(3))
    def ajoute(nom, code):
        tape('^Ajouter un code$'); time.sleep(2); sh('input text ' + nom); time.sleep(1); tape('^Le code$'); time.sleep(1); [(sh('input text ' + x + '%s'), time.sleep(.7)) for x in code.split(' ')]; time.sleep(1); tape('^Ajouter et allumer$'); time.sleep(2)
    adb('logcat', '-c'); triche(); print('CODES DS', log(r'TROUVES (.*)', 40)); photo('nds-codes'); x = ecran(); verif('nds codes : version reconnue', trouve('Sans doute ta version .Europe', x) and trouve('^Tout débloquer, 7? ?[0-9]+ codes, fermé', x)); verif('nds codes : rubriques fermées', not trouve('^Saut lunaire', x))
    tape('^Tout débloquer, '); time.sleep(2); photo('nds-codes-rubrique'); verif('nds codes : rubrique ouverte', bool(trouve('^Tout débloquer, .*ouvert', ecran()))); tape('^Tout débloquer, '); time.sleep(1)
    ajoute('Direct', '02003698 0000801F'); ferme(); print('nds code direct', milieu()); verif('nds codes : agit dans le jeu', pres(milieu(), (250, 0, 0)))
    triche(); tape('^Direct, allumé'); time.sleep(1); verif('nds codes : éteint', bool(trouve('^Direct, éteint', ecran()))); ajoute('Avec', '94000130 FFFB0000+02003698 0000FC1F+D2000000 00000000'.replace('+', ' ')); photo('nds-codes-touches'); verif('nds codes : bouton à presser indiqué', bool(trouve("Pour l'utiliser : Select", ecran()))); ferme()
    avant = milieu(); th = tenu(*B[109], *B[109]); time.sleep(2); th.join(); time.sleep(1); print('nds code Select', avant, milieu()); verif('nds codes : attend le bouton', not pres(avant, (250, 0, 250)) and pres(milieu(), (250, 0, 250))); photo('nds-code-actif')
    triche(); tape("^Reprendre la partie d'avant"); time.sleep(1); tape("^Reprendre la partie d'avant"); time.sleep(3); print('nds avant codes', milieu()); verif("nds codes : partie d'avant reprise", pres(milieu(), (250, 0, 0))) # rouge : l'état juste avant d'allumer « Avec »
    # Une sauvegarde plus récente (venue de l'autre appareil) passe avant la reprise d'ici
    sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Quitter$'); time.sleep(4); D = '/data/data/com.koala.arcade'; print(sh(f'su 0 ls -la {D}/files/retro/saves {D}/no_backup/retro/states3ds')); sh('am force-stop com.koala.arcade'); sh(f'su 0 sh -c "touch {D}/files/retro/saves/S*.srm"')
    sh('am start -W -n com.koala.arcade/.MainActivity'); time.sleep(8); tape('^Rétro|Tes jeux'); time.sleep(4); adb('logcat', '-c'); toucheJeu('KoalaCartouche'); verif('nds : sauvegarde plus récente préférée', bool(log(r'PRET (\w+) reprise=false', 40))); time.sleep(4); print('nds sauvegarde seule', fond()); verif('nds : sauvegarde relue seule', fond()[2] > 85)
# Le jeu a été rouvert sans passer par la recherche : elle est encore fermée, il ne faut pas la refermer comme le fait quitter()
sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Quitter$'); time.sleep(5)

if lancer('color', 'ucity'): a = jeu(); bouton(108); time.sleep(3); verif('color répond', change(a, jeu()) > 30); photo('color-start')
quitter()
if lancer('nes', 'Thwaite'):
    paysage('nes'); a = jeu(); essais = []
    for ms in (120, 120, 400): # un appui bref peut tomber à côté quand le téléphone virtuel rame : on compte les essais, on ne les cache pas
        bouton(108, ms); time.sleep(3); d = change(a, jeu()); essais.append((ms, d, places[:0] or re.search(r'108=\d+,\d+', places).group()))
        if d > 30: break
    print('nes essais', essais); verif('nes répond', essais[-1][1] > 30); photo('nes-start')
quitter()
if lancer('snes', 'ctrltest'):
    paysage('snes')
    g = re.findall(r'BOUTONS (.*)', adb('logcat', '-d', '-s', 'KoalaRetro'))[-1]; P = {c: tuple(map(int, re.search(rf'(?:^| ){c}=(\d+),(\d+)', g).groups())) for c in (96, 97, 99, 100, 102, 103)}
    # La flèche bleue défile seule à gauche : on ne compare que les chiffres, avec le bruit au repos pour témoin.
    import threading
    def chiffres():
        from PIL import Image; import io
        i = Image.open(io.BytesIO(adb('exec-out', 'screencap', '-p', b=True))).convert('L'); W, H = i.size; return i.crop((int(W * .115), int(H * .1), int(W * .9), int(H * .36)))
    repos = chiffres(); time.sleep(1); bruit = change(repos, chiffres()); print('snes bruit au repos', bruit)
    verif('snes repos stable', bruit < 200); vus = {}
    for c, l in ((96, 'A'), (97, 'B'), (99, 'X'), (100, 'Y'), (102, 'L'), (103, 'R')):
        th = threading.Thread(target=lambda: sh(f'input swipe {P[c][0]} {P[c][1]} {P[c][0]} {P[c][1]} 9000')); th.start(); time.sleep(2.5); vus[l] = chiffres(); photo('snes-' + l); th.join(); time.sleep(1.5)
        ec = change(repos, vus[l]); print('snes', l, ec); verif(f'snes bouton {l}', ec > bruit + 1000)
    ls = list(vus); verif('snes boutons tous différents', all(change(vus[i], vus[j]) > bruit + 1000 for i in ls for j in ls if i < j))
    m = [(P[96][0] + P[97][0]) // 2, (P[96][1] + P[97][1]) // 2]
    th = threading.Thread(target=lambda: sh(f'input swipe {m[0]} {m[1]} {m[0]} {m[1]} 9000')); th.start(); time.sleep(2.5); ab = chiffres(); photo('snes-AB'); th.join(); time.sleep(1.5)
    verif('snes A+B ensemble', change(ab, vus['A']) > bruit + 1000 and change(ab, vus['B']) > bruit + 1000 and change(ab, repos) > bruit + 1000)
quitter(); photo('fin2')

# Sauvegardes partagées : on crée un code, on joue, on vide l'appli (comme un second appareil), on saisit le code, on reprend
import json, urllib.request
base = lambda: json.load(urllib.request.urlopen('http://127.0.0.1:8001/journal.json'))
tape('^Sauvegardes partagées'); time.sleep(2); photo('sync-off'); adb('logcat', '-c'); tape('^Créer un code$'); g = log(r'SYNCHRO (recues=\d+ envoyees=\d+ conflits=\d+)', 60); print('SYNCHRO', g); time.sleep(3); photo('sync-code')
code = re.search(r'text="([0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4})"', ecran()); code = code and code.group(1); verif('synchro : code affiché', bool(code))
n1 = base(); verif('synchro : parties déjà là envoyées', bool(g) and g.startswith('recues=0 envoyees=') and 'envoyees=0' not in g and sum('/i/' in k for k in n1) >= 3); tape('^Fermer$'); time.sleep(1)
def reprend(nom):
    tape('^Chercher un jeu$'); time.sleep(1); sh('input text Thwaite'); time.sleep(2); sh('input keyevent KEYCODE_ESCAPE'); time.sleep(1); adb('logcat', '-c')
    for nd in re.findall(r'<node [^>]*class="android.widget.Button"[^>]*>', ecran()):
        if 'Thwaite' in nd: q = list(map(int, re.search(r'bounds="\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]"', nd).groups())); sh(f'input tap {(q[0]+q[2])//2} {(q[1]+q[3])//2}'); break
reprend('0'); verif('synchro : jeu lancé avec synchro active', bool(log(r'PRET (\w+) reprise=true', 40))); time.sleep(4)
adb('logcat', '-c'); quitter(); verif('synchro : envoi en quittant', bool(log(r'SYNCHRO recues=0 envoyees=1', 40))); n2 = base(); verif('synchro : ancienne version remplacée', len(n2) == len(n1) and n2 != n1)
def dossierJeux():
    tape('^Choisir le dossier$'); time.sleep(4); tape('^Jeux$') if trouve('^Jeux$', ecran()) else None; time.sleep(2); tape('USE THIS FOLDER'); time.sleep(2); tape('^ALLOW$'); log(r'ANALYSE (.*)', 60); time.sleep(5)
sh('am force-stop com.koala.arcade; pm clear com.koala.arcade'); sh('am start -W -n com.koala.arcade/.MainActivity'); time.sleep(9); tape('^Rétro|Tes jeux'); time.sleep(3); dossierJeux()
tape('^Sauvegardes partagées'); time.sleep(2); tape('^J’ai déjà un code$'); time.sleep(2); sh('input text ' + 'AAAABBBBCCCC'); time.sleep(1); sh('input keyevent KEYCODE_ESCAPE'); time.sleep(1); tape('^Relier cet appareil$'); time.sleep(2); photo('sync-faute'); verif('synchro : faute de frappe repérée', bool(trouve('contient une erreur', ecran())))
tape('^Annuler$'); time.sleep(1); tape('^J’ai déjà un code$'); time.sleep(2); sh('input text ' + (code or '').replace('-', '')); time.sleep(1); sh('input keyevent KEYCODE_ESCAPE'); time.sleep(1); adb('logcat', '-c'); tape('^Relier cet appareil$')
g = log(r'SYNCHRO (recues=\d+ envoyees=\d+ conflits=\d+)', 60); print('SYNCHRO', g); verif('synchro : parties reçues', bool(re.match(r'recues=[3-9]\d* envoyees=0 conflits=0', g or ''))); time.sleep(3); photo('sync-relie'); tape('^Fermer$'); time.sleep(2)
reprend('a'); verif('synchro : la partie reprend sur l\'autre appareil', bool(log(r'PRET (\w+) reprise=true', 40))); time.sleep(3); photo('sync-reprise'); quitter(); time.sleep(5)
# Partie jouée ailleurs pendant qu'on jouait ici : on doit être interrogé
adb('reverse', '--remove', 'tcp:8001'); reprend('b'); verif('synchro : jouable sans connexion', bool(log(r'PRET (\w+) reprise=true', 40))); time.sleep(3); adb('logcat', '-c'); n3 = base(); quitter(); time.sleep(6); verif('synchro : vraiment hors ligne', base() == n3 and 'synchro' in adb('logcat', '-d', '-s', 'KoalaRetro')); photo('sync-horsligne'); adb('logcat', '-c'); adb('reverse', 'tcp:8001', 'tcp:8001'); verif('synchro : envoi rattrapé au retour du réseau', bool(log(r'SYNCHRO recues=0 envoyees=1', 120)))
# Mega Drive et Master System : la couleur de l'écran dit quel bouton le jeu a reçu
def couleur():
    from PIL import Image; import io
    i = Image.open(io.BytesIO(adb('exec-out', 'screencap', '-p', b=True))).convert('RGB'); return i.getpixel((i.width // 2, int(i.height * .22)))
def boutonsSega(nom, table):
    import threading
    g = re.findall(r'BOUTONS (.*)', adb('logcat', '-d', '-s', 'KoalaRetro'))[-1]
    for code, l, voulu in table:
        x, y = map(int, re.search(rf'(?:^| ){code}=(\d+),(\d+)', g).groups())
        th = threading.Thread(target=lambda: sh(f'input swipe {x} {y} {x} {y} 6000')); th.start(); time.sleep(2.2); c = couleur(); photo(f'{nom}-{l}'); th.join(); time.sleep(1)
        print(nom, l, c); verif(f'{nom} bouton {l}', voulu(*c))
if lancer('md', 'KoalaMD'):
    paysage('md'); print('md repos', couleur()); verif('md noir au repos', max(couleur()) < 40)
    boutonsSega('md', ((99, 'Y', lambda r, v, b: v > 180 and r < 60 and b < 60), (100, 'A', lambda r, v, b: 15 < b < 60 and r < 20 and v < 20), (97, 'B', lambda r, v, b: 45 < v < 110 and r < 20 and b < 20), (96, 'C', lambda r, v, b: 110 < v < 180 and r < 20 and b < 20),
        (102, 'X', lambda r, v, b: r > 180 and v < 60 and b < 60), (103, 'Z', lambda r, v, b: b > 180 and r < 60 and v < 60), (108, 'Start', lambda r, v, b: 45 < b < 110 and r < 20 and v < 20)))
quitter()
if lancer('sms', 'KoalaSMS'):
    paysage('sms'); verif('sms noir au repos', max(couleur()) < 40)
    boutonsSega('sms', ((97, '1', lambda r, v, b: 50 < b < 120 and r < 30 and v < 30), (96, '2', lambda r, v, b: 130 < b < 200 and r < 30 and v < 30), (108, 'Pause', lambda r, v, b: min(r, v, b) > 200)))
quitter()

# Dossier en ligne : on choisit « Roms » dans le faux Drive
print(adb('install', '-r', 'nuage.apk', t=120)); adb('logcat', '-c')
tape('^Changer de dossier$'); time.sleep(4); photo('drive-selecteur'); tape('^Show roots$'); time.sleep(2); photo('drive-racines'); tape('^Faux Drive'); time.sleep(5); tape('^Roms$'); time.sleep(5); photo('drive-roms')
tape('USE THIS FOLDER'); time.sleep(2); tape('^ALLOW$'); g = log(r'ANALYSE (\d+ fichiers, \d+ jeux, \d+ dossiers), en ligne=true', 90); print('DRIVE', g); print('SORTIES', sh('dumpsys activity exit-info com.koala.arcade | grep -E "timestamp=|process=|reason=|description="')[:1500])
(open(f'{OUT}/drive-log.txt', 'w').write(adb('logcat', '-d')[-600000:])); time.sleep(6); photo('drive-liste'); sh('input swipe 900 500 300 500 400'); time.sleep(4); photo('drive-fans')
verif('drive : jeux trouvés', g == '8 fichiers, 8 jeux, 8 dossiers')
fd = adb('logcat', '-d', '-s', 'FauxDrive'); verif('drive : réponse vide puis pleine', 'pret=false' in fd and 'pret=true' in fd); verif('drive : autres dossiers ignorés', 'LISTE drive/Roms/Jeux' in fd and 'LISTE drive/Roms/nand' not in fd and 'LISTE drive/Roms/Doublons' not in fd)
verif('drive : aucun jeu téléchargé pour la liste', not re.search(r'OUVRE (?!.*/Pochettes/)', fd))
sh('input swipe 540 700 540 1900 300'); sh('input swipe 540 700 540 1900 300'); time.sleep(2); x = ecran(); sh('input swipe 1050 1700 1050 1000 700'); time.sleep(2); x += ecran(); verif('drive : titres', all(trouve(m, x) for m in ('Version Bleue', 'uCity', 'FULL 2')))
if lancer('drive-nes', 'Thwaite'): verif('drive : jeu téléchargé', bool(log(r'TELECHARGE (\w+) 24592', 5)))
quitter()
tape('^Chercher un jeu$'); time.sleep(1); sh('input text Thwaite'); time.sleep(2); sh('input keyevent KEYCODE_ESCAPE'); time.sleep(1); adb('logcat', '-c'); x = ecran()
for nd in re.findall(r'<node [^>]*class="android.widget.Button"[^>]*>', x):
    if 'Thwaite' in nd: q = list(map(int, re.search(r'bounds="\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]"', nd).groups())); sh(f'input tap {(q[0]+q[2])//2} {(q[1]+q[3])//2}'); break
verif('drive : deuxième partie sans télécharger', bool(log(r'DEJA LA (\w+)')) and bool(log(r'PRET (\w+) reprise=true')) and 'OUVRE' not in adb('logcat', '-d', '-s', 'FauxDrive')); time.sleep(3); photo('drive-reprise')
quitter()
# De nouveaux jeux arrivent dans le Drive : le bouton « Actualiser » doit suffire, sans choisir de nouveau le dossier
def actualise(n, sans, avec):
    sh(f'settings put global koala_nuage {n}'); adb('logcat', '-c'); tape('^Actualiser les jeux$'); time.sleep(3); photo(f'drive-actualise-{n}'); print('RELU', n, log(r'RELECTURE \d+ : (.*)', 60)); time.sleep(8)
    for _ in range(12):
        l = re.findall(r'ANALYSE \d+ fichiers, (\d+) jeux', adb('logcat', '-d', '-s', 'KoalaRetro'))
        if l and l[-1] == str(avec): break
        time.sleep(5)
    print('ANALYSES', n, l) ; photo(f'drive-actualise-{n}-fin'); verif(f'drive : liste en mémoire d\'abord ({n})', bool(l) and l[0] == str(sans)); verif(f'drive : nouveaux jeux trouvés ({n})', bool(l) and l[-1] == str(avec)); return l
if not trouve('^Actualiser les jeux$', ecran()): sh('input keyevent KEYCODE_BACK'); time.sleep(2)
def couleur(nom, cible):
    from PIL import Image; import io
    for nd in re.findall(r'<node [^>]*class="android.widget.Button"[^>]*>', ecran()):
        if re.search(nom, ' '.join(re.findall(r'(?:text|content-desc)="([^"]*)"', nd))):
            q = list(map(int, re.search(r'bounds="\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]"', nd).groups())); i = Image.open(io.BytesIO(adb('exec-out', 'screencap', '-p', b=True))).convert('RGB').crop((max(0, q[0]), q[1], min(w, q[2]), q[3])); d = list(i.getdata())
            return round(sum(all(abs(a - b) < 60 for a, b in zip(p, cible)) for p in d) / len(d), 2)
sh('input swipe 540 700 540 1900 300'); sh('input swipe 540 700 540 1900 300'); time.sleep(3); photo('drive-pochettes'); a, b, d = couleur('^Pokémon Émeraude FULL', (0, 230, 0)), couleur('^Pokémon - Version Emeraude|^Pokémon.*Version Émeraude', (230, 0, 0)), couleur('^Thwaite', (0, 0, 230)); print('IMAGES', a, b, d)
verif('pochettes : image du jeu de fan', bool(a and a > .4)); verif('pochettes : jeu sans pochette officielle', bool(d and d > .4)); verif('pochettes : la pochette officielle reste', not b)
actualise(1, 8, 10); actualise(2, 10, 11)
# le service ne prévient de rien : une pochette seule doit quand même arriver, sans rien toucher
rose = (230, 0, 230); a = couleur('^uCity', rose); sh('settings put global koala_nuage 3'); adb('logcat', '-c'); tape('^Actualiser les jeux$'); b = None
for _ in range(20):
    time.sleep(5); b = couleur('^uCity', rose)
    if b and b > .4: break
photo('drive-silencieux'); print('SILENCIEUX', a, b, re.findall(r'RELECTURE.*|SYNCHRO.*', adb('logcat', '-d', '-s', 'KoalaRetro'))); verif('drive : pochette seule, sans signal du service', not a and bool(b and b > .4))
time.sleep(100); adb('logcat', '-c'); time.sleep(20); verif('drive : plus rien ne tourne ensuite', 'ANALYSE' not in adb('logcat', '-d', '-s', 'KoalaRetro')); print(adb('logcat', '-d', '-s', 'FauxDrive')[-1500:])
j = adb('logcat', '-d', '-b', 'crash'); verif('aucun plantage', 'com.koala.arcade' not in j)
open(f'{OUT}/crash.txt', 'w').write(j); open(f'{OUT}/log.txt', 'w').write(adb('logcat', '-d')[-400000:])
sh('su 0 ls -laR /data/data/com.koala.arcade/files/retro /data/data/com.koala.arcade/no_backup/retro > /sdcard/f.txt 2>&1'); open(f'{OUT}/fichiers.txt', 'w').write(sh('cat /sdcard/f.txt'))
open(f'{OUT}/resultat.txt', 'w').write('RATÉ : ' + ', '.join(rate) if rate else 'TOUT OK')
print('BILAN', rate or 'TOUT OK'); sys.exit(1 if rate else 0)

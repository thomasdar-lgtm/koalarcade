"""Garde seulement une partie de l'essai (« 3ds » dans le message du commit entre crochets) : bien plus rapide pour mettre au point."""
import re, sys
s = open('android/essai/essai.py').read()
morceaux = re.split(r'(?m)^(?=# (?:Game Boy$|Les boutons|Game Boy Advance$|Color, NES|Codes de triche|Nintendo 3DS|PlayStation Portable|Nintendo DS|Sauvegardes partagées|Mega Drive et|Dossier en ligne))', s)
titre = lambda m: m.split('\n', 1)[0]
defs = "w, h = map(int, re.search(r'(\\d+)x(\\d+)', sh('wm size')).groups())\n"
gardes = [morceaux[0], defs]
for m in morceaux[1:]:
    if titre(m).startswith('# Color, NES'): gardes.append(m)
    elif sys.argv[1] == '3ds' and titre(m).startswith('# Nintendo 3DS'): gardes.append(m)
    elif sys.argv[1] == 'nds' and titre(m).startswith('# Nintendo 3DS'): gardes.append(m.split('DEBOUT = ')[0])
    elif sys.argv[1] == 'psp' and titre(m).startswith('# Nintendo 3DS'): gardes.append(m.split('DEBOUT = ')[0])
    elif sys.argv[1] == 'psp' and titre(m).startswith('# PlayStation Portable'): gardes.append(m)
    elif sys.argv[1] == 'nds' and titre(m).startswith('# Nintendo DS'): gardes.append(m.split("if lancer('color'")[0])
    elif sys.argv[1] == 'nes' and titre(m).startswith('# Nintendo DS'):
        bloc = m[m.index("if lancer('nes'"):m.index("if lancer('snes'")]

        b = [x for x in morceaux if titre(x).startswith('# Les boutons')][0]
        gardes.append(b[:b.index('for _ in range(12)')]); gardes += [bloc, "sh('am force-stop com.koala.arcade'); sh('pm clear com.koala.arcade')\n"]
if sys.argv[1] == 'gba': # Game Boy, Advance et codes de triche
    gardes = [morceaux[0]] + [m for m in morceaux[1:] if re.match('# (Game Boy|Les boutons|Color, NES|Codes)', titre(m))]
if sys.argv[1] == 'suite': # tout sauf ce qui n'a pas de lien avec l'enchaînement DS, Color, NES, Super Nintendo, synchro
    gardes = [morceaux[0]] + [m.split('DEBOUT = ')[0] if titre(m).startswith('# Nintendo 3DS') else m for m in morceaux[1:] if not re.match('# (Codes|Mega|Dossier)', titre(m))]
if sys.argv[1] == 'drive': # dossier en ligne
    gardes = [morceaux[0], defs] + [m for m in morceaux[1:] if re.match('# (Color, NES|Dossier)', titre(m))]
    gardes = [m.split("if lancer('color'")[0] if titre(m).startswith('# Color') else m for m in gardes]
if sys.argv[1] == 'gel': # lancements répétés d'un jeu PSP : où est le fil principal quand il se fige ?
    gardes = gardes[:2] + [m for m in morceaux[1:] if titre(m).startswith('# Color, NES')] + [m.split('DEBOUT = ')[0] for m in morceaux[1:] if titre(m).startswith('# Nintendo 3DS')] + ['''
def pile(k):
    p = sh('pidof com.koala.arcade:jeu').strip().split()
    if not p: return print('GEL', k, 'pas de processus')
    a = set(sh('su 0 ls /data/anr').split()); sh(f'su 0 kill -3 {p[0]}'); time.sleep(1.5); n = [f for f in sh('su 0 ls /data/anr').split() if f not in a]
    for f in n:
        t = sh(f'su 0 cat /data/anr/{f}'); m = re.search(r'"main" .*?(?=\\n\\n)', t, re.S); print('PILE', k, f, 'Choreographer' in (m.group(0) if m else '')); open(f'{OUT}/trace-{k}-{f}.txt', 'w').write(t)
if lancer('psp', 'KoalaPSP'):
    for k in range(12):
        if 'JeuActivity' in sh('dumpsys activity activities | grep topResumedActivity'): sh('input keyevent KEYCODE_BACK'); time.sleep(1); tape('^Quitter$'); time.sleep(6)
        else: presente(); time.sleep(2)
        if k % 2 or k > 7: sh('su 0 sh -c "rm /data/data/com.koala.arcade/no_backup/retro/states3ds/U*"')
        adb('logcat', '-c'); t0 = time.time(); toucheJeu('KoalaPSP'); a = log(r'BOUTONS (96)', 20); t1 = time.time(); b = log(r'PRET (\\w+)', 2)
        if not b and not k % 2: b = log(r'PRET (\\w+)', 3)
        if not b: pile(k); b = log(r'PRET (\\w+)', 15)
        s = [int(x) for x in re.findall(r'Skipped (\\d+) frames', adb('logcat', '-d', '-s', 'Choreographer'))]; print('LANCEMENT', k, round(t1 - t0, 1), round(time.time() - t1, 1), 'images sautées', s); verif(f'gel {k}', not s or max(s) < 200)
''']
fin = s[s.index("j = adb('logcat', '-d', '-b', 'crash'); verif('aucun plantage'"):]
open('android/essai/essai.py', 'w').write(''.join(gardes) + '\n' + fin)
# essai court : voir le message du commit

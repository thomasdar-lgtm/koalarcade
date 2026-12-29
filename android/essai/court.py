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
if sys.argv[1] == 'suite': # tout sauf ce qui n'a pas de lien avec l'enchaînement DS, Color, NES, Super Nintendo, synchro
    gardes = [morceaux[0]] + [m.split('DEBOUT = ')[0] if titre(m).startswith('# Nintendo 3DS') else m for m in morceaux[1:] if not re.match('# (Codes|Mega|Dossier)', titre(m))]
fin = s[s.index("j = adb('logcat', '-d', '-b', 'crash'); verif('aucun plantage'"):]
open('android/essai/essai.py', 'w').write(''.join(gardes) + '\n' + fin)
# essai court : voir le message du commit

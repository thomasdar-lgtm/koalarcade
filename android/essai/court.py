"""Garde seulement une partie de l'essai (« 3ds » dans le message du commit entre crochets) : bien plus rapide pour mettre au point."""
import re, sys
s = open('android/essai/essai.py').read()
morceaux = re.split(r'(?m)^(?=# (?:Game Boy$|Les boutons|Game Boy Advance$|Color, NES|Codes de triche|Nintendo 3DS|Sauvegardes partagées|Mega Drive et|Dossier en ligne))', s)
titre = lambda m: m.split('\n', 1)[0]
defs = "w, h = map(int, re.search(r'(\\d+)x(\\d+)', sh('wm size')).groups())\n"
gardes = [morceaux[0], defs]
for m in morceaux[1:]:
    if titre(m).startswith('# Color, NES'): gardes.append(m)
    elif sys.argv[1] == '3ds' and titre(m).startswith('# Nintendo 3DS'): gardes.append(m.split("if lancer('color'")[0])
fin = s[s.index("j = adb('logcat', '-d', '-b', 'crash'); verif('aucun plantage'"):]
open('android/essai/essai.py', 'w').write(''.join(gardes) + '\n' + fin)
# essai court : voir le message du commit

"""Deux programmes de test écrits à la main : la couleur de l'écran dit quels boutons sont enfoncés.
Mega Drive : rouge = haut 1, bas 2, gauche 4 ; vert = droite 1, B 2, C 4 ; bleu = A 1, Start 2 ; X Y Z allument tout le rouge, vert ou bleu.
Master System : rouge = haut 1, bas 2 ; vert = gauche 1, droite 2 ; bleu = bouton 1, bouton 2 ; Pause inverse tout."""
import sys, struct, os
D = sys.argv[1]
b = bytes.fromhex
# ---- Mega Drive (68000)
c = b('46FC2700') + b('103900A10001') + b('0200000F') + b('670A') + b('23FC53454741' + '00A14000')           # sr ; protection TMSS
c += b('43F900C00004') + b('41F900C00000') + b('32BC8004') + b('32BC8104') + b('32BC8700')                    # affichage éteint : seul le fond est visible
c += b('13FC004000A10009')
boucle = len(c)
def th(v): return b('13FC00%02X00A10003' % v) + b('4E714E71')
lire = lambda r: b({1: '1239', 2: '1439', 4: '1839'}[r] + '00A10003')
c += th(0x40) + lire(1) + th(0) + lire(2) + th(0x40) + th(0) + th(0x40) + th(0) + th(0x40) + lire(4) + th(0) + th(0x40)   # 4 = X Y Z (manette six boutons)
c += b('4601') + b('4602') + b('4604')                                     # not.b d1, d2, d4
c += b('7607C601') + b('D643')                                             # d3 = (d1 & 7) << 1
c += b('7A38CA01') + b('E54D') + b('8645')                                 # d3 |= (d1 & 38) << 2
c += b('7A30CA02') + b('EB4D') + b('8645')                                 # d3 |= (d2 & 30) << 5
for bit, coul in ((2, 0x000E), (1, 0x00E0), (0, 0x0E00)):                  # X, Y, Z
    c += b('0804%04X' % bit) + b('6704') + b('0043%04X' % coul)
c += b('22BCC0000000') + b('3083')                                         # couleur 0
# attendre un peu : la manette six boutons remet son compteur à zéro après 1,5 ms
c += b('3E3C1000') + b('51CFFFFE')
c += b('6000') + struct.pack('>h', boucle - (len(c) + 2))
rom = bytearray(0x20000); rom[0:8] = struct.pack('>II', 0xFFFE00, 0x200)
for i in range(2, 64): rom[i * 4:i * 4 + 4] = struct.pack('>I', 0x200)
rom[0x100:0x200] = b' ' * 0x100
rom[0x100:0x110] = b'SEGA MEGA DRIVE '; rom[0x120:0x12A] = b'KOALA TEST'; rom[0x150:0x15A] = b'KOALA TEST'; rom[0x180:0x18E] = b'GM 00000000-00'
rom[0x190:0x192] = b'J6'; rom[0x1A0:0x1B0] = struct.pack('>IIII', 0, len(rom) - 1, 0xFF0000, 0xFFFFFF); rom[0x1F0:0x1F3] = b'JUE'
rom[0x200:0x200 + len(c)] = c
rom[0x18E:0x190] = struct.pack('>H', sum(struct.unpack('>%dH' % ((len(rom) - 0x200) // 2), rom[0x200:])) & 0xFFFF)
open(os.path.join(D, 'KoalaMD.md'), 'wb').write(rom)
# ---- Master System (Z80)
r = bytearray(0x8000)
r[0:8] = b('F3ED5631F0DFC38000'[:16]); r[0:9] = b('F3ED5631F0DFC38000')
r[0x66:0x66 + 11] = b('F53A00C02F3200C0F1ED45')                            # Pause : inverse le témoin
z = b('AF3200C0') + b('3E04D3BF3E80D3BF') + b('3E80D3BF3E81D3BF') + b('3E00D3BF3E87D3BF')
bz = len(z)
z += b('DBDC2FE63F47') + b('3A00C0E63FA847') + b('3E10D3BF3EC0D3BF') + b('78D3BE')
z += b('0600') + b('10FE') + b('18') + struct.pack('b', bz - (len(z) + 4 + 2))
r[0x80:0x80 + len(z)] = z
r[0x7FF0:0x8000] = b'TMR SEGA' + bytes(7) + b('4C')
r[0x7FFA:0x7FFC] = struct.pack('<H', sum(r[:0x7FF0]) & 0xFFFF)
open(os.path.join(D, 'KoalaSMS.sms'), 'wb').write(r)

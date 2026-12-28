"""Petit jeu GBA d'essai pour les codes de triche. Il se dit « BPEF » (Émeraude française) et imite sa mémoire :
écran bleu = données pas encore rangées au bon endroit, gris = rangées (bouton A), vert = 99 Master Balls au PC, rouge = code ajouté à la main."""
import sys,os
try:from keystone import Ks,KS_ARCH_ARM,KS_MODE_ARM
except ImportError:Ks=None
SRC='''
 mov r0,#0x04000000
 mov r1,#0
 str r1,[r0]
 mov r10,#0x03000000
 add r10,r10,#0x5000
 ldr r4,=0x02025A40
 ldr r5,=0x02024A94
 str r4,[r10]
 str r5,[r10,#4]
 mov r1,#0
 ldr r6,=0x02025E98
 str r1,[r6]
 ldr r7,=0x02025BC4
 str r1,[r7]
b1:
 mov r0,#0x04000000
 add r2,r0,#0x130
 ldrh r3,[r2]
 tst r3,#1
 bne b2
 ldr r4,=0x02025A00
 ldr r5,=0x02024A54
 str r4,[r10]
 str r5,[r10,#4]
b2:
 ldr r8,=0x4000
 ldr r4,[r10]
 ldr r5,=0x02025A00
 cmp r4,r5
 ldreq r8,=0x2108
 ldr r4,[r6]
 ldr r5,=0x00630001
 cmp r4,r5
 ldreq r8,=0x02E0
 ldrh r4,[r7]
 ldr r5,=0x423F
 cmp r4,r5
 ldreq r8,=0x001F
 mov r9,#0x05000000
 strh r8,[r9]
 b b1
'''
def rom():
    code,_=Ks(KS_ARCH_ARM,KS_MODE_ARM).asm(SRC,0x080000C0)
    d=bytearray(0x4000);d[0:4]=(0xEA00002E).to_bytes(4,'little');d[0xA0:0xAC]=b'KOALACODES\0\0';d[0xAC:0xB0]=b'BPEF';d[0xB2]=0x96
    d[0xBD]=(-(0x19+sum(d[0xA0:0xBD])))&255;d[0xC0:0xC0+len(code)]=bytes(code);return bytes(d[:0x400])
if __name__=='__main__':
    # Le binaire est gardé à côté pour que le banc d'essai n'ait pas besoin d'assembleur.
    b=os.path.join(os.path.dirname(os.path.abspath(__file__)),'KoalaCodes.gba')
    if Ks:open(b,'wb').write(rom())
    if len(sys.argv)>1:open(os.path.join(sys.argv[1],'KoalaCodes.gba'),'wb').write(open(b,'rb').read())

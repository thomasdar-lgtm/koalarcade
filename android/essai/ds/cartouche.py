"""Range le programme comme une vraie cartouche (à 0x4000, avec un code de jeu connu) pour que le moteur lui donne une mémoire de sauvegarde."""
import struct,sys
d=open(sys.argv[1],'rb').read();h=bytearray(d[:0x4000].ljust(0x4000,b'\0'));u=lambda o:struct.unpack_from('<I',d,o)[0]
a9=d[u(0x20):u(0x20)+u(0x2C)];a7=d[u(0x30):u(0x30)+u(0x3C)];print([hex(u(o)) for o in range(0x20,0x40,4)],d[0x12])
o7=(0x4000+len(a9)+0x1FF)&~0x1FF;fin=(o7+len(a7)+0x1FF)&~0x1FF
h[0x200:]=b'\0'*(0x4000-0x200);h[0:12]=b'KOALADS\0\0\0\0\0';h[0xC:0x10]=b'A2DP';h[0x10:0x12]=b'01';h[0x12]=0;h[0x14]=1
for o,v in((0x20,0x4000),(0x30,o7),(0x40,0),(0x44,0),(0x48,0),(0x4C,0),(0x50,0),(0x54,0),(0x58,0),(0x5C,0),(0x68,0),(0x80,fin),(0x84,0x4000)):struct.pack_into('<I',h,o,v)
h[0x180:0x200]=b'\0'*0x80
c=0xFFFF
for b in h[:0x15E]:
    c^=b
    for _ in range(8):c=(c>>1)^0xA001 if c&1 else c>>1
struct.pack_into('<H',h,0x15E,c)
assert not any(a9[:0x800]);a9=bytes.fromhex('FFDEFFE7'*2)+a9[8:]
r=bytes(h)+a9;r=r.ljust(o7,b'\0')+a7;r=r.ljust(0x40000,b'\xff');open(sys.argv[2],'wb').write(r)

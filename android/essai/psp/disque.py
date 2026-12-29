"""Range le programme dans une image .iso comme celle d'un vrai jeu. Usage : python3 disque.py KoalaPSP.prx KoalaPSP.iso (demande pycdlib)"""
import struct,sys,io,pycdlib
def sfo(d):
    c=v=ind=b''
    for k in sorted(d):
        x=d[k];t=0x0404 if isinstance(x,int) else 0x0204;y=struct.pack('<I',x) if isinstance(x,int) else x.encode()+b'\0';m=(len(y)+3)&~3
        ind+=struct.pack('<HHIII',len(c),t,len(y),m,len(v));c+=k.encode()+b'\0';v+=y.ljust(m,b'\0')
    c=c.ljust((len(c)+3)&~3,b'\0');o=20+len(ind);return b'\0PSF'+struct.pack('<IIII',0x101,o,o+len(c),len(d))+ind+c+v
i=pycdlib.PyCdlib();i.new(interchange_level=4,sys_ident='PSP GAME',vol_ident='KOALA')
def f(n,d):i.add_fp(io.BytesIO(d),len(d),n)
f('/UMD_DATA.BIN;1',b'ULES-99999|0000000000000000|0001|G|')
i.add_directory('/PSP_GAME');i.add_directory('/PSP_GAME/SYSDIR');i.add_directory('/PSP_GAME/USRDIR')
f('/PSP_GAME/PARAM.SFO;1',sfo(dict(BOOTABLE=1,CATEGORY='UG',DISC_ID='ULES99999',DISC_VERSION='1.00',PARENTAL_LEVEL=1,PSP_SYSTEM_VER='5.00',REGION=32768,TITLE='KoalaPSP')))
f('/PSP_GAME/SYSDIR/EBOOT.BIN;1',open(sys.argv[1],'rb').read());i.write(sys.argv[2]);i.close()

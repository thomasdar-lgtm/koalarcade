"""Assemble Koalatri.bat : en-tête + PowerShell + C# + liste des noms officiels compressée."""
import base64,gzip,os
I=os.path.dirname(os.path.abspath(__file__));A=I+'/../../android/app/src/main/assets/retro/'
l=[]
for s in('gb','gbc','gba','nes','snes','md','sms'):
    l.append('#'+s);l+=[x[1:].rstrip('\n') for x in open(A+s+'.txt',encoding='utf-8') if x[0]=='C']
l.append('#nds');l+=open(I+'/nds.txt',encoding='utf-8').read().split('\n')[:-1]   # liste no-intro : empreinte + nom
d=base64.b64encode(gzip.compress('\n'.join(l).encode(),9,mtime=0)).decode()
r=lambda n:open(f'{I}/{n}',encoding='utf-8').read()
t=r('entete.bat')+'#=PS=#\n'+r('koalatri.ps1')+'#=CS=#\n'+r('koalatri.cs').replace('//DISQUES\n',r('disques.cs')+r('pochettes.cs'))+'#=DATA=#\n'+'\n'.join(d[i:i+4000] for i in range(0,len(d),4000))+'\n'
open(I+'/Koalatri.bat','w',encoding='utf-8',newline='\r\n').write(t);print(len(t)//1024,'Ko')

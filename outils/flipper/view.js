/* Koala Jungle : affichage 3D précalculé (rendu Blender), sons, musique et commandes */
(function(){
  if(typeof document==='undefined')return;
  const cv=$('fjCv'),c=cv.getContext('2d'),ov=$('fjOv'),{BR,BUMP,RAMP}=KJ,A=FJ_ART,Y0=156,Y1=1600,RW=1000;
  const F1='Raleway,sans-serif',fmt=n=>Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g,' ');
  let k=1,HUD=260,TH=1806,raf=null,last=0,time=0,T=null,R=null,state='idle',ready=false,charge=0,charging=false,shake=0,flash=0,flashC='#fff',litF=0,crocO=0,crocH=0,bumpT=[0,0,0],slT=[0,0],spinA=0,spinV=0,parts=[],pops=[],q=[],trail=new Map(),lastWall=0,shown=0,promoT=0,lumT=0;
  // ---------- projection : unités de la table -> image ----------
  const M=A.m,pj=(x,y,z)=>{const w=M[3][0]*x+M[3][1]*y+M[3][2]*z+M[3][3];return[((M[0][0]*x+M[0][1]*y+M[0][2]*z+M[0][3])/w+1)/2*A.W,(1-(M[1][0]*x+M[1][1]*y+M[1][2]*z+M[1][3])/w)/2*A.H,w]},ech=(x,y,z)=>pj(x+1,y,z)[0]-pj(x,y,z)[0];
  // ---------- images ----------
  const img={},load=(n,f)=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>{img[n]=i;ok()};i.onerror=ko;i.src='img/fj/'+f});
  let depth=null,depthO=null,pixB=null,pixO=null,DW,DH,lampes={},glow=[];const S=A.S; // S : pixels d'image par unité écran
  function prepare(){
    const mk=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e},rd=(i,w,h)=>{const e=mk(w,h),x=e.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,w,h);return x};
    DW=img.base.width;DH=img.base.height;const bx=rd(img.base,DW,DH);pixB=bx.getImageData(0,0,DW,DH).data;const cr=A.sp.croc3;bx.drawImage(img.sprites,cr[4],cr[5],cr[6],cr[7],cr[0]*S,(cr[1]-Y0)*S,cr[6],cr[7]);pixO=bx.getImageData(0,0,DW,DH).data;
    const dd=n=>{const d=rd(img[n],DW,DH).getImageData(0,0,DW,DH).data,o=new Uint8Array(DW*DH);for(let i=0;i<o.length;i++)o[i]=d[i*4];
      for(const n2 of['flip0','spin0','plun0']){const r=A.sp[n2];for(let y=Math.floor((r[1]-Y0)*S);y<(r[1]-Y0+r[3])*S&&y<DH;y++)for(let x=Math.floor(r[0]*S);x<(r[0]+r[2])*S&&x<DW;x++)if(y>=0&&x>=0)o[y*DW+x]=255}return o};depth=dd('depth');depthO=dd('depth_open');
    const at=mk(img.sprites.width,img.sprites.height),ag=at.getContext('2d');ag.drawImage(img.sprites,0,0);ag.globalCompositeOperation='destination-out';for(const n in A.sp){const a=A.sp[n];for(let i=0;i<9;i++){ag.fillStyle='rgba(0,0,0,'+(1-i/9)+')';const x=a[4]+i,y=a[5]+i,w=a[6]-2*i,h=a[7]-2*i;ag.fillRect(x,y,w,1);ag.fillRect(x,y+h-1,w,1);ag.fillRect(x,y+1,1,h-2);ag.fillRect(x+w-1,y+1,1,h-2)}}img.atlas=at;
    const cut=(x,y,z,r,sol)=>{const p=pj(x,y,z),R=r*ech(x,y,z),e=mk(Math.ceil(R*2*S),Math.ceil(R*2*S)),g=e.getContext('2d');g.drawImage(img.on,-(p[0]-R)*S,-(p[1]-Y0-R)*S);g.globalCompositeOperation='destination-in';const gr=g.createRadialGradient(R*S,R*S,R*S*sol,R*S,R*S,R*S);gr.addColorStop(0,'#000');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(0,0,e.width,e.height);return{e,x:p[0]-R,y:p[1]-Y0-R,s:R*2}};
    KJLamps.forEach(l=>lampes[l.id]=cut(l.x,l.y,0,l.r*(l.s==='a'?2.5:2.3),l.s==='a'?.5:.45));glow=BUMP.map(b=>cut(b.x,b.y,34,72,.42));T.g.slings.forEach((s,i)=>lampes['sl'+i]=cut((s[0][0]+s[1][0]+s[2][0])/3,(s[0][1]+s[1][1]+s[2][1])/3,14,66,.5));ready=true;$('fjGo').disabled=false;$('fjGo').textContent=state==='idle'?'Jouer':$('fjGo').textContent}
  let chargement=null;const charger=()=>chargement||(chargement=Promise.all([load('base','base.webp'),load('on','on.webp'),load('ramp','ramp.webp'),load('sprites','sprites.webp'),load('depth','depth.png'),load('depth_open','depth_open.png')]).then(prepare).catch(()=>{chargement=null;$('fjGo').disabled=false;$('fjGo').textContent='Réessayer';toast('Images du flipper indisponibles : vérifie ta connexion')}));
  // ---------- sorties des règles ----------
  const out={say(a,b,d,fx){if(q.length>3)q.splice(1,1);q.push({a,b,d:d||1.5,t:0,fx})},snd(n,v){if(n==='pbWall'){if(time-lastWall<.06)return;lastWall=time}sfx.play(n,v)},
    pop(x,y,n,col){const p=pj(x,y,20);pops.push({x:p[0],y:p[1]-Y0,t:0,s:fmt(n),c:col||'#fff'});if(pops.length>12)pops.shift();if(n>=20000)spark(p[0],p[1]-Y0,col||'#fff',12)},
    fx(f,v){if(f==='flash'){flash=.6;flashC=v;litF=1}else if(f==='shake'){shake=Math.max(shake,v);vibe(v>.3?[30,20,40]:10)}else if(f==='croc'){crocH=.2;const p=pj(232,430,20);spark(p[0],p[1]-Y0,'#ffe27a',14)}else if(f==='bump'){bumpT[v]=.18;vibe(7);const u=BUMP[v],p=pj(u.x,u.y,30);spark(p[0],p[1]-Y0,['#ff6b6b','#ffd35a','#6bc6ff'][v],8)}else if(f==='sling'){slT[v]=.16;vibe(6)}else if(f==='lum')lumT=1;else if(f==='promo'){promoT=3;litF=1.5}else if(f==='clear')q=[];else if(f==='over')over()}};
  function spark(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=80+Math.random()*420;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,t:0,l:.35+Math.random()*.4,c:col,r:2+Math.random()*4})}}
  R=KJRules(out);T=KJ.create((e,b,x)=>R.event(e,b,x));
  function size(){const r=$('fjZone').getBoundingClientRect();if(!r.width)return;const ratio=r.height/r.width;HUD=Math.max(250,Math.min(620,Math.round(ratio*RW-(Y1-Y0))));TH=HUD+Y1-Y0;const w=Math.min(r.width,r.height*RW/TH),d=Math.min(devicePixelRatio||1,3);cv.width=Math.round(w*d);cv.height=Math.round(w*d*TH/RW);cv.style.width=w+'px';cv.style.height=w*TH/RW+'px';k=cv.width/RW;dk=''}
  // ---------- dessin ----------
  const bl=(h,p)=>Math.floor(time*(h||4)+(p||0))%2===0;
  const spr=n=>{const a=A.sp[n],e=1/S;c.drawImage(img.atlas,a[4]+1,a[5]+1,a[6]-2,a[7]-2,a[0]+e,a[1]-Y0+e,a[2]-2*e,a[3]-2*e)};
  const lampe=(id,a)=>{const l=lampes[id];if(!l||a<=0)return;c.globalAlpha=Math.min(1,a);c.drawImage(l.e,l.x,l.y,l.s,l.s);c.globalAlpha=1};
  const tmp=document.createElement('canvas');tmp.width=tmp.height=120;const tx=tmp.getContext('2d'),buf=tx.createImageData(120,120);
  function rampZ(b){const r=RAMP[b.ramp.id],s=b.ramp.s,z=s<r.top?1.55*Math.min(1,s/(r.top*.95)):1.55-.85*((s-r.top)/(r.len-r.top));return(z+.04)*50+BR}
  function bille(b,z,sol){const p=pj(b.x,b.y,z),y=p[1]-Y0,r=BR*ech(b.x,b.y,z);
    if(sol){const o=pj(b.x+5,b.y+3,0);c.fillStyle='#0009';c.beginPath();c.ellipse(o[0],o[1]-Y0,r*1.02,r*.7,0,0,7);c.fill()}
    const t=trail.get(b);if(t&&t.length>2){for(let i=1;i<t.length;i++){c.globalAlpha=.16*(1-i/t.length);c.fillStyle='#d8ecff';c.beginPath();c.arc(t[i][0],t[i][1],r*(1-i/t.length*.55),0,7);c.fill()}c.globalAlpha=1}
    // bille chromée : reflet du ciel, de la jungle et du plateau
    let g=c.createLinearGradient(p[0],y-r,p[0],y+r);g.addColorStop(0,'#f7fbff');g.addColorStop(.32,'#aebfd4');g.addColorStop(.47,'#3b4a5c');g.addColorStop(.54,'#1c2a2c');g.addColorStop(.72,'#4f7f6e');g.addColorStop(1,'#cfe6da');c.fillStyle=g;c.beginPath();c.arc(p[0],y,r,0,7);c.fill();
    g=c.createRadialGradient(p[0],y,r*.55,p[0],y,r);g.addColorStop(0,'#0000');g.addColorStop(1,'#050a12b0');c.fillStyle=g;c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(p[0]-r*.32,y-r*.42,r*.27,r*.17,-.5,0,7);c.fill();c.fillStyle='#ffffff88';c.beginPath();c.arc(p[0]+r*.35,y-r*.2,r*.09,0,7);c.fill();
    if(!sol)return;
    // ce qui est devant la bille la cache
    const open=!T.S.jaw,D=open?depthO:depth,P=open?pixO:pixB,n=Math.min(120,Math.ceil(r*2.3*S)),x0=Math.round(p[0]*S-n/2),y0=Math.round(y*S-n/2),lim=((p[2]-.2-A.z0)/(A.z1-A.z0))*255,d=buf.data;let any=false;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const xx=x0+i,yy=y0+j,o=(j*120+i)*4;let a=0;if(xx>=0&&xx<DW&&yy>=0&&yy<DH){const e=yy*DW+xx,v=lim-D[e];if(v>0){a=Math.min(255,v*150);any=true;d[o]=P[e*4];d[o+1]=P[e*4+1];d[o+2]=P[e*4+2]}}d[o+3]=a}
    if(any){tx.putImageData(buf,0,0,0,0,n,n);c.drawImage(tmp,0,0,n,n,x0/S,y0/S,n/S,n/S)}}
  function draw(){c.setTransform(1,0,0,1,0,0);c.fillStyle='#06070d';c.fillRect(0,0,cv.width,cv.height);if(!ready){hud(null,true);return}
    const sx=shake>0?(Math.random()-.5)*shake*34:0,sy=shake>0?(Math.random()-.5)*shake*34:0;c.setTransform(k,0,0,k,sx*k,(HUD+sy)*k);c.save();c.beginPath();c.rect(-20,0,1040,Y1-Y0);c.clip();c.drawImage(img.base,0,0,RW,Y1-Y0);
    const P=state==='idle'?null:R.P,idle=!P||state==='over',ch=Math.floor(time*8),lit=!idle?R.litShots():{};
    // pièces mobiles
    if(crocO>.03)spr('croc'+Math.max(1,Math.min(3,Math.ceil(crocO*3))));else if(crocH>0)spr('hit');
    T.F.forEach((f,i)=>{const a=A.sp['flip'+Math.round(Math.max(0,Math.min(1,(f.a-f.rest)/(f.up-f.rest)))*6)],h=a[6]/2,H=a[2]/2;c.drawImage(img.atlas,a[4]+i*h,a[5],h,a[7],a[0]+i*H,a[1]-Y0,H,a[3])});
    spr('spin'+((Math.floor(spinA/Math.PI*8)%8+8)%8));const lb=T.balls.find(b=>b.lane);spr('plun'+Math.round((lb?charge:0)*5));if(lb)lb.y=940+charge*26;
    // lampes
    for(let i=0;i<3;i++){const sk=P&&P.skillOn&&P.skill===i;lampe('koa'+i,idle?(ch%3===i?1:.0):P.skillOn?(sk&&bl(7)?1:0):P.koa[i]?1:0)}
    ['orbG','liane','grotte','croco','cascade','arbre','orbD'].forEach((id,i)=>lampe('t_'+id,idle?(ch%7===i?1:0):lit[id]?(bl(5)?1:.25):0));
    for(let i=0;i<3;i++)lampe('lock'+i,idle?(ch%3===i?1:0):P.locks>i?1:P.lockLit&&P.locks===i&&bl(5)?1:0);
    for(let i=0;i<4;i++)lampe('euca'+i,idle?(ch%4===i?1:0):P.euca[i]?1:0);
    for(let i=0;i<12;i++)lampe('lum'+i,idle||promoT>0?((ch+i)%4===0?1:0):i<P.lum?(lumT>0&&i===P.lum-1&&bl(9)?.2:1):P.mis&&i<P.lum+P.mis.lum&&bl(2)?.35:0);
    [2,4,6,8,10].forEach((m,i)=>lampe('bx'+i,idle?(ch%5===i?1:0):P.bx>=m?1:0));lampe('kick',idle?(bl(2)?1:0):P.kick?1:0);lampe('save',idle?(bl(2)?1:0):P.save>0&&(P.save>3||bl(7))?1:0);
    BUMP.forEach((b,i)=>{const g=glow[i],a=bumpT[i]>0?1:idle?(ch%3===i?.7:0):P.champ*.2*(1+.35*Math.sin(time*4+i*2));if(a>0){c.globalAlpha=Math.min(1,a);const e=bumpT[i]>0?5:0;c.drawImage(g.e,g.x-e,g.y-e,g.s+2*e,g.s+2*e);c.globalAlpha=1}});slT.forEach((v,i)=>lampe('sl'+i,v>0?1:0));
    if(litF>0){c.globalAlpha=Math.min(1,litF)*(bl(9)?1:.35);c.drawImage(img.on,0,0,RW,Y1-Y0);c.globalAlpha=1}
    // billes au sol, rampes, billes sur rampe
    [...T.balls].sort((a,b)=>a.y-b.y).forEach(b=>{if(!b.ramp&&!(b.held>0))bille(b,BR,true)});c.drawImage(img.ramp,0,0,RW,Y1-Y0);T.balls.forEach(b=>{if(b.ramp)bille(b,rampZ(b),false)});
    c.globalCompositeOperation='lighter';parts.forEach(p=>{c.globalAlpha=1-p.t/p.l;c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill()});c.globalAlpha=1;
    if(flash>0){c.globalAlpha=Math.min(.3,flash*.45);c.fillStyle=flashC;c.fillRect(-20,0,1040,Y1-Y0);c.globalAlpha=1}c.globalCompositeOperation='source-over';
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';pops.forEach(p=>{c.globalAlpha=Math.min(1,(1-p.t)*2.4);const z=1+.25*Math.max(0,1-p.t*6);c.font='900 '+Math.round(38*z)+'px '+F1;const x=Math.max(110,Math.min(890,p.x)),y=p.y-40-p.t*80;c.lineWidth=9;c.strokeStyle='#0a0f1c';c.strokeText(p.s,x,y);c.fillStyle=p.c;c.fillText(p.s,x,y)});c.globalAlpha=1;
    if(lb&&state==='play'&&R.P.skillOn){const p=pj(476,900,0),h=230,x=p[0]-62,y=p[1]-Y0-h;c.fillStyle='#050a14d0';c.beginPath();c.roundRect(x-5,y-5,28,h+10,14);c.fill();const g=c.createLinearGradient(0,y+h,0,y);g.addColorStop(0,'#38e07a');g.addColorStop(.6,'#ffc21f');g.addColorStop(1,'#ff3b4e');c.fillStyle=g;c.beginPath();c.roundRect(x,y+h*(1-charge),18,Math.max(18,h*charge),9);c.fill()}
    c.restore();hud(P,idle)}
  // ---------- tableau : afficheur, grade, message ----------
  const NC=168,F2='Roboto,Arial,Helvetica,sans-serif';let NR=0;const dm=document.createElement('canvas');dm.width=NC;const dx=dm.getContext('2d',{willReadFrequently:true}),dot=document.createElement('canvas');let dk='';
  function hud(P,idle){c.setTransform(k,0,0,k,0,0);let g=c.createLinearGradient(0,0,0,HUD);g.addColorStop(0,'#1a1030');g.addColorStop(1,'#0a0a18');c.fillStyle=g;c.fillRect(0,0,RW,HUD);c.fillStyle='#ffc21f';c.fillRect(0,HUD-4,RW,4);
    const m=q[0],h1=Math.round(HUD*.54);let a,b,off='';if(m){a=m.a;b=m.b;if(m.fx==='blink'&&Math.floor(m.t*7)%3===2)off='x'}else if(idle){const f=Math.floor(time/2.6)%2;a=f?'RECORD':'KOALA JUNGLE';b=f?fmt(store.get('fj3Best',0)):'MISSIONS ET GRADES'}else{a=fmt(shown);b='BILLE '+P.ball+(P.extra?' (+'+P.extra+')':'')+(P.mis&&!P.mb?'   '+Math.ceil(P.mis.t)+' S':P.combo>1?'   COMBO ×'+P.combo:'   BONUS ×'+P.bx)}
    const key=a+'|'+b+off+h1+k;if(key!==dk){dk=key;const nr=Math.max(26,Math.round((h1-26)/836*NC));if(nr!==NR){NR=nr;dm.height=nr}dx.clearRect(0,0,NC,NR);dx.fillStyle='#fff';dx.textAlign='center';dx.textBaseline='middle';if(!off){dx.font='900 '+Math.round(NR*(b?.52:.6))+'px '+F2;dx.fillText(a,NC/2,NR*(b?.33:.53),NC-4);if(b){dx.font='700 '+Math.round(NR*.31)+'px '+F2;dx.fillText(b,NC/2,NR*.78,NC-4)}}
      dot.width=Math.round(836*k);dot.height=Math.round((h1-26)*k);const d=dx.getImageData(0,0,NC,NR).data,x=dot.getContext('2d'),w=dot.width/NC,h=dot.height/NR,r=Math.min(w,h)*.46;for(let j=0;j<NR;j++)for(let i=0;i<NC;i++){const v=d[(j*NC+i)*4+3];x.fillStyle=v>120?'#ffb52e':v>55?'#a8640f':'#23150a';x.beginPath();x.arc((i+.5)*w,(j+.5)*h,r,0,7);x.fill()}}
    c.fillStyle='#000';c.beginPath();c.roundRect(136,10,852,h1-14,14);c.fill();c.strokeStyle='#ffb52e55';c.lineWidth=3;c.stroke();c.drawImage(dot,144,16,836,h1-26);
    const y=h1+4,h=HUD-y-12;c.textBaseline='middle';if(!P||idle)return;
    // grade et lumières
    const w=330;c.fillStyle='#ffffff10';c.beginPath();c.roundRect(12,y,w,h,14);c.fill();c.textAlign='left';c.font='800 24px '+F1;c.fillStyle='#b9a9e6';c.fillText('Grade '+P.grade+' sur 9',28,y+h*.2+2);c.font='900 34px '+F1;c.fillStyle=promoT>0&&bl(6)?'#fff':'#ffd86b';c.fillText(R.GR[P.grade-1],28,y+h*.53,w-30);for(let i=0;i<12;i++){c.fillStyle=i<P.lum?'#ffc21f':'#ffffff22';c.beginPath();c.roundRect(28+i*25,y+h*.8-5,20,11,5);c.fill()}
    // message
    c.fillStyle='#0c2430';c.beginPath();c.roundRect(w+24,y,RW-w-36,h,14);c.fill();if(P.mis&&!P.mb){c.fillStyle='#38e07a';c.beginPath();c.roundRect(w+24,y+h-9,(RW-w-36)*Math.max(0,Math.min(1,P.mis.t/110)),9,4);c.fill()}
    const X=w+24+(RW-w-36)/2,W2=RW-w-70;c.textAlign='center';const t=R.hint()||'Suis les flèches qui clignotent',tt=P.skillOn&&T.balls.some(b=>b.lane)?'Lancement':P.mb?{miel:'Multibille',folie:'Folie de la jungle',roi:'Combat final'}[P.mb]:P.mis?'Mission : '+P.mis.nom:'Prochain objectif';c.font='800 24px '+F1;c.fillStyle=P.mis?'#7dffb0':'#8fd6ea';c.fillText(tt,X,y+h*.2+2,W2);c.font='800 31px '+F1;c.fillStyle='#fff';const ls=[];let l='';t.replace('« ','«\u00a0').replace(' »','\u00a0»').split(' ').forEach(o=>{if(c.measureText(l+' '+o).width>W2&&l){ls.push(l);l=o}else l=l?l+' '+o:o});if(l)ls.push(l);ls.slice(0,2).forEach((s,i,z)=>c.fillText(s,X,y+h*(z.length>1?.48+i*.28:.6),W2))}
  // ---------- musique et bruit de roulement ----------
  const mus=(function(){let ac=null,m=null,g=null,roll=null,rg=null,rf=null,nx=0,st=0,on=store.get('fjMus',true),noi=null;
    const f=n=>440*2**((n-69)/12);function init(){if(ac)return ac;try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return null}m=ac.createGain();m.gain.value=.5;m.connect(ac.destination);g=ac.createGain();g.gain.value=.34;g.connect(m);noi=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noi.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;roll=ac.createBufferSource();roll.buffer=noi;roll.loop=true;rf=ac.createBiquadFilter();rf.type='bandpass';rf.frequency.value=300;rf.Q.value=1.2;rg=ac.createGain();rg.gain.value=0;roll.connect(rf);rf.connect(rg);rg.connect(m);roll.start();return ac}
    function note(t,n,d,ty,v,harm){const o=ac.createOscillator(),e=ac.createGain();o.type=ty;o.frequency.value=f(n);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.005);e.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(e);e.connect(g);o.start(t);o.stop(t+d+.02);if(harm)note(t,n+harm,d*.35,'sine',v*.35)}
    function drum(t,f0,f1,d,v){const o=ac.createOscillator(),e=ac.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d*.6);e.gain.setValueAtTime(v,t);e.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(e);e.connect(g);o.start(t);o.stop(t+d+.02)}
    function sh(t,d,v,fr){const o=ac.createBufferSource(),e=ac.createGain(),b=ac.createBiquadFilter();o.buffer=noi;b.type='highpass';b.frequency.value=fr;e.gain.setValueAtTime(v,t);e.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(b);b.connect(e);e.connect(g);o.start(t,Math.random()*.5,d+.02)}
    // ré mineur, 4 accords, marimba et percussions
    const CH=[[50,[62,65,69,72]],[46,[62,65,70,74]],[53,[60,65,69,72]],[48,[60,64,67,72]]],PA=[0,2,1,3,2,1,3,2,0,3,1,2,3,1,2,1],LE=[74,0,0,77,0,0,76,0,74,0,72,0,69,0,0,0,70,0,0,74,0,0,72,0,70,0,69,0,65,0,0,0,72,0,0,77,0,0,76,0,77,0,79,0,81,0,0,0,79,0,76,0,72,0,76,0,74,0,72,0,67,0,69,0];
    function seq(t,i,md){const b=i%64,s=b%16,c4=CH[b>>4];if(s%4===0)drum(t,150,45,.2,md?.8:.55);if(s===6||s===14||md&&s===10)drum(t,330,190,.14,.3);if(s===3||s===11)drum(t,240,130,.16,.28);sh(t,s%2?.03:.05,s%4===2?.16:.08,6500);if(md===2&&s%8===4)sh(t,.16,.35,1800);
      if([0,3,6,8,11,14].includes(s))note(t,c4[0]-12+(s===14?7:0),.26,'triangle',md?.5:.4);if(md||s%2===0)note(t,c4[1][PA[s]],.24,'sine',.2,24);if(md&&LE[b])note(t,LE[b]+(md===2?12:0),.32,'square',.055);if(!md&&b%32===0)c4[1].forEach(n=>note(t,n-12,2.6,'sine',.07))}
    return{get on(){return on},toggle(){on=!on;store.set('fjMus',on);return on},wake(){if(init()&&ac.state==='suspended')ac.resume().catch(()=>{})},sleep(){if(ac)ac.suspend().catch(()=>{})},
      tick(md,play,bs){if(!ac||ac.state!=='running')return;const s=sfx.on;m.gain.value=s?.5:0;if(nx<ac.currentTime)nx=ac.currentTime+.05;const bp=md===2?142:md?122:106;while(nx<ac.currentTime+.14){if(on&&s&&play)seq(nx,st,md);st++;nx+=60/bp/4}
        let v=0,rp=false;if(play)for(const b of bs||T.balls)if(!b.lane&&!(b.held>0)){v=Math.max(v,Math.hypot(b.vx,b.vy));if(b.ramp)rp=true}rg.gain.setTargetAtTime(Math.min(.09,v/16000)*(rp?1.7:1),ac.currentTime,.04);rf.frequency.setTargetAtTime(rp?1100:200+v*.35,ac.currentTime,.05)}}})();
  window.FJ_MUS=mus;
  // ---------- boucle ----------
  const VIT=.9; // la bille est un peu plus lourde que dans la première version
  function loop(t){const dt=Math.min(.034,Math.max(0,(t-last)/1000));last=t;time+=dt;if(state==='play'){if(charging&&T.balls.some(b=>b.lane))charge=Math.min(1,charge+dt*.95);T.tick(dt*VIT);R.tick(dt*VIT);spinV+=T.S.spin;T.S.spin=0;const o=Math.floor(spinA/Math.PI);spinA+=Math.min(60,spinV)*dt;spinV*=Math.pow(.3,dt);if(spinV<.4)spinV=0;if(Math.floor(spinA/Math.PI)>o&&R.P&&R.P.state==='play'){R.P.score+=1500;sfx.play('pbSpin')}
      for(const b of T.balls){const p=pj(b.x,b.y,b.ramp?rampZ(b):BR);let l=trail.get(b);if(!l)trail.set(b,l=[]);l.unshift([p[0],p[1]-Y0]);if(l.length>6)l.pop()}for(const b of trail.keys())if(!T.balls.includes(b))trail.delete(b)}
    crocO+=((T.S.jaw?0:1)-crocO)*Math.min(1,dt*11);if(R.P){const d=R.P.score-shown;shown=Math.abs(d)<60?R.P.score:shown+d*Math.min(1,dt*9)}
    if(q.length&&(q[0].t+=dt)>q[0].d*(q.length>2?.55:1))q.shift();const z=v=>Math.max(0,v-dt);shake=z(shake);flash=z(flash);litF=z(litF);crocH=z(crocH);promoT=z(promoT);lumT=z(lumT);bumpT=bumpT.map(z);slT=slT.map(z);
    parts.forEach(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=900*dt});parts=parts.filter(p=>p.t<p.l);pops.forEach(p=>p.t+=dt);pops=pops.filter(p=>p.t<1);mus.tick(R.P&&R.P.mb?2:R.P&&R.P.mis?1:0,state==='play');draw();raf=requestAnimationFrame(loop)}
  // ---------- commandes ----------
  const ptr=new Map(),zone=$('fjZone');
  function flip(i,on){const f=T.F[i];if(on&&!f.on){sfx.play('pbFlip');R.rotate(i?1:-1)}f.on=on}
  function upd(){const v=[...ptr.values()];flip(0,v.includes(0));const lb=T.balls.some(b=>b.lane)&&R.P.skillOn,r=v.includes(1);if(lb){flip(1,false);if(r&&!charging){charging=true;charge=0}else if(!r&&charging)go()}else{charging=false;charge=0;flip(1,r)}}
  function go(){charging=false;const p=charge;charge=0;const b=T.balls.find(b=>b.lane);if(b){b.y=940;R.plunge(p)}}
  zone.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();if(state!=='play')return;const r=zone.getBoundingClientRect();ptr.set(e.pointerId,e.clientX<r.left+r.width/2?0:1);upd()});
  ['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>{if(ptr.delete(e.pointerId)&&state==='play')upd()}));
  const K={ArrowLeft:0,q:0,ArrowRight:1,m:1,' ':1};document.addEventListener('keydown',e=>{if(current!=='vFj'||e.repeat||!(e.key in K)||state!=='play')return;e.preventDefault();ptr.set(e.key,K[e.key]);upd()});document.addEventListener('keyup',e=>{if(current==='vFj'&&ptr.delete(e.key)&&state==='play')upd()});
  function begin(){T=KJ.create((e,b,x)=>R.event(e,b,x));q=[];pops=[];parts=[];trail.clear();ptr.clear();charge=0;charging=false;shown=0;R.start(T);state='play';ov.hidden=true;mus.wake();sfx.play('start')}
  function over(){state='over';const P=R.P,l=store.get('fj3Top',[]),s=Math.round(P.score),best=store.get('fj3Best',0),e={s,g:P.grade,m:P.misDone,d:Date.now()};l.push(e);l.sort((a,b)=>b.s-a.s);l.splice(5);store.set('fj3Top',l);if(s>best)store.set('fj3Best',s);sfx.play(s>best?'win':'lose');
    $('fjT').textContent=s>best?'Nouveau record !':'Partie terminée';$('fjP').innerHTML='<b>'+fmt(s)+'</b><br>'+R.GR[P.grade-1]+' (grade '+P.grade+' sur 9)<br>'+P.misDone+' mission'+(P.misDone>1?'s':'')+' · '+P.crocD+' crocodile'+(P.crocD>1?'s':'')+' · combo ×'+Math.max(1,P.comboMax);top5(e.d);$('fjGo').textContent='Rejouer';setTimeout(()=>{if(state==='over')ov.hidden=false},900)}
  function top5(d){const l=store.get('fj3Top',[]);$('fjTop').innerHTML=l.map((e,i)=>'<li'+(e.d===d?' class="new"':'')+'><span>'+(i+1)+'. '+fmt(e.s)+'</span><i>'+R.GR[e.g-1]+'</i></li>').join('')}
  function pause(){ptr.clear();T.F.forEach(f=>f.on=false);charging=false;charge=0;if(state==='play'){state='pause';$('fjT').textContent='En pause';$('fjP').textContent=fmt(R.P.score)+' points';$('fjGo').textContent='Reprendre';top5();ov.hidden=false}}
  const mui=()=>$('fjMu').textContent='Musique : '+(mus.on?'oui':'non');mui();$('fjMu').addEventListener('click',()=>{mus.toggle();mui()});
  $('fjGo').addEventListener('click',()=>{if(!ready){$('fjGo').disabled=true;$('fjGo').textContent='Chargement…';charger();return}mus.wake();if(state==='pause'){state='play';ov.hidden=true}else begin()});
  enterHooks.vFj=()=>{size();if(!ready){$('fjGo').disabled=true;$('fjGo').textContent='Chargement…';charger()}if(state==='idle')top5();if(raf===null){last=performance.now();raf=requestAnimationFrame(loop)}};leaveHooks.vFj=()=>{pause();mus.sleep();if(raf!==null){cancelAnimationFrame(raf);raf=null}};
  document.addEventListener('visibilitychange',()=>{if(current!=='vFj')return;if(document.hidden){pause();mus.sleep()}});addEventListener('resize',()=>{if(current==='vFj')size()});
  if(location.hostname==='localhost')window.__fj={get T(){return T},get R(){return R},begin,ptr,upd,st:()=>state,ready:()=>ready,pj};
})();

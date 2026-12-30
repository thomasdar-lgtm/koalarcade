/* Koala Jungle : affichage et commandes */
(function(){
  if(typeof document==='undefined')return;
  const cv=$('fjCv'),c0=cv.getContext('2d'),ov=$('fjOv'),{W,H,BR,L,LANES,BUMP,TOP,RAMP,HOLE,rampAt}=KJ,at=KJ.at,TOPH=104,TH=H+TOPH;
  const F1='Raleway,sans-serif',fmt=n=>Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g,' ');
  let sc=1,dpr=1,raf=null,last=0,time=0,T=null,R=null,state='idle',charge=0,charging=false,shake=0,flash=0,flashC='#fff',crocT=0,bumpT=[0,0,0],slT=[0,0],spinA=0,spinV=0,parts=[],pops=[],q=[],trail=new Map(),lastWall=0,scoreShown=0;
  const bg=document.createElement('canvas'),fg=document.createElement('canvas');
  const art=new Image();art.onload=()=>{paint()};art.src='img/run.webp';
  const out={say(a,b,d,fx){if(q.length>3)q.splice(1,1);q.push({a,b,d:d||1.5,t:0,fx})},snd(n,v){if(n==='pbWall'){if(time-lastWall<.06)return;lastWall=time}sfx.play(n,v)},
    pop(x,y,n,c){pops.push({x,y,t:0,s:fmt(n),c:c||'#fff'});if(pops.length>14)pops.shift();if(n>=20000)spark(x,y,c||'#fff',10)},
    fx(k,v){if(k==='flash'){flash=.5;flashC=v}else if(k==='shake'){shake=Math.max(shake,v);vibe(v>.3?[30,20,40]:10)}else if(k==='croc')crocT=.28;else if(k==='bump'){bumpT[v]=.16;vibe(7)}else if(k==='sling'){slT[v]=.14;vibe(6)}else if(k==='clear')q=[];else if(k==='over')over()}};
  function spark(x,y,c,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=60+Math.random()*220;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:.3+Math.random()*.35,c})}}
  R=KJRules(out);T=KJ.create((e,b,x)=>R.event(e,b,x));
  // ---------- décor fixe ----------
  function size(){const r=$('fjZone').getBoundingClientRect();if(!r.width)return;const w=Math.min(r.width-8,(r.height-8)*W/TH);sc=w/W;dpr=Math.min(devicePixelRatio||1,3);for(const c of[cv,bg,fg]){c.width=Math.round(W*sc*dpr);c.height=Math.round(TH*sc*dpr)}cv.style.width=W*sc+'px';cv.style.height=TH*sc+'px';paint()}
  const poly=(c,p,close)=>{c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));if(close)c.closePath()};
  const rail=(c,p,w)=>{c.lineCap=c.lineJoin='round';[[w+3,'#02060a'],[w,'#66738c'],[w*.55,'#c9d5e8'],[w*.2,'#fff']].forEach(([lw,s])=>{c.lineWidth=lw;c.strokeStyle=s;poly(c,p);c.stroke()})};
  function leaf(c,x,y,l,a,f,s){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=f;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.3,-l*.3,l*.75,-l*.22,l,0);c.bezierCurveTo(l*.75,l*.22,l*.3,l*.3,0,0);c.fill();c.strokeStyle=s;c.lineWidth=1.2;c.beginPath();c.moveTo(0,0);c.lineTo(l*.92,0);for(let k=.2;k<.85;k+=.16){c.moveTo(l*k,0);c.lineTo(l*(k+.12),-l*.13);c.moveTo(l*k,0);c.lineTo(l*(k+.12),l*.13)}c.stroke();c.restore()}
  function paint(){let c=bg.getContext('2d');const k=sc*dpr;c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,W,TH);c.save();c.translate(0,TOPH);
    const g=T.g;let gr;const table=[[10,1000],[10,262],...g.arc,[490,262],[490,1000]];
    // caisse en bois
    gr=c.createLinearGradient(0,0,W,0);gr.addColorStop(0,'#5a2f16');gr.addColorStop(.5,'#3a1c0c');gr.addColorStop(1,'#5a2f16');c.fillStyle=gr;c.fillRect(0,0,W,H);for(let i=0;i<70;i++){c.strokeStyle=i%2?'#ffffff08':'#00000022';c.lineWidth=1+i%3;c.beginPath();const y=i*15;c.moveTo(0,y);c.bezierCurveTo(150,y+9,320,y-9,W,y+5);c.stroke()}
    c.save();poly(c,table,true);c.clip();
    gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#0c4a52');gr.addColorStop(.35,'#0a3a3f');gr.addColorStop(.7,'#0a2b3c');gr.addColorStop(1,'#0c1430');c.fillStyle=gr;c.fillRect(0,0,W,H);
    [[245,190,190,'#ffcf4a4a'],[232,620,230,'#1fc98a40'],[232,880,200,'#ff4fa233'],[60,420,120,'#2fe3d430'],[410,420,120,'#ffb02e30']].forEach(([x,y,r,s])=>{gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,s);gr.addColorStop(1,s.slice(0,7)+'00');c.fillStyle=gr;c.fillRect(0,0,W,H)});
    let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let i=0;i<64;i++){const side=i%2,y=470+rnd()*520,x=side?380+rnd()*80:rnd()*90;leaf(c,x,y,40+rnd()*50,(side?Math.PI:0)+(rnd()-.5)*1.7,['#0f5a43','#15704f','#0c4638'][i%3]+'cc','#8fffc522')}
    for(let i=0;i<20;i++)leaf(c,30+rnd()*420,30+rnd()*240,36+rnd()*34,rnd()*6.28,'#11624a88','#8fffc518');
    // médaillon
    c.save();c.translate(232,668);for(let i=0;i<28;i++){c.rotate(Math.PI/14);c.fillStyle=i%2?'#ffb02e':'#ffd86b';c.beginPath();c.moveTo(-7,-88);c.lineTo(7,-88);c.lineTo(0,-108);c.fill()}
    c.fillStyle='#0b1b3a';c.beginPath();c.arc(0,0,90,0,7);c.fill();if(art.naturalWidth){c.save();c.beginPath();c.arc(0,0,84,0,7);c.clip();c.drawImage(art,-90,-90,180,180);c.restore()}c.strokeStyle='#ffcf4a';c.lineWidth=5;c.beginPath();c.arc(0,0,87,0,7);c.stroke();c.restore();
    c.textAlign='center';c.lineJoin='round';const big=(t,x,y,z,f,w)=>{c.font='900 '+z+'px '+F1;c.strokeStyle='#07101f';c.lineWidth=w||9;c.strokeText(t,x,y);c.fillStyle=f;c.fillText(t,x,y)};big('KOALA JUNGLE',232,790,29,'#ffd86b',8);
    // couloirs d'orbite et du lanceur
    c.fillStyle='#00000045';c.fillRect(10,345,46,140);c.fillRect(408,345,47,140);c.fillStyle='#050a14cc';c.fillRect(462,250,28,750);
    for(let y=420;y<900;y+=70){c.strokeStyle='#ffffff20';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(469,y+9);c.lineTo(476,y);c.lineTo(483,y+9);c.stroke()}
    // tablier du bas
    gr=c.createLinearGradient(0,900,0,1000);gr.addColorStop(0,'#3b1f78');gr.addColorStop(1,'#190c3a');c.fillStyle=gr;poly(c,[[44,1000],[44,912],[150,905],[205,1000]],true);c.fill();poly(c,[[420,1000],[420,912],[314,905],[259,1000]],true);c.fill();c.font='900 13px '+F1;c.fillStyle='#ffd86b';c.fillText('KOALARCADE',106,975);
    c.restore();
    // structure : une falaise de pierre avec ses entrées
    c.save();const face=[[56,486],[56,345],[232,286],[408,345],[408,486]];const out2=[...face];[...LANES].reverse().forEach(l=>{const D=KJ.DEPTH[l.id];out2.push(at(l,0,1),at(l,D,1),at(l,D,-1),at(l,0,-1))});
    c.shadowColor='#000c';c.shadowBlur=18;c.shadowOffsetY=8*k;gr=c.createLinearGradient(0,290,0,490);gr.addColorStop(0,'#5d6b58');gr.addColorStop(.5,'#3c4a40');gr.addColorStop(1,'#28342e');c.fillStyle=gr;poly(c,out2,true);c.fill();c.restore();
    c.save();poly(c,out2,true);c.clip();s=5;for(let i=0;i<46;i++){const x=60+rnd()*345,y=300+rnd()*185,w=20+rnd()*34;c.fillStyle=i%2?'#ffffff0d':'#0000001f';c.beginPath();c.roundRect(x,y,w,10+rnd()*12,5);c.fill()}for(let i=0;i<20;i++)leaf(c,60+rnd()*345,300+rnd()*60,20+rnd()*22,.6+rnd()*2,'#2f8f55cc','#bfffce33');c.restore();
    LANES.forEach(l=>{const D=KJ.DEPTH[l.id],p=[at(l,0,-1),at(l,D,-1),at(l,D,1),at(l,0,1)];gr=c.createLinearGradient(...at(l,0,0),...at(l,D,0));const col={liane:'#8a5cff',grotte:'#0a4d78',croco:'#0c2a16',cascade:'#ff9a2e',arbre:'#4a2a12'}[l.id];gr.addColorStop(0,col+'99');gr.addColorStop(1,'#02040a');c.fillStyle='#02040a';poly(c,p,true);c.fill();c.fillStyle=gr;poly(c,p,true);c.fill()});
    for(const id of['grotte','arbre']){const h=HOLE[id];c.strokeStyle=id==='arbre'?'#a8703a':'#7fd0ff';c.fillStyle='#000';c.lineWidth=5;c.beginPath();c.arc(h[0],h[1],15,0,7);c.fill();c.stroke()}
    rail(c,[[10,1000],[10,665],[44,640],[44,575],[10,540],[10,262],...g.arc.slice(1),[490,1000]],5);rail(c,[[454,1000],[454,665],[420,640],[420,575],[455,540],[455,252],[462,252],[462,1000]],4);
    rail(c,[[56,486],[56,345],[232,286],[408,345],[408,486]],4);g.guides.forEach(p=>rail(c,p,5));[178,223,268,313].forEach(x=>rail(c,[[x,78],[x,116]],8));
    LANES.forEach(l=>{const D=KJ.DEPTH[l.id];rail(c,[at(l,0,-1),at(l,D,-1)],3);rail(c,[at(l,0,1),at(l,D,1)],3)});rail(c,[[146,26],[178,80]],4);
    // noms des tirs
    c.font='900 10.5px '+F1;const tag=(t,x,y,a,f)=>{c.save();c.translate(x,y);c.rotate(a);const w=c.measureText(t).width+12;c.fillStyle='#050d18e0';c.beginPath();c.roundRect(-w/2,-8,w,16,8);c.fill();c.strokeStyle=f;c.lineWidth=1.3;c.stroke();c.fillStyle=f;c.textBaseline='middle';c.fillText(t,0,.8);c.restore()};
    c.restore();
    // premier plan : rampes
    c=fg.getContext('2d');c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,W,TH);c.save();c.translate(0,TOPH);c.lineCap=c.lineJoin='round';
    for(const id in RAMP){const p=RAMP[id].pts,col=id==='liane'?'#a274ff':'#ffa63d';c.save();c.translate(5,8);c.strokeStyle='#0004';c.lineWidth=27;poly(c,p);c.stroke();c.restore();c.strokeStyle=col+'5c';c.lineWidth=27;poly(c,p);c.stroke();c.strokeStyle='#ffffff1c';c.lineWidth=11;poly(c,p);c.stroke();
      for(const o of[-13,13]){const e=p.map((a,i)=>{const n=p[Math.min(i+1,p.length-1)],m=p[Math.max(i-1,0)],dx=n[0]-m[0],dy=n[1]-m[1],d=Math.hypot(dx,dy)||1;return[a[0]-dy/d*o,a[1]+dx/d*o]});rail(c,e,3)}}
    c.font='900 10.5px '+F1;c.textAlign='center';
    const tag2=(t,x,y,f)=>{const w=c.measureText(t).width+12;c.fillStyle='#050d18e8';c.beginPath();c.roundRect(x-w/2,y-8,w,16,8);c.fill();c.strokeStyle=f;c.lineWidth=1.4;c.stroke();c.fillStyle=f;c.textBaseline='middle';c.fillText(t,x,y+.8)};
    tag2('LIANE',98,414,'#c9b0ff');tag2('GROTTE',156,376,'#7fd6ff');tag2('CASCADE',312,376,'#ffc27a');tag2('ARBRE',372,420,'#e8b98a');c.restore()}
  // ---------- éléments mobiles ----------
  function lampe(c,x,y,r,col,on,t){c.save();if(on){c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,r*2.7);g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r*3,y-r*3,r*6,r*6);c.globalCompositeOperation='source-over'}
    c.fillStyle=on?col:'#0a1524';c.strokeStyle=on?'#fff':col+'66';c.lineWidth=1.6;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke();if(on){c.fillStyle='#ffffff66';c.beginPath();c.arc(x-r*.25,y-r*.3,r*.45,0,7);c.fill()}
    if(t){c.fillStyle=on?'#10131f':col+'aa';c.font='900 '+r*1.15+'px '+F1;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y+.8)}c.restore()}
  function fleche(c,x,y,a,col,on,r){c.save();c.translate(x,y);c.rotate(a);if(on){c.globalCompositeOperation='lighter';const g=c.createRadialGradient(0,0,0,0,0,r*2.6);g.addColorStop(0,col+'99');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(-r*3,-r*3,r*6,r*6);c.globalCompositeOperation='source-over'}
    c.fillStyle=on?col:'#0a1524c0';c.strokeStyle=on?'#fff':'#ffffff38';c.lineWidth=1.7;c.lineJoin='round';c.beginPath();c.moveTo(0,-r*1.25);c.lineTo(r,r*.1);c.lineTo(r*.45,r*.1);c.lineTo(r*.45,r);c.lineTo(-r*.45,r);c.lineTo(-r*.45,r*.1);c.lineTo(-r,r*.1);c.closePath();c.fill();c.stroke();c.restore()}
  const bl=(h,p)=>Math.floor(time*(h||4)+(p||0))%2===0;
  function croc(c,P){const open=T?!T.S.jaw:false,h=crocT>0?Math.sin(crocT*40)*4:0,n=P?P.croc.n:1,col=['#4fae4a','#3f9a6a','#8aa83a','#5a7ad0','#a35ac8','#d04a4a'][n-1];
    c.save();c.translate(232+h,372);c.shadowColor='#000b';c.shadowBlur=12;c.shadowOffsetY=6*sc*dpr;const g=c.createLinearGradient(0,-60,0,50);g.addColorStop(0,col);g.addColorStop(1,'#123319');
    // tête
    c.fillStyle=g;c.beginPath();c.moveTo(-40,-34);c.bezierCurveTo(-44,-66,-14,-72,0,-60);c.bezierCurveTo(14,-72,44,-66,40,-34);c.bezierCurveTo(40,-14,31,4,29,open?4:26);c.bezierCurveTo(27,open?16:46,-27,open?16:46,-29,open?4:26);c.bezierCurveTo(-31,4,-40,-14,-40,-34);c.fill();c.shadowColor='transparent';
    c.fillStyle='#ffffff1c';for(let i=0;i<5;i++){c.beginPath();c.ellipse(0,-46+i*(open?9:14),9-i*.6,4,0,0,7);c.fill()}
    if(open){c.fillStyle='#5a0d18';c.beginPath();c.ellipse(0,26,26,24,0,0,7);c.fill();c.fillStyle='#120206';c.beginPath();c.arc(0,18,15,0,7);c.fill();c.strokeStyle='#ffd23f';c.lineWidth=bl(6)?4:1.5;c.beginPath();c.ellipse(0,26,28,26,0,0,7);c.stroke()}
    c.fillStyle='#fff';for(let i=-3;i<=3;i++){c.beginPath();const y=open?8:40-Math.abs(i)*2.4;c.moveTo(i*7.5-3.4,y);c.lineTo(i*7.5+3.4,y);c.lineTo(i*7.5,y+9);c.fill()}
    if(!open){c.fillStyle='#0b2212';[-8,8].forEach(x=>{c.beginPath();c.ellipse(x,28,3.2,2.2,0,0,7);c.fill()})}
    [-22,22].forEach(x=>{c.fillStyle=col;c.beginPath();c.arc(x,-52,13,0,7);c.fill();c.fillStyle=crocT>0?'#ff6b6b':'#ffe14d';c.beginPath();c.arc(x,-52,9,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.ellipse(x,-51,2.4,7.5,0,0,7);c.fill()});c.restore();
    if(P&&!open)for(let i=0;i<P.croc.max;i++)lampe(c,232+(i-(P.croc.max-1)/2)*13,436,4.6,'#ff5b6e',i<P.croc.hp)}
  function draw(){const c=c0,k=sc*dpr;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);const sx=shake>0?(Math.random()-.5)*shake*22*k:0,sy=shake>0?(Math.random()-.5)*shake*22*k:0;c.drawImage(bg,sx,sy);c.setTransform(k,0,0,k,sx,sy+TOPH*k);
    const P=state==='idle'?null:R.P,idle=!P||state==='over',ch=Math.floor(time*7),S=T.S,lit=P&&!idle?R.litShots():{};
    // lettres du haut
    TOP.forEach((x,i)=>{const sk=P&&P.skillOn&&P.skill===i;lampe(c,x,140-(i===1?2:0),9.5,sk?'#ffffff':'#ffd23f',idle?ch%3===i:P.skillOn?sk&&bl(7):!!P.koa[i],'KOA'[i])});
    // tirs : flèche allumée et progression
    const spot={orbG:[33,515,0],orbD:[431,515,0],liane:[...at(L.liane,-34,0),Math.atan2(L.liane.dx,-L.liane.dy)],grotte:[...at(L.grotte,-32,0),Math.atan2(L.grotte.dx,-L.grotte.dy)],croco:[232,470,0],cascade:[...at(L.cascade,-32,0),Math.atan2(L.cascade.dx,-L.cascade.dy)],arbre:[...at(L.arbre,-34,0),Math.atan2(L.arbre.dx,-L.arbre.dy)]};
    const tirs=haut=>Object.keys(spot).forEach((id,i)=>{const[x,y,a]=spot[id],l=lit[id];const cols=l||[];if(id[0]==='o'&&!haut||id[0]!=='o'&&haut)return;fleche(c,x,y,a,cols.length?cols[Math.floor(time*3)%cols.length]:'#ffd23f',idle?ch%7===i:cols.length>0&&bl(5),11)});tirs(false);
    const prog=(id,x,y,dx,dy,col)=>{const s=P?P.ser[id]:{n:0,d:0},need=s.d?4:3;for(let i=0;i<need;i++)lampe(c,x+dx*i,y+dy*i,4.2,col,idle?(ch+i)%4===0:i<s.n)};
    prog('orb',33,538,0,0,'#35e0c8');prog('liane',84,522,-5,-10.5,'#b28cff');prog('cascade',322,482,2.4,-11,'#ffb45a');if(P)for(let i=0;i<(P.ser.orb.d?4:3);i++)lampe(c,431-i*11+16,540,4.2,'#35e0c8',i<P.ser.orb.n);
    // verrous, exploits, bonus
    for(let i=0;i<3;i++)lampe(c,172+i*5,505+i*13,5,'#35c8ff',idle?ch%3===i:P.locks>i||P.lockLit&&P.locks===i&&bl(4));
    R.EXP.forEach((e,i)=>{const a=(203+i*26.8)*Math.PI/180,x=232+121*Math.cos(a),y=668+121*Math.sin(a);lampe(c,x,y,10,['#7dff9a','#35e0c8','#b28cff','#ffb45a','#ff5b6e','#38e07a'][i],idle?ch%6===i:P.exp.has(e),['C','O','L','E','J','M'][i])});
    lampe(c,26,870,9,'#ff6fd0',idle?bl(2):P.kick,'R');lampe(c,232,905,11,'#38e07a',idle?bl(2):P.save>0&&(P.save>3||bl(6)),'↺');
    [2,4,6,8,10].forEach((m,i)=>lampe(c,176+i*28,824,9,'#ffd23f',idle?ch%5===i:P.bx>=m,'×'+m));
    // cibles
    T.g.targets.forEach((t,i)=>{const on=P&&P.euca[i],l=i<2,h=S.tgT[i]>0;c.fillStyle='#0008';c.fillRect(t.x-4,t.y-11,10,25);c.fillStyle=h?'#fff':'#ff5fb8';c.beginPath();c.roundRect(l?t.x-3:t.x-5,t.y-12,8,24,3);c.fill();lampe(c,t.x+(l?18:-18),t.y,8,'#ff6fd0',idle?ch%4===i:!!on,'EUCA'[i])});
    // tourniquet
    const w=Math.cos(spinA);c.save();c.translate(33,455);c.fillStyle='#000a';c.fillRect(-20,3,40,4);c.fillStyle=w>0?'#35e0c8':'#ff6fd0';c.fillRect(-19,-9*Math.abs(w),38,Math.max(2,18*Math.abs(w)));c.strokeStyle='#e8eef8';c.lineWidth=2;c.beginPath();c.moveTo(-22,0);c.lineTo(22,0);c.stroke();c.restore();
    // champignons
    BUMP.forEach((u,i)=>{const h=bumpT[i]>0,r=u.r+(h?3:0),col=['#ff4452','#ffc21f','#22b7f2'][i];c.fillStyle='#0007';c.beginPath();c.ellipse(u.x+5,u.y+9,r+3,r+2,0,0,7);c.fill();c.fillStyle='#e9e2d0';c.beginPath();c.arc(u.x,u.y,r+3,0,7);c.fill();if(h||P&&P.superB&&bl(6)){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(u.x,u.y,8,u.x,u.y,70);g.addColorStop(0,col+'cc');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(u.x-70,u.y-70,140,140);c.restore()}
      const g=c.createRadialGradient(u.x-8,u.y-10,2,u.x,u.y,r);g.addColorStop(0,'#fff');g.addColorStop(.25,col);g.addColorStop(1,'#3a0a12');c.fillStyle=g;c.beginPath();c.arc(u.x,u.y,r,0,7);c.fill();c.fillStyle='#fffc';[[0,-1,6],[-11,5,4.5],[11,5,4.5],[-7,-13,3.6],[9,-12,3.4],[0,13,3.6]].forEach(([x,y,q])=>{c.beginPath();c.arc(u.x+x,u.y+y,q,0,7);c.fill()})});
    croc(c,idle?null:P);
    // lance-balles
    T.g.slings.forEach((p,i)=>{const h=slT[i]>0;c.fillStyle=h?'#ffd0ea':'#e8388f';poly(c,p,true);c.fill();c.strokeStyle='#ffffff44';c.lineWidth=1.5;c.stroke();const m=[(p[0][0]+p[2][0])/2+(h?(i?-7:7):0),(p[0][1]+p[2][1])/2-(h?3:0)];c.strokeStyle='#f7f3ea';c.lineWidth=5;c.lineJoin=c.lineCap='round';c.beginPath();c.moveTo(p[2][0],p[2][1]);c.lineTo(p[1][0],p[1][1]);c.lineTo(p[0][0],p[0][1]);c.quadraticCurveTo(m[0],m[1],p[2][0],p[2][1]);c.stroke()});
    T.g.posts.forEach(p=>{c.fillStyle='#fff';c.beginPath();c.arc(p.x,p.y,p.r+1,0,7);c.fill();c.fillStyle='#e8388f';c.beginPath();c.arc(p.x,p.y,p.r-1.4,0,7);c.fill()});
    // batteurs
    T.F.forEach(f=>{const x=f.x+Math.cos(f.a)*KJ.FL,y=f.y+Math.sin(f.a)*KJ.FL,nx=-Math.sin(f.a),ny=Math.cos(f.a);const sh=(ox,oy,r1,r2)=>{c.beginPath();c.moveTo(f.x+nx*r1+ox,f.y+ny*r1+oy);c.lineTo(x+nx*r2+ox,y+ny*r2+oy);c.arc(x+ox,y+oy,r2,f.a+Math.PI/2,f.a-Math.PI/2,true);c.lineTo(f.x-nx*r1+ox,f.y-ny*r1+oy);c.arc(f.x+ox,f.y+oy,r1,f.a-Math.PI/2,f.a+Math.PI/2,true);c.closePath()};
      c.fillStyle='#0008';sh(4,8,11,7);c.fill();c.fillStyle='#e8388f';sh(0,0,11,7);c.fill();const g=c.createLinearGradient(f.x-nx*8,f.y-ny*8,f.x+nx*8,f.y+ny*8);g.addColorStop(0,'#fff');g.addColorStop(1,'#b9c2d6');c.fillStyle=g;sh(0,0,7.5,4);c.fill();c.fillStyle='#ffc21f';c.beginPath();c.arc(f.x,f.y,4.5,0,7);c.fill()});
    // lanceur
    const lb=T.balls.find(b=>b.lane),py=954+(lb?charge*26:0);c.fillStyle='#dfe7f5';c.beginPath();c.roundRect(465,py,22,7,3);c.fill();c.strokeStyle='#97a4bd';c.lineWidth=2.4;c.beginPath();for(let y=py+9;y<1000;y+=6-charge*2.6){c.moveTo(467,y);c.lineTo(485,y+3)}c.stroke();if(lb){lb.y=940+charge*26;c.fillStyle='#050d18';c.fillRect(447,850,8,100);c.fillStyle=charge>.85?'#ff4452':charge>.4?'#ffc21f':'#38e07a';c.fillRect(448,949-98*charge,6,98*charge)}
    // billes au sol, puis rampes, puis billes sur rampe
    const ball=(b,z)=>{const r=BR*z,t=trail.get(b)||[];t.forEach((p,i)=>{c.globalAlpha=.2*(1-i/t.length);c.fillStyle='#cfe9ff';c.beginPath();c.arc(p[0],p[1],r*(1-i/t.length*.5),0,7);c.fill()});c.globalAlpha=1;c.fillStyle='#0007';c.beginPath();c.arc(b.x+4*z*z,b.y+7*z*z,r,0,7);c.fill();const g=c.createRadialGradient(b.x-4,b.y-5,1,b.x,b.y,r);g.addColorStop(0,'#fff');g.addColorStop(.3,'#dfe6f4');g.addColorStop(.65,'#8590a8');g.addColorStop(.88,'#3a4356');g.addColorStop(1,'#a9b6cc');c.fillStyle=g;c.beginPath();c.arc(b.x,b.y,r,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(b.x-4,b.y-5,3,2,-.6,0,7);c.fill()};
    T.balls.forEach(b=>{if(b.ramp)return;if(b.held>0){c.globalAlpha=.55;ball(b,.8);c.globalAlpha=1}else ball(b,1)});
    c.setTransform(1,0,0,1,0,0);c.drawImage(fg,sx,sy);c.setTransform(k,0,0,k,sx,sy+TOPH*k);tirs(true);T.balls.forEach(b=>{if(b.ramp)ball(b,1.16)});
    c.globalCompositeOperation='lighter';parts.forEach(p=>{c.globalAlpha=1-p.t/p.l;c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,2.4,0,7);c.fill()});c.globalCompositeOperation='source-over';
    c.textAlign='center';c.textBaseline='alphabetic';pops.forEach(p=>{c.globalAlpha=Math.min(1,(1-p.t)*2.2);c.font='900 17px '+F1;c.lineWidth=4;c.strokeStyle='#050d18';c.strokeText(p.s,Math.max(45,Math.min(455,p.x)),p.y-16-p.t*36);c.fillStyle=p.c;c.fillText(p.s,Math.max(45,Math.min(455,p.x)),p.y-16-p.t*36)});c.globalAlpha=1;
    if(flash>0){c.setTransform(k,0,0,k,0,0);c.globalAlpha=Math.min(.38,flash*.7);c.fillStyle=flashC;c.fillRect(0,TOPH,W,H);c.globalAlpha=1}
    dmd(c,k,P,idle)}
  // ---------- afficheur à points ----------
  const dm=document.createElement('canvas');dm.width=150;dm.height=26;const dx=dm.getContext('2d',{willReadFrequently:true}),dot=document.createElement('canvas');let dk='';
  function dmd(c,k,P,idle){c.setTransform(k,0,0,k,0,0);c.fillStyle='#07050c';c.fillRect(0,0,W,TOPH);let a,b,fx='';const m=q[0];
    if(m){a=m.a;b=m.b;fx=m.fx==='blink'&&Math.floor(m.t*7)%3===2?'x':''}else if(idle){const f=Math.floor(time/2.6)%2;a=f?'RECORD':'KOALA JUNGLE';b=f?fmt(store.get('fjBest',0)):'6 EXPLOITS POUR DEVENIR ROI'}else{a=fmt(scoreShown);b='BILLE '+P.ball+(P.extra?' (+'+P.extra+')':'')+'   BONUS ×'+P.bx+(P.exp.size?'   '+P.exp.size+'/6':'')}
    const key=a+'|'+b+fx+k;if(key!==dk){dk=key;dx.clearRect(0,0,150,26);dx.fillStyle='#fff';dx.textAlign='center';dx.textBaseline='middle';if(!fx){dx.font='900 '+(b?14:17)+'px '+F1;dx.fillText(a,75,b?8:13.5,148);if(b){dx.font='800 9px '+F1;dx.fillText(b,75,20.5,148)}}
      dot.width=Math.round(424*k);dot.height=Math.round(70*k);const d=dx.getImageData(0,0,150,26).data,x=dot.getContext('2d'),w=dot.width/150,h=dot.height/26,r=Math.min(w,h)*.44;for(let j=0;j<26;j++)for(let i=0;i<150;i++){const v=d[(j*150+i)*4+3];x.fillStyle=v>125?'#ffb52e':v>60?'#9a5a10':'#22140a';x.beginPath();x.arc((i+.5)*w,(j+.5)*h,r,0,7);x.fill()}}
    c.fillStyle='#000';c.beginPath();c.roundRect(62,4,432,76,8);c.fill();c.strokeStyle='#ffb52e40';c.lineWidth=1.5;c.stroke();c.drawImage(dot,66,7,424,70);
    if(P&&!idle){const h=R.hint();c.fillStyle='#0d1c2e';c.beginPath();c.roundRect(4,83,492,19,9);c.fill();c.fillStyle='#dff6ff';c.font='800 13px '+F1;c.textAlign='center';c.textBaseline='middle';c.fillText(h,250,93,480)}}
  // ---------- boucle ----------
  function loop(t){const dt=Math.min(.034,Math.max(0,(t-last)/1000));last=t;time+=dt;if(state==='play'){if(charging&&T.balls.some(b=>b.lane))charge=Math.min(1,charge+dt*.95);T.tick(dt);R.tick(dt);spinV+=T.S.spin;if(T.S.spin&&R.P)T.S.spin=0;const o=Math.floor(spinA/Math.PI);spinA+=Math.min(60,spinV)*dt;spinV*=Math.pow(.3,dt);if(spinV<.4)spinV=0;if(Math.floor(spinA/Math.PI)>o&&R.P&&R.P.state==='play'){R.P.score+=1500;sfx.play('pbSpin')}
      for(const b of T.balls){let l=trail.get(b);if(!l)trail.set(b,l=[]);l.unshift([b.x,b.y]);if(l.length>7)l.pop()}for(const b of trail.keys())if(!T.balls.includes(b))trail.delete(b)}
    if(R.P){const d=R.P.score-scoreShown;scoreShown=Math.abs(d)<60?R.P.score:scoreShown+d*Math.min(1,dt*9)}
    if(q.length&&(q[0].t+=dt)>q[0].d*(q.length>2?.55:1))q.shift();shake=Math.max(0,shake-dt);flash=Math.max(0,flash-dt);crocT=Math.max(0,crocT-dt);bumpT=bumpT.map(v=>v-dt);slT=slT.map(v=>v-dt);
    parts.forEach(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=380*dt});parts=parts.filter(p=>p.t<p.l);pops.forEach(p=>p.t+=dt);pops=pops.filter(p=>p.t<1);draw();raf=requestAnimationFrame(loop)}
  // ---------- commandes ----------
  const ptr=new Map(),zone=$('fjZone');
  function flip(i,on){const f=T.F[i];if(on&&!f.on){sfx.play('pbFlip');R.rotate(i?1:-1)}f.on=on}
  function upd(){const v=[...ptr.values()];flip(0,v.includes(0));const lb=T.balls.some(b=>b.lane),r=v.includes(1);if(lb){flip(1,false);if(r&&!charging){charging=true;charge=0}else if(!r&&charging)go()}else{charging=false;flip(1,r)}}
  function go(){charging=false;const p=charge;charge=0;const b=T.balls.find(b=>b.lane);if(b){b.y=940;R.plunge(p)}}
  zone.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();if(state!=='play')return;const r=zone.getBoundingClientRect();ptr.set(e.pointerId,e.clientX<r.left+r.width/2?0:1);upd()});
  ['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>{if(ptr.delete(e.pointerId)&&state==='play')upd()}));
  const K={ArrowLeft:0,q:0,ArrowRight:1,m:1,' ':1};document.addEventListener('keydown',e=>{if(current!=='vFj'||e.repeat||!(e.key in K)||state!=='play')return;e.preventDefault();ptr.set(e.key,K[e.key]);upd()});document.addEventListener('keyup',e=>{if(current==='vFj'&&ptr.delete(e.key)&&state==='play')upd()});
  function begin(){T=KJ.create((e,b,x)=>R.event(e,b,x));q=[];pops=[];parts=[];trail.clear();ptr.clear();charge=0;charging=false;scoreShown=0;R.start(T);state='play';ov.hidden=true;sfx.play('start')}
  function over(){state='over';const P=R.P,l=store.get('fjTop',[]),s=Math.round(P.score),best=store.get('fjBest',0),e={s,e:P.exp.size,c:P.crocD,m:P.misDone,d:Date.now()};l.push(e);l.sort((a,b)=>b.s-a.s);l.splice(5);store.set('fjTop',l);if(s>best)store.set('fjBest',s);sfx.play(s>best?'win':'lose');
    $('fjT').textContent=s>best?'Nouveau record !':'Partie terminée';$('fjP').innerHTML='<b>'+fmt(s)+'</b><br>'+P.crocD+' crocodile'+(P.crocD>1?'s':'')+' · '+P.misDone+' mission'+(P.misDone>1?'s':'')+' · '+P.exp.size+' exploit'+(P.exp.size>1?'s':'')+' sur 6 · combo ×'+P.comboMax;top5(e.d);$('fjGo').textContent='Rejouer';setTimeout(()=>{if(state==='over')ov.hidden=false},900)}
  function top5(d){const l=store.get('fjTop',[]);$('fjTop').innerHTML=l.map((e,i)=>'<li'+(e.d===d?' class="new"':'')+'><span>'+(i+1)+'. '+fmt(e.s)+'</span><i>'+e.c+' 🐊 · '+e.e+'/6</i></li>').join('')}
  function pause(){ptr.clear();T.F.forEach(f=>f.on=false);charging=false;charge=0;if(state==='play'){state='pause';$('fjT').textContent='En pause';$('fjP').textContent=fmt(R.P.score)+' points';$('fjGo').textContent='Reprendre';top5();ov.hidden=false}}
  $('fjGo').addEventListener('click',()=>{if(state==='pause'){state='play';ov.hidden=true}else begin()});
  enterHooks.vFj=()=>{size();if(state==='idle')top5();if(raf===null){last=performance.now();raf=requestAnimationFrame(loop)}};leaveHooks.vFj=()=>{pause();if(raf!==null){cancelAnimationFrame(raf);raf=null}};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&current==='vFj')pause()});addEventListener('resize',()=>{if(current==='vFj')size()});
  if(location.hostname==='localhost')window.__fj={get T(){return T},get R(){return R},begin,ptr,upd,st:()=>state};
})();

/* Grand plateau : physique (deux zones de jeu, deux paires de batteurs) */
const GP=(function(){
  const W=500,H=2000,DY=1000,BR=12,G=1000,VMAX=2600;
  const mir=p=>p.map(([x,y])=>[464-x,y]);
  const arc=(cx,cy,r,a0,a1,n)=>{const o=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return o};
  // --- tirs de l'éventail : entrée, direction (vers le haut), demi-largeur
  const lane=(id,x,y,sx,sy,hw)=>{const dx=x-sx,dy=y-sy,l=Math.hypot(dx,dy);return{id,x,y,dx:dx/l,dy:dy/l,hw}};
  const FAN=[[96,490,256,24],[160,452,250,22],[232,425,232,30],[304,452,214,24],[368,490,208,23]];
  const mk=(ids,o)=>ids.map((id,i)=>{const f=FAN[i];return lane(id,f[0],f[1]+o,f[2],852+o,f[3])});
  const HAUT=mk(['nid','temple','volcan','pont','roue'],0),BAS=mk(['liane','grotte','croco','cascade','arbre'],DY),LANES=HAUT.concat(BAS);
  const L={};LANES.forEach(l=>L[l.id]=l);
  const at=(l,d,s)=>[l.x+l.dx*d-l.dy*s*l.hw,l.y+l.dy*d+l.dx*s*l.hw]; // d profondeur, s=-1 gauche, +1 droite
  const DEPTH={nid:46,temple:62,volcan:72,pont:44,roue:46,liane:44,grotte:62,croco:72,cascade:44,arbre:46};const sh=(p,d)=>p.map(([x,y])=>[x,y+d]);
  function build(){
    const segs=[],posts=[];const wall=(pts,o)=>{for(let i=0;i<pts.length-1;i++)segs.push(Object.assign({a:pts[i],b:pts[i+1],r:2,e:.35,k:'w'},o||{}))};
    const ARC=arc(250,262,240,180,360,48);
    wall([[10,2010],[10,1665],[44,1640],[44,1575],[10,1540],[10,665],[44,640],[44,575],[10,540],[10,262]]);wall(ARC,{r:1,e:.05});wall([[490,262],[490,2010]],{r:1,e:.1});
    wall([[455,252],[455,540],[420,575],[420,640],[454,665],[454,1540],[420,1575],[420,1640],[454,1665],[454,2010]]);wall([[462,252],[462,2010]],{r:1,e:.1});wall([[455,252],[462,252]]);
    segs.push({a:[458,142],b:[455,252],r:1.5,e:.05,k:'gate',one:[-.999,-.041]});
    segs.push({a:[146,26],b:[178,80],r:3,e:.36,k:'stop'});
    // façades : une par zone de jeu
    [[HAUT,0],[BAS,DY]].forEach(([Z,o])=>{wall(sh([[56,486],[56,345],[232,286],[408,345],[408,486]],o),{e:.25});let prev=[56,486+o];
      Z.forEach(l=>{const a=at(l,0,-1),b=at(l,0,1),D=DEPTH[l.id],a2=at(l,D,-1),b2=at(l,D,1);wall([prev,a],{e:.45});posts.push({x:a[0],y:a[1],r:4,e:.55},{x:b[0],y:b[1],r:4,e:.55});wall([a,a2]);wall([b2,b]);segs.push({a:a2,b:b2,r:2,e:.3,k:'back',id:l.id});prev=b});
      wall([prev,[408,486+o]],{e:.45});posts.push({x:56,y:488+o,r:4,e:.5},{x:408,y:488+o,r:4,e:.5})});
    {const l=L.croco,a=at(l,22,-1),b=at(l,22,1);segs.push({a,b,r:4,e:.5,k:'jaw'})}
    // couloirs du haut K O A
    [178,223,268,313].forEach(x=>wall([[x,78],[x,116]],{r:4,e:.5}));
    // cibles E U C A sur les côtés
    const T=[[46,1594],[46,1622],[418,1594],[418,1622],[46,594],[46,622],[418,594],[418,622],[47,1090],[47,1122],[417,1090],[417,1122]].map(([x,y],i)=>{const s={a:[x,y-12],b:[x,y+12],r:3,e:.45,k:'t',i};segs.push(s);return{x,y}});
    const guides=[],slings=[];
    [0,DY].forEach(o=>{const guide=sh([[42,700],[42,792],[130,860]],o),sl=sh([[84,720],[84,778],[128,809]],o);
      [guide,mir(guide)].forEach(g=>{guides.push(g);wall(g,{r:2.5,e:.2})});posts.push({x:42,y:700+o,r:4,e:.5},{x:422,y:700+o,r:4,e:.5});
      [sl,mir(sl)].forEach((s,i)=>{i+=o?2:0;slings.push(s);wall([s[0],s[1],s[2]],{r:3,e:.35});segs.push({a:s[0],b:s[2],r:3,e:.5,k:'sling',i});s.forEach(p=>posts.push({x:p[0],y:p[1],r:5,e:.5}))})});
    // montées latérales : elles relient les deux zones
    [[42,42],[422,422]].forEach(([x])=>{wall([[x,792],[x,1228]],{r:2.5,e:.2});posts.push({x,y:1230,r:4,e:.4})});
    return{segs,posts,targets:T,slings,guides,arc:ARC}}
  const BUMP=[{x:195,y:180},{x:296,y:180},{x:245,y:232},{x:164,y:1040},{x:300,y:1040},{x:232,y:1128}].map(b=>({...b,r:24}));
  const TOP=[200,245,290];
  // --- rampes : trajet lissé, physique le long du trajet
  function path(P,peak){const p=i=>P[Math.max(0,Math.min(P.length-1,i))],o=[];for(let i=0;i<P.length-1;i++)for(let t=0;t<1;t+=.05){const a=p(i-1),b=p(i),c=p(i+1),d=p(i+2),t2=t*t,t3=t2*t,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3);o.push([f(0),f(1)])}o.push(P[P.length-1]);
    let s=0,top=0;o.forEach((q,i)=>{if(i)s+=Math.hypot(q[0]-o[i-1][0],q[1]-o[i-1][1]);q[2]=s;if(q[1]<o[top][1])top=i});return{pts:o,len:s,top:o[top][2]}}
  const RAMP={liane:path([at(L.liane,14,0),[80,1440],[78,1385],[78,1300],[76,1150],[74,950],[74,800],[80,690],[72,650],[62,664],[62,706]]),
    cascade:path([at(L.cascade,14,0),[317,1390],[340,1342],[374,1300],[388,1200],[390,1050],[390,900],[390,790],[384,690],[392,650],[402,664],[402,706]]),
    pont:path([at(L.pont,14,0),[317,390],[336,342],[372,308],[412,296],[436,330],[438,420],[438,700],[438,1000],[438,1300],[438,1540],[424,1640],[402,1706]]),
    aigle:path([at(L.nid,26,0),[90,400],[70,300],[90,190],[150,110],[205,62]])};
  RAMP.liane.k=RAMP.cascade.k=.55;RAMP.pont.k=1.7;
  const rampAt=(R,s)=>{const P=R.pts;let lo=0,hi=P.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(P[m][2]<=s)lo=m;else hi=m}const a=P[lo],b=P[hi],l=b[2]-a[2]||1,k=(s-a[2])/l;return{x:a[0]+(b[0]-a[0])*k,y:a[1]+(b[1]-a[1])*k,tx:(b[0]-a[0])/l,ty:(b[1]-a[1])/l}};
  const HOLE={nid:at(L.nid,26,0),volcan:at(L.volcan,44,0),roue:at(L.roue,26,0),temple:at(L.temple,40,0),grotte:at(L.grotte,40,0),croco:at(L.croco,50,0),arbre:at(L.arbre,26,0)};
  const FL=76,DEG=Math.PI/180;
  const AIM=[[33,470],[96,490],[160,452],[232,425],[304,452],[368,490],[431,470]]; // légère aide à la visée

  function create(emit){
    const g=build(),segs=g.segs,balls=[];
    const F=[0,DY].flatMap(o=>[{x:140,y:868+o,rest:30*DEG,up:-24*DEG,s:1,o},{x:324,y:868+o,rest:150*DEG,up:204*DEG,s:-1,o}]).map(f=>({...f,a:f.rest,w:0,on:false}));
    const S={jaw:true,grotte:false,temple:false,arbre:true,nid:true,volcan:true,roue:true,superSkill:false,bumpT:Array(6).fill(0),slT:Array(4).fill(0),tgT:Array(12).fill(0),spin:[0,0]};
    // grille pour ne tester que les murs proches
    const C=40,grid=new Map();segs.forEach(s=>{const m=BR+s.r+4,x0=Math.floor((Math.min(s.a[0],s.b[0])-m)/C),x1=Math.floor((Math.max(s.a[0],s.b[0])+m)/C),y0=Math.floor((Math.min(s.a[1],s.b[1])-m)/C),y1=Math.floor((Math.max(s.a[1],s.b[1])+m)/C);for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const k=x*100+y;(grid.get(k)||grid.set(k,[]).get(k)).push(s)}});
    const add=(x,y,vx,vy,o)=>{const b=Object.assign({x,y,vx:vx||0,vy:vy||0,lane:false,ramp:null,held:0,hole:null,launch:false,orb:null,cool:0,fc:0,still:0,ins:{},id:Math.random()},o||{});balls.push(b);return b};
    const bounce=(b,nx,ny,pen,e,sx,sy)=>{b.x+=nx*pen;b.y+=ny*pen;const rx=b.vx-(sx||0),ry=b.vy-(sy||0),vn=rx*nx+ry*ny;if(vn>=0)return 0;b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;if(vn<-60){const tx=-ny,ty=nx,vt=rx*tx+ry*ty;b.vx-=vt*.02*tx;b.vy-=vt*.02*ty}return-vn};
    const near=(b,a,c)=>{const dx=c[0]-a[0],dy=c[1]-a[1];let t=((b.x-a[0])*dx+(b.y-a[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;const px=a[0]+t*dx,py=a[1]+t*dy,ex=b.x-px,ey=b.y-py,d=Math.hypot(ex,ey)||.001;return{d,nx:ex/d,ny:ey/d,t,px,py}};
    const sens=(b,k,x,y,r,fn)=>{const i=(b.x-x)**2+(b.y-y)**2<r*r;if(i&&!b.ins[k])fn();b.ins[k]=i};
    function hold(b,id,t){b.held=t;b.hole=id;b.x=HOLE[id][0];b.y=HOLE[id][1];b.vx=b.vy=0}
    function eject(b){const l=L[b.hole];b.held=0;b.cool=.7;b.out=.4;const j=(Math.random()-.5)*30;if(l.id==='croco'){b.vx=(Math.random()<.5?-1:1)*(80+Math.random()*16);b.vy=260}else if(l.id==='grotte'){b.vx=22+Math.random()*16;b.vy=300}else if(l.id==='nid'){b.ramp={id:'aigle',s:0,v:430,auto:true};b.cool=.3}else if(l.id==='volcan'){b.x=232+j*.5;b.y=965;b.vx=j*6;b.vy=120}else if(l.id==='temple'){b.vx=22+Math.random()*16;b.vy=300}else{b.vx=-l.dx*300+j;b.vy=-l.dy*300}emit('eject',b,b.hole);b.hole=null}
    function step(b,h){
      if(b.lane)return;if(b.held>0){b.held-=h;if(b.held<=0)eject(b);return}
      if(b.cool>0)b.cool-=h;if(b.fc>0)b.fc-=h;if(b.out>0)b.out-=h;
      if(b.ramp){const R=RAMP[b.ramp.id],q=rampAt(R,b.ramp.s),up=b.ramp.s<R.top;if(!b.ramp.auto)b.ramp.v+=(G*q.ty*(up?R.k:.75)-Math.sign(b.ramp.v)*60)*h;if(!up&&b.ramp.v>980)b.ramp.v=980;if(!up&&b.ramp.v<90)b.ramp.v=90;b.ramp.s+=b.ramp.v*h;
        if(!b.ramp.made&&b.ramp.s>=R.top){b.ramp.made=true;if(!b.ramp.auto)emit('shot',b,b.ramp.id)}
        if(b.ramp.s<=0){const l=L[b.ramp.id],p=at(l,10,0),v=Math.min(500,Math.abs(b.ramp.v));b.x=p[0];b.y=p[1];b.vx=-l.dx*v;b.vy=-l.dy*v;b.ramp=null;b.cool=.25;emit('rampfail',b);return}
        if(b.ramp.s>=R.len){const e=rampAt(R,R.len);b.x=e.x;b.y=e.y;const id=b.ramp.id;b.vx=b.ramp.auto?20:e.tx*260;b.vy=b.ramp.auto?0:Math.max(200,e.ty*300);b.ramp=null;emit('rampend',b,id);return}
        const p=rampAt(R,b.ramp.s);b.x=p.x;b.y=p.y;b.vx=p.tx*b.ramp.v;b.vy=p.ty*b.ramp.v;return}
      b.vy+=G*h;const oy=b.y,ox=b.x;b.x+=b.vx*h;b.y+=b.vy*h;
      const cell=grid.get(Math.floor(b.x/C)*100+Math.floor(b.y/C));
      if(cell)for(const s of cell){
        if(s.k==='jaw'&&(!S.jaw||b.out>0)||s.k==='stop'&&!(b.launch&&!S.superSkill||b.orb==='R'))continue;
        const n=near(b,s.a,s.b),R=BR+s.r;if(n.d>=R)continue;
        if(s.one&&(n.nx*s.one[0]+n.ny*s.one[1]<=0||b.vx*s.one[0]+b.vy*s.one[1]>0))continue;
        const v=bounce(b,n.nx,n.ny,R-n.d,s.e);
        if(s.k==='sling'){if(v>70&&S.slT[s.i]<=0){S.slT[s.i]=.14;b.sl=(b.sl||0)+1;const kk=b.sl>4?80:400+Math.random()*170,ja=(Math.random()-.5)*.5;b.vx+=(n.nx-n.ny*ja)*kk;b.vy+=(n.ny+n.nx*ja)*kk;emit('sling',b,s.i)}}
        else if(s.k==='t'){if(v>90&&S.tgT[s.i]<=0){S.tgT[s.i]=.25;emit('target',b,s.i)}}
        else if(s.k==='jaw'){if(v>160&&b.cool<=0){b.cool=.12;emit('jaw',b,v)}}
        else if(s.k==='back'&&(s.id==='grotte'||s.id==='temple')){if(v>120&&b.cool<=0){b.cool=.12;emit(s.id+'Hit',b,v)}}
        else if(s.k==='stop'){b.orb=null;b.launch=false}
        else if(v>260)emit('wall',b,v)}
      for(const p of g.posts){const dx=b.x-p.x,dy=b.y-p.y,d2=dx*dx+dy*dy,R=BR+p.r;if(d2<R*R){const d=Math.sqrt(d2)||.01;bounce(b,dx/d,dy/d,R-d,p.e)}}
      if(b.y<290||b.y>980&&b.y<1180)BUMP.forEach((u,i)=>{const dx=b.x-u.x,dy=b.y-u.y,d=Math.hypot(dx,dy),R=BR+u.r;if(d<R){bounce(b,dx/d,dy/d,R-d,.4);if(S.bumpT[i]<=0){S.bumpT[i]=.13;b.vx+=dx/d*430;b.vy+=dy/d*430;emit('bumper',b,i)}}});
      for(const f of F){if(b.y<f.y-88||b.y>f.y+70)continue;const t=[f.x+Math.cos(f.a)*FL,f.y+Math.sin(f.a)*FL],n=near(b,[f.x,f.y],t),R=BR+10-4*n.t;if(n.d<R){const rx=n.px-f.x,ry=n.py-f.y;
          // frappe : la direction dépend de l'endroit touché (près du pivot = tir vers son côté, au bout = tir croisé)
          const left=Math.abs(f.up-f.a)/Math.abs(f.up-f.rest);
          if(f.on&&Math.abs(f.w)>5&&left>.02&&n.ny<.2){if(b.fc>0){b.x+=n.nx*(R-n.d);b.y+=n.ny*(R-n.d);continue}let an=n.t<.2?82+n.t*84:112-66*n.t,best=null,bd=4.2;for(const p of AIM){const q=Math.atan2(b.y-p[1]-f.o,(p[0]-b.x)*f.s)/DEG,dd=Math.abs(q-an);if(dd<bd){bd=dd;best=q}}
            if(best!==null)an+=(best-an)*.55;an+=(Math.random()-.5)*1.6;const v=1560+430*Math.min(1,n.t*1.3)+Math.min(150,Math.abs(b.vy)*.2);b.vx=Math.cos(an*DEG)*v*f.s;b.vy=-Math.sin(an*DEG)*v;b.x+=n.nx*(R-n.d);b.y+=n.ny*(R-n.d);b.fc=.09;b.sl=0;emit('flip',b);continue}
          if(b.fc>0){b.x+=n.nx*(R-n.d);b.y+=n.ny*(R-n.d);continue}bounce(b,n.nx,n.ny,R-n.d,Math.abs(f.w)>1?.35:.22,-f.w*ry,f.w*rx)}}
      const sp=Math.hypot(b.vx,b.vy);if(sp>VMAX){b.vx*=VMAX/sp;b.vy*=VMAX/sp}
      // entrées de rampe et trous
      if(b.cool<=0){for(const id of['liane','cascade','pont']){const l=L[id],d=(b.x-l.x)*l.dx+(b.y-l.y)*l.dy,s=-(b.x-l.x)*l.dy+(b.y-l.y)*l.dx,v=b.vx*l.dx+b.vy*l.dy;if(d>12&&d<44&&Math.abs(s)<l.hw&&v>80){b.ramp={id,s:Math.max(1,d-14),v:v*.96};emit('rampin',b,id);return}}
        for(const id in HOLE){if(!(id==='croco'?!S.jaw:S[id]))continue;const p=HOLE[id];if((b.x-p[0])**2+(b.y-p[1])**2<196){hold(b,id,1);emit('hole',b,id);return}}}
      // orbites, tourniquet, couloirs
      const mont=y=>oy>y&&b.y<=y&&b.vy<0;
      if(b.x<56){if(mont(1340)){b.vy=Math.min(b.vy,-1340);b.vx*=.2;emit('shot',b,'orbG')}if(mont(340)){b.orb='L';emit('shot',b,'hautG')}}
      if(b.x>408&&b.x<455){if(mont(1340)){b.vy=Math.min(b.vy,-1340);b.vx*=.2;emit('shot',b,'orbD')}if(mont(340)){b.orb='R';emit('shot',b,'hautD')}}
      
      if(b.x<56)[440,1440].forEach((y,i)=>{if((oy>y)!==(b.y>y))S.spin[i]+=Math.min(50,Math.abs(b.vy)/22)});
      if(b.y>360&&b.x<455){b.launch=false;b.orb=null}
      TOP.forEach((x,i)=>sens(b,'k'+i,x,97,14,()=>{if(b.vy>0)emit('top',b,i)}));
      if(b.y>1900&&oy<=1905&&b.y>1905){if(b.x<42)emit('outlane',b,0);if(b.x>422&&b.x<455)emit('outlane',b,1)}
      for(const y of[770,1770])if(oy<=y&&b.y>y){if(b.x>42&&b.x<84)emit('inlane',b,0);if(b.x>380&&b.x<422)emit('inlane',b,1)}
      if(b.x>455&&b.vy>=0&&b.y>1940){b.lane=true;b.x=476;b.y=1940;b.vx=b.vy=0}}
    const zone=b=>{if(b.lane||b.x>456)return;if(b.y>1245)b.z=1;else if(b.y<760){if(b.z===1)emit('monte',b);b.z=0}};
    let acc=0;const HZ=1/1000;
    function tick(dt){acc+=dt;let n=0;while(acc>=HZ&&n<45){acc-=HZ;n++;
        for(const f of F){const tg=f.on?f.up:f.rest,o=f.a,m=(f.on?32:16)*HZ;f.a+=Math.sign(tg-f.a)*Math.min(m,Math.abs(tg-f.a));f.w=(f.a-o)/HZ}
        for(const b of balls)step(b,HZ);for(const b of balls)zone(b);
        for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){const a=balls[i],c=balls[j];if(a.lane||c.lane||a.held>0||c.held>0||a.ramp||c.ramp)continue;const dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy);if(d<2*BR&&d>0){const nx=dx/d,ny=dy/d,o=BR-d/2;a.x-=nx*o;a.y-=ny*o;c.x+=nx*o;c.y+=ny*o;const v=((a.vx-c.vx)*nx+(a.vy-c.vy)*ny)*.95;if(v>0){a.vx-=v*nx;a.vy-=v*ny;c.vx+=v*nx;c.vy+=v*ny}}}
        for(let i=balls.length-1;i>=0;i--)if(balls[i].y>2015){const b=balls[i];balls.splice(i,1);emit('drain',b)}}
      if(n>=45)acc=0;
      for(const k of['bumpT','slT','tgT'])S[k]=S[k].map(v=>Math.max(0,v-dt));
      for(const b of balls){const trap=F.some(f=>f.on&&Math.hypot(b.x-f.x,b.y-f.y)<FL+20);if(!b.lane&&!(b.held>0)&&!b.ramp&&!trap&&Math.hypot(b.vx,b.vy)<35){b.still+=dt;if(b.still>1.5){b.still=0;b.vy=-260-Math.random()*150;b.vx=(232-b.x)*1.5+(Math.random()-.5)*200;emit('stuck',b)}}else b.still=0}}
    return{balls,F,S,g,add,hold,tick,launch(b,p){b.lane=false;b.launch=true;b.vx=0;b.vy=-p;emit('launch',b)}}}
  return{HAUT,BAS,DY,W,H,BR,FL,LANES,L,at,DEPTH,BUMP,TOP,RAMP,HOLE,rampAt,create}})();
/* Grand plateau : règles de la partie (sans affichage) */
function GPRules(out){ // out : say(titre,sous,durée,effet) snd(nom,v) pop(x,y,texte,couleur) fx(type,données)
  const SH=['orbG','liane','croco','cascade','orbD'],HAUTS=['hautG','pont','hautD'],SER={haut:['Ronde des nuages','tour du haut'],pont:['Pont de singe','traversée'],orb:['Canopée','orbites'],liane:['Bébés sauvés','rampe Liane'],cascade:['Eucalyptus','rampe Cascade']};
  const NM={orbG:'orbite gauche',liane:'rampe Liane',croco:'crocodile',cascade:'rampe Cascade',orbD:'orbite droite',grotte:'grotte',arbre:'arbre creux',hautG:'tour du haut gauche',hautD:'tour du haut droit',pont:'pont de singe',nid:'nid de l’aigle',temple:'temple',volcan:'volcan',roue:'roue de la fortune'};
  // missions : [nom, temps, lumières gagnées, étapes : [quoi, combien, consigne]]
  const MIS=[[['Premiers pas',90,4,[['bumper',10,'Fais sonner champignons et nénuphars']]],['Première ascension',90,5,[['haut',1,'Monte en haut : rampe ou couloir']]],['Le petit perdu',90,5,[['liane',1,'Monte la rampe Liane'],['nid',1,'En haut : le nid de l’aigle']]],['Réveille-croco',90,5,[['croco',3,'En bas : frappe le crocodile']]]],
    [['Tour du domaine',110,6,[['orb',1,'Un couloir latéral du bas'],['tour',1,'Un couloir du haut']]],['Orage tropical',110,6,[['bumper',15,'Fais sonner les champignons'],['ramp',1,'Mets-toi à l’abri : une rampe']]],['Pilleurs de temple',110,7,[['temple',3,'En haut : frappe le temple'],['grotte',1,'En bas : cache le trésor dans la grotte']]],['Jour de marché',110,6,[['target',4,'Fouille les cibles'],['roue',1,'En haut : tourne la roue']]]],
    [['Feu de forêt',130,8,[['volcan',1,'Le volcan gronde : tire dedans'],['cascade',1,'De l’eau ! Rampe Cascade']]],['Nuit des hiboux',130,8,[['orb',1,'Un couloir du bas'],['tour',1,'Un couloir du haut'],['croco',2,'Assomme le crocodile']]],['Grande expédition',150,9,[['liane',1,'Rampe Liane'],['pont',1,'Pont de singe'],['cascade',1,'Rampe Cascade'],['nid',1,'Nid de l’aigle']]],['Roi des crocos',150,9,[['croco',4,'Frappe le crocodile'],['gueule',1,'Tire dans sa gueule ouverte']]]]];
  const GR=['Bébé koala','Grimpeur','Éclaireur','Pisteur','Garde forestier','Chef de clan','Gardien','Légende','Roi de la Jungle'],LUM=12;
  const tier=()=>P.grade<3?0:P.grade<6?1:2,offre=()=>MIS[tier()][P.offer%4];
  const LITS={orb:['orbG','orbD'],tour:['hautG','hautD'],haut:['orbG','liane','cascade','orbD'],ramp:['liane','cascade','pont'],target:[],gueule:['croco'],bumper:['hautG','hautD']};
  const R=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  let P,T;
  const seedCroc=n=>({n,hp:n===1?2:Math.min(7,2+n),max:n===1?2:Math.min(7,2+n)});
  function reset(){P={state:'play',score:0,ball:1,extra:0,shown:0,bx:1,sb:0,koa:[0,0,0],skill:0,skillOn:false,superT:0,ser:{haut:{n:0,d:0},pont:{n:0,d:0},orb:{n:0,d:0},liane:{n:0,d:0},cascade:{n:0,d:0}},croc:seedCroc(1),crocD:0,
      hurry:null,ready:new Set(),folieUsed:0,grotteN:0,grotteNeed:1,locks:0,lockLit:false,mb:null,jackV:250000,jack:new Set(),superJ:false,mis:null,offer:Math.floor(Math.random()*4),misDone:0,grade:1,lum:0,champ:0,roiLit:false,roiDone:0,
      kick:true,euca:[0,0,0,0],eucaN:0,sing:[0,0,0,0],pont4:[0,0,0,0],lave:0,templeN:0,templeNeed:2,tres:0,montees:0,rage:0,roueT:0,roueK:0,ebLit:false,ebGiven:0,combo:0,comboT:0,comboMax:0,save:0,bump:0,queue:0,qT:0,bonusT:0,replay:false,shots:0,stats:{}}}
  const inPlay=()=>T.balls.filter(b=>!b.lane).length+P.queue;
  function pts(n,b,col){n=Math.round(n);P.score+=n;if(b)out.pop(b.x,b.y,n,col);if(!P.replay&&P.score>=15e6){P.replay=true;P.extra++;out.say('BILLE GRATUITE','15 MILLIONS',2,'blink');out.snd('pbExtra')}}
  function serve(){T.add(476,1940,0,0,{lane:true});P.skill=Math.floor(Math.random()*3);P.skillOn=true;T.S.superSkill=false}
  function start(table){T=table;reset();T.S.jaw=true;T.S.grotte=false;T.S.arbre=true;serve();out.say('KOALA JUNGLE','BILLE 1',1.6)}
  function plunge(p){const b=T.balls.find(b=>b.lane);if(!b)return;T.S.superSkill=T.F[0].on&&P.skillOn;if(T.S.superSkill)P.superT=7;T.launch(b,1970+p*390);if(!P.mb)P.save=12;out.snd('pbLaunch')}
  const wantAuto=n=>{P.queue+=n};
  // lumières de grade : 12 pour être promu
  function lum(n){if(P.grade>=9)return;P.lum+=n;out.fx('lum');if(P.lum>=LUM){P.lum=Math.min(LUM-1,P.lum-LUM);P.grade++;P.offer=Math.floor(Math.random()*4);out.say('PROMOTION !',GR[P.grade-1].toUpperCase(),3,'blink');out.snd('pbMulti');out.fx('promo');out.fx('flash','#ffd23f');pts(250000*P.grade);if(P.grade===9){P.lum=LUM;P.roiLit=true;out.say('COMBAT FINAL','ALLUMÉ À L’ARBRE CREUX',2.6,'blink')}}}
  function hurry(b){const k=P.hurry?P.hurry.k+1:1;P.hurry={k,v:[0,400,1200,2500,4500][Math.min(4,k)]*1000,min:100000*k,t:0};out.say(k>1?'PRIME ×'+k+' !':'PRIME !','VITE, SUR LE CROCODILE',1.6,'blink');out.snd('pbOrbit')}
  function litShots(){ // tirs allumés -> couleur
    const L={};const set=(k,c)=>{(L[k]=L[k]||[]).push(c)};
    if(P.mb==='miel'){if(P.superJ)set('croco','#ff3b4e');else P.jack.forEach(k=>set(k,'#ffb02e'))}
    else if(P.mb==='folie'){['orbG','liane','cascade','orbD','grotte','hautG','pont','hautD'].forEach(k=>set(k,P.mbSet.has(k)?'#ff3b4e':'#ffb02e'));set('croco','#ff3b4e')}
    else if(P.mb==='roi'){if(P.roi.hits)P.roi.lit.forEach(k=>set(k,'#ffffff'));else set('croco','#ffffff')}
    if(P.hurry||!T.S.jaw)set('croco','#ff3b4e');
    const m=P.mis;if(m){const k=m.st[m.e][0];(LITS[k]||[k]).forEach(x=>set(x,'#38e07a'))}
    if(!P.mb){if(P.lockLit)set('grotte','#35c8ff');const a=arbre();if(a)set('arbre',a[1])}
    if(!P.mb){if(P.tres>0)set('temple','#ffd23f');else if(T.S.temple)set('temple','#ffd23f');if(P.lave>=2)set('volcan','#ff6a2b')}
    if(P.superT>0&&!P.skillOn){set('liane','#ffe14d');set('cascade','#ffe14d');set('croco','#ffe14d')}
    return L}
  function arbre(){if(P.mb)return null;if(P.roiLit)return['roi','#ffffff'];if(P.ebLit)return['eb','#ff9a2e'];if(P.ready.size)return['folie','#ff6fd0'];if(!P.mis)return['mission','#38e07a'];return null}
  function hint(){if(P.state!=='play')return'';if(T.balls.some(b=>b.lane)&&P.skillOn)return'Garde le doigt à droite, lâche pour lancer · vise la lettre '+'KOA'[P.skill];
    if(P.mb==='roi')return P.roi.hits?'Roi de la Jungle : encore '+P.roi.hits+' tirs blancs':'Frappe le crocodile, encore '+P.roi.fin+' coups !';
    if(P.mb==='miel')return P.superJ?'SUPER JACKPOT sur le crocodile !':'Jackpots : vise les '+P.jack.size+' flèches qui clignotent';if(P.mb==='folie')return'Folie de la jungle : tous les tirs rapportent';if(P.tres>0)return'Trésor '+Math.ceil(P.tres)+' s : retire dans le temple !';
    if(!T.S.jaw)return'La gueule est ouverte : tire dedans !';    if(P.mis){const m=P.mis,e=m.st[m.e];return e[2]+(e[1]>1?' ('+m.n+'/'+e[1]+')':'')}
    if(P.hurry)return'Prime sur le crocodile !';const a=arbre();if(a)return{roi:'Arbre creux : lance le combat final !',eb:'Arbre creux : BILLE EN PLUS !',folie:'Arbre creux : lance la Folie de la jungle',mission:'Arbre creux : accepte la mission « '+offre()[0]+' »'}[a[0]];return''}
  // --- multibilles
  function mbStart(kind,n){P.mb=kind;P.save=Math.max(P.save,14);P.mbT=0;P.mbTop=0;P.superJ=false;P.hurry=null;wantAuto(n-1);out.fx('flash','#b26bff');out.snd('pbMulti');P.lockLit=false;T.S.grotte=false;
    if(kind==='miel'){P.locks=0;P.jack=new Set(['orbG','liane','cascade','orbD','pont']);P.jackV=250000;out.say('MULTIBILLE !','LA RUÉE VERS LE MIEL',2.4,'blink')}
    if(kind==='folie'){P.mbSet=new Set();P.ready.forEach(k=>(k==='orb'?['orbG','orbD']:[k]).forEach(x=>P.mbSet.add(x)));P.jackV=120000+60000*P.ready.size;P.ready=new Set();out.say('FOLIE DE LA JUNGLE',n+' BILLES',2.4,'blink')}
    if(kind==='roi'){P.save=25;P.roi={hits:8,fin:5,lit:new Set(['orbG','liane','cascade','orbD','grotte','hautG','pont','hautD'])};out.say('ROI DE LA JUNGLE','8 TIRS BLANCS',2.6,'blink')}}
  function mbEnd(){const k=P.mb;P.mb=null;P.superJ=false;out.say(k==='roi'?'LE ROI RECULE…':'FIN DE LA MULTIBILLE','',1.3);P.grotteN=0;P.grotteNeed=Math.min(3,P.grotteNeed+1)}
  function jackpot(b,sup,v){v=Math.round(v);pts(v,b,sup?'#ff5b6e':'#ffd23f');out.say(sup?'SUPER JACKPOT !':'JACKPOT !',v.toLocaleString('fr-FR'),1.6,'blink');out.snd('pbJackpot');out.fx('flash',sup?'#ff3b4e':'#ffd23f');out.fx('shake',sup?.5:.25);if(sup)lum(2)}
  // --- un tir majeur est réussi
  function major(k,b){P.shots++;P.sb+=5000;P.stats[k]=(P.stats[k]||0)+1;
    P.combo=P.comboT>0?P.combo+1:1;P.comboT=5;P.comboMax=Math.max(P.comboMax,P.combo);if(P.combo>1){const v=25000*Math.min(12,P.combo);pts(v,b,'#35c8ff');if(P.combo>2)out.say('COMBO ×'+P.combo,v.toLocaleString('fr-FR'),1);out.snd('pbOrbit')}else out.snd('pbLane');
    if(P.superT>0&&!P.skillOn){P.superT=0;pts(400000,b,'#ffe14d');out.say('SUPER TIR D’ADRESSE','400 000',1.8,'blink');out.snd('pbJackpot')}
    if(P.mb==='miel'&&P.jack.delete(k)){jackpot(b,false,P.jackV);P.jackV+=50000;if(!P.jack.size){P.superJ=true;out.say('SUPER JACKPOT','SUR LE CROCODILE',1.8,'blink')}}
    else if(P.mb==='folie')jackpot(b,P.mbSet.has(k),P.jackV*(P.mbSet.has(k)?2.5:1));
    else if(P.mb==='roi'&&P.roi.hits&&P.roi.lit.has(k)){P.roi.lit.delete(k);if(!P.roi.lit.size)P.roi.lit=new Set(['orbG','liane','cascade','orbD','grotte','hautG','pont','hautD']);P.roi.hits--;jackpot(b,false,500000);if(!P.roi.hits)out.say('ACHÈVE LE CROCODILE','5 COUPS',2,'blink')}
    const id=k==='orbG'||k==='orbD'?'orb':k==='hautG'||k==='hautD'?'haut':k,s=P.ser[id];if(s&&P.mb!=='roi'){s.n++;const need=s.d?4:3;pts(25000*s.n,b,'#fff');
      if(s.n>=need){s.n=0;s.d++;pts(150000*s.d,b,'#ffd23f');out.say(SER[id][0].toUpperCase()+' !','SÉRIE '+s.d+' TERMINÉE',1.6);out.snd('win');lum(1);if(!P.mb){hurry(b);P.ready.add(id)}}
      else if(P.combo<3&&!P.mb&&!P.mis)out.say(SER[id][0],s.n+' SUR '+need,.9)}
    mission(k,b)}
  // --- missions
  function misStart(){const o=offre();P.mis={nom:o[0],t:o[1],lum:o[2],st:o[3],e:0,n:0};out.say('MISSION',o[0].toUpperCase(),2.2);out.snd('start');out.fx('mission')}
  const est=(k,q)=>k===q||q==='orb'&&(k==='orbG'||k==='orbD')||q==='tour'&&(k==='hautG'||k==='hautD')||q==='ramp'&&(k==='liane'||k==='cascade'||k==='pont');
  function mission(k,b){const m=P.mis;if(!m||!est(k,m.st[m.e][0]))return;m.n++;pts(k==='bumper'?3000:30000,b,'#38e07a');if(m.n<m.st[m.e][1]){if(k!=='bumper')out.snd('pbTarget');return}
    m.n=0;m.e++;if(m.e<m.st.length){m.t+=15;out.say('BIEN JOUÉ',m.st[m.e][2].toUpperCase(),2);out.snd('win');return}
    P.mis=null;P.misDone++;P.offer++;const v=300000*(tier()+1)+100000*P.misDone;pts(v,b,'#38e07a');out.say('MISSION RÉUSSIE !',v.toLocaleString('fr-FR'),2,'blink');out.snd('pbJackpot');out.fx('flash','#38e07a');lum(m.lum)}
  // --- crocodile
  function crocHit(b){out.fx('croc');out.fx('shake',.12);out.snd('pbKick');
    if(P.mb==='miel'&&P.superJ){P.superJ=false;P.jack=new Set(['orbG','liane','cascade','orbD','pont']);jackpot(b,true,P.jackV*4);return}
    if(P.mb==='folie'){jackpot(b,false,P.jackV)}
    if(P.mb==='roi'){if(!P.roi.hits){P.roi.fin--;pts(1000000,b,'#fff');if(P.roi.fin<=0){P.roiDone++;P.roiLit=false;P.grade=9;P.mb='folie';P.mbSet=new Set(SH);P.jackV=500000;pts(15e6);out.say('TU ES LE ROI !','15 000 000',4,'blink');out.snd('pbJackpot');out.fx('flash','#ffffff')}else out.say('ENCORE '+P.roi.fin,'',.8)}return}
    if(P.superT>0&&!P.skillOn){P.superT=0;pts(400000,b,'#ffe14d');out.say('SUPER TIR D’ADRESSE','400 000',1.8,'blink')}
    if(P.hurry){const v=P.hurry.v;P.hurry=null;pts(v,b,'#ff5b6e');out.say('PRIME ENCAISSÉE',Math.round(v).toLocaleString('fr-FR'),1.8,'blink');out.snd('pbJackpot');out.fx('flash','#ff3b4e')}
    mission('croco',b);const c=P.croc;c.hp--;pts(20000*c.n,b,'#7dff9a');
    if(c.hp<=0){T.S.jaw=false;out.say('GUEULE OUVERTE !','TIRE DEDANS',1.8,'blink');out.snd('pbMulti')}else if(!P.mis&&!P.mb)out.say('CROCODILE '+c.n,'ENCORE '+c.hp+(c.hp>1?' COUPS':' COUP'),.9)}
  const EV={
    shot(b,k){major(k,b)},
    jaw(b){crocHit(b)},
    hole(b,k){out.snd('pbSaucer');
      if(k==='croco'){const c=P.croc;T.S.jaw=true;b.held=1.6;P.crocD++;pts(300000*c.n,b,'#7dff9a');out.say('CROCODILE '+c.n+' VAINCU !',(300000*c.n).toLocaleString('fr-FR'),2.2,'blink');out.snd('pbJackpot');out.fx('flash','#38e07a');out.fx('shake',.5);P.croc=seedCroc(c.n%6+1);
        if(!P.mb)P.ready.add('croco');if(P.crocD===2&&P.ebGiven<3){P.ebLit=true;P.ebGiven++;out.say('BILLE EN PLUS','ALLUMÉE À L’ARBRE',1.8)}lum(2);mission('gueule',b);major2(b,'croco');return}
      if(k==='nid'){b.held=.9;pts(60000,b,'#ffe9b0');mission('nid',b);out.say('L’AIGLE T’EMPORTE','VERS LES LETTRES',1.3);if(P.mb==='folie')jackpot(b,false,P.jackV);return}
      if(k==='volcan'){b.held=1.9;P.lave++;out.fx('volcan');mission('volcan',b);if(P.lave>=3){P.lave=0;P.rage=20;pts(300000,b,'#ff6a2b');out.say('ÉRUPTION !','CHAMPIGNONS ×5, 20 S',2,'blink');out.snd('pbJackpot');out.fx('flash','#ff6a2b');out.fx('shake',.6);lum(1)}else{pts(75000*P.lave,b,'#ff9a5b');out.say('VOLCAN','ENCORE '+(3-P.lave)+' POUR L’ÉRUPTION',1.6);out.fx('shake',.2)}return}
      if(k==='roue'){b.held=2.6;P.roueK=Math.floor(Math.random()*6);P.roueT=2.1;mission('roue',b);out.say('ROUE DE LA FORTUNE','ELLE TOURNE…',2);out.snd('pbSpin');out.fx('roue',P.roueK);return}
      if(k==='temple'){T.S.temple=false;b.held=1.4;P.tres=0;P.templeN=0;P.templeNeed=Math.min(5,P.templeNeed+1);pts(400000,b,'#ffd23f');out.say('TRÉSOR DU TEMPLE','400 000',2,'blink');out.snd('pbJackpot');out.fx('flash','#ffd23f');lum(2);mission('temple',b);return}
      if(k==='grotte'){mission('grotte',b);b.held=1.2;pts(75000,b,'#35c8ff');P.locks++;if(P.locks>=3){T.S.grotte=false;b.held=2.2;mbStart('miel',3)}else{out.say('BILLE '+P.locks+' VERROUILLÉE','ENCORE '+(3-P.locks),1.8);out.snd('pbLane')}return}
      const mm=P.mis;if(mm&&!P.mb&&mm.st[mm.e][0]==='arbre'){b.held=1.5;mission('arbre',b);return}const a=arbre();b.held=1.5;pts(15000,b,'#ffcf7a');
      if(!a){const g=P.mb?0:Math.floor(Math.random()*5);if(g===0){pts(100000,b,'#ffcf7a');out.say('SURPRISE','100 000',1.3)}else if(g===1){P.bx=Math.min(10,P.bx+2);out.say('SURPRISE','BONUS ×'+P.bx,1.3)}else if(g===2&&!P.kick){P.kick=true;out.say('SURPRISE','RENVOI ALLUMÉ',1.3)}else if(g===3&&!P.lockLit){litLock();}else{lum(1);out.say('SURPRISE','UNE LUMIÈRE DE GRADE',1.3)}return}
      if(a[0]==='roi'){b.held=2.4;P.mis=null;mbStart('roi',4)}else if(a[0]==='eb'){P.ebLit=false;P.extra++;out.say('BILLE EN PLUS !','',2,'blink');out.snd('pbExtra')}
      else if(a[0]==='folie'){b.held=2.2;mbStart('folie',Math.min(4,1+P.ready.size))}else misStart()},
    grotteHit(b){mission('grotte',b);if(P.mb){if(P.mb==='folie'||P.mb==='roi')major('grotte',b);return}pts(10000,b,'#35c8ff');P.grotteN++;out.snd('pbTarget');if(P.grotteN>=P.grotteNeed)litLock();else out.say('GROTTE','ENCORE '+(P.grotteNeed-P.grotteN),.9)},
    templeHit(b){mission('temple',b);pts(15000,b,'#ffd23f');out.fx('shake',.1);if(P.mb){if(P.mb==='folie')jackpot(b,false,P.jackV);return}if(T.S.temple)return;P.templeN++;out.snd('pbTarget');if(P.templeN>=P.templeNeed){T.S.temple=true;P.tres=40;out.say('TEMPLE OUVERT','TRÉSOR : 40 SECONDES',1.8,'blink');out.snd('win')}else if(!P.mis)out.say('TEMPLE','ENCORE '+(P.templeNeed-P.templeN),.9)},
    monte(b){P.montees++;P.sb+=3000;pts(20000,b,'#bfe8ff');mission('haut',b);if(P.montees===1)out.say('EN HAUT !','NID, TEMPLE, VOLCAN, ROUE',1.6)},
    bumper(b,i){P.bump++;P.sb+=500;pts([2500,6000,12000,25000][P.champ]*(P.rage>0?5:1),P.rage>0?b:null,'#ff9a5b');out.fx('bump',i);out.snd('pbBump',i%3+P.champ);mission('bumper',b)},
    sling(b,i){pts(500);out.snd('pbSling');out.fx('sling',i)},
    target(b,i){if(i>3){const g=i<8?'sing':'pont4',j=i%4;pts(5000,b,i<8?'#ffb35a':'#8fe0ff');out.snd('pbTarget');mission('target',b);if(!P[g][j]){P[g][j]=1;if(P[g].every(Boolean)){P[g]=[0,0,0,0];lum(1);out.snd('win');if(g==='sing'){pts(150000,b,'#ffb35a');P.bx=Math.min(10,P.bx+2);out.say('SINGES ATTRAPÉS','BONUS ×'+P.bx,1.6)}else{pts(100000,b,'#8fe0ff');P.champ=Math.min(3,P.champ+1);out.say('PONTONS RÉPARÉS','NÉNUPHARS NIVEAU '+(P.champ+1),1.6)}}}return}
pts(5000,b,'#ff6fd0');out.snd('pbTarget');mission('target',b);if(!P.mis&&!P.mb&&!P.euca[i]){P.offer++;out.say('AUTRE MISSION',offre()[0].toUpperCase(),1.3)}if(!P.euca[i]){P.euca[i]=1;if(P.euca.every(Boolean)){P.euca=[0,0,0,0];P.eucaN++;P.kick=true;P.save=Math.max(P.save,10);lum(1);pts(75000,b,'#ff6fd0');out.say('E-U-C-A','RENVOI ET BILLE PROTÉGÉE',1.6);out.snd('win')}}},
    top(b,i){if(P.skillOn&&b.launch!==undefined&&P.skillOn){P.skillOn=false;if(i===P.skill){pts(150000,b,'#ffe14d');P.bx=Math.min(10,P.bx+1);out.say('TIR D’ADRESSE','150 000',1.6,'blink');out.snd('pbJackpot')}}
      out.snd('pbLane');pts(2500);if(!P.koa[i]){P.koa[i]=1;if(P.koa.every(Boolean)){P.koa=[0,0,0];P.bx=Math.min(10,P.bx+1);P.champ=Math.min(3,P.champ+1);pts(50000,b,'#ffe14d');out.say('CHAMPIGNONS NIVEAU '+(P.champ+1),'BONUS ×'+P.bx,1.6);out.snd('win')}}},
    inlane(b){P.skillOn=false;pts(1000)},
    outlane(b,i){if(i===0&&P.kick){P.kick=false;b.x=26;b.y=1895;b.vx=0;b.vy=-1750;out.say('RENVOI !','',1);out.snd('pbKick');out.fx('shake',.2)}},
    rampin(){out.snd('pbSpin')},rampend(){out.snd('pbWall',.1)},rampfail(){},
    eject(b){out.snd('pbKick')},wall(b,v){out.snd('pbWall',v/5000)},flip(){},launch(){},
    stuck(){out.say('SECOUSSE','',.7);out.fx('shake',.2)},
    drain(b){P.skillOn=false;if(P.save>0){P.queue++;if(!P.mb){P.save=0;out.say('BILLE SAUVÉE','',1.3,'blink');out.snd('pbSave')}return}
      const n=inPlay();if(P.mb&&n===1)mbEnd();if(n===0){P.mb=null;endBall()}}};
  function major2(b,k){if(P.mb==='folie')jackpot(b,true,P.jackV*3)}
  function litLock(){P.lockLit=true;T.S.grotte=true;out.say('GROTTE OUVERTE','VERROUILLE 3 BILLES',1.6);out.snd('win')}
  function endBall(){P.state='bonus';P.bonusT=0;P.hurry=null;if(P.mis)P.mis.t=Math.max(P.mis.t,20);out.snd('pbDrain');out.fx('shake',.3);P.bonus=P.sb;out.fx('clear');out.say('BONUS '+P.bonus.toLocaleString('fr-FR'),'×'+P.bx+' = '+(P.bonus*P.bx).toLocaleString('fr-FR'),2.4)}
  function nextBall(){pts(P.bonus*P.bx);P.sb=0;P.bx=1;P.koa=[0,0,0];P.champ=Math.max(0,P.champ-1);P.bump=0;P.combo=0;P.comboT=0;P.kick=P.kick||P.ball===1;
    if(P.extra>0){P.extra--;out.say('REJOUE !','BILLE '+P.ball,1.6,'blink');out.snd('pbExtra')}else{if(P.ball>=3){P.state='over';out.fx('over');return}P.ball++;out.say('BILLE '+P.ball,'',1.4)}P.state='play';P.save=0;serve()}
  function tick(dt){if(!P||P.state==='over')return;if(P.state==='bonus'){P.bonusT+=dt;if(P.bonusT>2.6)nextBall();return}
    if(P.roueT>0){P.roueT-=dt;if(P.roueT<=0){const b=T.balls.find(b=>b.hole==='roue')||T.balls[0],k=P.roueK;out.snd('pbJackpot');[()=>{pts(500000,b,'#ffd23f');out.say('500 000 !','',1.6,'blink')},()=>{lum(2);out.say('2 LUMIÈRES','DE GRADE',1.6)},()=>{P.bx=Math.min(10,P.bx+3);out.say('BONUS ×'+P.bx,'',1.6)},()=>{P.save=Math.max(P.save,20);P.kick=true;out.say('BILLE PROTÉGÉE','20 SECONDES',1.6)},()=>{if(!P.lockLit&&!P.mb)litLock();else{pts(200000,b,'#ffd23f');out.say('200 000','',1.6)}},()=>{if(P.mb){pts(300000,b,'#ffd23f');out.say('300 000','',1.6)}else{P.mbS=1;P.queue++;P.save=Math.max(P.save,12);out.say('DEUXIÈME BILLE !','',1.6,'blink')}}][k]()}}
    const live=T.balls.some(b=>!b.lane&&!(b.held>0));if(live){P.save=Math.max(0,P.save-dt);P.comboT=Math.max(0,P.comboT-dt);if(!P.comboT)P.combo=0;P.superT=Math.max(0,P.superT-dt);P.rage=Math.max(0,P.rage-dt);if(P.tres>0){P.tres-=dt;if(P.tres<=0){P.tres=0;T.S.temple=false;P.templeN=0;out.say('LE TEMPLE SE REFERME','',1.2)}}
      if(P.hurry){P.hurry.t+=dt;P.hurry.v-=(P.hurry.v-P.hurry.min)*dt*.09+4000*dt;if(P.hurry.t>22||P.hurry.v<=P.hurry.min){P.hurry=null;out.say('PRIME PERDUE','',1)}}
      const m=P.mis;if(m&&!P.mb){m.t-=dt;if(m.t<=0){P.mis=null;P.offer++;out.say('MISSION RATÉE',m.nom.toUpperCase(),1.6);out.snd('error')}}}
    const lb=T.balls.find(b=>b.lane),vol=T.balls.some(b=>b.launch&&b.x>455);
    if((P.queue>0&&!lb&&!vol)||(lb&&!vol&&(P.queue>0||P.mb||T.balls.length>1))){P.qT+=dt;if(P.qT>.6){P.qT=0;let b=lb;if(!b){P.queue--;b=T.add(476,1940,0,0,{lane:true})}P.skillOn=false;T.S.superSkill=false;T.launch(b,1990+Math.random()*350);out.snd('pbLaunch')}}else P.qT=0;
    // recherche de bille : rien touché depuis longtemps
    if(live&&!T.F.some(f=>f.on)){P.idleT=(P.idleT||0)+dt;if(P.idleT>14){P.idleT=0;for(const b of T.balls)if(!b.lane&&!b.ramp&&!(b.held>0)){b.vy=-700-Math.random()*300;b.vx=(Math.random()-.5)*500}out.say('SECOUSSE','',.7);out.fx('shake',.3)}}}
  function rotate(d){if(!P||P.state!=='play')return;if(P.skillOn&&T.balls.some(b=>b.lane||b.launch))P.skill=(P.skill+(d>0?1:2))%3;else{const k=P.koa;P.koa=d>0?[k[2],k[0],k[1]]:[k[1],k[2],k[0]]}}
  return{get P(){return P},start,tick,plunge,rotate,hint,litShots,arbre,offre,GR,LUM,lum,event:(e,b,x)=>{if(P&&e!=='wall'&&e!=='sling')P.idleT=0;if(P&&P.state==='play'&&EV[e])EV[e](b,x)},mbStart,misStart}}
/* Grand plateau : affichage avec caméra qui suit la bille, et commandes */
(function(){
  if(typeof document==='undefined')return;
  const cv=$('fgCv'),c=cv.getContext('2d'),ov=$('fgOv'),{BR,BUMP,RAMP,L,at,HAUT,BAS,DEPTH,HOLE}=GP,mus=window.FJ_MUS;
  const F1='Raleway,sans-serif',F2='Roboto,Arial,Helvetica,sans-serif',fmt=n=>Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g,' '),P2=Math.PI*2;
  const HUD=112;let k=1,VH=890,cam=1110,raf=null,last=0,time=0,T=null,R=null,state='idle',art=null,fond=null,haut=null,charge=0,charging=false,shake=0,flash=0,flashC='#fff',allL=0,crocO=0,crocH=0,bumpT=Array(6).fill(0),slT=Array(4).fill(0),spinA=[0,0],spinV=[0,0],parts=[],pops=[],q=[],trail=new Map(),lastWall=0,shown=0,promoT=0,lumT=0,roueA=0,roueV=0,erup=0,templeO=0;
  const out={say(a,b,d,fx){if(q.length>3)q.splice(1,1);q.push({a,b,d:d||1.5,t:0,fx})},snd(n,v){if(n==='pbWall'){if(time-lastWall<.06)return;lastWall=time}sfx.play(n,v)},
    pop(x,y,n,col){pops.push({x,y,t:0,s:fmt(n),c:col||'#fff'});if(pops.length>12)pops.shift();if(n>=20000)spark(x,y,col||'#fff',10)},
    fx(f,v){if(f==='flash'){flash=.5;flashC=v;allL=1}else if(f==='shake'){shake=Math.max(shake,v);vibe(v>.3?[30,20,40]:10)}else if(f==='croc'){crocH=.2;spark(232,1420,'#ffe27a',12)}else if(f==='bump'){bumpT[v]=.17;vibe(7);spark(BUMP[v].x,BUMP[v].y,v<3?'#ffd35a':'#9dffb0',7)}else if(f==='sling'){slT[v]=.16;vibe(6)}else if(f==='lum')lumT=1;else if(f==='promo'){promoT=3;allL=1.5}else if(f==='volcan')erup=1.9;else if(f==='roue'){roueV=1;roueC=v}else if(f==='clear')q=[];else if(f==='over')over()}};
  let roueC=0;
  function spark(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=50+Math.random()*220;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,t:0,l:.3+Math.random()*.4,c:col,r:1.2+Math.random()*2.2})}}
  R=GPRules(out);T=GP.create((e,b,x)=>R.event(e,b,x));
  const charger=()=>art||new Promise(ok=>{const i=new Image();i.onload=()=>{art=i;fond=null;ok();$('fgGo').disabled=false;$('fgGo').textContent='Jouer'};i.onerror=()=>{$('fgGo').disabled=false;$('fgGo').textContent='Réessayer'};i.src='img/fj/grand.webp'});
  function size(){const r=$('fgZone').getBoundingClientRect();if(!r.width)return;const w=Math.min(r.width,r.height*.72),d=Math.min(devicePixelRatio||1,2.75);cv.width=Math.round(w*d);cv.height=Math.round(r.height*d);cv.style.width=w+'px';cv.style.height=r.height+'px';k=cv.width/500;VH=cv.height/k-HUD;cam=Math.max(0,2000-VH);fond=null;dk=''}
  // ---------- décor fixe ----------
  const line=(x,p)=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]))};
  function rail(x,p,w,c1){x.lineJoin=x.lineCap='round';x.save();x.translate(3,5);line(x,p);x.strokeStyle='#0007';x.lineWidth=w+2;x.stroke();x.restore();line(x,p);x.strokeStyle='#1c2836';x.lineWidth=w+2;x.stroke();line(x,p);x.strokeStyle=c1||'#b9c8d8';x.lineWidth=w;x.stroke();x.save();x.translate(-w*.16,-w*.16);line(x,p);x.strokeStyle='#ffffffd0';x.lineWidth=w*.3;x.stroke();x.restore()}
  function roche(x,p,t){x.save();x.shadowColor='#000a';x.shadowBlur=14*k;x.shadowOffsetY=7*k;line(x,p);x.closePath();const ys=p.map(q=>q[1]),y0=Math.min(...ys),y1=Math.max(...ys),g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,t[0]);g.addColorStop(1,t[1]);x.fillStyle=g;x.fill();x.restore();x.save();line(x,p);x.closePath();x.clip();let s=7;const rn=()=>(s=(s*16807)%2147483647)/2147483647,xs=p.map(q=>q[0]),x0=Math.min(...xs),x1=Math.max(...xs),n=(x1-x0)*(y1-y0)/330;for(let i=0;i<n;i++){const X=x0+rn()*(x1-x0),Y=y0+rn()*(y1-y0),r=6+rn()*15,a=x.createRadialGradient(X-r*.35,Y-r*.45,r*.1,X,Y,r);a.addColorStop(0,t[2]);a.addColorStop(.7,t[3]);a.addColorStop(1,t[4]);x.fillStyle=a;x.beginPath();x.ellipse(X,Y,r,r*.78,0,0,P2);x.fill()}x.restore();line(x,p);x.closePath();x.strokeStyle='#0b1410';x.lineWidth=3;x.stroke()}
  const trou=(x,X,Y,r)=>{let g=x.createLinearGradient(X,Y-r,X,Y+r);g.addColorStop(0,'#7a5310');g.addColorStop(.5,'#ffdf7a');g.addColorStop(1,'#8a5d12');x.fillStyle=g;x.beginPath();x.arc(X,Y,r+4,0,P2);x.fill();g=x.createRadialGradient(X,Y+r*.3,1,X,Y,r);g.addColorStop(0,'#000');g.addColorStop(.75,'#0a0a10');g.addColorStop(1,'#3a3040');x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,P2);x.fill()};
  const plaque=(x,X,Y,s,col)=>{x.font='900 9.5px '+F2;const w=x.measureText(s).width+12;x.save();x.shadowColor='#000a';x.shadowBlur=5*k;x.shadowOffsetY=2*k;x.fillStyle=col;x.beginPath();x.roundRect(X-w/2,Y-8,w,16,4);x.fill();x.restore();x.strokeStyle='#ffffffb0';x.lineWidth=1.2;x.beginPath();x.roundRect(X-w/2+1,Y-7,w-2,14,3);x.stroke();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(s,X,Y+.8)};
  function decor(){const mk=()=>{const e=document.createElement('canvas');e.width=cv.width;e.height=Math.round(2000*k);const x=e.getContext('2d');x.scale(k,k);return[e,x]};let x;[fond,x]=mk();x.drawImage(art,0,0,500,2000);
    const g=T.g;
    // cadre
    x.fillStyle='#21140c';x.beginPath();x.rect(0,0,500,2000);x.moveTo(10,2000);x.lineTo(10,262);x.arc(250,262,240,Math.PI,0);x.lineTo(490,2000);x.closePath();x.fill('evenodd');
    // couloir du lanceur
    let gr=x.createLinearGradient(458,0,492,0);gr.addColorStop(0,'#0008');gr.addColorStop(.5,'#0003');gr.addColorStop(1,'#0008');x.fillStyle=gr;x.fillRect(459,252,31,1748);
    for(const y of[420,760,1100,1440,1780]){x.fillStyle='#ffd24a66';x.beginPath();x.moveTo(476,y-16);x.lineTo(485,y);x.lineTo(467,y);x.fill()}
    // montées latérales
    for(const[a,b]of[[12,40],[424,453]]){x.fillStyle='#04121d99';x.fillRect(a,795,b-a,540);for(let y=830;y<1320;y+=48){x.strokeStyle='#5fe6ff88';x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(a+6,y+10);x.lineTo((a+b)/2,y);x.lineTo(b-6,y+10);x.stroke()}}
    // massifs rocheux
    const pal=[['#a86a3c','#5b3018','#c98a58','#8a5228','#4a2610'],['#5d6f62','#2b3a33','#7f9484','#4d6054','#22302a']];
    [[HAUT,0],[BAS,1000]].forEach(([Z,o],i)=>{const p=[[56,486+o],[56,345+o],[232,286+o],[408,345+o],[408,486+o]];[...Z].reverse().forEach(l=>{const D=DEPTH[l.id];p.push(at(l,0,1),at(l,D,1),at(l,D,-1),at(l,0,-1))});roche(x,p,pal[i])});
    for(const o of[0,1000])for(const s of[0,1]){const m=q=>s?[464-q[0],q[1]]:q;roche(x,[[10,540],[44,575],[44,640],[10,665]].map(q=>m([q[0],q[1]+o])),pal[o?1:0]);}
    // îlots sous les batteurs du haut
    // rails
    const N=v=>v;rail(x,[[10,2010],[10,1665],[44,1640],[44,1575],[10,1540],[10,665],[44,640],[44,575],[10,540],[10,262]],4);rail(x,g.arc,4);rail(x,[[490,262],[490,2010]],4);rail(x,[[458,2010],[458,1665],[420,1640],[420,1575],[458,1540],[458,665],[420,640],[420,575],[458,540],[458,252]],5);
    [0,1000].forEach(o=>{rail(x,[[56,486+o],[56,345+o],[232,286+o],[408,345+o],[408,486+o]],4)});g.guides.forEach(p=>rail(x,p,6));rail(x,[[42,792],[42,1228]],5);rail(x,[[422,792],[422,1228]],5);
    LA(l=>{const D=DEPTH[l.id];rail(x,[at(l,0,-1),at(l,D,-1),at(l,D,1),at(l,0,1)],3.5)});
    for(let y of[78,78]);[178,223,268,313].forEach(X=>rail(x,[[X,80],[X,114]],8,'#ffc21f'));
    // trous et plaques
    for(const id of['grotte','arbre','roue','temple'])trou(x,HOLE[id][0],HOLE[id][1],15);
    // nid
    {const[X,Y]=HOLE.nid;x.fillStyle='#4a2d12';x.beginPath();x.ellipse(X,Y,24,19,0,0,P2);x.fill();x.lineWidth=2.2;for(let i=0;i<34;i++){const a=i*.63,r=15+i%3*3;x.strokeStyle=['#b98344','#7c5124','#d9a866'][i%3];x.beginPath();x.moveTo(X+Math.cos(a)*r,Y+Math.sin(a)*r*.8);x.lineTo(X+Math.cos(a+.9)*r*1.15,Y+Math.sin(a+.9)*r*.9);x.stroke()}x.fillStyle='#1c0f05';x.beginPath();x.ellipse(X,Y,13,10.5,0,0,P2);x.fill()}
    // aigle
    {const X=88,Y=402;x.save();x.translate(X,Y);x.shadowColor='#000a';x.shadowBlur=6*k;x.shadowOffsetY=4*k;x.fillStyle='#5b3517';x.beginPath();x.moveTo(0,8);x.quadraticCurveTo(-22,-22,-34,4);x.quadraticCurveTo(-16,2,-9,20);x.lineTo(9,20);x.quadraticCurveTo(16,2,34,4);x.quadraticCurveTo(22,-22,0,8);x.fill();x.restore();x.save();x.translate(X,Y);x.fillStyle='#fff';x.beginPath();x.arc(0,0,10,0,P2);x.fill();x.fillStyle='#ffb21f';x.beginPath();x.moveTo(-4,3);x.lineTo(4,3);x.lineTo(0,12);x.fill();x.fillStyle='#111';x.beginPath();x.arc(-4,-1,1.9,0,P2);x.arc(4,-1,1.9,0,P2);x.fill();x.strokeStyle='#4a2a10';x.lineWidth=1.6;x.beginPath();x.moveTo(-7,-5);x.lineTo(-2,-3);x.moveTo(7,-5);x.lineTo(2,-3);x.stroke();x.restore()}
    // temple
    {const[X,Y]=at(L.temple,88,0);x.save();x.translate(X+5,Y-10);x.scale(.92,.92);x.shadowColor='#000a';x.shadowBlur=7*k;x.shadowOffsetY=4*k;x.fillStyle='#e7c983';x.beginPath();x.moveTo(-34,-2);x.lineTo(0,-24);x.lineTo(34,-2);x.fill();x.shadowColor='transparent';x.fillStyle='#b98f45';x.fillRect(-30,-2,60,6);for(const u of[-24,-9,7,20]){x.fillStyle='#f3dca0';x.fillRect(u-2.5,4,6,19);x.fillStyle='#b98f45';x.fillRect(u+1.5,4,2,19)}x.fillStyle='#8a5d12';x.beginPath();x.arc(0,-9,4,0,P2);x.fill();x.restore()}
    // arbre creux
    {const[X,Y]=at(L.arbre,64,0);x.save();x.translate(X+2,Y);x.shadowColor='#000a';x.shadowBlur=8*k;x.shadowOffsetY=4*k;x.fillStyle='#6b4423';x.beginPath();x.moveTo(-15,20);x.lineTo(-11,-12);x.lineTo(13,-12);x.lineTo(18,20);x.fill();for(const[a,b,r,cc]of[[-16,-20,17,'#1f7a3a'],[14,-22,18,'#1f7a3a'],[0,-34,20,'#2f9e4a'],[-4,-20,15,'#48bf5e']]){x.fillStyle=cc;x.beginPath();x.arc(a,b,r,0,P2);x.fill()}x.restore()}
    plaque(x,76,431,'NID','#8a5a1f');plaque(x,...pl(L.temple,77,0),'TEMPLE','#a8791c');plaque(x,...pl(L.roue,30,40),'ROUE','#1f7f6e');plaque(x,...pl(L.grotte,76,0),'GROTTE','#1b5fb8');plaque(x,...pl(L.arbre,34,42),'ARBRE','#237a35');
    for(const s of[10,46,418,454])void s;
    // --- calque du haut : rampes transparentes
    [haut,x]=mk();const RC={liane:['#9a5cff','LIANE'],cascade:['#2aa8ff','CASCADE'],pont:['#ffae3b','PONT']};for(const id in RC){const p=RAMP[id].pts;x.lineJoin='round';x.lineCap='butt';x.save();x.translate(5,9);line(x,p);x.strokeStyle='#0004';x.lineWidth=31;x.stroke();x.restore();line(x,p);x.strokeStyle='#e9f3ff';x.lineWidth=33;x.globalAlpha=.9;x.stroke();x.globalCompositeOperation='destination-out';line(x,p);x.lineWidth=28;x.globalAlpha=1;x.stroke();x.globalCompositeOperation='source-over';line(x,p);x.strokeStyle=RC[id][0];x.globalAlpha=id==='pont'?.2:.3;x.lineWidth=28;x.stroke();x.globalAlpha=.5;x.save();x.translate(-6,-2);line(x,p);x.strokeStyle='#fff';x.lineWidth=2;x.stroke();x.restore();x.globalAlpha=1}
    for(const id in RC){const p=RAMP[id].pts[9];plaque(x,p[0],p[1],RC[id][1],{liane:'#6a2fd0',cascade:'#0f6fc0',pont:'#b56a0a'}[id])}}
  const pl=(l,d,o)=>[l.x+l.dx*d-l.dy*o,l.y+l.dy*d+l.dx*o],LA=f=>[...HAUT,...BAS].forEach(f);
  // ---------- lampes ----------
  const GL={};const halo=col=>{if(GL[col])return GL[col];const e=document.createElement('canvas');e.width=e.height=64;const x=e.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,col);g.addColorStop(.35,col+'99');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,64,64);return GL[col]=e};
  const vis=y=>y>cam-60&&y<cam+VH+60,bl=(h,p)=>Math.floor(time*(h||4)+(p||0))%2===0;
  function rond(x,y,r,col,on,s){if(!vis(y))return;if(on){c.globalCompositeOperation='lighter';c.globalAlpha=.8*on;c.drawImage(halo(col),x-r*2.6,y-r*2.6,r*5.2,r*5.2);c.globalCompositeOperation='source-over';c.globalAlpha=1}c.fillStyle='#f2f4f8';c.beginPath();c.arc(x,y,r+1.8,0,P2);c.fill();c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,P2);c.fill();if(!on){c.fillStyle='#0009';c.fill()}else{c.fillStyle='#ffffff77';c.beginPath();c.ellipse(x-r*.2,y-r*.35,r*.55,r*.35,0,0,P2);c.fill()}if(s){c.fillStyle=on?'#111':'#ddd';c.font='900 '+r*1.25+'px '+F2;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y+.6)}}
  function fleche(x,y,a,col,on){if(!vis(y))return;if(on){c.globalCompositeOperation='lighter';c.globalAlpha=.9*on;c.drawImage(halo(col),x-38,y-38,76,76);c.globalCompositeOperation='source-over';c.globalAlpha=1}c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,-17);c.lineTo(14,1);c.lineTo(6.5,1);c.lineTo(6.5,16);c.lineTo(-6.5,16);c.lineTo(-6.5,1);c.lineTo(-14,1);c.closePath();c.lineJoin='round';c.strokeStyle='#f2f4f8';c.lineWidth=4.5;c.stroke();c.fillStyle=col;c.fill();if(!on){c.fillStyle='#0009';c.fill()}c.restore()}
  const TIR=[];[[HAUT,0,['hautG','hautD'],['#ffe0a0','#ffc83a','#ff5a1f','#b070ff','#3ad0a8']],[BAS,1000,['orbG','orbD'],['#a05cff','#2f9bff','#ff3040','#ff9a1a','#4ade50']]].forEach(([Z,o,E,C])=>{Z.forEach((l,i)=>{const p=at(l,-40,0);TIR.push([l.id,p[0],p[1],Math.atan2(l.dx,-l.dy),C[i]])});TIR.push([E[0],72,520+o,-.32,'#22e0e8'],[E[1],392,520+o,.32,'#22e0e8'])});
  // ---------- pièces mobiles ----------
  function champ(i,P){const b=BUMP[i],h=bumpT[i]>0,r=b.r*(h?1.1:1);if(!vis(b.y))return;const on=h?1:P&&P.rage>0?(bl(8,i)?1:.3):P?P.champ*.22:bl(3,i)?.5:0,col=i<3?['#ff3b4e','#ffc021','#2aa0ff'][i]:['#ff7ac0','#ffe37a','#ff7ac0'][i-3];c.fillStyle='#0006';c.beginPath();c.ellipse(b.x+4,b.y+8,r+3,r+1,0,0,P2);c.fill();if(on){c.globalCompositeOperation='lighter';c.globalAlpha=on*.9;c.drawImage(halo(col),b.x-62,b.y-62,124,124);c.globalCompositeOperation='source-over';c.globalAlpha=1}
    if(i<3){c.fillStyle='#fff';c.beginPath();c.arc(b.x,b.y,r,0,P2);c.fill();const g=c.createRadialGradient(b.x-r*.35,b.y-r*.5,2,b.x,b.y-3,r);g.addColorStop(0,'#fff');g.addColorStop(.25,col);g.addColorStop(1,['#8a0f1e','#a86a00','#0b4f9c'][i]);c.fillStyle=g;c.beginPath();c.arc(b.x,b.y-3,r*.88,0,P2);c.fill();c.fillStyle='#fff';for(const[x,y,q]of[[-.45,-.25,.15],[.35,-.45,.17],[.05,.1,.19],[.52,.2,.12],[-.3,.42,.13]]){c.beginPath();c.ellipse(b.x+x*r,b.y-3+y*r,q*r,q*r*.8,0,0,P2);c.fill()}}
    else{for(let p=0;p<2;p++)for(let j=0;j<8;j++){const a=j*Math.PI/4+p*.39,q=r*(p?.62:1);c.fillStyle=p?'#fff0f8':col;c.strokeStyle='#8a2a6033';c.lineWidth=1;c.beginPath();c.ellipse(b.x+Math.cos(a)*q*.58,b.y+Math.sin(a)*q*.58,q*.48,q*.24,a,0,P2);c.fill();c.stroke()}c.fillStyle='#ffb51f';c.beginPath();c.arc(b.x,b.y,r*.28,0,P2);c.fill()}}
  function volcan(P){const[X,Y]=HOLE.volcan;if(!vis(Y))return;const n=P?P.lave:0;c.save();c.shadowColor='#000a';c.shadowBlur=8*k;c.shadowOffsetY=4*k;let g=c.createRadialGradient(X,Y-6,6,X,Y,44);g.addColorStop(0,'#a8482a');g.addColorStop(1,'#3a160e');c.fillStyle=g;c.beginPath();for(let i=0;i<=20;i++){const a=i/20*P2,r=34+(i%2)*6;c.lineTo(X+Math.cos(a)*r*.95,Y-22+Math.sin(a)*r)}c.fill();c.restore();const hot=erup>0||n>=2&&bl(3);g=c.createRadialGradient(X,Y,2,X,Y,20);g.addColorStop(0,hot?'#fff3b0':'#5a1a08');g.addColorStop(.5,hot?'#ff8a1f':'#300c04');g.addColorStop(1,'#120502');c.fillStyle=g;c.beginPath();c.arc(X,Y,19,0,P2);c.fill();c.strokeStyle='#ff9a3d';c.lineWidth=3;c.stroke();for(let i=0;i<3;i++)rond(X-18+i*18,Y-44,4.5,'#ff6a1f',n>i?1:0);
    if(erup>0&&Math.random()<.5)spark(X,Y-6,Math.random()<.5?'#ff8a1f':'#ffd24a',2);if(erup>0){const a=erup*9,r=3+12*Math.max(0,erup-.5)/1.4;const b={x:X+Math.cos(a)*r,y:Y+Math.sin(a)*r*.8};bille(b,1,true)}}
  const ROUE=['500 K','LUM','BONUS','SAUVE','GROTTE','BILLE'];
  function roue(){const X=362,Y=372,r=34;if(!vis(Y))return;c.save();c.translate(X,Y);c.fillStyle='#0007';c.beginPath();c.arc(3,6,r+4,0,P2);c.fill();c.fillStyle='#ffd24a';c.beginPath();c.arc(0,0,r+3,0,P2);c.fill();c.rotate(roueA);for(let i=0;i<6;i++){c.fillStyle=['#e8323f','#f2a01c','#2a9fe8','#38b25a','#8a4bff','#ff5fae'][i];c.beginPath();c.moveTo(0,0);c.arc(0,0,r,i*P2/6-Math.PI/2-P2/12,(i+1)*P2/6-Math.PI/2-P2/12);c.fill();c.save();c.rotate(i*P2/6);c.fillStyle='#fff';c.font='900 7.4px '+F2;c.textAlign='center';c.textBaseline='middle';c.fillText(ROUE[i],0,-r*.7);c.restore()}c.rotate(-roueA);c.fillStyle='#fff';c.beginPath();c.arc(0,0,5,0,P2);c.fill();c.beginPath();c.moveTo(-6,-r-8);c.lineTo(6,-r-8);c.lineTo(0,-r+4);c.fillStyle='#fff';c.strokeStyle='#111';c.lineWidth=1.5;c.fill();c.stroke();c.restore()}
  function porteT(P){const[X,Y]=at(L.temple,52,0);if(!vis(Y))return;const o=templeO;c.save();c.translate(X,Y);c.rotate(Math.atan2(L.temple.dx,-L.temple.dy));if(o<.98){const w=20*(1-o);for(const s of[-1,1]){const g=c.createLinearGradient(0,-7,0,9);g.addColorStop(0,'#f0cf80');g.addColorStop(1,'#8a5d1a');c.fillStyle=g;c.beginPath();c.roundRect(s>0?20-w:-20,-7,w,15,2);c.fill();c.strokeStyle='#4a2f08';c.lineWidth=1.5;c.stroke()}}c.restore();const n=P?P.templeNeed:2;for(let i=0;i<n;i++){const p=at(L.temple,-4,0);rond(p[0]+(i-(n-1)/2)*11,p[1]+2,3.6,'#ffd23f',P&&(P.templeN>i||T.S.temple)?1:0)}}
  function croc(P){const X=232;if(!vis(1390))return;const o=crocO,s=crocH>0?(Math.random()-.5)*5:0;c.save();c.translate(X+s,1404+(crocH>0?-3:0));c.shadowColor='#000b';c.shadowBlur=9*k;c.shadowOffsetY=5*k;
    if(o>.05){c.fillStyle='#8c1626';c.beginPath();c.ellipse(0,-4,27,34,0,0,P2);c.fill();c.shadowColor='transparent';c.fillStyle='#ff7d92';c.beginPath();c.ellipse(0,8,14,20,0,0,P2);c.fill()}
    const y=-o*52;let g=c.createLinearGradient(0,-70+y,0,26+y);g.addColorStop(0,'#237a2e');g.addColorStop(.5,'#45c455');g.addColorStop(1,'#2a8f38');c.shadowColor='#000b';c.fillStyle=g;c.beginPath();c.moveTo(-34,-62+y);c.bezierCurveTo(-36,-30+y,-30,-10+y,-27,8+y*.6);c.quadraticCurveTo(-26,28+y*.75,0,28+y*.75);c.quadraticCurveTo(26,28+y*.75,27,8+y*.6);c.bezierCurveTo(30,-10+y,36,-30+y,34,-62+y);c.quadraticCurveTo(0,-82+y*.4,-34,-62+y);c.fill();c.shadowColor='transparent';c.strokeStyle='#0f4a1a';c.lineWidth=2;c.stroke();
    c.fillStyle='#fff';for(let i=-3;i<=3;i++){const yy=28+y*.75-Math.abs(i)*1.7;c.beginPath();c.moveTo(i*7.4-3.4,yy-3);c.lineTo(i*7.4+3.4,yy-3);c.lineTo(i*7.4,yy+6);c.fill()}c.fillStyle='#14521f';c.beginPath();c.ellipse(-7,14+y*.72,3,2.4,0,0,P2);c.ellipse(7,14+y*.72,3,2.4,0,0,P2);c.fill();c.fillStyle='#1d6b2a';for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,-36+y*.9+i*14,4,3,0,0,P2);c.fill()}
    for(const e of[-1,1]){c.fillStyle='#2f9e3d';c.beginPath();c.arc(e*19,-60+y*.9,14,0,P2);c.fill();c.stroke();c.fillStyle=crocH>0?'#ff6a5a':'#ffe23a';c.beginPath();c.arc(e*19,-60+y*.9,10,0,P2);c.fill();c.fillStyle='#111';c.beginPath();c.ellipse(e*19,-59+y*.9,2.6,7,0,0,P2);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(e*19-3,-64+y*.9,2.2,0,P2);c.fill()}c.restore();if(P){const n=P.croc.max;for(let i=0;i<n;i++)rond(X+(i-(n-1)/2)*11,1444,3.6,'#ff3040',i<n-P.croc.hp?1:0)}}
  function batteur(f){if(!vis(f.y))return;c.save();c.translate(f.x,f.y);c.rotate(f.a);const s=(dx,dy,w1,w2,col)=>{c.fillStyle=col;c.beginPath();c.arc(dx,dy,w1,Math.PI/2,Math.PI*1.5);c.lineTo(dx+76,dy-w2);c.arc(dx+76,dy,w2,-Math.PI/2,Math.PI/2);c.closePath();c.fill()};c.save();c.rotate(-f.a);c.translate(4,8);c.rotate(f.a);s(0,0,13,9,'#0006');c.restore();s(0,0,13.5,9.5,'#b3125f');s(0,0,12,8,'#ff3f97');s(0,0,8.6,4.8,'#f4f6fb');c.fillStyle='#fff';c.fillRect(2,-4,68,2.2);c.fillStyle='#e0b04a';c.beginPath();c.arc(0,0,5,0,P2);c.fill();c.fillStyle='#fff6d0';c.beginPath();c.arc(-1.5,-1.5,1.8,0,P2);c.fill();c.restore()}
  function sling(i){const p=T.g.slings[i],h=slT[i]>0;if(!vis(p[1][1]))return;c.lineJoin='round';c.save();c.translate(3,6);line(c,p);c.closePath();c.fillStyle='#0006';c.fill();c.restore();line(c,p);c.closePath();c.fillStyle=h?'#fff':'#e0268a';c.fill();c.strokeStyle=h?'#fff':'#ff8ac6';c.lineWidth=6;c.stroke();c.strokeStyle='#fff';c.lineWidth=1.6;c.stroke();const x=(p[0][0]+p[1][0]+p[2][0])/3,y=(p[0][1]+p[1][1]+p[2][1])/3;c.fillStyle='#ffd24a';c.beginPath();for(let j=0;j<10;j++){const a=j*Math.PI/5-1.57,r=j%2?4:9;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.fill();p.forEach(q=>plot(q[0],q[1],6))}
  function plot(x,y,r){if(!vis(y))return;c.fillStyle='#0006';c.beginPath();c.arc(x+2,y+4,r,0,P2);c.fill();c.fillStyle='#ff5fae';c.beginPath();c.arc(x,y,r,0,P2);c.fill();c.fillStyle='#ffe3f1';c.beginPath();c.arc(x-r*.25,y-r*.3,r*.45,0,P2);c.fill()}
  function cible(i,P){const t=T.g.targets[i];if(!vis(t.y))return;const g=i<4?'euca':i<8?'sing':'pont4',on=P&&P[g][i%4],lf=t.x<232,col=i<4?'#ff4fa8':i<8?'#ff9a2a':'#3ac4ff',h=T.S.tgT[i]>0?2:0;c.fillStyle='#0007';c.fillRect(t.x-5+2,t.y-12+4,10,24);c.fillStyle=col;c.beginPath();c.roundRect(t.x-5-(lf?h:-h),t.y-12,10,24,3);c.fill();c.fillStyle='#fff9';c.fillRect(t.x-3-(lf?h:-h),t.y-10,2.5,20);rond(t.x+(lf?21:-21),t.y,8,col,on?1:0,i<4?'EUCA'[i]:'')}
  function tourn(i){const y=i?1440:440;if(!vis(y))return;const s=Math.abs(Math.cos(spinA[i]))*13+1.5;c.fillStyle='#0006';c.fillRect(14,y+6,38,6);c.fillStyle=Math.cos(spinA[i])>0?'#ffc21f':'#e8323f';c.beginPath();c.roundRect(14,y-s/2,38,s,2);c.fill();c.strokeStyle='#dfe8f0';c.lineWidth=2;c.beginPath();c.moveTo(10,y);c.lineTo(56,y);c.stroke()}
  function bille(b,e,nu){const r=BR*(e||1);if(!nu){c.fillStyle='#0007';c.beginPath();c.ellipse(b.x+4,b.y+7,r,r*.9,0,0,P2);c.fill();const t=trail.get(b);if(t)for(let i=1;i<t.length;i++){c.globalAlpha=.15*(1-i/t.length);c.fillStyle='#dff0ff';c.beginPath();c.arc(t[i][0],t[i][1],r*(1-i/t.length*.5),0,P2);c.fill()}c.globalAlpha=1}let g=c.createLinearGradient(b.x,b.y-r,b.x,b.y+r);g.addColorStop(0,'#f7fbff');g.addColorStop(.32,'#b4c4d8');g.addColorStop(.48,'#46566a');g.addColorStop(.56,'#222f36');g.addColorStop(.75,'#6a93a0');g.addColorStop(1,'#d8ecf2');c.fillStyle=g;c.beginPath();c.arc(b.x,b.y,r,0,P2);c.fill();c.strokeStyle='#0a1420aa';c.lineWidth=1;c.stroke();c.fillStyle='#fff';c.beginPath();c.ellipse(b.x-r*.32,b.y-r*.42,r*.28,r*.17,-.5,0,P2);c.fill()}
  // ---------- image ----------
  function cible_cam(){const bs=T.balls.filter(b=>!(b.held>0&&b.hole==='volcan'&&0));let y;if(!bs.length)y=2000;else if(charging||bs.every(b=>b.lane))y=1900;else{const jeu=bs.filter(b=>!b.lane);y=Math.max(...jeu.map(b=>b.y+(b.vy>0?Math.min(70,b.vy*.06):0)))}const mx=2000-VH,hi=Math.max(0,930-VH);if(y<330)return hi*Math.max(0,(y-60)/270);if(y<720)return hi;if(y<1330)return hi+(mx-hi)*((y-720)/610);return mx}
  function draw(){c.setTransform(1,0,0,1,0,0);c.fillStyle='#0b0708';c.fillRect(0,0,cv.width,cv.height);if(!art){hud(null,true);return}if(!fond)decor();
    const sh=()=>shake>0?(Math.random()-.5)*shake*16:0,P=state==='idle'?null:R.P,idle=!P||state==='over',ch=Math.floor(time*8);c.save();c.beginPath();c.rect(0,HUD*k,cv.width,cv.height);c.clip();c.setTransform(k,0,0,k,sh()*k,(HUD-cam+sh())*k);const sy=Math.max(0,cam-10),sl=Math.min(2000-sy,VH+20);const img=i=>c.drawImage(i,0,sy*k,cv.width,sl*k,0,sy,500,sl);img(fond);
    const lit=idle?{}:R.litShots();
    for(let i=0;i<3;i++)rond(GP.TOP[i],97,9,'#ffc400',idle?(ch%3===i?1:0):P.skillOn?(P.skill===i&&bl(7)?1:0):P.koa[i]?1:0,'KOA'[i]);
    TIR.forEach(([id,x,y,a,col],i)=>fleche(x,y,a,col,idle?(ch%14===i?1:0):lit[id]?(bl(5)?1:.15):0));
    for(let i=0;i<12;i++){const a=(-90+i*30)*Math.PI/180,on=idle||promoT>0?((ch+i)%4===0?1:0):i<P.lum?(lumT>0&&i===P.lum-1&&bl(9)?.2:1):0;rond(232+103*Math.cos(a),1672+103*Math.sin(a),6.5,'#ffb400',on);rond(232+103*Math.cos(a),672+103*Math.sin(a),6.5,'#ff8a3a',on)}
    for(let i=0;i<3;i++)rond(190+i*3,1508+i*15,5,'#2f9bff',idle?(ch%3===i?1:0):P.locks>i?1:P.lockLit&&P.locks===i&&bl(5)?1:0);
    [2,4,6,8,10].forEach((m,i)=>rond(176+i*28,1822,8.5,'#ffc400',idle?(ch%5===i?1:0):P.bx>=m?1:0,'×'+m));rond(26,1850,8,'#ff4fa8',idle?bl(2):P.kick?1:0,'R');rond(232,1935,11,'#38d430',idle?bl(2):P.save>0&&(P.save>3||bl(7))?1:0);
    if(allL>0&&bl(9)){c.globalCompositeOperation='lighter';c.globalAlpha=.25*Math.min(1,allL);c.fillStyle='#ffd88a';c.fillRect(0,sy,500,sl);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
    volcan(P);roue();porteT(P);for(let i=0;i<12;i++)cible(i,P);tourn(0);tourn(1);T.g.posts.forEach(p=>{if(p.r===4)plot(p.x,p.y,5.5)});for(let i=0;i<4;i++)sling(i);
    const lb=T.balls.find(b=>b.lane);if(lb)lb.y=1940+charge*26;{const y=(lb?lb.y:1940)+14;c.fillStyle='#ff4fa0';c.beginPath();c.roundRect(465,y,22,7,3);c.fill();c.strokeStyle='#dfe8f0';c.lineWidth=2.4;c.beginPath();for(let i=0;i<=8;i++)c.lineTo(i%2?484:468,y+9+(2000-y-9)*i/8);c.stroke()}
    const sol=T.balls.filter(b=>!b.ramp&&!(b.held>0)),held=T.balls.filter(b=>b.held>0&&!['volcan','croco'].includes(b.hole));held.forEach(b=>bille(b,.86,true));sol.forEach(b=>{if(b.y<1385||b.y>1450||Math.abs(b.x-232)>30||crocO>.5)bille(b)});croc(P);T.F.forEach(batteur);for(let i=0;i<6;i++)champ(i,P);sol.forEach(b=>{if(b.y>=1425&&b.y<=1450&&Math.abs(b.x-232)<=30&&crocO<=.5)bille(b)});img(haut);T.balls.forEach(b=>{if(b.ramp){if(b.ramp.auto){c.save();c.translate(b.x,b.y-10);const w=Math.sin(time*16)*9;c.fillStyle='#5b3517';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-20,-18-w,-36,-4-w);c.quadraticCurveTo(-18,0,-6,12);c.lineTo(6,12);c.quadraticCurveTo(18,0,36,-4-w);c.quadraticCurveTo(20,-18-w,0,0);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(0,-2,8,0,P2);c.fill();c.fillStyle='#ffb21f';c.beginPath();c.moveTo(-3,1);c.lineTo(3,1);c.lineTo(0,8);c.fill();c.restore();bille({x:b.x,y:b.y+10},1,true)}else bille(b,1.1)}});
    c.globalCompositeOperation='lighter';parts.forEach(p=>{c.globalAlpha=1-p.t/p.l;c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r,0,P2);c.fill()});if(flash>0){c.globalAlpha=Math.min(.26,flash*.5);c.fillStyle=flashC;c.fillRect(0,sy,500,sl)}c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';pops.forEach(p=>{c.globalAlpha=Math.min(1,(1-p.t)*2.4);c.font='900 '+Math.round(20*(1+.25*Math.max(0,1-p.t*6)))+'px '+F2;const x=Math.max(50,Math.min(440,p.x)),y=p.y-22-p.t*40;c.lineWidth=5;c.strokeStyle='#0a0f1c';c.strokeText(p.s,x,y);c.fillStyle=p.c;c.fillText(p.s,x,y)});c.globalAlpha=1;
    if(lb&&state==='play'&&R.P.skillOn){const x=438,y=1800,h=130;c.fillStyle='#050a14d0';c.beginPath();c.roundRect(x-3,y-3,16,h+6,8);c.fill();const g=c.createLinearGradient(0,y+h,0,y);g.addColorStop(0,'#38e07a');g.addColorStop(.6,'#ffc21f');g.addColorStop(1,'#ff3b4e');c.fillStyle=g;c.beginPath();c.roundRect(x,y+h*(1-charge),10,Math.max(10,h*charge),5);c.fill()}
    c.restore();
    // billes hors de la vue (multibille)
    if(!idle&&T.balls.length>1){const n=T.balls.filter(b=>!b.lane&&b.y<cam-5).length;if(n){c.setTransform(k,0,0,k,0,0);c.fillStyle='#07131ccc';c.beginPath();c.roundRect(205,HUD+8,90,24,12);c.fill();c.fillStyle='#fff';c.font='800 13px '+F2;c.textAlign='center';c.textBaseline='middle';c.fillText('↑ '+n+' bille'+(n>1?'s':''),250,HUD+21)}}hud(P,idle)}
  const NC=150,NR=26,dm=document.createElement('canvas');dm.width=NC;dm.height=NR;const dx=dm.getContext('2d',{willReadFrequently:true}),dot=document.createElement('canvas');let dk='';
  function hud(P,idle){c.setTransform(k,0,0,k,0,0);c.fillStyle='#140c22';c.fillRect(0,0,500,HUD);c.fillStyle='#ffc21f';c.fillRect(0,HUD-2,500,2);const m=q[0];let a,b='',off=false;if(m){a=m.a;b=m.b||'';off=m.fx==='blink'&&Math.floor(m.t*7)%3===2}else if(idle){const f=Math.floor(time/2.6)%2;a=f?'RECORD':'GRAND PLATEAU';b=f?fmt(store.get('fgBest',0)):'KOALA JUNGLE'}else{a=fmt(shown);b='BILLE '+P.ball+(P.extra?' (+'+P.extra+')':'')+(P.mis&&!P.mb?'   '+Math.ceil(P.mis.t)+' S':P.combo>1?'   COMBO ×'+P.combo:'   BONUS ×'+P.bx)}
    const W=430,H=62,key=a+b+off+k;if(key!==dk){dk=key;dx.clearRect(0,0,NC,NR);dx.fillStyle='#fff';dx.textAlign='center';dx.textBaseline='middle';if(!off){dx.font='900 '+(b?14:17)+'px '+F2;dx.fillText(a,NC/2,b?8.2:13.5,NC-4);if(b){dx.font='700 8.6px '+F2;dx.fillText(b,NC/2,20.4,NC-4)}}dot.width=Math.round(W*k);dot.height=Math.round(H*k);const d=dx.getImageData(0,0,NC,NR).data,x=dot.getContext('2d'),w=dot.width/NC,h=dot.height/NR,r=Math.min(w,h)*.46;for(let j=0;j<NR;j++)for(let i=0;i<NC;i++){const v=d[(j*NC+i)*4+3];x.fillStyle=v>115?'#ffb52e':v>50?'#a8640f':'#23150a';x.beginPath();x.arc((i+.5)*w,(j+.5)*h,r,0,P2);x.fill()}}
    c.fillStyle='#000';c.beginPath();c.roundRect(62,4,434,66,7);c.fill();c.strokeStyle='#ffb52e55';c.lineWidth=1.5;c.stroke();c.drawImage(dot,64,6,W,H);if(!P||idle)return;
    c.textBaseline='middle';c.textAlign='left';c.font='900 14px '+F1;c.fillStyle=promoT>0&&bl(6)?'#fff':'#ffd86b';c.fillText(R.GR[P.grade-1],8,84,132);for(let i=0;i<12;i++){c.fillStyle=i<P.lum?'#ffc21f':'#ffffff26';c.beginPath();c.roundRect(8+i*11,95,9,6,2.5);c.fill()}
    c.fillStyle='#0c2c3a';c.beginPath();c.roundRect(146,74,350,33,7);c.fill();if(P.mis&&!P.mb){c.fillStyle='#38e07a';c.beginPath();c.roundRect(146,103,350*Math.max(0,Math.min(1,P.mis.t/150)),4,2);c.fill()}c.textAlign='center';c.fillStyle='#fff';let t=R.hint()||'Suis les flèches qui clignotent',s=16;c.font='800 '+s+'px '+F1;while(s>11&&c.measureText(t).width>336)c.font='800 '+(--s)+'px '+F1;c.fillText(t,321,89.5,338)}
  // ---------- boucle ----------
  const VIT=.92;
  function loop(t){const dt=Math.min(.034,Math.max(0,(t-last)/1000));last=t;time+=dt;if(state==='play'){if(charging&&T.balls.some(b=>b.lane))charge=Math.min(1,charge+dt*.95);T.tick(dt*VIT);R.tick(dt*VIT);for(const i of[0,1]){spinV[i]+=T.S.spin[i];T.S.spin[i]=0;const o=Math.floor(spinA[i]/Math.PI);spinA[i]+=Math.min(60,spinV[i])*dt;spinV[i]*=Math.pow(.3,dt);if(spinV[i]<.4)spinV[i]=0;if(Math.floor(spinA[i]/Math.PI)>o&&R.P.state==='play'){R.P.score+=1500;sfx.play('pbSpin')}}
      for(const b of T.balls){let l=trail.get(b);if(!l)trail.set(b,l=[]);l.unshift([b.x,b.y]);if(l.length>6)l.pop()}for(const b of trail.keys())if(!T.balls.includes(b))trail.delete(b);
      if(R.P.roueT>0){const reste=R.P.roueT,fin=-roueC*P2/6;roueA=fin+reste*reste*6.5}}
    const tc=cible_cam();cam+=(tc-cam)*(1-Math.pow(.0009,dt));if(Math.abs(tc-cam)<.1)cam=tc;
    crocO+=((T.S.jaw?0:1)-crocO)*Math.min(1,dt*11);templeO+=((T.S.temple?1:0)-templeO)*Math.min(1,dt*8);if(R.P){const d=R.P.score-shown;shown=Math.abs(d)<60?R.P.score:shown+d*Math.min(1,dt*9)}
    if(q.length&&(q[0].t+=dt)>q[0].d*(q.length>2?.55:1))q.shift();const z=v=>Math.max(0,v-dt);shake=z(shake);flash=z(flash);allL=z(allL);crocH=z(crocH);promoT=z(promoT);lumT=z(lumT);if(state==='play')erup=z(erup);bumpT=bumpT.map(z);slT=slT.map(z);
    parts.forEach(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=450*dt});parts=parts.filter(p=>p.t<p.l);pops.forEach(p=>p.t+=dt);pops=pops.filter(p=>p.t<1);mus.tick(R.P&&R.P.mb?2:R.P&&(R.P.mis||R.P.rage>0)?1:0,state==='play',T.balls);draw();raf=requestAnimationFrame(loop)}
  // ---------- commandes ----------
  const ptr=new Map(),zone=$('fgZone');
  function flip(i,on){let n=false;for(const j of[i,i+2]){const f=T.F[j];if(on&&!f.on)n=true;f.on=on}if(n){sfx.play('pbFlip');R.rotate(i?1:-1)}}
  function upd(){const v=[...ptr.values()];flip(0,v.includes(0));const lb=T.balls.some(b=>b.lane)&&R.P.skillOn,r=v.includes(1);if(lb){flip(1,false);if(r&&!charging){charging=true;charge=0}else if(!r&&charging)go()}else{charging=false;charge=0;flip(1,r)}}
  function go(){charging=false;const p=charge;charge=0;const b=T.balls.find(b=>b.lane);if(b){b.y=1940;R.plunge(p)}}
  zone.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();if(state!=='play')return;const r=zone.getBoundingClientRect();ptr.set(e.pointerId,e.clientX<r.left+r.width/2?0:1);upd()});
  ['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>{if(ptr.delete(e.pointerId)&&state==='play')upd()}));
  const K={ArrowLeft:0,q:0,ArrowRight:1,m:1,' ':1};document.addEventListener('keydown',e=>{if(current!=='vFg'||e.repeat||!(e.key in K)||state!=='play')return;e.preventDefault();ptr.set(e.key,K[e.key]);upd()});document.addEventListener('keyup',e=>{if(current==='vFg'&&ptr.delete(e.key)&&state==='play')upd()});
  function begin(){T=GP.create((e,b,x)=>R.event(e,b,x));q=[];pops=[];parts=[];trail.clear();ptr.clear();charge=0;charging=false;shown=0;erup=0;R.start(T);state='play';ov.hidden=true;mus.wake();sfx.play('start')}
  function over(){state='over';const P=R.P,l=store.get('fgTop',[]),s=Math.round(P.score),best=store.get('fgBest',0),d=Date.now();l.push({s,g:P.grade,d});l.sort((a,b)=>b.s-a.s);l.splice(5);store.set('fgTop',l);if(s>best)store.set('fgBest',s);sfx.play(s>best?'win':'lose');$('fgT').textContent=s>best?'Nouveau record !':'Partie terminée';$('fgP').innerHTML='<b>'+fmt(s)+'</b><br>'+R.GR[P.grade-1]+' (grade '+P.grade+' sur 9)<br>'+P.misDone+' mission'+(P.misDone>1?'s':'')+' · '+P.montees+' montée'+(P.montees>1?'s':'')+' en haut';top5(d);$('fgGo').textContent='Rejouer';setTimeout(()=>{if(state==='over')ov.hidden=false},900)}
  function top5(d){$('fgTop').innerHTML=store.get('fgTop',[]).map((e,i)=>'<li'+(e.d===d?' class="new"':'')+'><span>'+(i+1)+'. '+fmt(e.s)+'</span><i>'+R.GR[e.g-1]+'</i></li>').join('')}
  function pause(){ptr.clear();T.F.forEach(f=>f.on=false);charging=false;charge=0;if(state==='play'){state='pause';$('fgT').textContent='En pause';$('fgP').textContent=fmt(R.P.score)+' points';$('fgGo').textContent='Reprendre';top5();ov.hidden=false}}
  $('fgGo').addEventListener('click',()=>{if(!art){$('fgGo').disabled=true;$('fgGo').textContent='Chargement…';charger();return}mus.wake();if(state==='pause'){state='play';ov.hidden=true}else begin()});
  enterHooks.vFg=()=>{size();if(!art){$('fgGo').disabled=true;$('fgGo').textContent='Chargement…';charger()}if(state==='idle')top5();if(raf===null){last=performance.now();raf=requestAnimationFrame(loop)}};leaveHooks.vFg=()=>{pause();mus.sleep();fond=haut=null;if(raf!==null){cancelAnimationFrame(raf);raf=null}};
  document.addEventListener('visibilitychange',()=>{if(current!=='vFg')return;if(document.hidden){pause();mus.sleep()}});addEventListener('resize',()=>{if(current==='vFg')size()});
  if(location.hostname==='localhost')window.__fg={get T(){return T},get R(){return R},begin,ready:()=>!!art,st:()=>state,cam:()=>cam};
})();

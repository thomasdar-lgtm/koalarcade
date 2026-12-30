/* Koala Jungle : physique de la table (sans affichage, testable à part) */
const KJ=(function(){
  const W=500,H=1000,BR=12,G=1000,VMAX=2500;
  const mir=p=>p.map(([x,y])=>[464-x,y]);
  const arc=(cx,cy,r,a0,a1,n)=>{const o=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return o};
  // --- tirs de l'éventail : entrée, direction (vers le haut), demi-largeur
  const lane=(id,x,y,sx,sy,hw)=>{const dx=x-sx,dy=y-sy,l=Math.hypot(dx,dy);return{id,x,y,dx:dx/l,dy:dy/l,hw}};
  const LANES=[lane('liane',96,490,256,852,24),lane('grotte',160,452,250,852,22),lane('croco',232,425,232,852,30),lane('cascade',304,452,214,852,24),lane('arbre',368,490,208,852,23)];
  const L={};LANES.forEach(l=>L[l.id]=l);
  const at=(l,d,s)=>[l.x+l.dx*d-l.dy*s*l.hw,l.y+l.dy*d+l.dx*s*l.hw]; // d profondeur, s=-1 gauche, +1 droite
  const DEPTH={liane:44,grotte:62,croco:72,cascade:44,arbre:46};
  function build(){
    const segs=[],posts=[];const wall=(pts,o)=>{for(let i=0;i<pts.length-1;i++)segs.push(Object.assign({a:pts[i],b:pts[i+1],r:2,e:.35,k:'w'},o||{}))};
    const ARC=arc(250,262,240,180,360,48);
    wall([[10,1010],[10,665],[44,640],[44,575],[10,540],[10,262]]);wall(ARC,{r:1,e:.05});wall([[490,262],[490,1010]],{r:1,e:.1});
    wall([[455,252],[455,540],[420,575],[420,640],[454,665],[454,1010]]);wall([[462,252],[462,1010]],{r:1,e:.1});wall([[455,252],[462,252]]);
    segs.push({a:[458,142],b:[455,252],r:1.5,e:.05,k:'gate',one:[-.999,-.041]});       // sens unique : sortie du lanceur
    segs.push({a:[146,26],b:[178,80],r:3,e:.36,k:'stop'});                              // butoir : actif au lancement et sur l'orbite droite
    // structure centrale : couloirs d'orbite, plancher du haut, façade
    wall([[56,486],[56,345],[232,286],[408,345],[408,486]],{e:.25});
    let prev=[56,486];
    LANES.forEach(l=>{const a=at(l,0,-1),b=at(l,0,1),D=DEPTH[l.id],a2=at(l,D,-1),b2=at(l,D,1);wall([prev,a],{e:.45});posts.push({x:a[0],y:a[1],r:4,e:.55},{x:b[0],y:b[1],r:4,e:.55});wall([a,a2]);wall([b2,b]);segs.push({a:a2,b:b2,r:2,e:.3,k:'back',id:l.id});prev=b});
    wall([prev,[408,486]],{e:.45});posts.push({x:56,y:488,r:4,e:.5},{x:408,y:488,r:4,e:.5});
    // gueule du crocodile (fermée) et cibles
    {const l=L.croco,a=at(l,22,-1),b=at(l,22,1);segs.push({a,b,r:4,e:.5,k:'jaw'})}
    // couloirs du haut K O A
    [178,223,268,313].forEach(x=>wall([[x,78],[x,116]],{r:4,e:.5}));
    // cibles E U C A sur les côtés
    const T=[[46,594],[46,622],[418,594],[418,622]].map(([x,y],i)=>{const s={a:[x,y-12],b:[x,y+12],r:3,e:.45,k:'t',i};segs.push(s);return{x,y}});
    // bas : couloirs, lance-balles
    const guide=[[42,700],[42,792],[130,860]],sl=[[84,720],[84,778],[128,809]];
    [guide,mir(guide)].forEach(g=>wall(g,{r:2.5,e:.2}));posts.push({x:42,y:700,r:4,e:.5},{x:422,y:700,r:4,e:.5});
    [sl,mir(sl)].forEach((s,i)=>{wall([s[0],s[1],s[2]],{r:3,e:.35});segs.push({a:s[0],b:s[2],r:3,e:.5,k:'sling',i});s.forEach(p=>posts.push({x:p[0],y:p[1],r:5,e:.5}))});
    return{segs,posts,targets:T,slings:[sl,mir(sl)],guides:[guide,mir(guide)],arc:ARC}}
  const BUMP=[{x:195,y:180},{x:296,y:180},{x:245,y:232}].map(b=>({...b,r:24}));
  const TOP=[200,245,290];
  // --- rampes : trajet lissé, physique le long du trajet
  function path(P,peak){const p=i=>P[Math.max(0,Math.min(P.length-1,i))],o=[];for(let i=0;i<P.length-1;i++)for(let t=0;t<1;t+=.05){const a=p(i-1),b=p(i),c=p(i+1),d=p(i+2),t2=t*t,t3=t2*t,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3);o.push([f(0),f(1)])}o.push(P[P.length-1]);
    let s=0,top=0;o.forEach((q,i)=>{if(i)s+=Math.hypot(q[0]-o[i-1][0],q[1]-o[i-1][1]);q[2]=s;if(q[1]<o[top][1])top=i});return{pts:o,len:s,top:o[top][2]}}
  const l0=at(L.liane,14,0),l1=[l0[0]+L.liane.dx*50,l0[1]+L.liane.dy*50];
  const rl=[l0,[80,440],[78,385],[84,335],[72,294],[46,290],[29,325],[26,420],[26,540],[40,640],[62,706]];
  const RAMP={liane:path(rl),cascade:path([at(L.cascade,14,0),[317,390],[336,342],[372,308],[412,296],[436,330],[438,420],[438,540],[424,640],[402,706]])};
  const rampAt=(R,s)=>{const P=R.pts;let lo=0,hi=P.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(P[m][2]<=s)lo=m;else hi=m}const a=P[lo],b=P[hi],l=b[2]-a[2]||1,k=(s-a[2])/l;return{x:a[0]+(b[0]-a[0])*k,y:a[1]+(b[1]-a[1])*k,tx:(b[0]-a[0])/l,ty:(b[1]-a[1])/l}};
  const HOLE={grotte:at(L.grotte,40,0),croco:at(L.croco,50,0),arbre:at(L.arbre,26,0)};
  const FL=76,DEG=Math.PI/180;
  const AIM=[[33,470],[96,490],[160,452],[232,425],[304,452],[368,490],[431,470]]; // légère aide à la visée

  function create(emit){
    const g=build(),segs=g.segs,balls=[];
    const F=[{x:140,y:868,rest:30*DEG,up:-24*DEG,s:1},{x:324,y:868,rest:150*DEG,up:204*DEG,s:-1}].map(f=>({...f,a:f.rest,w:0,on:false}));
    const S={jaw:true,grotte:false,arbre:true,kick:true,superSkill:false,bumpT:[0,0,0],slT:[0,0],tgT:[0,0,0,0],spin:0};
    // grille pour ne tester que les murs proches
    const C=40,grid=new Map();segs.forEach(s=>{const m=BR+s.r+4,x0=Math.floor((Math.min(s.a[0],s.b[0])-m)/C),x1=Math.floor((Math.max(s.a[0],s.b[0])+m)/C),y0=Math.floor((Math.min(s.a[1],s.b[1])-m)/C),y1=Math.floor((Math.max(s.a[1],s.b[1])+m)/C);for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const k=x*100+y;(grid.get(k)||grid.set(k,[]).get(k)).push(s)}});
    const add=(x,y,vx,vy,o)=>{const b=Object.assign({x,y,vx:vx||0,vy:vy||0,lane:false,ramp:null,held:0,hole:null,launch:false,orb:null,cool:0,fc:0,still:0,ins:{},id:Math.random()},o||{});balls.push(b);return b};
    const bounce=(b,nx,ny,pen,e,sx,sy)=>{b.x+=nx*pen;b.y+=ny*pen;const rx=b.vx-(sx||0),ry=b.vy-(sy||0),vn=rx*nx+ry*ny;if(vn>=0)return 0;b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;if(vn<-60){const tx=-ny,ty=nx,vt=rx*tx+ry*ty;b.vx-=vt*.02*tx;b.vy-=vt*.02*ty}return-vn};
    const near=(b,a,c)=>{const dx=c[0]-a[0],dy=c[1]-a[1];let t=((b.x-a[0])*dx+(b.y-a[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;const px=a[0]+t*dx,py=a[1]+t*dy,ex=b.x-px,ey=b.y-py,d=Math.hypot(ex,ey)||.001;return{d,nx:ex/d,ny:ey/d,t,px,py}};
    const sens=(b,k,x,y,r,fn)=>{const i=(b.x-x)**2+(b.y-y)**2<r*r;if(i&&!b.ins[k])fn();b.ins[k]=i};
    function hold(b,id,t){b.held=t;b.hole=id;b.x=HOLE[id][0];b.y=HOLE[id][1];b.vx=b.vy=0}
    function eject(b){const l=L[b.hole];b.held=0;b.cool=.7;b.out=.4;const j=(Math.random()-.5)*30;if(l.id==='croco'){b.vx=(Math.random()<.5?-1:1)*(80+Math.random()*16);b.vy=260}else if(l.id==='grotte'){b.vx=22+Math.random()*16;b.vy=300}else{b.vx=-l.dx*300+j;b.vy=-l.dy*300}emit('eject',b,b.hole);b.hole=null}
    function step(b,h){
      if(b.lane)return;if(b.held>0){b.held-=h;if(b.held<=0)eject(b);return}
      if(b.cool>0)b.cool-=h;if(b.fc>0)b.fc-=h;if(b.out>0)b.out-=h;
      if(b.ramp){const R=RAMP[b.ramp.id],q=rampAt(R,b.ramp.s),up=b.ramp.s<R.top;b.ramp.v+=(G*q.ty*(up?1.7:.75)-Math.sign(b.ramp.v)*60)*h;if(!up&&b.ramp.v>620)b.ramp.v=620;if(!up&&b.ramp.v<90)b.ramp.v=90;b.ramp.s+=b.ramp.v*h;
        if(!b.ramp.made&&b.ramp.s>=R.top){b.ramp.made=true;emit('shot',b,b.ramp.id)}
        if(b.ramp.s<=0){const l=L[b.ramp.id],p=at(l,10,0),v=Math.min(500,Math.abs(b.ramp.v));b.x=p[0];b.y=p[1];b.vx=-l.dx*v;b.vy=-l.dy*v;b.ramp=null;b.cool=.25;emit('rampfail',b);return}
        if(b.ramp.s>=R.len){const e=rampAt(R,R.len);b.x=e.x;b.y=e.y;b.vx=e.tx*260;b.vy=Math.max(200,e.ty*300);b.ramp=null;emit('rampend',b);return}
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
        else if(s.k==='back'&&s.id==='grotte'){if(v>120&&b.cool<=0){b.cool=.12;emit('grotteHit',b,v)}}
        else if(s.k==='stop'){b.orb=null;b.launch=false}
        else if(v>260)emit('wall',b,v)}
      for(const p of g.posts){const dx=b.x-p.x,dy=b.y-p.y,d2=dx*dx+dy*dy,R=BR+p.r;if(d2<R*R){const d=Math.sqrt(d2)||.01;bounce(b,dx/d,dy/d,R-d,p.e)}}
      if(b.y<290)BUMP.forEach((u,i)=>{const dx=b.x-u.x,dy=b.y-u.y,d=Math.hypot(dx,dy),R=BR+u.r;if(d<R){bounce(b,dx/d,dy/d,R-d,.4);if(S.bumpT[i]<=0){S.bumpT[i]=.13;b.vx+=dx/d*430;b.vy+=dy/d*430;emit('bumper',b,i)}}});
      if(b.y>780)for(const f of F){const t=[f.x+Math.cos(f.a)*FL,f.y+Math.sin(f.a)*FL],n=near(b,[f.x,f.y],t),R=BR+10-4*n.t;if(n.d<R){const rx=n.px-f.x,ry=n.py-f.y;
          // frappe : la direction dépend de l'endroit touché (près du pivot = tir vers son côté, au bout = tir croisé)
          const left=Math.abs(f.up-f.a)/Math.abs(f.up-f.rest);
          if(f.on&&Math.abs(f.w)>5&&left>.02&&n.ny<.2){if(b.fc>0){b.x+=n.nx*(R-n.d);b.y+=n.ny*(R-n.d);continue}let an=n.t<.2?82+n.t*84:112-66*n.t,best=null,bd=4.2;for(const p of AIM){const q=Math.atan2(b.y-p[1],(p[0]-b.x)*f.s)/DEG,dd=Math.abs(q-an);if(dd<bd){bd=dd;best=q}}
            if(best!==null)an+=(best-an)*.55;an+=(Math.random()-.5)*1.6;const v=1560+430*Math.min(1,n.t*1.3)+Math.min(150,Math.abs(b.vy)*.2);b.vx=Math.cos(an*DEG)*v*f.s;b.vy=-Math.sin(an*DEG)*v;b.x+=n.nx*(R-n.d);b.y+=n.ny*(R-n.d);b.fc=.09;b.sl=0;emit('flip',b);continue}
          if(b.fc>0){b.x+=n.nx*(R-n.d);b.y+=n.ny*(R-n.d);continue}bounce(b,n.nx,n.ny,R-n.d,Math.abs(f.w)>1?.35:.22,-f.w*ry,f.w*rx)}}
      const sp=Math.hypot(b.vx,b.vy);if(sp>VMAX){b.vx*=VMAX/sp;b.vy*=VMAX/sp}
      // entrées de rampe et trous
      if(b.cool<=0){for(const id of['liane','cascade']){const l=L[id],d=(b.x-l.x)*l.dx+(b.y-l.y)*l.dy,s=-(b.x-l.x)*l.dy+(b.y-l.y)*l.dx,v=b.vx*l.dx+b.vy*l.dy;if(d>12&&d<44&&Math.abs(s)<l.hw&&v>80){b.ramp={id,s:Math.max(1,d-14),v:v*.96};emit('rampin',b,id);return}}
        for(const id in HOLE){if(!(id==='croco'?!S.jaw:S[id]))continue;const p=HOLE[id];if((b.x-p[0])**2+(b.y-p[1])**2<196){hold(b,id,1);emit('hole',b,id);return}}}
      // orbites, tourniquet, couloirs
      if(b.x<56&&oy>340&&b.y<=340&&b.vy<0){b.orb='L';emit('shot',b,'orbG')}
      if(b.x>408&&b.x<455&&oy>340&&b.y<=340&&b.vy<0){b.orb='R';emit('shot',b,'orbD')}
      if(b.x<56&&(oy>440)!==(b.y>440)&&b.y>300)S.spin+=Math.min(50,Math.abs(b.vy)/22);
      if(b.y>360&&b.y<900&&b.x<455){b.launch=false;b.orb=null}
      TOP.forEach((x,i)=>sens(b,'k'+i,x,97,14,()=>{if(b.vy>0)emit('top',b,i)}));
      if(b.y>720){if(b.x<42&&oy<=905&&b.y>905)emit('outlane',b,0);if(b.x>422&&b.x<455&&oy<=905&&b.y>905)emit('outlane',b,1);if(oy<=770&&b.y>770){if(b.x>42&&b.x<84)emit('inlane',b,0);if(b.x>380&&b.x<422)emit('inlane',b,1)}}
      if(b.x>455&&b.y>600&&b.vy>=0&&b.y>940){b.lane=true;b.x=476;b.y=940;b.vx=b.vy=0}}
    let acc=0;const HZ=1/1000;
    function tick(dt){acc+=dt;let n=0;while(acc>=HZ&&n<45){acc-=HZ;n++;
        for(const f of F){const tg=f.on?f.up:f.rest,o=f.a,m=(f.on?32:16)*HZ;f.a+=Math.sign(tg-f.a)*Math.min(m,Math.abs(tg-f.a));f.w=(f.a-o)/HZ}
        for(const b of balls)step(b,HZ);
        for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){const a=balls[i],c=balls[j];if(a.lane||c.lane||a.held>0||c.held>0||a.ramp||c.ramp)continue;const dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy);if(d<2*BR&&d>0){const nx=dx/d,ny=dy/d,o=BR-d/2;a.x-=nx*o;a.y-=ny*o;c.x+=nx*o;c.y+=ny*o;const v=((a.vx-c.vx)*nx+(a.vy-c.vy)*ny)*.95;if(v>0){a.vx-=v*nx;a.vy-=v*ny;c.vx+=v*nx;c.vy+=v*ny}}}
        for(let i=balls.length-1;i>=0;i--)if(balls[i].y>1015){const b=balls[i];balls.splice(i,1);emit('drain',b)}}
      if(n>=45)acc=0;
      for(const k of['bumpT','slT','tgT'])S[k]=S[k].map(v=>Math.max(0,v-dt));
      for(const b of balls){const trap=F.some(f=>f.on&&Math.hypot(b.x-f.x,b.y-f.y)<FL+20);if(!b.lane&&!(b.held>0)&&!b.ramp&&!trap&&Math.hypot(b.vx,b.vy)<35){b.still+=dt;if(b.still>1.5){b.still=0;b.vy=-260-Math.random()*150;b.vx=(232-b.x)*1.5+(Math.random()-.5)*200;emit('stuck',b)}}else b.still=0}}
    return{balls,F,S,g,add,hold,tick,launch(b,p){b.lane=false;b.launch=true;b.vx=0;b.vy=-p;emit('launch',b)}}}
  return{W,H,BR,FL,LANES,L,at,DEPTH,BUMP,TOP,RAMP,HOLE,rampAt,create}})();
/* Koala Jungle : règles de la partie (sans affichage) */
function KJRules(out){ // out : say(titre,sous,durée,effet) snd(nom,v) pop(x,y,texte,couleur) fx(type,données)
  const SH=['orbG','liane','croco','cascade','orbD'],SER={orb:['Canopée','orbites'],liane:['Bébés sauvés','rampe Liane'],cascade:['Eucalyptus','rampe Cascade']};
  const NM={orbG:'orbite gauche',liane:'rampe Liane',croco:'crocodile',cascade:'rampe Cascade',orbD:'orbite droite',grotte:'grotte',arbre:'arbre creux'};
  const MIS=[{n:'Cueillette',h:'3 tirs différents allumés',t:45,g:3},{n:'Course de lianes',h:'3 rampes',t:45,g:3},{n:'Orage tropical',h:'20 coups de champignons',t:45,g:20},{n:'Sauvetage',h:'touche 2 fois le tir qui se déplace',t:45,g:2},{n:'Feu de forêt',h:'5 cibles ou coups de crocodile',t:40,g:5},{n:'Nuit des hiboux',h:'3 tirs dans l’ordre',t:50,g:3}];
  const EXP=['croco','orb','liane','cascade','jackpot','missions'],EXN={croco:'3 crocodiles',orb:'2 canopées',liane:'2 sauvetages',cascade:'2 récoltes',jackpot:'Super Jackpot',missions:'3 missions'};
  const R=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  let P,T;
  const seedCroc=n=>({n,hp:n===1?2:Math.min(7,2+n),max:n===1?2:Math.min(7,2+n)});
  function reset(){P={state:'play',score:0,ball:1,extra:0,shown:0,bx:1,sb:0,koa:[0,0,0],skill:0,skillOn:false,superT:0,ser:{orb:{n:0,d:0},liane:{n:0,d:0},cascade:{n:0,d:0}},croc:seedCroc(1),crocD:0,
      hurry:null,ready:new Set(),folieUsed:0,grotteN:0,grotteNeed:1,locks:0,lockLit:false,mb:null,jackV:250000,jack:new Set(),superJ:false,mis:null,misLit:true,misNext:0,misDone:0,misTry:0,exp:new Set(),roiDone:0,
      kick:true,euca:[0,0,0,0],eucaN:0,ebLit:false,ebGiven:0,combo:0,comboT:0,comboMax:0,save:0,bump:0,superB:false,queue:0,qT:0,bonusT:0,replay:false,shots:0,stats:{}}}
  const inPlay=()=>T.balls.filter(b=>!b.lane).length+P.queue;
  function pts(n,b,col){n=Math.round(n);P.score+=n;if(b)out.pop(b.x,b.y,n,col);if(!P.replay&&P.score>=15e6){P.replay=true;P.extra++;out.say('BILLE GRATUITE','15 MILLIONS',2,'blink');out.snd('pbExtra')}}
  function serve(){T.add(476,940,0,0,{lane:true});P.skill=Math.floor(Math.random()*3);P.skillOn=true;T.S.superSkill=false}
  function start(table){T=table;reset();T.S.jaw=true;T.S.grotte=false;T.S.arbre=true;serve();out.say('KOALA JUNGLE','BILLE 1',1.6)}
  function plunge(p){const b=T.balls.find(b=>b.lane);if(!b)return;T.S.superSkill=T.F[0].on&&P.skillOn;if(T.S.superSkill)P.superT=7;T.launch(b,1400+p*470);if(!P.mb)P.save=12;out.snd('pbLaunch')}
  const wantAuto=n=>{P.queue+=n};
  function exploit(k){if(P.exp.has(k))return;P.exp.add(k);out.say('EXPLOIT '+P.exp.size+' SUR 6',EXN[k].toUpperCase(),2,'blink');out.snd('pbJackpot');pts(500000);if(P.exp.size===6)out.say('ROI DE LA JUNGLE','ALLUMÉ À L’ARBRE CREUX',2.4,'blink')}
  function hurry(b){const k=P.hurry?P.hurry.k+1:1;P.hurry={k,v:[0,400,1200,2500,4500][Math.min(4,k)]*1000,min:100000*k,t:0};out.say(k>1?'PRIME ×'+k+' !':'PRIME !','VITE, SUR LE CROCODILE',1.6,'blink');out.snd('pbOrbit')}
  function litShots(){ // tirs allumés -> couleur
    const L={};const set=(k,c)=>{(L[k]=L[k]||[]).push(c)};
    if(P.mb==='miel'){if(P.superJ)set('croco','#ff3b4e');else P.jack.forEach(k=>set(k,'#ffb02e'))}
    else if(P.mb==='folie'){['orbG','liane','cascade','orbD','grotte'].forEach(k=>set(k,P.mbSet.has(k)?'#ff3b4e':'#ffb02e'));set('croco','#ff3b4e')}
    else if(P.mb==='roi'){if(P.roi.hits)P.roi.lit.forEach(k=>set(k,'#ffffff'));else set('croco','#ffffff')}
    if(P.hurry||!T.S.jaw)set('croco','#ff3b4e');
    const m=P.mis;if(m){if(m.i===0||m.i===5&&0)m.lit.forEach(k=>set(k,'#38e07a'));if(m.i===1){set('liane','#38e07a');set('cascade','#38e07a')}if(m.i===2)set('orbD','#38e07a');if(m.i===3||m.i===5)set(m.lit[0],'#38e07a');if(m.i===4)set('croco','#38e07a')}
    if(!P.mb){if(P.lockLit)set('grotte','#35c8ff');const a=arbre();if(a)set('arbre',a[1])}
    if(P.superT>0&&!P.skillOn){set('liane','#ffe14d');set('cascade','#ffe14d');set('croco','#ffe14d')}
    return L}
  function arbre(){if(P.mb)return null;if(P.exp.size===6)return['roi','#ffffff'];if(P.ebLit)return['eb','#ff9a2e'];if(P.ready.size)return['folie','#ff6fd0'];if(P.misLit&&!P.mis)return['mission','#38e07a'];return null}
  function hint(){if(P.state!=='play')return'';if(T.balls.some(b=>b.lane)&&P.skillOn)return'Garde le doigt à droite, lâche pour lancer · vise la lettre '+'KOA'[P.skill];
    if(P.mb==='roi')return P.roi.hits?'Roi de la Jungle : encore '+P.roi.hits+' tirs blancs':'Frappe le crocodile, encore '+P.roi.fin+' coups !';
    if(P.mb==='miel')return P.superJ?'SUPER JACKPOT sur le crocodile !':'Jackpots : '+[...P.jack].map(k=>NM[k]).join(', ');if(P.mb==='folie')return'Folie de la jungle : tous les tirs rapportent';
    if(!T.S.jaw)return'La gueule est ouverte : tire dedans !';if(P.hurry)return'Prime '+(Math.round(P.hurry.v/1000)*1000).toLocaleString('fr-FR')+' : frappe le crocodile !';
    if(P.mis){const m=P.mis,M=MIS[m.i];return M.n+' '+Math.ceil(m.t)+' s : '+(m.i===5||m.i===3?NM[m.lit[0]]:M.h)+' ('+m.n+'/'+M.g+')'}
    const a=arbre();if(a)return{roi:'Arbre creux : lance ROI DE LA JUNGLE !',eb:'Arbre creux : BILLE EN PLUS !',folie:'Arbre creux : lance la Folie, ou complète une autre série avant',mission:'Arbre creux : lance la mission '+MIS[P.misNext].n}[a[0]];
    if(P.lockLit)return'Grotte : verrouille la bille '+(P.locks+1)+' sur 3';return'Cibles E-U-C-A : allument une mission'}
  // --- multibilles
  function mbStart(kind,n){P.mb=kind;P.save=Math.max(P.save,14);P.mbT=0;P.mbTop=0;P.superJ=false;P.hurry=null;wantAuto(n-1);out.fx('flash','#b26bff');out.snd('pbMulti');P.lockLit=false;T.S.grotte=false;
    if(kind==='miel'){P.locks=0;P.jack=new Set(['orbG','liane','cascade','orbD']);P.jackV=250000;out.say('MULTIBILLE !','LA RUÉE VERS LE MIEL',2.4,'blink')}
    if(kind==='folie'){P.mbSet=new Set();P.ready.forEach(k=>(k==='orb'?['orbG','orbD']:[k]).forEach(x=>P.mbSet.add(x)));P.jackV=120000+60000*P.ready.size;P.ready=new Set();out.say('FOLIE DE LA JUNGLE',n+' BILLES',2.4,'blink')}
    if(kind==='roi'){P.save=25;P.roi={hits:8,fin:5,lit:new Set(['orbG','liane','cascade','orbD','grotte'])};out.say('ROI DE LA JUNGLE','8 TIRS BLANCS',2.6,'blink')}}
  function mbEnd(){const k=P.mb;P.mb=null;P.superJ=false;out.say(k==='roi'?'LE ROI RECULE…':'FIN DE LA MULTIBILLE','',1.3);if(k==='roi')P.exp=new Set();P.grotteN=0;P.grotteNeed=Math.min(3,P.grotteNeed+1)}
  function jackpot(b,sup,v){v=Math.round(v);pts(v,b,sup?'#ff5b6e':'#ffd23f');out.say(sup?'SUPER JACKPOT !':'JACKPOT !',v.toLocaleString('fr-FR'),1.6,'blink');out.snd('pbJackpot');out.fx('flash',sup?'#ff3b4e':'#ffd23f');out.fx('shake',sup?.5:.25);if(sup)exploit('jackpot')}
  // --- un tir majeur est réussi
  function major(k,b){P.shots++;P.sb+=5000;P.stats[k]=(P.stats[k]||0)+1;
    P.combo=P.comboT>0?P.combo+1:1;P.comboT=5;P.comboMax=Math.max(P.comboMax,P.combo);if(P.combo>1){const v=25000*Math.min(12,P.combo);pts(v,b,'#35c8ff');if(P.combo>2)out.say('COMBO ×'+P.combo,v.toLocaleString('fr-FR'),1);out.snd('pbOrbit')}else out.snd('pbLane');
    if(P.superT>0&&!P.skillOn){P.superT=0;pts(400000,b,'#ffe14d');out.say('SUPER TIR D’ADRESSE','400 000',1.8,'blink');out.snd('pbJackpot')}
    if(P.mb==='miel'&&P.jack.delete(k)){jackpot(b,false,P.jackV);P.jackV+=50000;if(!P.jack.size){P.superJ=true;out.say('SUPER JACKPOT','SUR LE CROCODILE',1.8,'blink')}}
    else if(P.mb==='folie')jackpot(b,P.mbSet.has(k),P.jackV*(P.mbSet.has(k)?2.5:1));
    else if(P.mb==='roi'&&P.roi.hits&&P.roi.lit.has(k)){P.roi.lit.delete(k);if(!P.roi.lit.size)P.roi.lit=new Set(['orbG','liane','cascade','orbD','grotte']);P.roi.hits--;jackpot(b,false,500000);if(!P.roi.hits)out.say('ACHÈVE LE CROCODILE','5 COUPS',2,'blink')}
    const id=k==='orbG'||k==='orbD'?'orb':k,s=P.ser[id];if(s&&P.mb!=='roi'){s.n++;const need=s.d?4:3;pts(25000*s.n,b,'#fff');
      if(s.n>=need){s.n=0;s.d++;pts(150000*s.d,b,'#ffd23f');out.say(SER[id][0].toUpperCase()+' !','SÉRIE '+s.d+' TERMINÉE',1.6);out.snd('win');if(!P.mb){hurry(b);P.ready.add(id)}if(s.d===2)exploit(id)}
      else if(P.combo<3&&!P.mb&&!P.mis)out.say(SER[id][0],s.n+' SUR '+need,.9)}
    mission(k,b)}
  // --- missions
  function misStart(){const i=P.misNext;P.misLit=false;P.misTry++;P.mis={i,n:0,t:MIS[i].t,lit:shuf(['orbG','liane','cascade','orbD','croco']),mv:0};if(i===0)P.mis.lit=['orbG','liane','cascade','orbD'];if(i===5)P.mis.lit=P.mis.lit.slice(0,3);out.say(MIS[i].n.toUpperCase(),MIS[i].h.toUpperCase(),2.4);out.snd('start')}
  function misGo(b,n){const m=P.mis;m.n+=n||1;pts(40000,b,'#38e07a');out.snd('pbTarget');if(m.n>=MIS[m.i].g){P.mis=null;P.misDone++;P.misNext=(P.misNext+1)%6;const v=400000+150000*P.misDone;pts(v,b,'#38e07a');out.say('MISSION RÉUSSIE !',v.toLocaleString('fr-FR'),2,'blink');out.snd('pbJackpot');out.fx('flash','#38e07a');if(P.misDone===3)exploit('missions');return true}}
  function mission(k,b){const m=P.mis;if(!m)return;if(m.i===0&&m.lit.includes(k)){m.lit=m.lit.filter(x=>x!==k);misGo(b)}else if(m.i===1&&(k==='liane'||k==='cascade'))misGo(b);else if(m.i===2&&k!=='bumper'&&k!=='croco')misGo(b,3);else if(m.i===2&&k==='bumper')misGo(b);
    else if(m.i===3&&m.lit[0]===k){if(!misGo(b)){m.lit.push(m.lit.shift());m.mv=0}}else if(m.i===4&&(k==='croco'||k==='target'))misGo(b);else if(m.i===5&&m.lit[0]===k){m.lit.shift();misGo(b)}}
  // --- crocodile
  function crocHit(b){out.fx('croc');out.fx('shake',.12);out.snd('pbKick');
    if(P.mb==='miel'&&P.superJ){P.superJ=false;P.jack=new Set(['orbG','liane','cascade','orbD']);jackpot(b,true,P.jackV*4);return}
    if(P.mb==='folie'){jackpot(b,false,P.jackV)}
    if(P.mb==='roi'){if(!P.roi.hits){P.roi.fin--;pts(1000000,b,'#fff');if(P.roi.fin<=0){P.roiDone++;P.exp=new Set();P.mb='folie';P.mbSet=new Set(SH);P.jackV=500000;pts(15e6);out.say('TU ES LE ROI !','15 000 000',4,'blink');out.snd('pbJackpot');out.fx('flash','#ffffff')}else out.say('ENCORE '+P.roi.fin,'',.8)}return}
    if(P.superT>0&&!P.skillOn){P.superT=0;pts(400000,b,'#ffe14d');out.say('SUPER TIR D’ADRESSE','400 000',1.8,'blink')}
    if(P.hurry){const v=P.hurry.v;P.hurry=null;pts(v,b,'#ff5b6e');out.say('PRIME ENCAISSÉE',Math.round(v).toLocaleString('fr-FR'),1.8,'blink');out.snd('pbJackpot');out.fx('flash','#ff3b4e')}
    mission('croco',b);const c=P.croc;c.hp--;pts(20000*c.n,b,'#7dff9a');
    if(c.hp<=0){T.S.jaw=false;out.say('GUEULE OUVERTE !','TIRE DEDANS',1.8,'blink');out.snd('pbMulti')}else if(!P.mis&&!P.mb)out.say('CROCODILE '+c.n,'ENCORE '+c.hp+(c.hp>1?' COUPS':' COUP'),.9)}
  const EV={
    shot(b,k){major(k,b)},
    jaw(b){crocHit(b)},
    hole(b,k){out.snd('pbSaucer');
      if(k==='croco'){const c=P.croc;T.S.jaw=true;b.held=1.6;P.crocD++;pts(300000*c.n,b,'#7dff9a');out.say('CROCODILE '+c.n+' VAINCU !',(300000*c.n).toLocaleString('fr-FR'),2.2,'blink');out.snd('pbJackpot');out.fx('flash','#38e07a');out.fx('shake',.5);P.croc=seedCroc(c.n%6+1);
        if(!P.mb)P.ready.add('croco');if(P.crocD===2&&P.ebGiven<3){P.ebLit=true;P.ebGiven++;out.say('BILLE EN PLUS','ALLUMÉE À L’ARBRE',1.8)}if(P.crocD===3)exploit('croco');major2(b,'croco');return}
      if(k==='grotte'){b.held=1.2;pts(75000,b,'#35c8ff');P.locks++;if(P.locks>=3){T.S.grotte=false;b.held=2.2;mbStart('miel',3)}else{out.say('BILLE '+P.locks+' VERROUILLÉE','ENCORE '+(3-P.locks),1.8);out.snd('pbLane')}return}
      const a=arbre();b.held=1.5;pts(15000,b,'#ffcf7a');
      if(!a){const g=P.mb?0:Math.floor(Math.random()*5);if(g===0){pts(100000,b,'#ffcf7a');out.say('SURPRISE','100 000',1.3)}else if(g===1){P.bx=Math.min(10,P.bx+2);out.say('SURPRISE','BONUS ×'+P.bx,1.3)}else if(g===2&&!P.kick){P.kick=true;out.say('SURPRISE','RENVOI ALLUMÉ',1.3)}else if(g===3&&!P.lockLit){litLock();}else{P.misLit=true;out.say('SURPRISE','MISSION ALLUMÉE',1.3)}return}
      if(a[0]==='roi'){b.held=2.4;P.mis=null;mbStart('roi',4)}else if(a[0]==='eb'){P.ebLit=false;P.extra++;out.say('BILLE EN PLUS !','',2,'blink');out.snd('pbExtra')}
      else if(a[0]==='folie'){b.held=2.2;mbStart('folie',Math.min(4,1+P.ready.size))}else misStart()},
    grotteHit(b){if(P.mb){if(P.mb==='folie'||P.mb==='roi')major('grotte',b);return}pts(10000,b,'#35c8ff');P.grotteN++;out.snd('pbTarget');if(P.grotteN>=P.grotteNeed)litLock();else out.say('GROTTE','ENCORE '+(P.grotteNeed-P.grotteN),.9)},
    bumper(b,i){P.bump++;P.sb+=500;pts(P.superB?15000:2500,null);out.fx('bump',i);out.snd('pbBump',i);if(P.bump>=60&&!P.superB){P.superB=true;out.say('SUPER CHAMPIGNONS','15 000 PAR COUP',1.8,'blink')}mission('bumper',b)},
    sling(b,i){pts(500);out.snd('pbSling');out.fx('sling',i)},
    target(b,i){pts(5000,b,'#ff6fd0');out.snd('pbTarget');mission('target',b);if(!P.euca[i]){P.euca[i]=1;if(P.euca.every(Boolean)){P.euca=[0,0,0,0];P.eucaN++;P.kick=true;P.misLit=true;pts(75000,b,'#ff6fd0');out.say('E-U-C-A',P.mis?'RENVOI ALLUMÉ':'MISSION ET RENVOI',1.6);out.snd('win')}}},
    top(b,i){if(P.skillOn&&b.launch!==undefined&&P.skillOn){P.skillOn=false;if(i===P.skill){pts(150000,b,'#ffe14d');P.bx=Math.min(10,P.bx+1);out.say('TIR D’ADRESSE','150 000',1.6,'blink');out.snd('pbJackpot')}}
      out.snd('pbLane');pts(2500);if(!P.koa[i]){P.koa[i]=1;if(P.koa.every(Boolean)){P.koa=[0,0,0];P.bx=Math.min(10,P.bx+1);pts(50000,b,'#ffe14d');out.say('K-O-A','BONUS ×'+P.bx,1.4);out.snd('win')}}},
    inlane(b){P.skillOn=false;pts(1000)},
    outlane(b,i){if(i===0&&P.kick){P.kick=false;b.x=26;b.y=900;b.vx=0;b.vy=-960;out.say('RENVOI !','',1);out.snd('pbKick');out.fx('shake',.2)}},
    rampin(){out.snd('pbSpin')},rampend(){out.snd('pbWall',.1)},rampfail(){},
    eject(b){out.snd('pbKick')},wall(b,v){out.snd('pbWall',v/5000)},flip(){},launch(){},
    stuck(){out.say('SECOUSSE','',.7);out.fx('shake',.2)},
    drain(b){P.skillOn=false;if(P.save>0){P.queue++;if(!P.mb){P.save=0;out.say('BILLE SAUVÉE','',1.3,'blink');out.snd('pbSave')}return}
      const n=inPlay();if(P.mb&&n===1)mbEnd();if(n===0){P.mb=null;endBall()}}};
  function major2(b,k){if(P.mb==='folie')jackpot(b,true,P.jackV*3)}
  function litLock(){P.lockLit=true;T.S.grotte=true;out.say('GROTTE OUVERTE','VERROUILLE 3 BILLES',1.6);out.snd('win')}
  function endBall(){P.state='bonus';P.bonusT=0;P.hurry=null;if(P.mis)P.mis.t=Math.max(P.mis.t,20);out.snd('pbDrain');out.fx('shake',.3);P.bonus=P.sb;out.fx('clear');out.say('BONUS '+P.bonus.toLocaleString('fr-FR'),'×'+P.bx+' = '+(P.bonus*P.bx).toLocaleString('fr-FR'),2.4)}
  function nextBall(){pts(P.bonus*P.bx);P.sb=0;P.bx=1;P.koa=[0,0,0];P.superB=false;P.bump=0;P.combo=0;P.comboT=0;P.kick=P.kick||P.ball===1;
    if(P.extra>0){P.extra--;out.say('REJOUE !','BILLE '+P.ball,1.6,'blink');out.snd('pbExtra')}else{if(P.ball>=3){P.state='over';out.fx('over');return}P.ball++;out.say('BILLE '+P.ball,'',1.4)}P.state='play';P.save=0;serve()}
  function tick(dt){if(!P||P.state==='over')return;if(P.state==='bonus'){P.bonusT+=dt;if(P.bonusT>2.6)nextBall();return}
    const live=T.balls.some(b=>!b.lane&&!(b.held>0));if(live){P.save=Math.max(0,P.save-dt);P.comboT=Math.max(0,P.comboT-dt);if(!P.comboT)P.combo=0;P.superT=Math.max(0,P.superT-dt);
      if(P.hurry){P.hurry.t+=dt;P.hurry.v-=(P.hurry.v-P.hurry.min)*dt*.09+4000*dt;if(P.hurry.t>22||P.hurry.v<=P.hurry.min){P.hurry=null;out.say('PRIME PERDUE','',1)}}
      const m=P.mis;if(m){m.t-=dt;if(m.i===3){m.mv+=dt;if(m.mv>6){m.mv=0;m.lit.push(m.lit.shift())}}if(m.t<=0){P.mis=null;P.misNext=(P.misNext+1)%6;out.say('TEMPS ÉCOULÉ',MIS[m.i].n.toUpperCase(),1.4);out.snd('error')}}}
    if(P.queue>0&&!T.balls.some(b=>b.lane||b.launch&&b.x>455)){P.qT+=dt;if(P.qT>.6){P.qT=0;P.queue--;const b=T.add(476,940,0,0,{lane:true});T.S.superSkill=false;T.launch(b,1420+Math.random()*430);out.snd('pbLaunch')}}}
  function rotate(d){if(!P||P.state!=='play')return;if(P.skillOn&&T.balls.some(b=>b.lane||b.launch))P.skill=(P.skill+(d>0?1:2))%3;else{const k=P.koa;P.koa=d>0?[k[2],k[0],k[1]]:[k[1],k[2],k[0]]}}
  return{get P(){return P},start,tick,plunge,rotate,hint,litShots,arbre,MIS,EXP,EXN,event:(e,b,x)=>{if(P&&P.state==='play'&&EV[e])EV[e](b,x)},mbStart,misStart}}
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

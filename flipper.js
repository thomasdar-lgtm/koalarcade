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
/* Koala Jungle : emplacement des lampes, partagé par le jeu et par le rendu Blender */
const KJLamps=(function(KJ){const L=KJ.L,at=KJ.at,o=[],add=(id,x,y,r,c,s,t,a)=>o.push({id,x:+x.toFixed(1),y:+y.toFixed(1),r,c,s:s||'o',t:t||'',a:a||0});
  KJ.TOP.forEach((x,i)=>add('koa'+i,x,99,10,'#ffc400','o','KOA'[i]));
  const ar=(id,l,d,c)=>{const p=at(l,d,0);add('t_'+id,p[0],p[1],13,c,'a','',Math.atan2(l.dx,-l.dy))};
  add('t_orbG',74,520,13,'#00d8b8','a','',-.32);add('t_orbD',390,520,13,'#00d8b8','a','',.32);
  ar('liane',L.liane,-40,'#9a4dff');ar('grotte',L.grotte,-38,'#1f8fff');add('t_croco',232,468,15,'#ff2030','a');ar('cascade',L.cascade,-38,'#ff8a00');ar('arbre',L.arbre,-40,'#38d430');
  for(let i=0;i<3;i++){add('lock'+i,186+i*3,512+i*15,6,'#1f8fff');}
  const E=[[62,600],[62,632],[402,600],[402,632]];E.forEach(([x,y],i)=>add('euca'+i,x+(i<2?6:-6),y,10,'#ff3fa8','o','EUCA'[i]));
  for(let i=0;i<12;i++){const a=(-90+i*30)*Math.PI/180;add('lum'+i,232+103*Math.cos(a),672+103*Math.sin(a),9,'#ffb400','o','')}
  [2,4,6,8,10].forEach((m,i)=>add('bx'+i,176+i*28,822-Math.abs(i-2)*-0,9.5,'#ffc400','o','x'+m));
  add('kick',27,850,9,'#ff3fa8','o','R');add('save',232,935,12,'#38d430','o','');
  return o})(typeof module!=='undefined'?require('./core.js'):KJ);
const FJ_ART={"W": 1000, "H": 1740, "S": 1.2, "m": [[0.14, 0.0, 0.0, -34.9999962], [0.0, -0.0650707, 0.0473242, 34.1621246], [0.0, -0.0117752, -0.0161909, 46.8271217], [0.0, -0.0117634, -0.0161747, 46.980217]], "z0": 33.9446907043457, "z1": 46.63938903808594, "sp": {"croc1": [370, 440, 200, 310, 0, 0, 240, 372], "croc2": [370, 440, 200, 310, 242, 0, 240, 372], "croc3": [370, 440, 200, 310, 484, 0, 240, 372], "hit": [370, 480, 200, 270, 726, 0, 240, 324], "flip0": [230, 1300, 460, 210, 0, 374, 552, 252], "flip1": [230, 1300, 460, 210, 0, 628, 552, 252], "flip2": [230, 1300, 460, 210, 0, 882, 552, 252], "flip3": [230, 1300, 460, 210, 0, 1136, 552, 252], "flip4": [230, 1300, 460, 210, 0, 1390, 552, 252], "flip5": [230, 1300, 460, 210, 0, 1644, 552, 252], "flip6": [230, 1300, 460, 210, 0, 1898, 552, 252], "plun0": [910, 1470, 70, 170, 554, 1898, 84, 204], "plun1": [910, 1470, 70, 170, 640, 1898, 84, 204], "plun2": [910, 1470, 70, 170, 726, 1898, 84, 204], "plun3": [910, 1470, 70, 170, 812, 1898, 84, 204], "plun4": [910, 1470, 70, 170, 898, 1898, 84, 204], "plun5": [910, 1470, 70, 170, 0, 2152, 84, 204], "spin0": [90, 710, 90, 90, 86, 2152, 108, 108], "spin1": [90, 710, 90, 90, 196, 2152, 108, 108], "spin2": [90, 710, 90, 90, 306, 2152, 108, 108], "spin3": [90, 710, 90, 90, 416, 2152, 108, 108], "spin4": [90, 710, 90, 90, 526, 2152, 108, 108], "spin5": [90, 710, 90, 90, 636, 2152, 108, 108], "spin6": [90, 710, 90, 90, 746, 2152, 108, 108], "spin7": [90, 710, 90, 90, 856, 2152, 108, 108]}};
/* Koala Jungle : règles de la partie (sans affichage) */
function KJRules(out){ // out : say(titre,sous,durée,effet) snd(nom,v) pop(x,y,texte,couleur) fx(type,données)
  const SH=['orbG','liane','croco','cascade','orbD'],SER={orb:['Canopée','orbites'],liane:['Bébés sauvés','rampe Liane'],cascade:['Eucalyptus','rampe Cascade']};
  const NM={orbG:'orbite gauche',liane:'rampe Liane',croco:'crocodile',cascade:'rampe Cascade',orbD:'orbite droite',grotte:'grotte',arbre:'arbre creux'};
  // missions : [nom, temps, lumières gagnées, étapes : [quoi, combien, consigne]]
  const MIS=[[['Premiers pas',80,4,[['bumper',8,'Fais sonner les champignons']]],['Cueillette',80,5,[['cascade',2,'Monte la rampe Cascade']]],['Le petit perdu',80,5,[['liane',2,'Monte la rampe Liane']]],['Réveille-croco',80,5,[['croco',3,'Frappe le crocodile']]]],
    [['Tour du domaine',90,6,[['orb',2,'Passe par une orbite'],['arbre',1,'Fais ton rapport à l’arbre creux']]],['Orage tropical',90,6,[['bumper',15,'Fais sonner les champignons'],['ramp',1,'Mets-toi à l’abri : une rampe']]],['Contrebandiers',90,6,[['target',3,'Fouille les cibles E-U-C-A'],['grotte',1,'Leur cachette : la grotte']]],['Course de lianes',90,6,[['ramp',3,'Monte les rampes, sans traîner']]]],
    [['Feu de forêt',100,8,[['orb',2,'Donne l’alerte par les orbites'],['cascade',2,'De l’eau ! Rampe Cascade']]],['Nuit des hiboux',100,8,[['orbG',1,'Orbite gauche, sans bruit'],['croco',2,'Assomme le crocodile'],['orbD',1,'File par l’orbite droite']]],['Grande expédition',110,9,[['liane',1,'Rampe Liane'],['cascade',1,'Rampe Cascade'],['orb',1,'Une orbite'],['grotte',1,'La grotte']]],['Roi des crocos',110,9,[['croco',4,'Frappe le crocodile'],['gueule',1,'Tire dans sa gueule ouverte']]]]];
  const GR=['Bébé koala','Grimpeur','Éclaireur','Pisteur','Garde forestier','Chef de clan','Gardien','Légende','Roi de la Jungle'],LUM=12;
  const tier=()=>P.grade<3?0:P.grade<6?1:2,offre=()=>MIS[tier()][P.offer%4];
  const LITS={orb:['orbG','orbD'],ramp:['liane','cascade'],gueule:['croco'],bumper:['orbD']};
  const R=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  let P,T;
  const seedCroc=n=>({n,hp:n===1?2:Math.min(7,2+n),max:n===1?2:Math.min(7,2+n)});
  function reset(){P={state:'play',score:0,ball:1,extra:0,shown:0,bx:1,sb:0,koa:[0,0,0],skill:0,skillOn:false,superT:0,ser:{orb:{n:0,d:0},liane:{n:0,d:0},cascade:{n:0,d:0}},croc:seedCroc(1),crocD:0,
      hurry:null,ready:new Set(),folieUsed:0,grotteN:0,grotteNeed:1,locks:0,lockLit:false,mb:null,jackV:250000,jack:new Set(),superJ:false,mis:null,offer:Math.floor(Math.random()*4),misDone:0,grade:1,lum:0,champ:0,roiLit:false,roiDone:0,
      kick:true,euca:[0,0,0,0],eucaN:0,ebLit:false,ebGiven:0,combo:0,comboT:0,comboMax:0,save:0,bump:0,queue:0,qT:0,bonusT:0,replay:false,shots:0,stats:{}}}
  const inPlay=()=>T.balls.filter(b=>!b.lane).length+P.queue;
  function pts(n,b,col){n=Math.round(n);P.score+=n;if(b)out.pop(b.x,b.y,n,col);if(!P.replay&&P.score>=15e6){P.replay=true;P.extra++;out.say('BILLE GRATUITE','15 MILLIONS',2,'blink');out.snd('pbExtra')}}
  function serve(){T.add(476,940,0,0,{lane:true});P.skill=Math.floor(Math.random()*3);P.skillOn=true;T.S.superSkill=false}
  function start(table){T=table;reset();T.S.jaw=true;T.S.grotte=false;T.S.arbre=true;serve();out.say('KOALA JUNGLE','BILLE 1',1.6)}
  function plunge(p){const b=T.balls.find(b=>b.lane);if(!b)return;T.S.superSkill=T.F[0].on&&P.skillOn;if(T.S.superSkill)P.superT=7;T.launch(b,1400+p*470);if(!P.mb)P.save=12;out.snd('pbLaunch')}
  const wantAuto=n=>{P.queue+=n};
  // lumières de grade : 12 pour être promu
  function lum(n){if(P.grade>=9)return;P.lum+=n;out.fx('lum');if(P.lum>=LUM){P.lum=Math.min(LUM-1,P.lum-LUM);P.grade++;P.offer=Math.floor(Math.random()*4);out.say('PROMOTION !',GR[P.grade-1].toUpperCase(),3,'blink');out.snd('pbMulti');out.fx('promo');out.fx('flash','#ffd23f');pts(250000*P.grade);if(P.grade===9){P.lum=LUM;P.roiLit=true;out.say('COMBAT FINAL','ALLUMÉ À L’ARBRE CREUX',2.6,'blink')}}}
  function hurry(b){const k=P.hurry?P.hurry.k+1:1;P.hurry={k,v:[0,400,1200,2500,4500][Math.min(4,k)]*1000,min:100000*k,t:0};out.say(k>1?'PRIME ×'+k+' !':'PRIME !','VITE, SUR LE CROCODILE',1.6,'blink');out.snd('pbOrbit')}
  function litShots(){ // tirs allumés -> couleur
    const L={};const set=(k,c)=>{(L[k]=L[k]||[]).push(c)};
    if(P.mb==='miel'){if(P.superJ)set('croco','#ff3b4e');else P.jack.forEach(k=>set(k,'#ffb02e'))}
    else if(P.mb==='folie'){['orbG','liane','cascade','orbD','grotte'].forEach(k=>set(k,P.mbSet.has(k)?'#ff3b4e':'#ffb02e'));set('croco','#ff3b4e')}
    else if(P.mb==='roi'){if(P.roi.hits)P.roi.lit.forEach(k=>set(k,'#ffffff'));else set('croco','#ffffff')}
    if(P.hurry||!T.S.jaw)set('croco','#ff3b4e');
    const m=P.mis;if(m){const k=m.st[m.e][0];(LITS[k]||[k]).forEach(x=>set(x,'#38e07a'))}
    if(!P.mb){if(P.lockLit)set('grotte','#35c8ff');const a=arbre();if(a)set('arbre',a[1])}
    if(P.superT>0&&!P.skillOn){set('liane','#ffe14d');set('cascade','#ffe14d');set('croco','#ffe14d')}
    return L}
  function arbre(){if(P.mb)return null;if(P.roiLit)return['roi','#ffffff'];if(P.ebLit)return['eb','#ff9a2e'];if(P.ready.size)return['folie','#ff6fd0'];if(!P.mis)return['mission','#38e07a'];return null}
  function hint(){if(P.state!=='play')return'';if(T.balls.some(b=>b.lane)&&P.skillOn)return'Garde le doigt à droite, lâche pour lancer · vise la lettre '+'KOA'[P.skill];
    if(P.mb==='roi')return P.roi.hits?'Roi de la Jungle : encore '+P.roi.hits+' tirs blancs':'Frappe le crocodile, encore '+P.roi.fin+' coups !';
    if(P.mb==='miel')return P.superJ?'SUPER JACKPOT sur le crocodile !':'Jackpots : '+[...P.jack].map(k=>NM[k]).join(', ');if(P.mb==='folie')return'Folie de la jungle : tous les tirs rapportent';
    if(!T.S.jaw)return'La gueule est ouverte : tire dedans !';    if(P.mis){const m=P.mis,e=m.st[m.e];return e[2]+(e[1]>1?' ('+m.n+'/'+e[1]+')':'')}
    if(P.hurry)return'Prime sur le crocodile !';const a=arbre();if(a)return{roi:'Arbre creux : lance le combat final !',eb:'Arbre creux : BILLE EN PLUS !',folie:'Arbre creux : lance la Folie de la jungle',mission:'Arbre creux : accepte la mission « '+offre()[0]+' »'}[a[0]];return''}
  // --- multibilles
  function mbStart(kind,n){P.mb=kind;P.save=Math.max(P.save,14);P.mbT=0;P.mbTop=0;P.superJ=false;P.hurry=null;wantAuto(n-1);out.fx('flash','#b26bff');out.snd('pbMulti');P.lockLit=false;T.S.grotte=false;
    if(kind==='miel'){P.locks=0;P.jack=new Set(['orbG','liane','cascade','orbD']);P.jackV=250000;out.say('MULTIBILLE !','LA RUÉE VERS LE MIEL',2.4,'blink')}
    if(kind==='folie'){P.mbSet=new Set();P.ready.forEach(k=>(k==='orb'?['orbG','orbD']:[k]).forEach(x=>P.mbSet.add(x)));P.jackV=120000+60000*P.ready.size;P.ready=new Set();out.say('FOLIE DE LA JUNGLE',n+' BILLES',2.4,'blink')}
    if(kind==='roi'){P.save=25;P.roi={hits:8,fin:5,lit:new Set(['orbG','liane','cascade','orbD','grotte'])};out.say('ROI DE LA JUNGLE','8 TIRS BLANCS',2.6,'blink')}}
  function mbEnd(){const k=P.mb;P.mb=null;P.superJ=false;out.say(k==='roi'?'LE ROI RECULE…':'FIN DE LA MULTIBILLE','',1.3);P.grotteN=0;P.grotteNeed=Math.min(3,P.grotteNeed+1)}
  function jackpot(b,sup,v){v=Math.round(v);pts(v,b,sup?'#ff5b6e':'#ffd23f');out.say(sup?'SUPER JACKPOT !':'JACKPOT !',v.toLocaleString('fr-FR'),1.6,'blink');out.snd('pbJackpot');out.fx('flash',sup?'#ff3b4e':'#ffd23f');out.fx('shake',sup?.5:.25);if(sup)lum(2)}
  // --- un tir majeur est réussi
  function major(k,b){P.shots++;P.sb+=5000;P.stats[k]=(P.stats[k]||0)+1;
    P.combo=P.comboT>0?P.combo+1:1;P.comboT=5;P.comboMax=Math.max(P.comboMax,P.combo);if(P.combo>1){const v=25000*Math.min(12,P.combo);pts(v,b,'#35c8ff');if(P.combo>2)out.say('COMBO ×'+P.combo,v.toLocaleString('fr-FR'),1);out.snd('pbOrbit')}else out.snd('pbLane');
    if(P.superT>0&&!P.skillOn){P.superT=0;pts(400000,b,'#ffe14d');out.say('SUPER TIR D’ADRESSE','400 000',1.8,'blink');out.snd('pbJackpot')}
    if(P.mb==='miel'&&P.jack.delete(k)){jackpot(b,false,P.jackV);P.jackV+=50000;if(!P.jack.size){P.superJ=true;out.say('SUPER JACKPOT','SUR LE CROCODILE',1.8,'blink')}}
    else if(P.mb==='folie')jackpot(b,P.mbSet.has(k),P.jackV*(P.mbSet.has(k)?2.5:1));
    else if(P.mb==='roi'&&P.roi.hits&&P.roi.lit.has(k)){P.roi.lit.delete(k);if(!P.roi.lit.size)P.roi.lit=new Set(['orbG','liane','cascade','orbD','grotte']);P.roi.hits--;jackpot(b,false,500000);if(!P.roi.hits)out.say('ACHÈVE LE CROCODILE','5 COUPS',2,'blink')}
    const id=k==='orbG'||k==='orbD'?'orb':k,s=P.ser[id];if(s&&P.mb!=='roi'){s.n++;const need=s.d?4:3;pts(25000*s.n,b,'#fff');
      if(s.n>=need){s.n=0;s.d++;pts(150000*s.d,b,'#ffd23f');out.say(SER[id][0].toUpperCase()+' !','SÉRIE '+s.d+' TERMINÉE',1.6);out.snd('win');lum(1);if(!P.mb){hurry(b);P.ready.add(id)}}
      else if(P.combo<3&&!P.mb&&!P.mis)out.say(SER[id][0],s.n+' SUR '+need,.9)}
    mission(k,b)}
  // --- missions
  function misStart(){const o=offre();P.mis={nom:o[0],t:o[1],lum:o[2],st:o[3],e:0,n:0};out.say('MISSION',o[0].toUpperCase(),2.2);out.snd('start');out.fx('mission')}
  const est=(k,q)=>k===q||q==='orb'&&(k==='orbG'||k==='orbD')||q==='ramp'&&(k==='liane'||k==='cascade');
  function mission(k,b){const m=P.mis;if(!m||!est(k,m.st[m.e][0]))return;m.n++;pts(k==='bumper'?3000:30000,b,'#38e07a');if(m.n<m.st[m.e][1]){if(k!=='bumper')out.snd('pbTarget');return}
    m.n=0;m.e++;if(m.e<m.st.length){m.t+=15;out.say('BIEN JOUÉ',m.st[m.e][2].toUpperCase(),2);out.snd('win');return}
    P.mis=null;P.misDone++;P.offer++;const v=300000*(tier()+1)+100000*P.misDone;pts(v,b,'#38e07a');out.say('MISSION RÉUSSIE !',v.toLocaleString('fr-FR'),2,'blink');out.snd('pbJackpot');out.fx('flash','#38e07a');lum(m.lum)}
  // --- crocodile
  function crocHit(b){out.fx('croc');out.fx('shake',.12);out.snd('pbKick');
    if(P.mb==='miel'&&P.superJ){P.superJ=false;P.jack=new Set(['orbG','liane','cascade','orbD']);jackpot(b,true,P.jackV*4);return}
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
      if(k==='grotte'){mission('grotte',b);b.held=1.2;pts(75000,b,'#35c8ff');P.locks++;if(P.locks>=3){T.S.grotte=false;b.held=2.2;mbStart('miel',3)}else{out.say('BILLE '+P.locks+' VERROUILLÉE','ENCORE '+(3-P.locks),1.8);out.snd('pbLane')}return}
      const mm=P.mis;if(mm&&!P.mb&&mm.st[mm.e][0]==='arbre'){b.held=1.5;mission('arbre',b);return}const a=arbre();b.held=1.5;pts(15000,b,'#ffcf7a');
      if(!a){const g=P.mb?0:Math.floor(Math.random()*5);if(g===0){pts(100000,b,'#ffcf7a');out.say('SURPRISE','100 000',1.3)}else if(g===1){P.bx=Math.min(10,P.bx+2);out.say('SURPRISE','BONUS ×'+P.bx,1.3)}else if(g===2&&!P.kick){P.kick=true;out.say('SURPRISE','RENVOI ALLUMÉ',1.3)}else if(g===3&&!P.lockLit){litLock();}else{lum(1);out.say('SURPRISE','UNE LUMIÈRE DE GRADE',1.3)}return}
      if(a[0]==='roi'){b.held=2.4;P.mis=null;mbStart('roi',4)}else if(a[0]==='eb'){P.ebLit=false;P.extra++;out.say('BILLE EN PLUS !','',2,'blink');out.snd('pbExtra')}
      else if(a[0]==='folie'){b.held=2.2;mbStart('folie',Math.min(4,1+P.ready.size))}else misStart()},
    grotteHit(b){mission('grotte',b);if(P.mb){if(P.mb==='folie'||P.mb==='roi')major('grotte',b);return}pts(10000,b,'#35c8ff');P.grotteN++;out.snd('pbTarget');if(P.grotteN>=P.grotteNeed)litLock();else out.say('GROTTE','ENCORE '+(P.grotteNeed-P.grotteN),.9)},
    bumper(b,i){P.bump++;P.sb+=500;pts([2500,6000,12000,25000][P.champ],null);out.fx('bump',i);out.snd('pbBump',i+P.champ);mission('bumper',b)},
    sling(b,i){pts(500);out.snd('pbSling');out.fx('sling',i)},
    target(b,i){pts(5000,b,'#ff6fd0');out.snd('pbTarget');mission('target',b);if(!P.mis&&!P.mb&&!P.euca[i]){P.offer++;out.say('AUTRE MISSION',offre()[0].toUpperCase(),1.3)}if(!P.euca[i]){P.euca[i]=1;if(P.euca.every(Boolean)){P.euca=[0,0,0,0];P.eucaN++;P.kick=true;P.save=Math.max(P.save,10);lum(1);pts(75000,b,'#ff6fd0');out.say('E-U-C-A','RENVOI ET BILLE PROTÉGÉE',1.6);out.snd('win')}}},
    top(b,i){if(P.skillOn&&b.launch!==undefined&&P.skillOn){P.skillOn=false;if(i===P.skill){pts(150000,b,'#ffe14d');P.bx=Math.min(10,P.bx+1);out.say('TIR D’ADRESSE','150 000',1.6,'blink');out.snd('pbJackpot')}}
      out.snd('pbLane');pts(2500);if(!P.koa[i]){P.koa[i]=1;if(P.koa.every(Boolean)){P.koa=[0,0,0];P.bx=Math.min(10,P.bx+1);P.champ=Math.min(3,P.champ+1);pts(50000,b,'#ffe14d');out.say('CHAMPIGNONS NIVEAU '+(P.champ+1),'BONUS ×'+P.bx,1.6);out.snd('win')}}},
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
  function nextBall(){pts(P.bonus*P.bx);P.sb=0;P.bx=1;P.koa=[0,0,0];P.champ=Math.max(0,P.champ-1);P.bump=0;P.combo=0;P.comboT=0;P.kick=P.kick||P.ball===1;
    if(P.extra>0){P.extra--;out.say('REJOUE !','BILLE '+P.ball,1.6,'blink');out.snd('pbExtra')}else{if(P.ball>=3){P.state='over';out.fx('over');return}P.ball++;out.say('BILLE '+P.ball,'',1.4)}P.state='play';P.save=0;serve()}
  function tick(dt){if(!P||P.state==='over')return;if(P.state==='bonus'){P.bonusT+=dt;if(P.bonusT>2.6)nextBall();return}
    const live=T.balls.some(b=>!b.lane&&!(b.held>0));if(live){P.save=Math.max(0,P.save-dt);P.comboT=Math.max(0,P.comboT-dt);if(!P.comboT)P.combo=0;P.superT=Math.max(0,P.superT-dt);
      if(P.hurry){P.hurry.t+=dt;P.hurry.v-=(P.hurry.v-P.hurry.min)*dt*.09+4000*dt;if(P.hurry.t>22||P.hurry.v<=P.hurry.min){P.hurry=null;out.say('PRIME PERDUE','',1)}}
      const m=P.mis;if(m&&!P.mb){m.t-=dt;if(m.t<=0){P.mis=null;P.offer++;out.say('MISSION RATÉE',m.nom.toUpperCase(),1.6);out.snd('error')}}}
    const lb=T.balls.find(b=>b.lane),vol=T.balls.some(b=>b.launch&&b.x>455);
    if((P.queue>0&&!lb&&!vol)||(lb&&!vol&&(P.queue>0||P.mb||T.balls.length>1))){P.qT+=dt;if(P.qT>.6){P.qT=0;let b=lb;if(!b){P.queue--;b=T.add(476,940,0,0,{lane:true})}P.skillOn=false;T.S.superSkill=false;T.launch(b,1420+Math.random()*430);out.snd('pbLaunch')}}else P.qT=0;
    // recherche de bille : rien touché depuis longtemps
    if(live&&!T.F.some(f=>f.on)){P.idleT=(P.idleT||0)+dt;if(P.idleT>14){P.idleT=0;for(const b of T.balls)if(!b.lane&&!b.ramp&&!(b.held>0)){b.vy=-700-Math.random()*300;b.vx=(Math.random()-.5)*500}out.say('SECOUSSE','',.7);out.fx('shake',.3)}}}
  function rotate(d){if(!P||P.state!=='play')return;if(P.skillOn&&T.balls.some(b=>b.lane||b.launch))P.skill=(P.skill+(d>0?1:2))%3;else{const k=P.koa;P.koa=d>0?[k[2],k[0],k[1]]:[k[1],k[2],k[0]]}}
  return{get P(){return P},start,tick,plunge,rotate,hint,litShots,arbre,offre,GR,LUM,lum,event:(e,b,x)=>{if(P&&e!=='wall'&&e!=='sling')P.idleT=0;if(P&&P.state==='play'&&EV[e])EV[e](b,x)},mbStart,misStart}}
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

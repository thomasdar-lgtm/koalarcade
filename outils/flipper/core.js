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
if(typeof module!=='undefined')module.exports=KJ;

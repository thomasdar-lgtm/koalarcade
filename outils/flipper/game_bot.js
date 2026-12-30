const KJ=require('./core.js'),KR=require('./rules.js');const N=+process.argv[2]||60,noise=+process.argv[3]||.12;const res=[],says={},exps={};let hors=0,stuck=0,long=0;
for(let g=0;g<N;g++){const R=KR({say(a){says[a.replace(/[\d\s]+/g,' ').trim()]=(says[a.replace(/[\d\s]+/g,' ').trim()]||0)+1},snd(){},pop(){},fx(){}});let T;const E=(e,b,x)=>{if(e==='stuck')stuck++;R.event(e,b,x)};T=KJ.create(E);R.start(T);let t=0,up=[0,0],want=[.3,.3];
 const tg=t=>({orbG:.06,liane:.16,grotte:.3,croco:.44,cascade:.56,arbre:.68,orbD:.8}[t]);
 while(R.P.state!=='over'&&t<1500){T.tick(1/120);R.tick(1/120);t+=1/120;if(T.balls.some(b=>b.lane)&&R.P.state==='play'&&!R.P.queue&&Math.random()<.02)R.plunge(Math.random());
  T.F.forEach((f,i)=>{if(f.on){if(t-up[i]>.15){f.on=false;up[i]=t;const L=Object.keys(R.litShots()).filter(k=>i?!['orbD','arbre'].includes(k):!['orbG','liane'].includes(k));const k=L.length?L[Math.floor(Math.random()*L.length)]:['croco','cascade','liane'][Math.floor(Math.random()*3)];let w=tg(k);if(i)w={orbD:.06,arbre:.16,cascade:.3,croco:.44,grotte:.56,liane:.68,orbG:.8}[k];want[i]=w+(Math.random()+Math.random()-1)*noise}}
   else if(t-up[i]>.1)for(const b of T.balls){if(b.ramp||b.held>0||b.lane)continue;const u=(b.x-f.x)*f.s,v=b.y-f.y;if(b.vy>-100&&u>-4&&u<72&&v>-44+u*.5&&v<20+u*.6&&u/66>want[i]){f.on=true;up[i]=t;break}}});
  for(const b of T.balls)if(b.x!==b.x||b.x<0||b.x>500||b.y<0){hors++;b.y=1100}}
 if(t>=1500)long++;res.push({t,s:R.P.score,m:R.P.misDone,c:R.P.crocD,e:R.P.exp.size,r:R.P.roiDone})}
const med=k=>{const a=res.map(r=>r[k]).sort((x,y)=>x-y);return[a[0],a[N>>2],a[N>>1],a[3*N>>2],a[N-1]].map(x=>Math.round(x))};
console.log('temps(s)',med('t'),'score',med('s'),'missions',med('m'),'crocos',med('c'),'exploits',med('e'),'roi',med('r'));console.log({hors,stuck,long});if(process.argv[4])console.log(Object.entries(says).sort((a,b)=>b[1]-a[1]).map(x=>x.join(':')).join(' | '));

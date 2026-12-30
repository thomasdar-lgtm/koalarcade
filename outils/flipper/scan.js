const KJ=require(process.argv[2]||'./core.js');
// tirs : bille qui roule depuis le couloir de retour, ou relâchée après avoir été bloquée ; batteur déclenché à différents instants
function shot(side,mode,d){let ev=[],T=KJ.create((e,b,x)=>{if(['shot','hole','jaw','grotteHit','target','rampfail','outlane','drain','bumper'].includes(e))ev.push(e+(x!==undefined&&typeof x!=='number'||e==='target'?':'+x:''))});T.S.grotte=true;T.S.kick=false;
  const x=side?402:62,f=T.F[side];const b=T.add(x,715,0,mode==='roll'?200:0);const run=t=>{for(let i=0;i<t*200;i++)T.tick(1/200)};
  if(mode==='trap'){f.on=true;run(1.8);f.on=false}
  run(d);const p=[Math.round(b.x),Math.round(b.y)];f.on=true;run(.03);const a=Math.round(Math.atan2(-b.vy,b.vx)*57.3),v=Math.round(Math.hypot(b.vx,b.vy));run(.12);f.on=false;ev.length=0;
  for(let i=0;i<500&&!ev.length;i++)T.tick(1/200);const first=ev[0]||'-';return{p,a,v,first}}
for(const mode of['roll','trap'])for(const side of[0,1]){const out=[],cnt={};for(let d=mode==='roll'?.5:.2;d<(mode==='roll'?.86:.78);d+=.008){const r=shot(side,mode,d);out.push(d.toFixed(2)+'@'+r.p+' a'+r.a+' v'+r.v+' '+r.first);cnt[r.first]=(cnt[r.first]||0)+1}
  console.log('== batteur',side?'droit':'gauche',mode,JSON.stringify(cnt));if(process.argv[3])console.log(out.join('\n'))}
// lancements
const L={};for(let p=0;p<=1.001;p+=.1){let ev=[],T=KJ.create((e,b,x)=>ev.push(e+(e==='top'?x:'')));const b=T.add(476,940,0,0,{lane:true});T.launch(b,p);let mx=0;for(let i=0;i<600;i++){T.tick(1/200)}L[p.toFixed(1)]=ev.filter(e=>/top|shot|drain/.test(e)).join(',')+' b'+ev.filter(e=>e==='bumper').length}
console.log(L);

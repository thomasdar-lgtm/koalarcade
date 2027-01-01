// pour chaque batteur et point de frappe : où va la bille ?
const GP=require('./core.js');
for(const fi of[1,0,3,2]){const out={};for(let i=0;i<300;i++){let ev=[],top=9999;const T=GP.create((e,b,x)=>{if(['shot','hole','jaw','templeHit','grotteHit','monte','top','bumper','target'].includes(e)&&ev.length<4)ev.push(e==='shot'||e==='hole'?x:e)});const f=T.F[fi],u=(.08+.8*i/300)*76;
 T.S.temple=false;const b=T.add(f.x+Math.cos(f.a)*u*1,f.y+Math.sin(f.a)*u-24,0,60,{});let on=false;for(let t=0;t<2.2;t+=1/120){if(!on&&t>.03){f.on=true;on=true}if(t>.2)f.on=false;T.tick(1/120);if(T.balls[0])top=Math.min(top,T.balls[0].y)}
 const k=(ev[0]||'rien');const o=out[k]=out[k]||{n:0,top:[],s:{}};o.n++;o.top.push(top);const s=ev.slice(1).join('>')||'-';o.s[s]=(o.s[s]||0)+1}
 console.log('batteur',fi);for(const k in out){const a=out[k].top.sort((x,y)=>x-y);console.log('  ',k,out[k].n,'haut',Math.round(a[0]),Math.round(a[a.length>>1]),Object.entries(out[k].s).sort((a,b)=>b[1]-a[1]).slice(0,3).join(' | '))}}
// lancements
for(const v of[1960,2050,2150,2250,2350,2450]){const r={};for(let i=0;i<40;i++){let ev='?';const T=GP.create((e,b,x)=>{if(ev==='?'&&['top','bumper','shot'].includes(e))ev=e+(x??'')});const b=T.add(476,1940,0,0,{lane:true});T.launch(b,v+Math.random()*30);for(let t=0;t<5&&ev==='?';t+=1/120)T.tick(1/120);if(ev==='?')ev+=Math.round(T.balls[0]?.x)+','+Math.round(T.balls[0]?.y);r[ev]=(r[ev]||0)+1}console.log(v,JSON.stringify(r))}

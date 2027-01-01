const VP=require('./m_node.js');const N=+process.argv[2]||5;
const nul=new Proxy({},{get:(t,k)=>k==='canDrawArc$0'?()=>true:()=>{}});
for(let i=1;i<=9;i++){let dur=[],sc=[],err='',ms={},t0=Date.now(),bump=0;for(let g=0;g<N;g++){let T=0;const son=new Proxy({},{get:(t,k)=>()=>{}});
 try{const f=VP.creer(i,(k,p)=>{ms[k]=(ms[k]||0)+1;return k+p.join(',')},son,()=>T);const d=1/60;f.startGame$0();let up=[0,0];while(f.getGameState$0().isGameInProgress$0()&&T<9e5){f.launchBallIfNeeded$0();const nb=f.getBalls$0();
   [0,1].forEach(s=>{const fl=s?f.layout.getRightFlipperElements$0():f.layout.getLeftFlipperElements$0();if(up[s]>0){up[s]-=d;if(up[s]<=0)s?f.setRightFlippersEngaged$1(false):f.setLeftFlippersEngaged$1(false)}else if(up[s]<=0)for(const b of nb){const p=b.getPosition$0();for(const q of fl){const u=(p.x-q.cx)*(s?-1:1),v=p.y-q.cy;if(u>.5+Math.random()*1.2&&u<2.9&&v<.9&&v>-1.4&&Math.random()<.35){up[s]=.18;s?f.setRightFlippersEngaged$1(true):f.setLeftFlippersEngaged$1(true);break}}if(up[s]>0)break}});
   f.tick$2(Math.trunc(d*1e9*f.getTargetTimeRatio$0()),4);f.draw$1(nul);T+=d*1000}
   dur.push(Math.round(T/1000));sc.push(f.getScore$0())}catch(e){err=e.stack.split('\n').slice(0,4).join(' | ');break}}
 console.log(i,VP.TABLES[i].name,'durees',dur.join(' '),'scores',sc.join(' '),err,Object.entries(ms).filter(x=>!/ball_num|game_over/.test(x[0])).map(x=>x.join(':')).join(' '),((Date.now()-t0)/1000).toFixed(1)+'s')}

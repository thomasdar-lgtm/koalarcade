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
if(typeof module!=='undefined')module.exports=KJRules;

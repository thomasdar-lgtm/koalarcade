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
if(typeof module!=='undefined')module.exports=KJRules;

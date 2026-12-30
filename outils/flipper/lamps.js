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
if(typeof module!=='undefined')module.exports=KJLamps;

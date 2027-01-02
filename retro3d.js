/* Rétro : consoles posées sur les étagères et leur cinématique de lancement.
   Les images sont calculées à l'avance (scripts : branche tv, tv/consoles) ; l'étiquette et l'écran reçoivent ici le vrai jeu. Même film que sur la TV. */
(function(){
  const IPS=60,GARDE=18,AVANCE=26;
  // pixels du film (1920 de large) : image posée, place de la console dedans, coins de l'écran posé
  const C={gba:{film:'img/r3d/gba_film2.bin',pose:'img/r3d/gba_pose.webp',socle:'img/r3d/gba_socle.webp',y0:270,w:692,h:380,g:98,d:506,haut:375,sol:612,fente:-.655,larg:1215,cx:970,cy:560,ecr:[960,640],eti:[1024,632],choc:1.62,fin:3.45,ecran:[[215.52,533.22],[395.35,524.95],[394.23,406.49],[215.48,413.26]]},
  gbc:{film:'img/r3d/gbc_film1.bin',pose:'img/r3d/gbc_pose.webp',socle:'img/r3d/gbc_socle.webp',y0:205,w:470,h:445,g:102,d:261,haut:336,sol:612,fente:-.492,larg:672,cx:955,cy:544,ecr:[960,864],eti:[1024,854],choc:1.62,fin:3.45,ecran:[[129.28,457.59],[235.07,453.29],[234.95,359.98],[129.66,363.59]]},
  gb:{film:'img/r3d/gb_film1.bin',pose:'img/r3d/gb_pose.webp',socle:'img/r3d/gb_socle.webp',y0:205,w:470,h:445,g:100,d:288,haut:306,sol:613,fente:-.492,larg:715,cx:967,cy:520,ecr:[960,864],eti:[1024,854],choc:1.62,fin:3.45,ecran:[[133.78,446.54],[255.54,441.69],[255.29,334.4],[134.2,338.35]]}
  };
  const borne=x=>Math.max(0,Math.min(1,x)),ss=(a,b,t)=>{const x=borne((t-a)/(b-a));return x*x*x*(x*(6*x-15)+10)};
  // matrice 3x3 (rangée par rangée) du carré unité, origine en haut à gauche, vers un quadrilatère [bas g, bas d, haut d, haut g]
  function vers(q){const[x0,y0]=q[3],[x1,y1]=q[2],[x2,y2]=q[1],[x3,y3]=q[0],a=x1-x2,b=x3-x2,s=x0-x1+x2-x3,c=y1-y2,d=y3-y2,e=y0-y1+y2-y3,z=a*d-b*c,g=(s*d-b*e)/z,h=(a*e-s*c)/z;return[x1-x0+g*x1,x3-x0+h*x3,x0,y1-y0+g*y1,y3-y0+h*y3,y0,g,h,1]}
  function inverse(m){const[a,b,c,d,e,f,g,h,i]=m,A=e*i-f*h,B=f*g-d*i,D=d*h-e*g,z=a*A+b*B+c*D;return[A,c*h-b*i,b*f-c*e,B,a*i-c*g,c*d-a*f,D,b*g-a*h,a*e-b*d].map(v=>v/z)}
  function versImage(q){const m=inverse(vers(q)),x=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,y=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4,w=m[6]*x+m[7]*y+m[8],n=m.map(v=>v/w);return new Float32Array([n[0],n[3],n[6],n[1],n[4],n[7],n[2],n[5],n[8]])}
  const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const couvrir=(g,im,w,h,haut)=>{const r=Math.max(w/im.width,h/im.height),a=im.width*r,b=im.height*r;g.imageSmoothingQuality='high';g.drawImage(im,(w-a)/2,(h-b)*haut,a,b)};
  function ecran(face,[L,H]){const c=toile(L,H),g=c.getContext('2d');g.fillRect(0,0,L,H);g.filter='blur(26px) brightness(.55)';couvrir(g,face,L,H,.5);g.filter='none';const h=H*.9375,r=h/face.height;g.imageSmoothingQuality='high';g.drawImage(face,(L-face.width*r)/2,(H-h)/2,face.width*r,h);return c}
  function etiquette(face,t){const c=toile(...t);couvrir(c.getContext('2d'),face,...t,.3);return c}
  function demarrage([L,H]){const c=toile(L,H),g=c.getContext('2d');g.fillRect(0,0,L,H);g.fillStyle='#fff4e4';g.font='900 126px Raleway';g.textAlign='center';g.textBaseline='middle';g.fillText('KOALA',L/2,H/2+2);return c}

  /* ---- console posée ---- */
  function posee(s){
    const c=C[s],o=document.createElement('div'),z=document.createElement('div');o.className='rtCons';o.setAttribute('aria-hidden','true');o.dataset.s=s;z.className='rtConsZ';
    const im=(u,cl)=>{const i=new Image();i.alt='';i.src=u;i.className=cl;i.width=c.w;i.height=c.h;return i},[L,H]=c.ecr.map(v=>v/2),e=toile(L,H);e.className='rtConsE';
    const m=vers(c.ecran.map(([x,y])=>[x,y-c.y0]));e.style.transform='matrix3d('+[m[0]/L,m[3]/L,0,m[6]/L,m[1]/H,m[4]/H,0,m[7]/H,0,0,1,0,m[2],m[5],0,1].join(',')+')';
    z.append(im(c.socle,'rtConsS'),im(c.pose,'rtConsP'),e);o.append(z);
    o.cadrer=b=>{const k=b*.003824*(innerWidth<600?s==='gba'?.48:.66:1);o.style.width=(c.d-c.g)*k+'px';o.style.marginRight=innerWidth<600?'0':'';o.style.height=(c.sol-c.haut)*k+'px';z.style.transform='translate('+-c.g*k+'px,'+-(c.haut-c.y0)*k+'px) scale('+k+')';o.k=k};
    o.montrer=(k,face)=>{if(o.jeu===k&&o.art===!!face.vraie)return;o.jeu=k;o.art=!!face.vraie;const g=e.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(ecran(face,c.ecr),0,0,L,H)};
    return o;
  }

  /* ---- film ---- */
  const VS='attribute vec2 a;uniform vec3 vue;uniform vec2 t;varying highp vec2 D;void main(){D=(a*t-vue.xy)/vue.z;gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.);}';
  // Le mouvement est recalculé à chaque rafraîchissement de l'écran : Mc suit la console, ca la cartouche (décalage, centre, rayon).
  const FS=`precision highp float;varying highp vec2 D;vec2 P,v;uniform sampler2D m,et,eA,eB;uniform vec2 hh;uniform vec4 r;uniform mat3 Mc,Eh;uniform vec2 cd;uniform vec3 cc;uniform mat3 Lh;uniform float fente;uniform float avec,op,lum,eM;uniform mat3 Ea,Eb,La,Lb;
  vec3 li(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}vec3 sr(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
  float l1(float c){return li(vec3(c)).g;}vec2 pr(mat3 A,mat3 B,float t){vec3 z=A*vec3(P,1.)*(1.-t)+B*vec3(P,1.)*t;return z.xy/z.z;}
  void main(){vec3 z=Mc*vec3(D,1.);P=z.xy/z.z;z=Eh*vec3(D,1.);float e=z.y/z.z;if(fente<0.){z=Lh*vec3(D,1.);vec2 w=z.xy/z.z;if(e<fente&&w.x>-.14&&w.x<1.21&&w.y>-.8&&w.y<1.6)P=D-cd;}else if(fente<1.&&distance(D,cc.xy)<cc.z&&e<-.2)P=D-cd;v=(P-r.xy)/r.zw;if(v.x<0.||v.y<0.||v.x>1.||v.y>1.){gl_FragColor=vec4(0.);return;}
  float a=hh.x/hh.y,y=a+v.y*a*.5,b=.5/hh.y;vec3 c=li(texture2D(m,vec2(v.x,min(v.y*a,a-b))).rgb);y=clamp(y,a+b,a*1.5-b);
  float ml=texture2D(m,vec2(min(v.x*.5,.4995),y)).g,me=texture2D(m,vec2(max(.5+v.x*.5,.5005),y)).g,al=1.;if(avec>.5)al=texture2D(m,vec2(v.x,clamp(a*1.5+v.y*a,a*1.5+b,1.-b))).g;
  if(ml>.02){vec3 s=vec3(0.);for(int i=0;i<9;i++)s+=texture2D(et,pr(La,Lb,float(i)*.125)).rgb;s=li(s/9.);float f=l1(ml)*2.;c=c*(1.-.6*smoothstep(0.,.35,f))+s*min(f*1.05,1.1);}
  if(me>.02&&lum>.001){vec3 s=vec3(0.);for(int i=0;i<5;i++){vec2 q=pr(Ea,Eb,float(i)*.25);s+=mix(texture2D(eA,q).rgb,texture2D(eB,q).rgb,eM);}c+=li(s*.2)*l1(me)*lum;}
  gl_FragColor=vec4(sr(c)*op,al*op);}`;
  function Film(s,meta,oct){
    const c=C[s],cv=toile(16,16),gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});if(!gl)throw new Error('pas de 3D');
    const pr=gl.createProgram();[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]].forEach(([t,x])=>{const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(o));gl.attachShader(pr,o)});gl.linkProgram(pr);gl.useProgram(pr);
    const u={};['r','vue','t','m','et','eA','eB','hh','avec','op','lum','eM','Ea','Eb','La','Lb','Mc','Eh','cd','cc','Lh','fente'].forEach(n=>{u[n]=gl.getUniformLocation(pr,n)});
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);const ia=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(ia);gl.vertexAttribPointer(ia,2,gl.FLOAT,false,0,0);
    const tx=['m','et','eA','eB'].map((n,i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));gl.uniform1i(u[n],i);return t});
    const mettre=(i,im)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)};
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);let pos=0;meta.forEach(f=>{f.p=pos;pos+=f.n;f.H=[f.e[0],f.e[1],f.l[0],f.l[1]].map(versImage)});
    // place de l'écran et de la cartouche à un instant quelconque, entre deux images calculées
    const moy=(a,b)=>a.map((q,i)=>[(q[0]+b[i][0])/2,(q[1]+b[i][1])/2]);meta.forEach(f=>{f.qe=moy(...f.e);const l=moy(...f.l);f.ql=l;f.lc=[0,1].map(i=>(l[0][i]+l[1][i]+l[2][i]+l[3][i])/4);f.lr=1.5*Math.max(Math.hypot(l[3][0]-l[0][0],l[3][1]-l[0][1]),Math.hypot(l[2][0]-l[1][0],l[2][1]-l[1][1]))});
    const entre=x=>{const i=Math.max(0,Math.min(meta.length-2,Math.floor(x))),s=Math.max(0,Math.min(1,x-i)),A=meta[i],B=meta[i+1],m=(p,q)=>p+(q-p)*s;return{q:A.qe.map((p,j)=>[m(p[0],B.qe[j][0]),m(p[1],B.qe[j][1])]),c:[m(A.lc[0],B.lc[0]),m(A.lc[1],B.lc[1])],r:m(A.lr,B.lr),l:A.ql.map((p,j)=>[m(p[0],B.ql[j][0]),m(p[1],B.ql[j][1])])}};
    const fois=(A,B)=>{const o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o.push(A[i*3]*B[j]+A[i*3+1]*B[j+3]+A[i*3+2]*B[j+6]);return o},col=m=>{const w=m[8]||1;return new Float32Array([m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]].map(v=>v/w))};
    const ims=new Map();let cours=0,ici=0,joue=false,n=-1,boot=null,face=null,phase=-1,vus=0,tard=0,pret2=-1;const txm=[tx[0],gl.createTexture()];let lequel=0;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,txm[1]);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    const envoyer=(i,im)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,txm[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)};
    function lire(i){ims.set(i,null);cours++;const f=meta[i];createImageBitmap(new Blob([oct.subarray(f.p,f.p+f.n)],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'}).then(im=>{if(ims.has(i))ims.set(i,im);else im.close()},()=>{}).then(()=>{cours--;suite()})}
    function suite(){const max=joue?Math.min(meta.length,ici+AVANCE):GARDE;for(let i=joue?ici:0;i<max&&cours<3;i++)if(!ims.has(i))lire(i)}
    this.centre=t=>{const q=entre(t*IPS).q;return[0,1].map(i=>(q[0][i]+q[1][i]+q[2][i]+q[3][i])/4)};this.bilan=()=>({vus,tard});this.s=s;this.C=c;this.cv=cv;this.chauffer=suite;this.pret=()=>{if(gl.isContextLost())return false;for(let i=0;i<12;i++)if(!ims.get(i))return false;return true};
    this.demarrer=im=>{face=ecran(im,c.ecr);if(!boot)boot=demarrage(c.ecr);mettre(1,etiquette(im,c.eti));mettre(2,face);mettre(3,face);phase=0;joue=true;ici=0;n=-1;vus=tard=0;pret2=-1;suite()};
    this.arreter=()=>{joue=false;n=-1;ims.forEach((im,i)=>{if(i>=GARDE){if(im)im.close();ims.delete(i)}});suite()};
    /** vue : décalage et échelle, en pixels de la toile */
    this.dessiner=(t,placer)=>{
      const x=Math.min(meta.length-1,t*IPS),v=Math.floor(x+.02);ici=v;let k=v;while(k>n&&!ims.get(k))k--;vus++;if(k<v)tard++;
      if(k!==n&&ims.get(k)){if(pret2===k)lequel^=1;else envoyer(lequel,ims.get(k));pret2=-1;const f=meta[k];n=k;gl.uniform4f(u.r,...f.r);gl.uniform2f(u.hh,...f.h);gl.uniform1f(u.avec,f.a);['Ea','Eb','La','Lb'].forEach((x,i)=>gl.uniformMatrix3fv(u[x],false,f.H[i]))}
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,txm[lequel]);
      if(n>=0){const f=meta[n],o=entre(x),E=inverse(vers(o.q));gl.uniformMatrix3fv(u.Mc,false,col(fois(vers(f.qe),E)));gl.uniformMatrix3fv(u.Eh,false,col(E));gl.uniform2f(u.cd,o.c[0]-f.lc[0],o.c[1]-f.lc[1]);gl.uniform3f(u.cc,o.c[0],o.c[1],o.r);const entree=t>=1.24&&t<1.645;gl.uniform1f(u.fente,entree?c.fente:t<1.24?0:1);if(entree)gl.uniformMatrix3fv(u.Lh,false,col(inverse(vers(o.l))))} // pendant l'entrée, la cartouche est découpée au bord de la fente ; ensuite elle suit la console
      ims.forEach((im,i)=>{if(i<n&&i>=GARDE){if(im)im.close();ims.delete(i)}});suite();gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);if(n<0)return;
      const av=t<1.5;if(!av&&phase===0){mettre(2,boot);phase=1}gl.uniform1f(u.eM,av?0:ss(2.28,2.52,t));gl.uniform1f(u.lum,av?.95*(1-ss(.3,.95,t)):ss(1.86,2.1,t));gl.uniform1f(u.op,1-ss(3.26,c.fin-.03,t));gl.uniform3f(u.vue,...placer(t));gl.uniform2f(u.t,cv.width,cv.height);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      if(pret2<0&&n+1<meta.length&&ims.get(n+1)){envoyer(lequel^1,ims.get(n+1));pret2=n+1} // l'image suivante part d'avance vers la puce
    };
  }
  const films={},enCours={};
  async function charger(s){
    if(films[s]||enCours[s])return;enCours[s]=true;
    try{const r=await fetch(C[s].film);if(!r.ok)throw new Error(r.status);const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true),f=new Film(s,JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),new Uint8Array(b,4+n));f.chauffer();films[s]=f;preparerSon();if(window.caches)caches.open('koalarcade-films').then(async c=>{const garde=Object.values(C).map(x=>x.film);for(const r of await c.keys())if(!garde.some(g=>r.url.endsWith(g)))await c.delete(r)}).catch(()=>{})}catch(e){console.warn('cinématique',e);enCours[s]=false}
  }
  /* ---- son : souffle, clac calé sur l'enfoncement, démarrage ---- */
  let ac=null,piste=null,voix=null;
  function preparerSon(){if(ac)return;try{ac=new(window.AudioContext||window.webkitAudioContext)();fetch('img/r3d/lancement.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>{piste=b}).catch(()=>{})}catch(e){ac=null}}
  function sonner(){if(!ac||!piste)return;if(ac.state!=='running')ac.resume().catch(()=>{});const o=ac.createBufferSource(),g=ac.createGain();g.gain.value=.55;o.buffer=piste;o.connect(g).connect(ac.destination);o.start();voix=g}
  const taire=()=>{if(voix){voix.gain.setTargetAtTime(0,ac.currentTime,.03);voix=null}};
  /* ---- lancement ---- */
  let en=null;
  /** scene : la zone plein écran ; cons : la console posée, si elle est visible ; face : toile carrée du jeu. Rend faux si le film n'est pas prêt. */
  function jouer(s,scene,cons,face,son,auClac,fin){
    const f=films[s];if(en||!f||!f.pret())return false;const c=f.C,R=scene.getBoundingClientRect(),W=R.width,H=R.height,dpr=Math.min(2.5,devicePixelRatio||1),cv=f.cv;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.className='rtFilm';scene.appendChild(cv);f.demarrer(face);
    const k1=Math.min(W*.94/c.larg,H*.9/1080),xy1=[W/2-c.cx*k1,H*.5-c.cy*k1];let d=null;
    if(cons){const b=cons.getBoundingClientRect();if(b.right>20&&b.left<W-20&&b.bottom>R.top+60&&b.top<R.bottom-20)d={k:cons.k,x:b.left-R.left-c.g*cons.k,y:b.top-R.top-c.haut*cons.k}}
    if(!d)d={k:k1,x:xy1[0]-W*.7,y:xy1[1]};else cons.classList.add('parti');
    const noir=document.createElement('div');noir.className='rtNoir';scene.insertBefore(noir,cv);const l=en={f,cv,noir,cons,raf:0};let clac=false,t0=0,av=0,cache=false;const ecarts=[];
    const placer=t=>{const a=ss(0,1,t),z=ss(2.42,3.25,t),k0=d.k+(k1-d.k)*a,k=k0*(1+z*.25);if(c.larg<1000&&t<1){const[px,py]=f.centre(t),[qx,qy]=f.centre(1),[ox,oy]=f.centre(0),sx=ox*d.k+d.x,sy=oy*d.k+d.y,tx=qx*k1+xy1[0],ty=qy*k1+xy1[1];return[(sx+(tx-sx)*a-px*k)*dpr,(sy+(ty-sy)*a-py*k)*dpr,k*dpr]} // console étroite, très agrandie : son centre va droit au but, sans sortir de l'écran
      const x=d.x+(xy1[0]-d.x)*a-(k-k0)*960,y=d.y+(xy1[1]-d.y)*a-(k-k0)*540;return[x*dpr,y*dpr,k*dpr]}; // calculé à l'instant de l'image montrée : les deux mouvements restent d'accord
    const pas=h=>{if(en!==l)return;if(!t0){t0=h;if(son)sonner()}else ecarts.push(h-av);av=h;const t=window.rtFige!==undefined?window.rtFige:(h-t0)/1000;
      if(!cache){noir.style.opacity=ss(0,.62,t);if(t>.63){cache=true;document.documentElement.classList.add('rtFilmOn')}}f.dessiner(t,placer);if(!clac&&t>=c.choc){clac=true;auClac()}if(t>=c.fin){bilan(s,f,ecarts,cv);f.arreter();fin();return}l.raf=requestAnimationFrame(pas)};
    f.dessiner(0,placer);l.raf=requestAnimationFrame(()=>{l.raf=requestAnimationFrame(()=>{l.raf=requestAnimationFrame(pas)})}); // deux images de répit : l'écran et l'étiquette sont prêts avant le départ
    l.fin=()=>{f.arreter();noir.style.opacity=1;cv.remove();fin()};return true;
  }
  /** Mesure de fluidité (que des chiffres), dans le même journal que la TV. */
  function bilan(s,f,e,cv){try{if(!window.KoalaRetro||e.length<30||/^(127|localhost)/.test(location.hostname))return;const o=[...e].sort((a,b)=>a-b),m=o[o.length>>1],b=f.bilan(),l=[s+' : '+e.length+' images en '+Math.round(e.reduce((a,b)=>a+b))+' ms, écran '+Math.round(1000/m)+' Hz, trous '+e.filter(x=>x>m*1.6).length+', pire '+Math.round(o[o.length-1])+' ms, début '+e.slice(0,Math.round(1000/m)).filter(x=>x>m*1.6).length+' trous, film en retard '+b.tard+'/'+b.vus+', toile '+cv.width+'x'+cv.height];
    fetch('https://koalatv-dae7b-default-rtdb.europe-west1.firebasedatabase.app/h/dbgkoalatv/tel'+Date.now().toString(36)+'.json?x-http-method-override=PUT',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({v:'koalarcade-tel '+(window.APP_VERSION||''),ua:navigator.userAgent,at:Date.now(),l})}).catch(()=>{})}catch(x){}}
  const passer=()=>{if(en&&en.fin&&!en.passe){en.passe=true;cancelAnimationFrame(en.raf);const l=en;taire();l.fin()}};
  function arreter(scene){if(!en)return;cancelAnimationFrame(en.raf);en.f.arreter();en.cv.remove();en.noir.remove();document.documentElement.classList.remove('rtFilmOn');if(en.cons)en.cons.classList.remove('parti');en=null}
  window.Retro3D={a:s=>!!C[s],posee,charger,jouer,passer,arreter,films};
})();

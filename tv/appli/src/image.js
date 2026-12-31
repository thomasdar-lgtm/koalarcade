// L'image du jeu, dessinée par la puce graphique : pixels nets, vieille télé ou écran de console portable.
import { noter } from './outils.js';
const PORT = { gb: 1, gbc: 1, gba: 1 };
export const portable = s => !!PORT[s];
/** Rendus proposés pour une console : [clé, nom] */
export const rendus = s => PORT[s] ? [['net', 'Pixels nets'], ['ecran', 'Écran d’époque']] : [['net', 'Pixels nets'], ['tele', 'Vieille télé']];
const FS = `#version 300 es
precision highp float;uniform sampler2D t;uniform vec2 s,o;uniform int mode,coul;uniform float ech;in vec2 v;out vec4 r;
vec3 lire(vec2 p){return texture(t,p/s).rgb;}
vec3 teinte(vec3 c){
  if(coul==1){vec3 l=pow(c,vec3(2.6));return pow(max(vec3(dot(l,vec3(.845,.17,-.015)),dot(l,vec3(.09,.68,.23)),dot(l,vec3(.16,.085,.755))),0.),vec3(1./2.2))*.96;}
  if(coul==2)return vec3(dot(c,vec3(.8125,.125,.0625)),dot(c,vec3(0.,.75,.25)),dot(c,vec3(.1875,.125,.6875)));
  if(coul==3){float g=dot(c,vec3(.3,.59,.11));return mix(vec3(.043,.11,.055),vec3(.66,.74,.22),g);}
  return c;}
vec2 net(vec2 p){vec2 b=floor(p+.5);return b+clamp((p-b)*ech,-.5,.5);}
void main(){vec2 p=v*s;vec3 c;
  if(mode==0)c=teinte(lire(net(p)));
  else if(mode==1){ // tube : lignes de balayage plus épaisses quand elles sont claires, trame de couleurs, léger halo
    float y=floor(p.y)+.5,x=p.x;vec2 q=vec2(floor(x+.5)+clamp((x-floor(x+.5))*2.2,-.5,.5),0.);vec3 som=vec3(0.);
    for(int i=-1;i<=1;i++){float l=y+float(i);vec3 k=lire(vec2(q.x,clamp(l,.5,s.y-.5)));k*=k;float d=p.y-l;vec3 w=mix(vec3(.22),vec3(.37),sqrt(k));vec3 z=vec3(d)/w;som+=k*exp(-z*z*.5)/w*.4;}
    vec3 h=vec3(0.);for(int i=0;i<4;i++){vec2 e=vec2(i<2?1.7:-1.7,(i%2)==0?1.3:-1.3);vec3 k=lire(p+e);h+=k*k;}
    float m=mod(floor(v.x*o.x),3.);vec3 tr=m<.5?vec3(1.22,.86,.86):m<1.5?vec3(.86,1.22,.86):vec3(.86,.86,1.22);
    c=sqrt(som*tr*.98+h*.022);vec2 a=abs(v-.5)*2.;c*=1.-.16*pow(max(a.x,a.y),6.);}
  else{ // écran à cristaux liquides : chaque point est séparé de ses voisins
    c=teinte(lire(floor(p)+.5));vec2 f=abs(fract(p)-.5)*2.;float g=1.5/ech;vec2 b=1.-smoothstep(vec2(1.-2.4*g),vec2(1.),f);
    if(coul==3){vec3 fd=vec3(.66,.74,.22)*.93;float om=dot(lire(floor(p-vec2(.28))+.5),vec3(.3,.59,.11));fd*=mix(.82,1.,om);c=mix(fd,c,b.x*b.y);}
    else c*=1.12*mix(.62,1.,b.x)*mix(.62,1.,b.y);}
  r=vec4(clamp(c,0.,1.),1.);}`;
export function Image_(cv) {
  const g = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, desynchronized: false, powerPreference: 'high-performance' });
  if (!g) throw new Error('puce graphique occupée');
  const pr = g.createProgram(); for (const [t, x] of [[g.VERTEX_SHADER, '#version 300 es\nout vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}'], [g.FRAGMENT_SHADER, FS]]) { const h = g.createShader(t); g.shaderSource(h, x); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) noter('rendu : ' + g.getShaderInfoLog(h)); g.attachShader(pr, h); }
  g.linkProgram(pr); g.useProgram(pr); const u = n => g.getUniformLocation(pr, n), U = { s: u('s'), o: u('o'), mode: u('mode'), coul: u('coul'), ech: u('ech') }, tx = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tx);
  for (const [k, x] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, x);
  let w = 0, h = 0, ww = 0, hh = 0; const peindre = () => g.drawArrays(g.TRIANGLES, 0, 3);
  return {
    taille(W, H, ratio) {
      w = W; h = H; g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); hh = 1080; ww = Math.round(hh * ratio); if (ww > 1920) { ww = 1920; hh = Math.round(ww / ratio); }
      cv.width = ww; cv.height = hh; g.viewport(0, 0, ww, hh); Object.assign(cv.style, { width: ww + 'px', height: hh + 'px', left: (1920 - ww) / 2 + 'px', top: (1080 - hh) / 2 + 'px' }); g.uniform2f(U.s, w, h); g.uniform2f(U.o, ww, hh); g.uniform1f(U.ech, hh / h);
    },
    /** couleurs : 0 telles quelles, 1 GBA, 2 GBC, 3 Game Boy verte */
    regler(rendu, s, couleurs) { g.uniform1i(U.mode, rendu === 'tele' ? 1 : rendu === 'ecran' ? 2 : 0); g.uniform1i(U.coul, couleurs && PORT[s] ? { gba: 1, gbc: 2, gb: 3 }[s] : 0); if (w) peindre(); },
    dessiner(px) { g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, px); peindre(); }, peindre, noir() { g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); }
  };
}
/** Petite photo de l'écran du jeu, sans les effets. */
export function photo(px, w, h, large) {
  const a = document.createElement('canvas'); a.width = w; a.height = h; const g = a.getContext('2d'), im = g.createImageData(w, h); im.data.set(px); g.putImageData(im, 0, 0); const e = Math.max(1, Math.round(large / w)), b = document.createElement('canvas'); b.width = w * e; b.height = h * e; const c = b.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(a, 0, 0, b.width, b.height);
  return new Promise(ok => b.toBlob(ok, 'image/webp', .85));
}

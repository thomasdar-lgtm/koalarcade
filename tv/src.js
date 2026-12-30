import * as T from 'three';
import CB from './app/img/co_blanc.webp';
import CS from './app/img/co_brillance.webp';
import CN from './app/img/co_neon.webp';
import S0 from './app/toc0.mp3';
import S1 from './app/toc1.mp3';
import S2 from './app/toc2.mp3';
import SE from './app/etage.mp3';
import KA from './app/clacA.mp3';
import KB from './app/clacB.mp3';
import KC from './app/clacC.mp3';
import SL from './app/lancement.mp3';
import LED from './app/img/led.webp';
import CLE from './app/img/cle.webp';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const $ = i => document.getElementById(i);
const SYS = { gba: 'Game Boy Advance', gbc: 'Game Boy Color', gb: 'Game Boy', nes: 'NES', snes: 'Super Nintendo', md: 'Mega Drive' };
// néon de l'étagère, couleurs de la boîte sans pochette
const TON = { gba: ['#7a4dff', '#8a63ff', '#2c1470', '#fff'], gbc: ['#12d6c4', '#1fbfb2', '#033b38', '#eafffc'], gb: ['#ffab1f', '#ffc23d', '#8a4a00', '#2b1800'], nes: ['#ff2f42', '#e5384b', '#5c0612', '#fff3e6'], snes: ['#8f9dff', '#c9c6de', '#5d5988', '#1d1936'], md: ['#2f7dff', '#3a3d4c', '#08090d', '#fff'] };
const FORME = { nes: [.86, 1.22], md: [.86, 1.22], snes: [1.28, .92] }, EPAIS = .24, ECART = .3;
const LARG = 1920, HAUTE = 1080, F = 3250, D = 13, CY = 3, PLAQUE = 500, Y0 = 196, TOURNE = .42;

const R = new T.WebGLRenderer({ canvas: $('scene'), antialias: true, stencil: true, alpha: false, powerPreference: 'high-performance' });
R.setPixelRatio(1); R.setSize(LARG, HAUTE, false); R.autoClear = false; R.setClearColor(0, 1);
R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1;
const cam = new T.PerspectiveCamera(); cam.position.set(0, CY, D); cam.matrixAutoUpdate = true; cam.updateMatrixWorld();
function cadrer(y) { // chaque étagère est vue sous le même angle, puis posée à sa hauteur
  const h = y - 344, n = 4, f = 30, m = cam.projectionMatrix; m.makePerspective(-LARG / 2 / F * n, LARG / 2 / F * n, h / F * n, (h - HAUTE) / F * n, n, f); cam.projectionMatrixInverse.copy(m).invert();
}
/* ---- décor : deux éclairages rendus à l'avance, dosés ici ---- */
const tl = new T.TextureLoader(), tex = u => { const t = tl.load(u, dem); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t; };
const orth = new T.OrthographicCamera(0, LARG, 0, HAUTE, -1, 1);
const fond = new T.Scene(), uni = { led: { value: tex(LED) }, cle: { value: tex(CLE) }, ton: { value: new T.Color() }, a: { value: 1 }, b: { value: 1 }, px: { value: 960 }, amb: { value: .02 } };
const pan = new T.Mesh(new T.PlaneGeometry(LARG, PLAQUE), new T.ShaderMaterial({ uniforms: uni, depthTest: false, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 v;uniform sampler2D led,cle;uniform vec3 ton;uniform float a,b,px,amb;
  float bruit(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){vec2 u=vec2(v.x,1.-v.y);vec3 L=texture2D(led,u).rgb,C=texture2D(cle,u).rgb;
  vec2 q=vec2((v.x*1920.-px)/360.,(v.y*500.-330.)/260.);float s=exp(-dot(q,q)*1.15);
  float bord=smoothstep(0.,.16,v.x)*smoothstep(1.,.84,v.x);
  float g=dot(L,vec3(.25,.35,.4));L=mix(L,vec3(g*1.25),.62);vec3 c=L*ton*a*(.35+.65*bord)+C*(vec3(1.,.74,.5)*s*b+ton*amb*a);
  c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),-.08);c=max(c,0.);
  gl_FragColor=linearToOutputTexel(vec4(c,1.));gl_FragColor.rgb+=(bruit(gl_FragCoord.xy)-.5)/255.;}` }));
pan.position.x = LARG / 2; fond.add(pan);
/* ---- lumière des boîtes : calculée d'un coup dans un seul programme, sans ombres portées en direct (trop lourdes pour la TV) ---- */
const M = new T.Scene(), corps = new T.Group(), miroir = new T.Group(); M.add(corps, miroir); M.matrixAutoUpdate = false;
const LUM = { ton: { value: new T.Color() }, k: { value: 1 }, f: { value: 1 }, sx: { value: 0 } };
const matBoite = (map, reflet, G) => new T.ShaderMaterial({ uniforms: { ...(G || LUM), map: { value: map }, av: { value: 0 } }, transparent: !!reflet, ...(reflet ? { stencilWrite: true, stencilRef: 1, stencilFunc: T.EqualStencilFunc, side: T.FrontSide } : {}),
  vertexShader: `varying vec2 u;varying vec3 P,N;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);P=p.xyz${G ? '*vec3(1.,1.,1.)' : ''};N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader: `precision mediump float;${G ? 'uniform float bas,feu;' : ''}varying vec2 u;varying highp vec3 P;varying vec3 N;uniform sampler2D map;uniform vec3 ton;uniform float k,f,sx,av;
  void main(){${G ? 'if(gl_FragCoord.y<bas)discard;' : ''}vec3 n=normalize(N),v=normalize(${G ? 'vec3(0.,1.2,6.5)' : 'vec3(0.,3.,13.)'}-P),b=texture2D(map,u).rgb;
  ${reflet ? `vec3 c=b*(ton*.25*f+.34*k+.04)*.42;gl_FragColor=vec4(c,.55*f);` : `
  float d=(P.x-sx)/2.9,s=exp(-d*d)*k;
  vec3 kl=normalize(vec3(sx-2.6,5.4,9.)-P);
  float face=max(dot(n,vec3(-.177,.294,.939)),0.),cle=max(dot(n,kl),0.),haut=max(dot(n,vec3(0.,.94,-.34)),0.);
  vec3 c=b*(vec3(1.,.965,.91)*(face*(.1+.5*k)+cle*s*.92)+ton*(haut*1.15+.07)*f+.012);
  ${G ? 'c+=b*ton*feu*(max(-n.y,0.)*1.2+.55*max(n.z,0.)*exp(-max(P.y+1.1,0.)*1.5));' : ''}
  float nv=max(dot(n,v),0.),q=1.-nv,fr=.045+.955*q*q*q*q*q;vec3 e=reflect(-v,n);
  float bande=smoothstep(.62,.8,e.y)*smoothstep(1.,.86,e.y),gauche=smoothstep(.5,.72,-e.x)*smoothstep(.98,.8,-e.x);
  c+=(vec3(1.,.95,.86)*bande*7.+vec3(1.,.85,.66)*gauche*.5)*fr*(.12+.88*k)*(.35+.65*s);
  float l=e.x*1.5+P.y*.32-.1;c+=vec3(1.,.97,.92)*(exp(-l*l*60.)*.10+exp(-(l-.2)*(l-.2)*420.)*.06)*av*k*step(.5,n.z); // éclat qui balaie la boîte quand elle pivote
  gl_FragColor=vec4(c,1.);`}
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` });
const poch = new T.Mesh(new T.PlaneGeometry(12, .87), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, stencilWrite: true, stencilRef: 1, stencilFunc: T.AlwaysStencilFunc, stencilZPass: T.ReplaceStencilOp })); poch.rotation.x = -Math.PI / 2; poch.position.set(0, 0, .015); poch.renderOrder = -5; miroir.add(poch);
const flou = (W, H, m, b) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.filter = 'blur(' + b + 'px)'; g.fillStyle = '#000'; g.fillRect(m, m, W - 2 * m, H - 2 * m); return new T.CanvasTexture(c); };
const tContact = flou(256, 128, 34, 13), tMur = flou(256, 256, 48, 15), carre = new T.PlaneGeometry(1, 1);
const ombreM = t => new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false });

function dem() { besoin = 3; }
let besoin = 3;
const toile = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
function lignes(g, t, w) { const l = []; let c = ''; for (const m of t.split(' ')) { if (c && g.measureText(c + ' ' + m).width > w) { l.push(c); c = m; } else c = c ? c + ' ' + m : m; } l.push(c); return l; }
const TR = 96, PA = 32; // atlas : [tranche][face][pastilles dessus / côté]
function atlas(j, im) {
  const [w, h] = FORME[j.s] || [1, 1], W = Math.round(w * 512), H = Math.round(h * 512), c = document.createElement('canvas'); c.width = TR + W + PA; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
  let cote = TON[j.s][2], haut = TON[j.s][1];
  if (im) { g.imageSmoothingQuality = 'high'; g.drawImage(im, TR, 0, W, H); const d = g.getImageData(TR + 2, 0, 24, H).data; let a = [0, 0, 0], n = 0; for (let i = 0; i < d.length; i += 16) { a[0] += d[i]; a[1] += d[i + 1]; a[2] += d[i + 2]; n++; } a = a.map(x => x / n); cote = 'rgb(' + a.map(x => Math.round(x * .6)).join() + ')'; haut = 'rgb(' + a.map(x => Math.round(x * .6 + 60)).join() + ')'; }
  else g.drawImage(couverture(j).image, TR, 0);
  g.drawImage(dos(j, cote).image, 0, 0, TR, H); g.fillStyle = haut; g.fillRect(TR + W, 0, PA, H / 2); g.fillStyle = cote; g.fillRect(TR + W, H / 2, PA, H / 2);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
function couverture(j) {
  const [w, h] = FORME[j.s] || [1, 1], c = TON[j.s];
  return toile(Math.round(w * 512), Math.round(h * 512), (g, W, H) => {
    const d = g.createLinearGradient(0, 0, W * .7, H); d.addColorStop(0, c[1]); d.addColorStop(1, c[2]); g.fillStyle = d; g.fillRect(0, 0, W, H);
    g.globalAlpha = .16; g.strokeStyle = c[3]; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(W * .86, H * .8, 40 + i * 46, 0, 7); g.stroke(); } g.globalAlpha = 1;
    let z = 74, l; do { g.font = '900 ' + z + 'px Raleway'; l = lignes(g, j.t, W - 72); z -= 4; } while ((l.length > 4 || l.some(x => g.measureText(x).width > W - 72)) && z > 34);
    g.fillStyle = c[3]; g.textBaseline = 'top'; l.forEach((x, i) => g.fillText(x, 36, 36 + i * (z + 4) * 1.06)); g.font = '800 34px Raleway'; g.globalAlpha = .85; g.textBaseline = 'bottom'; g.fillText(SYS[j.s], 36, H - 32);
  });
}
function dos(j, coul) { const h = (FORME[j.s] || [1, 1])[1]; return toile(128, Math.round(h * 512), (g, W, H) => { g.fillStyle = coul; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H - 26); g.rotate(-Math.PI / 2); let z = 50; do { g.font = '900 ' + z + 'px Raleway'; z -= 2; } while (g.measureText(j.t).width > H - 52 && z > 20); g.fillStyle = '#ffffffe8'; g.textBaseline = 'middle'; g.fillText(j.t, 0, 2); g.restore(); }); }
const geos = {};
function geo(s) {
  if (geos[s]) return geos[s]; const [w, h] = FORME[s] || [1, 1], g = new RoundedBoxGeometry(w, h, EPAIS, 2, .014), p = g.attributes.position, u = g.attributes.uv, W = Math.round(w * 512), A = TR + W + PA;
  g.translate(0, h / 2, 0); g.clearGroups();
  for (let i = 0; i < p.count; i++) { const gr = Math.floor(i / (p.count / 6)), fx = p.getX(i) / w + .5, fy = p.getY(i) / h, fz = p.getZ(i) / EPAIS + .5, cl = (x, a) => Math.max(a, Math.min(1 - a, x)); if (gr === 4) u.setXY(i, (TR + cl(fx, .002) * W) / A, cl(fy, .002)); else if (gr === 1) u.setXY(i, cl(fz, .02) * TR / A, cl(fy, .002)); else u.setXY(i, (TR + W + PA / 2) / A, gr === 2 ? .75 : .25); }
  return geos[s] = g;
}
class Boite {
  constructor(j, r, x) {
    this.j = j; this.r = r; this.x = x; [this.w, this.h] = FORME[j.s] || [1, 1]; this.v = { t: 0 };
    const t = atlas(j); this.m = new T.Mesh(geo(j.s), matBoite(t)); this.q = new T.Mesh(geo(j.s), matBoite(t, true));
    this.o = new T.Mesh(carre, ombreM(tContact)); this.o.rotation.x = -Math.PI / 2; this.p = new T.Mesh(carre, ombreM(tMur)); this.p.renderOrder = -2; this.o.renderOrder = -1;
    for (const m of [this.m, this.q, this.o, this.p]) m.frustumCulled = false;
    if (j.img) { const im = new Image(); im.onload = () => { this.im = im; const n = atlas(j, im); this.m.material.uniforms.map.value.dispose(); this.m.material.uniforms.map.value = this.q.material.uniforms.map.value = n; R.initTexture(n); dem(); }; im.src = j.img; }
    R.initTexture(t);
  }
  poser(dx) {
    const t = this.v.t, e = t * t * (3 - 2 * t), s = 1 + .1 * e, x = this.x + dx, ry = TOURNE * (1 - e) - e * x * .035, z = .02 + .3 * e, y = .055 * e, k = this.r.k, d = (x - spotX) / 2.6, l = Math.exp(-d * d) * k;
    this.m.position.set(x, y, z); this.m.rotation.y = ry; this.m.scale.setScalar(s); this.m.material.uniforms.av.value = 4 * t * (1 - t);
    this.q.position.set(x, -y, z); this.q.rotation.y = ry; this.q.scale.set(s, -s, s);
    const W = this.w * Math.cos(ry) + EPAIS * Math.sin(ry); this.o.position.set(x + .05, .002, z + .01); this.o.rotation.z = ry; this.o.scale.set(this.w * 1.4 * s, EPAIS * 2.5 * s, 1); this.o.material.opacity = .8 * (.4 + .6 * k);
    this.p.position.set(x + .16 + .16 * e, this.h * s * .46, -.415); this.p.scale.set(W * s * 1.6, this.h * s * 1.42, 1); this.p.material.opacity = .8 * l;
  }
}
/* ---- plaques de laiton ---- */
function plaque(nom, nb) {
  const c = document.createElement('canvas').getContext('2d'); c.font = '900 52px Raleway'; const a = c.measureText(nom).width; c.font = '800 44px Raleway'; const b = nb ? c.measureText(nb).width + 26 : 0, W = Math.ceil(a + b + 68), H = 92;
  const f = (enc, tex2) => toile(W, H, (g) => { { const d = g.createLinearGradient(0, 0, W * .25, H); d.addColorStop(0, '#fff0c0'); d.addColorStop(.35, '#e9bd68'); d.addColorStop(.62, '#c08a35'); d.addColorStop(1, '#f3d08a'); g.fillStyle = d; g.fillRect(0, 0, W, H); } if (enc) { for (let i = 0; i < H; i++) { g.fillStyle = 'rgba(' + (Math.random() < .5 ? '255,240,200' : '90,50,0') + ',' + Math.random() * .1 + ')'; g.fillRect(0, i, W, 1); } g.fillStyle = '#fff4cf'; g.fillRect(0, 0, W, 4); g.fillRect(0, 0, 4, H); g.fillStyle = '#6b430f'; g.fillRect(0, H - 5, W, 5); g.fillRect(W - 4, 0, 4, H); g.strokeStyle = '#7a5218'; g.lineWidth = 3; g.strokeRect(12, 12, W - 24, H - 24); g.strokeStyle = '#fff0c0aa'; g.lineWidth = 2; g.strokeRect(14.5, 14.5, W - 26, H - 26); } g.textBaseline = 'middle'; g.fillStyle = enc ? '#2a1703' : '#fff'; g.font = '900 52px Raleway'; g.fillText(nom, 34, H / 2 + 1); if (nb) { g.font = '800 44px Raleway'; g.fillStyle = enc ? '#5b3a0c' : '#fff'; g.fillText(nb, 34 + a + 26, H / 2 + 2); } });
  const k = .172 / H, m = new T.Mesh(new T.PlaneGeometry(W * k, .172), new T.MeshBasicMaterial({ map: f(true), toneMapped: false })); m.userData.w = W * k; R.initTexture(m.material.map); m.position.set(0, -.132, .462); return m;
}
/* ---- lancement : la pièce s'éteint, la boîte vient, la cartouche en sort, tourne et s'enfonce dans la console ---- */
const camL = new T.PerspectiveCamera(); camL.position.set(0, 1.2, 6.5); camL.updateMatrixWorld(); { const n = 1, f = 16, F2 = 1625; camL.projectionMatrix.makePerspective(-960 / F2, 960 / F2, 182 / F2, -898 / F2, n, f); camL.projectionMatrixInverse.copy(camL.projectionMatrix).invert(); }
const LL = { ton: { value: new T.Color() }, k: { value: 1 }, f: { value: 1 }, sx: { value: 0 }, bas: { value: -1 }, feu: { value: 0 } };
const GL = new T.Scene(), GC = new T.Scene(), uC = { b: { value: tex(CB) }, s: { value: tex(CS) }, n: { value: tex(CN) }, corps: { value: new T.Color() }, ton: { value: new T.Color() }, k: { value: 0 }, feu: { value: 0 } };
const coque = new T.Mesh(new T.PlaneGeometry(1500, 420), new T.ShaderMaterial({ uniforms: uC, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D b,s,n;uniform vec3 corps,ton;uniform float k,feu;void main(){vec4 B=texture2D(b,v);vec3 S=texture2D(s,v).rgb,N=texture2D(n,v).rgb;float blanc=smoothstep(.75,1.,N.g);vec3 c=(max(B.rgb-S,0.)*corps*1.75+S*1.5)*k+(N*ton*2.1+vec3(blanc*.55))*feu;gl_FragColor=vec4(c,B.a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` })); GC.add(coque);
const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, 1], [.12, .72], [.3, .34], [.55, .11], [.8, .022], [1, 0]].forEach(([p, a]) => d.addColorStop(p, 'rgba(255,255,255,' + a + ')')); g.fillStyle = d; g.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c); })();
const lueur = () => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: halo, transparent: true, blending: T.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false, side: T.DoubleSide })); return m; };
const GH = new T.Scene(), hFente = lueur(), hLarge = lueur(), hLigne = lueur(); GH.add(hLarge, hFente, hLigne);
const NP = 36, gP = new T.BufferGeometry(); gP.setAttribute('position', new T.BufferAttribute(new Float32Array(NP * 3), 3)); const braises = new T.Points(gP, new T.PointsMaterial({ map: halo, size: 13, sizeAttenuation: false, transparent: true, blending: T.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false })), pv = Array.from({ length: NP }, () => [Math.random(), Math.random(), Math.random(), Math.random()]); braises.frustumCulled = false; GH.add(braises);
const FC = { gb: [1.5, 1.7, 1.18, 1.14, '#8d8f9b'], gbc: [1.5, 1.7, 1.18, 1.14, '#30323d'], gba: [1.62, 1.42, 1.3, .92, '#4c4f61'], nes: [1.56, 1.86, .98, 1.36, '#a3a3a8'], snes: [1.86, 1.34, 1.34, .92, '#b9b6c6'], md: [1.62, 1.44, 1.24, .92, '#1b1c22'] };
const gC = {};
function geoCart(s) {
  if (gC[s]) return gC[s]; const [w, h] = FC[s], a = w / 2, r = .07, q = new T.Shape(); q.moveTo(-a + .1, 0); q.lineTo(a - .1, 0); q.lineTo(a - .1, .16); q.lineTo(a, .2); q.lineTo(a, h - r); q.quadraticCurveTo(a, h, a - r, h); q.lineTo(-a + r, h); q.quadraticCurveTo(-a, h, -a, h - r); q.lineTo(-a, .2); q.lineTo(-a + .1, .16); q.closePath();
  const g = new T.ExtrudeGeometry(q, { depth: .13, bevelEnabled: true, bevelThickness: .022, bevelSize: .02, bevelSegments: 3, curveSegments: 6 }); g.translate(0, -h / 2, -.065); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const fx = Math.max(.01, Math.min(.99, p.getX(i) / (w + .04) + .5)), fy = Math.max(.01, Math.min(.99, p.getY(i) / (h + .04) + .5)); if (n.getZ(i) > .5) u.setXY(i, fx * .48, fy); else if (n.getZ(i) < -.5) u.setXY(i, .5 + (1 - fx) * .46, fy); else u.setXY(i, .985, .5); } g.clearGroups(); return gC[s] = g;
}
function texCart(j, face) { // face, dos et couleur du plastique dans la même image
  const [w, h, lw, lh, c] = FC[j.s], E = 420, W = Math.round(w * E), H = Math.round(h * E), T0 = Math.round(W / .48);
  return toile(T0, H, g => {
    g.fillStyle = c; g.fillRect(0, 0, T0, H); const fonce = (x, y, a, b, o) => { g.fillStyle = 'rgba(0,0,0,' + o + ')'; g.fillRect(x, y, a, b); }, clair = (x, y, a, b, o) => { g.fillStyle = 'rgba(255,255,255,' + o + ')'; g.fillRect(x, y, a, b); };
    for (const x0 of [0, T0 * .5]) { const y = H * .045, hh = H * .075; for (let i = 0; i < 12; i++) { const x = x0 + W * (i < 6 ? .09 + i * .035 : .72 + (i - 6) * .035); fonce(x, y, 7, hh, .5); clair(x + 7, y, 2, hh, .22); } fonce(x0 + W * .36, y + hh * .2, W * .28, hh * .6, .3); clair(x0 + W * .36, y + hh * .8, W * .28, 2, .25); }
    const LW = lw * E, LH = lh * E, x = (W - LW) / 2, y = H * .16; fonce(x - 9, y - 9, LW + 18, LH + 18, .45); clair(x - 9, y + LH + 9, LW + 18, 2, .3); g.save(); g.beginPath(); g.roundRect(x, y, LW, LH, 14); g.clip(); const r = Math.max(LW / face.width, LH / face.height), a = face.width * r, b = face.height * r; g.imageSmoothingQuality = 'high'; g.drawImage(face, x + (LW - a) / 2, y, a, b); g.restore();
    const X = T0 * .5 + W * .06; for (let i = 0; i < 4; i++) for (const [vx, vy] of [[.02, .2], [.8, .2], [.02, .86], [.8, .86]]) if (i === 0) { g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(X + W * vx + 20, H * vy, 13, 0, 7); g.fill(); } fonce(T0 * .5 + W * .2, H * .3, W * .5, H * .42, .1); clair(T0 * .5 + W * .2, H * .72, W * .5, 2, .15);
  });
}
let lan = null; const lisse = (a, b, t) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); }, sorti = x => 1 - Math.pow(1 - x, 3), pct = (a, b, t) => Math.max(0, Math.min(1, (t - a) / (b - a)));
function lancer(vide) {
  if (lan) return; const b = choisi(), j = b.j, img = b.im || couverture(j).image, tc = texCart(j, img), cart = new T.Mesh(geoCart(j.s), matBoite(tc, false, LL)), bo = new T.Mesh(geo(j.s), matBoite(b.m.material.uniforms.map.value, false, { ...LL, bas: { value: -1 }, k: { value: 1 } }));
  cart.frustumCulled = bo.frustumCulled = false; const z = .32, e = F / (D - z), px = (b.x + (rangs[y].cx || 0)) * e, py = 344 * 0 + (Y0 - 344) + (CY - .055 - b.h * .55) * e; // place de la boîte à l'écran au départ
  LL.ton.value.set(TON[j.s][0]); uC.ton.value.set(TON[j.s][0]); uC.corps.value.set(TON[j.s][1]).lerp(tmp.set(TON[j.s][2]), .25); LL.sx.value = 0; GL.clear(); GL.add(cart, bo);
  lan = { t: 0, b, j, cart, bo, tc, x0: px / 250, y0: (482 - py) / 250, vide, hc: FC[j.s][1], sc: Math.min(1, b.w * 1.62 * .92 / (FC[j.s][0] + .04)) }; if (!vide) { $('haut').style.opacity = 0; jouerSon('lancement', .65); { const v = 'ABC'[essaiSon++ % 3]; try { localStorage.setItem('essaiSon', essaiSon % 3); } catch (e) { /* rien */ } jouerSon('clac' + v, 1, POSE - .06); $('version').textContent = 'Son ' + v; $('version').style.opacity = 1; noter('son ' + v); } noter('lancement ' + j.t); } besoin = 3;
}
const FIN = 3.12, IMPACT = 1.96, POSE = 1.74; let essaiSon = 0; try { essaiSon = +localStorage.getItem('essaiSon') || 0; } catch (e) { /* rien */ }
function finLancer(annule) { const l = lan; if (!l) return; lan = null; l.tc.dispose(); GL.clear(); l.cart.material.dispose(); l.bo.material.dispose(); if (l.vide) return; if (annule || !partir(l.j)) { retourLum = 0; $('haut').style.opacity = 1; } $('version').style.opacity = 0; besoin = 3; }
let retourLum = 1;
function scene(l) {
  const t = l.t, h = l.b.h, a = sorti(pct(0, .5, t)), S0_ = 1.1 * (F / (D - .32)) / 250, S = S0_ + (1.62 - S0_) * a, chute = Math.pow(pct(.98, 1.42, t), 2.2), noir = 1 - lisse(2.68, 3.07, t), sc0 = l.sc, cy = 1.72 - l.hc * sc0 - h * .81;
  l.bo.visible = t < 1.42; l.bo.scale.setScalar(S); l.bo.position.set(l.x0 * (1 - a), (l.y0 - h * .55 * S0_) * (1 - a) + (cy - h * .5 * S) * a - chute * 5.2, .1 * a); l.bo.rotation.set(chute * .35, Math.sin(a * Math.PI) * -.32, 0); l.bo.material.uniforms.k.value = (1 - chute * .7) * noir; l.bo.material.uniforms.av.value = Math.sin(a * Math.PI);
  // cartouche : cachée dans la boîte, elle monte, avance en tournant, puis plonge
  const m = lisse(.5, .98, t), v = lisse(.98, 1.58, t), en = .56 * Math.pow(pct(1.6, POSE, t), 2) + .1 * pct(POSE + .02, 1.88, t) + .34 * Math.pow(pct(1.88, IMPACT, t), 1.7), reb = t > IMPACT ? Math.exp(-(t - IMPACT) * 16) * Math.sin((t - IMPACT) * 60) * .02 : 0, c = l.hc;
  const sc = sc0 + (1 - sc0) * v, c0 = c * sc0, yb = cy + (h * S - c0) * .5 - .1, yh = cy + h * S * .5 + c0 * .5 + .02, yv = .28, yf = -1.1 - .5 + c * .5 - .1; const y1 = yb + (yh - yb) * m; l.cart.visible = t > .45; l.cart.scale.setScalar(sc);
  l.cart.position.set(0, (y1 + (yv - y1) * v) + (yf - yv) * en + reb, .1 * a * (1 - v) + Math.sin(v * Math.PI) * .75); l.cart.rotation.set(Math.sin(v * Math.PI) * .12, v * Math.PI * 2, 0); l.cart.material.uniforms.av.value = Math.sin(v * Math.PI); l.cart.material.uniforms.k.value = noir;
  LL.k.value = noir; LL.f.value = noir;
  const monte = sorti(pct(.9, 1.5, t)), choc = t > IMPACT ? Math.exp(-(t - IMPACT) * 15) * Math.cos((t - IMPACT) * 55) * 9 : 0, oy = (1 - monte) * 440 + choc;
  coque.position.set(960, 660 + 210 + oy, 0); uC.k.value = noir * lisse(.9, 1.4, t); LL.bas.value = (1080 - 784 - oy) * (niveau > 1 ? .75 : 1);
  const al = t < IMPACT + .06 ? 0 : t < IMPACT + .11 ? .7 : t < IMPACT + .15 ? .15 : Math.min(1, .55 + (t - IMPACT - .15) * 1.6), ec = Math.exp(-Math.max(0, t - IMPACT - .06) * 5) * (t > IMPACT + .06 ? 1 : 0), ouv = lisse(2.22, 3.02, t);
  uC.feu.value = al * noir; LL.feu.value = al * 1.1 * noir; const T0 = tmp.set(TON[l.j.s][0]);
  hFente.position.set(960, 752 + oy, 0); hFente.scale.set(1150 + ouv * 1500, 420 + ouv * 1500, 1); hFente.material.color.copy(T0).multiplyScalar((.36 * al + .42 * ec) * noir);
  hLarge.position.set(960, 700, 0); hLarge.scale.set(2600 + ouv * 1400, 1700 + ouv * 1600, 1); hLarge.material.color.copy(T0).multiplyScalar((.26 * al + .3 * ec + .5 * ouv) * noir);
  hLigne.position.set(960, 979 + oy, 0); hLigne.scale.set(1700, 170, 1); hLigne.material.color.copy(T0).multiplyScalar(.35 * al * noir);
  const q = gP.attributes.position, tt = Math.max(0, t - IMPACT); for (let i = 0; i < NP; i++) { const w = pv[i], x = 960 + (w[0] - .5) * 520 + (w[1] - .5) * 260 * tt, yy = 752 - (170 + 520 * w[2]) * tt * (1 - .28 * tt); q.setXYZ(i, x, yy, 0); } q.needsUpdate = true; braises.visible = tt > 0; braises.material.color.copy(T0).lerp(vif2, .5).multiplyScalar(Math.max(0, 1 - tt / 1.05) * noir * .9);
  return 1 - lisse(0, .42, t);
}
const vif2 = new T.Color('#fff');
/* ---- sons ---- */
let ac = null; const sons = {}; let dernierToc = 0;
function preparerSons() { try { ac = new AudioContext(); } catch (e) { return; } Object.entries({ toc0: S0, toc1: S1, toc2: S2, etage: SE, lancement: SL, clacA: KA, clacB: KB, clacC: KC }).forEach(([n, d]) => ac.decodeAudioData(d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength)).then(b => { sons[n] = b; }).catch(e => noter('son ' + n + ' ' + e.message))); }
let voix = null;
function jouerSon(n, vol, dans) { if (!ac || !sons[n]) return; if (ac.state !== 'running') ac.resume(); const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = sons[n]; if (n.startsWith('toc')) s.playbackRate.value = .97 + Math.random() * .06; g.gain.value = vol; s.connect(g).connect(ac.destination); g.gain.value = vol; s.start(ac.currentTime + (dans || 0)); if (n === 'lancement') voix = [g]; else if (dans) voix.push(g); }
function toc() { const t = performance.now(); if (t - dernierToc < 60) return; dernierToc = t; jouerSon('toc' + Math.floor(Math.random() * 3), .55); }
/* ---- étagères ---- */
let rangs = [], y = 0, defile = 0, manette = false;
const pas = w => w * Math.cos(TOURNE) + EPAIS * Math.sin(TOURNE) + ECART, GAUCHE = -3.38;
function ranger(jeux) {
  const lots = [], der = jeux.filter(j => j.p).sort((a, b) => b.p - a.p).slice(0, 6); if (der.length) lots.push([{ nom: 'Reprendre', l: der, seul: 1 }]); let place = 0;
  Object.keys(SYS).forEach(s => { const l = jeux.filter(j => j.s === s); if (!l.length) return; const w = l.length * pas((FORME[s] || [1])[0]) + .3, d = lots[lots.length - 1]; if (d && !d[0].seul && place + w < 7.6) { d.push({ nom: SYS[s], l }); place += w; } else { lots.push([{ nom: SYS[s], l }]); place = w; } });
  rangs = lots.map((g, n) => { const r = { n, b: [], p: [], x: 0, vx: 0, k: n ? 0 : 1, i: 0, ton: new T.Color(TON[g[0].l[0].s][0]) }; let x = GAUCHE; g.forEach(o => { const x0 = x; o.l.forEach(j => { const w = pas((FORME[j.s] || [1])[0]); r.b.push(new Boite(j, r, x + (w - ECART) / 2)); x += w; }); const p = plaque(o.nom, o.seul ? '' : o.l.length + (o.l.length > 1 ? ' jeux' : ' jeu')); r.p.push({ m: p, a: x0, z: x - ECART }); x += .3; }); r.fin = x - .3 - ECART; return r; });
}
const choisi = () => rangs[y].b[rangs[y].i];
function viser() { const r = rangs[y], b = choisi(); let x = r.cx || 0; if (b.x + x < -2.55) x = -2.55 - b.x; if (b.x + x > 2.55) x = 2.55 - b.x; r.cx = Math.max(Math.min(0, 3.42 - r.fin), Math.min(0, x)); besoin = 3; texte(); }
const vif = new T.Color(), tmp = new T.Color(); vif.set('#fff');
function avancer(dt) {
  let bouge = false; const vers = (a, b, v) => { const d = b - a; if (Math.abs(d) < .0006) return b; bouge = true; return a + d * (1 - Math.exp(-dt * v)); };
  defile = vers(defile, y, 9); rangs.forEach((r, n) => { r.x = vers(r.x, r.cx || 0, 9); r.k = vers(r.k, n === y ? 1 : 0, 8); r.b.forEach((b, i) => { b.v.t = vers(b.v.t, n === y && i === r.i ? 1 : 0, 9); }); });
  const c = choisi(); tmp.set(TON[c.j.s][0]); ['r', 'g', 'b'].forEach(k => { vif[k] = vers(vif[k], tmp[k], 6); }); spotX = vers(spotX, c.x + (rangs[y].cx || 0), 10); return bouge;
}
let spotX = GAUCHE;
function dessiner() {
  R.setRenderTarget(null); R.clear(); const nuit = lan ? scene(lan) : retourLum;
  if (nuit > .004) rangs.forEach((r, n) => {
    const Y = Y0 + (n - defile) * PLAQUE; if (Y > HAUTE || Y < -PLAQUE * .9) return;
    const ton = r.k > .5 || r.p.length > 1 && r.k > 0 ? vif : r.ton, sort = Math.max(0, Math.min(1, 1 - (defile - n) * 1.4)) * nuit, f = (.3 + .7 * r.k) * sort;
    uni.ton.value.copy(ton).lerp(tmp.set('#fff'), .03); uni.a.value = 2.1 * f; uni.b.value = .5 * r.k * sort; uni.px.value = 960 + spotX * 252; pan.position.y = Y + PLAQUE / 2; R.render(fond, orth);
    cadrer(Y); corps.children.length = 0; miroir.children.length = 1; const x2 = LARG / 2 / 250 + .8;
    r.b.forEach(b => { if (Math.abs(b.x + r.x) > x2 || lan && lan.b === b) return; b.poser(r.x); corps.children.push(b.p, b.o, b.m); miroir.children.push(b.q); });
    r.p.forEach(p => { const w = p.m.userData.w; p.m.position.x = Math.max(p.a + r.x, Math.min(GAUCHE - .02, p.z + r.x - w)) + w / 2; corps.children.push(p.m); });
    r.p.forEach(p => p.m.material.color.setScalar((.13 + .75 * r.k) * sort + .02 * nuit));
    LUM.ton.value.copy(ton); LUM.k.value = r.k * sort; LUM.f.value = f; LUM.sx.value = spotX;
    R.clearDepth(); if (niveau < 1) { R.clearStencil(); corps.visible = false; miroir.visible = true; R.render(M, cam); R.clearDepth(); } miroir.visible = false; corps.visible = true; R.render(M, cam);
  });
  if (lan) { R.clearDepth(); R.render(GC, orth); R.render(GL, camL); R.render(GH, orth); }
}
let lent = 0, av = 0, mes = [], suite = false, niveau = 0; const lignes_ = [], idTv = 'acc' + Date.now().toString(36);
function noter(t) { lignes_.push(new Date().toTimeString().slice(0, 8) + ' ' + t); clearTimeout(noter.t); noter.t = setTimeout(() => { try { const x = new XMLHttpRequest(); x.open('POST', 'https://koalatv-dae7b-default-rtdb.europe-west1.firebasedatabase.app/h/dbgkoalatv/' + idTv + '.json?x-http-method-override=PUT', true); x.setRequestHeader('Content-Type', 'text/plain'); x.send(JSON.stringify({ v: 'accueil-retro 1.5.0', ua: navigator.userAgent, at: Date.now(), l: lignes_.slice(-150) })); } catch (e) { /* hors ligne */ } }, 1500); }
window.onerror = (m, f, l) => noter('ERREUR ' + m + ' ' + l);
let calc = 0, calcP = 0, chauffe = 40;
function mesurer(ms) { // images trop lentes : on allège, d'abord les reflets, puis la finesse
  if (chauffe > 0) { chauffe--; return; } mes.push(ms); if (mes.length < 90) return; mes.sort((a, b) => a - b); const med = mes[45], p95 = mes[85]; noter('niveau ' + niveau + ' : ' + med.toFixed(1) + ' ms par image, 95 % sous ' + p95.toFixed(1) + ', pire ' + mes[89].toFixed(0) + ', ratées ' + mes.filter(x => x > 25).length + ' ; calcul ' + (calc / 90).toFixed(1) + ' ms, pire ' + calcP.toFixed(0)); mes = []; calc = calcP = 0; if (med > 21 || p95 > 30) lent++; else lent = 0; if (lent > 1 && niveau < 2) { lent = 0; niveau++; if (niveau === 2) R.setPixelRatio(.75); }
}
function tour(t) { requestAnimationFrame(tour); manettes(); const b = t - av, dt = Math.min(.05, b / 1000 || .016); av = t; if (lan) { lan.t += dt; besoin = 2; if (lan.t > FIN) finLancer(); } else if (retourLum < 1) { retourLum = Math.min(1, retourLum + dt * 2.2); besoin = 2; } if (avancer(dt)) besoin = 2; if (besoin > 0) { besoin--; if (suite && b < 200) mesurer(b); suite = true; const c = performance.now(); dessiner(); const d = performance.now() - c; calc += d; if (d > calcP) calcP = d; } else suite = false; }
let pav = null, rep = 0, der = {}; const DIR = { 12: 'h', 13: 'b', 14: 'g', 15: 'd' };
function une(d, src) { const t = performance.now(), x = der[d]; if (x && x.s !== src && t - x.t < 250) return; der[d] = { t, s: src }; if (lan) { if (d === 'retour' && lan.t < 1.7) { if (voix) voix.forEach(g => g.gain.setTargetAtTime(0, ac.currentTime, .03)); finLancer(true); } return; } if (d === 'retour') { location.href = '../index.html'; return; } if (d === 'ok') { lancer(); return; } manette = src === 'm'; aller(d); texte(); }
function manettes() {
  let l = []; try { l = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected); } catch (e) { /* rien */ }
  if (manettes.n !== l.length) { manettes.n = l.length; $('iPad').classList.toggle('ok', l.length > 0); } let d = ''; for (const p of l) { for (const k in DIR) if (p.buttons[k] && p.buttons[k].pressed) d = DIR[k]; const [a, b] = p.axes; if (a < -.6) d = 'g'; if (a > .6) d = 'd'; if (b < -.6) d = 'h'; if (b > .6) d = 'b'; if (p.buttons[1] && p.buttons[1].pressed) d = 'retour'; if (p.buttons[0] && p.buttons[0].pressed) d = 'ok'; }
  const t = performance.now(); if (pav === null) pav = d; else if (d !== pav) { pav = d; rep = t + 380; if (d) une(d, 'm'); } else if (d && d !== 'retour' && d !== 'ok' && t > rep) { rep = t + 130; une(d, 'm'); }
}
/* ---- bandeau ---- */
const quand = t => { const j = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return j < 1 ? 'Joué aujourd’hui' : j < 2 ? 'Joué hier' : j < 31 ? 'Joué il y a ' + j + ' jours' : 'Joué il y a longtemps'; };
const dess = { croix: '<path d="M5 5l14 14M19 5L5 19"/>', carre: '<path d="M5 5h14v14H5z"/>', triangle: '<path d="M12 4l9 16H3z"/>' };
function texte() { const j = choisi().j, n = $('nom'); n.textContent = j.t; n.className = j.t.length > 30 ? 'long' : ''; $('det').textContent = SYS[j.s] + '  ·  ' + (j.p ? quand(j.p) : 'Jamais joué'); $('haut').style.setProperty('--ton', TON[j.s][0]);
  const t = (d, x) => '<span><i class="tch">' + (dess[d] ? '<svg viewBox="0 0 24 24">' + dess[d] + '</svg>' : d) + '</i>' + x + '</span>'; const h = t(manette ? 'croix' : 'OK', j.r ? 'Reprendre' : 'Jouer') + (manette ? t('carre', 'Options') + t('triangle', 'Chercher') : ''); if (h !== texte.h) { texte.h = h; $('aide').innerHTML = h; } }
function aller(d) { const r = rangs[y]; if (d === 'g' && r.i > 0) r.i--; else if (d === 'd' && r.i < r.b.length - 1) r.i++; else if (d === 'h' && y > 0 || d === 'b' && y < rangs.length - 1) { const m = choisi().x + (r.cx || 0); y += d === 'h' ? -1 : 1; const q = rangs[y]; let e = 9; q.b.forEach((b, i) => { const k = Math.abs(b.x + (q.cx || 0) - m); if (k < e) { e = k; q.i = i; } }); } else return; if (d === 'h' || d === 'b') jouerSon('etage', .7); else toc(); viser(); }
function partir(j) { // dans l'aperçu, seuls les jeux libres fournis avec le test se lancent vraiment
  if (!j.img) { $('det').textContent = 'Jeu d’exemple : essaie Varooom 3D, µCity ou Nova the Squirrel'; return false; } noter('jeu ' + j.s); location.href = '../index.html#jouer=' + ({ snes: 'sfc' }[j.s] || j.s); return true;
}
document.addEventListener('keydown', e => { const d = { 37: 'g', 38: 'h', 39: 'd', 40: 'b' }[e.keyCode]; if (d) { une(d, 'c'); e.preventDefault(); } else if (e.keyCode === 13) { if (!e.repeat) une('ok', 'c'); } else if (e.keyCode === 461 || e.keyCode === 27 || e.keyCode === 8) { e.preventDefault(); une('retour', 'c'); } });
const heure = () => { const d = new Date(); $('heure').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }; setInterval(heure, 5000); heure();
window.essai = { cout: n => { const g = R.getContext(), px = new Uint8Array(4); let j = 0; const t = performance.now(); for (let i = 0; i < n; i++) { const a = performance.now(); dessiner(); j += performance.now() - a; g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } return [(j / n).toFixed(2), ((performance.now() - t) / n).toFixed(1), R.info.render.calls]; }, aller, manette: v => { manette = v; $('iPad').classList.toggle('ok', v); $('iNua').classList.add('ok'); texte(); }, image: dt => { avancer(dt); dessiner(); besoin = 0; }, lancer, temps: t => { lan.t = t; dessiner(); besoin = 0; }, fige: () => { for (let i = 0; i < 90; i++) avancer(.05); dessiner(); besoin = 0; } };
Promise.all([700, 800, 900].map(p => document.fonts.load(p + ' 40px Raleway', 'é'))).then(() => { ranger(window.DEMO || []); preparerSons(); const h = /retour=(\w+)/.exec(location.hash); if (h) { const s = { sfc: 'snes' }[h[1]] || h[1]; rangs.some((q, n) => { const i = q.b.findIndex(b => b.j.s === s && b.j.img); if (i < 0) return false; y = n; q.i = i; defile = n; return true; }); retourLum = 0; } viser(); { for (let i = 0; i < 40; i++) avancer(.05); lancer(true); lan.t = 1.9; dessiner(); lan.t = .3; dessiner(); finLancer(); dessiner(); } const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); noter('puce ' + (x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '?')); requestAnimationFrame(tour); });

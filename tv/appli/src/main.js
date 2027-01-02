import * as T from 'three';
import CB from './img/co_blanc.webp';
import CS from './img/co_brillance.webp';
import CN from './img/co_neon.webp';
import S0 from './sons/toc0.mp3';
import S1 from './sons/toc1.mp3';
import S2 from './sons/toc2.mp3';
import SE from './sons/etage.mp3';
import KA from './sons/clac.mp3';
import SL from './sons/lancement.mp3';
import LED from './img/led.webp';
import CLE from './img/cle.webp';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { FORME, PA, SYS, TON, TR, atlas } from './atlas.js';
import * as AT from './fil.js';
import { $, attendre, delai, noter, VERSION } from './outils.js';
import * as S from './stock.js';
import * as N from './nuage.js';
import * as DEPOT from './roms.js';
import * as TC from './touches.js';
import * as RX from './recevoir.js';
import * as G from './jeu.js';
import { rendus, portable } from './image.js';
import { adoucir } from './son.js';
import * as C from './codes.js';
import { CONSOLES, Posee, Film, toileEcran, dessin } from './cine.js';
const EPAIS = .24, ECART = .3;
// lampe de la pièce : fraîche le matin, claire à midi, dorée le soir, tamisée la nuit
const JOUR = { value: new T.Color(1, .74, .5) }, DOUCE = { value: new T.Color(1, .965, .91) }, HEURES = [[0, .78, .47, .28], [6, .8, .52, .36], [8.5, .98, .82, .66], [13, 1.06, .93, .8], [17, 1.05, .82, .58], [19.5, 1, .7, .43], [22, .86, .55, .33], [24, .78, .47, .28]];
const AMB = { value: new T.Color(0, 0, 0) };
function eclairer(h) { let i = 0; while (h > HEURES[i + 1][0]) i++; const a = HEURES[i], b = HEURES[i + 1], t = (h - a[0]) / (b[0] - a[0]), c = [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * t); JOUR.value.setRGB(...c); const m = Math.max(...c); AMB.value.setRGB(...c.map(x => x * .05 * Math.pow(m, 6))); DOUCE.value.setRGB(...c.map((x, k) => ([1, .985, .95][k] * .55 + x / m * .45) * (.7 + .3 * m))); }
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
const fond = new T.Scene(), uni = { led: { value: tex(LED) }, cle: { value: tex(CLE) }, ton: { value: new T.Color() }, jour: JOUR, ja: AMB, a: { value: 1 }, b: { value: 1 }, px: { value: 960 }, amb: { value: .02 } };
const pan = new T.Mesh(new T.PlaneGeometry(LARG, PLAQUE), new T.ShaderMaterial({ uniforms: uni, depthTest: false, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 v;uniform sampler2D led,cle;uniform vec3 ton,jour,ja;uniform float a,b,px,amb;
  float bruit(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){vec2 u=vec2(v.x,1.-v.y);vec3 L=texture2D(led,u).rgb,C=texture2D(cle,u).rgb;
  vec2 q=vec2((v.x*1920.-px)/360.,(v.y*500.-330.)/260.);float s=exp(-dot(q,q)*1.15);
  float bord=smoothstep(0.,.16,v.x)*smoothstep(1.,.84,v.x);
  float g=dot(L,vec3(.25,.35,.4));L=mix(L,vec3(g*1.25),.62);vec3 c=L*ton*a*(.35+.65*bord)+C*(jour*s*b*1.25+ton*amb*a+ja*a*(.5+.5*bord));
  c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),-.08);c=max(c,0.);
  gl_FragColor=linearToOutputTexel(vec4(c,1.));gl_FragColor.rgb+=(bruit(gl_FragCoord.xy)-.5)/255.;}` }));
pan.position.x = LARG / 2; fond.add(pan);
/* ---- lumière des boîtes : calculée d'un coup dans un seul programme, sans ombres portées en direct (trop lourdes pour la TV) ---- */
const M = new T.Scene(), corps = new T.Group(), miroir = new T.Group(); M.add(corps, miroir); M.matrixAutoUpdate = false;
const LUM = { jour: DOUCE, ton: { value: new T.Color() }, k: { value: 1 }, f: { value: 1 }, sx: { value: 0 } };
const matBoite = (map, reflet, G) => new T.ShaderMaterial({ uniforms: { ...(G || LUM), map: { value: map }, av: { value: 0 } }, transparent: !!reflet, ...(reflet ? { stencilWrite: true, stencilRef: 1, stencilFunc: T.EqualStencilFunc, side: T.FrontSide } : {}),
  vertexShader: `varying vec2 u;varying vec3 P,N;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);P=p.xyz${G ? '*vec3(1.,1.,1.)' : ''};N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader: `precision mediump float;${G ? 'uniform float bas,feu;' : ''}varying vec2 u;varying highp vec3 P;varying vec3 N;uniform sampler2D map;uniform vec3 ton,jour;uniform float k,f,sx,av;
  void main(){${G ? 'if(gl_FragCoord.y<bas)discard;' : ''}vec3 n=normalize(N),v=normalize(${G ? 'vec3(0.,1.2,6.5)' : 'vec3(0.,3.,13.)'}-P),b=texture2D(map,u).rgb;
  ${reflet ? `vec3 c=b*(ton*.25*f+.34*k+.04)*.42;gl_FragColor=vec4(c,.55*f);` : `
  float d=(P.x-sx)/2.9,s=exp(-d*d)*k;
  vec3 kl=normalize(vec3(sx-2.6,5.4,9.)-P);
  float face=max(dot(n,vec3(-.177,.294,.939)),0.),cle=max(dot(n,kl),0.),haut=max(dot(n,vec3(0.,.94,-.34)),0.);
  vec3 c=b*(jour*(face*(.1+.5*k)+cle*s*.92)+ton*(haut*1.15+.07)*f+.012);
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
// Images des boîtes : fabriquées une par une, les plus proches d'abord, et gardées d'une étagère à l'autre
const vide = (() => { const t = new T.DataTexture(new Uint8Array([10, 10, 16, 255]), 1, 1); t.needsUpdate = true; return t; })(), habits = new Map(); let couture = false;
const habit = j => { let h = habits.get(j.k); if (!h) habits.set(j.k, h = { t: null, boites: new Set() }); return h; };
const texture = im => { const t = new T.Texture(im); t.flipY = !(im instanceof ImageBitmap); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; };
const signature = j => '1|' + j.s + '|' + (j.v ? 1 : 0) + '|' + j.t; // change si le dessin d'une boîte doit être refait
/** Boîte prête à poser. Dessinée une seule fois, puis relue telle quelle aux ouvertures suivantes. */
async function coudre(j) {
  const h = habit(j); if (h.fait) return; h.fait = true; let im = null;
  try { const g = await S.reglage('boite:' + j.k, null); if (g && g.v === signature(j)) im = await createImageBitmap(g.b, { imageOrientation: 'flipY' }); } catch (e) { noter('boîte gardée illisible ' + j.t); }
  if (!im) {
    neuves++; let b = null; try { b = await S.lire('pochettes', j.k); } catch (e) { noter('pochette illisible ' + j.t); } const d = { t: j.t, s: j.s, v: j.v }; b = b && b.size ? b : null;
    try { const r = await AT.demander('boite', { j: d, b }); im = r.im; S.regler('boite:' + j.k, { v: signature(j), b: r.b }).catch(e => noter('boîte non gardée : ' + e.message)); } catch (e) { noter('boîte « ' + j.t + ' » : ' + e.message); let p = null; try { if (b) p = await createImageBitmap(b); } catch (x) { /* sans image */ } im = atlas(d, p); }
  }
  h.t = texture(im); R.initTexture(h.t); h.boites.forEach(x => x.habiller(h)); dem();
}
const image = () => new Promise(requestAnimationFrame); let neuves = 0;
/** Habille tous les jeux donnés avant de les montrer. À l'ouverture, quatre à la fois ; si l'accueil est affiché, une par une sans le gêner. */
async function toutHabiller(l, avance) {
  const reste = l.filter(j => SYS[j.s] && !habit(j).fait), total = reste.length; if (!total) return; const calme = rangs.length > 0 && !visible('ouv'), t0 = performance.now(); let n = 0; neuves = 0; couture = true; pire = 0;
  const un = async () => { for (let j; (j = reste.shift());) { await coudre(j); n++; if (avance && neuves > 2) avance(n, total); if (calme) { await image(); await image(); } } };
  try { await Promise.all(Array.from({ length: calme ? 1 : 4 }, un)); } finally { couture = false; chauffe = Math.max(chauffe, 20); noter(total + ' boîtes prêtes en ' + Math.round(performance.now() - t0) + ' ms, dont ' + neuves + ' dessinées'); }
}
/** Face de la boîte, pour l'étiquette de la cartouche. */
function face(j) { const h = habit(j), im = h.t ? h.t.image : atlas(j, null), c = document.createElement('canvas'); c.width = im.width - TR - PA; c.height = im.height; const g = c.getContext('2d'); if (im instanceof ImageBitmap) { g.translate(0, c.height); g.scale(1, -1); } g.drawImage(im, -TR, 0); return c; }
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
    const h = habit(j), t = h.t || vide; h.boites.add(this); this.m = new T.Mesh(geo(j.s), matBoite(t)); this.q = new T.Mesh(geo(j.s), matBoite(t, true));
    this.o = new T.Mesh(carre, ombreM(tContact)); this.o.rotation.x = -Math.PI / 2; this.p = new T.Mesh(carre, ombreM(tMur)); this.p.renderOrder = -2; this.o.renderOrder = -1;
    for (const m of [this.m, this.q, this.o, this.p]) m.frustumCulled = false;
  }
  habiller(h) { this.m.material.uniforms.map.value = this.q.material.uniforms.map.value = h.t; }
  jeter() { const h = habits.get(this.j.k); if (h) h.boites.delete(this); for (const m of [this.m, this.q, this.o, this.p]) m.material.dispose(); }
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
const LL = { jour: DOUCE, ton: { value: new T.Color() }, k: { value: 1 }, f: { value: 1 }, sx: { value: 0 }, bas: { value: -1 }, feu: { value: 0 } };
const GL = new T.Scene(), GC = new T.Scene(), uC = { b: { value: tex(CB) }, s: { value: tex(CS) }, n: { value: tex(CN) }, corps: { value: new T.Color() }, ton: { value: new T.Color() }, k: { value: 0 }, feu: { value: 0 } };
const coque = new T.Mesh(new T.PlaneGeometry(1500, 420), new T.ShaderMaterial({ uniforms: uC, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D b,s,n;uniform vec3 corps,ton;uniform float k,feu;void main(){vec4 B=texture2D(b,v);vec3 S=texture2D(s,v).rgb,N=texture2D(n,v).rgb;float blanc=smoothstep(.75,1.,N.g);vec3 c=(max(B.rgb-S,0.)*corps*1.75+S*1.5)*k+(N*ton*2.1+vec3(blanc*.55))*feu;gl_FragColor=vec4(c,B.a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` })); GC.add(coque);
const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, 1], [.12, .72], [.3, .34], [.55, .11], [.8, .022], [1, 0]].forEach(([p, a]) => d.addColorStop(p, 'rgba(255,255,255,' + a + ')')); g.fillStyle = d; g.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c); })();
const lueur = () => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: halo, transparent: true, blending: T.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false, side: T.DoubleSide })); return m; };
const GH = new T.Scene(), hFente = lueur(), hLarge = lueur(), hLigne = lueur(); GH.add(hLarge, hFente, hLigne);
const NP = 36, gP = new T.BufferGeometry(); gP.setAttribute('position', new T.BufferAttribute(new Float32Array(NP * 3), 3)); const braises = new T.Points(gP, new T.PointsMaterial({ map: halo, size: 13, sizeAttenuation: false, transparent: true, blending: T.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false })), pv = Array.from({ length: NP }, () => [Math.random(), Math.random(), Math.random(), Math.random()]); braises.frustumCulled = false; GH.add(braises);
const FC = { gb: [1.5, 1.7, 1.18, 1.14, '#8d8f9b'], gbc: [1.5, 1.7, 1.18, 1.14, '#30323d'], gba: [1.62, 1.42, 1.3, .92, '#4c4f61'], nes: [1.56, 1.86, .98, 1.36, '#a3a3a8'], snes: [1.86, 1.34, 1.34, .92, '#b9b6c6'], md: [1.62, 1.44, 1.24, .92, '#1b1c22'], sms: [1.6, 1.3, 1.2, .8, '#17171a'] };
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
let lan = null; const ss = (a, b, t) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * x * (x * (6 * x - 15) + 10); }, lisse = (a, b, t) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); }, sorti = x => 1 - Math.pow(1 - x, 3), pct = (a, b, t) => Math.max(0, Math.min(1, (t - a) / (b - a)));
function lancer(vide) {
  if (lan || !rangs.length) return; const b = choisi(), j = b.j; if (!vide && lancerFilm(j)) return; const img = face(j), tc = texCart(j, img), cart = new T.Mesh(geoCart(j.s), matBoite(tc, false, LL)), bo = new T.Mesh(geo(j.s), matBoite(b.m.material.uniforms.map.value, false, { ...LL, bas: { value: -1 }, k: { value: 1 } }));
  cart.frustumCulled = bo.frustumCulled = false; const z = .32, e = F / (D - z), px = (b.x + (rangs[y].cx || 0)) * e, py = 344 * 0 + (Y0 - 344) + (CY - .055 - b.h * .55) * e; // place de la boîte à l'écran au départ
  LL.ton.value.set(TON[j.s][0]); uC.ton.value.set(TON[j.s][0]); uC.corps.value.set(TON[j.s][1]).lerp(tmp.set(TON[j.s][2]), .25); LL.sx.value = 0; GL.clear(); GL.add(cart, bo);
  lan = { t: 0, b, j, cart, bo, tc, x0: px / 250, y0: (482 - py) / 250, vide, hc: FC[j.s][1], sc: Math.min(1, b.w * 1.62 * .92 / (FC[j.s][0] + .04)) }; if (!vide) { $('haut').style.opacity = 0; jouerSon('lancement', .65); jouerSon('clac', 1, POSE - .06); suivre(j); } besoin = 3;
}
const FIN = 3.12, IMPACT = 1.96, POSE = 1.74;
/* ---- consoles posées et leur cinématique ---- */
const posees = {}, films = {}, ecrans = new Map(); let filEcran = 0;
const poser = s => posees[s] || (posees[s] = new Posee(s, tex, dem));
async function vueDe(j) { if (!ecrans.has(j.k)) { let v = null; try { const b = await S.reglage('derniere:' + j.k, null); if (b) v = await createImageBitmap(b); } catch (e) { /* pas encore de partie */ } ecrans.set(j.k, v); if (ecrans.size > 24) { const [k, x] = ecrans.entries().next().value; if (k !== j.k) { ecrans.delete(k); if (x) x.close(); } } } return ecrans.get(j.k); }
/** L'écran de la console suit le jeu choisi ; ailleurs, il garde le dernier jeu de cette machine. */
function suivreEcran(tout) {
  clearTimeout(filEcran); if (rangs.length) for (const s in films) films[s].vouloir(choisi().j.s === s || (!CONSOLES[choisi().j.s] && films[s].voulu > films[s].base)); const faire = async () => { for (const s of Object.keys(CONSOLES)) {
    if (!rangs.some(r => r.c.some(c => c.s === s))) continue; const c = choisi().j, p = poser(s); let j = c.s === s ? c : null; if (!j && p.cle && jeux.some(x => x.k === p.cle)) continue; if (!j) j = jeux.filter(x => x.s === s).sort((a, b) => (b.p || 0) - (a.p || 0))[0]; if (!j) continue;
    const v = await vueDe(j); if (lan || !rangs.length || c !== choisi().j) return; if (p.cle !== j.k) { const t = dessin(toileEcran(v, face(j), s), true); R.initTexture(t); p.montrer(j.k, t); } const f = films[s]; if (f && c.s === s) { const neuf = f.cle !== j.k; f.preparer(j.k, v, face(j)); if (neuf) { R.initTexture(f.eE); R.initTexture(f.eT); } }
  } }; if (tout) return faire().catch(e => noter('écran ' + e.message)); filEcran = setTimeout(() => faire().catch(e => noter('écran ' + e.message)), performance.now() - rentre < 900 ? 900 : 260);
}
let montage = false, rentre = -1e4;
async function chargerFilms() { // un film à la fois, une fois l'accueil installé
  if (montage) return; montage = true; await attendre(1200); const ici = rangs.length ? choisi().j.s : null; for (const s of Object.keys(CONSOLES).sort((a, b) => (b === ici) - (a === ici))) { if (films[s] || !jeux.some(j => j.s === s)) continue; try { const f = await Film.charger(s); films[s] = f; suivreEcran(); await attendre(700); } catch (e) { noter('cinématique ' + s + ' : ' + e.message); } } montage = false; suivreEcran();
}
/** Dans les moments calmes, prépare une image de cinématique de plus : d'abord la machine choisie, puis le squelette des autres. */
let calme = 0, pretes = '';
function preparerFilms() {
  if (lan || besoin > 0 || ++calme < 14) { if (lan || besoin > 0) calme = 0; return; } calme = 12; const s = rangs.length ? choisi().j.s : null, l = Object.keys(films).sort((a, b) => (b === s) - (a === s));
  for (const k of l) if (films[k].avancer(R)) return; const t = l.map(k => k + ' ' + films[k].compte()).join(', '); if (t && t !== pretes) { pretes = t; noter('cinématiques prêtes : ' + t); }
}
/** Jeu lancé avant que sa cinématique soit prête : on finit de la préparer, une seconde et demie au plus. */
let presse = null;
function hater() { const f = films[presse.j.s], t = performance.now() - presse.t; if (!rangs.length || lan || choisi().j !== presse.j || G.enJeu()) { presse = null; return; } if (f && !f.pret() && t < 1500) { f.avancer(R); return; } presse.fini = true; lancer(); presse = null; }
function lancerFilm(j) {
  const f = films[j.s]; if (CONSOLES[j.s] && !(f && f.pret()) && !(presse && presse.fini)) { if (!presse) { presse = { j, t: performance.now() }; toc(); } return true; } if (!f || !f.pret()) return false; f.preparer(j.k, ecrans.get(j.k), face(j)); f.demarrer(); const q = y + 1, n = !rangs[y].c.some(c => c.s === j.s) && rangs[q] && rangs[q].c.some(c => c.s === j.s) ? q : y, r = rangs[n], c = r.c.find(c => c.s === j.s), ici = c ? (c.x - CONSOLES[j.s].centre - GAUCHE + r.x) * 250 : -760, Y = c ? (n - defile) * PLAQUE : 0;
  lan = { film: f, j, t: 0, t0: 0, r: n, lampe: DOUCE.value.clone().multiplyScalar(c ? .1 + .9 * r.k : 1), posee: c && ici > -700 ? poser(j.s) : null, dx: Math.max(-900, ici), dy: Y }; $('haut').style.opacity = 0; const k = CONSOLES[j.s].choc;
  voix = []; bout('lancement', .65, 0, 0, .46); bout('lancement', .65, k - 1, 1, .5); bout('lancement', .75, k + .12, 2.06, 3); bout('clac', 1, k - .275, 0, 2); suivre(j); besoin = 3; return true;
}
function finLancer(annule) { const l = lan; if (!l) return; lan = null; if (l.film) { if (!annule) noter('cinématique ' + l.film.s + ' : ' + l.film.bilan()); l.film.arreter(); if (annule) revenir(); else partir(l.j); besoin = 3; return; } l.tc.dispose(); GL.clear(); l.cart.material.dispose(); l.bo.material.dispose(); if (l.vide) return; if (annule) { revenir(); } else partir(l.j); besoin = 3; }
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
function preparerSons() { try { ac = new AudioContext(); } catch (e) { return; } Object.entries({ toc0: S0, toc1: S1, toc2: S2, etage: SE, lancement: SL, clac: KA }).forEach(([n, d]) => ac.decodeAudioData(d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength)).then(b => { sons[n] = b; }).catch(e => noter('son ' + n + ' ' + e.message))); }
let voix = null, muet = false;
function jouerSon(n, vol, dans) { if (muet || !ac || !sons[n]) return; if (ac.state !== 'running') ac.resume(); const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = sons[n]; if (n.startsWith('toc')) s.playbackRate.value = .97 + Math.random() * .06; g.gain.value = vol; s.connect(g).connect(ac.destination); g.gain.value = vol; s.start(ac.currentTime + (dans || 0)); if (n === 'lancement') voix = [g]; else if (dans) voix.push(g); }
/** un morceau d'un son, avec de courts fondus */
function bout(n, vol, dans, de, duree) { if (muet || !ac || !sons[n]) return; if (ac.state !== 'running') ac.resume(); const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + Math.max(0, dans), d = Math.min(duree, sons[n].duration - de); s.buffer = sons[n]; g.gain.setValueAtTime(de ? 0 : vol, t); if (de) g.gain.linearRampToValueAtTime(vol, t + .05); g.gain.setValueAtTime(vol, t + Math.max(.06, d - .12)); g.gain.linearRampToValueAtTime(0, t + d); s.connect(g).connect(ac.destination); s.start(t, de, d); voix.push(g); }
function toc() { const t = performance.now(); if (t - dernierToc < 60) return; dernierToc = t; jouerSon('toc' + Math.floor(Math.random() * 3), .55); }
/* ---- étagères ---- */
let rangs = [], y = 0, defile = 0, manette = false;
const pas = w => w * Math.cos(TOURNE) + EPAIS * Math.sin(TOURNE) + ECART, GAUCHE = -3.38;
function ranger(jeux) {
  rangs.forEach(r => { r.b.forEach(b => b.jeter()); r.p.forEach(p => { p.m.material.map.dispose(); p.m.material.dispose(); p.m.geometry.dispose(); }); });
  const la = new Set(jeux.map(j => j.k)); for (const [k, h] of habits) if (!la.has(k)) { if (h.t) h.t.dispose(); habits.delete(k); }
  const lots = [], der = jeux.filter(j => j.p).sort((a, b) => b.p - a.p).slice(0, 6); if (der.length) lots.push([{ nom: 'Reprendre', l: der, seul: 1 }]); const fav = jeux.filter(j => favoris.has(j.k)); if (fav.length) lots.push([{ nom: 'Favoris', l: fav, seul: 1 }]); let place = 0;
  Object.keys(SYS).forEach(s => { const l = jeux.filter(j => j.s === s); if (!l.length) return; const w = l.length * pas((FORME[s] || [1])[0]) + .3 + (CONSOLES[s] ? CONSOLES[s].place : 0), d = lots[lots.length - 1]; if (d && !d[0].seul && place + w < 7.6) { d.push({ nom: SYS[s], l, s }); place += w; } else { lots.push([{ nom: SYS[s], l, s }]); place = w; } });
  rangs = lots.map((g, n) => { const r = { n, b: [], p: [], c: [], seul: !!g[0].seul, x: 0, vx: 0, k: n ? 0 : 1, i: 0, ton: new T.Color(TON[g[0].l[0].s][0]) }; let x = GAUCHE; g.forEach(o => { const x0 = x, K = CONSOLES[o.s]; if (K) { r.c.push({ s: o.s, x: x + K.centre }); x += K.place; } o.l.forEach(j => { const w = pas((FORME[j.s] || [1])[0]); r.b.push(new Boite(j, r, x + (w - ECART) / 2)); x += w; }); const p = plaque(o.nom, o.seul ? '' : o.l.length + (o.l.length > 1 ? ' jeux' : ' jeu')); r.p.push({ m: p, a: x0, z: x - ECART }); x += .3; }); r.fin = x - .3 - ECART; return r; });
}
const choisi = () => rangs[y].b[rangs[y].i];
function viser() { const r = rangs[y], b = choisi(); let x = r.cx || 0; if (b.x + x < -2.55) x = -2.55 - b.x; if (b.x + x > 2.55) x = 2.55 - b.x; const k = r.c.filter(c => c.x < b.x).pop(); if (k && !r.b.some(o => o.x > k.x && o.x < b.x)) { const g = k.x - CONSOLES[k.s].centre; if (g + x < GAUCHE) x = GAUCHE - g; } r.cx = Math.max(Math.min(0, 3.42 - r.fin), Math.min(0, x)); besoin = 3; texte(); }
const vif = new T.Color(), tmp = new T.Color(); vif.set('#fff');
function avancer(dt) {
  let bouge = false; const vers = (a, b, v) => { const d = b - a; if (Math.abs(d) < .0006) return b; bouge = true; return a + d * (1 - Math.exp(-dt * v)); };
  defile = vers(defile, y, 9); rangs.forEach((r, n) => { r.x = vers(r.x, r.cx || 0, 9); r.k = vers(r.k, n === y ? 1 : 0, 8); r.b.forEach((b, i) => { b.v.t = vers(b.v.t, n === y && i === r.i ? 1 : 0, 9); }); });
  const c = choisi(); tmp.set(TON[c.j.s][0]); ['r', 'g', 'b'].forEach(k => { vif[k] = vers(vif[k], tmp[k], 6); }); spotX = vers(spotX, c.x + (rangs[y].cx || 0), 10); return bouge;
}
let spotX = GAUCHE;
function dessiner() {
  R.setRenderTarget(null); R.clear(); const nuit = lan ? lan.film ? 1 - lisse(0, .62, lan.t) : scene(lan) : retourLum;
  if (nuit > .004 && rangs.length) rangs.forEach((r, n) => {
    const Y = Y0 + (n - defile) * PLAQUE; if (Y > HAUTE || Y < -PLAQUE * .9) return;
    const ton = r.k > .5 || r.p.length > 1 && r.k > 0 ? vif : r.ton, sort = Math.max(0, Math.min(1, 1 - (defile - n) * 1.4)) * nuit, f = (.3 + .7 * r.k) * sort;
    uni.ton.value.copy(ton).lerp(tmp.set('#fff'), .03); uni.a.value = 2.1 * f; uni.b.value = .5 * r.k * sort; uni.px.value = 960 + spotX * 252; pan.position.y = Y + PLAQUE / 2; R.render(fond, orth);
    cadrer(Y); corps.children.length = 0; miroir.children.length = 1; const x2 = LARG / 2 / 250 + .8;
    r.b.forEach(b => { if (Math.abs(b.x + r.x) > x2 || lan && !lan.film && lan.b === b) return; b.poser(r.x); corps.children.push(b.p, b.o, b.m); miroir.children.push(b.q); });
    r.p.forEach(p => { const w = p.m.userData.w; p.m.position.x = Math.max(p.a + r.x, Math.min(GAUCHE - .02, p.z + r.x - w)) + w / 2; corps.children.push(p.m); });
    r.p.forEach(p => p.m.material.color.setScalar((.13 + .75 * r.k) * sort + .02 * nuit));
    LUM.ton.value.copy(ton); LUM.k.value = r.k * sort; LUM.f.value = f; LUM.sx.value = spotX;
    r.c.forEach(c => { const p = poser(c.s), dx = (c.x - CONSOLES[c.s].centre - GAUCHE + r.x) * 250, dy = Y - Y0; if (dx < -700 || dx > LARG) return; const parti = lan && lan.film && lan.j.s === c.s && r.n === lan.r; p.dessiner(R, dx, dy, DOUCE.value, r.k, sort, parti ? 'socle' : 'tout'); });
    R.clearDepth(); if (niveau < 1) { R.clearStencil(); corps.visible = false; miroir.visible = true; R.render(M, cam); R.clearDepth(); } miroir.visible = false; corps.visible = true; R.render(M, cam);
  });
  if (lan && lan.film) {
    const l = lan, e = l.film.dessiner(R, l.t, l.dx, l.dy, l.lampe); if (l.posee && l.t < .12) l.posee.dessiner(R, l.dx, l.dy, DOUCE.value, rangs[l.r].k, 1 - l.t / .12, 'pose');
    if (e > .01 && l.film.ton) { const o = ss(2.42, 3.25, l.t); hFente.visible = hLigne.visible = braises.visible = false; hLarge.position.set(960, 540, 0); hLarge.scale.set(1500 + o * 1600, 1000 + o * 1100, 1); hLarge.material.color.copy(l.film.ton).multiplyScalar(.16 * e * (1 - o)); R.render(GH, orth); hFente.visible = hLigne.visible = true; }
  } else if (lan) { R.clearDepth(); R.render(GC, orth); R.render(GL, camL); R.render(GH, orth); }
}
let lent = 0, av = 0, mes = [], suite = false, niveau = 0;
let calc = 0, calcP = 0, chauffe = 40, pire = 0;
function mesurer(ms) { // images trop lentes : on allège, d'abord les reflets, puis la finesse
  if (lan && lan.film) { lan.film.ecarts.push(ms); mes = []; calc = calcP = 0; return; } if (couture) { if (ms > pire) pire = ms; mes = []; calc = calcP = 0; return; } // pendant la mise en place, on ne juge pas la TV
  if (chauffe > 0) { chauffe--; calc = calcP = 0; return; } mes.push(ms); if (mes.length < 90) return; mes.sort((a, b) => a - b); const med = mes[45], p95 = mes[85]; noter('niveau ' + niveau + ' : ' + med.toFixed(1) + ' ms par image, 95 % sous ' + p95.toFixed(1) + ', pire ' + mes[89].toFixed(0) + ', ratées ' + mes.filter(x => x > 25).length + ' ; calcul ' + (calc / 90).toFixed(1) + ' ms, pire ' + calcP.toFixed(0)); mes = []; calc = calcP = 0; if (med > 21 || p95 > 30) lent++; else lent = 0; if (lent > 1 && niveau < 2) { lent = 0; niveau++; if (niveau === 2) R.setPixelRatio(.75); }
}

const montre = i => $(i).classList.add('vu'), cache = i => $(i).classList.remove('vu'), visible = i => $(i).classList.contains('vu');
/* ---- bandeau ---- */
const quand = t => { const j = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return j < 1 ? 'Joué aujourd’hui' : j < 2 ? 'Joué hier' : j < 31 ? 'Joué il y a ' + j + ' jours' : 'Joué il y a longtemps'; };
const dess = { croix: '<path d="M5 5l14 14M19 5L5 19"/>', carre: '<path d="M5 5h14v14H5z"/>', triangle: '<path d="M12 4l9 16H3z"/>' };
const touche = (d, x) => '<span><i class="tch' + (/^c-/.test(d) ? ' coul' : '') + '"' + (/^c-/.test(d) ? ' style="background:' + d.slice(2) + '"' : '') + '>' + (dess[d] ? '<svg viewBox="0 0 24 24">' + dess[d] + '</svg>' : /^c-/.test(d) ? '' : d) + '</i>' + x + '</span>';
const duree = ms => { const m = Math.round(ms / 60000); return m < 1 ? '' : m < 60 ? m + ' min de jeu' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' de jeu'; };
let temps = {}, favoris = new Set();
/* dernière image de la partie, en fond du bandeau */
const vues = new Map(); let filVue = 0;
function apercu(j) {
  clearTimeout(filVue); const im = $('vueG'); if (apercu.k !== j.k) im.classList.remove('vu'); apercu.k = j.k;
  filVue = setTimeout(async () => { if (!vues.has(j.k)) { const b = await S.reglage('derniere:' + j.k, null).catch(() => null); vues.set(j.k, b ? URL.createObjectURL(b) : null); if (vues.size > 30) { const [k, u] = vues.entries().next().value; if (k !== j.k) { vues.delete(k); if (u) URL.revokeObjectURL(u); } } } const u = vues.get(j.k); if (!u || apercu.k !== j.k) return; if (im.src !== u) { im.src = u; try { await im.decode(); } catch (e) { return; } } if (apercu.k === j.k) im.classList.add('vu'); }, 320);
}
const oublierVue = k => { const v = ecrans.get(k); if (v) v.close(); ecrans.delete(k); for (const s in posees) if (posees[s].cle === k) posees[s].cle = null; for (const s in films) if (films[s].cle === k) films[s].cle = null; const u = vues.get(k); if (u) URL.revokeObjectURL(u); vues.delete(k); apercu.k = null; $('vueG').classList.remove('vu'); };
function basculerFavori() { const j = choisi().j; if (favoris.has(j.k)) favoris.delete(j.k); else favoris.add(j.k); S.regler('favoris', [...favoris]).catch(() => {}); dire(favoris.has(j.k) ? '« ' + j.t + ' » est dans tes favoris' : '« ' + j.t + ' » n’est plus dans tes favoris', 3000); toc(); const s = y, seul = rangs[y].seul; charger(true).then(() => { if (seul) { y = Math.min(s, rangs.length - 1); rangs[y].i = Math.min(rangs[y].i, rangs[y].b.length - 1); viser(); } }); }
function texte() {
  if (!rangs.length) return; const j = choisi().j, n = $('nom'); n.textContent = j.t; apercu(j); suivreEcran(); n.className = j.t.length > 30 ? 'long' : ''; $('det').textContent = SYS[j.s] + '  ·  ' + (j.p ? quand(j.p) : 'Jamais joué') + (temps[j.k] && duree(temps[j.k]) ? '  ·  ' + duree(temps[j.k]) : ''); $('etoile').hidden = !favoris.has(j.k); $('haut').style.setProperty('--ton', TON[j.s][0]);
  const h = touche(manette ? 'croix' : 'OK', reprises.has(j.k) ? 'Reprendre' : 'Jouer') + touche(manette ? 'triangle' : 'c-#e8c21c', 'Favori') + touche(manette ? 'carre' : 'c-#d8283a', 'Options'); if (h !== texte.h) { texte.h = h; $('aide').innerHTML = h; }
}
function aller(d) { if (!rangs.length) return; const r = rangs[y]; if (d === 'g' && r.i > 0) r.i--; else if (d === 'd' && r.i < r.b.length - 1) r.i++; else if (d === 'h' && y > 0 || d === 'b' && y < rangs.length - 1) { const m = choisi().x + (r.cx || 0); y += d === 'h' ? -1 : 1; const q = rangs[y]; let e = 9; q.b.forEach((b, i) => { const k = Math.abs(b.x + (q.cx || 0) - m); if (k < e) { e = k; q.i = i; } }); } else return; if (d === 'h' || d === 'b') jouerSon('etage', .7); else toc(); viser(); }

/* ---- bibliothèque ---- */
let jeux = [], reprises = new Set();
async function charger(garder, avance) {
  const roms = new Set(await DEPOT.cles()); jeux = (await S.tout('jeux')).filter(j => roms.has(j.k) && SYS[j.s] && G.COEUR[j.s]).sort((a, b) => a.t.localeCompare(b.t, 'fr', { numeric: true })); reprises = new Set(await S.cles('reprises'));
  await toutHabiller(jeux, avance);
  const ici = garder && rangs.length ? choisi().j.k : null; if (!jeux.length) { rangs.forEach(r => { r.b.forEach(b => b.jeter()); }); rangs = []; y = 0; return; }
  ranger(jeux); y = Math.min(y, rangs.length - 1); if (ici) rangs.some((r, n) => { const i = r.b.findIndex(b => b.j.k === ici); if (i < 0) return false; y = n; r.i = i; return true; }); defile = y; rangs.forEach((r, n) => { r.k = n === y ? 1 : 0; }); viser(); besoin = 3; if (!visible('ouv')) chargerFilms();
}
const revenir = () => { rentre = performance.now(); chauffe = Math.max(chauffe, 50); retourLum = 0; $('haut').style.opacity = 1; besoin = 3; };

/* ---- petits messages ---- */
let filMsg = 0;
function dire(t, ms) { $('msg').textContent = t; montre('msg'); clearTimeout(filMsg); filMsg = setTimeout(() => { cache('msg'); }, ms || 4500); }

/* ---- feuilles : un menu à la fois, la plus récente reçoit les touches ---- */
let feuille = null;
function ouvrirFeuille(titre, texteF, choix, o = {}) {
  feuille = { choix, i: 0, retour: o.retour || fermerFeuille, o }; $('fT').textContent = titre; $('fP').textContent = texteF || ''; $('fP').hidden = !texteF; $('boiteF').className = (o.serre ? 'serre ' : '') + (o.moyen ? 'moyen ' : '') + (o.cote ? 'cote ' : '') + (choix.some(c => c[5] !== undefined) ? 'images' : ''); $('feuille').classList.toggle('clair', !!o.cote); montre('feuille');
  $('fC').replaceChildren(...choix.map((c, i) => { const b = el('button', '', ''); b.append(el('b', '', c[0])); if (c[2]) b.append(el('small', '', c[2])); if (c[3]) b.prepend(el('em', c[4] ? 'pris' : '', c[3])); if (c[5]) { const im = el('img'); im.src = c[5]; b.prepend(im); } b.onmousemove = () => { if (feuille && feuille.i !== i) { feuille.i = i; marquer(); } }; b.onclick = () => valider(i); return b; })); marquer();
}
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
const marquer = () => [...$('fC').children].forEach((b, i) => { b.classList.toggle('ici', i === feuille.i); if (i === feuille.i) b.scrollIntoView({ block: 'nearest' }); });
function fermerFeuille() { feuille = null; cache('feuille'); besoin = 3; }
function valider(i) { const c = feuille.choix[i]; if (c && c[1]) c[1](); }
const questionner = (t, p, choix, o) => new Promise(ok => ouvrirFeuille(t, p, choix.map((c, i) => [c[0], () => { fermerFeuille(); ok(i); }, c[1]]), { ...o, retour: () => { fermerFeuille(); ok(-1); } }));

/* ---- liaison avec le téléphone ---- */
let arretCode = null;
function relier() {
  fermerFeuille(); montre('lien'); $('code').textContent = '····-····'; $('lienE').textContent = ''; if (arretCode) arretCode();
  setTimeout(() => { arretCode = N.attendreLiaison(c => { $('code').textContent = c; }, offre => { arretCode = null; $('lienE').textContent = 'Relié à ' + N.appareil(); $('iNua').classList.add('ok'); setTimeout(() => { fermerLien(); suivreOffres(); if (offre) prendre(offre); }, 900); }); }, 60);
}
function fermerLien() { if (arretCode) { arretCode(); arretCode = null; } cache('lien'); if (!rangs.length) accueilVide(); else besoin = 3; }
function accueilVide() {
  $('haut').style.opacity = 0; montre('vide'); const l = N.relie(); $('videT').textContent = l ? 'Tes jeux arrivent du téléphone' : 'Bienvenue dans Koalarcade Rétro';
  $('videP').textContent = l ? 'Sur ' + N.appareil() + ', ouvre Koalarcade, section Rétro, touche l’icône de télévision puis « Envoyer mes jeux ».' : 'Pour commencer, relie la TV à l’appli Koalarcade de ton téléphone. Elle enverra tes jeux et tes pochettes par le Wi-Fi.'; $('videB').innerHTML = l ? touche(manette ? 'carre' : 'c-#d8283a', 'Options') : touche(manette ? 'croix' : 'OK', 'Relier mon téléphone');
}

/* ---- réception ---- */
let derniereOffre = '', enAttente = null;
const suivreOffres = () => N.ecouter(o => { if (!o || !o.j || Date.now() - o.t > 6 * 3600e3) return; if (o.j + o.t === derniereOffre) return; prendre(o); });
async function prendre(o) {
  if (G.enJeu() || lan) { enAttente = o; return; } if (RX.actif() || o.j + o.t === derniereOffre) return; derniereOffre = o.j + o.t; montre('recu'); $('recuT').textContent = 'Le téléphone envoie ses jeux…'; $('recuB').style.width = '0';
  try {
    const b = await RX.recevoir(o, a => { $('recuT').textContent = 'Réception des jeux : ' + a.faits + ' sur ' + a.total + (a.titre ? '  ·  ' + a.titre : ''); $('recuB').style.width = a.faits / Math.max(1, a.total) * 100 + '%'; }); if (b) b.images.forEach(k => { const h = habits.get(k); if (h && h.t) { habits.delete(k); setTimeout(() => h.t.dispose(), 1000); } }); await charger(true, (n, t) => { $('recuT').textContent = 'Préparation des boîtes : ' + n + ' sur ' + t; $('recuB').style.width = n / t * 100 + '%'; });
    dire(b.plein ? 'La mémoire de la TV est pleine : certains jeux n’ont pas pu être copiés' : b.echecs ? b.neufs + ' jeux reçus, ' + b.echecs + ' à renvoyer' : b.neufs ? b.neufs + (b.neufs > 1 ? ' jeux reçus' : ' jeu reçu') : 'Tout est déjà à jour', 7000);
  } catch (e) { noter('réception : ' + e.message); dire('Envoi interrompu. ' + e.message, 7000); derniereOffre = ''; }
  cache('recu'); if (rangs.length) { cache('vide'); revenir(); } else accueilVide();
}

/* ---- jouer ---- */
let sync = null, enCours = 'gb';
function suivre(j) { noter('lancement ' + j.s); sync = N.relie() ? delai(N.recevoir(j.k), 7000, 'sans réponse').catch(e => { noter('synchro ' + e.message); return 'hors ligne'; }) : null; }
const jour = t => { const d = new Date(t); return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) + ' à ' + d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0'); };
async function partir(j) {
  enCours = j.s; montre('jeu'); let r = null; const attente = setTimeout(() => { $('jeuE').textContent = 'Chargement…'; }, 900);
  try {
    r = sync ? await sync : null;
    if (r && r.conflit) { clearTimeout(attente); $('jeuE').textContent = ''; const c = await questionner('Quelle partie garder ?', 'Tu as joué à « ' + j.t + ' » ici et ailleurs sans que les deux se synchronisent.', [['Celle de la TV', 'Jouée le ' + jour(r.ici)], ['Celle de ' + (r.conflit.d || 'l’autre appareil'), 'Jouée le ' + jour(r.conflit.t)]], { jeu: 1 }); if (c < 0) throw new Error(''); await delai(N.trancher(j.k, c === 0), 15000, 'Partie impossible à récupérer'); }
    const prep = await G.preparer(j); clearTimeout(attente); $('jeuE').textContent = ''; if (r === 'recu') dire('Partie de ' + N.appareil() + ' récupérée'); else if (prep.repris) dire('Partie reprise', 2500);
    pad.neuf = true; verrou = false; premier = manettes.qui; const f = G.jouer(prep, boutons); G.avertir(dire); oublierVue(j.k); j.p = Date.now(); const g = jeux.find(x => x.k === j.k) || j; g.p = j.p; S.ecrire('jeux', j.k, { ...g, p: j.p }).catch(() => {}); const b = await f; temps[j.k] = (temps[j.k] || 0) + b.ms; S.regler('temps', temps).catch(() => {}); oublierVue(j.k);
  } catch (e) { clearTimeout(attente); if (e.message) { noter('échec ' + e.message); dire(e.message, 6000); } }
  verrou = false; badge(''); $('jeuE').textContent = ''; cache('jeu'); feuille = null; cache('feuille'); y = 0; await charger(false); if (rangs.length) { rangs[0].i = 0; viser(); } revenir(); pad.neuf = true;
  if (N.relie()) N.envoyer(j.k).then(x => { noter('envoi ' + (x.conflit ? 'conflit' : x)); }).catch(e => noter('envoi : ' + e.message));
  if (enAttente) { const o = enAttente; enAttente = null; prendre(o); }
}
function menuJeu(ici = 0) {
  if (feuille) return; G.pause(true); badge(''); activite = performance.now(); const fermer = () => { fermerFeuille(); pad.neuf = true; activite = performance.now(); G.pause(false); }, retour = i => () => { fermerFeuille(); menuJeu(i); }, l = [['Reprendre', fermer]], ajoute = (t, f, x, d) => l.push([t, () => f(retour(l.findIndex(c => c[0] === t))), x, d]);
  ajoute('Sauvegardes', menuPlaces, G.partage(enCours) ? 'Trois emplacements, partagés avec ton téléphone' : 'Trois emplacements, gardés sur la TV');
  const s = G.recul(); if (s >= 5) l.push(['Revenir en arrière', () => { if (G.reculer(Math.min(10, s))) { fermer(); dire('Retour en arrière', 1800); } }, 'De ' + Math.min(10, s) + ' secondes']);
  if (C.prise(enCours)) { const n = G.codesActifs().length; ajoute('Codes de triche', menuCodes, '', n ? n + (n > 1 ? ' allumés' : ' allumé') : ''); }
  ajoute('Image et son', menuImage); ajoute('Manettes', r => { if (pads().length > 1 && !portable(enCours)) menuManettes(r); else boutonsManette(enCours, r); });
  l.push(['Recommencer le jeu', () => { ouvrirFeuille('Recommencer ?', 'Ce que tu as joué depuis ta dernière sauvegarde dans le jeu sera perdu.', [['Annuler', retour(l.length - 2)], ['Recommencer', () => { G.recommencer(); fermer(); }]], { jeu: 1, retour: retour(l.length - 2) }); }], ['Quitter le jeu', () => { fermerFeuille(); G.quitter(); }, 'Ta partie est gardée, tu reprendras au même endroit']);
  ouvrirFeuille('Pause', '', l, { jeu: 1, moyen: 1, retour: fermer }); feuille.i = Math.min(ici, l.length - 1); marquer();
}
const quandCourt = t => { const d = new Date(t), h = d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0'); return new Date().toDateString() === d.toDateString() ? 'Aujourd’hui à ' + h : jour(t); };
let urls = []; const url = b => { if (!b) return ''; const u = URL.createObjectURL(b); urls.push(u); return u; };
async function menuPlaces(retour, ici = 0) {
  const l = await G.emplacements(); urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
  ouvrirFeuille('Sauvegardes', '', [...l.map((e, i) => ['Emplacement ' + e.n, () => {
    const revenir2 = () => menuPlaces(retour, i), sauver = async () => { try { await G.garder(e.n); dire('Partie sauvegardée', 2500); } catch (x) { noter('emplacement ' + x.message); dire('Sauvegarde impossible', 4000); } revenir2(); };
    if (!e.plein) return sauver();
    ouvrirFeuille('Emplacement ' + e.n, e.t ? quandCourt(e.t) : 'Faite sur ' + N.appareil(), [['Reprendre cette sauvegarde', async () => { if (await G.reprendre(e.n)) { fermerFeuille(); pad.neuf = true; G.pause(false); dire('Partie reprise', 2000); } else { revenir2(); dire('Cette sauvegarde n’est pas lisible par la TV', 5000); } }], ['Sauvegarder ici', sauver, 'Remplace ce qui s’y trouve'], ['Retour', revenir2]], { jeu: 1, retour: revenir2 });
  }, e.plein ? (e.t ? quandCourt(e.t) : 'Faite sur ' + N.appareil()) : 'Vide, choisis-le pour y sauvegarder', '', 0, url(e.vue)]), ['Retour', retour]], { jeu: 1, retour }); feuille.i = ici; marquer();
}
function menuImage(retour, ici = 0) {
  const r = G.reglages(), s = enCours, l = rendus(s), n = Math.max(0, l.findIndex(x => x[0] === r.rendu[s])), refaire = i => menuImage(retour, i), tourner = () => { G.regler({ rendu: { ...r.rendu, [s]: l[(n + 1) % l.length][0] } }); refaire(0); }, c = [['Image', tourner, '', l[n][1], 0, undefined, tourner]];
  const bascule = (t, v, f, x, oui, non) => { const i = c.length, g = () => { f(!v); refaire(i); }; c.push([t, g, x, v ? oui || 'Oui' : non || 'Non', 0, undefined, g]); };
  if (portable(s)) bascule('Couleurs d’origine', !!r.coul[s], v => G.regler({ coul: { ...r.coul, [s]: v } }), s === 'gb' ? 'Le vert de la première Game Boy' : 'Plus douces, comme sur le vrai écran');
  bascule('Son', !!r.doux, v => { G.regler({ doux: v }); adoucir(v); }, '', 'Adouci', 'D’origine'); bascule('Son pendant l’accélération', !!r.sonVite, v => G.regler({ sonVite: v }), '');
  ouvrirFeuille('Image et son', '', [...c, ['Retour', retour]], { jeu: 1, retour, cote: 1 }); feuille.i = ici; marquer();
}
function menuManettes(retour) {
  const revoir = () => menuManettes(retour); ouvrirFeuille('Manettes', '', [['Échanger les joueurs 1 et 2', () => { const l = joueurs(); premier = l[1].index; retour(); dire('Manettes échangées', 2500); }], ['Boutons de la manette', () => boutonsManette(enCours, revoir)], ['Retour', retour]], { jeu: 1, retour });
}
async function menuCodes(retour) {
  ouvrirFeuille('Codes de triche', 'Recherche des codes de ce jeu…', [['Retour', retour]], { jeu: 1, retour }); const f = feuille; let r; try { r = await G.chercherCodes(); } catch (e) { noter('codes ' + e.message); r = { sections: [] }; } if (feuille !== f) return;
  if (!r.dit) { r.dit = 1; noter('codes : ' + (r.exact || 'jeu inconnu') + ' ' + r.marque + ', ' + r.sections.reduce((a, x) => a + x.codes.length, 0)); }
  const gr = []; r.sections.forEach(x => x.codes.forEach(c => { const v = x.version && !x.sure ? 'Prévus pour la version ' + x.version : x.sure ? 'Pour ta version du jeu' : ''; let g = gr.find(q => q.nom === (c.groupe || 'Général') && q.v === v); if (!g) gr.push(g = { nom: c.groupe || 'Général', v, l: [] }); g.l.push(c); }));
  const revoir = i => { const act = G.codesActifs(), n = act.length, l = []; if (n) l.push(['Éteindre tous les codes', async () => { await G.eteindreCodes(); revoir(0); }, '', n + (n > 1 ? ' allumés' : ' allumé')]); l.push(...gr.map((g, k) => { const m = g.l.filter(c => act.some(a => a.code === c.code)).length; return [g.nom, () => liste(g, () => revoir(k + (n ? 1 : 0))), g.v, m ? m + ' sur ' + g.l.length : g.l.length + (g.l.length > 1 ? ' codes' : ' code')]; }));
    G.avantCodes().then(a => { if (a) l.push(['Reprendre la partie d’avant les codes', async () => { const c = await questionner('Revenir avant les codes ?', 'La partie repart de l’instant où tu as allumé ton premier code. Ce que tu as joué depuis est perdu.', [['Annuler'], ['Revenir avant les codes']], { jeu: 1 }); if (c === 1) { dire(await G.revenirAvantCodes() ? 'Partie d’avant les codes reprise' : 'Reprise impossible'); } revoir(0); }]); l.push(['Retour', retour]);
      ouvrirFeuille('Codes de triche', gr.length ? 'Sauvegarde ta partie avant d’essayer un code : certains peuvent l’abîmer.' : 'Aucun code connu pour ce jeu.', l, { jeu: 1, serre: 1, retour }); feuille.i = Math.min(i, l.length - 1); marquer(); }); };
  const liste = (g, dos2, i = 0) => { const act = G.codesActifs(); ouvrirFeuille(g.nom, g.v, [...g.l.map((c, k) => { const la = act.some(a => a.code === c.code); return [c.nom, async () => { const att = await G.basculerCode(c); liste(g, dos2, k); if (att) dire('Entre dans une maison ou sors-en : le code démarrera tout seul', 5000); }, '', la ? 'Allumé' : '']; }), ['Retour', dos2]], { jeu: 1, serre: 1, retour: dos2 }); feuille.i = i; marquer(); };
  revoir(0);
}
/* ---- options ---- */
function options() {
  const j = rangs.length ? choisi().j : null, l = [], exclus = options.exclus || 0;
  if (rangs.length) { l.push(['Rechercher un jeu', () => { fermerFeuille(); rechercher(); }]); l.push([favoris.has(j.k) ? 'Retirer des favoris' : 'Mettre en favori', () => { fermerFeuille(); basculerFavori(); }, '« ' + j.t + ' »']); }
  if (N.relie()) l.push(['Recevoir mes jeux', () => { fermerFeuille(); dire('Sur ' + N.appareil() + ' : Koalarcade, Rétro, icône de télévision, « Envoyer mes jeux »', 9000); }, 'Ouvre Koalarcade sur ton téléphone']); else l.push(['Relier mon téléphone', relier, 'Pour recevoir tes jeux et partager tes parties']);
  if (j) l.push(['Retirer « ' + j.t + ' » de la TV', async () => { const c = await questionner('Retirer ce jeu ?', '« ' + j.t + ' » ne sera plus sur la TV. Il reste sur ton téléphone, et ta partie est gardée.', [['Annuler'], ['Retirer']]); if (c === 1) { await RX.retirer(j.k); options.exclus = 1; y = Math.min(y, 99); await charger(true); if (!rangs.length) accueilVide(); dire('Jeu retiré'); } }]);
  if (exclus) l.push(['Remettre les jeux retirés', async () => { await S.regler('exclus', []); options.exclus = 0; fermerFeuille(); dire('Ils reviendront au prochain envoi depuis ton téléphone', 6000); }]);
  l.push([muet ? 'Sons de l’accueil : non' : 'Sons de l’accueil : oui', () => { muet = !muet; S.regler('muet', muet); const i = feuille.i; options(); feuille.i = i; marquer(); }]);
  l.push(['Boutons de la manette', () => boutonsManette(j ? j.s : 'gb', options), j ? 'Pour la console de « ' + j.t + ' »' : '']);
  if (N.relie()) l.push(['Délier le téléphone', async () => { const c = await questionner('Délier le téléphone ?', 'Tes jeux et tes parties restent sur la TV, mais elles ne se partageront plus.', [['Annuler'], ['Délier']]); if (c === 1) { await N.oublier(); $('iNua').classList.remove('ok'); if (!rangs.length) accueilVide(); dire('Téléphone délié'); } }]);
  l.push(['À propos', () => ouvrirFeuille('Koalarcade Rétro ' + VERSION, 'Moteurs libretro : Gambatte et FCEUmm (GPL-2), mGBA (MPL-2), Genesis Plus GX et Snes9x (usage non commercial). Affichage : three.js (MIT). Bruits de la boîte et de la cartouche : Kenney (CC0). Sources : github.com/thomasdar-lgtm/koalarcade', [['Fermer', fermerFeuille]])]);
  ouvrirFeuille('Options', '', l, { moyen: 1 });
}

/* ---- commandes : manette, télécommande, pointeur ---- */
const CLAV = { 37: 6, 38: 4, 39: 7, 40: 5, 13: 8, 403: 0, 404: 3, 405: 2, 406: 1 };
const pad = { neuf: true, touches: 0, vu: 0, menu: 0 }; let pav = null, rep = 0, der = {}, activite = performance.now(), dernierClav = 0; const DIR = { 12: 'h', 13: 'b', 14: 'g', 15: 'd' };
const pads = () => { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected); } catch (e) { return []; } };
let verrou = false, premier = -1, tenuV = false;
/** Manettes dans l'ordre des joueurs : la première est celle qui a lancé le jeu. */
const joueurs = () => pads().sort((a, b) => (b.index === premier) - (a.index === premier) || a.index - b.index);
const DBL = { vite: '<path d="M3 5l8 7-8 7zM12 5l8 7-8 7z"/>', ret: '<path d="M21 5l-8 7 8 7zM12 5l-8 7 8 7z"/>' };
function badge(t) { if (badge.t === t) return; badge.t = t; const b = $('badge'); b.innerHTML = t ? '<svg viewBox="0 0 24 24">' + DBL[t] + '</svg>' : ''; b.className = t ? 'vu' : ''; }
function boutons() {
  const l = joueurs(), c = TC.lire(l, enCours), seul = portable(enCours); if (seul) c.j = [c.j[0] | c.j[1], 0];
  if (boutons.n !== l.length) { if (boutons.n === 1 && l.length === 2 && !seul) dire('Deuxième manette : joueur 2', 3000); boutons.n = l.length; }
  const b = c.j[0] | c.j[1]; if (b || c.vite || c.ret || pad.touches) pad.vu = activite = performance.now(); if (pad.neuf) { if (b || c.menu || c.verrou || c.ret) return { b: 0, b2: 0, vite: verrou }; pad.neuf = false; tenuV = false; } // les boutons du menu ne passent pas dans le jeu
  if (c.menu) { pad.neuf = true; menuJeu(); return { b: 0, b2: 0, vite: false }; }
  if (c.verrou && !tenuV) { verrou = !verrou; dire(verrou ? 'Accélération verrouillée' : 'Vitesse normale', 1800); } tenuV = c.verrou;
  if (!verrou && performance.now() - activite > 900000) { menuJeu(); return { b: 0, b2: 0, vite: false }; } // personne ne joue : on protège la dalle
  const vite = c.vite || verrou; badge(c.ret ? 'ret' : vite ? 'vite' : ''); return { b: c.j[0] | pad.touches, b2: c.j[1], vite, ret: c.ret };
}
/* Choix d'un bouton : on attend que tout soit relâché, puis le premier appui compte. */
let ecoute = null, dernier = { i: -1, t: 0 }; const compte = {};
function boutonsManette(s, retour, ici = 0) {
  const l = TC.lignes(s), id = (pads()[0] || {}).id, revoir = i => boutonsManette(s, retour, i);
  ouvrirFeuille('Boutons de la manette', 'Choisis une ligne, puis appuie sur le bouton voulu.', [...l.map((x, n) => [x.t, () => {
    if (!pads().length) { dire('Appuie d’abord sur un bouton de ta manette'); return; }
    ouvrirFeuille(x.t, 'Appuie sur le bouton de la manette à utiliser. Pour annuler : touche Retour de la télécommande.', [['Annuler']], { ...feuille.o, serre: false, retour: () => { ecoute = null; revoir(n); } }); feuille.choix[0][1] = feuille.retour;
    ecoute = { libre: false, t: performance.now(), fini: i => { ecoute = null; const autre = TC.donner(s, x, i); noter('bouton ' + x.t + ' = ' + i); revoir(n); dire(TC.estPris(i) ? 'Attention, la TV utilise aussi ce bouton : il te fera sortir du jeu' : autre ? autre + ' passe sur ' + TC.nom(x.i, id) : x.t + ' est sur ' + TC.nom(i, id), 5000); } };
  }, '', TC.nom(x.i, id), TC.estPris(x.i)]), ['Remettre les boutons d’origine', () => { TC.origine(); TC.rendre(); revoir(0); dire('Boutons d’origine remis'); }], ['Retour', retour]], { jeu: G.enJeu() ? 1 : 0, retour, serre: true }); feuille.i = ici; marquer();
}
/* Un bouton qui fait quitter l'écran appartient à la TV : on le retient pour le signaler. */
function sortie(cause) {
  const d = performance.now() - dernier.t; noter('écran quitté (' + cause + ') : bouton ' + (dernier.i < 0 ? 'inconnu' : dernier.i + ' il y a ' + Math.round(d) + ' ms')); if (dernier.i < 0 || d > 900 || compte[dernier.i] > 3) return; // déjà pressé plusieurs fois sans dommage : simple coïncidence
  const i = dernier.i; dernier.i = -1; TC.prendre(i); sortie.dit = i;
}
function retourEcran() { if (sortie.dit === undefined) return; const i = sortie.dit; sortie.dit = undefined; dire(TC.nom(i, (pads()[0] || {}).id) + ' est pris par la TV. Pour en choisir un autre : menu « Boutons de la manette »', 9000); }
window.addEventListener('blur', () => sortie('blur')); window.addEventListener('focus', retourEcran);
function une(d, src) {
  const t = performance.now(), x = der[d]; if (x && x.s !== src && t - x.t < 250) return; der[d] = { t, s: src }; activite = t; if (reveiller()) return; manette = src === 'm';
  if (feuille) { const n = feuille.choix.length; if (d === 'h' || d === 'b') { feuille.i = (feuille.i + (d === 'h' ? n - 1 : 1)) % n; marquer(); toc(); } else if (d === 'ok') valider(feuille.i); else if (d === 'retour') feuille.retour(); else if (d === 'g' || d === 'd') { const c = feuille.choix[feuille.i]; if (c && c[6]) c[6](d === 'd' ? 1 : -1); else if (n > 10) { feuille.i = Math.max(0, Math.min(n - 1, feuille.i + (d === 'd' ? 8 : -8))); marquer(); toc(); } } return; }
  if (rech) { toucheRech(d); return; }
  if (visible('lien')) { if (d === 'retour') fermerLien(); return; }
  if (G.enJeu() || visible('jeu')) return;
  if (lan) { if (d === 'retour' && lan.t < 1.7) { if (voix) voix.forEach(g => { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, .03); }); finLancer(true); } return; }
  if (d === 'retour') { quitterAppli(); return; } if (d === 'options') { options(); return; } if (d === 'favori') { if (rangs.length) basculerFavori(); return; } if (d === 'gg' || d === 'dd') { if (rangs.length) { const r = rangs[y]; r.i = Math.max(0, Math.min(r.b.length - 1, r.i + (d === 'dd' ? 5 : -5))); toc(); viser(); } return; }
  if (!rangs.length) { if (d === 'ok' && !N.relie()) relier(); else accueilVide(); return; }
  if (d === 'ok') { lancer(); return; } aller(d); texte();
}
async function quitterAppli() { if (await questionner('Quitter Koalarcade ?', '', [['Rester'], ['Quitter']]) === 1) { noter('fermeture'); if (window.webOS && window.webOS.platformBack) window.webOS.platformBack(); else window.close(); } }
function manettes() {
  const l = pads(); if (manettes.n !== l.length) { manettes.n = l.length; $('iPad').classList.toggle('ok', l.length > 0); l.forEach(p => noter('manette ' + p.id + ', ' + p.buttons.length + ' boutons, ' + (p.mapping || 'sans plan'))); }
  const app = TC.enfonce(l); if (app >= 0) for (const p of l) if (TC.enfonce([p]) >= 0) { manettes.qui = p.index; break; } if (app >= 0) { if (app !== manettes.app) { compte[app] = (compte[app] || 0) + 1; if (compte[app] > 5) TC.innocenter(app); } dernier = { i: app, t: performance.now() }; } manettes.app = app;
  if (ecoute) { if (app < 0) ecoute.libre = true; else if (ecoute.libre) { pav = null; ecoute.fini(app); } return; }
  if (G.enJeu() && !feuille) { pav = 'jeu'; return; } let d = ''; for (const p of l) { for (const k in DIR) if (p.buttons[k] && p.buttons[k].pressed) d = DIR[k]; const [a, b] = p.axes; if (a < -.6) d = 'g'; if (a > .6) d = 'd'; if (b < -.6) d = 'h'; if (b > .6) d = 'b'; if (p.buttons[2] && p.buttons[2].pressed) d = 'options'; if (p.buttons[3] && p.buttons[3].pressed) d = 'favori'; if (p.buttons[4] && p.buttons[4].pressed) d = 'gg'; if (p.buttons[5] && p.buttons[5].pressed) d = 'dd'; if (p.buttons[1] && p.buttons[1].pressed) d = 'retour'; if (p.buttons[0] && p.buttons[0].pressed) d = 'ok'; }
  const t = performance.now(); if (pav === null || pav === 'jeu') { if (!d) pav = ''; else if (pav === null) pav = d; } else if (d !== pav) { pav = d; rep = t + 380; if (d) une(d, 'm'); } else if (d && DIR_.has(d) && t > rep) { rep = t + 130; une(d, 'm'); }
}
const DIR_ = new Set(['h', 'b', 'g', 'd']);
document.addEventListener('keydown', e => {
  const k = e.keyCode, retour = k === 461 || k === 27 || k === 8; if (retour || CLAV[k] !== undefined) e.preventDefault(); if (!visible('nuit')) activite = performance.now();
  if (TC.enfonce(pads()) >= 0 || performance.now() - dernier.t < 250) { if (manettes.k !== k) { manettes.k = k; noter('touche ' + k + ' avec le bouton ' + dernier.i); } e.preventDefault(); return; } // la TV double certains boutons de la manette en touches de télécommande
  if (G.enJeu() && !feuille) { if (retour) { if (performance.now() - pad.vu > 300) menuJeu(); } else if (CLAV[k] !== undefined) pad.touches |= 1 << CLAV[k]; return; } // rond de la manette peut aussi arriver comme « Retour »
  const d = { 37: 'g', 38: 'h', 39: 'd', 40: 'b' }[k]; if (d) une(d, 'c'); else if (k === 13) { if (!e.repeat) une('ok', 'c'); } else if (k === 403) { if (!e.repeat) une('options', 'c'); } else if (k === 405) { if (!e.repeat) une('favori', 'c'); } else if (retour) une('retour', 'c');
});
document.addEventListener('keyup', e => { if (CLAV[e.keyCode] !== undefined) pad.touches &= ~(1 << CLAV[e.keyCode]); });
/* pointeur de la télécommande : il choisit la boîte survolée, un clic la lance */
const cible = e => { if (!rangs.length || lan) return null; for (let n = y; n < Math.min(rangs.length, y + 2); n++) { const r = rangs[n], Y = Y0 + (n - y) * PLAQUE; if (e.clientY < Y + 60 || e.clientY > Y + 440) continue; let m = null, d = .75; r.b.forEach((b, i) => { const x = Math.abs((b.x + r.x) * 250 + 960 - e.clientX) / 250; if (x < d) { d = x; m = { n, i }; } }); return m; } return null; };
document.addEventListener('mousemove', e => { activite = performance.now(); if (feuille || rech || G.enJeu() || visible('lien') || !rangs.length || lan) return; const c = cible(e); if (!c || c.n !== y || c.i === rangs[y].i) return; rangs[y].i = c.i; toc(); besoin = 3; texte(); });
document.addEventListener('click', e => { if (reveiller() || e.target.closest('button')) return; if (feuille) { feuille.retour(); return; } if (rech) return; if (G.enJeu() || lan || visible('lien')) return; if (!rangs.length) return une('ok', 'c'); if (e.target.closest('#aide')) return options(); const c = cible(e); if (!c) return; if (c.n === y && c.i === rangs[y].i) lancer(); else { y = c.n; rangs[y].i = c.i; jouerSon('etage', .7); viser(); } });
document.addEventListener('wheel', e => { if (!feuille && !rech && !G.enJeu() && !lan && performance.now() - dernierClav > 220) { dernierClav = performance.now(); aller(e.deltaY > 0 ? 'b' : 'h'); } });

/* ---- recherche ---- */
let rech = null; const TOUCHES = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', ' ', '<'], NC = 7, plat = t => t.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
function rechercher() {
  rech = { q: '', z: 'c', i: 0, r: 0, l: [] }; $('rK').replaceChildren(...TOUCHES.map((t, i) => { const b = el('button', t === ' ' || t === '<' ? 'large' : '', t === ' ' ? 'Espace' : t === '<' ? 'Effacer' : t); b.onmousemove = () => { if (rech && (rech.z !== 'c' || rech.i !== i)) { rech.z = 'c'; rech.i = i; marquerRech(); } }; b.onclick = () => { rech.z = 'c'; rech.i = i; toucheRech('ok'); }; return b; })); montre('rech'); chercher();
}
function chercher() {
  const m = plat(rech.q).split(' ').filter(x => x), n = j => { const t = plat(j.t + ' ' + SYS[j.s]); return m.every(x => t.includes(x)) ? (t.split(/[^a-z0-9]+/).some(w => w.startsWith(m[0])) ? 0 : 1) : 9; }; rech.l = m.length ? jeux.map(j => [n(j), j]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, 8) : []; rech.r = 0;
  $('rQ').textContent = rech.q || 'Nom du jeu ou de la console'; $('rQ').className = rech.q ? '' : 'creux'; $('rL').replaceChildren(...rech.l.map((j, i) => { const b = el('button'); b.append(el('b', '', j.t), el('small', '', SYS[j.s])); b.onmousemove = () => { if (rech && (rech.z !== 'r' || rech.r !== i)) { rech.z = 'r'; rech.r = i; marquerRech(); } }; b.onclick = () => { rech.z = 'r'; rech.r = i; toucheRech('ok'); }; return b; })); if (rech.q && !rech.l.length) $('rL').append(el('p', '', 'Aucun jeu trouvé')); marquerRech();
}
const marquerRech = () => { [...$('rK').children].forEach((b, i) => b.classList.toggle('ici', rech.z === 'c' && i === rech.i)); [...$('rL').children].forEach((b, i) => b.classList.toggle('ici', rech.z === 'r' && i === rech.r)); };
function fermerRech() { rech = null; cache('rech'); besoin = 3; }
function toucheRech(d) {
  const e = rech; if (d === 'retour') return fermerRech(); if (d === 'options') { e.q = e.q.slice(0, -1); return chercher(); }
  if (e.z === 'c') {
    if (d === 'ok') { const t = TOUCHES[e.i]; if (t === '<') e.q = e.q.slice(0, -1); else if (t !== ' ' || e.q && !e.q.endsWith(' ')) e.q = (e.q + t).slice(0, 24); toc(); return chercher(); }
    const c = e.i % NC; if (d === 'g' && c) e.i--; else if (d === 'd') { if (c === NC - 1 || e.i === TOUCHES.length - 1) { if (e.l.length) e.z = 'r'; } else e.i++; } else if (d === 'h' && e.i >= NC) e.i -= NC; else if (d === 'b' && e.i + NC < TOUCHES.length + NC - 1 && Math.floor(e.i / NC) < Math.floor((TOUCHES.length - 1) / NC)) e.i = Math.min(TOUCHES.length - 1, e.i + NC);
  } else if (d === 'ok') { const j = e.l[e.r]; fermerRech(); let n = rangs.findIndex(r => !r.seul && r.b.some(b => b.j.k === j.k)); if (n < 0) return; y = n; rangs[n].i = rangs[n].b.findIndex(b => b.j.k === j.k); jouerSon('etage', .7); viser(); return; }
  else if (d === 'g') e.z = 'c'; else if (d === 'h' && e.r) e.r--; else if (d === 'b' && e.r < e.l.length - 1) e.r++; toc(); marquerRech();
}
/* ---- protection de la dalle : après trois minutes sans rien toucher, la pièce s'éteint ---- */
function reveiller() { activite = performance.now(); if (!visible('nuit')) return false; cache('nuit'); besoin = 3; return true; }
setInterval(() => { if ((!G.enJeu() || feuille && feuille.o.jeu) && !RX.actif() && !visible('lien') && performance.now() - activite > (G.enJeu() ? 120000 : 180000)) montre('nuit'); }, 4000);
const heure = () => { const d = new Date(); if (!window.essaiHeure) eclairer(d.getHours() + d.getMinutes() / 60); $('heure').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }; setInterval(heure, 5000); heure();

function tour(t) {
  requestAnimationFrame(tour); manettes(); const b = t - av, dt = Math.min(.05, b / 1000 || .016); av = t; if (G.enJeu() || visible('jeu') || !rangs.length || visible('nuit')) { suite = false; return; }
  if (lan) { lan.t = lan.fige ? lan.t : lan.film ? (lan.t0 ? (t - lan.t0) / 1000 : (lan.t0 = t, 0)) : lan.t + dt; besoin = 2; if (lan.t > (lan.film ? lan.film.C.fin : FIN)) finLancer(); } else if (retourLum < 1) { retourLum = Math.min(1, retourLum + dt * 2.2); besoin = 2; } if (!rangs.length) return; for (const s in posees) if (posees[s].avancer(dt)) besoin = 2; if (avancer(dt)) besoin = 2;
  if (besoin > 0) { besoin--; if (suite && b < 200) mesurer(b); suite = true; const c = performance.now(); dessiner(); const d = performance.now() - c; calc += d; if (d > calcP) calcP = d; } else suite = false; if (presse) hater(); else preparerFilms();
}
async function depart() {
  noter('ouverture'); await Promise.all([700, 800, 900].map(p => document.fonts.load(p + ' 40px Raleway', 'é'))); await S.ouvrir(); const boites = S.tout('jeux').then(l => toutHabiller(l, (n, t) => { $('ouvT').textContent = 'Je prépare tes boîtes de jeux, une seule fois'; $('ouvI').style.visibility = 'visible'; $('ouvB').style.width = n / t * 100 + '%'; })).catch(e => noter('boîtes : ' + e.message)); await TC.charger(); S.place(); muet = await S.reglage('muet', false); temps = await S.reglage('temps', {}); favoris = new Set(await S.reglage('favoris', [])); await G.lireReglages(); adoucir(!!G.reglages().doux); options.exclus = (await S.reglage('exclus', [])).length; preparerSons();
  try { N.brancher(window.ESSAI_BASE); if (await N.charger()) { $('iNua').classList.add('ok'); suivreOffres(); } } catch (e) { noter('liaison ' + e.message); }
  await DEPOT.ouvrir((n, t) => { montre('recu'); $('recuT').textContent = 'Déplacement de tes jeux dans la mémoire de la TV : ' + n + ' sur ' + t; $('recuB').style.width = n / t * 100 + '%'; }); cache('recu'); await boites;
  await charger(false); if (rangs.length) { for (let i = 0; i < 40; i++) avancer(.05); lancer(true); lan.t = 1.9; dessiner(); lan.t = .3; dessiner(); finLancer(); await suivreEcran(true); for (const s in posees) posees[s].avancer(1); revenir(); } else accueilVide(); cache('ouv'); chargerFilms();
  const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); noter('puce ' + (x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '?') + ', ' + jeux.length + ' jeux'); requestAnimationFrame(tour);
  while (couture) await attendre(300); // la synchronisation attend que l'accueil soit prêt
  if (N.relie()) { try { for (const d of await N.distantes()) { const j = jeux.find(x => x.k === d.k); if (j && d.t > (j.p || 0)) { j.p = d.t; await S.ecrire('jeux', j.k, j); } } } catch (e) { noter('parties en ligne : ' + e.message); } N.envoyerTout(); }
}
window.essai = { etat: () => ({ jeux: jeux.map(j => j.t), rangs: rangs.length, choisi: rangs.length ? choisi().j.t : null, jeu: G.enJeu(), lan: !!lan, film: lan && lan.film ? lan.t : 0, films: Object.keys(films), feuille: feuille ? $('fT').textContent : null, relie: N.relie(), rech: rech ? [rech.q, rech.l.map(j => j.t)] : null, nom: $('nom').textContent, det: $('det').textContent, noms: rangs.map(r => r.b.length + (r.seul ? '*' : '')), verrou, msg: $('msg').textContent, badge: badge.t }), S, N, G, eclairer: h => { window.essaiHeure = 1; eclairer(h); besoin = 3; }, filmer: t => { const l = lan; if (l && l.film) { l.t = t; l.fige = true; dessiner(); } }, prets: () => Object.keys(films).map(k => [k, films[k].compte(), films[k].voulu]), fige: () => { for (let i = 0; i < 90; i++) avancer(.05); dessiner(); } };
depart().catch(e => { cache('ouv'); noter('DÉPART ' + (e.stack || e)); montre('vide'); $('videT').textContent = 'Koalarcade n’a pas pu démarrer'; $('videP').textContent = e.message; });
document.addEventListener('visibilitychange', () => { activite = performance.now(); if (document.hidden) sortie('caché'); else { if (G.enJeu()) menuJeu(); retourEcran(); } });

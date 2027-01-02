// Consoles posées sur l'étagère et leur cinématique. Les images sont calculées à l'avance ; l'étiquette et l'écran reçoivent ici le vrai jeu.
import * as T from 'three';
import GP from './img/gba_pose.webp';
import GS from './img/gba_socle.webp';
import GE from './img/gba_ecran.webp';
import GBCP from './img/gbc_pose.webp';
import GBCS from './img/gbc_socle.webp';
import GBCE from './img/gbc_ecran.webp';
import GBP from './img/gb_pose.webp';
import GBS from './img/gb_socle.webp';
import GBE from './img/gb_ecran.webp';
import { noter } from './outils.js';
/** place prise sur l'étagère, centre de la console, moment du clac et durée, coins de l'écran posé (pixels, étagère du haut) */
export const CONSOLES = { gba: { fente: -.655, place: 1.84, centre: .76, choc: 1.62, fin: 3.5, x0: 0, y0: 270, w: 692, h: 380, ecran: [[215.52, 533.22], [395.35, 524.95], [394.23, 406.49], [215.48, 413.26]], ecr: [960, 640], eti: [1024, 632], img: [GP, GS, GE] },
  gbc: { fente: -.492, place: 0.9, centre: 0.27, choc: 1.62, fin: 3.5, x0: 0, y0: 205, w: 470, h: 445, ecran: [[129.28, 457.59], [235.07, 453.29], [234.95, 359.98], [129.66, 363.59]], ecr: [960, 864], eti: [1024, 854], img: [GBCP, GBCS, GBCE] },
  gb: { fente: -.492, place: 1.0, centre: 0.32, choc: 1.62, fin: 3.5, x0: 0, y0: 205, w: 470, h: 445, ecran: [[133.78, 446.54], [255.54, 441.69], [255.29, 334.4], [134.2, 338.35]], ecr: [960, 864], eti: [1024, 854], img: [GBP, GBS, GBE] } /*suite*/ };
const IPS = 60, AVANCE = 24, GARDE = 28, VEILLE = 14, LARG = 1920, HAUTE = 1080;
const borne = x => Math.max(0, Math.min(1, x)), ss = (a, b, t) => { const x = borne((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
/** Passage des pixels de l'écran vers l'image d'un quadrilatère. Coins : bas gauche, bas droite, haut droite, haut gauche. */
export function homographie(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = [q[3], q[2], q[1], q[0]], dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, h = (dx1 * sy - sx * dy1) / d;
  const m = new T.Matrix3().set(x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1).invert(), cx = (x0 + x1 + x2 + x3) / 4, cy = (y0 + y1 + y2 + y3) / 4, e = m.elements; return m.multiplyScalar(1 / (e[2] * cx + e[5] * cy + e[8]));
}
const orth = new T.OrthographicCamera(0, LARG, 0, HAUTE, -1, 1), VS = 'uniform vec4 r;uniform vec2 dec;varying vec2 P;varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);P=r.xy+v*r.zw;gl_Position=projectionMatrix*viewMatrix*vec4(P+dec,0.,1.);}';
/** Matrice brute (sans mise à l'échelle) du passage écran -> image, et son inverse. */
function carre(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = [q[3], q[2], q[1], q[0]], dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, h = (dx1 * sy - sx * dy1) / d;
  return new T.Matrix3().set(x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1);
}
const moyenne = (a, b) => a.map((q, i) => [(q[0] + b[i][0]) / 2, (q[1] + b[i][1]) / 2]);
/** Place de l'écran et de la cartouche à un instant quelconque, entre deux images calculées. */
function entre(im, x) {
  const i = Math.max(0, Math.min(im.length - 2, Math.floor(x))), s = Math.max(0, Math.min(1, x - i)), A = im[i], B = im[i + 1], m = (p, q) => p + (q - p) * s;
  return { q: A.qe.map((p, j) => [m(p[0], B.qe[j][0]), m(p[1], B.qe[j][1])]), c: [m(A.lc[0], B.lc[0]), m(A.lc[1], B.lc[1])], r: m(A.lr, B.lr), l: A.ql.map((p, j) => [m(p[0], B.ql[j][0]), m(p[1], B.ql[j][1])]) };
}
const LIN = 'vec3 li(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}vec3 sr(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}float l1(float c){return li(vec3(c)).g;}';
// l'écran : deux images fondues, des lignes de pixels à peine visibles
const ECR = 'uniform sampler2D eA,eB;uniform float eM;vec3 image(vec2 q){return li(mix(texture2D(eA,q).rgb,texture2D(eB,q).rgb,eM));}';
const melange = { transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const plan = new T.PlaneGeometry(1, 1), noire = (() => { const t = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; })();
const brute = im => { const t = new T.Texture(im); t.flipY = false; t.generateMipmaps = false; t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
const dessin = (c, mip) => { const t = new T.CanvasTexture(c); t.flipY = false; t.generateMipmaps = !!mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = 8; return t; };
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function couvrir(g, im, w, h, haut) { const r = Math.max(w / im.width, h / im.height), a = im.width * r, b = im.height * r; g.imageSmoothingQuality = 'high'; g.drawImage(im, (w - a) / 2, (h - b) * haut, a, b); }
/** Ce que montre l'écran : la dernière image de la partie, sinon la pochette. */
function toileEcran(vue, face, s) {
  const [L, H] = CONSOLES[s].ecr, c = toile(L, H), g = c.getContext('2d'); g.fillRect(0, 0, L, H);
  if (vue) { g.imageSmoothingEnabled = false; const r = Math.min(L / vue.width, H / vue.height), a = vue.width * r, b = vue.height * r; g.drawImage(vue, (L - a) / 2, (H - b) / 2, a, b); }
  else if (face) { g.filter = 'blur(26px) brightness(.55)'; couvrir(g, face, L, H, .5); g.filter = 'none'; const h = H * .9375, r = h / face.height; g.imageSmoothingQuality = 'high'; g.drawImage(face, (L - face.width * r) / 2, (H - h) / 2, face.width * r, h); }
  return c;
}
const toileBoot = ([L, H]) => { const c = toile(L, H), g = c.getContext('2d'); g.fillRect(0, 0, L, H); g.fillStyle = '#fff4e4'; g.font = '900 126px Raleway'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KOALA', L / 2, H / 2 + 2); return c; };
const teinte = c => { const p = toile(1, 1), g = p.getContext('2d'); g.drawImage(c, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return new T.Color(d[0] / 255, d[1] / 255, d[2] / 255); };

/* ---- console posée ---- */
export class Posee {
  constructor(s, charger, redessiner) {
    this.s = s; this.C = CONSOLES[s]; this.refaire = redessiner; this.cle = null; this.fondu = 1; const im = this.C.img.map(charger); im.forEach(t => { t.colorSpace = T.NoColorSpace; }); const [p, so, e] = im, { x0, y0, w, h } = this.C, b = { r: { value: new T.Vector4(x0, y0, w, h) }, dec: { value: new T.Vector2() }, k: { value: new T.Color(1, 1, 1) }, op: { value: 1 } };
    this.uS = { ...b, op: { value: 1 }, m: { value: so } }; this.uP = { ...b, op: { value: 1 }, m: { value: p }, me: { value: e }, eA: { value: noire }, eB: { value: noire }, eM: { value: 1 }, lum: { value: 1 }, H: { value: new T.Matrix3() } };
    const f = (u, x, y) => new T.Mesh(plan, new T.ShaderMaterial({ uniforms: u, ...melange, vertexShader: VS, fragmentShader: 'precision highp float;varying vec2 P,v;uniform sampler2D m;uniform vec3 k;uniform float op;' + x + LIN + (x ? ECR : '') + 'void main(){vec2 q=vec2(v.x,1.-v.y);vec4 t=texture2D(m,q);vec3 c=li(t.rgb)*k;' + y + 'float a=t.a*op;gl_FragColor=vec4(sr(c)*a,a);}' }));
    this.sc = new T.Scene(); this.socle = f(this.uS, '', ''); this.pose = f(this.uP, 'uniform sampler2D me;uniform mat3 H;uniform float lum;', 'float e=texture2D(me,q).g;if(e>.01){vec3 z=H*vec3(P,1.);c+=image(z.xy/z.z)*l1(e)*lum;}'); this.socle.frustumCulled = this.pose.frustumCulled = false; this.sc.add(this.socle, this.pose); this.uP.H.value = homographie(this.C.ecran);
  }
  /** Change l'image de l'écran, en fondu. */
  montrer(cle, t) { if (this.cle === cle) return; this.cle = cle; const u = this.uP, v = u.eA.value; u.eA.value = u.eB.value; u.eB.value = t; if (v !== noire && v !== u.eA.value) v.dispose(); this.fondu = 0; this.refaire(); }
  avancer(dt) { if (this.fondu >= 1) return false; this.fondu = Math.min(1, this.fondu + dt * 3.5); const x = this.fondu; this.uP.eM.value = x * x * (3 - 2 * x); return true; }
  /** quoi : « tout », « socle » seul quand la console est partie, ou « pose » pour finir de l'effacer */
  dessiner(R, dx, dy, lampe, k, op, quoi = 'tout') {
    const u = this.uP; u.dec.value.set(dx, dy); u.k.value.copy(lampe).multiplyScalar(.1 + .9 * k); u.lum.value = .95 * (.22 + .78 * k); this.uS.op.value = op; u.op.value = op; this.pose.visible = quoi !== 'socle'; this.socle.visible = quoi === 'socle'; R.render(this.sc, orth);
  }
}
/* ---- film ---- */
const films = {};
export class Film {
  static charger(s) { return films[s] || (films[s] = new Promise((ok, ko) => { const e = document.createElement('script'); e.src = 'cine/' + s + '.js'; e.onload = ok; e.onerror = () => ko(new Error('cinématique absente')); document.head.appendChild(e); }).then(() => new Film(s, window.CINE[s]))); }
  constructor(s, im) {
    this.s = s; this.im = im; this.C = CONSOLES[s]; this.pr = new Map(); this.cours = 0; this.ici = 0; this.joue = false; this.tex = null; this.n = -1; this.rates = 0; this.saut = 1; this.garde = VEILLE; this.boot = dessin(toileBoot(this.C.ecr)); im.forEach(f => { f.H = [f.e[0], f.e[1], f.l[0], f.l[1]].map(homographie); f.qe = moyenne(...f.e); const l = moyenne(...f.l); f.ql = l; f.lc = [0, 1].map(i => (l[0][i] + l[1][i] + l[2][i] + l[3][i]) / 4); f.lr = 1.5 * Math.max(Math.hypot(l[3][0] - l[0][0], l[3][1] - l[0][1]), Math.hypot(l[2][0] - l[1][0], l[2][1] - l[1][1])); f.M = carre(f.qe); }); this.avance = null;
    const u = this.u = { r: { value: new T.Vector4(0, 0, LARG, HAUTE) }, rg: { value: new T.Vector4() }, Mc: { value: new T.Matrix3() }, Eh: { value: new T.Matrix3() }, cd: { value: new T.Vector2() }, cc: { value: new T.Vector3() }, Lh: { value: new T.Matrix3() }, fente: { value: 0 }, dec: { value: new T.Vector2() }, m: { value: noire }, hh: { value: new T.Vector2() }, avec: { value: 0 }, op: { value: 1 }, k: { value: new T.Color(1, 1, 1) }, lum: { value: 0 }, eA: { value: noire }, eB: { value: noire }, eM: { value: 0 }, et: { value: noire }, Ea: { value: new T.Matrix3() }, Eb: { value: new T.Matrix3() }, La: { value: new T.Matrix3() }, Lb: { value: new T.Matrix3() } };
    this.sc = new T.Scene(); const m = new T.Mesh(plan, new T.ShaderMaterial({ uniforms: u, ...melange, vertexShader: VS, fragmentShader: `precision highp float;varying vec2 P;vec2 S;uniform sampler2D m,et;uniform vec4 rg;uniform mat3 Mc,Eh;uniform vec2 cd;uniform vec3 cc;uniform mat3 Lh;uniform float fente;uniform vec2 hh;uniform vec3 k;uniform float avec,op,lum;uniform mat3 Ea,Eb,La,Lb;${LIN}${ECR}
    vec2 pr(mat3 A,mat3 B,float t){vec3 z=A*vec3(S,1.)*(1.-t)+B*vec3(S,1.)*t;return z.xy/z.z;}
    // chaque point de l'écran retrouve sa place dans la dernière image prête : Mc suit la console, cd la cartouche
    void main(){vec3 z=Mc*vec3(P,1.);S=z.xy/z.z;z=Eh*vec3(P,1.);float e=z.y/z.z;if(fente<0.){z=Lh*vec3(P,1.);vec2 w=z.xy/z.z;if(e<fente&&w.x>-.14&&w.x<1.21&&w.y>-.8&&w.y<1.6)S=P-cd;}else if(fente<1.&&distance(P,cc.xy)<cc.z&&e<-.2)S=P-cd;vec2 q=(S-rg.xy)/rg.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)discard;float a=hh.x/hh.y,y=a+q.y*a*.5,b=.5/hh.y;vec3 c=li(texture2D(m,vec2(q.x,min(q.y*a,a-b))).rgb);y=clamp(y,a+b,a*1.5-b);
    float ml=texture2D(m,vec2(min(q.x*.5,.4995),y)).g,me=texture2D(m,vec2(max(.5+q.x*.5,.5005),y)).g,al=1.;if(avec>.5)al=texture2D(m,vec2(q.x,clamp(a*1.5+q.y*a,a*1.5+b,1.-b))).g;
    if(ml>.02){vec3 s=vec3(0.);for(int i=0;i<9;i++)s+=texture2D(et,pr(La,Lb,float(i)*.125)).rgb;s=li(s/9.);float f=l1(ml)*2.;c=c*(1.-.6*smoothstep(0.,.35,f))+s*min(f*1.05,1.1);}
    if(me>.02&&lum>.001){vec3 s=vec3(0.);for(int i=0;i<5;i++)s+=image(pr(Ea,Eb,float(i)*.25));c+=s*.2*l1(me)*lum;}
    gl_FragColor=vec4(sr(c*k)*op,al*op);}` })); m.frustumCulled = false; this.sc.add(m);
  }
  async lire(i) { // une image décodée hors du fil de la page
    if (this.pr.has(i)) return; this.pr.set(i, null); this.cours++;
    try { const b = atob(this.im[i].d), o = new Uint8Array(b.length); for (let j = 0; j < b.length; j++) o[j] = b.charCodeAt(j); const im = await createImageBitmap(new Blob([o], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); if (this.pr.has(i)) this.pr.set(i, im); else im.close(); } catch (e) { noter('image ' + i + ' illisible ' + e.message); } this.cours--; this.suite();
  }
  suite() { const max = this.joue ? Math.min(this.im.length, this.ici + AVANCE) : this.garde; for (let i = this.joue ? this.ici : 0; i < max && this.cours < 3; i++) if (i % this.saut === 0 && !this.pr.has(i)) this.lire(i); }
  /** Le film de la machine choisie garde une demi-seconde d'avance ; les autres, juste de quoi partir. */
  prechauffer(oui) { this.garde = oui ? GARDE : VEILLE; if (!oui && !this.joue) this.pr.forEach((im, i) => { if (i >= VEILLE) { if (im) im.close(); this.pr.delete(i); } }); this.suite(); }
  pret() { for (let i = 0; i < 12; i++) if (!this.pr.get(i)) return false; return true; }
  preparer(cle, vue, face) {
    if (this.cle === cle) return; this.cle = cle; [this.eE, this.eT].forEach(t => t && t.dispose()); const c = toileEcran(vue, face, this.s), e = toile(...this.C.eti), g = e.getContext('2d'); couvrir(g, face, ...this.C.eti, .3); this.ton = teinte(c); this.eE = dessin(c, true); this.eT = dessin(e, true); this.u.eA.value = this.u.eB.value = this.eE; this.u.et.value = this.eT; return [this.eE, this.eT];
  }
  demarrer() { this.joue = true; this.ici = 0; this.n = -1; this.rates = 0; this.vus = 0; this.suite(); }
  arreter() { if (this.joue && this.vus > 60 && this.rates > this.vus * .3) this.saut = 2; this.joue = false; // la TV ne suit pas : une image sur deux aux lancements suivants
    this.pr.forEach((im, i) => { if (i >= this.garde) { if (im) im.close(); this.pr.delete(i); } }); if (this.tex) { this.tex.dispose(); this.tex = null; } if (this.avance) { this.avance.t.dispose(); this.avance = null; } this.u.m.value = noire; this.n = -1; this.suite(); }
  /** Dessine l'instant t ; rend l'éclat de l'écran (0 à 1). */
  dessiner(R, t, x0, y0, lampe) {
    const x = Math.min(this.im.length - 1, t * IPS), v = Math.floor(x / this.saut + .02) * this.saut, u = this.u; this.ici = v; let n = v; while (n > this.n && !this.pr.get(n)) n--; if (n < v) this.rates++; this.vus++;
    if (n !== this.n && this.pr.get(n)) { const f = this.im[n]; let y; if (this.avance && this.avance.n === n) y = this.avance.t; else { y = brute(this.pr.get(n)); R.initTexture(y); if (this.avance) this.avance.t.dispose(); } this.avance = null; if (this.tex) this.tex.dispose(); this.tex = y; this.n = n; u.m.value = y; u.rg.value.set(...f.r); u.hh.value.set(f.h[0], f.h[1]); u.avec.value = f.a; [u.Ea.value, u.Eb.value, u.La.value, u.Lb.value] = f.H; }
    if (this.n >= 0) { const f = this.im[this.n], o = entre(this.im, x), E = carre(o.q).invert(); u.Eh.value.copy(E); u.Mc.value.multiplyMatrices(f.M, E); u.cd.value.set(o.c[0] - f.lc[0], o.c[1] - f.lc[1]); u.cc.value.set(o.c[0], o.c[1], o.r); const entree = t >= 1.24 && t < 1.645; u.fente.value = entree ? this.C.fente : t < 1.24 ? 0 : 1; if (entree) u.Lh.value.copy(carre(o.l).invert()); } // pendant l'entrée, la cartouche est découpée au bord de la fente ; ensuite elle suit la console
    if (this.joue) this.pr.forEach((im, i) => { if (i < n && i >= this.garde) { if (im) im.close(); this.pr.delete(i); } }); this.suite(); if (this.n < 0) return 0;
    const av = t < 1.5; if (av) { u.eA.value = u.eB.value = this.eE; u.eM.value = 0; u.lum.value = .95 * (1 - ss(.3, .95, t)); } else { u.eA.value = this.boot; u.eB.value = this.eE; u.eM.value = ss(2.28, 2.52, t); u.lum.value = ss(1.86, 2.1, t); }
    const fin = 1 - ss(3.28, this.C.fin - .03, t); u.op.value = fin; { const d = this.depart(t); u.dec.value.set(x0 * d, y0 * d); u.r.value.set(-x0 * d, -y0 * d, LARG, HAUTE); } u.k.value.set(1, 1, 1).lerp(lampe, 1 - ss(.08, .85, t)); R.render(this.sc, orth);
    { const k = this.n + this.saut; if (this.joue && !this.avance && this.pr.get(k)) { const y = brute(this.pr.get(k)); R.initTexture(y); this.avance = { n: k, t: y }; } } // l'image suivante part d'avance vers la puce
    return av ? 0 : u.lum.value * u.eM.value * fin;
  }
  depart(t) { return 1 - ss(0, .8, t); }
}
export { toileEcran, dessin };

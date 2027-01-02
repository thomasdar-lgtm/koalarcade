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
export const CONSOLES = { gba: { fente: -.655, bas: 1.5, ech: .52, an: [98, 612], place: 1.06, centre: .4, choc: 1.62, fin: 3.5, x0: 0, y0: 270, w: 692, h: 380, ecran: [[215.52, 533.22], [395.35, 524.95], [394.23, 406.49], [215.48, 413.26]], ecr: [960, 640], eti: [1024, 632], img: [GP, GS, GE] },
  gbc: { fente: -.492, bas: 1.42, ech: .68, an: [102, 612], place: .7, centre: .18, choc: 1.62, fin: 3.5, x0: 0, y0: 205, w: 470, h: 445, ecran: [[129.28, 457.59], [235.07, 453.29], [234.95, 359.98], [129.66, 363.59]], ecr: [960, 864], eti: [1024, 854], img: [GBCP, GBCS, GBCE] },
  gb: { fente: -.492, bas: 1.42, ech: .68, an: [100, 613], place: .76, centre: .22, choc: 1.62, fin: 3.5, x0: 0, y0: 205, w: 470, h: 445, ecran: [[133.78, 446.54], [255.54, 441.69], [255.29, 334.4], [134.2, 338.35]], ecr: [960, 864], eti: [1024, 854], img: [GBP, GBS, GBE] } /*suite*/ };
const IPS = 60, LARG = 1920, HAUTE = 1080;
const borne = x => Math.max(0, Math.min(1, x)), ss = (a, b, t) => { const x = borne((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
/** Passage des pixels de l'écran vers l'image d'un quadrilatère. Coins : bas gauche, bas droite, haut droite, haut gauche. */
export function homographie(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = [q[3], q[2], q[1], q[0]], dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, h = (dx1 * sy - sx * dy1) / d;
  const m = new T.Matrix3().set(x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1).invert(), cx = (x0 + x1 + x2 + x3) / 4, cy = (y0 + y1 + y2 + y3) / 4, e = m.elements; return m.multiplyScalar(1 / (e[2] * cx + e[5] * cy + e[8]));
}
const orth = new T.OrthographicCamera(0, LARG, 0, HAUTE, -1, 1), VS = 'uniform vec4 r;uniform vec3 an;uniform vec2 dec;varying vec2 P;varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);P=r.xy+v*r.zw;gl_Position=projectionMatrix*viewMatrix*vec4((P-an.xy)*an.z+an.xy+dec,0.,1.);}';
/** Matrice brute (sans mise à l'échelle) du passage écran -> image, et son inverse. */
function carre(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = [q[3], q[2], q[1], q[0]], dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, h = (dx1 * sy - sx * dy1) / d;
  return new T.Matrix3().set(x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1);
}
/** Place de l'écran et de la cartouche à un instant quelconque, entre deux pas calculés. */
function entre(tr, x) {
  const i = Math.max(0, Math.min(tr.length - 2, Math.floor(x))), s = Math.max(0, Math.min(1, x - i)), A = tr[i], B = tr[i + 1], m = (p, q) => p + (q - p) * s;
  return { q: A.q.map((p, j) => [m(p[0], B.q[j][0]), m(p[1], B.q[j][1])]), l: A.l.map((p, j) => [m(p[0], B.l[j][0]), m(p[1], B.l[j][1])]), c: [m(A.c[0], B.c[0]), m(A.c[1], B.c[1])], r: m(A.r, B.r) };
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
  else if (face) { const f = toile(24, Math.round(24 * H / L)); couvrir(f.getContext('2d'), face, f.width, f.height, .5); g.imageSmoothingQuality = 'high'; g.drawImage(f, 0, 0, L, H); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, L, H); g.fillStyle = '#000'; const h = H * .9375, r = h / face.height; g.imageSmoothingQuality = 'high'; g.drawImage(face, (L - face.width * r) / 2, (H - h) / 2, face.width * r, h); }
  return c;
}
const toileBoot = ([L, H]) => { const c = toile(L, H), g = c.getContext('2d'); g.fillRect(0, 0, L, H); g.fillStyle = '#fff4e4'; g.font = '900 126px Raleway'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KOALA', L / 2, H / 2 + 2); return c; };
const teinte = c => { const p = toile(1, 1), g = p.getContext('2d'); g.drawImage(c, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return new T.Color(d[0] / 255, d[1] / 255, d[2] / 255); };

/* ---- console posée ---- */
export class Posee {
  constructor(s, charger, redessiner) {
    this.s = s; this.C = CONSOLES[s]; this.refaire = redessiner; this.cle = null; this.fondu = 1; const im = this.C.img.map(charger); im.forEach(t => { t.colorSpace = T.NoColorSpace; }); const [p, so, e] = im, { x0, y0, w, h } = this.C, b = { an: { value: new T.Vector3(...this.C.an, this.C.ech) }, r: { value: new T.Vector4(x0, y0, w, h) }, dec: { value: new T.Vector2() }, k: { value: new T.Color(1, 1, 1) }, op: { value: 1 } };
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
/* ---- film : des images clés préparées à l'avance, et le mouvement recalculé entre elles à chaque rafraîchissement ---- */
const films = {};
export class Film {
  static charger(s) { return films[s] || (films[s] = new Promise((ok, ko) => { const e = document.createElement('script'); e.async = true; e.src = 'cine/' + s + '.js'; e.onload = ok; e.onerror = () => ko(new Error('cinématique absente')); document.head.appendChild(e); }).then(() => { const f = new Film(s, window.CINE[s]); window.CINE[s] = null; return f; })); }
  constructor(s, d) {
    this.s = s; this.C = CONSOLES[s]; this.im = d.im; this.base = d.base; this.tr = d.tr.map(([e, l]) => { const p = v => [[v[0], v[1]], [v[2], v[3]], [v[4], v[5]], [v[6], v[7]]], q = p(e), k = p(l); return { q, l: k, c: [0, 1].map(i => (k[0][i] + k[1][i] + k[2][i] + k[3][i]) / 4), r: 1.5 * Math.max(Math.hypot(k[3][0] - k[0][0], k[3][1] - k[0][1]), Math.hypot(k[2][0] - k[1][0], k[2][1] - k[1][1])) }; });
    this.im.forEach(f => { f.H = [f.e[0], f.e[1], f.l[0], f.l[1]].map(homographie); f.M = carre(this.tr[f.i].q); f.K = carre(this.tr[f.i].l); f.E = f.M.clone().invert(); f.Ki = f.K.clone().invert(); f.t = null; f.b = null; f.cours = false; }); this.voulu = this.base; this.cours = 0; this.boot = dessin(toileBoot(this.C.ecr)); this.ecarts = [];
    const u = this.u = { an: { value: new T.Vector3(...this.C.an, 1) }, haut: { value: 0 }, r: { value: new T.Vector4(0, 0, LARG, HAUTE) }, rg: { value: new T.Vector4() }, Mc: { value: new T.Matrix3() }, Eh: { value: new T.Matrix3() }, Mk: { value: new T.Matrix3() }, Ek: { value: new T.Matrix3() }, Kk: { value: new T.Matrix3() }, bas: { value: this.C.bas }, cc: { value: new T.Vector3() }, Lh: { value: new T.Matrix3() }, fente: { value: 0 }, part: { value: 1 }, dec: { value: new T.Vector2() }, m: { value: noire }, hh: { value: new T.Vector2() }, avec: { value: 0 }, op: { value: 1 }, k: { value: new T.Color(1, 1, 1) }, lum: { value: 0 }, eA: { value: noire }, eB: { value: noire }, eM: { value: 0 }, et: { value: noire }, Ea: { value: new T.Matrix3() }, Eb: { value: new T.Matrix3() }, La: { value: new T.Matrix3() }, Lb: { value: new T.Matrix3() } };
    this.sc = new T.Scene(); const m = new T.Mesh(plan, new T.ShaderMaterial({ uniforms: u, ...melange, vertexShader: VS, fragmentShader: `precision highp float;varying vec2 P;vec2 S;uniform sampler2D m,et;uniform vec4 rg;uniform mat3 Mc,Eh,Mk,Ek,Kk;uniform float bas,haut;uniform vec3 cc;uniform mat3 Lh;uniform float fente,part;uniform vec2 hh;uniform vec3 k;uniform float avec,op,lum;uniform mat3 Ea,Eb,La,Lb;${LIN}${ECR}
    vec2 pr(mat3 A,mat3 B,float t){vec3 z=A*vec3(S,1.)*(1.-t)+B*vec3(S,1.)*t;return z.xy/z.z;}
    // chaque point de l'écran retrouve sa place dans l'image clé : Mc suit la console, Mk la cartouche ; part = poids de cette image
    void main(){vec3 z=Mc*vec3(P,1.);S=z.xy/z.z;z=Eh*vec3(P,1.);float e=z.y/z.z;bool k2=false;if(fente<0.){z=Lh*vec3(P,1.);vec2 w=z.xy/z.z;k2=e<fente&&w.x>-.16&&w.x<(w.y<-.2?1.7:1.2)&&w.y>-4.&&w.y<bas;}else if(fente<1.)k2=distance(P,cc.xy)<cc.z&&e<-.2;float p=part*mix(1.,smoothstep(0.,90.,P.y),haut);if(k2){z=Mk*vec3(P,1.);S=z.xy/z.z;if(part<.999&&fente<-.3){z=Ek*vec3(S,1.);if(z.y/z.z>fente-.01)discard;}}else if(part<.999&&fente<0.){z=Kk*vec3(S,1.);vec2 w=z.xy/z.z;z=Ek*vec3(S,1.);if(z.y/z.z<fente&&w.x>-.16&&w.x<1.2&&w.y>-.8&&w.y<bas)discard;}
    vec2 q=(S-rg.xy)/rg.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)discard;if(part<.999&&avec<.5){vec2 g=min(q,1.-q);p*=smoothstep(0.,.06,min(g.x,g.y));}float a=hh.x/hh.y,y=a+q.y*a*.5,b=.5/hh.y;vec3 c=li(texture2D(m,vec2(q.x,min(q.y*a,a-b))).rgb);y=clamp(y,a+b,a*1.5-b);
    float ml=texture2D(m,vec2(min(q.x*.5,.4995),y)).g,me=texture2D(m,vec2(max(.5+q.x*.5,.5005),y)).g,al=1.;if(avec>.5)al=texture2D(m,vec2(q.x,clamp(a*1.5+q.y*a,a*1.5+b,1.-b))).g;
    if(ml>.02){vec3 s=vec3(0.);for(int i=0;i<9;i++)s+=texture2D(et,pr(La,Lb,float(i)*.125)).rgb;s=li(s/9.);float f=l1(ml)*2.;c=c*(1.-.6*smoothstep(0.,.35,f))+s*min(f*1.05,1.1);}
    if(me>.02&&lum>.001){vec3 s=vec3(0.);for(int i=0;i<5;i++)s+=image(pr(Ea,Eb,float(i)*.25));c+=s*.2*l1(me)*lum;}
    gl_FragColor=vec4(sr(c*k)*op*p,al*p);}` })); m.frustumCulled = false; this.sc.add(m);
  }
  /** Décompresse une image hors du fil de la page ; elle attend ensuite un moment calme pour partir vers la puce. */
  async lire(f) {
    f.cours = true; this.cours++;
    try { const t = atob(f.d), q = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) q[i] = t.charCodeAt(i); const b = await createImageBitmap(new Blob([q], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); if (this.im.indexOf(f) < this.voulu) f.b = b; else b.close(); } catch (e) { noter('image ' + f.i + ' illisible ' + e.message); f.rate = true; } this.cours--; f.cours = false;
  }
  /** Appelé dans les moments calmes : avance d'un petit pas. Rend faux quand tout est prêt. */
  avancer(R) {
    let reste = false, envoi = false; for (let n = 0; n < this.voulu; n++) { const f = this.im[n]; if (f.t || f.rate) continue; reste = true;
      if (f.b) { if (envoi) continue; envoi = true; f.t = brute(f.b); R.initTexture(f.t); f.b.close(); f.t.image = { width: 1, height: 1 }; f.b = null; } else if (!f.cours) { if (this.cours < 2) this.lire(f); else break; } } return reste;
  }
  /** Le film de la machine choisie est préparé en entier ; les autres ne gardent que leur squelette. */
  vouloir(tout) { this.voulu = tout ? this.im.length : this.base; if (!tout) this.im.forEach((f, n) => { if (n >= this.base) { if (f.t) f.t.dispose(); if (f.b) f.b.close(); f.t = f.b = null; } }); }
  pret() { for (let n = 0; n < this.base; n++) if (!this.im[n].t) return false; return true; }
  compte() { return this.im.filter(f => f.t).length; }
  preparer(cle, vue, face) {
    if (this.cle === cle) return; this.cle = cle; [this.eE, this.eT].forEach(t => t && t.dispose()); const c = toileEcran(vue, face, this.s), e = toile(...this.C.eti), g = e.getContext('2d'); couvrir(g, face, ...this.C.eti, .3); this.ton = teinte(c); this.eE = dessin(c, true); this.eT = dessin(e, true); this.u.eA.value = this.u.eB.value = this.eE; this.u.et.value = this.eT; return [this.eE, this.eT];
  }
  demarrer() { this.suite = this.im.filter(f => f.t).sort((a, b) => a.i - b.i); this.ecarts = []; }
  arreter() { this.u.m.value = noire; }
  poser(f, o, t, part) {
    const u = this.u, d = this.tr[f.i]; u.part.value = part; u.m.value = f.t; u.rg.value.set(...f.r); u.hh.value.set(f.h[0], f.h[1]); u.avec.value = f.a; [u.Ea.value, u.Eb.value, u.La.value, u.Lb.value] = f.H; u.Mc.value.multiplyMatrices(f.M, u.Eh.value); u.Ek.value.copy(f.E); u.Kk.value.copy(f.Ki); if (u.fente.value < 0) u.Mk.value.multiplyMatrices(f.K, u.Lh.value); else u.Mk.value.set(1, 0, d.c[0] - o.c[0], 0, 1, d.c[1] - o.c[1], 0, 0, 1);
  }
  /** Dessine l'instant t ; rend l'éclat de l'écran (0 à 1). */
  dessiner(R, t, x0, y0, lampe) {
    const l = this.suite, u = this.u, x = Math.min(this.tr.length - 1, t * IPS), o = entre(this.tr, x); let n = 0; while (n < l.length - 1 && l[n + 1].i <= x + .01) n++; if (!l.length) return 0; const A = l[n], B = l[n + 1], s = B ? Math.max(0, Math.min(1, (x - A.i) / (B.i - A.i))) : 0;
    u.Eh.value.copy(carre(o.q).invert()); u.cc.value.set(o.c[0], o.c[1], o.r); u.fente.value = t < .87 ? 0 : t < 1.24 ? -.24 : t < 1.645 ? this.C.fente : 1; if (u.fente.value < 0) u.Lh.value.copy(carre(o.l).invert()); // la cartouche suit sa propre perspective, découpée au bord de la fente quand elle entre ; ensuite elle suit la console
    const av = t < 1.5; if (av) { u.eA.value = u.eB.value = this.eE; u.eM.value = 0; u.lum.value = .95 * (1 - ss(.3, .95, t)); } else { u.eA.value = this.boot; u.eB.value = this.eE; u.eM.value = ss(2.28, 2.52, t); u.lum.value = ss(1.86, 2.1, t); }
    const fin = 1 - ss(3.28, this.C.fin - .03, t), d = this.depart(t), z = 1 - (1 - this.C.ech) * d, [ax, ay] = this.C.an; u.op.value = fin; u.an.value.z = z; u.haut.value = Math.min(1, d * 8); u.dec.value.set(x0 * d, y0 * d); u.r.value.set(ax - (x0 * d + ax) / z, ay - (y0 * d + ay) / z, LARG / z, HAUTE / z); u.k.value.set(1, 1, 1).lerp(lampe, 1 - ss(.08, .85, t));
    this.poser(A, o, t, 1); R.render(this.sc, orth); if (B && s > .08) { this.poser(B, o, t, s); R.render(this.sc, orth); } return av ? 0 : u.lum.value * u.eM.value * fin;
  }
  depart(t) { return 1 - ss(0, .8, t); }
  bilan() { const e = [...this.ecarts].sort((a, b) => a - b); return e.length ? e.length + ' images, 95 % sous ' + e[Math.floor(e.length * .95)].toFixed(1) + ' ms, pire ' + e[e.length - 1].toFixed(0) + ', ratées ' + e.filter(x => x > 25).length + ', ' + this.suite.length + ' clés' : ''; }
}
export { toileEcran, dessin };

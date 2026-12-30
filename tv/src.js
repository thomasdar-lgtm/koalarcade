import * as T from 'three';
import LED from './app/img/led.webp';
import CLE from './app/img/cle.webp';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const $ = i => document.getElementById(i);
const SYS = { gba: 'Game Boy Advance', gbc: 'Game Boy Color', gb: 'Game Boy', nes: 'NES', snes: 'Super Nintendo', md: 'Mega Drive' };
// néon de l'étagère, couleurs de la boîte sans pochette
const TON = { gba: ['#7a4dff', '#8a63ff', '#2c1470', '#fff'], gbc: ['#12d6c4', '#1fbfb2', '#033b38', '#eafffc'], gb: ['#ffab1f', '#ffc23d', '#8a4a00', '#2b1800'], nes: ['#ff2f42', '#e5384b', '#5c0612', '#fff3e6'], snes: ['#8f9dff', '#c9c6de', '#5d5988', '#1d1936'], md: ['#2f7dff', '#3a3d4c', '#08090d', '#fff'] };
const FORME = { nes: [.86, 1.22], md: [.86, 1.22], snes: [1.28, .92] }, EPAIS = .24, ECART = .3;
const LARG = 1920, HAUTE = 1080, F = 3250, D = 13, CY = 3, PLAQUE = 500, Y0 = 196, TOURNE = .42;

const R = new T.WebGLRenderer({ canvas: $('scene'), antialias: true, stencil: true, powerPreference: 'high-performance' });
R.setPixelRatio(1); R.setSize(LARG, HAUTE, false); R.autoClear = false; R.shadowMap.enabled = true; R.shadowMap.type = T.VSMShadowMap; R.setClearColor(0, 1);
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
/* ---- lumières et reflets des boîtes ---- */
const ambi = (() => { const s = new T.Scene(), p = new T.PMREMGenerator(R), b = (w, h, x, y, z, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new T.Color(0x05060a); b(9, .7, 0, 7, 3, '#fff1dc', 16); b(1.1, 6, -8, 2, 5, '#ffd9a8', 9); b(1, 6, 8, 2, 4, '#9db6ff', 6); b(14, 5, 0, -5, 3, '#3a1d0c', .8); return p.fromScene(s, .02).texture; })();
const M = new T.Scene(), corps = new T.Group(), miroir = new T.Group(), sol = new T.Group(); M.environment = ambi; M.add(corps, miroir, sol);
const spot = new T.SpotLight('#fff1df', 260, 0, .34, 1, 2); spot.position.set(-2.6, 5.4, 9); spot.castShadow = true; spot.shadow.mapSize.set(1536, 1536); spot.shadow.camera.near = 5; spot.shadow.camera.far = 16; spot.shadow.radius = 7; spot.shadow.blurSamples = 14; spot.shadow.bias = -.0004; spot.shadow.normalBias = .01; M.add(spot, spot.target);
const neon = new T.DirectionalLight('#fff', 1); neon.position.set(0, 6, -2.2); M.add(neon);
const face0 = new T.DirectionalLight('#fff6ea', .5); face0.position.set(-1.5, 2.5, 8); M.add(face0);
const omb = new T.ShadowMaterial({ opacity: .62, depthWrite: false }), pMur = new T.Mesh(new T.PlaneGeometry(12, 1.9), omb), pPl = new T.Mesh(new T.PlaneGeometry(12, .87), omb);
pMur.position.set(0, .83, -.42); pPl.rotation.x = -Math.PI / 2; pPl.position.set(0, .001, .015); pMur.receiveShadow = pPl.receiveShadow = true; sol.add(pMur, pPl);
const poch = new T.Mesh(new T.PlaneGeometry(12, .87), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, stencilWrite: true, stencilRef: 1, stencilFunc: T.AlwaysStencilFunc, stencilZPass: T.ReplaceStencilOp })); poch.rotation.x = -Math.PI / 2; poch.position.set(0, 0, .015); poch.renderOrder = -5; miroir.add(poch);
// ombre douce de contact sous chaque boîte
const contact = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.filter = 'blur(13px)'; g.fillStyle = '#000'; g.fillRect(34, 34, 188, 60); const t = new T.CanvasTexture(c); return new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: .85, toneMapped: false }); })();

function dem() { besoin = 3; }
let besoin = 3;
const toile = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
function lignes(g, t, w) { const l = []; let c = ''; for (const m of t.split(' ')) { if (c && g.measureText(c + ' ' + m).width > w) { l.push(c); c = m; } else c = c ? c + ' ' + m : m; } l.push(c); return l; }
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
  if (geos[s]) return geos[s]; const [w, h] = FORME[s] || [1, 1], g = new RoundedBoxGeometry(w, h, EPAIS, 4, .014), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  g.translate(0, h / 2, 0);
  for (let i = 0; i < p.count; i++) { const gr = Math.floor(i / (p.count / 6)); if (gr === 4) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h); if (gr === 1) u.setXY(i, p.getZ(i) / EPAIS + .5, p.getY(i) / h); }
  return geos[s] = g;
}
const mt = o => new T.MeshPhysicalMaterial({ roughness: .4, clearcoat: 1, clearcoatRoughness: .09, envMapIntensity: .75, ...o });
class Boite {
  constructor(j, r, x) {
    this.j = j; this.r = r; this.x = x; [this.w, this.h] = FORME[j.s] || [1, 1]; this.v = { t: 0, x };
    const base = new T.Color(TON[j.s][2]), cote = mt({ color: base }), haut = mt({ color: new T.Color(TON[j.s][1]).lerp(new T.Color('#fff'), .2) }), av = mt({ map: couverture(j) }), ga = mt({ map: dos(j, TON[j.s][2]) });
    if (j.img) { const im = new Image(); im.onload = () => { const t = new T.Texture(im); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; av.map.dispose(); av.map = t; const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(im, 0, 0, im.width * .08, im.height, 0, 0, 1, 1); const d = g.getImageData ? (() => { try { return g.getImageData(0, 0, 1, 1).data; } catch (e) { return null; } })() : null; if (d) { const q = 'rgb(' + [0, 1, 2].map(i => Math.round(d[i] * .6)).join() + ')'; ga.map.dispose(); ga.map = dos(j, q); cote.color.set(q); haut.color.set(q).lerp(new T.Color('#fff'), .25); } dem(); }; im.src = j.img; }
    const ms = [cote, ga, haut, cote, av, cote]; this.m = new T.Mesh(geo(j.s), ms); this.m.castShadow = true; this.m.receiveShadow = true;
    this.o = new T.Mesh(new T.PlaneGeometry(1, 1), contact); this.o.rotation.x = -Math.PI / 2; this.o.renderOrder = 1;
    // reflet dans le vernis
    this.q = new T.Mesh(geo(j.s), ms.map(m => { const k = new T.MeshBasicMaterial({ color: m.color, map: m.map, transparent: true, opacity: .3, stencilWrite: true, stencilRef: 1, stencilFunc: T.EqualStencilFunc }); k.source_ = m; return k; }));
  }
  poser(dx) {
    const t = this.v.t, e = t * t * (3 - 2 * t), s = 1 + .1 * e, x = this.x + dx, ry = TOURNE * (1 - e) - e * x * .035, z = .02 + .3 * e, y = .055 * e;
    this.m.position.set(x, y, z); this.m.rotation.set(0, ry, 0); this.m.scale.setScalar(s);
    this.q.position.set(x, -y, z); this.q.rotation.set(0, ry, 0); this.q.scale.set(s, -s, s); this.q.material.forEach(k => { k.map = k.source_.map; k.color.copy(k.source_.color); k.opacity = .34 * this.r.k; });
    this.o.position.set(x, .002, z); this.o.rotation.z = ry; this.o.scale.set(this.w * 1.36 * s, EPAIS * 2.15 * s, 1);
  }
}
/* ---- plaques de laiton ---- */
function plaque(nom, nb) {
  const c = document.createElement('canvas').getContext('2d'); c.font = '900 52px Raleway'; const a = c.measureText(nom).width; c.font = '800 44px Raleway'; const b = nb ? c.measureText(nb).width + 26 : 0, W = Math.ceil(a + b + 68), H = 92;
  const f = (enc, tex2) => toile(W, H, (g) => { { const d = g.createLinearGradient(0, 0, W * .25, H); d.addColorStop(0, '#fff0c0'); d.addColorStop(.35, '#e9bd68'); d.addColorStop(.62, '#c08a35'); d.addColorStop(1, '#f3d08a'); g.fillStyle = d; g.fillRect(0, 0, W, H); } if (enc) { for (let i = 0; i < H; i++) { g.fillStyle = 'rgba(' + (Math.random() < .5 ? '255,240,200' : '90,50,0') + ',' + Math.random() * .1 + ')'; g.fillRect(0, i, W, 1); } g.strokeStyle = '#7a5218'; g.lineWidth = 3; g.strokeRect(9, 9, W - 18, H - 18); } g.textBaseline = 'middle'; g.fillStyle = enc ? '#2a1703' : '#fff'; g.font = '900 52px Raleway'; g.fillText(nom, 34, H / 2 + 1); if (nb) { g.font = '800 44px Raleway'; g.fillStyle = enc ? '#5b3a0c' : '#fff'; g.fillText(nb, 34 + a + 26, H / 2 + 2); } });
  const k = .172 / H, m = new T.Mesh(new RoundedBoxGeometry(W * k, .172, .02, 3, .008), [0, 1, 2, 3, 4, 5].map(i => new T.MeshStandardMaterial({ color: i === 4 ? '#fff' : '#c99a4a', map: i === 4 ? f(true) : null, metalness: .55, roughness: .3, envMapIntensity: 1.7 }))); m.userData.w = W * k; const u = m.geometry.attributes.uv, p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (Math.floor(i / (p.count / 6)) === 4) u.setXY(i, p.getX(i) / (W * k) + .5, p.getY(i) / .172 + .5); m.position.set(0, -.132, .462); return m;
}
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
  R.setRenderTarget(null); R.clear();
  rangs.forEach((r, n) => {
    const Y = Y0 + (n - defile) * PLAQUE; if (Y > HAUTE || Y < -PLAQUE * .9) return;
    const ton = r.k > .5 || r.p.length > 1 && r.k > 0 ? vif : r.ton, sort = Math.max(0, Math.min(1, 1 - (defile - n) * 1.4)), f = (.3 + .7 * r.k) * sort;
    uni.ton.value.copy(ton).lerp(tmp.set('#fff'), .03); uni.a.value = 2.1 * f; uni.b.value = .5 * r.k * sort; uni.px.value = 960 + spotX * 252; pan.position.y = Y + PLAQUE / 2; R.render(fond, orth);
    cadrer(Y); corps.clear(); miroir.clear(); miroir.add(poch); const x2 = LARG / 2 / 250 + .8;
    r.b.forEach(b => { if (Math.abs(b.x + r.x) > x2) return; b.poser(r.x); corps.add(b.m, b.o); miroir.add(b.q); });
    r.p.forEach(p => { const w = p.m.userData.w; p.m.position.x = Math.max(p.a + r.x, Math.min(GAUCHE - .02, p.z + r.x - w)) + w / 2; corps.add(p.m); });
    spot.intensity = 470 * r.k * sort; spot.target.position.set(spotX, .55, 0); spot.position.x = spotX - 2.6; spot.target.updateMatrixWorld(); neon.color.copy(ton); neon.intensity = 2.6 * f; face0.intensity = (.3 + 1.25 * r.k) * sort; M.environmentIntensity = (.16 + .84 * r.k) * sort; pMur.visible = pPl.visible = r.k > .02; omb.opacity = .5 * r.k;
    spot.castShadow = r.k > .02 && niveau < 1;
    R.clearDepth(); R.clearStencil(); corps.visible = sol.visible = false; miroir.visible = true; if (niveau < 2) R.render(M, cam); miroir.visible = false; corps.visible = sol.visible = true; R.clearDepth(); R.render(M, cam);
  });
}
let av = 0, mes = [], suite = false, niveau = 0; const lignes_ = [], idTv = 'acc' + Date.now().toString(36);
function noter(t) { lignes_.push(new Date().toTimeString().slice(0, 8) + ' ' + t); clearTimeout(noter.t); noter.t = setTimeout(() => { try { const x = new XMLHttpRequest(); x.open('POST', 'https://koalatv-dae7b-default-rtdb.europe-west1.firebasedatabase.app/h/dbgkoalatv/' + idTv + '.json?x-http-method-override=PUT', true); x.setRequestHeader('Content-Type', 'text/plain'); x.send(JSON.stringify({ v: 'accueil-retro 1.1.0', ua: navigator.userAgent, at: Date.now(), l: lignes_.slice(-150) })); } catch (e) { /* hors ligne */ } }, 1500); }
window.onerror = (m, f, l) => noter('ERREUR ' + m + ' ' + l);
function mesurer(ms) { // images trop lentes : on allège, d'abord les ombres portées, puis les reflets
  mes.push(ms); if (mes.length < 90) return; mes.sort((a, b) => a - b); const med = mes[45], p95 = mes[85]; noter('niveau ' + niveau + ' : ' + med.toFixed(1) + ' ms par image, 95 % sous ' + p95.toFixed(1)); mes = []; if (med > 21 && niveau < 2) niveau++;
}
function tour(t) { requestAnimationFrame(tour); manettes(); const b = t - av, dt = Math.min(.05, b / 1000 || .016); av = t; if (avancer(dt)) besoin = 2; if (besoin > 0) { besoin--; if (suite && b < 200) mesurer(b); suite = true; dessiner(); } else suite = false; }
let pav = 0, rep = 0, der = {}; const DIR = { 12: 'h', 13: 'b', 14: 'g', 15: 'd' };
function une(d, src) { const t = performance.now(), x = der[d]; if (x && x.s !== src && t - x.t < 250) return; der[d] = { t, s: src }; if (d === 'retour') { location.href = '../index.html'; return; } manette = src === 'm'; aller(d); texte(); }
function manettes() {
  let l = []; try { l = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected); } catch (e) { /* rien */ }
  $('iPad').classList.toggle('ok', l.length > 0); let d = ''; for (const p of l) { for (const k in DIR) if (p.buttons[k] && p.buttons[k].pressed) d = DIR[k]; const [a, b] = p.axes; if (a < -.6) d = 'g'; if (a > .6) d = 'd'; if (b < -.6) d = 'h'; if (b > .6) d = 'b'; if (p.buttons[1] && p.buttons[1].pressed) d = 'retour'; }
  const t = performance.now(); if (d !== pav) { pav = d; rep = t + 380; if (d) une(d, 'm'); } else if (d && d !== 'retour' && t > rep) { rep = t + 130; une(d, 'm'); }
}
/* ---- bandeau ---- */
const quand = t => { const j = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return j < 1 ? 'Joué aujourd’hui' : j < 2 ? 'Joué hier' : j < 31 ? 'Joué il y a ' + j + ' jours' : 'Joué il y a longtemps'; };
const dess = { croix: '<path d="M5 5l14 14M19 5L5 19"/>', carre: '<path d="M5 5h14v14H5z"/>', triangle: '<path d="M12 4l9 16H3z"/>' };
function texte() { const j = choisi().j, n = $('nom'); n.textContent = j.t; n.className = j.t.length > 30 ? 'long' : ''; $('det').textContent = SYS[j.s] + '  ·  ' + (j.p ? quand(j.p) : 'Jamais joué'); $('haut').style.setProperty('--ton', TON[j.s][0]);
  const t = (d, x) => '<span><i class="tch">' + (dess[d] ? '<svg viewBox="0 0 24 24">' + dess[d] + '</svg>' : d) + '</i>' + x + '</span>'; $('aide').innerHTML = t(manette ? 'croix' : 'OK', j.r ? 'Reprendre' : 'Jouer') + (manette ? t('carre', 'Options') + t('triangle', 'Chercher') : ''); }
function aller(d) { const r = rangs[y]; if (d === 'g' && r.i > 0) r.i--; else if (d === 'd' && r.i < r.b.length - 1) r.i++; else if (d === 'h' && y > 0 || d === 'b' && y < rangs.length - 1) { const m = choisi().x + (r.cx || 0); y += d === 'h' ? -1 : 1; const q = rangs[y]; let e = 9; q.b.forEach((b, i) => { const k = Math.abs(b.x + (q.cx || 0) - m); if (k < e) { e = k; q.i = i; } }); } else return; viser(); }
document.addEventListener('keydown', e => { const d = { 37: 'g', 38: 'h', 39: 'd', 40: 'b' }[e.keyCode]; if (d) { une(d, 'c'); e.preventDefault(); } else if (e.keyCode === 461 || e.keyCode === 27 || e.keyCode === 8) { e.preventDefault(); une('retour', 'c'); } });
const heure = () => { const d = new Date(); $('heure').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }; setInterval(heure, 5000); heure();
window.essai = { aller, manette: v => { manette = v; $('iPad').classList.toggle('ok', v); $('iNua').classList.add('ok'); texte(); }, image: dt => { avancer(dt); dessiner(); besoin = 0; }, fige: () => { for (let i = 0; i < 90; i++) avancer(.05); dessiner(); besoin = 0; } };
Promise.all([700, 800, 900].map(p => document.fonts.load(p + ' 40px Raleway', 'é'))).then(() => { ranger(window.DEMO || []); viser(); const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); noter('puce ' + (x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '?')); requestAnimationFrame(tour); });

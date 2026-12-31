// Le jeu lui-même : moteur, image, son, commandes, sauvegardes.
import { $, noter } from './outils.js';
import * as S from './stock.js';
import * as D from './roms.js';
import { Son, preparerSon, contexte } from './son.js';
export const COEUR = { gb: 'gambatte', gbc: 'gambatte', gba: 'mgba', nes: 'fceumm', snes: 'snes9x', md: 'gpgx', sms: 'gpgx' };
const EXT = { snes: 'sfc' }, scripts = {};
const script = u => scripts[u] || (scripts[u] = new Promise((ok, ko) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => { delete scripts[u]; ko(new Error('moteur absent')); }; document.head.appendChild(s); }));
let P = null;
export const enJeu = () => !!P;
export async function preparer(j) {
  const t = performance.now();
  const [d] = await Promise.all([D.lire(j.k), script('coeurs/' + COEUR[j.s] + '.js'), preparerSon()]);
  if (!d) throw new Error('Ce jeu n’est plus sur la TV');
  const M = await window['coeur_' + COEUR[j.s]]({ print() {}, printErr() {} }), n = d.byteLength, p = M._malloc(n); M.HEAPU8.set(new Uint8Array(d), p);
  if (!M._fe_charger(p, n, M.allocateUTF8('/jeu.' + (EXT[j.s] || j.s)))) throw new Error('Ce jeu ne démarre pas');
  const partie = (await S.lire('parties', j.k)) || { m: {}, t: 0 }, pile = partie.m.pile, reprise = await S.lire('reprises', j.k);
  const poser = () => { const n = M._fe_pile_n(); if (pile && n) M.HEAPU8.set(pile.subarray(0, Math.min(n, pile.length)), M._fe_pile()); }; poser();
  let repris = false; if (reprise) { M._fe_image(0, 1); const q = M._malloc(reprise.length); M.HEAPU8.set(reprise, q); repris = !!M._fe_reprendre(q, reprise.length); M._free(q); }
  noter('jeu prêt ' + j.s + ' en ' + Math.round(performance.now() - t) + ' ms, pile ' + (pile ? pile.length : 0) + ', reprise ' + repris); return { j, M, partie, repris };
}
const copie = M => { const n = M._fe_pile_n(); return n ? M.HEAPU8.slice(M._fe_pile(), M._fe_pile() + n) : new Uint8Array(0); };
// Certains moteurs annoncent une cartouche plus grande puis la ramènent à sa vraie taille : seule compte une vraie écriture.
const pareil = (a, b) => { const n = Math.min(a.length, b.length), l = a.length > n ? a : b; for (let i = 0; i < n; i++) if (a[i] !== b[i]) return false; for (let i = n; i < l.length; i++) if (l[i] !== 0 && l[i] !== 255) return false; return true; };
async function garderPile(p) { // seulement si le jeu a vraiment écrit dans sa cartouche
  const c = copie(p.M); if (!c.length || pareil(p.vue, c)) return false; p.vue = c; const m = { ...p.partie.m, pile: c }; delete m.auto; // l'arrêt rapide du téléphone est dépassé
  p.partie = { m, t: Date.now() }; await S.ecrire('parties', p.j.k, p.partie); return true;
}
async function garderReprise(p) { const M = p.M, n = M._fe_etat(); if (!n) return; const q = M._malloc(n); try { if (M._fe_sauver(q, n)) await S.ecrire('reprises', p.j.k, M.HEAPU8.slice(q, q + n)); } finally { M._free(q); } }
export async function sauver() { if (!P) return; const p = P; try { await garderPile(p); await garderReprise(p); } catch (e) { noter('sauvegarde ' + e.message); } }

/** Images à calculer maintenant. On ne rattrape un retard que si tout tient dans le temps d'une image : sinon, calculer
 *  deux images d'une console lourde (GBA) mettrait la suivante en retard, puis la suivante, sans jamais en sortir. */
export const combien = (voulu, cout, vite) => vite ? Math.min(voulu, 1) : Math.max(Math.min(voulu, 1), Math.min(voulu, 4, Math.floor(12 / Math.max(cout, .1))));
/** Joue jusqu'à quitter(). boutons() rend { b : masque, vite : avance rapide }. */
export async function jouer(prep, boutons) {
  const son = await Son(prep.M._fe_hz());
  return new Promise(fini => {
    const { M, j } = prep, cv = $('cv'), g = cv.getContext('2d', { alpha: false }), pt = document.createElement('canvas'), gp = pt.getContext('2d', { alpha: false, willReadFrequently: false }), ips = M._fe_ips(); let im = null, w = 0, h = 0, der = 0, acc = 0, per = 1000 / 60, dts = [], fin = false, garde = 0, cout = 5; const st = { n: 0, retards: 0, calc: 0, rapide: 0, t0: performance.now() };
    const p = P = { ...prep, pause: false, vue: copie(M) }; g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
    p.quitter = () => { fin = true; }; p.reset = () => M._fe_reset();
    async function clore() { const bs = await son.bilan(), cx = contexte(); son.fermer(); let change = false; try { change = await garderPile(p); await garderReprise(p); } catch (e) { noter('sauvegarde ' + e.message); } P = null; const s = (performance.now() - st.t0) / 1000; noter('partie ' + j.s + ' ' + JSON.stringify({ s: Math.round(s), retards: st.retards, rapide: st.rapide, son: { ...bs, fil: son.fil, taux: cx.sampleRate, latence: Math.round((cx.outputLatency || 0) * 1000), ips: +ips.toFixed(2), per: +per.toFixed(2) }, calcul: +(st.calc / Math.max(1, st.n)).toFixed(2), change })); fini({ change }); }
    function tour(t) {
      if (fin) return clore(); requestAnimationFrame(tour); if (!der) { der = t; garde = t; return; } const dt = t - der; der = t; if (p.pause) { son.taire(true); return; }
      if (dts.length < 60) { dts.push(dt); if (dts.length === 60) per = dts.slice().sort((a, b) => a - b)[30]; } else if (dt > per * 1.5) st.retards += Math.round(dt / per) - 1;
      const c = boutons(); let nb; if (Math.abs(per * ips / 1000 - 1) < .02) nb = Math.max(1, Math.round(dt / per)); else { acc += dt * ips / 1000; nb = Math.floor(acc); acc -= nb; } nb = combien(nb, cout, c.vite); son.taire(c.vite); if (c.vite) st.rapide++;
      const d0 = performance.now(); for (let i = 0; i < nb; i++) { M._fe_image(c.b, i < nb - 1 ? 1 : 0); son.mettre(M.HEAP16, M._fe_son() >> 1, M._fe_nson()); st.n++; } if (nb) { const x = performance.now() - d0; st.calc += x; cout += (Math.min(x / nb, 40) - cout) * .05; }
      if (c.vite) for (let i = 0, max = cout > 5 ? 27 : 11; i < 7 && performance.now() - d0 + cout < max; i++) { M._fe_image(c.b, 0); st.n++; }
      const W = M._fe_l(), H = M._fe_h(); if (!nb || !W || !H) return;
      if (W !== w || H !== h) { w = W; h = H; pt.width = w; pt.height = h; im = gp.createImageData(w, h); const e = Math.ceil(1080 / h); cv.width = w * e; cv.height = h * e; g.imageSmoothingEnabled = false; let r = M._fe_ratio(); if (!(r > 0)) r = w / h; let hh = 1080, ww = Math.round(hh * r); if (ww > 1920) { ww = 1920; hh = Math.round(ww / r); } Object.assign(cv.style, { width: ww + 'px', height: hh + 'px', left: (1920 - ww) / 2 + 'px', top: (1080 - hh) / 2 + 'px' }); }
      const q = M._fe_pixels(); im.data.set(M.HEAPU8.subarray(q, q + w * h * 4)); gp.putImageData(im, 0, 0); g.drawImage(pt, 0, 0, cv.width, cv.height);
      if (t - garde > 10000) { garde = t; garderPile(p).catch(e => noter('pile ' + e.message)); }
    }
    requestAnimationFrame(tour);
  });
}
export const pause = v => { if (P) P.pause = v; };
export const quitter = () => { if (P) P.quitter(); };
export const recommencer = () => { if (P) P.reset(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (P) P.pause = true; sauver(); if (contexte()) contexte().suspend(); } else if (contexte()) contexte().resume(); });

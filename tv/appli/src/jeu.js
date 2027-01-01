// Le jeu lui-même : moteur, image, son, commandes, sauvegardes.
import { $, noter } from './outils.js';
import * as S from './stock.js';
import * as D from './roms.js';
import { Son, preparerSon, contexte } from './son.js';
import { Image_, photo } from './image.js';
import * as C from './codes.js';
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
  noter('jeu prêt ' + j.s + ' en ' + Math.round(performance.now() - t) + ' ms, pile ' + (pile ? pile.length : 0) + ', reprise ' + repris); return { j, M, partie, repris, rom: new Uint8Array(d), codes: await S.reglage('codes:' + j.k, []) };
}
const copie = M => { const n = M._fe_pile_n(); return n ? M.HEAPU8.slice(M._fe_pile(), M._fe_pile() + n) : new Uint8Array(0); };
// Certains moteurs annoncent une cartouche plus grande puis la ramènent à sa vraie taille : seule compte une vraie écriture.
const pareil = (a, b) => { const n = Math.min(a.length, b.length), l = a.length > n ? a : b; for (let i = 0; i < n; i++) if (a[i] !== b[i]) return false; for (let i = n; i < l.length; i++) if (l[i] !== 0 && l[i] !== 255) return false; return true; };
async function garderPile(p) { // seulement si le jeu a vraiment écrit dans sa cartouche
  const c = copie(p.M); if (!c.length || pareil(p.vue, c)) return false; p.vue = c; const m = { ...p.partie.m, pile: c }; delete m.auto; // l'arrêt rapide du téléphone est dépassé
  p.partie = { m, t: Date.now() }; await S.ecrire('parties', p.j.k, p.partie); return true;
}
async function garderReprise(p) { const M = p.M, n = M._fe_etat(); if (!n) return; const q = M._malloc(n); try { if (M._fe_sauver(q, n)) await S.ecrire('reprises', p.j.k, M.HEAPU8.slice(q, q + n)); } finally { M._free(q); } }
/* ---- réglages d'image et de son ---- */
let R = { rendu: {}, coul: {}, sonVite: true };
export const reglages = () => R;
export async function lireReglages() { R = { ...R, ...await S.reglage('rendu', {}) }; }
export function regler(o) { Object.assign(R, o); S.regler('rendu', R).catch(() => {}); if (P) P.ecran.regler(R.rendu[P.j.s], P.j.s, R.coul[P.j.s]); }
/* ---- états : photographie complète de la machine ---- */
function etat(p) { const M = p.M, n = M._fe_etat(); if (!n) return null; if (p.qn < n) { if (p.q) M._free(p.q); p.q = M._malloc(p.qn = n); } return M._fe_sauver(p.q, n) ? M.HEAPU8.subarray(p.q, p.q + n) : null; }
function remettre(p, d) { const M = p.M; if (p.qn < d.length) { if (p.q) M._free(p.q); p.q = M._malloc(p.qn = d.length); } M.HEAPU8.set(d, p.q); return !!M._fe_reprendre(p.q, d.length); }
const vue = p => { const M = p.M, q = M._fe_pixels(), w = M._fe_l(), h = M._fe_h(); return w && h ? photo(M.HEAPU8.slice(q, q + w * h * 4), w, h, 480) : null; };
// Mega Drive et Master System : leurs états dépendent de l'appareil qui les a faits. Ils restent sur la TV.
const LOCAL = { md: 1, sms: 1 }; export const partage = s => !LOCAL[s];
const signe = d => { let a = d.length, b = 0; for (let i = 0; i < d.length; i += 7) { a = a * 31 + d[i] | 0; b = b * 17 + d[i] + i | 0; } return a + ':' + b; };
export async function emplacements() {
  const p = P, l = []; for (let n = 1; n <= 3; n++) { const d = LOCAL[p.j.s] ? await S.lire('divers', 'etat:' + p.j.k + ':' + n) : p.partie.m[n], f = await S.lire('divers', 'vue:' + p.j.k + ':' + n), ici = d && f && f.h === signe(d); l.push({ n, plein: !!(d && d.length), t: ici ? f.t : 0, vue: ici ? f.vue : null }); } return l;
}
export async function garder(n) {
  const p = P, e = etat(p); if (!e) throw new Error('Sauvegarde impossible'); const d = e.slice(), v = await vue(p), t = Date.now(); if (LOCAL[p.j.s]) await S.ecrire('divers', 'etat:' + p.j.k + ':' + n, d); else { p.partie = { m: { ...p.partie.m, [n]: d }, t }; await S.ecrire('parties', p.j.k, p.partie); }
  await S.ecrire('divers', 'vue:' + p.j.k + ':' + n, { t, vue: v, h: signe(d) }); noter('sauvegarde ' + n + ' : ' + d.length);
}
export async function reprendre(n) {
  const p = P, d = LOCAL[p.j.s] ? await S.lire('divers', 'etat:' + p.j.k + ':' + n) : p.partie.m[n]; if (!d) return false; const avant = (etat(p) || new Uint8Array()).slice(), ok = remettre(p, d); noter('reprise ' + n + ' : ' + ok + ', ' + d.length + ' pour ' + p.M._fe_etat()); if (!ok && avant.length) remettre(p, avant); if (ok) p.film.vider(); p.montrer(); return ok;
}
/* ---- retour en arrière : un état tous les quarts de seconde, tant que la TV en a le temps ---- */
const TOUTES = 15;
function Film(p) {
  let l = [], reserve = [], tic = 0, no = 0, max = 0, cher = 0, arret = false, rates = 0;
  // ms : temps déjà pris par cette image. Sur une console lourde, on attend une image légère plutôt que de faire sauter l'affichage.
  return { prendre(ms) {
      no++; if (arret || ++tic < TOUTES) return; if (l.length && ms + cher > 13.5) { if (tic < 90) return; tic = 0; if (++rates > 6) { arret = true; l = []; noter('retour en arrière coupé : ' + ms.toFixed(1) + ' + ' + cher.toFixed(1) + ' ms'); } return; } rates = 0;
      tic = 0; const t = performance.now(), e = etat(p); if (!e) { arret = true; return; } if (!max) max = Math.max(20, Math.min(240, Math.floor(50331648 / e.length))); const d = l.length >= max ? l.shift().e : reserve.pop(), c = d && d.length === e.length ? d : new Uint8Array(e.length); c.set(e); l.push({ e: c, no }); const x = performance.now() - t; cher = cher ? cher + (x - cher) * .2 : x; },
    /** Recule d'au moins n images ; 0 : jusqu'à la photo précédente. */
    reculer(n) { let e = null; const but = no - n; while (l.length && (!e || e.no > but)) { if (e) reserve.push(e.e); e = l.pop(); } if (!e) return false; const ok = remettre(p, e.e); reserve.push(e.e); no = e.no; tic = 0; return ok; }, vider() { l = []; reserve = []; tic = 0; }, secondes: () => l.length ? Math.floor((no - l[0].no) / 60) : 0, possible: () => !arret, bilan: () => ({ n: l.length, max, cher: +cher.toFixed(2), arret, s: l.length ? Math.round((no - l[0].no) / 60) : 0 }) };
}
export const reculer = s => { if (!P) return false; const ok = P.film.reculer(Math.round(s * 60)); if (ok) P.montrer(); return ok; };
export const recul = () => P && P.film.possible() ? P.film.secondes() : 0;
/* ---- codes de triche ---- */
export const codesActifs = () => P ? P.codes : [];
export async function chercherCodes() { const p = P; return p.connus || (p.connus = await C.pour(p.j.s, p.rom, [p.j.t, p.j.n || ''])); }
function poserCodes(p) { const { liste, attente } = C.aPoser(p.j.s, p.codes, () => etat(p) || new Uint8Array()); p.attente = attente; const M = p.M; M._fe_codes_raz(); liste.forEach((c, i) => { const q = M.allocateUTF8(c); M._fe_code(i, q); M._free(q); }); }
export async function basculerCode(c) {
  const p = P, la = p.codes.some(x => x.code === c.code); if (!la && !p.codes.length) { const e = etat(p); if (e) await S.regler('avantcodes:' + p.j.k, e.slice()); }
  p.codes = la ? p.codes.filter(x => x.code !== c.code) : [...p.codes, c]; poserCodes(p); await S.regler('codes:' + p.j.k, p.codes); return p.attente && !la && !!c.attente;
}
export async function eteindreCodes() { P.codes = []; poserCodes(P); await S.regler('codes:' + P.j.k, []); }
export const avantCodes = () => S.reglage('avantcodes:' + P.j.k, null);
export async function revenirAvantCodes() { const d = await avantCodes(); await eteindreCodes(); const ok = !!d && remettre(P, d); if (ok) { await S.effacer('divers', 'avantcodes:' + P.j.k); P.film.vider(); P.montrer(); } return ok; }
export async function sauver() { if (!P) return; const p = P; try { await garderPile(p); await garderReprise(p); } catch (e) { noter('sauvegarde ' + e.message); } }

/** Images à calculer maintenant. On ne rattrape un retard que si tout tient dans le temps d'une image : sinon, calculer
 *  deux images d'une console lourde (GBA) mettrait la suivante en retard, puis la suivante, sans jamais en sortir. */
export const combien = (voulu, cout, vite) => vite ? Math.min(voulu, 1) : Math.max(Math.min(voulu, 1), Math.min(voulu, 4, Math.floor(12 / Math.max(cout, .1))));
/** Joue jusqu'à quitter(). boutons() rend { b, b2 : boutons des deux joueurs, vite : accéléré, ret : retour en arrière }. */
let ecran = null;
export async function jouer(prep, boutons) {
  const son = await Son(prep.M._fe_hz()); if (!ecran) ecran = Image_($('cv')); await lireReglages();
  return new Promise(fini => {
    const { M, j } = prep, ips = M._fe_ips(); let w = 0, h = 0, der = 0, acc = 0, per = 1000 / 60, dts = [], fin = false, garde = 0, cout = 5, recule = 0, attendu = 0; const st = { n: 0, retards: 0, calc: 0, rapide: 0, recul: 0, ms: 0, t0: performance.now() };
    const p = P = { ...prep, pause: false, vue: copie(M), q: 0, qn: 0, ecran }; p.film = Film(p); ecran.noir();
    p.quitter = () => { fin = true; }; p.reset = () => { M._fe_reset(); p.film.vider(); };
    function afficher() {
      const W = M._fe_l(), H = M._fe_h(); if (!W || !H) return; if (W !== w || H !== h) { w = W; h = H; let r = M._fe_ratio(); if (!(r > 0)) r = w / h; ecran.taille(w, h, r); ecran.regler(R.rendu[j.s], j.s, R.coul[j.s]); }
      const q = M._fe_pixels(); ecran.dessiner(M.HEAPU8.subarray(q, q + w * h * 4));
    }
    p.montrer = () => { M._fe_image(0, 0); afficher(); };
    if (p.codes.length) poserCodes(p);
    async function clore() {
      const bs = await son.bilan(), cx = contexte(); son.fermer(); let change = false; const v = await vue(p); try { change = await garderPile(p); await garderReprise(p); if (v) await S.regler('derniere:' + j.k, v); } catch (e) { noter('sauvegarde ' + e.message); } P = null;
      noter('partie ' + j.s + ' ' + JSON.stringify({ s: Math.round((performance.now() - st.t0) / 1000), retards: st.retards, rapide: st.rapide, recul: st.recul, film: p.film.bilan(), rendu: R.rendu[j.s] || 'net', codes: p.codes.length, son: { ...bs, fil: son.fil, taux: cx.sampleRate, latence: Math.round((cx.outputLatency || 0) * 1000), ips: +ips.toFixed(2), per: +per.toFixed(2) }, calcul: +(st.calc / Math.max(1, st.n)).toFixed(2), change })); fini({ change, ms: st.ms });
    }
    function tour(t) {
      if (fin) return clore(); requestAnimationFrame(tour); if (!der) { der = t; garde = t; return; } const dt = t - der; der = t; if (p.pause) { son.taire(true); return; }
      st.ms += Math.min(dt, 100); if (dts.length < 60) { dts.push(dt); if (dts.length === 60) per = dts.slice().sort((a, b) => a - b)[30]; } else if (dt > per * 1.5) st.retards += Math.round(dt / per) - 1;
      const c = boutons(); if (p.pause) { son.taire(true); return; } M._fe_manette2(c.b2 || 0);
      if (c.ret) { son.taire(true); st.recul++; if (recule++ % 4 === 0) { if (p.film.reculer(0)) p.montrer(); } return; } recule = 0;
      let nb; if (Math.abs(per * ips / 1000 - 1) < .02) nb = Math.max(1, Math.round(dt / per)); else { acc += dt * ips / 1000; nb = Math.floor(acc); acc -= nb; } nb = combien(nb, cout, c.vite); son.taire(c.vite && !R.sonVite); son.rapide(c.vite); if (c.vite) st.rapide++;
      const parler = () => son.mettre(M.HEAP16, M._fe_son() >> 1, M._fe_nson()), d0 = performance.now(); for (let i = 0; i < nb; i++) { M._fe_image(c.b, i < nb - 1 ? 1 : 0); parler(); st.n++; } if (nb) { const x = performance.now() - d0; st.calc += x; cout += (Math.min(x / nb, 40) - cout) * .05; }
      if (c.vite) for (let i = 0, max = cout > 5 ? 27 : 11; i < 7 && performance.now() - d0 + cout < max; i++) { M._fe_image(c.b, 0); parler(); st.n++; }
      if (!nb) return; afficher(); p.film.prendre(c.vite ? 0 : performance.now() - d0);
      if (p.attente && t - attendu > 2000) { attendu = t; poserCodes(p); if (!p.attente && p.dire) p.dire('Code allumé'); }
      if (t - garde > 10000) { garde = t; garderPile(p).catch(e => noter('pile ' + e.message)); }
    }
    requestAnimationFrame(tour);
  });
}
export const avertir = f => { if (P) P.dire = f; };
export const pause = v => { if (P) P.pause = v; };
export const quitter = () => { if (P) P.quitter(); };
export const recommencer = () => { if (P) P.reset(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (P) P.pause = true; sauver(); if (contexte()) contexte().suspend(); } else if (contexte()) contexte().resume(); });

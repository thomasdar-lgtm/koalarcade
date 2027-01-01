// Liaison avec le téléphone et parties partagées. Même règles que l'appli Android (Synchro.kt) : tout est chiffré, chaque
// partie a un numéro de version, on n'écrit que si on connaît la dernière, et rien n'est remplacé sans copie de secours.
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, set, remove, runTransaction,  } from 'firebase/database';
import * as AT from './fil.js';
import { accesCode, attendre, chiffrer, chiffrerGros, condense, condenseGros, dechiffrer, dechiffrerGros, deHex, delai, hasard, hex, nouveauCode, noter, octets, texte } from './outils.js';
import * as S from './stock.js';
const URL_BASE = 'https://koalarcade-a7a0a-default-rtdb.europe-west1.firebasedatabase.app';
let db = null, acces = null, fil = null;
export function brancher(essai) { db = getDatabase(initializeApp({ databaseURL: essai || URL_BASE, projectId: 'koalarcade-a7a0a' })); }
const noeud = c => ref(db, 'koalarcade/' + c);
const get = r => new Promise((ok, ko) => { onValue(r, ok, ko, { onlyOnce: true }); });
export async function charger() { const a = await S.reglage('acces'); if (a) acces = { id: a.id, cle: deHex(a.cle), appareil: a.appareil }; return !!acces; }
export const relie = () => !!acces;
export const appareil = () => acces && acces.appareil || 'ton téléphone';

/** Affiche un code et attend que le téléphone réponde. Rend une fonction pour arrêter. */
export function attendreLiaison(montrer, fini) {
  const code = nouveauCode(), a = accesCode(code), n = noeud('tv/' + a.id); montrer(code.slice(0, 4) + '-' + code.slice(4));
  const stop = onValue(n, async s => {
    const v = s.val(); if (!v || !v.m) return;
    try {
      const o = JSON.parse(texte(dechiffrer(a.cle, v.m, a.id))); if (!/^[0-9a-f]{32}$/.test(o.id) || !/^[0-9a-f]{64}$/.test(o.cle)) throw new Error('réponse inattendue');
      stop(); remove(n).catch(() => {}); acces = { id: o.id, cle: deHex(o.cle), appareil: String(o.appareil || '').slice(0, 40) };
      await S.regler('acces', { id: o.id, cle: o.cle, appareil: acces.appareil }); noter('TV reliée'); fini(o.offre || null);
    } catch (e) { noter('liaison refusée : ' + e.message); }
  });
  return () => { stop(); remove(n).catch(() => {}); };
}
/** Prévient dès que le téléphone propose des jeux. */
export function ecouter(offre) {
  if (fil) fil(); if (!acces) return;
  fil = onValue(noeud('sauvegardes/' + acces.id + '/tv'), s => { const v = s.val(); if (typeof v !== 'string') return offre(null); try { offre(JSON.parse(texte(dechiffrer(acces.cle, v, 'tv')))); } catch (e) { noter('offre illisible ' + e.message); } });
}
export async function oublier() { if (fil) fil(); fil = null; acces = null; await S.effacer('divers', 'acces'); for (const k of await S.cles('synchro')) await S.effacer('synchro', k); }

/* ---- parties ---- */
const nomDe = k => hex(condense(acces.cle, octets(k))).slice(0, 24);
export async function empreinte(m) { const n = Object.keys(m).filter(x => m[x] && m[x].length).sort(); if (!n.length) return null; const l = []; for (const x of n) l.push(octets(x + ':' + m[x].length + '\n'), m[x]); return hex(await condenseGros(...l)); }
function fiche(n, o) { const m = JSON.parse(texte(dechiffrer(acces.cle, o.m, n + '|' + o.v + '|' + o.b))); if (nomDe(m.c) !== n) throw new Error('fiche invalide'); return { k: m.c, v: o.v, b: o.b, h: m.h, d: m.d || '', t: m.t || 0 }; }
const chemin = c => noeud('sauvegardes/' + acces.id + '/' + c);
async function distante(k) { const n = nomDe(k), s = await delai(get(chemin('i/' + n)), 6000, 'pas de réponse'); return s.exists() ? fiche(n, s.val()) : null; }
export async function distantes() { if (!acces) return []; const s = await delai(get(chemin('i')), 8000, 'pas de réponse'), o = s.val() || {}, l = []; for (const n in o) { if (l.length % 4 === 3) await attendre(0); try { l.push(fiche(n, o[n])); } catch (e) { /* autre code */ } } return l; }
const partie = async k => (await S.lire('parties', k)) || { m: {}, t: 0 };

/** 'rien', 'a jour', 'recu' ou { conflit } */
export async function recevoir(k) {
  if (!acces) return 'rien'; const la = await distante(k); if (!la) return 'rien';
  const su = await S.lire('synchro', k); if (su && su.v === la.v) return 'a jour';
  const p = await partie(k), ici = await empreinte(p.m); if (ici === la.h) { await S.ecrire('synchro', k, { v: la.v, h: ici }); return 'a jour'; }
  if (ici && !(su && su.h === ici)) return { conflit: la, ici: p.t };
  return remplacer(k, la, p);
}
async function remplacer(k, la, p) {
  const s = await delai(get(chemin('b/' + la.b)), 15000, 'pas de réponse'), z = await AT.demander('ouvrir', await dechiffrerGros(acces.cle, s.val(), la.b)), m = {}; for (const n in z) m[n] = z[n];
  if (await empreinte(m) !== la.h) throw new Error('sauvegarde abîmée');
  if (Object.keys(p.m).length) await S.ecrire('secours', k, p);
  await S.ecrire('parties', k, { m, t: la.t }); await S.effacer('reprises', k); await S.ecrire('synchro', k, { v: la.v, h: la.h }); return 'recu';
}
export async function envoyer(k) {
  if (!acces) return 'rien'; const p = await partie(k), ici = await empreinte(p.m); if (!ici) return 'rien';
  const su = await S.lire('synchro', k); if (su && su.h === ici) return 'a jour';
  const la = await distante(k); if (la && la.v !== (su ? su.v : 0)) { if (la.h === ici) { await S.ecrire('synchro', k, { v: la.v, h: ici }); return 'a jour'; } return { conflit: la, ici: p.t }; }
  return publier(k, p, ici, la);
}
async function publier(k, p, ici, avant) {
  const n = nomDe(k), v = (avant ? avant.v : 0) + 1, b = n + '-' + hex(hasard(6)), m = {}; for (const x of Object.keys(p.m).sort()) if (p.m[x].length) m[x] = p.m[x];
  await delai(set(chemin('b/' + b), await chiffrerGros(acces.cle, await AT.demander('fermer', m), b)), 20000, 'pas de réponse');
  const f = { v, b, m: chiffrer(acces.cle, octets(JSON.stringify({ c: k, h: ici, d: 'TV', t: p.t })), n + '|' + v + '|' + b) };
  const r = await delai(runTransaction(chemin('i/' + n), o => { if ((o ? o.v : 0) !== v - 1 && !(o === null)) return undefined; return f; }, { applyLocally: false }), 15000, 'pas de réponse');
  if (!r.committed) { remove(chemin('b/' + b)).catch(() => {}); return { conflit: await distante(k), ici: p.t }; }
  await S.ecrire('synchro', k, { v, h: ici }); if (avant) remove(chemin('b/' + avant.b)).catch(() => {}); return 'envoye';
}
export async function trancher(k, garderIci) { const la = await distante(k), p = await partie(k); if (!garderIci) return la ? remplacer(k, la, p) : 'rien'; return publier(k, p, await empreinte(p.m), la); }
/** Envoie ce qui ne l'a pas encore été. */
export async function envoyerTout() { if (!acces) return; for (const k of await S.cles('parties')) { try { const r = await envoyer(k); if (r === 'envoye') noter('partie envoyée ' + k); } catch (e) { noter('envoi ' + k + ' : ' + e.message); return; } } }

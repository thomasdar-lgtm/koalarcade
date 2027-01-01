// La TV vient chercher les jeux sur le téléphone, par le Wi-Fi de la maison. Le téléphone donne une adresse et un jeton, chiffrés.
import { attendre, noter } from './outils.js';
import * as S from './stock.js';
import * as D from './roms.js';
let enCours = false;
async function demander(u, ms, signal) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); if (signal) signal.push(() => c.abort()); try { const r = await fetch(u, { signal: c.signal, cache: 'no-store' }); if (!r.ok) throw new Error('réponse ' + r.status); return r; } finally { clearTimeout(t); } }
export const actif = () => enCours;
const bonne = async (b, taille) => { const s = b.stream().pipeThrough(new DecompressionStream('gzip')).getReader(); let n = 0; for (;;) { const { done, value } = await s.read(); if (done) break; n += value.length; } return !taille || n === taille; };

export async function recevoir(offre, avance) {
  if (enCours) return null; enCours = true; const bilan = { neufs: 0, total: 0, echecs: 0, refuses: 0, plein: false, images: [] };
  try {
    let base = null, erreur = '';
    for (const u of offre.u || []) { if (!/^http:\/\/\d+\.\d+\.\d+\.\d+:\d+$/.test(u)) continue; try { await demander(u + '/' + offre.j + '/bonjour', 5000); base = u + '/' + offre.j; break; } catch (e) { erreur = e.name === 'AbortError' ? 'pas de réponse' : e.message; } }
    if (!base) throw new Error('Le téléphone ne répond pas (' + erreur + ')');
    const liste = (await (await demander(base + '/liste', 20000)).json()).jeux, exclus = new Set(await S.reglage('exclus', [])), avant = new Map((await S.tout('jeux')).map(j => [j.k, j])), roms = new Set(await D.cles()), images = new Set(await S.cles('pochettes'));
    bilan.total = liste.length; let faits = 0;
    const point = (t, fin) => { avance({ faits, total: liste.length, titre: t }); fetch(base + '/point?f=' + faits + '&n=' + liste.length + '&e=' + (bilan.echecs + (bilan.plein ? 1 : 0)) + (fin ? '&fin=1&neufs=' + bilan.neufs + (bilan.plein ? '&plein=1' : '') : '') + '&t=' + encodeURIComponent(t || ''), { cache: 'no-store' }).catch(() => {}); };
    noter('réception : ' + liste.length + ' jeux proposés, ' + roms.size + ' déjà là');
    for (const j of liste) {
      if (!/^[0-9A-Za-z]{1,40}$/.test(j.k)) continue;
      if (exclus.has(j.k)) { bilan.refuses++; faits++; continue; }
      const la = avant.get(j.k) || {}, f = { k: j.k, t: j.t, s: j.s, n: j.n || '', v: !!j.v, p: Math.max(j.p || 0, la.p || 0), ajout: la.ajout || Date.now(), o: j.o }; point(j.t);
      if (!roms.has(j.k) && !bilan.plein) {
        for (let essai = 0; essai < 3; essai++) try {
          if (D.vrai()) await D.prendre(j.k, base + '/jeu/' + j.k, j.o);
          else { const b = await (await demander(base + '/jeu/' + j.k, 180000)).blob(); if (!b.size || !(await bonne(b))) throw new Error('copie incomplète'); await S.ecrire('roms', j.k, b); }
          roms.add(j.k); bilan.neufs++; break;
        } catch (e) { if (S.plein(e)) { bilan.plein = true; noter('mémoire pleine à ' + j.t); break; } noter('jeu ' + j.t + ' : ' + e.message); if (essai === 2) bilan.echecs++; else await attendre(1500); }
      }
      if (roms.has(j.k)) {
        if (f.n && (!images.has(j.k) || la.n !== f.n) && !bilan.plein) try { const b = await (await demander(base + '/pochette/' + j.k, 40000)).blob(); if (b.size) { await S.ecrire('pochettes', j.k, b); await S.effacer('divers', 'boite:' + j.k); bilan.images.push(j.k); } } catch (e) { if (!S.plein(e)) f.n = la.n || ''; noter('pochette ' + j.t + ' : ' + e.message); }
        await S.ecrire('jeux', j.k, f);
      }
      faits++;
    }
    point('', true); noter('réception finie ' + JSON.stringify({ ...bilan, images: bilan.images.length })); return bilan;
  } finally { enCours = false; }
}
export async function retirer(k) { await D.retirer(k); await S.effacer('pochettes', k); await S.effacer('divers', 'boite:' + k); await S.effacer('jeux', k); const e = await S.reglage('exclus', []); if (!e.includes(k)) await S.regler('exclus', [...e, k]); }

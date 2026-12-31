// Où sont les jeux : dans le stockage de la TV, par le service. Hors TV, ou si le service manque, dans la base de la page (150 Mo sur LG).
import { delai, noter } from './outils.js';
import * as S from './stock.js';
let base = null, pont = null;
function appeler() {
  return new Promise((ok, ko) => {
    if (!window.PalmServiceBridge) return ko(new Error('pas de service ici')); try { if (pont) pont.cancel(); } catch (e) { /* rien */ }
    pont = new window.PalmServiceBridge(); pont.onservicecallback = m => { let r; try { r = JSON.parse(m); } catch (e) { return ko(e); } if (r.returnValue === false || !r.port) return ko(new Error(r.errorText || 'service muet')); ok(r); };
    pont.call('luna://com.koala.arcade.service/ouvrir', JSON.stringify({ subscribe: true }));
  });
}
async function brancher() { const r = await delai(appeler(), 12000, 'service muet'); if (!r.dossier) throw new Error('aucun dossier : ' + JSON.stringify(r.essais)); base = 'http://127.0.0.1:' + r.port + '/' + r.jeton + '/'; return r; }
async function dem(c, o) { try { return await fetch(base + c, { cache: 'no-store', ...o }); } catch (e) { await brancher(); return fetch(base + c, { cache: 'no-store', ...o }); } } // le service a pu redémarrer
const json = async (c, o) => (await dem(c, o)).json();
export const vrai = () => !!base;
export async function ouvrir(avance) {
  try { const r = await brancher(), l = await json('liste'); noter('stockage : ' + r.dossier + ', ' + Math.round(r.libre / 1048576) + ' Mo libres, ' + l.jeux.length + ' jeux ; ' + r.essais.map(e => e.d + (e.ok ? ' ok' : ' ' + e.e)).join(', ')); } catch (e) { base = null; noter('stockage de la page seulement : ' + e.message); return; }
  // jeux reçus par la première version : on les déplace, sans rien renvoyer
  const vieux = await S.cles('roms'); if (!vieux.length) return; const la = new Set((await json('liste')).jeux); let n = 0;
  for (const k of vieux) { avance(++n, vieux.length); try { if (!la.has(k)) { const b = await S.lire('roms', k), r = await json('deposer?k=' + k, { method: 'POST', body: await b.arrayBuffer() }); if (!r.ok) throw new Error(r.e); } await S.effacer('roms', k); } catch (e) { noter('déplacement ' + k + ' : ' + e.message); } }
  noter('jeux déplacés : ' + n + ', restent ' + (await S.cles('roms')).length);
}
export const cles = async () => { const p = await S.cles('roms'); return base ? [...new Set([...(await json('liste')).jeux, ...p])] : p; };
export async function lire(k) {
  if (base) { const r = await dem('rom?k=' + k); if (r.ok) return r.arrayBuffer(); }
  const b = await S.lire('roms', k); return b ? new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : null;
}
/** Le service va chercher le jeu lui-même sur le téléphone. Rend vrai, ou lève une erreur (« plein » si la place manque). */
export async function prendre(k, u, taille) { const r = await json('prendre?k=' + k + '&t=' + (taille || 0) + '&u=' + encodeURIComponent(u), { method: 'POST' }); if (r.ok) return true; const e = new Error(r.e); if (r.plein) e.name = 'QuotaExceededError'; throw e; }
export async function retirer(k) { if (base) await json('retirer?k=' + k, { method: 'POST' }); await S.effacer('roms', k); }

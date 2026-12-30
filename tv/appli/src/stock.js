// Tout ce que la TV garde : jeux (compressés), pochettes, parties, réglages. Une base par appli, dans la mémoire de la TV.
import { noter } from './outils.js';
let base = null;
const TABLES = ['jeux', 'roms', 'pochettes', 'parties', 'reprises', 'synchro', 'secours', 'divers'];
export function ouvrir() {
  return new Promise((ok, ko) => { const r = indexedDB.open('koalarcade', 1); r.onupgradeneeded = () => TABLES.forEach(t => r.result.createObjectStore(t)); r.onsuccess = () => { base = r.result; ok(); }; r.onerror = () => ko(r.error); });
}
const op = (t, mode, f) => new Promise((ok, ko) => { const x = base.transaction(t, mode), r = f(x.objectStore(t)); x.oncomplete = () => ok(r && r.result); x.onabort = x.onerror = () => ko(x.error || new Error('écriture refusée')); });
export const lire = (t, k) => op(t, 'readonly', s => s.get(k));
export const tout = t => op(t, 'readonly', s => s.getAll());
export const cles = t => op(t, 'readonly', s => s.getAllKeys());
export const ecrire = (t, k, v) => op(t, 'readwrite', s => s.put(v, k));
export const effacer = (t, k) => op(t, 'readwrite', s => s.delete(k));
export const reglage = (k, defaut) => lire('divers', k).then(v => v === undefined ? defaut : v);
export const regler = (k, v) => ecrire('divers', k, v);
export async function place() {
  try { const garde = navigator.storage.persist ? await navigator.storage.persist() : '?', e = await navigator.storage.estimate(); noter('place : ' + Math.round(e.usage / 1048576) + ' Mo sur ' + Math.round(e.quota / 1048576) + ', protégé ' + garde + ', sûr ' + window.isSecureContext); return e.quota - e.usage; } catch (e) { noter('place inconnue ' + e.message); return Infinity; }
}
export const plein = e => e && (e.name === 'QuotaExceededError' || /quota/i.test(e.message || ''));

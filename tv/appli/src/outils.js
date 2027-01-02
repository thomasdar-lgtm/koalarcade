import { sha256 } from '@noble/hashes/sha2.js';
import { pbkdf2 } from '@noble/hashes/pbkdf2.js';
import { gcm } from '@noble/ciphers/aes.js';
export const VERSION = '1.4.0';
export const $ = i => document.getElementById(i);
const T = new TextEncoder(), D = new TextDecoder();
export const octets = s => T.encode(s);
export const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
export const deHex = s => Uint8Array.from(s.match(/../g).map(x => parseInt(x, 16)));
export const hasard = n => crypto.getRandomValues(new Uint8Array(n));
export const joindre = (...l) => { const r = new Uint8Array(l.reduce((a, b) => a + b.length, 0)); let i = 0; for (const b of l) { r.set(b, i); i += b.length; } return r; };
export const condense = (...l) => sha256(joindre(...l));
const versB64 = b => { let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); };
const deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
// Même format que le téléphone : base64(vecteur de 12 octets + texte chiffré + sceau), lié à « lien »
export const chiffrer = (cle, d, lien) => { const iv = hasard(12); return versB64(joindre(iv, gcm(cle, iv, octets(lien)).encrypt(d))); };
export const dechiffrer = (cle, t, lien) => { const d = deB64(t); return gcm(cle, d.subarray(0, 12), octets(lien)).decrypt(d.subarray(12)); };
// Les mêmes, confiés au navigateur pour les grosses données : ils ne bloquent pas l'affichage
const fin = globalThis.crypto && crypto.subtle;
export async function condenseGros(...l) { const d = joindre(...l); return fin ? new Uint8Array(await fin.digest('SHA-256', d)) : sha256(d); }
const clef = (c, u) => fin.importKey('raw', c, 'AES-GCM', false, [u]);
export async function chiffrerGros(cle, d, lien) { if (!fin) return chiffrer(cle, d, lien); const iv = hasard(12); return versB64(joindre(iv, new Uint8Array(await fin.encrypt({ name: 'AES-GCM', iv, additionalData: octets(lien) }, await clef(cle, 'encrypt'), d)))); }
export async function dechiffrerGros(cle, t, lien) { if (!fin) return dechiffrer(cle, t, lien); const d = deB64(t); return new Uint8Array(await fin.decrypt({ name: 'AES-GCM', iv: d.subarray(0, 12), additionalData: octets(lien) }, await clef(cle, 'decrypt'), d.subarray(12))); }
export const texte = b => D.decode(b);
const LETTRES = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
/** Code de liaison affiché sur la TV : huit caractères, valable tant que l'écran est ouvert. */
export function nouveauCode() { let c = ''; while (c.length < 8) { const x = hasard(1)[0]; if (x < 248) c += LETTRES[x % 31]; } return c; }
export function accesCode(c) { const d = pbkdf2(sha256, octets(c), octets('koalarcade-tv-1'), { c: 20000, dkLen: 48 }); return { id: hex(d.subarray(0, 16)), cle: d.subarray(16, 48) }; }
/* journal envoyé pour comprendre un souci sur la TV : jamais de clé ni de code dedans */
const lignes = [], id = 'arc' + Date.now().toString(36); let fil = 0;
export function noter(t) {
  lignes.push(new Date().toTimeString().slice(0, 8) + ' ' + t); if (lignes.length > 150) lignes.shift(); clearTimeout(fil);
  fil = setTimeout(() => { try { const x = new XMLHttpRequest(); x.open('POST', 'https://koalatv-dae7b-default-rtdb.europe-west1.firebasedatabase.app/h/dbgkoalatv/' + id + '.json?x-http-method-override=PUT', true); x.setRequestHeader('Content-Type', 'text/plain'); x.send(JSON.stringify({ v: 'koalarcade-tv ' + VERSION, ua: navigator.userAgent, at: Date.now(), l: lignes })); } catch (e) { /* hors ligne */ } }, 1500);
}
window.onerror = (m, f, l, c) => noter('ERREUR ' + m + ' ' + l + ':' + c);
window.addEventListener('unhandledrejection', e => noter('REJET ' + (e.reason && (e.reason.stack || e.reason.message) || e.reason)));
export const attendre = ms => new Promise(r => setTimeout(r, ms));
export const delai = (p, ms, quoi) => Promise.race([p, new Promise((_, ko) => setTimeout(() => ko(new Error(quoi || 'délai dépassé')), ms))]);

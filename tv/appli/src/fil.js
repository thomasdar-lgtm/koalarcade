// Parle au fil séparé (atelier.js, livré sous forme de texte : une appli LG est un fichier local). S'il est refusé, la page fait le travail.
import CODE from './atelier.gen.txt';
import { unzipSync, zipSync } from 'fflate';
import { noter } from './outils.js';
let w = null, n = 0, mort = false; const att = new Map();
function ouvrir() {
  if (w || mort) return; try {
    const u = URL.createObjectURL(new Blob([CODE], { type: 'text/javascript' })); w = new Worker(u);
    w.onmessage = v => { const p = att.get(v.data.n); if (!p) return; att.delete(v.data.n); if (v.data.e) p.ko(new Error(v.data.e)); else p.ok(v.data.r); };
    w.onerror = e => { e.preventDefault(); tuer(e.message || 'refusé'); };
  } catch (e) { tuer(e.message); }
}
function tuer(m) { mort = true; w = null; noter('fil séparé perdu : ' + m); att.forEach(p => p.ko(new Error('fil perdu'))); att.clear(); }
export const actif = () => !!w;
const ici = { fermer: m => zipSync(m, { level: 6 }), ouvrir: d => unzipSync(d) };
export async function demander(q, d) {
  ouvrir(); if (w) { try { return await new Promise((ok, ko) => { att.set(++n, { ok, ko }); w.postMessage({ n, q, d }); }); } catch (e) { if (!mort || !ici[q]) throw e; } } if (!ici[q]) throw new Error('pas de fil séparé'); return ici[q](d);
}

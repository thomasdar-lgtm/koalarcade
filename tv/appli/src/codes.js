// Codes de triche : mêmes fichiers et mêmes règles que l'appli Android (Codes.kt).
const cache = {}, PRISES = ['gb', 'gbc', 'gba', 'nes', 'snes'];
export const prise = s => PRISES.includes(s);
function charger(s) {
  return cache[s] || (cache[s] = new Promise((ok, ko) => { const e = document.createElement('script'); e.src = 'codes/' + s + '.js'; e.onload = ok; e.onerror = () => { delete cache[s]; ko(new Error('codes absents')); }; document.head.appendChild(e); }).then(async () => {
    const b = Uint8Array.from(atob(window['codes_' + s]), c => c.charCodeAt(0)); delete window['codes_' + s]; return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
  }));
}
export function cle(nom) {
  let n = nom.slice(nom.indexOf('|') + 1).replace(/\s*[([].*/, ''); const m = /^(.*?), (The|A|An|Les?|La|Der|Die|Das)\b(.*)$/.exec(n); if (m) n = m[1] + m[3];
  n = n.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase(); return n.replace(/^(the|les?|la) /, '').replace(/[^a-z0-9]+/g, '');
}
const REG = [['France', 'France'], ['Europe', 'Europe'], ['UK', 'Europe'], ['Australia', 'Europe'], ['World', 'Monde'], ['USA', 'USA'], ['(G)', 'Allemagne'], ['Germany', 'Allemagne'], ['Italy', 'Italie'], ['Spain', 'Espagne'], ['Japan', 'Japon'], ['Korea', 'Corée']];
export function version(nom) {
  const b = (nom.match(/\([^)]*\)/g) || []).join(' '), e = b.includes('USA') ? 'USA' : (REG.find(r => b.includes(r[0])) || [])[1]; if (!e) return '';
  const m = /\(Rev (\w+)\)|[ (]v1?\.?([1-9])\b/i.exec(b); return m ? e + ', révision ' + (m[1] || m[2]) : e;
}
let T = null; const crc = (d, a) => { if (!T) { T = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? c >>> 1 ^ 0xEDB88320 : c >>> 1; T[i] = c; } } let c = -1; for (let i = a; i < d.length; i++) c = T[(c ^ d[i]) & 255] ^ c >>> 8; return 'C' + ((c ^ -1) >>> 0).toString(16).toUpperCase().padStart(8, '0'); };
const bloc = (l, k) => { const a = l.indexOf('=' + k); if (a < 0) return []; let b = a + 1; while (b < l.length && l[b][0] !== '=') b++; return l.slice(a + 1, b); };
function decouper(lignes, v0) {
  const r = []; let v = '', groupe = '', avant = '', attente = '', l = []; const clore = () => { if (l.length) r.push({ version: v, sure: !!v && v === v0, codes: l }); l = []; };
  for (const x of lignes) { const s = x.slice(1); if (x[0] === '#' && !x.includes('\t')) { clore(); v = s; avant = attente = groupe = ''; } else if (x[0] === '*') groupe = s || 'Général'; else if (x[0] === '!') avant = s; else if (x[0] === '@') attente = s; else if (x[0] !== '&') { const t = x.split('\t'); if (t.length > 1) l.push({ nom: t[0], code: t[1], avant, attente, groupe }); } }
  clore(); return r;
}
/** Codes connus pour un jeu : d est le contenu du jeu, noms les titres possibles si son empreinte est inconnue. */
export async function pour(s, d, noms) {
  const B = await charger(s), fr = B.fr.split('\n'), blocs = B.blocs.split('\n'), saut = s === 'nes' ? 16 : s === 'snes' && d.length % 1024 === 512 ? 512 : 0, voulus = [crc(d, 0)]; if (saut) voulus.push(crc(d, saut));
  const n = B.noms.split('\n').find(x => voulus.includes(x.slice(0, 9))), exact = n ? n.slice(9) : null; let marque = s === 'gba' ? String.fromCharCode(...d.subarray(0xAC, 0xB0)) : ''; if (!/^[A-Z0-9]{4}$/.test(marque)) marque = '';
  const cles = [...new Set((exact ? [exact] : noms).map(cle).filter(x => x))], v = exact ? version(exact) : null, som = new Set(blocs.filter(x => x[0] === '=').map(x => x.slice(1))); let sections = [], autres = [];
  const sp = [...(marque ? ['*' + marque] : []), ...cles].find(k => fr.includes('=' + k)); if (sp) { const l = bloc(fr, sp); autres = l.filter(x => x[0] === '&').map(x => x.slice(1)); sections = decouper(l, v); }
  const base = cles.find(k => som.has(k)), suite = marque && sp === '*' + marque ? autres : [...(base ? [base] : []), ...autres];
  for (const k of new Set(suite)) if (som.has(k)) sections.push(...decouper(bloc(blocs, k), v));
  const vus = new Set(); return { exact, marque, sections: sections.map(x => ({ ...x, codes: x.codes.filter(c => !vus.has(c.code) && vus.add(c.code)) })).filter(x => x.codes.length).sort((a, b) => (a.sure ? 0 : 1) - (b.sure ? 0 : 1)) };
}
const contient = (m, mots) => { const o = mots.split(' ').flatMap(w => { const v = parseInt(w, 16); return [0, 1, 2, 3].map(i => v >>> 8 * i & 255); }); for (let i = 0; i <= m.length - o.length; i++) { let k = 0; while (k < o.length && m[i + k] === o[k]) k++; if (k === o.length) return true; } return false; };
/** Codes à donner au moteur, dans l'ordre. Certains attendent que la mémoire du jeu contienne une valeur. */
export function aPoser(s, codes, memoire) {
  let m = null; const pret = {}, ok = c => !c.attente || (pret[c.attente] ??= contient(m ||= memoire(), c.attente)), oui = codes.filter(ok), l = [...new Set([...codes.map(c => c.avant).filter(x => x), ...oui.map(c => c.code)])];
  return { liste: s === 'gb' || s === 'gbc' ? [...new Set(l.flatMap(x => x.split('+')))] : l, attente: oui.length < codes.length };
}

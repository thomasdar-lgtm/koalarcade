// Faux téléphone : même protocole que Tele.kt
import http from 'http'; import fs from 'fs'; import zlib from 'zlib'; import crypto from 'crypto'; import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const FS = require('firebase-server'); new FS(5055, '127.0.0.1', {}); const fb = require('firebase/app'); require('firebase/database'); const db = fb.initializeApp({ databaseURL: 'http://127.0.0.1:5055?ns=koala' }).database();
const J = [['gba', 'Varooom 3D', 'gba.gba', 'AAAA0001'], ['gbc', 'µCity', 'gbc.gbc', 'AAAA0002'], ['gb', 'Tobu Tobu Girl', 'gb.gb', 'AAAA0003'], ['nes', 'Nova the Squirrel', 'nes.nes', 'AAAA0004'], ['md', "Dragon's Castle", 'md.md', 'AAAA0005'], ['snes', 'Dizworld', 'snes.sfc', 'AAAA0006'], ['sms', 'Koala SMS', 'sms.sms', 'AAAA0007']];
const jeton = crypto.randomBytes(16).toString('hex'), cle = crypto.createHash('sha256').update('essai').digest(), id = crypto.randomBytes(16).toString('hex'); let coupe = 1; const journal = [];
const chiffrer = (k, t, lien) => { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', k, iv); c.setAAD(Buffer.from(lien)); return Buffer.concat([iv, c.update(t), c.final(), c.getAuthTag()]).toString('base64'); };
http.createServer((q, r) => { const u = new URL(q.url, 'http://x'), p = u.pathname.split('/'); r.setHeader('Access-Control-Allow-Origin', '*'); if (p[1] !== jeton) { r.statusCode = 404; return r.end(); }
  if (p[2] === 'bonjour') return r.end('koalarcade'); if (p[2] === 'liste') return r.end(JSON.stringify({ jeux: J.map(([s, t, f, k]) => ({ k, t, s, o: fs.statSync('/home/claude/coeurs/jeux/' + f).size, n: s === 'sms' ? '' : 'image', v: s === 'gbc', p: 0 })) }));
  if (p[2] === 'point') { journal.push(u.search); return r.end('ok'); }
  const j = J.find(x => x[3] === p[3]); if (!j) { r.statusCode = 404; return r.end(); }
  if (p[2] === 'jeu') { const g = zlib.gzipSync(fs.readFileSync('/home/claude/coeurs/jeux/' + j[2])); if (j[0] === 'nes' && coupe) { coupe = 0; return r.end(g.subarray(0, g.length / 2)); } return r.end(g); }
  if (p[2] === 'pochette') { r.setHeader('Content-Type', 'image/png'); return r.end(fs.readFileSync('/home/claude/tv3d/app/demo/' + j[0] + '.png')); } r.end(); }).listen(5066, '127.0.0.1');
const offre = () => ({ u: ['http://10.255.255.1:9', 'http://127.0.0.1:5066'], j: jeton, t: Date.now() });
http.createServer(async (q, r) => { const u = new URL(q.url, 'http://x'); try {
  if (u.pathname === '/relier') { const d = crypto.pbkdf2Sync(u.searchParams.get('c').replace('-', ''), 'koalarcade-tv-1', 20000, 48, 'sha256'), i = d.subarray(0, 16).toString('hex'); await db.ref('koalarcade/tv/' + i).set({ m: chiffrer(d.subarray(16), JSON.stringify({ id, cle: cle.toString('hex'), appareil: 'Galaxy S25', offre: offre() }), i) }); }
  if (u.pathname === '/offre') await db.ref('koalarcade/sauvegardes/' + id + '/tv').set(chiffrer(cle, JSON.stringify(offre()), 'tv'));
  if (u.pathname === '/journal') return r.end(JSON.stringify(journal)); if (u.pathname === '/base') return r.end(JSON.stringify((await db.ref('koalarcade').once('value')).val())); if (u.pathname === '/cle') return r.end(JSON.stringify({ id, cle: cle.toString('hex') })); r.end('ok'); } catch (e) { r.end('KO ' + e.stack); } }).listen(5067, '127.0.0.1'); console.log('prêt');

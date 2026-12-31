/* Koalarcade Rétro : garde les jeux dans le vrai stockage de la TV (une page web n'a droit qu'à 150 Mo).
   La page demande l'adresse par luna, puis parle au service en HTTP, sur la TV elle-même et avec un jeton. */
var Service = require('webos-service'), http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
var service = new Service('com.koala.arcade.service'), jeton = crypto.randomBytes(16).toString('hex'), dossier = null, essais = [], port = 0, attente = [], garde = null;
var LIEUX = process.env.KOALA_LIEUX ? process.env.KOALA_LIEUX.split(':') : ['/media/internal', '/media/developer/temp', '/media/cryptofs/apps/usr/palm', __dirname, '/tmp'];
var MAX = 80 * 1048576, RESERVE = 200 * 1048576;

function libre(d) { try { var s = fs.statfsSync(d); return s.bavail * s.bsize; } catch (e) { return -1; } }
function choisir() {
  // d'abord l'endroit où des jeux sont déjà rangés, sinon le premier où l'on peut vraiment écrire
  LIEUX.forEach(function (l) {
    var d = path.join(l, 'koalarcade'), t = path.join(d, 'essai.tmp');
    try { try { fs.mkdirSync(d); } catch (x) { if (x.code !== 'EEXIST') throw x; } /* jamais « recursive » : Node peut y boucler sans fin sur un dossier interdit */ fs.writeFileSync(t, 'ok'); if (fs.readFileSync(t, 'utf8') !== 'ok') throw new Error('relecture'); fs.unlinkSync(t); var n = fs.readdirSync(d).filter(function (f) { return /\.rom$/.test(f); }).length; essais.push({ d: d, ok: true, n: n, libre: libre(d) }); } catch (e) { essais.push({ d: d, ok: false, e: e.code || e.message }); }
  });
  var bons = essais.filter(function (e) { return e.ok; }); dossier = (bons.filter(function (e) { return e.n; })[0] || bons[0] || {}).d || null;
  if (dossier) fs.readdirSync(dossier).forEach(function (f) { if (/\.tmp$/.test(f)) try { fs.unlinkSync(path.join(dossier, f)); } catch (e) { /* déjà parti */ } });
}
choisir();
function fichier(k) { return /^[0-9A-Za-z]{1,40}$/.test(k || '') ? path.join(dossier, k + '.rom') : null; }

/** Écrit un flux gzip, décompressé, à côté puis à sa place : une coupure ne laisse jamais un jeu abîmé. */
function ranger(k, flux, taille, fini) {
  var but = fichier(k), tmp = but + '.' + crypto.randomBytes(4).toString('hex') + '.tmp', n = 0, clos = false, z = zlib.createGunzip(), s;
  function fin(e) { if (clos) return; clos = true; if (e) { flux.unpipe(z); z.destroy(); s.destroy(); fs.unlink(tmp, function () { fini(e); }); return; } fs.rename(tmp, but, function (x) { fini(x, n); }); }
  if (libre(dossier) >= 0 && libre(dossier) < RESERVE + (taille || 0)) { flux.resume(); return fini(new Error('PLEIN')); }
  s = fs.createWriteStream(tmp); z.on('data', function (d) { n += d.length; if (n > MAX) fin(new Error('trop gros')); }); z.on('error', function () { fin(new Error('copie incomplète')); }); s.on('error', function (e) { fin(new Error(e.code === 'ENOSPC' || e.code === 'EDQUOT' ? 'PLEIN' : e.code || e.message)); });
  flux.on('aborted', function () { fin(new Error('coupure')); }); flux.on('error', function (e) { fin(e); });
  s.on('finish', function () { if (!n) return fin(new Error('fichier vide')); fin(null); }); flux.pipe(z).pipe(s);
}
function prendre(k, u, taille, fini) {
  var dit = false, ok = function (e, n) { if (!dit) { dit = true; fini(e, n); } };
  if (!/^http:\/\/\d+\.\d+\.\d+\.\d+:\d+\/[0-9a-f]{32}\/jeu\/[0-9A-Za-z]+$/.test(u)) return ok(new Error('adresse refusée'));
  var r = http.get(u, function (rep) { if (rep.statusCode !== 200) { var x = ''; rep.setEncoding('utf8'); rep.on('data', function (d) { if (x.length < 300) x += d; }); rep.on('end', function () { ok(new Error('réponse ' + rep.statusCode + ' ' + x.slice(0, 300))); }); return; } ranger(k, rep, taille, ok); });
  r.setTimeout(120000, function () { r.destroy(new Error('trop lent')); }); r.on('error', function (e) { ok(new Error(e.code || e.message)); });
}
var serveur = http.createServer(function (q, r) {
  var u = new URL(q.url, 'http://tv'), c = u.pathname.split('/'), p = u.searchParams, k = p.get('k');
  r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Private-Network', 'true'); r.setHeader('Cache-Control', 'no-store');
  function dire(o, code) { r.statusCode = code || 200; r.setHeader('Content-Type', 'application/json'); r.end(JSON.stringify(o)); }
  function bilan(e, n) { dire(e ? { ok: false, e: e.message, plein: e.message === 'PLEIN' } : { ok: true, taille: n }); }
  if (q.method === 'OPTIONS') { r.setHeader('Access-Control-Allow-Headers', '*'); return r.end(); }
  if (c[1] !== jeton || !dossier) return dire({ ok: false, e: 'non' }, 404);
  if (c[2] === 'liste') return fs.readdir(dossier, function (e, l) { dire({ ok: !e, jeux: (l || []).filter(function (f) { return /\.rom$/.test(f); }).map(function (f) { return f.slice(0, -4); }), libre: libre(dossier) }); });
  if (!fichier(k)) return dire({ ok: false, e: 'clé' }, 400);
  if (c[2] === 'rom') { var f = fs.createReadStream(fichier(k)); f.on('open', function (h) { r.setHeader('Content-Type', 'application/octet-stream'); r.setHeader('Content-Length', fs.fstatSync(h).size); f.pipe(r); }); f.on('error', function () { if (!r.headersSent) dire({ ok: false, e: 'absent' }, 404); else r.destroy(); }); return; }
  if (q.method !== 'POST') return dire({ ok: false, e: 'non' }, 405);
  if (c[2] === 'prendre') return prendre(k, p.get('u') || '', +p.get('t') || 0, bilan);
  if (c[2] === 'deposer') return ranger(k, q, +p.get('t') || 0, bilan);
  if (c[2] === 'retirer') return fs.unlink(fichier(k), function (e) { bilan(e && e.code !== 'ENOENT' ? e : null, 0); });
  dire({ ok: false, e: 'non' }, 404);
});
serveur.keepAliveTimeout = 30000; serveur.requestTimeout = 0;
serveur.listen(0, '127.0.0.1', function () { port = serveur.address().port; attente.splice(0).forEach(function (f) { f(); }); });

/* Tant que la page est abonnée, la TV garde le service en vie. */
service.register('ouvrir', function (m) {
  function rep() { try { service.activityManager.create('koalarcade', function (a) { garde = a; }); } catch (e) { /* facultatif */ } m.respond({ returnValue: true, subscribed: !!m.isSubscription, port: port, jeton: jeton, dossier: dossier, essais: essais, libre: dossier ? libre(dossier) : 0 }); }
  if (port) rep(); else attente.push(rep);
}, function () { if (garde) { try { service.activityManager.complete(garde); } catch (e) { /* déjà close */ } garde = null; } });

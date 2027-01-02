const CACHE_VERSION = 'koalarcade-2.30.2';
const ASSETS = ['./', './index.html', './flipper.js', './flipper2.js', './flipper-pro/planck.min.js', './flipper-pro/moteur.js', './flipper-pro/affichage.js', './img/vp7/L1.webp', './img/vp7/L1t.webp', './img/vp7/L2.webp', './img/vp7/L3.webp', './img/vp7/L4.webp', './img/vp7/base.webp', './img/vp7/flip0.webp', './img/vp7/flip1.webp', './img/vp7/flip2.webp', './img/vp7/flip3.webp', './img/vp7/haut.png', './img/vp7/on.webp', './img/vp7/tg.webp', './img/fj/grand.webp', './img/fj/base.webp', './img/fj/on.webp', './img/fj/ramp.webp', './img/fj/sprites.webp', './img/fj/depth.png', './img/fj/depth_open.png', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-192.png', './icon-maskable-512.png', './apple-touch-icon.png', './logo.webp', './img/retro.webp', './img/r3d/mur.webp', './img/r3d/planche.webp', './img/r3d/ombre.webp', './img/r3d/contact.webp', './img/r3d/lum.webp', './retro3d.js', './img/r3d/gba_pose.webp', './img/r3d/gba_socle.webp', './img/r3d/gbc_pose.webp', './img/r3d/gbc_socle.webp', './img/r3d/gb_pose.webp', './img/r3d/gb_socle.webp', './img/r3d/lancement.mp3', './img/r3d/laiton.webp', './img/r3d/cart.webp', './img/r3d/fente_gb.webp', './img/r3d/fente_gbc.webp', './img/r3d/fente_gba.webp', './img/r3d/contact_nes.webp', './img/r3d/lum_nes.webp', './img/r3d/contact_snes.webp', './img/r3d/lum_snes.webp', './img/r3d/cart_nes.webp', './img/r3d/cart_snes.webp', './img/r3d/fente_nes.webp', './img/r3d/fente_snes.webp', './img/r3d/cart_md.webp', './img/r3d/cart_sms.webp', './img/r3d/fente_md.webp', './img/r3d/fente_sms.webp', './img/r3d/fente_3ds.webp', './img/r3d/fente_nds.webp', './img/r3d/fente_psp.webp', './img/serpents.svg', './img/pictionary.webp', './img/scrabble.webp', './img/billard.webp', './img/backgammon.webp', './img/mastermind.svg', './img/fleches.webp', './img/drapeaux.webp', './img/boggle.webp', './img/rushhour.webp', './img/sokoban.webp', './img/tubes.webp', './img/blocks.webp', './img/flipper.webp', './img/minigolf.webp', './img/stack.webp', './img/run.webp', './img/koala-av.svg', './img/airhockey.webp', './img/chevaux.webp', './img/echecs.webp', './img/othello.webp', './img/petitbac.webp', './img/anagrammes.webp', './img/compte.webp', './img/motlong.webp', './img/picross.webp', './img/mahjong.webp', './img/bulles.webp', './img/bijoux.webp', './img/fruits.webp', './img/invaders.webp', './img/koalaman.webp', './img/jump.webp', './img/crossy.webp', './img/motus.webp', './img/couleurs.webp', './img/yams.webp', './img/croises.webp', './img/taquin.webp', './img/motsmeles.webp', './img/pong.webp', './img/quiz.webp', './img/solitaire.webp', './img/dames.webp', './img/tetris.webp', './mots.js', './dico.js', './quiz.js', './croises.js', './firebase-config.js', './lib/firebase-app.js', './lib/firebase-database.js',
  './img/snake.webp', './img/2048.webp', './img/mot.webp', './img/p4.webp', './img/duel.webp', './img/morpion.webp', './img/memory.webp', './img/bataille.webp', './img/sudoku.webp', './img/flappy.webp', './img/pendu.webp', './img/demineur.webp', './img/briques.webp',
  './fonts/raleway-500.woff2', './fonts/raleway-700.woff2', './fonts/raleway-800.woff2', './fonts/raleway-900.woff2'];

const FILMS = 'koalarcade-films'; // cinématiques rétro : lourdes et jamais modifiées sous le même nom, gardées d'une version à l'autre

// Pas d'activation automatique : la nouvelle version attend le bouton « Installer »
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_VERSION).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION && k !== FILMS).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(/_film\d+\.bin$/.test(e.request.url) ? FILMS : CACHE_VERSION).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});

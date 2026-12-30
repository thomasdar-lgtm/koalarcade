(function () {
  'use strict';
  const $ = i => document.getElementById(i), SYS = { gba: 'Game Boy Advance', gbc: 'Game Boy Color', gb: 'Game Boy', nes: 'NES', snes: 'Super Nintendo', md: 'Mega Drive' };
  const LARG = { nes: .86, md: .86, snes: 1.28 }, B = 250, MARGE = 90, HAUT = 236, PAS = 470;
  const large = j => B * (.8829 * (LARG[j.s] || 1) + .1033);
  let jeux = window.DEMO || [], rangs = [], y = 0, xs = [], manette = false;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };

  function face(j) {
    const f = el('div', 'face s-' + j.s); f.append(el('b', '', j.t), el('i', '', SYS[j.s]));
    if (j.img) { const i = new Image(); i.src = j.img; f.append(i); }
    if (j.v && j.img) { const v = el('span', 'bande', j.t.replace(/^Pok[ée]mon\s+(-\s+)?(?=\S)/i, '')); let h = 0; for (const c of v.textContent) h = (h * 47 + c.charCodeAt(0)) % 360; v.style.setProperty('--v', h); f.append(v); }
    return f;
  }
  function boite(j) { const b = el('div', 'boite s-' + j.s), v = el('div', 'vol'); v.append(el('i', 'tranche'), el('i', 'dessus'), face(j), el('i', 'lum')); b.append(el('i', 'ombre'), v); return b; }

  /* Les étagères : les derniers jeux, puis une console par étagère ; les petites collections partagent la même */
  function ranger() {
    const lots = [], der = jeux.filter(j => j.p).sort((a, b) => b.p - a.p).slice(0, 6);
    if (der.length) lots.push([{ nom: 'Reprendre', l: der, seul: true }]);
    let place = 0;
    Object.keys(SYS).forEach(s => {
      const l = jeux.filter(j => j.s === s); if (!l.length) return;
      const w = l.reduce((a, j) => a + large(j) + 52, 0), d = lots[lots.length - 1];
      if (d && !d[0].seul && place + w < 1920) { d.push({ nom: SYS[s], l }); place += w; } else { lots.push([{ nom: SYS[s], l }]); place = w; }
    });
    const et = $('etag'); et.replaceChildren();
    rangs = lots.map((g, n) => {
      const r = el('div', 'rang'), f = el('div', 'file'), rg = { r, f, cases: [], plaques: [] };
      r.style.top = HAUT + n * PAS + 'px'; r.append(el('i', 'planche'), f);
      g.forEach(o => {
        const lot = el('div', 'lot'), pl = el('div', 'laiton'); pl.append(el('span', '', o.nom)); if (!o.seul) pl.append(el('small', '', o.l.length + (o.l.length > 1 ? ' jeux' : ' jeu')));
        o.l.forEach(j => { const b = boite(j); lot.append(b); rg.cases.push({ j, b }); b.onmousemove = () => { if (y !== n || xs[n] !== rg.cases.findIndex(c => c.b === b)) { y = n; xs[n] = rg.cases.findIndex(c => c.b === b); montrer(true); } }; b.onclick = () => lancer(j); });
        lot.append(pl); f.append(lot); rg.plaques.push({ lot, pl });
      });
      et.append(r); return rg;
    });
    const sp = el('div'); sp.id = 'spot'; et.prepend(sp);
    rangs.forEach(g => { g.x = 0; g.larg = g.f.scrollWidth; g.cases.forEach(c => { c.x = c.b.offsetLeft + c.b.parentNode.offsetLeft; c.w = c.b.offsetWidth; }); g.plaques.forEach(p => { p.x = p.lot.offsetLeft; p.w = p.lot.offsetWidth; p.lp = p.pl.offsetWidth; }); });
    xs = rangs.map((_, i) => xs[i] || 0);
  }
  const quand = t => { const j = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return j < 1 ? 'Joué aujourd’hui' : j < 2 ? 'Joué hier' : j < 31 ? 'Joué il y a ' + j + ' jours' : 'Joué il y a longtemps'; };
  const choisi = () => rangs[y].cases[xs[y]];
  function montrer(souris) {
    document.querySelectorAll('.ici').forEach(e => e.classList.remove('ici'));
    const g = rangs[y], c = choisi(); c.b.classList.add('ici');
    if (!souris) { // la boîte choisie reste toujours loin des bords
      const min = Math.min(0, 1920 - g.larg); let x = g.x; if (c.x + x < MARGE + 200) x = MARGE + 200 - c.x; if (c.x + c.w + x > 1920 - MARGE - 200) x = 1920 - MARGE - 200 - c.w - c.x; g.x = Math.max(min, Math.min(0, x));
      g.f.style.transform = 'translateX(' + g.x + 'px)';
      g.plaques.forEach(p => { p.pl.style.transform = 'translateX(' + Math.max(0, Math.min(p.w - p.lp, MARGE - p.x - g.x)) + 'px)'; });
      $('etag').style.transform = 'translateY(' + -y * PAS + 'px)';
      rangs.forEach((r, i) => r.r.classList.toggle('haut', i < y));
    }
    $('spot').style.transform = 'translate(' + (c.x + g.x + c.w / 2) + 'px,' + (HAUT + y * PAS + 210) + 'px)';
    const n = $('nom'); n.textContent = c.j.t; n.className = c.j.t.length > 30 ? 'long' : '';
    $('det').textContent = [SYS[c.j.s], c.j.p ? quand(c.j.p) : 'Jamais joué'].join('  ·  ');
    aide();
  }
  const dess = { croix: '<path d="M5 5l14 14M19 5L5 19"/>', carre: '<path d="M5 5h14v14H5z"/>', triangle: '<path d="M12 4l9 16H3z"/>' };
  function aide() {
    const t = (d, x) => '<span><i class="tch">' + (dess[d] ? '<svg viewBox="0 0 24 24">' + dess[d] + '</svg>' : d) + '</i>' + x + '</span>', o = $('aide'), j = choisi().j;
    const h = t(manette ? 'croix' : 'OK', j.r ? 'Reprendre' : 'Jouer') + (manette ? t('carre', 'Options') + t('triangle', 'Chercher') : '');
    if (o.innerHTML !== h) o.innerHTML = h;
  }
  function aller(d) {
    const g = rangs[y];
    if (d === 'g' && xs[y] > 0) xs[y]--; else if (d === 'd' && xs[y] < g.cases.length - 1) xs[y]++;
    else if ((d === 'h' && y > 0) || (d === 'b' && y < rangs.length - 1)) { // on arrive sur la boîte la plus proche à l'écran
      const c = choisi(), m = c.x + g.x + c.w / 2; y += d === 'h' ? -1 : 1; const n = rangs[y]; let best = 1e9; n.cases.forEach((k, i) => { const e = Math.abs(k.x + n.x + k.w / 2 - m); if (e < best) { best = e; xs[y] = i; } });
    } else return;
    montrer();
  }
  function lancer(j) { const o = $('ins'); if (!o.hidden) return; $('etiq').replaceChildren(face(j)); o.className = j.s; o.hidden = false; setTimeout(() => { o.hidden = true; }, 1500); }
  document.addEventListener('keydown', e => { const d = { 37: 'g', 38: 'h', 39: 'd', 40: 'b' }[e.keyCode]; if (d) { manette = false; aller(d); e.preventDefault(); } else if (e.keyCode === 13) lancer(choisi().j); });
  function heure() { const d = new Date(); $('heure').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  setInterval(heure, 5000); heure();
  window.essai = { aller, manette: v => { manette = v; $('iPad').classList.toggle('ok', v); $('iNua').classList.add('ok'); aide(); }, lancer: () => lancer(choisi().j) };
  document.fonts.ready.then(() => { ranger(); montrer(); });
})();

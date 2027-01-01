// Dessin des boîtes de jeu, à plat. Sert au fil séparé (atelier.js) et, en secours, à la page.
export const SYS = { gba: 'Game Boy Advance', gbc: 'Game Boy Color', gb: 'Game Boy', nes: 'NES', snes: 'Super Nintendo', md: 'Mega Drive', sms: 'Master System' };
// néon de l'étagère, couleurs de la boîte sans pochette
export const TON = { gba: ['#7a4dff', '#8a63ff', '#2c1470', '#fff'], gbc: ['#12d6c4', '#1fbfb2', '#033b38', '#eafffc'], gb: ['#ffab1f', '#ffc23d', '#8a4a00', '#2b1800'], nes: ['#ff2f42', '#e5384b', '#5c0612', '#fff3e6'], snes: ['#8f9dff', '#c9c6de', '#5d5988', '#1d1936'], md: ['#2f7dff', '#3a3d4c', '#08090d', '#fff'], sms: ['#ff5a3c', '#e8e6e2', '#a7a29b', '#1c1a18'] };
export const FORME = { nes: [.86, 1.22], md: [.86, 1.22], sms: [.86, 1.22], snes: [1.28, .92], d_p: [.76, 1.12], d_l: [1.26, .78], d_s: [1.72, .5] };
export const TR = 96, PA = 32; // atlas : [tranche][face][pastilles dessus / côté]
const feuille = (w, h) => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const toile = (w, h, f) => { const c = feuille(w, h); f(c.getContext('2d'), w, h); return c; };
function lignes(g, t, w) { const l = []; let c = ''; for (const m of t.split(' ')) { if (c && g.measureText(c + ' ' + m).width > w) { l.push(c); c = m; } else c = c ? c + ' ' + m : m; } l.push(c); return l; }
function bandeau(g, j, x, W, H) {
  const t = j.t.replace(/^Pok[ée]mon\s+(-\s+)?(?=\S)/i, ''); let v = 0, z = 60, l; for (const c of t) v = (v * 47 + c.charCodeAt(0)) % 360;
  do { g.font = '900 ' + z + 'px Raleway'; l = lignes(g, t, W - 40); z -= 3; } while ((l.length > 2 || l.some(m => g.measureText(m).width > W - 40)) && z > 26);
  const hh = l.length * z * 1.12 + z * .75, yy = H * .91 - hh, d = g.createLinearGradient(0, yy, 0, yy + hh); d.addColorStop(0, `hsl(${v} 62% 42%)`); d.addColorStop(1, `hsl(${v} 68% 27%)`); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, yy + 4, W, hh + 3); g.fillStyle = d; g.fillRect(x, yy, W, hh); g.fillStyle = `hsl(${v} 80% 70%)`; g.fillRect(x, yy, W, 3); g.fillRect(x, yy + hh - 2, W, 2);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; l.forEach((m, i) => g.fillText(m, x + W / 2, yy + z * .42 + (i + .5) * z * 1.12)); g.textAlign = 'left';
}
export function atlas(j, im) {
  const [w, h] = FORME[j.s] || [1, 1], W = Math.round(w * 512), H = Math.round(h * 512), c = feuille(TR + W + PA, H), g = c.getContext('2d', { willReadFrequently: true });
  let cote = TON[j.s][2], haut = TON[j.s][1];
  if (im) { g.imageSmoothingQuality = 'high'; g.drawImage(im, TR, 0, W, H); if (j.v) bandeau(g, j, TR, W, H); const d = g.getImageData(TR + 2, 0, 24, H).data; let a = [0, 0, 0], n = 0; for (let i = 0; i < d.length; i += 16) { a[0] += d[i]; a[1] += d[i + 1]; a[2] += d[i + 2]; n++; } a = a.map(x => x / n); cote = 'rgb(' + a.map(x => Math.round(x * .6)).join() + ')'; haut = 'rgb(' + a.map(x => Math.round(x * .6 + 60)).join() + ')'; }
  else g.drawImage(couverture(j), TR, 0);
  g.drawImage(dos(j, cote), 0, 0, TR, H); g.fillStyle = haut; g.fillRect(TR + W, 0, PA, H / 2); g.fillStyle = cote; g.fillRect(TR + W, H / 2, PA, H / 2);
  return c;
}
function couverture(j) {
  const [w, h] = FORME[j.s] || [1, 1], c = TON[j.s];
  return toile(Math.round(w * 512), Math.round(h * 512), (g, W, H) => {
    const d = g.createLinearGradient(0, 0, W * .7, H); d.addColorStop(0, c[1]); d.addColorStop(1, c[2]); g.fillStyle = d; g.fillRect(0, 0, W, H);
    g.globalAlpha = .16; g.strokeStyle = c[3]; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(W * .86, H * .8, 40 + i * 46, 0, 7); g.stroke(); } g.globalAlpha = 1;
    let z = 74, l; do { g.font = '900 ' + z + 'px Raleway'; l = lignes(g, j.t, W - 72); z -= 4; } while ((l.length > 4 || l.some(x => g.measureText(x).width > W - 72)) && z > 34);
    g.fillStyle = c[3]; g.textBaseline = 'top'; l.forEach((x, i) => g.fillText(x, 36, 36 + i * (z + 4) * 1.06)); g.font = '800 34px Raleway'; g.globalAlpha = .85; g.textBaseline = 'bottom'; g.fillText(SYS[j.s], 36, H - 32);
  });
}
function dos(j, coul) { const h = (FORME[j.s] || [1, 1])[1]; return toile(128, Math.round(h * 512), (g, W, H) => { g.fillStyle = coul; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H - 26); g.rotate(-Math.PI / 2); let z = 50; do { g.font = '900 ' + z + 'px Raleway'; z -= 2; } while (g.measureText(j.t).width > H - 52 && z > 20); g.fillStyle = '#ffffffe8'; g.textBaseline = 'middle'; g.fillText(j.t, 0, 2); g.restore(); }); }

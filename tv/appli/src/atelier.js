// Fil séparé : dessine les boîtes de jeu et compresse les sauvegardes sans gêner l'affichage.
import F7 from '../app/fonts/raleway-700.woff2';
import F8 from '../app/fonts/raleway-800.woff2';
import F9 from '../app/fonts/raleway-900.woff2';
import { unzipSync, zipSync } from 'fflate';
import { atlas } from './atlas.js';
const pret = Promise.all([[700, F7], [800, F8], [900, F9]].map(async ([p, d]) => { const f = new FontFace('Raleway', d, { weight: String(p) }); await f.load(); self.fonts.add(f); }));
const faire = {
  async boite({ j, b }) { await pret; let p = null; try { if (b) p = await createImageBitmap(b); } catch (e) { /* sans image */ } const c = atlas(j, p); if (p) p.close(); return { im: await createImageBitmap(c, { imageOrientation: 'flipY' }), b: await c.convertToBlob({ type: 'image/webp', quality: .95 }) }; },
  fermer: m => zipSync(m, { level: 6 }), ouvrir: d => unzipSync(d)
};
onmessage = async v => { const { n, q, d } = v.data; try { const r = await faire[q](d), l = r.im ? [r.im] : r instanceof Uint8Array ? [r.buffer] : []; postMessage({ n, r }, l); } catch (e) { postMessage({ n, e: e.message || String(e) }); } };

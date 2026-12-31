// Le son des jeux, joué par le fil audio de la TV : une image en retard ne le coupe plus.
import { noter } from './outils.js';
let ctx = null, pret = null, doux = false, filtre = null;
// Ce code tourne dans le fil audio. Il garde une petite avance, ajuste sa vitesse de façon inaudible, et adoucit tout arrêt ou départ.
export function moteur(taux) {
  const N = 1 << 17, L = new Float32Array(N), R = new Float32Array(N); let e = 0, l = 0, hz = 48000, avance = .08, but = 0, moy = 0, integ = 0, joue = false, vol = 0, coupe = false, vite = false, lo = 0, xf = 0, seg = 0, dl = 0, dr = 0, der = 0;
  const st = { coupures: 0, sauts: 0, vides: 0 }, bas = [];
  const viser = () => { but = hz * avance; }; viser(); const F = .009, FX = Math.round(taux * F);
  // Saut dans le son : on cherche, autour de l'arrivée, l'endroit où l'onde se raccorde le mieux, puis on fond l'un dans l'autre.
  // C'est ce qui permet d'entendre la musique en accéléré sans qu'elle devienne aiguë.
  const sauter = () => { const c = e - but, W = Math.floor(hz * .007), b = Math.floor(l); let m = -Infinity, x = c; for (let o = -W; o <= W; o += 3) { const a = Math.floor(c) + o; if (a <= b) continue; let p = 0, q = 1; for (let i = 0; i < 300; i += 5) { const A = L[(a + i) % N] + R[(a + i) % N]; p += A * (L[(b + i) % N] + R[(b + i) % N]); q += A * A; } p /= Math.sqrt(q); if (p > m) { m = p; x = a; } } lo = l; l = x; xf = FX; seg = 0; };
  return {
    st, etat: () => ({ ...st, avance: Math.round(avance * 1000), dispo: Math.round((e - l) / hz * 1000), vitesse: +(1 + integ).toFixed(4) }),
    regler(x) { hz = x; e = l = 0; avance = .08; integ = 0; joue = false; vol = 0; viser(); },
    // Avance rapide ou pause : on se tait et on oublie ce qui restait. À la reprise, on refait d'abord l'avance.
    taire(v) { coupe = v; }, rapide(v) { vite = v; },
    mettre(d) { if (coupe && vol === 0) return; const n = d.length >> 1; for (let i = 0; i < n; i++) { const k = e % N; L[k] = d[2 * i] / 32768; R[k] = d[2 * i + 1] / 32768; e++; } if (e - l > N * .9) l = e - Math.floor(but); },
    rendre(g, d) {
      const n = g.length, pas = hz / taux, marge = Math.ceil(n * pas * 1.02) + 2; let dispo = e - l;
      if (coupe && (!joue || vol === 0)) { joue = false; vol = 0; l = e; g.fill(0); d.fill(0); dl = dr = 0; return; }
      if (!joue && dispo >= but) { joue = true; moy = dispo; }
      if (joue && dispo < marge) { joue = false; if (!coupe) { st.coupures++; avance = Math.min(.2, avance + .02); viser(); } }
      if (!joue) { for (let i = 0; i < n; i++) { dl *= .985; dr *= .985; g[i] = dl; d[i] = dr; } vol = 0; return; }
      seg += n; if (!coupe && !xf && (vite ? seg > taux * .045 && dispo > but + hz * .03 : dispo > but + hz * .15)) { sauter(); dispo = e - l; moy = dispo; if (!vite) st.sauts++; }
      moy += (dispo - moy) * .02; const ec = vite ? 0 : Math.max(-1, Math.min(1, (moy - but) / but)); integ = Math.max(-.012, Math.min(.012, integ + ec * n / taux * .002));
      const r = pas * (1 + integ + ec * .004), v = 1 / (taux * .006);
      for (let i = 0; i < n; i++) { const a = Math.floor(l), f = l - a, k = a % N, q = (a + 1) % N; vol = coupe ? Math.max(0, vol - v) : Math.min(1, vol + v); let x = L[k] + (L[q] - L[k]) * f, y = R[k] + (R[q] - R[k]) * f; if (xf > 0) { const w = xf / FX, b = Math.floor(lo) % N; x = x * (1 - w) + L[b] * w; y = y * (1 - w) + R[b] * w; lo += r; xf--; } g[i] = dl = x * vol; d[i] = dr = y * vol; l += r; }
    }
  };
}
export async function preparerSon() {
  if (!ctx) ctx = new AudioContext(); if (ctx.state !== 'running') ctx.resume().catch(() => {});
  if (!pret) pret = (async () => {
    if (!ctx.audioWorklet) throw new Error('pas de fil audio');
    const u = 'data:text/javascript;charset=utf-8,' + encodeURIComponent('const moteur=' + moteur.toString() + ';registerProcessor("koala",class extends AudioWorkletProcessor{constructor(){super();this.m=moteur(sampleRate);this.port.onmessage=v=>{const d=v.data;if(d.son)this.m.mettre(d.son);else if(d.hz)this.m.regler(d.hz);else if("taire" in d)this.m.taire(d.taire);else if("rapide" in d)this.m.rapide(d.rapide);else if(d.fin)this.fin=true;else if(d.etat)this.port.postMessage(this.m.etat())}}process(x,s){const o=s[0];this.m.rendre(o[0],o[1]);return!this.fin}});'); // une appli LG est un fichier local : seule cette forme d'adresse y est acceptée
    await ctx.audioWorklet.addModule(u);
    return true;
  })().catch(e => { noter('son : fil audio refusé, ' + e.message); return false; });
  return pret;
}
export const contexte = () => ctx;
/** Son adouci : on retire la partie la plus stridente des vieilles puces. */
function brancher() { if (!ctx) return null; if (!filtre) { filtre = ctx.createBiquadFilter(); filtre.type = 'lowpass'; filtre.Q.value = .4; filtre.connect(ctx.destination); } filtre.frequency.value = doux ? 4200 : ctx.sampleRate / 2; return doux ? filtre : ctx.destination; }
let sortie = null; const relier = nd => { nd.disconnect(); nd.connect(brancher()); };
export function adoucir(v) { doux = v; if (sortie) relier(sortie); }
export async function Son(hz) {
  const fil = await preparerSon(); let muet = false, bilan = () => Promise.resolve({}), nd;
  if (fil) {
    nd = new AudioWorkletNode(ctx, 'koala', { numberOfInputs: 0, outputChannelCount: [2] }); nd.port.postMessage({ hz }); sortie = nd; relier(nd); let vif = false;
    return { fil, mettre(h, p, n) { if (muet || !n) return; const d = h.slice(p, p + 2 * n); nd.port.postMessage({ son: d }, [d.buffer]); }, taire(v) { if (v !== muet) { muet = v; nd.port.postMessage({ taire: v }); } }, rapide(v) { if (v !== vif) { vif = v; nd.port.postMessage({ rapide: v }); } },
      bilan: () => new Promise(ok => { nd.port.onmessage = m => ok(m.data); setTimeout(() => ok({}), 500); nd.port.postMessage({ etat: 1 }); }), fermer() { nd.port.postMessage({ fin: 1 }); nd.disconnect(); sortie = null; } };
  }
  const m = moteur(ctx.sampleRate); m.regler(hz); nd = ctx.createScriptProcessor(1024, 0, 2); nd.onaudioprocess = v => m.rendre(v.outputBuffer.getChannelData(0), v.outputBuffer.getChannelData(1)); sortie = nd; relier(nd);
  return { fil, mettre(h, p, n) { if (!muet && n) m.mettre(h.subarray(p, p + 2 * n)); }, taire(v) { if (v !== muet) { muet = v; m.taire(v); } }, rapide(v) { m.rapide(v); }, bilan: async () => m.etat(), fermer() { nd.onaudioprocess = null; nd.disconnect(); sortie = null; } };
}

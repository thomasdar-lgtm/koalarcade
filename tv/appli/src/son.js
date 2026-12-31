// Le son des jeux, joué par le fil audio de la TV : une image en retard ne le coupe plus.
import { noter } from './outils.js';
let ctx = null, pret = null;
// Ce code tourne dans le fil audio. Il garde une petite avance, ajuste sa vitesse de façon inaudible, et adoucit tout arrêt ou départ.
export function moteur(taux) {
  const N = 1 << 17, L = new Float32Array(N), R = new Float32Array(N); let e = 0, l = 0, hz = 48000, avance = .08, but = 0, moy = 0, integ = 0, joue = false, vol = 0, coupe = false, dl = 0, dr = 0, der = 0;
  const st = { coupures: 0, sauts: 0, vides: 0 }, bas = [];
  const viser = () => { but = hz * avance; }; viser();
  return {
    st, etat: () => ({ ...st, avance: Math.round(avance * 1000), dispo: Math.round((e - l) / hz * 1000), vitesse: +(1 + integ).toFixed(4) }),
    regler(x) { hz = x; e = l = 0; avance = .08; integ = 0; joue = false; vol = 0; viser(); },
    // Avance rapide ou pause : on se tait et on oublie ce qui restait. À la reprise, on refait d'abord l'avance.
    taire(v) { coupe = v; },
    mettre(d) { if (coupe && vol === 0) return; const n = d.length >> 1; for (let i = 0; i < n; i++) { const k = e % N; L[k] = d[2 * i] / 32768; R[k] = d[2 * i + 1] / 32768; e++; } if (e - l > N * .9) l = e - Math.floor(but); },
    rendre(g, d) {
      const n = g.length, pas = hz / taux, marge = Math.ceil(n * pas * 1.02) + 2; let dispo = e - l;
      if (coupe && (!joue || vol === 0)) { joue = false; vol = 0; l = e; g.fill(0); d.fill(0); dl = dr = 0; return; }
      if (!joue && dispo >= but) { joue = true; moy = dispo; }
      if (joue && dispo < marge) { joue = false; if (!coupe) { st.coupures++; avance = Math.min(.2, avance + .02); viser(); } }
      if (!joue) { for (let i = 0; i < n; i++) { dl *= .985; dr *= .985; g[i] = dl; d[i] = dr; } vol = 0; return; }
      if (dispo > but + hz * .15 && !coupe) { l = e - but; dispo = but; moy = but; vol = 0; st.sauts++; } // retard accumulé après un gros accroc
      moy += (dispo - moy) * .02; const ec = Math.max(-1, Math.min(1, (moy - but) / but)); integ = Math.max(-.012, Math.min(.012, integ + ec * n / taux * .002));
      const r = pas * (1 + integ + ec * .004), v = 1 / (taux * .006);
      for (let i = 0; i < n; i++) { const a = Math.floor(l), f = l - a, k = a % N, q = (a + 1) % N; vol = coupe ? Math.max(0, vol - v) : Math.min(1, vol + v); g[i] = dl = (L[k] + (L[q] - L[k]) * f) * vol; d[i] = dr = (R[k] + (R[q] - R[k]) * f) * vol; l += r; }
    }
  };
}
export async function preparerSon() {
  if (!ctx) ctx = new AudioContext(); if (ctx.state !== 'running') ctx.resume().catch(() => {});
  if (!pret) pret = (async () => {
    if (!ctx.audioWorklet) throw new Error('pas de fil audio');
    const u = 'data:text/javascript;charset=utf-8,' + encodeURIComponent('const moteur=' + moteur.toString() + ';registerProcessor("koala",class extends AudioWorkletProcessor{constructor(){super();this.m=moteur(sampleRate);this.port.onmessage=v=>{const d=v.data;if(d.son)this.m.mettre(d.son);else if(d.hz)this.m.regler(d.hz);else if("taire" in d)this.m.taire(d.taire);else if(d.fin)this.fin=true;else if(d.etat)this.port.postMessage(this.m.etat())}}process(x,s){const o=s[0];this.m.rendre(o[0],o[1]);return!this.fin}});'); // une appli LG est un fichier local : seule cette forme d'adresse y est acceptée
    await ctx.audioWorklet.addModule(u);
    return true;
  })().catch(e => { noter('son : fil audio refusé, ' + e.message); return false; });
  return pret;
}
export const contexte = () => ctx;
export async function Son(hz) {
  const fil = await preparerSon(); let muet = false, bilan = () => Promise.resolve({}), nd;
  if (fil) {
    nd = new AudioWorkletNode(ctx, 'koala', { numberOfInputs: 0, outputChannelCount: [2] }); nd.port.postMessage({ hz }); nd.connect(ctx.destination);
    return { fil, mettre(h, p, n) { if (muet || !n) return; const d = h.slice(p, p + 2 * n); nd.port.postMessage({ son: d }, [d.buffer]); }, taire(v) { if (v !== muet) { muet = v; nd.port.postMessage({ taire: v }); } },
      bilan: () => new Promise(ok => { nd.port.onmessage = m => ok(m.data); setTimeout(() => ok({}), 500); nd.port.postMessage({ etat: 1 }); }), fermer() { nd.port.postMessage({ fin: 1 }); nd.disconnect(); } };
  }
  const m = moteur(ctx.sampleRate); m.regler(hz); nd = ctx.createScriptProcessor(1024, 0, 2); nd.onaudioprocess = v => m.rendre(v.outputBuffer.getChannelData(0), v.outputBuffer.getChannelData(1)); nd.connect(ctx.destination);
  return { fil, mettre(h, p, n) { if (!muet && n) m.mettre(h.subarray(p, p + 2 * n)); }, taire(v) { if (v !== muet) { muet = v; m.taire(v); } }, bilan: async () => m.etat(), fermer() { nd.onaudioprocess = null; nd.disconnect(); } };
}

// Les boutons de la manette : qui fait quoi, console par console, et lesquels la TV garde pour elle.
import { noter } from './outils.js';
import * as S from './stock.js';
const B = 0, Y = 1, SEL = 2, START = 3, A = 8, X = 9, L = 10, R = 11;
const AB = [['A', A, 1], ['B', B, 0]];
// [nom dans la console, bouton du moteur, bouton de la manette par défaut]
const JEUX = { gb: AB, nes: AB, gba: [...AB, ['L', L, 4], ['R', R, 5]], snes: [['A', A, 1], ['B', B, 0], ['X', X, 3], ['Y', Y, 2], ['L', L, 4], ['R', R, 5]], md: [['A', Y, 2], ['B', B, 0], ['C', A, 1], ['X', L, 4], ['Y', X, 3], ['Z', R, 5]], sms: [['Bouton 1', B, 0], ['Bouton 2', A, 1]] };
// Sur la LG, le bouton PS ouvre l'accueil de la TV et Options (trois traits) son appli de jeux : rien d'utile dessus.
const TELE = [16, 9], COMMUNS = [['Start', 'start', 8], ['Select', 'select', 6], ['Accélérer', 'vite', 7], ['Verrouiller l’accélération', 'verrou', 10], ['Menu pause', 'menu', 11]];
// retour en arrière : là où la console laisse un bouton libre
const RET = 'ret', LIBRES = [2, 3, 10, 6, 8];
const BITS = { start: START, select: SEL }, sys = s => s === 'gbc' ? 'gb' : s;
const PS = ['Croix', 'Rond', 'Carré', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'Clic stick gauche', 'Clic stick droit', 'Haut', 'Bas', 'Gauche', 'Droite', 'Bouton PS', 'Pavé tactile'];
const XB = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Affichage', 'Menu', 'Clic stick gauche', 'Clic stick droit', 'Haut', 'Bas', 'Gauche', 'Droite', 'Bouton Xbox', 'Partager'];
export const nom = (i, id) => i < 0 ? 'Aucun' : (/xbox|xinput|045e/i.test(id || '') ? XB : PS)[i] || 'Bouton ' + (i + 1);
const occupes = (d, s) => [...Object.values(d.com), ...Object.values(d.jeux[s])];
const completer = d => { for (const s in d.jeux) if (d.jeux[s][RET] === undefined) { const o = occupes(d, s), x = LIBRES.find(i => !o.includes(i)); d.jeux[s][RET] = x === undefined ? -1 : x; } return d; };
const base = () => ({ v: 4, com: Object.fromEntries(COMMUNS.map(c => [c[1], c[2]])), jeux: Object.fromEntries(Object.entries(JEUX).map(([s, l]) => [s, Object.fromEntries(l.map(a => [a[1], a[2]]))])) });
const neuf = () => completer(base());
let plan = neuf(), pris = new Set(TELE);
export async function charger() {
  const p = await S.reglage('manette', null), d = p ? base() : neuf(); if (p) { Object.assign(d.com, p.com); for (const s in d.jeux) Object.assign(d.jeux[s], (p.jeux || {})[s]); } plan = d; pris = new Set([...TELE, ...await S.reglage('boutonsTele', [])]);
  // réglages de la 1.0.2 : ce qui était resté d'origine prend les nouveaux boutons, les choix de Thomas ne bougent pas
  if (p && !p.v) {
    const avant = { start: 9, select: 8, menu: 16 }, reste = COMMUNS.filter(([, c]) => d.com[c] === avant[c]); reste.forEach(([, c]) => { d.com[c] = -1; });
    const occupes = () => [...Object.values(d.com), ...Object.values(d.jeux).flatMap(o => Object.values(o))]; for (const [, c, i] of reste) d.com[c] = [i, 11, 10, 6, avant[c]].find(x => !occupes().includes(x));
  }
  if (p) { // depuis la 1.1 : deux commandes de plus, sans prendre un bouton déjà choisi
    if (!(p.v >= 4)) { d.com.verrou = -1; const o = Object.keys(d.jeux).flatMap(x => occupes(d, x)), x = [10, 6, 8, 3, 2].find(i => !o.includes(i)); if (x !== undefined) d.com.verrou = x; }
    completer(d); if (!(p.v >= 4)) garder();
  }
}
const garder = () => S.regler('manette', plan).catch(e => noter('manette : ' + e.message));
/** Les lignes du menu : { t: nom, com: vrai si commun à toutes les consoles, c: clé, i: bouton de la manette } */
export const lignes = s => [...JEUX[sys(s)].map(a => ({ t: a[0], com: false, c: a[1], i: plan.jeux[sys(s)][a[1]] })), { t: 'Revenir en arrière', com: false, c: RET, i: plan.jeux[sys(s)][RET] }, ...COMMUNS.map(a => ({ t: a[0], com: true, c: a[1], i: plan.com[a[1]] }))];
/** Donne le bouton i à une action. Si une autre l'avait, elles échangent : aucune action ne reste sans bouton. */
export function donner(s, l, i) {
  s = sys(s); const vieux = l.com ? plan.com[l.c] : plan.jeux[s][l.c]; if (vieux === i) return null; const autre = lignes(s).find(x => x.i === i);
  const partout = l.com || Object.values(plan.com).includes(i), troquer = o => { for (const k in o) if (o[k] === i) o[k] = vieux; else if (vieux >= 0 && o[k] === vieux) o[k] = i; };
  if (partout) { troquer(plan.com); Object.values(plan.jeux).forEach(troquer); } else troquer(plan.jeux[s]); if (l.com) plan.com[l.c] = i; else plan.jeux[s][l.c] = i; garder(); return autre ? autre.t : null;
}
export function origine() { plan = neuf(); garder(); }
export const estPris = i => pris.has(i);
export function prendre(i) { if (pris.has(i)) return; pris.add(i); S.regler('boutonsTele', [...pris]).catch(() => {}); }
/** Pressé souvent sans quitter l'écran : ce bouton n'était pas en cause. */
export function innocenter(i) { if (TELE.includes(i) || !pris.delete(i)) return; S.regler('boutonsTele', [...pris]).catch(() => {}); }
export function rendre() { pris = new Set(TELE); S.regler('boutonsTele', []).catch(() => {}); }
let acc = false; const bas = (p, i) => !!(p.buttons[i] && p.buttons[i].pressed);
/** Les gâchettes sont progressives : un doigt posé dessus ne compte pas. */
const appui = (p, i, deja) => i === 6 || i === 7 ? !!p.buttons[i] && p.buttons[i].value > (deja ? .3 : .55) : bas(p, i);
/** Lit les manettes, une par joueur. j[n] : boutons du joueur n ; le reste vaut pour toutes. */
export function lire(l, s) {
  const r = { j: [0, 0], vite: false, menu: false, verrou: false, ret: false }, j = plan.jeux[sys(s)] || {}, c = plan.com;
  l.forEach((p, n) => {
    let b = 0; for (const k in j) if (k !== RET && appui(p, j[k])) b |= 1 << k; for (const k in BITS) if (appui(p, c[k])) b |= 1 << BITS[k];
    if (appui(p, c.vite, acc)) r.vite = true; if (appui(p, j[RET])) r.ret = true;
    const deux = bas(p, 10) && bas(p, 11); if (appui(p, c.menu) || deux) r.menu = true; else if (appui(p, c.verrou)) r.verrou = true; // les deux sticks : secours, si le bouton du menu est pris par la TV
    for (let i = 0; i < 4; i++) if (bas(p, 12 + i)) b |= 1 << 4 + i; const [x, y] = p.axes; if (x < -.5) b |= 64; if (x > .5) b |= 128; if (y < -.5) b |= 16; if (y > .5) b |= 32;
    r.j[Math.min(n, 1)] |= b;
  });
  acc = r.vite; return r;
}
/** Premier bouton enfoncé, hors croix directionnelle ; -1 si aucun. */
export function enfonce(l) { for (const p of l) for (let i = 0; i < p.buttons.length; i++) if ((i < 12 || i > 15) && appui(p, i)) return i; return -1; }

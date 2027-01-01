// Dessine l'assiette d'un plat : la protéine, le féculent et le légume.
const C = { poulet: '#e0a458', dinde: '#ecc48d', boeuf: '#7a3b26', porc: '#e79a8b', poisson: '#f58a63', crustaces: '#f7785b', oeuf: '#fff6dc', vegetal: '#c9a26b', laitage: '#fffaf0' };
const F = { potatoes: '#e9a93a', riz: '#f4ead2', riz_complet: '#c9a77a', pates: '#e7c377', semoule: '#eccb74', boulgour: '#c99a55', quinoa: '#d9c08f', lentilles: '#77673d', pdt_roties: '#e6b34d', pdt_vapeur: '#f3dd8d', patate_douce: '#ee7f31' };
const L = { haricots_v: '#4b8f3a', brocoli: '#3d8446', poelee: '#c9622f', petits_pois: '#6bb043', epinards: '#2f6b3b', ratatouille: '#c5452c', chou_fleur: '#f2ead0', courgette: '#8dba57', poivron: '#e2372b', champignons: '#b79a7d', carotte: '#f0812c', salade: '#8cc152', tomate: '#de3b2b', concombre: '#a5d184' };
// Ce que l'on voit dans les plats complets : [fond, légume], d'après leurs ingrédients.
const ordreF = { pates: 'pates', nouilles: 'pates', riz: 'riz', semoule: 'semoule', quinoa: 'quinoa', lentilles: 'lentilles', lentilles_c: 'patate_douce', pdt: 'pdt_roties', wraps: 'boulgour', buns: 'pdt_roties', pain: 'riz_complet', gnocchi: 'pdt_vapeur', avoine: 'semoule', haricots_r: 'lentilles', pois_chiches: 'quinoa' };
const ordreL = ['salade', 'brocoli', 'epinards', 'petits_pois', 'poelee', 'courgette', 'carotte', 'tomate', 'poivrons_s', 'concombre', 'poireau', 'chou_fleur', 'haricots_v', 'coulis', 'tomates_p', 'banane', 'fruits_rouges', 'pomme'];
const aL = { poivrons_s: 'poivron', coulis: 'tomate', tomates_p: 'tomate', poireau: 'courgette', banane: 'chou_fleur', fruits_rouges: 'tomate', pomme: 'concombre' };
export function assiette(p) {
  const f = p.vue[1] || ordreF[Object.keys(ordreF).find(k => p.ing[k])] || 'riz', lk = ordreL.find(k => p.ing[k]), l = p.vue[2] || aL[lk] || lk || 'salade';
  const pt = [[-16, -9], [-5, -15], [7, -11], [-11, 2], [2, -2], [12, 1], [-3, 10], [8, 11], [-17, 10]];
  const long = ['potatoes', 'pates', 'patate_douce'].includes(f), ll = ['haricots_v', 'poivron', 'carotte'].includes(l);
  const tas = (x, y, c, bat, r) => pt.map(([a, b], i) => bat
    ? `<rect x="${x + a - 9}" y="${y + b - 2.6}" width="18" height="5.4" rx="2.7" fill="${c}" stroke="#0002" transform="rotate(${i * 47 % 180} ${x + a} ${y + b})"/>`
    : `<circle cx="${x + a}" cy="${y + b}" r="${r}" fill="${c}" stroke="#0002"/>`).join('');
  const prot = p.prot === 'oeuf' ? '<ellipse cx="50" cy="71" rx="24" ry="14" fill="#fffdf6" stroke="#0002"/><circle cx="42" cy="70" r="6.5" fill="#ffb81c"/><circle cx="58" cy="71" r="6.5" fill="#ffb81c"/>'
    : p.prot === 'crustaces' ? [[36, 68], [51, 73], [65, 67]].map(([x, y]) => `<path d="M${x - 7} ${y + 5}a8 8 0 1 1 13 1" fill="none" stroke="${C.crustaces}" stroke-width="6" stroke-linecap="round"/>`).join('')
    : p.prot === 'vegetal' ? [34, 46, 58].map((x, i) => `<rect x="${x}" y="${63 + i % 2 * 4}" width="12" height="12" rx="2.5" fill="${C.vegetal}" stroke="#0003"/>`).join('')
    : `<path d="M27 72c0-11 14-15 27-13 12 2 20 5 19 12-1 8-14 13-27 12-11-1-19-4-19-11z" fill="${C[p.prot]}" stroke="#0003"/><path d="M38 65l7 13M49 64l7 13M60 65l5 10" stroke="#0003" stroke-width="2.4" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="#fff" stroke="#e3d2cb"/><circle cx="50" cy="50" r="39" fill="#fdf4ef" stroke="#eadad3"/>${tas(33, 37, F[f], long, f === 'riz' || f === 'semoule' || f === 'quinoa' ? 5 : 6.5)}${tas(67, 38, L[l] || '#8cc152', ll, l === 'petits_pois' ? 4.6 : 6.6)}${prot}</svg>`;
}

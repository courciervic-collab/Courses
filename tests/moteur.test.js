import test from 'node:test';
import assert from 'node:assert/strict';
import { ING } from '../js/ingredients.js';
import { PLATS, cuisson } from '../js/plats.js';
import * as M from '../js/moteur.js';

const ctx = { prix: {}, perso: {} };
const profil = o => ({ appareils: ['plaques', 'four', 'airfryer'], allergenes: [], exclus: [], bannis: [], aimes: ['poulet'], favoris: [], appetit: 1, vege: false, ...o });
const semaine = (o = {}) => {
  const jours = Array.from({ length: 7 }, (_, d) => ({ date: M.plusJours('2027-01-04', d), n: o.n || 1, matin: 'absent', midi: o.midi?.[d] ?? 'maison', soir: o.soir?.[d] ?? 'maison' }));
  return { debut: '2027-01-04', budget: o.budget || 50, jours, repas: M.creerRepas(jours), manque: {} };
};
const planifie = (pr, s, stock = {}, g = 7) => { const r = M.proposer(ctx, pr, s, stock, g); s.repas = r.repas; return r; };

test('tous les plats sont sains, protéinés et composés de produits connus', () => {
  for (const p of Object.values(PLATS)) {
    for (const i in p.ing) assert.ok(ING[i], p.id + ' ' + i);
    const n = M.nutrition(ctx, p);
    assert.ok(n.prot >= (p.repas === 'matin' ? 15 : 25), `${p.id} ${n.prot} g`);
    assert.ok(n.kcal <= 760, `${p.id} ${n.kcal} kcal`);
  }
});
test('le budget est respecté pour plusieurs foyers', () => {
  for (const [n, b] of [[1, 50], [1, 60], [3, 120], [4, 150]]) {
    const s = semaine({ n, budget: b }), r = planifie(profil(), s);
    assert.equal(r.vides, 0);
    assert.ok(r.cout <= b, `${n} pers. ${r.cout} > ${b}`);
    assert.equal(M.panier(ctx, s, {}, 1).total, r.cout);
  }
});
test('allergènes, refus et appareils sont toujours respectés', () => {
  const pr = profil({ allergenes: ['lait', 'gluten'], exclus: ['porc', 'poisson', 'brocoli'], appareils: ['plaques'] });
  for (const p of M.candidats(pr)) {
    for (const i in p.ing) { assert.ok(!ING[i].all.includes('lait') && !ING[i].all.includes('gluten')); assert.ok(!ING[i].tags.includes('porc') && !ING[i].tags.includes('poisson') && i !== 'brocoli'); }
    assert.ok(cuisson(p, ['plaques']).app.every(a => a === 'plaques'));
  }
  const r = planifie(pr, semaine({ budget: 70 }));
  assert.equal(r.vides, 0);
});
test('un profil végétarien ne reçoit ni viande ni poisson', () => {
  for (const p of M.candidats(profil({ vege: true }))) assert.ok(!p.familles.some(f => ['viande', 'poisson', 'crustaces'].includes(f)), p.id);
});
test('absent : rien de prévu ; à emporter : même plat que la veille au soir', () => {
  const s = semaine({ midi: ['absent', 'emporter', 'absent', 'maison', 'emporter', 'absent', 'absent'], soir: ['maison', 'maison', 'maison', 'maison', 'absent', 'absent', 'absent'] });
  planifie(profil(), s);
  const t = s.repas.flatMap(r => r.slots.map(x => x.d + x.t));
  assert.deepEqual(t.sort(), ['0soir', '1midi', '1soir', '2soir', '3midi', '3soir', '4midi'].sort());
  const g = s.repas.find(r => r.slots.length === 2);
  assert.ok(PLATS[g.plat].emporter); assert.equal(M.portions(g, s.jours), 2);
});
test('nombre de personnes différent selon les jours', () => {
  const s = semaine(); s.jours[5].n = 4; s.repas.forEach(r => (r.plat = 'pates_thon'));
  assert.equal(M.besoins(s.repas, s.jours).thon, 112 * (12 + 8));
});
test('les réserves diminuent la liste, et la semaine suivante repart des restes', () => {
  const s = semaine(); planifie(profil(), s);
  const p = M.panier(ctx, s), stock = M.rangerCourses({}, p.lignes, {}, s);
  s.courses = true;
  assert.equal(M.panier(ctx, s, stock).total, 0);
  const apres = M.cloturer(ctx, s, stock, '2027-01-11');
  for (const i in apres) { assert.ok(apres[i].q > 0); if (apres[i].dlc) assert.ok(apres[i].dlc >= '2027-01-11'); }
});
test('une date courte avance le plat concerné', () => {
  const s = semaine({ midi: Array(7).fill('absent') });
  const ids = ['omelette.pdt_roties.haricots_v', 'pates_thon', 'steak_surg.riz.poelee', 'chili_vege', 'colin_papillote.riz.brocoli', 'dahl', 'tandoori.riz.concombre'];
  s.repas.forEach((r, i) => (r.plat = ids[i]));
  const stock = M.rangerCourses({}, M.panier(ctx, s).lignes, { poulet: '2027-01-05', skyr: '2027-01-05', concombre: '2027-01-06' }, s);
  const r = M.reorganiser(ctx, profil(), s, stock, 0);
  const d = r.repas.findIndex(x => x.plat.startsWith('tandoori'));
  assert.ok(d <= 1, 'jour ' + d);
  assert.deepEqual(r.repas.map(x => x.plat).sort(), [...ids].sort());
});
test('le poulet utilisé trop tard est à congeler, pas à jeter', () => {
  const s = semaine({ midi: Array(7).fill('absent') });
  s.repas.forEach((r, i) => (r.plat = i === 0 || i === 5 ? 'papillote.potatoes.haricots_v' : 'pates_thon'));
  const stock = M.rangerCourses({}, M.panier(ctx, s).lignes, { poulet: '2027-01-08' }, s), c = M.conseils(ctx, s, stock);
  const g = c.geler.find(x => x.id === 'poulet');
  assert.equal(g.q, 300); assert.ok(c.decongeler[s.repas[5].id].includes('poulet')); assert.equal(c.alertes.length, 0);
});
test('ticket lu sur le téléphone : articles, poids, quantités et total', () => {
  const t = `INTERMARCHE SUPER\nFILET POULET 450G 6,35 B\nCREME LEGERE 4% 20CL 0,89\nTOMATES GRAPPE\n0,482 kg x 2,99 €/kg 1,44\nRIZ BASMATI 1KG\n2 x 2,45 4,90\nTABLETTES LAVE VAISSELLE 7,90\nREMISE -1,00\nTOTAL 21,48\nCB 21,48`;
  const r = M.verifierTicket(ctx, M.lireTexteTicket(t)), de = id => r.articles.find(a => a.id === id);
  assert.equal(de('poulet').prix, 6.35); assert.equal(de('poulet').pack, 450); assert.equal(de('creme').pack, 200);
  assert.equal(de('tomate').prix, 0.39); assert.equal(de('riz').prix, 2.45);
  assert.equal(r.total, 21.48); assert.ok(r.articles.some(a => !a.id && /LAVE/.test(a.libelle)));
});
test('un prix absurde est signalé et non coché ; un identifiant inventé est ignoré', () => {
  const r = M.verifierTicket(ctx, { articles: [{ libelle: 'RIZ', id: 'riz', prix: 26 }, { libelle: 'X', id: 'constructor', prix: 2 }], total: 'x' });
  assert.ok(r.articles[0].doute && !r.articles[0].ok); assert.equal(r.articles[1].id, null); assert.equal(r.total, null);
});
test('mes produits : une crème à 4 % change les calories', () => {
  const p = PLATS['dinde_moutarde.riz.brocoli'];
  const a = M.nutrition({ perso: { creme: { nom: 'Crème 30 %', kcal: 290, prot: 2.3 } } }, p).kcal;
  assert.ok(M.nutrition(ctx, p).kcal < a);
});
test('un plat gardé qui contient un allergène ajouté ensuite est remplacé', () => {
  const s = semaine(); s.repas.forEach(r => { r.plat = 'pates_jambon'; r.verrou = true; });
  const r = M.proposer(ctx, profil({ allergenes: ['lait'] }), s, {}, 1);
  assert.ok(r.repas.every(x => x.plat && !PLATS[x.plat].allergenes.includes('lait')));
});
test('période : du jour des courses au même jour suivant, avec courses avancées', () => {
  const sam = 5; // 2027-01-02 est un samedi
  assert.equal(M.prochainJour('2027-01-01', sam), '2027-01-02');
  assert.equal(M.prochainJour('2027-01-02', sam), '2027-01-02');
  assert.deepEqual(M.finsPossibles('2027-01-02', sam), ['2027-01-09']);
  assert.equal(M.finsPossibles('2027-01-08', sam)[0], '2027-01-16'); // vendredi : jusqu'au samedi de la semaine d'après
  assert.equal(M.finsPossibles('2027-01-03', sam)[0], '2027-01-09');
});
test('courses avancées : les repas pas encore mangés restent en réserve', () => {
  const s = semaine({ midi: Array(7).fill('absent') }); s.repas.forEach(r => (r.plat = 'pates_thon')); s.courses = {};
  const stock = { thon: { q: 112 * 7 } };
  assert.equal(M.cloturer(ctx, s, stock, '2027-01-10').thon.q, 112);
  assert.equal(M.cloturer(ctx, s, stock, '2027-01-11').thon, undefined);
});

const lots = (o = {}) => { const s = semaine(o); s.repas = M.creerLots(s.jours, o.cuisine || M.joursCuisineAuto(7)); return s; };
test('batch : peu de préparations, en grandes quantités, dans le budget et sans tofu', () => {
  for (const g of [1, 2, 3, 4, 5, 6]) {
    const pr = profil({ exclus: ['tofu'], platsCuisine: 2 }), s = lots({ budget: 60 }), r = planifie(pr, s, {}, g), f = M.fournees(s, pr.appareils);
    assert.ok(r.cout <= 60, r.cout); assert.equal(f.length, 2);
    for (const x of f) {
      const b = x.prep.filter(k => !/^[fl]:/.test(k.id));
      assert.ok(b.length <= 2, g + ' ' + b.map(k => k.nom)); assert.ok(x.prep.length <= 6, g + ' ' + x.prep.map(k => k.nom));
    }
    for (const y of s.repas) { assert.ok(PLATS[y.plat].lot); assert.ok(!PLATS[y.plat].familles.includes('tofu')); }
    assert.ok(new Set(s.repas.map(y => PLATS[y.plat].prot)).size >= 2, 'une seule protéine, graine ' + g);
  }
});
test('batch : les quantités des fournées correspondent aux portions', () => {
  const s = lots({ n: 3, budget: 200 }); planifie(profil(), s);
  const tot = M.besoins(s.repas, s.jours), q = {};
  for (const x of M.fournees(s, profil().appareils)) for (const k of x.prep) for (const i in k.q) q[i] = (q[i] || 0) + k.q[i];
  for (const r of s.repas) for (const i in PLATS[r.plat].minIng) q[i] = (q[i] || 0) + PLATS[r.plat].minIng[i] * 3;
  for (const i in tot) assert.ok(Math.abs(tot[i] - q[i]) < 0.01, i);
});
test('batch : au-delà de 3 jours la portion passe au congélateur, et le midi à emporter vient de la fournée précédente', () => {
  const s = lots({ cuisine: [0], budget: 60 }); planifie(profil(), s);
  for (const r of s.repas) assert.equal(M.aCongeler(r), r.slots[0].d > 3);
  const t = lots({ cuisine: [0, 3], midi: ['maison', 'maison', 'maison', 'emporter', 'maison', 'maison', 'maison'] });
  assert.equal(t.repas.find(r => r.id === '3midi').c, 0); assert.equal(t.repas.find(r => r.id === '3soir').c, 3);
});
test('batch : changer une préparation la remplace dans tous ses repas', () => {
  const s = lots({ budget: 60 }); planifie(profil(), s);
  const b = PLATS[s.repas[0].plat].base, l = M.remplacantsLot(ctx, profil(), s, {}, 0, b);
  assert.ok(l.length > 3);
  for (const x of l) s.repas.forEach((r, i) => { if (r.c === 0) assert.notEqual(PLATS[x.choix[i]].base, b); else assert.equal(x.choix[i], r.plat); });
});
test('batch : un seul plat principal par jour de cuisine par défaut, et il change d’une cuisine à l’autre', () => {
  for (const o of [{}, { aimes: [] }, { allergenes: ['lait', 'gluten'] }, { appareils: ['plaques'] }, { vege: true }]) for (let g = 1; g < 9; g++) {
    const midi = ['maison', 'maison', 'emporter', 'absent', 'emporter', 'maison', 'maison'], s = lots({ budget: 60, midi }), r = planifie(profil(o), s, {}, g);
    const par = {}; for (const x of s.repas) (par[x.c] ||= new Set()).add(PLATS[x.plat].base);
    for (const c in par) assert.equal(par[c].size, 1, JSON.stringify(o) + g);
    assert.notDeepEqual([...par[0]], [...par[4]]); assert.ok(r.cout <= 60);
  }
});
test('reproposer donne vraiment d’autres menus', () => {
  const vus = new Set();
  for (let g = 1; g <= 12; g++) { const s = lots({ budget: 60 }); planifie(profil(), s, {}, g); vus.add([...new Set(s.repas.map(r => PLATS[r.plat].base))].join('+')); }
  assert.ok(vus.size >= 8, [...vus].join(' | '));
});
test('fruits de saison : selon le mois, le nombre de personnes et les jours présents, comptés dans le budget', () => {
  const pr = profil(), jan = M.fruitsDeSaison(pr, '2027-01-02');
  assert.ok(jan.includes('pomme') && jan.includes('clementine') && !jan.includes('fraise') && !jan.includes('peche'));
  assert.ok(M.fruitsDeSaison(pr, '2027-06-02').includes('fraise'));
  for (let m = 1; m <= 12; m++) assert.ok(M.fruitsDeSaison(pr, `2027-${String(m).padStart(2, '0')}-10`).length >= 2, 'mois ' + m);
  assert.ok(!M.fruitsDeSaison(profil({ exclus: ['kiwi'] }), '2027-01-02').includes('kiwi'));
  const s = lots({ budget: 60 }); s.jours[5].n = 4; s.jours[6].midi = s.jours[6].soir = 'absent'; s.repas = M.creerLots(s.jours, [0, 4]);
  assert.equal(M.portionsFruits(s.jours, 2), 2 * (5 + 4));
  const r0 = planifie(pr, s), plats = s.repas.map(r => r.plat), avant = M.panier(ctx, s).total;
  s.fruits = { parJour: 2, choix: ['pomme', 'kiwi'] };
  assert.equal(M.besoinsFruits(s).pomme, 9 * 160); assert.deepEqual(s.repas.map(r => r.plat), plats);
  assert.ok(Math.abs(M.panier(ctx, s).total - avant - 9 * 0.4 - 9 * 0.4) < 0.01);
  const r = planifie(pr, s); assert.ok(r.cout <= 60); assert.equal(M.panier(ctx, s).total, r.cout);
  const st = M.rangerCourses({}, M.panier(ctx, s).lignes, {}, s); assert.equal(M.panier(ctx, s, st).total, 0);
  assert.equal(M.cloturer(ctx, s, st, '2027-01-11').pomme, undefined);
});

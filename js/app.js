import { ING, FRUITS, RAYONS, ALLERGENES, PROTEINES, APPAREILS, VARIANTES } from './ingredients.js';
import { PLATS, cuisson } from './plats.js';
import * as M from './moteur.js';
import { assiette } from './assiette.js';
import * as S from './stockage.js';
import { lireTicket, lecteur } from './ticket.js';

const $ = s => document.querySelector(s);
const h = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const eur = n => (n || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
const J = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const TM = { matin: 'Matin', midi: 'Midi', soir: 'Soir' }, ETATS = { maison: 'Chez moi', emporter: 'À emporter', absent: 'Pas là', pret: 'Déjà prêt' };
const EXCLUS = { ...PROTEINES, tofu: 'Tofu' };
const ENSEIGNES = ['Intermarché', 'Super U', 'E.Leclerc', 'Carrefour', 'Auchan', 'Lidl', 'Aldi', 'Monoprix', 'Casino', 'Autre'];
const nomJour = d => J[M.jourSemaine(d)];
const dateCourte = d => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const maj1 = s => s[0].toUpperCase() + s.slice(1);
const pers = n => `${n} personne${n > 1 ? 's' : ''}`;

/* ---------- État ---------- */
const nouveauFoyer = nom => ({ nom, pret: false, personnes: 1, budget: 50, appetit: 1, magasin: { enseigne: 'Intermarché', ville: '' }, appareils: ['plaques'], allergenes: [], exclus: [], aimes: [], favoris: [], bannis: [],
  vege: false, batch: true, joursCuisine: null, double: true, petitdej: false, jourCourses: 5, habitudes: J.map(() => ({ matin: 'maison', midi: 'maison', soir: 'maison' })), stock: {}, prep: null, sem: null, recents: [], historique: [] });
const neuf = () => ({ v: 1, maj: 0, actif: 'f1', foyers: { f1: nouveauFoyer('Chez moi') }, perso: {}, prix: {}, appris: {} });
let E = S.lire() || neuf();
let onglet = ['semaine', 'courses', 'plats', 'profil'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'semaine';
let ui = { cherche: '', filtre: '', ticket: null, combien: 25, occupe: '' };
const F = () => E.foyers[E.actif];
const prixMag = () => (E.prix[M.cleMagasin(F().magasin)] ||= {});
const ctx = () => ({ perso: E.perso, prix: E.prix[M.cleMagasin(F().magasin)] || {} });
const sauve = (redessine = true) => { S.ecrire(E); if (redessine) dessine(); };
const magasin = f => f.magasin.enseigne + (f.magasin.ville ? ' ' + f.magasin.ville : '');
const indiceAuj = s => Math.max(0, M.ecart(s.debut, M.aujourdhui()));

function qte(x, q) {
  if (x.u === 'u') return `${Math.ceil(q * 2 - 0.01) / 2}`.replace('.', ',');
  if (x.cons === 'B' && q < 12) return q < 2.5 ? '1 pincée' : q < 6 ? '1 c. à café' : '1 c. à soupe';
  return q >= 1000 ? `${(Math.round(q / 50) / 20).toLocaleString('fr-FR')} kg` : `${q < 30 ? Math.round(q) : Math.round(q / 5) * 5} g`;
}
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('la'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('la'), 3200); };
const puces = (act, obj, actifs, cls = '') => `<div class="puces">${Object.entries(obj).map(([k, v]) => `<button class="p ${cls}" data-a="${act}" data-v="${h(k)}" aria-pressed="${actifs.includes(k)}">${h(v)}</button>`).join('')}</div>`;
const pas = (act, v, n, nom) => `<span class="pas"><button data-a="${act}" data-v="${v}" data-n="-1" aria-label="Moins, ${h(nom)}">−</button><b>${n}</b><button data-a="${act}" data-v="${v}" data-n="1" aria-label="Plus, ${h(nom)}">+</button></span>`;

/* ---------- Semaine ---------- */
const batch = f => f.batch ?? true;
const jourCourses = f => f.jourCourses ?? 5;
/** Prépare la grille des repas, des courses choisies jusqu'aux suivantes. Garde les choix déjà faits pour les mêmes dates. */
function nouvellePrep(debut, fin = M.finsPossibles(debut, jourCourses(F()))[0], garder = true) {
  const f = F(), deja = Object.fromEntries((garder && f.prep?.jours || []).map(j => [j.date, j])), avant = garder && f.prep?.debut === debut && f.prep.cuisine;
  f.prep = { debut, budget: f.prep?.budget ?? f.budget, jours: Array.from({ length: M.ecart(debut, fin) }, (_, d) => {
    const date = M.plusJours(debut, d), ha = f.habitudes[M.jourSemaine(date)];
    return deja[date] || { date, n: ha.n || f.personnes, matin: f.petitdej ? ha.matin : 'absent', midi: ha.midi, soir: ha.soir, ...dejaPret(f, debut, date) };
  }) };
  const j = f.prep.jours, hab = f.joursCuisine && j.filter(x => f.joursCuisine.includes(M.jourSemaine(x.date))).map(x => x.date);
  f.prep.cuisine = (avant || []).filter(d => d >= debut && d < fin);
  if (!f.prep.cuisine.length) f.prep.cuisine = hab?.length ? hab : M.joursCuisineAuto(j.length).map(d => j[d].date);
}
/** Courses avancées : les portions déjà cuisinées pour ces jours-là ne sont pas à refaire. */
function dejaPret(f, debut, date) {
  const s = f.sem, o = {};
  if (!s?.courses) return o;
  for (const r of s.repas) { const x = r.slots[0]; if (M.enLot(r) && !r.saute && s.jours[x.d].date === date && s.jours[r.c].date < debut) { o[x.t] = 'pret'; (o.pret ||= {})[x.t] = PLATS[r.plat].nom; } }
  return o;
}
/** Assemble la semaine à remplir ; les plats gardés restent à leur place. */
function construire(p, anciens = []) {
  const f = F(), ix = (p.cuisine || []).map(d => M.ecart(p.debut, d)).filter(d => d >= 0 && d < p.jours.length);
  const repas = batch(f) ? M.creerLots(p.jours, ix.length ? ix : M.joursCuisineAuto(p.jours.length)) : M.creerRepas(p.jours, f.double);
  for (const r of repas) { const v = anciens.find(a => a.verrou && a.slots[0].d === r.slots[0].d && a.slots[0].t === r.slots[0].t && a.slots.length === r.slots.length); if (v) Object.assign(r, { plat: v.plat, verrou: true }); }
  const s = { debut: p.debut, budget: p.budget, jours: p.jours, cuisine: p.cuisine, repas, manque: p.manque || {}, coche: {} };
  if (f.fruits?.actif) s.fruits = p.fruits || fruitsAuto(p.jours, p.debut);
  return s;
}
const fruitsAuto = (jours, debut) => { const f = F(), parJour = f.fruits?.parJour || 2; return { parJour, choix: M.choisirFruits(ctx(), f, debut, M.portionsFruits(jours, parJour)) }; };
/** Un aliment refusé disparaît aussi des fruits prévus. */
const sansFruitsRefuses = () => { const f = F(), s = f.sem; if (s?.fruits && !s.courses) { const ok = M.fruitsDeSaison(f, s.debut); s.fruits.choix = s.fruits.choix.filter(i => ok.includes(i)); } };
function blocFruits(f, s, c) {
  const on = !!s.fruits, tete = `<label class="rang" style="justify-content:flex-start;flex-wrap:nowrap;min-height:44px;cursor:pointer"><input class="coche" style="flex:none" type="checkbox" data-c="fruits" ${on ? 'checked' : ''}><h2>Fruits de saison</h2></label>`;
  if (!on) return `<section>${tete}<p class="aide">Coche pour ajouter à ta liste des fruits de saison pour la semaine. Leur prix compte dans ton budget.</p></section>`;
  const b = M.besoinsFruits(s), n = M.portionsFruits(s.jours, s.fruits.parJour), ids = Object.keys(b), vite = ids.filter(i => ING[i].jours < s.jours.length);
  const detail = ids.map(i => { const x = M.produit(c, i), k = b[i] / x.pack; return `<b>${x.cond.startsWith('pièce') ? Math.ceil(k - 0.01) + ' × ' : qte(x, b[i]) + ' de '}${h(x.nom.toLowerCase())}</b>`; }).join(', ');
  if (s.courses) return `<section><h2>Fruits de la semaine</h2><p style="margin-top:6px">${detail || 'Aucun'}</p></section>`;
  const saison = M.fruitsDeSaison(f, s.debut);
  return `<section>${tete}<div class="rang" style="margin-top:8px"><span>Portions par jour et par personne</span>${pas('fruitsJour', '', s.fruits.parJour, 'portions de fruits')}</div>
  <div class="puces">${saison.map(i => `<button class="p" data-a="fruit" data-v="${i}" aria-pressed="${s.fruits.choix.includes(i)}">${h(ING[i].nom)}</button>`).join('')}</div>
  <p style="margin-top:12px">${ids.length ? `${n} portions : ${detail}.` : 'Choisis au moins un fruit.'}${vite.length ? ` Mange d’abord : ${h(vite.map(i => ING[i].nom.toLowerCase()).join(', '))}.` : ''}</p></section>`;
}
const finPrep = p => M.plusJours(p.debut, p.jours.length);
function vueJours() {
  const f = F(), p = f.prep, mom = f.petitdej ? ['matin', 'midi', 'soir'] : ['midi', 'soir'], fin = finPrep(p), auj = M.aujourdhui(), hab = M.prochainJour(auj, jourCourses(f));
  const nb = p.jours.reduce((s, j) => s + mom.filter(t => !['absent', 'pret'].includes(j[t]) && j.n > 0).length, 0), fins = [...new Set([...M.finsPossibles(p.debut, jourCourses(f)), fin])].sort();
  const date = (d, a, actif) => `<button class="p" data-a="${a}" data-v="${d}" aria-pressed="${d === actif}">${d === auj ? 'Aujourd’hui' : maj1(dateCourte(d))}</button>`;
  return `<div class="puces">${[...new Set([auj, hab])].map(d => date(d, 'debut', p.debut)).join('')}</div>
  <p style="margin-top:16px;font-weight:600">${fins.length > 1 ? 'Courses suivantes' : `Courses suivantes : ${dateCourte(fin)}`}</p>${fins.length > 1 ? `<div class="puces" style="margin-top:6px">${fins.map(d => date(d, 'fin', fin)).join('')}</div>` : ''}
  <p class="aide" style="margin-top:6px">${p.jours.length} jours à prévoir, jusqu’à ${nomJour(M.plusJours(fin, -1))} soir inclus. Les repas du ${dateCourte(fin)} viendront des courses suivantes.</p>
  ${batch(f) ? `<h2 style="margin-top:26px">Quand cuisines-tu ?</h2><p class="aide" style="margin-top:6px">Tu prépares tout en quantité ces jours-là, puis tu n’as plus qu’à réchauffer. Au-delà de 3 jours au frigo, les portions passent au congélateur.</p><div class="puces">${p.jours.map(j => `<button class="p" data-a="cuisine" data-v="${j.date}" aria-pressed="${(p.cuisine || []).includes(j.date)}">${maj1(nomJour(j.date))}${p.jours.length > 7 ? ' ' + +j.date.slice(8) : ''}</button>`).join('')}</div><p style="margin-top:16px;font-weight:600">Plats principaux à chaque cuisine</p><div class="puces" style="margin-top:6px">${[[1, 'Un seul'], [2, 'Deux']].map(([n, t]) => `<button class="p" data-a="platsCuisine" data-v="${n}" aria-pressed="${(f.platsCuisine ?? 1) === n}">${t}</button>`).join('')}</div><p class="aide" style="margin-top:6px">${(f.platsCuisine ?? 1) === 1 ? 'Le même plat jusqu’à la cuisine suivante, avec des accompagnements qui changent un peu.' : 'Deux plats à alterner jusqu’à la cuisine suivante.'}</p>` : ''}
  <h2 style="margin-top:26px">Tes repas</h2><p class="aide" style="margin-top:6px">Touche un repas pour changer : chez toi, à emporter (préparé à l’avance) ou pas là. Tes choix sont retenus pour la fois suivante.</p>
  ${p.jours.map((j, d) => `<div class="jour"><div class="rang"><h3>${maj1(dateCourte(j.date))}</h3>${pas('pers', d, j.n, 'personnes ' + nomJour(j.date))}</div><div class="etats">${mom.map(t => `<button class="etat ${j[t]}" data-a="etat" data-v="${d}" data-t="${t}">${TM[t]}<b>${ETATS[j[t]]}</b></button>`).join('')}</div></div>`).join('')}
  <div class="pile" style="padding:18px 0"><button class="b plein" data-a="proposer" ${nb ? '' : 'disabled'}>${ui.occupe === 'menus' ? 'Je compose tes menus…' : `Proposer ${nb} repas`}</button>
  ${f.sem ? '<button class="b clair plein" data-a="annulePrep">Annuler</button>' : ''}</div>`;
}
function vuePrep() {
  const f = F(), p = f.prep;
  return `<header class="tete"><h1>Tes prochaines courses</h1><p>${h(f.nom)} · ${h(magasin(f))}</p></header>
  <section><div class="deux"><label class="ch" style="margin:0">Budget (€)<input id="budget" type="number" inputmode="decimal" min="1" data-c="budget" value="${p.budget}"></label>
  <label class="ch" style="margin:0">Date des courses<input id="debut" type="date" data-c="debut" min="${M.aujourdhui()}" value="${p.debut}"></label></div>
  <div id="jours">${vueJours()}</div></section>`;
}
function tete(f, s, pa) {
  const t = s.courses ? s.courses.paye ?? s.courses.total : pa.total, part = Math.min(100, t / s.budget * 100);
  return `<header class="tete"><div class="rang"><div><p style="margin:0">${s.courses ? (s.courses.paye ? 'Payé en caisse' : 'Courses faites, estimées à') : 'Courses estimées'}</p><div class="gros">${eur(t)} <small>sur ${eur(s.budget)}</small></div></div></div>
  <div class="jauge"><i style="width:${part}%"></i></div><p>${t > s.budget ? `Au-dessus du budget de ${eur(t - s.budget)}.` : `Il te reste ${eur(s.budget - t)}.`}${!s.courses && pa.reserve >= 1 ? ` ${eur(pa.reserve)} serviront aussi les semaines suivantes.` : ''}</p></header>`;
}
function vueSemaine() {
  const f = F();
  if (!f.pret) return vueAccueil();
  if (!f.sem && !f.prep) nouvellePrep(M.prochainJour(M.aujourdhui(), jourCourses(f)));
  // Une préparation laissée de côté, ou créée avant le jour de courses habituel, repart de la bonne date.
  if (f.prep && (f.prep.debut < M.aujourdhui() || (f.jourCourses === undefined && !f.sem))) { f.jourCourses ??= 5; nouvellePrep(M.prochainJour(M.aujourdhui(), f.jourCourses)); }
  if (f.prep) return vuePrep();
  const s = f.sem, c = ctx(), pa = M.panier(c, s, f.stock, f.appetit), auj = M.aujourdhui(), co = s.courses ? M.conseils(c, s, f.stock, f.appetit) : null;
  const plats = s.repas.filter(r => r.plat && r.type !== 'matin'), moy = Math.round(plats.reduce((a, r) => a + M.nutrition(c, PLATS[r.plat], f.appetit).prot, 0) / (plats.length || 1));
  let o = tete(f, s, pa);
  if (co && !s.geleFait && co.geler.length) o += `<div class="bande"><h2>À congeler en rentrant</h2><ul>${co.geler.map(g => `<li><b>${h(M.produit(c, g.id).nom)}, ${qte(ING[g.id], g.q)}</b>${g.repas.length ? ` pour ${[...new Set(g.repas.map(id => { const r = s.repas.find(r => r.id === id), x = r.slots[0]; return M.enLot(r) && ING[g.id].tags.length ? `la cuisine de ${nomJour(s.jours[r.c].date)}` : nomJour(s.jours[x.d].date) + ' ' + x.t; }))].join(', ')}` : ' en réserve'}</li>`).join('')}</ul><p>Toujours avant la date limite, en portions. Si le produit a déjà été congelé, ne le recongèle pas.</p><button class="b clair" style="margin-top:12px" data-a="gele">C’est fait</button></div>`;
  if (co?.alertes.length) o += `<div class="bande alerte"><h2>Ça risque de se perdre</h2>${[...new Map(co.alertes.map(a => [a.id + a.r, a])).values()].map(a => `<p style="margin-top:8px"><b>${h(M.produit(c, a.id).nom)}</b> : bon jusqu’à ${a.lim >= 0 ? nomJour(M.plusJours(s.debut, a.lim)) : 'avant les courses'}, prévu ${nomJour(s.jours[a.d].date)}. <button class="lien" data-a="remplacer" data-v="${a.r}">Changer ce plat</button></p>`).join('')}</div>`;
  o += `<section><div class="rang"><h2>${plats.length} repas, ${moy} g de protéines en moyenne</h2></div><div class="rang" style="margin-top:6px">${s.courses ? '<button class="lien" data-a="dates">Modifier les dates de péremption</button>' : '<button class="lien" data-a="encore">Tout reproposer</button><button class="lien" data-a="modifier">Budget et jours</button>'}</div>`;
  if (s.repas.some(r => !r.plat)) o += '<p class="doute">Certains repas n’ont aucun plat possible avec tes réglages. Retire une exclusion ou ajoute un appareil dans Profil.</p>';
  if (!s.courses && pa.total > s.budget) o += `<p class="doute">Je n’ai pas trouvé moins cher pour ces repas. Mets environ ${Math.ceil(pa.total)} €, retire un repas ou relance la proposition.</p>`;
  if (s.repas.some(r => r.plat && !M.convient({ ...f, bannis: [] }, PLATS[r.plat]))) o += `<p class="doute">Tes réglages ont changé : certains plats ne te conviennent plus. ${s.courses ? 'Change-les un par un.' : 'Touche « Tout reproposer ».'}</p>`;
  const four = M.fournees(s, f.appareils, f.appetit);
  const mains = x => new Set(x.repas.map(r => PLATS[r.plat].base)).size;
  if (!s.courses && batch(f) && !s.repas.some(r => r.verrou) && four.some(x => mains(x) > (f.platsCuisine ?? 1))) o += '<div class="bande" style="margin:16px 0 0;border-radius:16px"><b>Ces menus prévoient plusieurs plats par jour de cuisine.</b><br>L’appli peut maintenant n’en faire qu’un.<br><button class="b clair" style="margin-top:12px" data-a="encore">Tout reproposer</button></div>';
  if (four.length) o += `<h2 style="margin-top:22px">${four.length > 1 ? `Tu cuisines ${four.length} fois` : 'Tu cuisines une fois'}</h2>${four.map(x => `<button class="lot" data-a="fournee" data-v="${x.c}"><span class="rang"><b>${s.jours[x.c].date === auj ? 'Aujourd’hui' : maj1(dateCourte(s.jours[x.c].date))}</b><span>environ ${duree(x.min)}</span></span><ul>${x.prep.map(k => `<li><b>${k.portions} portion${k.portions > 1 ? 's' : ''}</b> ${h(k.nom)}</li>`).join('')}</ul><span class="lien">Quantités et étapes</span></button>`).join('')}<h2 style="margin-top:28px">Tes repas</h2>`;
  s.jours.forEach((j, d) => {
    const ici = s.repas.flatMap(r => r.slots.map(x => ({ r, x }))).filter(y => y.x.d === d).sort((a, b) => M.MOMENTS.indexOf(a.x.t) - M.MOMENTS.indexOf(b.x.t));
    const pr = Object.entries(j.pret || {}).filter(([t]) => j[t] === 'pret');
    if (!ici.length && !pr.length) return;
    o += `<h3 class="jt ${j.date === auj ? 'auj' : ''}">${j.date === auj ? 'Aujourd’hui, ' + nomJour(j.date) : maj1(dateCourte(j.date))}${j.n > 1 ? ` · ${pers(j.n)}` : ''}</h3>`;
    for (const [t, n] of pr) o += `<p style="padding:12px 0;border-bottom:1px solid var(--ligne)"><span class="aide">${TM[t]}, déjà cuisiné</span><br>${h(n)}</p>`;
    for (const { r, x } of ici) {
      if (!r.plat) { o += `<p class="aide" style="padding:12px 0">${TM[x.t]} : aucun plat possible</p>`; continue; }
      const p = PLATS[r.plat], n = M.nutrition(c, p, f.appetit), cu = cuisson(p, f.appareils), second = r.slots.indexOf(x) > 0, seul = r.emporter && r.slots.length === 1 && x.t !== 'soir';
      const note = second ? 'Déjà cuisiné la veille, à emporter' : seul ? 'À préparer la veille' : r.slots.length > 1 ? 'Cuisine aussi le repas de demain midi' : '', lot = M.enLot(r), pretAvant = lot && r.c < x.d, dg = !lot && co?.decongeler[r.id], noteLot = !lot ? '' : M.aCongeler(r) ? 'Portion au congélateur : sors-la la veille' : pretAvant ? `Déjà cuisiné ${nomJour(s.jours[r.c].date)}, à réchauffer` : '';
      o += `<button class="repas ${r.saute ? 'saute' : ''}" data-a="voir" data-v="${r.id}">${assiette(p)}<span><span class="m">${TM[x.t]}${second ? '' : lot ? ` · ${minute(p, f)} min` : ` · ${cu?.min ?? '?'} min`} · ${n.prot} g prot. · ${eur(n.cout)}/pers.${r.verrou ? ' · gardé' : ''}</span><h3>${h(p.nom)}</h3>${note && !lot ? `<span class="note">${note}</span>` : ''}${noteLot ? `<span class="note pret">${noteLot}</span>` : ''}${M.convient({ ...f, bannis: [] }, p) ? '' : '<span class="note" style="display:block">Ne convient plus à tes réglages</span>'}${dg && !second ? `<span class="note" style="display:block">Sors du congélateur la veille : ${h(dg.map(i => M.produit(c, i).nom.toLowerCase()).join(', '))}</span>` : ''}</span></button>`;
    }
  });
  o += `<div class="pile" style="padding:20px 0">${s.courses ? '<button class="b plein" data-a="suivante">Préparer les prochaines courses</button>' : '<button class="b plein" data-a="onglet" data-v="courses">Voir la liste de courses</button>'}</div></section>`;
  return o;
}
const duree = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`;
/** Temps au moment du repas quand le reste est déjà cuisiné. */
const minute = (p, f) => Math.max(4, ...p.comp.filter(c => c.minute).map(c => Math.min(...c.modes.filter(m => m[0] === '-' || f.appareils.includes(m[0])).map(m => m[1]))).filter(Number.isFinite));
function fournee(c) {
  const f = F(), s = f.sem, x = M.fournees(s, f.appareils, f.appetit).find(y => y.c === +c), cx = ctx(), co = s.courses && M.conseils(cx, s, f.stock, f.appetit);
  const gel = co ? [...new Set(x.repas.flatMap(r => co.decongeler[r.id] || []))] : [], der = s.jours[Math.min(s.jours.length - 1, x.c + M.FRIGO)].date;
  feuille(`${titreF(`Cuisine de ${nomJour(s.jours[x.c].date)}`)}<p class="aide">Environ ${duree(x.min)}, en menant les cuissons de front. Cuis en plusieurs fois si la poêle ou l’air fryer est plein.</p>
  ${gel.length ? `<p class="doute" style="margin-top:10px">La veille, sors du congélateur : ${h(gel.map(i => M.produit(cx, i).nom.toLowerCase()).join(', '))}.</p>` : ''}
  ${x.prep.map(k => `<h3>${maj1(h(k.nom))}, ${k.portions} portion${k.portions > 1 ? 's' : ''}</h3><ul class="ing">${Object.entries(k.q).map(([i, q]) => `<li><span>${h(M.produit(cx, i).nom)}</span><b>${qte(ING[i], q)}</b></li>`).join('')}</ul><ol style="margin-top:8px">${k.etapes.map(e => `<li>${h(e)}</li>`).join('')}</ol>${k.id.startsWith('f:') || k.id.startsWith('l:') ? '' : `<button class="lien" data-a="lot" data-v="${x.c}" data-b="${k.id.replace('b:', '')}">Changer cette préparation</button>`}`).join('')}
  <h3>Répartis en portions</h3><ul style="margin:0;padding-left:20px"><li><b>${x.frigo} au frigo</b>, à manger au plus tard ${nomJour(der)}.</li>${x.congel ? `<li><b>${x.congel} au congélateur</b>, à sortir la veille au frigo.</li>` : ''}<li>Mets-les au froid dans les 2 heures après la cuisson.</li><li>Réchauffe-les bien chaudes, une seule fois.</li></ul>
  <h3>Assiettes prévues</h3><ul class="ing">${x.repas.map(r => `<li><span>${maj1(nomJour(s.jours[r.slots[0].d].date))} ${r.slots[0].t}</span><span style="text-align:right">${h(PLATS[r.plat].nom)}</span></li>`).join('')}</ul>`);
}
function changerLot(c, base) {
  const f = F(), l = M.remplacantsLot(ctx(), f, f.sem, f.stock, +c, base);
  ui.lot = l;
  feuille(`${titreF('Changer cette préparation')}<p class="aide">Elle sera remplacée dans tous les repas de la cuisine de ${nomJour(f.sem.jours[c].date)}. Le prix indiqué est l’effet sur les courses.</p>${l.map((x, k) => { const p = PLATS[x.id]; return `<button class="repas" data-a="lotOk" data-v="${k}">${assiette(p)}<span><span class="m">${M.nutrition(ctx(), p, f.appetit).prot} g prot. · ${x.ecart > 0.004 ? '+' + eur(x.ecart) : x.ecart < -0.004 ? '−' + eur(-x.ecart) : 'même prix'}</span><h3>${h(p.titre)}</h3></span></button>`; }).join('') || '<p style="padding:20px 0">Aucune autre préparation possible avec tes réglages.</p>'}`);
}
/* Installation sur l'écran d'accueil (version en ligne seulement) */
const EN_LIGNE = !window.claude, IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installee = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let invite = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; if (!$('#feuille').open && document.activeElement?.tagName !== 'INPUT') dessine(); });
addEventListener('appinstalled', () => { invite = null; dessine(); });
const blocInstall = () => !EN_LIGNE || installee() ? '' : `<div class="bande" style="margin-top:0"><h2>Installe l’appli sur ton téléphone</h2>${invite ? '<button class="b clair" style="margin-top:12px" data-a="installer">Installer</button>' : IOS ? '<p style="margin-top:8px">Dans Safari, touche le bouton Partager, puis « Sur l’écran d’accueil ». Fais-le avant de remplir tes réglages : l’appli installée a sa propre mémoire.</p>' : '<p style="margin-top:8px">Dans Chrome, touche le menu ⋮ en haut à droite, puis « Ajouter à l’écran d’accueil » ou « Installer l’application ».</p>'}</div>`;
const formRestaurer = () => '<form data-f="importer" class="pile"><textarea name="t" rows="3" aria-label="Sauvegarde à restaurer" placeholder="Colle une sauvegarde ici"></textarea><button class="b clair plein">Restaurer</button></form>';
function vueAccueil() {
  return `${blocInstall()}<header class="tete"><h1>Des menus simples, protéinés, dans ton budget</h1><p>Règle ton foyer une fois. Tout reste modifiable ensuite.</p></header>${Object.keys(E.foyers).length === 1 ? `<section><details><summary>J’ai déjà une sauvegarde</summary>${formRestaurer()}</details></section>` : ''}${formProfil()}<section><button class="b plein" data-a="pret">Continuer</button>${Object.keys(E.foyers).length > 1 ? '<button class="b clair plein" style="margin-top:10px" data-a="supprOk">Annuler ce foyer</button>' : ''}</section>`;
}

/* ---------- Fiche d'un repas ---------- */
function feuille(html) { const d = $('#feuille'); d.innerHTML = `<div class="f">${html}</div>`; if (!d.open) d.showModal(); d.scrollTop = 0; }
const ferme = () => $('#feuille').close();
const titreF = t => `<div class="rang"><h2>${t}</h2><button class="x" data-a="ferme" aria-label="Fermer">✕</button></div>`;
function voir(idR, idP) {
  const f = F(), c = ctx(), r = idR && f.sem?.repas.find(x => x.id === idR), p = PLATS[r ? r.plat : idP], n = M.nutrition(c, p, f.appetit), cu = cuisson(p, f.appareils);
  const np = r ? M.portions(r, f.sem.jours) : 1, q = (i, v) => v * np * (ING[i].u === 'u' ? 1 : f.appetit);
  feuille(`${titreF(h(p.nom))}${assiette(p)}${r && M.enLot(r) && r.c < r.slots[0].d ? `<p style="text-align:center;margin-bottom:12px"><b>${M.aCongeler(r) ? 'Sors la portion du congélateur la veille' : `Déjà cuisiné ${nomJour(f.sem.jours[r.c].date)}`}, réchauffe bien.</b>${p.comp.some(k => k.minute) ? ` À préparer au moment : ${h(p.comp.filter(k => k.minute).map(k => k.nom).join(' et '))}.` : ''}</p>` : ''}<div class="trois"><div><b>${n.prot} g</b><span>protéines</span></div><div><b>${n.kcal}</b><span>kcal</span></div><div><b>${eur(n.cout)}</b><span>par pers.</span></div></div>
  <h3>Pour ${np} portion${np > 1 ? 's' : ''}</h3><ul class="ing">${Object.entries(p.ing).map(([i, v]) => `<li><span>${h(M.produit(c, i).nom)}</span><b>${qte(ING[i], q(i, v))}</b></li>`).join('')}</ul>
  <h3>${cu ? `Préparation, ${cu.min} min environ` : 'Impossible avec tes appareils'}</h3>${cu ? `<ol>${cu.etapes.map(e => `<li>${h(e)}</li>`).join('')}</ol>` : ''}
  ${p.allergenes.length ? `<p class="aide" style="margin-top:14px">Contient ou peut contenir : ${p.allergenes.map(a => ALLERGENES[a].toLowerCase()).join(', ')}. Vérifie toujours l’étiquette.</p>` : ''}
  <div class="pile" style="margin-top:20px">${r ? `<button class="b plein" data-a="remplacer" data-v="${r.id}">Changer ce repas</button>${M.enLot(r) ? `<button class="b clair plein" data-a="lot" data-v="${r.c}" data-b="${p.base}">Changer la préparation pour tous ses repas</button>` : ''}<div class="deux"><button class="b clair" data-a="verrou" data-v="${r.id}">${r.verrou ? 'Ne plus garder' : 'Garder ce plat'}</button>${f.sem.courses ? `<button class="b clair" data-a="saute" data-v="${r.id}">${r.saute ? 'Mangé finalement' : 'Pas mangé'}</button>` : `<button class="b clair" data-a="aimePas" data-v="${p.base}" data-r="${r.id}">Je n’aime pas</button>`}</div>` : ''}
  <button class="b ${f.favoris.includes(p.base) ? 'jaune' : 'clair'} plein" data-a="favori" data-v="${p.base}" data-r="${r ? r.id : ''}" data-p="${p.id}">${f.favoris.includes(p.base) ? 'Dans tes préférés' : 'Ajouter à mes préférés'}</button></div>`);
}
function remplacer(id) {
  const f = F(), l = M.remplacants(ctx(), reglages(f), f.sem, f.stock, id);
  feuille(`${titreF('Changer ce plat')}<p class="aide">${f.sem.courses ? 'Le prix indiqué est ce qu’il faudrait racheter.' : 'Le prix indiqué est l’effet sur le total de tes courses.'}</p>${l.map(x => { const p = PLATS[x.id], n = M.nutrition(ctx(), p, f.appetit); return `<button class="repas" data-a="choisir" data-v="${id}" data-p="${x.id}">${assiette(p)}<span><span class="m">${cuisson(p, f.appareils).min} min · ${n.prot} g prot. · ${x.ecart > 0.004 ? '+' + eur(x.ecart) : x.ecart < -0.004 ? '−' + eur(-x.ecart) : 'même prix'}</span><h3>${h(p.nom)}</h3></span></button>`; }).join('') || '<p style="padding:20px 0">Aucun autre plat possible avec tes réglages.</p>'}`);
}
const reglages = f => ({ ...f });

/* ---------- Courses ---------- */
function vueCourses() {
  const f = F(), s = f.sem;
  if (!s || f.prep) return `<header class="tete"><h1>Liste de courses</h1></header><section class="pile"><p>Choisis d’abord tes menus, la liste se remplit toute seule.</p><button class="b plein" data-a="onglet" data-v="semaine">Choisir mes menus</button></section>${blocTicket(f)}${blocReserves(f)}`;
  const c = ctx(), pa = M.panier(c, s, f.stock, f.appetit), achats = pa.lignes.filter(l => !l.base), base = pa.lignes.filter(l => l.base), coche = s.coche ||= {};
  let o = tete(f, s, pa) + (s.courses && !s.fruits ? '' : blocFruits(f, s, c)) + '<section>';
  if (s.courses && !achats.length) o += '<h2>Tout est acheté</h2><p class="aide">Si tu changes un plat, ce qui manque apparaîtra ici.</p>';
  else {
    o += `<div class="rang"><h2>${s.courses ? 'À racheter' : `${achats.length} articles`}</h2><button class="lien" data-a="copier">Copier la liste</button></div><p class="aide">${pa.reels ? `${pa.reels} prix sur ${pa.achats} viennent de tes tickets, les autres sont estimés.` : 'Prix estimés pour l’instant. Touche un prix pour le corriger, ou ajoute ton ticket après les courses.'}</p>`;
    for (const ra of RAYONS) {
      const l = achats.filter(x => x.x.rayon === ra).sort((a, b) => a.x.nom.localeCompare(b.x.nom));
      if (l.length) o += `<h3 style="margin-top:22px">${ra}</h3>${l.map(x => `<div class="art ${coche[x.id] ? 'ok' : ''}"><input type="checkbox" id="c-${x.id}" data-c="coche" data-v="${x.id}" ${coche[x.id] ? 'checked' : ''}><label for="c-${x.id}">${x.paquets > 1 ? `<b>${x.paquets} ×</b> ` : ''}${h(x.x.nom)}<small>${h(cond(x.x))}, besoin de ${qte(x.x, x.besoin)}</small></label><button class="prix ${x.x.reel ? 'reel' : ''}" data-a="prix" data-v="${x.id}" aria-label="Corriger le prix de ${h(x.x.nom)}">${eur(x.prix)}<br><small>${x.x.reel ? 'ticket' : 'estimé'}</small></button></div>`).join('')}`;
    }
  }
  if (base.length && !s.courses) o += `<h3 style="margin-top:26px">Placard : coche ce qu’il te manque</h3><p class="aide">Non compté tant que tu ne le coches pas.</p>${base.sort((a, b) => a.x.nom.localeCompare(b.x.nom)).map(x => `<div class="art"><input type="checkbox" id="m-${x.id}" data-c="manque" data-v="${x.id}" ${s.manque?.[x.id] ? 'checked' : ''}><label for="m-${x.id}">${h(x.x.nom)}</label><button class="prix ${x.x.reel ? 'reel' : ''}" data-a="prix" data-v="${x.id}">${eur(x.x.prix)}<br><small>${x.x.reel ? 'ticket' : 'estimé'}</small></button></div>`).join('')}`;
  if (achats.length) o += `<div style="padding:22px 0 0"><button class="b plein" data-a="faites">J’ai fait mes courses</button></div>`;
  if (s.courses) o += '<button class="lien" data-a="defaire">Je n’ai pas encore fait les courses, annuler</button>';
  return o + '</section>' + blocTicket(f) + blocReserves(f);
}
const cond = x => x.pack === ING[x.id].pack ? x.cond : x.u === 'u' ? `paquet de ${x.pack}` : `paquet de ${x.pack} g`;
function blocTicket(f) {
  return `<section><h2>Corriger les prix avec un ticket</h2><p class="aide" style="margin:6px 0 12px">Prends ton ticket en photo bien à plat. Tu vérifies, puis les vrais prix remplacent les estimations pour ${h(magasin(f))}.</p>
  <label class="b jaune plein" style="display:flex;align-items:center;justify-content:center;cursor:pointer">${ui.occupe && ui.occupe !== 'menus' ? h(ui.occupe) : 'Ajouter mon ticket'}<input type="file" accept="image/*" multiple data-c="photo" ${ui.occupe ? 'disabled' : ''} style="position:absolute;opacity:0;width:1px;height:1px;min-height:0;padding:0"></label><p class="aide" style="margin-top:8px">Ticket long : ajoute plusieurs photos d’un coup.</p></section>`;
}
function blocReserves(f) {
  const l = Object.keys(f.stock);
  if (!l.length) return '';
  const c = ctx();
  return `<section><details><summary>Mes réserves (${l.length})</summary><p class="aide">Déduit de la prochaine liste. Corrige si ce n’est plus exact, 0 pour retirer.</p>${l.sort((a, b) => ING[a].nom.localeCompare(ING[b].nom)).map(i => `<div class="art" style="grid-template-columns:1fr 110px"><label for="s-${i}">${h(M.produit(c, i).nom)}<small>${f.stock[i].congele ? 'congelé' : f.stock[i].dlc ? 'jusqu’au ' + new Date(f.stock[i].dlc + 'T12:00').toLocaleDateString('fr-FR') : ''}${f.sem?.courses ? ' avant les repas de la semaine' : ''}</small></label><input id="s-${i}" type="number" inputmode="numeric" min="0" data-c="stock" data-v="${i}" value="${Math.round(f.stock[i].q)}" aria-label="Quantité en ${ING[i].u === 'u' ? 'pièces' : 'grammes'}"></div>`).join('')}</details></section>`;
}
/** Réglage d'un produit : prix, contenance, version (crème à 4 %…). */
function ficheProduit(id) {
  const x = M.produit(ctx(), id), v = VARIANTES[id] || [];
  feuille(`${titreF(h(x.nom))}<p class="aide">${x.reel ? `Prix relevé le ${new Date(x.datePrix + 'T12:00').toLocaleDateString('fr-FR')}` : 'Prix estimé'} · ${h(magasin(F()))}</p>
  ${v.length ? `<h3>Quelle version achètes-tu ?</h3><div class="puces" style="margin-top:0">${v.map((y, k) => `<button class="p" data-a="variante" data-v="${id}" data-n="${k}" aria-pressed="${x.nom === y[0]}">${h(y[0])}</button>`).join('')}</div>` : ''}
  <form data-f="produit" data-v="${id}"><label class="ch">Nom du produit que tu prends<input name="nom" value="${h(x.nom)}" maxlength="60"></label>
  <div class="deux"><label class="ch">Prix payé (€)<input name="prix" type="number" step="0.01" min="0.01" inputmode="decimal" value="${x.prix}"></label><label class="ch">${x.u === 'u' ? 'Pièces par paquet' : 'Contenu (g ou ml)'}<input name="pack" type="number" step="any" min="1" inputmode="decimal" value="${x.pack}"></label>
  <label class="ch">Calories ${x.u === 'u' ? 'par pièce' : 'pour 100 g'}<input name="kcal" type="number" step="any" min="0" inputmode="decimal" value="${x.kcal}"></label><label class="ch">Protéines ${x.u === 'u' ? 'par pièce' : 'pour 100 g'}<input name="prot" type="number" step="any" min="0" inputmode="decimal" value="${x.prot}"></label></div>
  <p class="aide" style="margin-top:10px">Les menus et calories sont recalculés avec ton produit. Si ta version contient un autre allergène, retire ce produit dans Profil.</p>
  <div class="pile" style="margin-top:16px"><button class="b plein">Enregistrer</button>${E.perso[id] || x.reel ? `<button type="button" class="b clair plein" data-a="defaut" data-v="${id}">Revenir aux valeurs de départ</button>` : ''}</div></form>`);
}
const aDater = l => l.filter(x => ING[x.id].cons === 'F' && (ING[x.id].rayon !== 'Fruits et légumes' || ['salade', 'champignons', 'tomates_c'].includes(x.id)));
function demandeDates(lignes, modif) {
  const f = F(), l = aDater(lignes), c = ctx();
  feuille(`${titreF('Quelles dates sur les emballages ?')}<p class="aide">Je réorganise la semaine pour que rien ne se perde. Laisse vide si tu ne sais pas, je compte une durée habituelle.</p><form data-f="dates" data-v="${modif ? 1 : ''}">${l.map(x => `<label class="ch">${h(M.produit(c, x.id).nom)}<input type="date" name="${x.id}" min="${f.sem.debut}" value="${modif ? f.stock[x.id]?.dlc || '' : ''}"></label>`).join('') || '<p style="padding:16px 0">Aucun produit frais avec une date cette fois.</p>'}<button class="b plein" style="margin-top:20px">Organiser ma semaine</button></form>`);
}

/* ---------- Ticket ---------- */
async function photo(fichiers) {
  const liste = [...fichiers];
  if (!liste.length) return;
  const avance = t => { ui.occupe = t; dessine(); };
  try {
    const r = M.verifierTicket(ctx(), await lireTicket(liste, E.appris, avance));
    for (const a of r.articles) { const k = M.cleLibelle(a.libelle); if (!a.id && E.appris[k]) { a.id = E.appris[k]; a.pack ||= M.produit(ctx(), a.id).pack; a.ok = true; } }
    ui.occupe = '';
    if (!r.articles.length) { dessine(); return toast('Je n’ai rien pu lire. Reprends la photo, bien à plat et éclairée.'); }
    ui.ticket = r; dessine(); feuilleTicket();
  } catch (e) {
    ui.occupe = ''; dessine();
    toast({ not_granted: 'Autorise l’appli à utiliser Claude pour lire le ticket.', rate_limited: 'Limite d’utilisation atteinte. Réessaie plus tard.', image_rejected: 'Cette photo n’est pas acceptée. Essaie une autre photo.', pas_de_lecteur: 'La lecture de photos n’est pas disponible ici. Touche un prix pour le corriger à la main.' }[e?.code] || 'La lecture n’a pas marché. Réessaie, ou touche un prix pour le corriger à la main.');
  }
}
function feuilleTicket() {
  const t = ui.ticket, opts = Object.values(ING).sort((a, b) => a.nom.localeCompare(b.nom)), nb = t.articles.filter(a => a.id).length;
  const c = ctx();
  feuille(`${titreF('Vérifie ton ticket')}<p class="aide">${t.articles.length} lignes lues, ${nb} reconnues. Coche ce qui est juste. Les lignes ignorées ne changent rien.</p><form data-f="ticket">
  <label class="ch">Total payé (€)<input name="total" type="number" step="0.01" inputmode="decimal" value="${t.total ?? ''}"></label>
  ${[...t.articles.keys()].sort((a, b) => !!t.articles[b].id - !!t.articles[a].id).map(k => { const a = t.articles[k]; return `<div class="tick"><div class="rang"><input class="coche" type="checkbox" name="ok${k}" ${a.ok ? 'checked' : ''} aria-label="Prendre en compte ${h(a.libelle)}"><b style="flex:1">${h(a.libelle)}</b><input name="prix${k}" type="number" step="0.01" min="0.01" inputmode="decimal" value="${a.prix}" style="width:92px" aria-label="Prix de ${h(a.libelle)}"></div><select name="id${k}" data-c="ligneTicket" data-v="${k}" aria-label="Produit pour ${h(a.libelle)}"><option value="">Pas dans l’appli, ignorer</option>${opts.map(x => `<option value="${x.id}" ${x.id === a.id ? 'selected' : ''}>${h(x.nom)}</option>`).join('')}</select>${a.doute ? `<p class="doute">Prix très différent de celui connu (${eur(M.produit(c, a.id).prix)}). À vérifier.</p>` : ''}</div>`; }).join('')}
  <button class="b plein" style="margin-top:18px">Enregistrer ces prix</button></form>`);
}

/* ---------- Plats ---------- */
function vuePlats() {
  const f = F(), c = ctx(), q = M.cleLibelle(ui.cherche), par = {};
  for (const p of Object.values(PLATS)) {
    if (!M.convient({ ...f, bannis: [] }, p)) continue;
    if (ui.filtre === 'favoris' ? !f.favoris.includes(p.base) : ui.filtre === 'emporter' ? !p.emporter : ui.filtre === 'matin' ? p.repas !== 'matin' : ui.filtre && p.prot !== ui.filtre) continue;
    if (q && !q.split(' ').every(m => (M.cleLibelle(p.nom) + ' ' + Object.keys(p.ing).map(i => M.cleLibelle(ING[i].nom)).join(' ')).includes(m))) continue;
    (par[p.base] ||= []).push(p);
  }
  const l = Object.values(par), total = l.reduce((s, x) => s + x.length, 0);
  return `<header class="tete"><h1>${total.toLocaleString('fr-FR')} plats possibles</h1><p>${l.length} recettes, selon tes appareils, allergènes et refus.</p></header><section><label class="ch" style="margin:0">Chercher un plat ou un ingrédient<input id="cherche" type="search" data-i="cherche" value="${h(ui.cherche)}" placeholder="poulet, courgette, thon"></label>
  <div class="puces">${Object.entries({ '': 'Tous', favoris: 'Préférés', emporter: 'À emporter', ...PROTEINES, matin: 'Petit-déjeuner' }).map(([k, v]) => `<button class="p" data-a="filtre" data-v="${k}" aria-pressed="${ui.filtre === k}">${v}</button>`).join('')}</div>
  <div id="liste" style="margin-top:10px">${l.slice(0, ui.combien).map(g => { const p = g[0], n = M.nutrition(c, p, f.appetit); return `<button class="repas ${f.bannis.includes(p.base) ? 'saute' : ''}" data-a="recette" data-v="${p.base}">${assiette(p)}<span><span class="m">${cuisson(p, f.appareils).min} min · ${n.prot} g prot. · ${eur(n.cout)}/pers.${f.favoris.includes(p.base) ? ' · préféré' : ''}${f.bannis.includes(p.base) ? ' · jamais proposé' : ''}</span><h3>${h(p.titre)}</h3>${g.length > 1 ? `<span class="m">${g.length} accompagnements possibles</span>` : ''}</span></button>`; }).join('') || '<p style="padding:20px 0">Aucun plat ne correspond.</p>'}</div>${l.length > ui.combien ? '<button class="b clair plein" style="margin-top:14px" data-a="plus">Voir plus</button>' : ''}</section>`;
}
function recette(base) {
  const f = F(), l = Object.values(PLATS).filter(p => p.base === base && M.convient({ ...f, bannis: [] }, p));
  if (l.length === 1) { voir(null, l[0].id); }
  else feuille(`${titreF(h(l[0].titre))}<p class="aide">Choisis l’accompagnement.</p>${l.map(p => { const n = M.nutrition(ctx(), p, f.appetit); return `<button class="repas" data-a="voirPlat" data-v="${p.id}">${assiette(p)}<span><span class="m">${n.prot} g prot. · ${n.kcal} kcal · ${eur(n.cout)}</span><h3>${maj1(h(p.avec))}</h3></span></button>`; }).join('')}`);
  if (f.bannis.includes(base)) $('#feuille .f').insertAdjacentHTML('beforeend', `<button class="b clair plein" style="margin-top:12px" data-a="debannir" data-v="${base}">Le proposer à nouveau</button>`);
}

/* ---------- Profil ---------- */
function formProfil() {
  const f = F();
  return `<section><h2>Ton foyer</h2><label class="ch">Nom de ce foyer<input id="nom" data-c="nom" value="${h(f.nom)}" maxlength="30"></label>
  <div class="rang" style="margin-top:14px"><b>Nombre de personnes</b>${pas('personnes', '', f.personnes, 'personnes')}</div>
  <label class="ch">Taille des portions<select id="app" data-c="appetit">${[[0.8, 'Petites'], [1, 'Normales'], [1.25, 'Grosses']].map(([v, n]) => `<option value="${v}" ${f.appetit == v ? 'selected' : ''}>${n}</option>`).join('')}</select></label></section>
  <section><h2>Ton magasin</h2><label class="ch">Enseigne<select id="ens" data-c="enseigne">${ENSEIGNES.map(x => `<option ${x === f.magasin.enseigne ? 'selected' : ''}>${x}</option>`).join('')}</select></label><label class="ch">Ville ou adresse<input id="ville" data-c="ville" value="${h(f.magasin.ville)}" placeholder="Pour distinguer tes magasins" maxlength="60"></label><p class="aide" style="margin-top:6px">Chaque magasin garde ses propres prix, appris avec tes tickets.</p></section>
  <section><h2>Ton jour de courses</h2>${puces('jourCourses', Object.fromEntries(J.map((j, i) => [i, maj1(j)])), [String(jourCourses(f))])}<p class="aide" style="margin-top:8px">Les menus vont de ce jour au même jour de la semaine suivante. Tu peux avancer ou décaler à chaque fois.</p></section>
  <section><h2>Tes appareils</h2>${puces('appareil', APPAREILS, f.appareils)}</section>
  <section><h2>Allergènes à exclure</h2>${puces('allergene', ALLERGENES, f.allergenes, 'non')}<p class="aide" style="margin-top:8px">Les recettes sont filtrées d’après la composition habituelle des produits. En cas d’allergie, l’étiquette fait foi.</p></section>
  <section><h2>Ce que tu aimes le plus</h2>${puces('aime', PROTEINES, f.aimes)}</section>
  <section><h2>Ce que tu ne manges pas</h2>${puces('exclu', EXCLUS, f.exclus, 'non')}<label class="ch">Retirer un aliment précis<select id="exc" data-c="exclure"><option value="">Choisir…</option>${Object.values(ING).filter(x => !f.exclus.includes(x.id)).sort((a, b) => a.nom.localeCompare(b.nom)).map(x => `<option value="${x.id}">${h(x.nom)}</option>`).join('')}</select></label>${puces('exclu', Object.fromEntries(f.exclus.filter(i => ING[i] && !EXCLUS[i]).map(i => [i, ING[i].nom])), f.exclus, 'non')}
  <label class="rang" style="margin-top:14px;justify-content:flex-start"><input class="coche" type="checkbox" data-c="vege" ${f.vege ? 'checked' : ''}> Végétarien</label></section>
  <section><h2>Ta façon de cuisiner</h2><div class="puces"><button class="p" data-a="batch" data-v="1" aria-pressed="${batch(f)}">En quantité (batch cooking)</button><button class="p" data-a="batch" data-v="" aria-pressed="${!batch(f)}">Un plat à chaque repas</button></div><p class="aide" style="margin-top:8px">${batch(f) ? 'Peu de préparations, cuisinées en une ou plusieurs fois, réparties en portions et combinées différemment.' : 'Un plat différent à chaque repas.'}</p>${batch(f) ? '' : `<label class="rang" style="margin-top:12px;justify-content:flex-start;flex-wrap:nowrap"><input class="coche" style="flex:none" type="checkbox" data-c="double" ${f.double ? 'checked' : ''}><span>Cuisiner le soir en double pour les midis à emporter</span></label>`}<label class="rang" style="margin-top:12px;justify-content:flex-start;flex-wrap:nowrap"><input class="coche" style="flex:none" type="checkbox" data-c="petitdej" ${f.petitdej ? 'checked' : ''}><span>Prévoir aussi les petits-déjeuners</span></label></section>`;
}
function vueProfil() {
  const f = F(), ids = Object.keys(E.foyers);
  if (!f.pret) return vueAccueil();
  return `${blocInstall()}<header class="tete"><h1>${h(f.nom)}</h1><p>${pers(f.personnes)} · ${h(magasin(f))}</p></header>
  <section><h2>Changer de foyer</h2><p class="aide">Par exemple chez toi et chez tes parents : chacun a ses menus, ses appareils et ses allergènes.</p><div class="puces">${ids.map(i => `<button class="p" data-a="foyer" data-v="${i}" aria-pressed="${i === E.actif}">${h(E.foyers[i].nom)}</button>`).join('')}<button class="p" data-a="ajoutFoyer">+ Ajouter</button></div></section>
  ${formProfil()}
  <section><h2>Mes produits</h2><p class="aide">Choisis la version que tu achètes, comme une crème à 4 %, et ses vraies valeurs.</p><label class="ch">Produit<select id="prod" data-c="produit"><option value="">Choisir…</option>${Object.keys(ING).map(i => M.produit(ctx(), i)).sort((a, b) => a.nom.localeCompare(b.nom)).map(x => `<option value="${x.id}">${h(x.nom)}</option>`).join('')}</select></label></section>
  ${f.historique.length ? `<section><h2>Courses passées</h2><ul class="ing">${f.historique.slice(0, 8).map(x => `<li><span>Courses du ${new Date(x.debut + 'T12:00').toLocaleDateString('fr-FR')}</span><b>${eur(x.paye ?? x.total)}${x.paye ? '' : ' estimés'}</b></li>`).join('')}</ul></section>` : ''}
  <section><details><summary>Sauvegarde</summary><p class="aide">Copie ce texte pour garder tes réglages ou les mettre sur un autre téléphone.</p><div class="pile"><button class="b clair plein" data-a="exporter">Copier ma sauvegarde</button>${formRestaurer()}</div></details><p class="aide">${EN_LIGNE ? 'Tes données et tes photos de tickets restent sur ce téléphone. Si tu effaces les données du navigateur ou l’appli, elles sont perdues : pense à la sauvegarde.' : 'Tes données sont gardées dans ton compte Claude.'}</p>
  ${ids.length > 1 ? `<button class="lien" data-a="supprFoyer">Supprimer « ${h(f.nom)} »</button>` : ''}</section>`;
}

/* ---------- Affichage ---------- */
const ICO = { semaine: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', courses: '<path d="M3 4h3l2 11h10l2-8H7M9 20h.01M17 20h.01"/>', plats: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>', profil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>' };
function dessine() {
  const y = scrollY, ouvert = [...document.querySelectorAll('#vue details')].map(d => d.open);
  $('#vue').innerHTML = { semaine: vueSemaine, courses: vueCourses, plats: vuePlats, profil: vueProfil }[onglet]();
  document.querySelectorAll('#vue details').forEach((d, i) => (d.open = !!ouvert[i]));
  $('#onglets').innerHTML = Object.entries({ semaine: 'Semaine', courses: 'Courses', plats: 'Plats', profil: 'Profil' }).map(([k, v]) => `<button data-a="onglet" data-v="${k}" ${k === onglet ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>${v}</button>`).join('');
  scrollTo(0, y);
}
const bascule = (l, v) => { const i = l.indexOf(v); i < 0 ? l.push(v) : l.splice(i, 1); };
const habit = (j, t, f) => j[t] === 'pret' ? f.habitudes[M.jourSemaine(j.date)][t] : j[t];
const repasDe = id => F().sem.repas.find(r => r.id === id);
function composer(base, graine) {
  const f = F();
  ui.occupe = 'menus'; dessine();
  setTimeout(() => {
    const r = M.proposer(ctx(), { ...f, recents: [...f.recents, ...(f.sem?.repas || []).filter(r => r.plat && !r.verrou).map(r => PLATS[r.plat].base)] }, base, f.stock, graine ?? Date.now());
    f.sem = { ...base, repas: r.repas }; f.prep = null; ui.occupe = '';
    sauve(); scrollTo(0, 0);
  }, 40);
}
function finirCourses(dates) {
  const f = F(), s = f.sem, c = ctx(), pa = M.panier(c, s, f.stock, f.appetit), pris = pa.lignes.filter(l => l.paquets && !(ui.manquants || []).includes(l.id));
  const avant = s.courses?.avant || structuredClone(f.stock), total = (s.courses?.total || 0) + pris.reduce((t, l) => t + l.prix, 0);
  f.stock = M.rangerCourses(f.stock, pris, dates, s);
  s.courses = { avant, total: Math.round(total * 100) / 100, repasAvant: s.courses?.repasAvant || structuredClone(s.repas), paye: s.courses?.paye };
  s.coche = {}; s.manque = {}; s.geleFait = false; ui.manquants = [];
  ranger();
}
function ranger() {
  const f = F(), r = M.reorganiser(ctx(), reglages(f), f.sem, f.stock, indiceAuj(f.sem));
  f.sem.repas = r.repas; onglet = 'semaine'; ferme(); sauve(); scrollTo(0, 0);
  toast(r.changes ? `${r.changes} plats déplacés selon les dates.` : 'L’ordre des plats convient déjà.');
}
const copier = (t, ok) => navigator.clipboard.writeText(t).then(() => toast(ok), () => toast('La copie est bloquée par le navigateur.'));

const ACTIONS = {
  installer: async () => { const i = invite; invite = null; await i?.prompt(); dessine(); },
  onglet: d => { onglet = d.v; history.replaceState(null, '', '#' + d.v); dessine(); scrollTo(0, 0); }, ferme,
  debut: d => { nouvellePrep(d.v); sauve(); }, fin: d => { nouvellePrep(F().prep.debut, d.v); sauve(); },
  jourCourses: d => { const f = F(); f.jourCourses = +d.v; if (f.prep) nouvellePrep(f.sem ? f.prep.debut : M.prochainJour(M.aujourdhui(), +d.v)); sauve(); },
  pers: d => { const j = F().prep.jours[+d.v]; j.n = Math.max(0, Math.min(12, j.n + +d.n)); sauve(); },
  etat: d => { const j = F().prep.jours[+d.v], o = ['maison', 'emporter', 'absent'], av = j[d.t]; j[d.t] = o[(o.indexOf(j[d.t]) + 1) % 3]; if (d.t !== 'midi' && j[d.t] === 'emporter') j[d.t] = 'absent'; if (av !== 'pret' && j.pret?.[d.t] && av === 'absent') j[d.t] = 'pret'; sauve(); },
  proposer: () => {
    const f = F(), p = f.prep;
    f.budget = p.budget;
    if (f.sem?.courses) { // la période précédente se termine : on garde les restes
      const s = f.sem;
      f.stock = M.cloturer(ctx(), s, f.stock, p.debut, f.appetit);
      f.recents = [...new Set(s.repas.filter(r => r.plat).map(r => PLATS[r.plat].base))];
      f.historique = [{ debut: s.debut, budget: s.budget, total: s.courses.total, paye: s.courses.paye }, ...f.historique].slice(0, 30);
    }
    for (const j of p.jours) f.habitudes[M.jourSemaine(j.date)] = { matin: f.petitdej ? j.matin : 'maison', midi: habit(j, 'midi', f), soir: habit(j, 'soir', f), ...(j.n !== f.personnes && { n: j.n }) };
    if (batch(f) && p.touche) f.joursCuisine = p.cuisine.map(M.jourSemaine);
    composer(construire(p));
  },
  annulePrep: () => { F().prep = null; sauve(); }, encore: () => { const s = F().sem; sansFruitsRefuses(); composer(construire(s, s.repas)); },
  fruit: d => { const s = F().sem; bascule(s.fruits.choix, d.v); sauve(); },
  fruitsJour: d => { const f = F(), s = f.sem; s.fruits.parJour = Math.max(1, Math.min(5, s.fruits.parJour + +d.n)); f.fruits = { actif: true, parJour: s.fruits.parJour }; sauve(); },
  cuisine: d => { const p = F().prep; p.cuisine ||= []; bascule(p.cuisine, d.v); if (!p.cuisine.length) { p.cuisine = [d.v]; toast('Garde au moins un jour de cuisine.'); } p.cuisine.sort(); p.touche = true; sauve(); },
  platsCuisine: d => { F().platsCuisine = +d.v; sauve(); },
  batch: d => { F().batch = !!d.v; sauve(); }, fournee: d => fournee(d.v), lot: d => changerLot(d.v, d.b),
  lotOk: d => { const x = ui.lot[+d.v]; F().sem.repas.forEach((r, i) => { if (r.plat !== x.choix[i]) { r.plat = x.choix[i]; r.verrou = true; } }); ferme(); sauve(); toast('Préparation changée, liste mise à jour.'); },
  aimePas: d => { const p = PLATS[repasDe(d.r).plat]; feuille(`${titreF('Qu’est-ce que tu n’aimes pas ?')}<p class="aide">Je ne le proposerai plus. Tu peux revenir en arrière dans Profil.</p><div class="puces">${Object.keys(p.ing).filter(i => ING[i].cons !== 'B').map(i => `<button class="p" data-a="sansIng" data-v="${i.startsWith('tofu') ? 'tofu' : i}">${h(i.startsWith('tofu') ? 'Tofu' : M.produit(ctx(), i).nom)}</button>`).join('')}</div><button class="b clair plein" style="margin-top:18px" data-a="bannir" data-v="${d.v}" data-r="${d.r}">Seulement ce plat</button>`); },
  sansIng: d => { const f = F(); if (!f.exclus.includes(d.v)) f.exclus.push(d.v); sansFruitsRefuses(); ferme(); sauve(); toast('Noté. Touche « Tout reproposer » pour de nouveaux menus.'); },
  modifier: () => { const f = F(); f.prep = { debut: f.sem.debut, budget: f.sem.budget, jours: structuredClone(f.sem.jours), fruits: f.sem.fruits, cuisine: f.sem.cuisine || M.joursCuisineAuto(f.sem.jours.length).map(d => f.sem.jours[d].date) }; sauve(); scrollTo(0, 0); },
  voir: d => voir(d.v), voirPlat: d => voir(null, d.v), recette: d => recette(d.v), remplacer: d => remplacer(d.v),
  choisir: d => { Object.assign(repasDe(d.v), { plat: d.p, verrou: true }); ferme(); sauve(); toast('Plat changé, liste mise à jour.'); },
  verrou: d => { const r = repasDe(d.v); r.verrou = !r.verrou; sauve(); voir(d.v); }, saute: d => { const r = repasDe(d.v); r.saute = !r.saute; ferme(); sauve(); },
  bannir: d => { const f = F(); bascule(f.bannis, d.v); f.favoris = f.favoris.filter(x => x !== d.v); repasDe(d.r).verrou = false; sauve(); remplacer(d.r); toast('Je ne te le proposerai plus.'); },
  debannir: d => { bascule(F().bannis, d.v); ferme(); sauve(); },
  favori: d => { const f = F(); bascule(f.favoris, d.v); f.bannis = f.bannis.filter(x => x !== d.v); sauve(); voir(d.r || null, d.p); },
  gele: () => { F().sem.geleFait = true; sauve(); }, prix: d => ficheProduit(d.v),
  variante: d => { const v = VARIANTES[d.v][+d.n], b = ING[d.v]; if (v[0] === b.nom) delete E.perso[d.v]; else E.perso[d.v] = { ...E.perso[d.v], nom: v[0], kcal: v[1], prot: v[2] }; sauve(); ficheProduit(d.v); },
  defaut: d => { delete E.perso[d.v]; delete prixMag()[d.v]; sauve(); ficheProduit(d.v); },
  copier: () => { const f = F(), pa = M.panier(ctx(), f.sem, f.stock, f.appetit); copier(RAYONS.map(r => { const l = pa.lignes.filter(x => x.paquets && x.x.rayon === r); return l.length ? r.toUpperCase() + '\n' + l.map(x => `- ${x.paquets} x ${x.x.nom} (${cond(x.x)})`).join('\n') : ''; }).filter(Boolean).join('\n\n') + `\n\nTotal estimé : ${eur(pa.total)}`, 'Liste copiée.'); },
  faites: () => {
    const f = F(), l = M.panier(ctx(), f.sem, f.stock, f.appetit).lignes.filter(x => x.paquets), non = l.filter(x => !x.base && !f.sem.coche?.[x.id]);
    ui.manquants = [];
    if (!non.length || non.length === l.filter(x => !x.base).length) return demandeDates(l);
    feuille(`${titreF(`${non.length} article${non.length > 1 ? 's' : ''} non coché${non.length > 1 ? 's' : ''}`)}<ul>${non.map(x => `<li>${h(x.x.nom)}</li>`).join('')}</ul><div class="pile" style="margin-top:16px"><button class="b plein" data-a="datesTout">Je les ai pris aussi</button><button class="b clair plein" data-a="datesSans">Je ne les ai pas</button></div>`);
  },
  datesTout: () => demandeDates(M.panier(ctx(), F().sem, F().stock, F().appetit).lignes.filter(x => x.paquets)),
  datesSans: () => { const f = F(), l = M.panier(ctx(), f.sem, f.stock, f.appetit).lignes.filter(x => x.paquets); ui.manquants = l.filter(x => !x.base && !f.sem.coche?.[x.id]).map(x => x.id); demandeDates(l.filter(x => !ui.manquants.includes(x.id))); },
  dates: () => demandeDates(Object.keys(F().stock).filter(i => !F().stock[i].congele).map(id => ({ id })), true),
  defaire: () => { const f = F(); f.stock = f.sem.courses.avant; f.sem.repas = f.sem.courses.repasAvant; delete f.sem.courses; sauve(); scrollTo(0, 0); },
  suivante: () => {
    const f = F(), fin = M.plusJours(f.sem.debut, f.sem.jours.length), auj = M.aujourdhui();
    f.prep = null; nouvellePrep(fin >= auj ? fin : auj); sauve(); scrollTo(0, 0);
  },
  filtre: d => { ui.filtre = d.v; ui.combien = 25; dessine(); }, plus: () => { ui.combien += 40; dessine(); },
  personnes: d => { const f = F(); f.personnes = Math.max(1, Math.min(12, f.personnes + +d.n)); majPrep(); sauve(); },
  appareil: d => { bascule(F().appareils, d.v); sauve(); }, allergene: d => { bascule(F().allergenes, d.v); sauve(); },
  aime: d => { const f = F(); bascule(f.aimes, d.v); f.exclus = f.exclus.filter(x => x !== d.v); sauve(); }, exclu: d => { const f = F(); bascule(f.exclus, d.v); f.aimes = f.aimes.filter(x => x !== d.v); sansFruitsRefuses(); sauve(); },
  pret: () => { F().pret = true; if (EN_LIGNE) navigator.storage?.persist?.().catch(() => {}); onglet = 'semaine'; sauve(); scrollTo(0, 0); },
  foyer: d => { E.actif = d.v; sauve(); toast(`Foyer : ${F().nom}`); },
  ajoutFoyer: () => { const id = 'f' + Date.now(); E.foyers[id] = { ...nouveauFoyer('Nouveau foyer'), magasin: { ...F().magasin } }; E.actif = id; sauve(); scrollTo(0, 0); },
  supprFoyer: () => feuille(`${titreF(`Supprimer « ${h(F().nom)} » ?`)}<p>Ses menus, réserves et réglages seront effacés. Les prix appris restent.</p><div class="pile" style="margin-top:16px"><button class="b plein" data-a="supprOk">Supprimer</button><button class="b clair plein" data-a="ferme">Garder</button></div>`),
  supprOk: () => { delete E.foyers[E.actif]; E.actif = Object.keys(E.foyers)[0]; if ($('#feuille').open) ferme(); sauve(); },
  exporter: () => copier(JSON.stringify(E), 'Sauvegarde copiée.'),
};
/** Recalcule la grille en préparation quand le foyer change. */
function majPrep() { const f = F(); if (f.prep && !f.sem) nouvellePrep(f.prep.debut, finPrep(f.prep), false); }
const CHAMPS = {
  fruits: (v, e) => { const f = F(), s = f.sem; f.fruits = { parJour: 2, ...f.fruits, actif: e.checked }; if (e.checked) s.fruits = fruitsAuto(s.jours, s.debut); else delete s.fruits; sauve(); },
  budget: v => { if (+v > 0) { F().prep.budget = +v; sauve(false); } },
  debut: v => { if (v && v >= M.aujourdhui()) { nouvellePrep(v); sauve(false); $('#jours').innerHTML = vueJours(); } },
  coche: (v, e) => { const c = F().sem.coche ||= {}; e.checked ? (c[e.dataset.v] = 1) : delete c[e.dataset.v]; e.closest('.art').classList.toggle('ok', e.checked); sauve(false); },
  manque: (v, e) => { (F().sem.manque ||= {})[e.dataset.v] = e.checked; sauve(); },
  stock: (v, e) => { const s = F().stock, i = e.dataset.v; if (+v > 0) s[i].q = +v; else delete s[i]; sauve(); },
  photo: (v, e) => photo(e.files), ligneTicket: (v, e) => { e.closest('.tick').querySelector('.coche').checked = !!v; },
  nom: v => { F().nom = v.trim() || 'Mon foyer'; sauve(false); },
  appetit: v => { F().appetit = +v; sauve(false); }, enseigne: v => { F().magasin.enseigne = v; sauve(false); }, ville: v => { F().magasin.ville = v.trim(); sauve(false); },
  exclure: v => { if (v) { F().exclus.push(v); sansFruitsRefuses(); sauve(); } }, vege: (v, e) => { F().vege = e.checked; sauve(false); }, double: (v, e) => { F().double = e.checked; sauve(false); },
  petitdej: (v, e) => { F().petitdej = e.checked; majPrep(); sauve(false); }, produit: (v, e) => { if (v) { ficheProduit(v); e.value = ''; } },
};
const FORMS = {
  dates: (d, f) => {
    const dates = Object.fromEntries([...d].filter(([, v]) => v));
    if (!f.dataset.v) return finirCourses(dates);
    for (const i in dates) if (F().stock[i]) F().stock[i].dlc = dates[i];
    F().sem.geleFait = false; ranger();
  },
  produit: (d, f) => {
    const id = f.dataset.v, b = ING[id], x = M.produit(ctx(), id), n = k => { const v = parseFloat(d.get(k)); return v >= 0 ? v : x[k]; }, prix = n('prix') || x.prix, pack = n('pack') || x.pack;
    const p = { nom: d.get('nom').trim() || b.nom, kcal: n('kcal'), prot: n('prot'), pack };
    if (['nom', 'kcal', 'prot', 'pack'].some(k => p[k] !== b[k])) E.perso[id] = p; else delete E.perso[id];
    if (prix !== x.prix || (x.reel && pack !== x.pack)) prixMag()[id] = { prix, pack, date: M.aujourdhui() };
    ferme(); sauve(); toast('Produit mis à jour.');
  },
  ticket: d => {
    let nb = 0;
    ui.ticket.articles.forEach((a, k) => {
      const id = d.get('id' + k), prix = parseFloat(d.get('prix' + k));
      if (!d.get('ok' + k) || !ING[id] || !(prix > 0)) return;
      prixMag()[id] = { prix, pack: id === a.id && a.pack ? a.pack : M.produit(ctx(), id).pack, date: M.aujourdhui(), libelle: a.libelle };
      E.appris[M.cleLibelle(a.libelle)] = id; nb++;
    });
    const t = parseFloat(d.get('total')), s = F().sem;
    if (t > 0 && s?.courses) s.courses.paye = t;
    ui.ticket = null; ferme(); sauve(); toast(`${nb} prix corrigé${nb > 1 ? 's' : ''} pour ${magasin(F())}.`);
  },
  importer: d => { try { const e = JSON.parse(d.get('t')); if (e.v !== 1 || !e.foyers?.[e.actif]?.habitudes) throw 0; E = e; sauve(); toast('Sauvegarde restaurée.'); } catch { toast('Ce texte n’est pas une sauvegarde valide.'); } },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ACTIONS[b.dataset.a]?.(b.dataset); else if (e.target.id === 'feuille') ferme(); });
document.addEventListener('change', e => { const c = e.target.dataset.c; if (c) CHAMPS[c]?.(e.target.value, e.target); });
document.addEventListener('input', e => { if (e.target.dataset.i === 'cherche') { ui.cherche = e.target.value; ui.combien = 25; clearTimeout(ui.t); ui.t = setTimeout(() => { const p = e.target.selectionStart; dessine(); const n = $('#cherche'); if (n) { n.focus(); n.setSelectionRange(p, p); } }, 250); } });
document.addEventListener('submit', e => { e.preventDefault(); FORMS[e.target.dataset.f]?.(new FormData(e.target), e.target); });
addEventListener('hashchange', () => { const v = location.hash.slice(1); if (ACTIONS && ['semaine', 'courses', 'plats', 'profil'].includes(v)) { onglet = v; dessine(); } });

dessine();
S.relier(() => E, e => { E = e; if (!$('#feuille').open) dessine(); });
lecteur();
if ('serviceWorker' in navigator && !window.claude && location.protocol === 'https:') {
  // Nouvelle version installée : on recharge, sauf au tout premier lancement ou si une fiche est ouverte. Tout est déjà enregistré.
  const deja = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (deja && !$('#feuille').open) location.reload(); });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

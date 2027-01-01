// Les plats. Quantités pour UNE portion. Deux familles :
//  - les assiettes : une protéine + un féculent + un légume, combinés d'après les listes ci-dessous ;
//  - les plats complets, écrits un par un.
// Un mode de cuisson : [appareil, minutes, consigne]. Un « - » veut dire « sans appareil ».
import { ING } from './ingredients.js';

const FECULENTS = {
  potatoes: ['potatoes', { potatoes: 200 }, [['airfryer', 16, 'Potatoes encore surgelées : 200 °C, 16 min, en secouant à mi-cuisson.'], ['four', 25, 'Potatoes encore surgelées : 210 °C, 25 min, bien étalées.']]],
  riz: ['riz', { riz: 70 }, [['plaques', 12, 'Riz : 11 min dans l’eau bouillante salée, puis égoutte.'], ['microondes', 14, 'Riz : couvre de 2 fois son volume d’eau, 12 à 14 min au micro-ondes.']]],
  riz_complet: ['riz complet', { riz_complet: 70 }, [['plaques', 25, 'Riz complet : 25 min dans l’eau bouillante salée.']]],
  pates: ['pâtes complètes', { pates: 75 }, [['plaques', 10, 'Pâtes : suis le temps du paquet, environ 9 min.']]],
  semoule: ['semoule', { semoule: 70 }, [['-', 6, 'Semoule : même volume d’eau bouillante, couvre 5 min, égraine à la fourchette.']]],
  boulgour: ['boulgour', { boulgour: 70 }, [['plaques', 12, 'Boulgour : 10 à 12 min dans l’eau bouillante salée.']]],
  quinoa: ['quinoa', { quinoa: 70 }, [['plaques', 14, 'Quinoa : rince-le, puis 12 min dans l’eau bouillante salée.']]],
  lentilles: ['lentilles', { lentilles: 70 }, [['plaques', 25, 'Lentilles : départ eau froide, 25 min à frémissement, sale à la fin.']]],
  pdt_roties: ['pommes de terre rôties', { pdt: 280, huile: 5, herbes: 1 }, [['airfryer', 20, 'Pommes de terre en cubes, huile et herbes : 200 °C, 20 min, secoue 2 fois.'], ['four', 35, 'Pommes de terre en cubes, huile et herbes : 200 °C, 35 min.']]],
  pdt_vapeur: ['pommes de terre vapeur', { pdt: 280 }, [['plaques', 20, 'Pommes de terre : 20 min dans l’eau bouillante salée.'], ['microondes', 9, 'Pommes de terre piquées : 8 à 9 min au micro-ondes, couvertes, avec un fond d’eau.']]],
  patate_douce: ['patate douce', { patate_douce: 250, huile: 5, paprika: 1 }, [['airfryer', 18, 'Patate douce en bâtonnets, huile et paprika : 190 °C, 18 min.'], ['four', 30, 'Patate douce en cubes, huile et paprika : 200 °C, 30 min.']]],
};
const surg = (nom, min) => [['plaques', min, `${nom} sans décongeler : ${min} min à la poêle ou à l’eau, sale à la fin.`], ['microondes', 7, `${nom} sans décongeler : 6 à 7 min au micro-ondes, couvert, avec 2 cuillères d’eau.`]];
const LEGUMES = {
  haricots_v: ['haricots verts', { haricots_v: 180 }, surg('Haricots verts', 10)],
  brocoli: ['brocolis', { brocoli: 180 }, surg('Brocolis', 8)],
  poelee: ['poêlée de légumes', { poelee: 180 }, surg('Poêlée de légumes', 10)],
  petits_pois: ['petits pois', { petits_pois: 150 }, surg('Petits pois', 8)],
  epinards: ['épinards', { epinards: 200 }, surg('Épinards', 10)],
  ratatouille: ['ratatouille', { ratatouille: 200 }, surg('Ratatouille', 12)],
  chou_fleur: ['chou-fleur', { chou_fleur: 200, paprika: 1 }, [...surg('Chou-fleur', 10), ['airfryer', 15, 'Chou-fleur surgelé et paprika : 190 °C, 15 min.']]],
  courgette: ['courgettes', { courgette: 200, huile: 4 }, [['plaques', 9, 'Courgettes en rondelles : 8 à 9 min à la poêle avec l’huile.'], ['airfryer', 12, 'Courgettes en rondelles, huile : 190 °C, 12 min.'], ['four', 20, 'Courgettes en rondelles, huile : 200 °C, 20 min.']]],
  poivron: ['poivrons', { poivron: 180, huile: 4 }, [['plaques', 12, 'Poivron en lanières : 12 min à la poêle avec l’huile.'], ['airfryer', 14, 'Poivron en lanières, huile : 190 °C, 14 min.'], ['four', 25, 'Poivron en lanières, huile : 200 °C, 25 min.']]],
  champignons: ['champignons', { champignons: 180, huile: 4, ail: 1 }, [['plaques', 9, 'Champignons émincés, ail : 8 à 9 min à feu vif.']]],
  carotte: ['carottes râpées', { carotte: 150, huile: 5, vinaigre: 5 }, [['-', 5, 'Carottes : râpe-les, assaisonne avec huile et vinaigre.']]],
  salade: ['salade verte', { salade: 80, huile: 5, vinaigre: 5 }, [['-', 2, 'Salade : assaisonne au dernier moment.']]],
  tomate: ['tomates', { tomate: 200, huile: 5 }, [['-', 3, 'Tomates en quartiers, un filet d’huile.']]],
  concombre: ['concombre', { concombre: 180, vinaigre: 5 }, [['-', 4, 'Concombre en rondelles, vinaigre et sel.']]],
};
const A = 'potatoes riz pates semoule boulgour quinoa pdt_roties patate_douce'.split(' ');
const V = 'haricots_v brocoli poelee petits_pois courgette poivron carotte salade tomate ratatouille'.split(' ');
const RIZ = 'riz riz_complet quinoa semoule'.split(' ');
const ROTI = 'potatoes pdt_roties patate_douce riz lentilles pdt_vapeur'.split(' ');
const POISSON = 'riz pdt_vapeur quinoa potatoes boulgour lentilles'.split(' ');
const VP = 'epinards brocoli haricots_v courgette ratatouille carotte poelee'.split(' ');

// id | nom | famille | ingrédients | modes | féculents | légumes | s'emporte
const BASES = [
  ['papillote', 'Poulet en papillote à l’arôme Maggi', 'poulet', { poulet: 150, maggi: 8 }, [['airfryer', 18, 'Poulet en papillote avec l’arôme Maggi : 180 °C, 18 min, puis vérifie que le cœur est bien blanc.'], ['four', 25, 'Poulet en papillote avec l’arôme Maggi : 200 °C, 25 min, puis vérifie que le cœur est bien blanc.']], A, V, 1],
  ['paprika', 'Poulet grillé au paprika', 'poulet', { poulet: 150, paprika: 2, huile: 5, ail: 1 }, [['airfryer', 15, 'Poulet, huile, paprika et ail : 190 °C, 15 min, retourne à mi-cuisson.'], ['plaques', 13, 'Poulet, huile, paprika et ail : 6 à 7 min par face, feu moyen.'], ['four', 22, 'Poulet, huile, paprika et ail : 200 °C, 22 min.']], A, V, 1],
  ['citron', 'Poulet citron et herbes', 'poulet', { poulet: 150, citron: 40, herbes: 1, huile: 5 }, [['plaques', 13, 'Poulet et herbes : 6 à 7 min par face, puis presse le citron dans la poêle.'], ['airfryer', 15, 'Poulet, citron et herbes : 190 °C, 15 min.'], ['four', 22, 'Poulet, citron et herbes : 200 °C, 22 min.']], A, V, 1],
  ['miel_moutarde', 'Poulet miel-moutarde', 'poulet', { poulet: 150, miel: 8, moutarde: 12 }, [['four', 22, 'Badigeonne le poulet de miel et moutarde : 200 °C, 22 min.'], ['airfryer', 15, 'Badigeonne le poulet de miel et moutarde : 180 °C, 15 min.'], ['plaques', 13, 'Poulet en morceaux : 10 min à la poêle, ajoute miel et moutarde 2 min.']], A, V, 1],
  ['pane', 'Poulet pané maison', 'poulet', { poulet: 150, moutarde: 10, chapelure: 20 }, [['airfryer', 14, 'Enrobe le poulet de moutarde puis de chapelure : 200 °C, 14 min.'], ['four', 22, 'Enrobe le poulet de moutarde puis de chapelure : 210 °C, 22 min.']], ['potatoes', 'pdt_roties', 'patate_douce', 'pates', 'riz'], V, 0],
  ['soja_ail', 'Poulet sauté soja-ail', 'poulet', { poulet: 150, soja: 15, ail: 2, miel: 4 }, [['plaques', 11, 'Poulet en lanières : 8 min à feu vif, ajoute soja, ail et miel 2 min.']], [...RIZ, 'boulgour'], ['brocoli', 'poelee', 'haricots_v', 'courgette', 'poivron', 'carotte', 'champignons'], 1],
  ['curry_coco', 'Poulet curry coco', 'poulet', { poulet: 150, lait_coco: 80, curry: 3 }, [['plaques', 15, 'Poulet en dés : 6 min à la poêle, ajoute curry et lait de coco, 8 min à frémissement.']], [...RIZ, 'patate_douce'], ['haricots_v', 'brocoli', 'poelee', 'epinards', 'petits_pois', 'chou_fleur', 'courgette'], 1],
  ['creme_champi', 'Poulet crème légère et champignons', 'poulet', { poulet: 150, creme: 60, champis_s: 100, moutarde: 5 }, [['plaques', 16, 'Champignons surgelés et poulet en dés : 11 min à la poêle, ajoute crème et moutarde 3 min.']], ['riz', 'riz_complet', 'pates', 'pdt_vapeur', 'boulgour'], ['haricots_v', 'brocoli', 'petits_pois', 'salade', 'carotte', 'epinards'], 1],
  ['basquaise', 'Poulet façon basquaise', 'poulet', { poulet: 150, tomates_p: 130, poivrons_s: 120, paprika: 1, oignons_s: 40 }, [['plaques', 20, 'Poulet en morceaux 5 min à la poêle, ajoute oignons, poivrons, tomates et paprika, 15 min à couvert.']], [...RIZ, 'pdt_vapeur', 'pates'], ['haricots_v', 'courgette', 'salade', 'brocoli'], 1],
  ['tandoori', 'Poulet yaourt et curry', 'poulet', { poulet: 150, skyr: 50, curry: 2, paprika: 1 }, [['airfryer', 16, 'Mélange skyr et épices, enrobe le poulet : 190 °C, 16 min.'], ['four', 25, 'Mélange skyr et épices, enrobe le poulet : 200 °C, 25 min.']], [...RIZ, 'patate_douce', 'pdt_roties'], ['concombre', 'carotte', 'haricots_v', 'chou_fleur', 'tomate', 'courgette'], 1],
  ['pilons_rotis', 'Pilons de poulet rôtis', 'poulet', { pilons: 280, paprika: 2, herbes: 1 }, [['airfryer', 25, 'Pilons, paprika et herbes : 190 °C, 25 min, retourne à mi-cuisson, le jus doit être clair.'], ['four', 42, 'Pilons, paprika et herbes : 200 °C, 40 à 45 min, le jus doit être clair.']], ROTI, V, 1],
  ['surg_tomate', 'Poulet mijoté tomate-oignon', 'poulet', { poulet_surg: 150, tomates_p: 130, oignons_s: 50, herbes: 1 }, [['plaques', 25, 'Filet surgelé, tomates, oignons et herbes : 25 min à couvert, coupe-le à mi-cuisson, le cœur doit être bien blanc.']], [...A, 'pdt_vapeur'].filter(x => x !== 'potatoes'), ['haricots_v', 'courgette', 'brocoli', 'epinards', 'petits_pois', 'salade'], 1],
  ['surg_maggi', 'Poulet surgelé au four, arôme Maggi', 'poulet', { poulet_surg: 150, maggi: 8, ail: 1 }, [['four', 35, 'Filet encore surgelé en papillote avec Maggi et ail : 200 °C, 35 min, le cœur doit être bien blanc.'], ['airfryer', 25, 'Filet encore surgelé en papillote avec Maggi et ail : 180 °C, 25 min, le cœur doit être bien blanc.']], ROTI, V, 1],
  ['dinde_moutarde', 'Escalope de dinde moutarde', 'dinde', { dinde: 150, moutarde: 10, creme: 40 }, [['plaques', 10, 'Dinde : 3 à 4 min par face, ajoute crème et moutarde 2 min.']], ['riz', 'pates', 'pdt_vapeur', 'boulgour', 'quinoa', 'potatoes'], V, 1],
  ['dinde_herbes', 'Escalope de dinde aux herbes', 'dinde', { dinde: 150, herbes: 1, huile: 6 }, [['plaques', 8, 'Dinde, huile et herbes : 3 à 4 min par face.'], ['airfryer', 11, 'Dinde, huile et herbes : 190 °C, 11 min.']], A, V, 1],
  ['dinde_curry', 'Émincé de dinde au curry', 'dinde', { dinde: 150, curry: 3, oignons_s: 50, creme_soja: 50 }, [['plaques', 13, 'Dinde en lanières et oignons : 8 min, ajoute curry et crème de soja 4 min.']], RIZ, ['haricots_v', 'brocoli', 'poelee', 'carotte', 'petits_pois'], 1],
  ['steak', 'Steak haché 5 %', 'boeuf', { hache: 125 }, [['plaques', 8, 'Steak : 4 min par face à feu vif, bien cuit à cœur pour les enfants.'], ['airfryer', 10, 'Steak : 200 °C, 10 min, retourne à mi-cuisson.']], ['potatoes', 'pates', 'riz', 'pdt_roties', 'lentilles', 'patate_douce', 'pdt_vapeur'], [...V, 'epinards'], 0],
  ['steak_surg', 'Steak haché surgelé, oignons', 'boeuf', { hache_surg: 130, oignons_s: 60 }, [['plaques', 12, 'Steak encore surgelé et oignons : 5 à 6 min par face, bien cuit à cœur.']], ['potatoes', 'pates', 'riz', 'pdt_roties', 'lentilles', 'pdt_vapeur', 'boulgour'], [...V, 'epinards'], 0],
  ['boulettes', 'Boulettes de bœuf sauce tomate', 'boeuf', { hache: 125, coulis: 120, ail: 1, herbes: 1 }, [['plaques', 16, 'Forme des boulettes, dore-les 6 min, ajoute coulis, ail et herbes, 10 min à couvert.']], ['pates', 'riz', 'semoule', 'boulgour', 'quinoa'], ['courgette', 'haricots_v', 'epinards', 'salade', 'poelee', 'carotte'], 1],
  ['boeuf_oignons', 'Bœuf sauté aux oignons', 'boeuf', { emince_boeuf: 140, oignons_s: 80, soja: 15 }, [['plaques', 10, 'Oignons 5 min à feu vif, ajoute le bœuf 3 min puis la sauce soja 1 min.']], [...RIZ, 'boulgour'], ['brocoli', 'poelee', 'haricots_v', 'carotte', 'poivron', 'champignons'], 1],
  ['filet_mignon', 'Filet mignon moutarde', 'porc', { filet_mignon: 150, moutarde: 12, herbes: 1 }, [['four', 32, 'Filet mignon badigeonné de moutarde et herbes : 190 °C, 30 à 35 min, rosé clair à cœur.'], ['airfryer', 22, 'Filet mignon badigeonné de moutarde et herbes : 180 °C, 22 min.']], [...ROTI, 'pates'], V, 1],
  ['cote_porc', 'Côte de porc aux herbes', 'porc', { cote_porc: 165, herbes: 1, ail: 1 }, [['plaques', 11, 'Côte de porc, herbes et ail : 5 min par face.'], ['airfryer', 13, 'Côte de porc, herbes et ail : 200 °C, 13 min.']], [...ROTI, 'pates'], V, 0],
  ['saumon', 'Saumon citron', 'poisson', { saumon: 125, citron: 30 }, [['airfryer', 10, 'Saumon et citron : 180 °C, 10 min.'], ['four', 14, 'Saumon et citron en papillote : 190 °C, 14 min.'], ['plaques', 8, 'Saumon côté peau : 6 min, retourne 2 min, citron à la fin.']], POISSON, VP, 0],
  ['colin_papillote', 'Colin en papillote', 'poisson', { colin: 190, citron: 30, herbes: 1, huile: 6 }, [['four', 22, 'Colin encore surgelé, citron, herbes, huile, en papillote : 200 °C, 22 min.'], ['airfryer', 16, 'Colin encore surgelé, citron, herbes, huile, en papillote : 180 °C, 16 min.'], ['microondes', 7, 'Colin encore surgelé, citron, herbes, huile, couvert : 6 à 7 min au micro-ondes.']], POISSON, VP, 0],
  ['cabillaud_tomate', 'Cabillaud sauce tomate', 'poisson', { cabillaud: 180, coulis: 120, ail: 1, huile: 5 }, [['plaques', 15, 'Coulis, ail et huile dans la poêle, pose le cabillaud surgelé, 15 min à couvert.']], [...POISSON, 'semoule', 'pates'], VP, 1],
  ['cabillaud_pane', 'Cabillaud croustillant', 'poisson', { cabillaud: 180, chapelure: 15, moutarde: 10 }, [['airfryer', 16, 'Moutarde puis chapelure sur le poisson surgelé : 190 °C, 16 min.'], ['four', 22, 'Moutarde puis chapelure sur le poisson surgelé : 200 °C, 22 min.']], ['potatoes', 'riz', 'pdt_vapeur', 'pdt_roties'], VP, 0],
  ['crevettes_ail', 'Crevettes à l’ail', 'crustaces', { crevettes: 160, ail: 2, huile: 7, citron: 20 }, [['plaques', 8, 'Crevettes surgelées : 6 min à la poêle, jette l’eau, ajoute huile, ail et citron 2 min.']], ['riz', 'pates', 'quinoa', 'semoule', 'riz_complet'], ['courgette', 'brocoli', 'poivron', 'poelee', 'haricots_v', 'petits_pois'], 1],
  ['crevettes_coco', 'Crevettes coco-curry', 'crustaces', { crevettes: 160, lait_coco: 80, curry: 3 }, [['plaques', 11, 'Crevettes surgelées : 6 min à la poêle, jette l’eau, ajoute coco et curry 4 min.']], RIZ, ['haricots_v', 'brocoli', 'poelee', 'epinards', 'petits_pois'], 1],
  ['omelette', 'Omelette aux herbes', 'oeuf', { oeuf: 3, herbes: 1, huile: 4 }, [['plaques', 6, 'Bats les œufs avec les herbes, 4 à 5 min à feu moyen.']], ['potatoes', 'pdt_roties', 'pdt_vapeur', 'lentilles', 'quinoa'], ['salade', 'haricots_v', 'courgette', 'champignons', 'petits_pois', 'epinards', 'ratatouille', 'poelee', 'brocoli'], 0],
  ['oeufs_plat', 'Œufs au plat', 'oeuf', { oeuf: 3, huile: 4 }, [['plaques', 5, 'Œufs : 4 min à feu moyen, à couvert pour le blanc.']], ['lentilles', 'quinoa', 'pates', 'pdt_roties'], ['epinards', 'ratatouille', 'haricots_v', 'petits_pois', 'poelee', 'champignons'], 0],
  ['tofu_soja', 'Tofu doré soja', 'vegetal', { tofu: 170, soja: 15, miel: 5, ail: 1, huile: 4 }, [['plaques', 12, 'Tofu en cubes bien essuyés : 9 min à feu vif, ajoute soja, miel et ail 2 min.'], ['airfryer', 15, 'Tofu en cubes, soja, miel, ail : 200 °C, 15 min.']], [...RIZ, 'boulgour', 'lentilles'], ['brocoli', 'poelee', 'haricots_v', 'courgette', 'carotte', 'petits_pois'], 1],
  ['tofu_fume', 'Tofu fumé poêlé', 'vegetal', { tofu_fume: 110, huile: 3 }, [['plaques', 8, 'Tofu fumé en dés : 7 à 8 min à la poêle.'], ['airfryer', 10, 'Tofu fumé en dés : 190 °C, 10 min.']], ['lentilles', 'quinoa', 'pates', 'boulgour', 'semoule'], ['epinards', 'brocoli', 'petits_pois', 'ratatouille', 'haricots_v', 'champignons'], 1],
  ['steak_vege', 'Steak végétal', 'vegetal', { steak_vege: 100, huile: 3 }, [['plaques', 8, 'Steak végétal : 4 min par face à la poêle.'], ['airfryer', 9, 'Steak végétal : 190 °C, 9 min.']], ['lentilles', 'pates', 'quinoa', 'boulgour', 'semoule'], ['haricots_v', 'petits_pois', 'epinards', 'brocoli', 'ratatouille', 'poelee', 'salade'], 1],
  ['pst_tomate', 'Haché de soja à la tomate', 'vegetal', { pst: 40, coulis: 130, oignons_s: 50, herbes: 1, ail: 1 }, [['plaques', 20, 'Réhydrate les protéines de soja 10 min dans l’eau chaude, égoutte. Dore-les 4 min avec les oignons, ajoute coulis, ail et herbes, 6 min.']], ['pates', 'riz', 'semoule', 'quinoa', 'boulgour'], ['courgette', 'epinards', 'haricots_v', 'poelee', 'brocoli', 'petits_pois'], 1],
  ['pst_curry', 'Soja au curry coco', 'vegetal', { pst: 40, lait_coco: 90, curry: 3, oignons_s: 40 }, [['plaques', 20, 'Réhydrate les protéines de soja 10 min dans l’eau chaude, égoutte. Dore-les 4 min avec les oignons, ajoute coco et curry, 6 min.']], RIZ, ['haricots_v', 'brocoli', 'poelee', 'epinards', 'petits_pois', 'carotte'], 1],
  ['hache_vege', 'Haché végétal tomate', 'vegetal', { hache_vege: 125, coulis: 120, herbes: 1 }, [['plaques', 12, 'Haché végétal : 6 min à la poêle, ajoute coulis et herbes 5 min.']], ['pates', 'riz', 'semoule', 'quinoa', 'boulgour'], ['courgette', 'epinards', 'haricots_v', 'poelee', 'salade'], 1],
];

// Plats complets : id | nom | famille | ingrédients | modes (au choix) | s'emporte. Un mode peut demander plusieurs appareils : « plaques+four ».
const P = [
  ['bolo', 'Pâtes bolognaise légères', 'boeuf', { pates: 75, hache: 110, coulis: 150, carotte: 70, oignons_s: 50, herbes: 1 }, [['plaques', 22, ['Dore le bœuf avec les oignons et la carotte râpée, 7 min.', 'Ajoute coulis et herbes, 12 min à feu doux.', 'Cuis les pâtes et mélange.']]], 1],
  ['chili', 'Chili express', 'boeuf', { hache: 110, haricots_r: 100, tomates_p: 150, poivrons_s: 80, riz: 50, cumin: 2, paprika: 2 }, [['plaques', 25, ['Dore le bœuf et les poivrons, 7 min.', 'Ajoute tomates, haricots rincés et épices, 15 min.', 'Sers avec le riz.']]], 1],
  ['hachis', 'Hachis parmentier léger', 'boeuf', { hache: 120, pdt: 250, oignons_s: 50, carotte: 80, bouillon: 2 }, [['plaques+four', 45, ['Cuis les pommes de terre et les carottes 20 min à l’eau, écrase avec un peu de bouillon.', 'Dore bœuf et oignons, 7 min.', 'Superpose et passe au four, 200 °C, 15 min.']]], 1],
  ['burger', 'Burger maison et crudités', 'boeuf', { buns: 1, hache: 125, tomate: 80, salade: 40, oignon: 20, moutarde: 8, carotte: 100, vinaigre: 5 }, [['plaques', 12, ['Cuis le steak 4 min par face.', 'Toaste le pain, monte le burger.', 'Sers avec les carottes râpées.']], ['airfryer', 14, ['Cuis le steak 10 min à 200 °C, puis le pain 2 min.', 'Monte le burger.', 'Sers avec les carottes râpées.']]], 0],
  ['boeuf_nouilles', 'Nouilles sautées au bœuf', 'boeuf', { nouilles: 65, emince_boeuf: 120, poelee: 180, soja: 15 }, [['plaques', 15, ['Cuis les nouilles, égoutte.', 'Saute la poêlée 8 min à feu vif, ajoute le bœuf 3 min.', 'Mélange avec nouilles et soja.']]], 1],
  ['fajitas_boeuf', 'Wraps bœuf-haricots rouges', 'boeuf', { wraps: 2, hache: 110, haricots_r: 60, poivrons_s: 100, paprika: 2, cumin: 1 }, [['plaques', 14, ['Dore bœuf et poivrons avec les épices, 9 min.', 'Ajoute les haricots 3 min.', 'Garnis les wraps.']]], 1],
  ['courgette_farcie', 'Courgettes farcies au bœuf', 'boeuf', { courgette: 300, hache: 125, coulis: 80, riz: 50, herbes: 1 }, [['plaques+four', 40, ['Cuis le riz.', 'Creuse les courgettes, mélange chair, bœuf, riz et herbes.', 'Garnis, nappe de coulis, four 200 °C, 30 min, farce bien cuite.']]], 1],
  ['wok_poulet', 'Nouilles sautées au poulet', 'poulet', { nouilles: 65, poulet: 130, poelee: 180, soja: 15, ail: 1 }, [['plaques', 16, ['Cuis les nouilles, égoutte.', 'Saute le poulet en lanières 7 min, ajoute la poêlée 6 min.', 'Mélange avec nouilles, soja et ail.']]], 1],
  ['fajitas', 'Fajitas poulet-poivrons', 'poulet', { wraps: 2, poulet: 130, poivrons_s: 130, oignons_s: 40, paprika: 2, cumin: 1 }, [['plaques', 15, ['Saute poulet en lanières, poivrons et oignons avec les épices, 12 min.', 'Réchauffe les wraps et garnis.']]], 1],
  ['bowl_poulet', 'Bowl poulet, riz, avocat', 'poulet', { riz: 60, poulet: 130, avocat: 50, carotte: 80, mais: 50, soja: 10 }, [['plaques', 15, ['Cuis le riz.', 'Saute le poulet en dés 9 min, finis au soja.', 'Dispose avec carotte râpée, maïs et avocat.']]], 1],
  ['cesar', 'Salade César légère', 'poulet', { poulet: 140, salade: 100, pain: 50, skyr: 50, moutarde: 6, tomate: 100, citron: 20, huile: 5 }, [['plaques', 14, ['Grille le poulet 6 min par face et le pain en dés 3 min.', 'Mélange skyr, moutarde, citron et huile.', 'Assemble avec salade et tomates.']], ['airfryer', 15, ['Poulet à 190 °C, 15 min, pain en dés les 3 dernières minutes.', 'Mélange skyr, moutarde, citron et huile.', 'Assemble avec salade et tomates.']]], 0],
  ['gratin_poulet', 'Gratin poulet-brocolis', 'poulet', { poulet: 130, brocoli: 200, pdt: 180, creme: 60, rape: 20 }, [['plaques+four', 40, ['Cuis pommes de terre en dés 12 min à l’eau, ajoute les brocolis 5 min.', 'Dore le poulet en dés 7 min.', 'Mélange avec la crème, couvre de râpé, four 200 °C, 15 min.']]], 1],
  ['pates_poulet', 'Pâtes poulet, courgette, tomate', 'poulet', { pates: 75, poulet: 130, courgette: 150, coulis: 100, ail: 1 }, [['plaques', 17, ['Cuis les pâtes.', 'Saute poulet et courgette en dés 10 min.', 'Ajoute coulis et ail 4 min, mélange.']]], 1],
  ['plaque_poulet', 'Poulet et légumes, tout sur une plaque', 'poulet', { poulet: 150, pdt: 220, poivron: 100, courgette: 120, huile: 7, herbes: 2 }, [['four', 35, ['Coupe tout en morceaux, mélange avec huile et herbes sur une plaque.', 'Four 200 °C, 35 min, mélange à mi-cuisson.']]], 1],
  ['riz_cantonais', 'Riz sauté poulet-petits pois', 'poulet', { riz: 65, poulet: 110, oeuf: 1, petits_pois: 120, soja: 12 }, [['plaques', 20, ['Cuis le riz.', 'Saute le poulet en dés 8 min, ajoute les petits pois 5 min.', 'Brouille l’œuf à côté, mélange avec riz et soja.']]], 1],
  ['soupe_poulet', 'Soupe poulet-nouilles', 'poulet', { nouilles: 55, poulet: 130, carotte: 100, poireau: 100, bouillon: 5 }, [['plaques', 22, ['Carotte et poireau émincés 10 min dans 50 cl de bouillon.', 'Ajoute le poulet en lanières 7 min, puis les nouilles 4 min.']]], 1],
  ['couscous', 'Couscous poulet express', 'poulet', { semoule: 60, poulet: 120, pois_chiches: 60, carotte: 100, courgette: 120, bouillon: 4, cumin: 2 }, [['plaques', 28, ['Poulet doré 5 min, ajoute légumes en morceaux, bouillon, cumin et eau à hauteur, 20 min.', 'Ajoute les pois chiches 3 min.', 'Sers sur la semoule.']]], 1],
  ['wrap_dinde', 'Wraps dinde-crudités', 'dinde', { wraps: 2, blanc_dinde: 90, salade: 40, tomate: 80, carotte: 60, fromage_blanc: 40, moutarde: 5 }, [['-', 8, ['Mélange fromage blanc et moutarde, étale sur les wraps.', 'Garnis de dinde, salade, tomate et carotte râpée, roule serré.']]], 1],
  ['wok_dinde', 'Dinde sautée au chou', 'dinde', { dinde: 140, chou: 180, carotte: 80, riz: 60, soja: 15 }, [['plaques', 18, ['Cuis le riz.', 'Saute chou et carotte émincés 8 min.', 'Ajoute la dinde en lanières 6 min, puis le soja.']]], 1],
  ['dinde_pois', 'Dinde, pois chiches et épinards', 'dinde', { dinde: 130, pois_chiches: 120, epinards: 180, tomates_p: 100, cumin: 2 }, [['plaques', 17, ['Dore la dinde en dés 6 min.', 'Ajoute le reste, 10 min à couvert.']]], 1],
  ['croque', 'Croque dinde et salade', 'dinde', { pain: 80, blanc_dinde: 80, rape: 25, fromage_blanc: 20, salade: 60, tomate: 100, vinaigre: 5 }, [['four', 12, ['Étale le fromage blanc, garnis de dinde et râpé.', 'Four 200 °C, 10 à 12 min.', 'Sers avec la salade et la tomate.']], ['airfryer', 8, ['Étale le fromage blanc, garnis de dinde et râpé.', 'Air fryer 180 °C, 8 min.', 'Sers avec la salade et la tomate.']]], 0],
  ['quiche', 'Quiche sans pâte jambon-poireau', 'porc', { oeuf: 2, jambon: 80, poireau: 180, skyr: 80, rape: 15, pain: 50 }, [['plaques+four', 42, ['Fais fondre le poireau émincé 10 min.', 'Mélange œufs, skyr, jambon, râpé et poireau.', 'Four 180 °C, 30 min, sers avec le pain.']]], 1],
  ['pates_jambon', 'Pâtes jambon-petits pois', 'porc', { pates: 75, jambon: 80, petits_pois: 130, creme: 50 }, [['plaques', 12, ['Cuis les pâtes, ajoute les petits pois 5 min avant la fin.', 'Égoutte, mélange avec crème et jambon.']]], 1],
  ['endives', 'Gratin de chou-fleur au jambon', 'porc', { chou_fleur: 250, jambon: 90, creme: 70, rape: 25, pain: 50 }, [['plaques+four', 30, ['Cuis le chou-fleur 10 min à l’eau, égoutte bien.', 'Ajoute jambon, crème et râpé.', 'Four 200 °C, 18 min, sers avec le pain.']], ['microondes+four', 28, ['Cuis le chou-fleur 8 min au micro-ondes, égoutte bien.', 'Ajoute jambon, crème et râpé.', 'Four 200 °C, 18 min, sers avec le pain.']]], 1],
  ['lentilles_lardons', 'Lentilles, carottes et lardons', 'porc', { lentilles: 75, lardons: 50, carotte: 120, oignons_s: 50, moutarde: 6 }, [['plaques', 35, ['Dore lardons, oignons et carotte en dés 6 min.', 'Ajoute les lentilles et 3 fois leur volume d’eau, 25 min.', 'Finis avec la moutarde.']]], 1],
  ['porc_nouilles', 'Filet mignon sauté aux légumes', 'porc', { filet_mignon: 140, poelee: 180, nouilles: 55, soja: 15, miel: 5 }, [['plaques', 17, ['Cuis les nouilles.', 'Saute le porc en lanières 7 min, ajoute la poêlée 7 min.', 'Ajoute soja, miel et nouilles.']]], 1],
  ['pates_thon', 'Pâtes thon-tomate', 'poisson', { pates: 75, thon: 112, coulis: 130, courgette: 120, ail: 1 }, [['plaques', 14, ['Cuis les pâtes.', 'Poêle la courgette 7 min, ajoute coulis, ail et thon 4 min.', 'Mélange.']]], 1],
  ['salade_thon', 'Salade riz-thon-maïs', 'poisson', { riz: 60, thon: 112, mais: 70, tomate: 130, huile: 7, vinaigre: 6 }, [['plaques', 14, ['Cuis le riz, rince-le à l’eau froide.', 'Mélange avec thon, maïs, tomate et vinaigrette.']]], 1],
  ['salade_pdt_thon', 'Salade pommes de terre, thon, œuf', 'poisson', { pdt: 220, thon: 112, oeuf: 1, haricots_v: 130, huile: 7, moutarde: 5, vinaigre: 5 }, [['plaques', 22, ['Cuis pommes de terre 20 min, haricots verts et œuf les 10 dernières minutes.', 'Mélange avec thon et vinaigrette moutarde.']]], 1],
  ['wrap_thon', 'Wraps thon-crudités', 'poisson', { wraps: 2, thon: 112, fromage_blanc: 50, concombre: 80, carotte: 60, citron: 15 }, [['-', 8, ['Mélange thon, fromage blanc et citron.', 'Garnis les wraps avec concombre et carotte râpée.']]], 1],
  ['galettes_thon', 'Galettes thon-avoine', 'poisson', { thon: 112, oeuf: 1, avoine: 40, salade: 60, carotte: 100, huile: 5, vinaigre: 5 }, [['plaques', 12, ['Mélange thon, œuf et flocons, forme des galettes.', 'Poêle 3 à 4 min par face.', 'Sers avec les crudités.']]], 1],
  ['sardines', 'Tartines de sardines et tomate', 'poisson', { pain: 100, sardines: 95, tomate: 150, citron: 20, salade: 50 }, [['-', 6, ['Écrase les sardines égouttées avec le citron.', 'Étale sur le pain, ajoute la tomate.', 'Sers avec la salade.']]], 0],
  ['saumon_pates', 'Pâtes saumon-épinards', 'poisson', { pates: 65, saumon: 125, epinards: 150, creme: 50, citron: 15 }, [['plaques', 15, ['Cuis les pâtes.', 'Chauffe les épinards 7 min, ajoute le saumon en dés 5 min.', 'Ajoute crème et citron, mélange.']]], 1],
  ['colin_curry', 'Curry de colin aux petits pois', 'poisson', { colin: 190, petits_pois: 130, lait_coco: 90, curry: 3, riz: 55 }, [['plaques', 18, ['Cuis le riz.', 'Coco, curry et petits pois 5 min, ajoute le colin surgelé 12 min à couvert.']]], 1],
  ['brandade', 'Parmentier de colin', 'poisson', { colin: 190, pdt: 280, poireau: 120, huile: 7, ail: 1 }, [['plaques', 30, ['Cuis pommes de terre et poireau 20 min à l’eau.', 'Ajoute le colin les 10 dernières minutes.', 'Égoutte et écrase avec huile et ail.']]], 1],
  ['crevettes_nouilles', 'Nouilles sautées aux crevettes', 'crustaces', { nouilles: 65, crevettes: 150, poelee: 180, soja: 15, ail: 1 }, [['plaques', 15, ['Cuis les nouilles.', 'Saute les crevettes surgelées 5 min, jette l’eau, ajoute la poêlée 7 min.', 'Mélange avec nouilles, soja et ail.']]], 1],
  ['bowl_crevettes', 'Bowl crevettes, riz, concombre', 'crustaces', { riz: 65, crevettes: 160, concombre: 120, carotte: 80, avocat: 40, soja: 12 }, [['plaques', 14, ['Cuis le riz.', 'Poêle les crevettes 6 min.', 'Assemble avec les crudités et le soja.']]], 1],
  ['chakchouka', 'Chakchouka', 'oeuf', { oeuf: 3, tomates_p: 200, poivrons_s: 130, oignons_s: 50, cumin: 2, pain: 70 }, [['plaques', 20, ['Poivrons, oignons, tomates et cumin : 13 min à la poêle.', 'Casse les œufs dessus, couvre 5 min.', 'Sers avec le pain.']]], 0],
  ['riz_oeuf', 'Riz sauté aux œufs', 'oeuf', { riz: 65, oeuf: 3, petits_pois: 120, carotte: 60, soja: 12 }, [['plaques', 18, ['Cuis le riz.', 'Poêle petits pois et carotte en petits dés 7 min.', 'Brouille les œufs, ajoute riz et soja.']]], 1],
  ['tortilla', 'Tortilla pommes de terre-oignon', 'oeuf', { oeuf: 3, pdt: 200, oignon: 50, huile: 5, salade: 70, jambon: 40 }, [['plaques', 28, ['Pommes de terre en fines rondelles et oignon : 15 min à couvert.', 'Ajoute les œufs battus et le jambon, 5 min par face.', 'Sers avec la salade.']]], 1],
  ['frittata', 'Frittata brocolis-feta', 'oeuf', { oeuf: 3, brocoli: 180, feta: 35, pain: 60 }, [['plaques+four', 27, ['Cuis les brocolis 7 min.', 'Ajoute œufs battus et feta.', 'Four 190 °C, 17 min, sers avec le pain.']], ['microondes+airfryer', 24, ['Cuis les brocolis 6 min au micro-ondes.', 'Ajoute œufs battus et feta dans un moule.', 'Air fryer 170 °C, 16 min, sers avec le pain.']]], 1],
  ['oeufs_lentilles', 'Salade de lentilles, œufs et feta', 'oeuf', { lentilles: 65, oeuf: 2, tomate: 130, feta: 25, huile: 5, vinaigre: 6 }, [['plaques', 27, ['Cuis les lentilles 25 min et les œufs 9 min.', 'Mélange avec tomate, feta et vinaigrette.']]], 1],
  ['dahl', 'Dahl de lentilles corail', 'vegetal', { lentilles_c: 75, lait_coco: 80, tomates_p: 130, epinards: 120, curry: 3, riz: 35 }, [['plaques', 22, ['Lentilles, tomates, épinards, curry et 2 fois leur volume d’eau : 15 min.', 'Ajoute le lait de coco 3 min.', 'Sers avec le riz.']]], 1],
  ['bolo_lentilles', 'Pâtes bolognaise aux lentilles corail', 'vegetal', { pates: 65, lentilles_c: 60, coulis: 150, carotte: 80, oignons_s: 50, herbes: 1 }, [['plaques', 22, ['Oignons et carotte râpée 5 min, ajoute lentilles, coulis et un verre d’eau, 15 min.', 'Cuis les pâtes, mélange.']]], 1],
  ['chili_vege', 'Chili végétarien', 'vegetal', { haricots_r: 150, hache_vege: 80, tomates_p: 150, poivrons_s: 80, riz: 45, cumin: 2, paprika: 2 }, [['plaques', 22, ['Haché végétal et poivrons 7 min.', 'Ajoute tomates, haricots rincés et épices, 12 min.', 'Sers avec le riz.']]], 1],
  ['chili_soja', 'Chili au soja', 'vegetal', { pst: 30, haricots_r: 110, tomates_p: 160, poivrons_s: 80, riz: 50, cumin: 2, paprika: 2 }, [['plaques', 25, ['Réhydrate les protéines de soja 10 min dans l’eau chaude, égoutte.', 'Dore-les avec les poivrons 5 min, ajoute tomates, haricots rincés et épices, 12 min.', 'Sers avec le riz.']]], 1],
  ['curry_pois', 'Curry pois chiches, tofu et épinards', 'vegetal', { pois_chiches: 130, tofu: 100, epinards: 180, lait_coco: 80, curry: 3 }, [['plaques', 15, ['Dore le tofu en dés 5 min.', 'Ajoute le reste, 10 min à couvert.']]], 1],
  ['nouilles_tofu', 'Nouilles sautées au tofu', 'vegetal', { nouilles: 65, tofu: 150, poelee: 180, soja: 15, ail: 1 }, [['plaques', 17, ['Cuis les nouilles.', 'Dore le tofu 7 min, ajoute la poêlée 7 min.', 'Mélange avec nouilles, soja et ail.']]], 1],
  ['bowl_vege', 'Bowl quinoa, pois chiches, tofu fumé', 'vegetal', { quinoa: 55, pois_chiches: 110, tofu_fume: 50, houmous: 30, carotte: 80, tomate: 100 }, [['plaques', 15, ['Cuis le quinoa 12 min.', 'Assemble avec pois chiches rincés, tofu en dés, crudités et houmous.']]], 1],
  ['gnocchi_vege', 'Gnocchis poêlés, tofu fumé, épinards', 'vegetal', { gnocchi: 150, tofu_fume: 90, epinards: 200 }, [['plaques', 14, ['Chauffe les épinards 7 min, réserve.', 'Dore gnocchis et tofu fumé en dés 6 min.', 'Mélange.']]], 1],
  ['soupe_lentilles', 'Soupe lentilles corail-carotte', 'vegetal', { lentilles_c: 80, carotte: 180, oignons_s: 50, bouillon: 4, cumin: 2, pain: 50 }, [['plaques', 24, ['Mets tout sauf le pain avec 50 cl d’eau, 20 min.', 'Mixe ou écrase, sers avec le pain.']]], 1],
  ['wrap_vege', 'Wraps haricots rouges et tofu fumé', 'vegetal', { wraps: 2, haricots_r: 80, tofu_fume: 70, mais: 50, tomate: 80, paprika: 1 }, [['plaques', 9, ['Poêle tofu, haricots, maïs et paprika 6 min.', 'Ajoute la tomate, garnis les wraps.']]], 1],
];

const MATIN = [
  ['m_skyr', 'Skyr, avoine et banane', 'laitage', { skyr: 200, avoine: 40, banane: 120 }, [['-', 3, ['Mélange le tout dans un bol.']]]],
  ['m_fb', 'Fromage blanc, avoine, fruits rouges', 'laitage', { fromage_blanc: 200, avoine: 45, fruits_rouges: 90, miel: 8 }, [['-', 3, ['Sors les fruits rouges la veille au frigo.', 'Mélange le tout.']]]],
  ['m_oeufs', 'Œufs brouillés sur pain complet', 'oeuf', { oeuf: 2, pain: 60, tomate: 80 }, [['plaques', 6, ['Brouille les œufs 3 min.', 'Sers sur le pain avec la tomate.']]]],
  ['m_pancakes', 'Pancakes banane-avoine', 'oeuf', { oeuf: 2, banane: 100, avoine: 45 }, [['plaques', 10, ['Écrase la banane, mélange avec œufs et avoine.', 'Cuis 2 min par face.']]]],
  ['m_porridge', 'Porridge soja, beurre de cacahuète', 'vegetal', { avoine: 50, yaourt_soja: 200, beurre_cac: 15, pomme: 80 }, [['microondes', 4, ['Avoine et un peu d’eau 2 min au micro-ondes.', 'Ajoute yaourt, pomme et beurre de cacahuète.']], ['plaques', 6, ['Avoine et un peu d’eau 4 min à la casserole.', 'Ajoute yaourt, pomme et beurre de cacahuète.']]]],
  ['m_tartines', 'Tartines dinde et fromage blanc', 'dinde', { pain: 70, blanc_dinde: 60, fromage_blanc: 40, concombre: 60 }, [['-', 4, ['Étale le fromage blanc, garnis de dinde et concombre.']]]],
  ['m_amandes', 'Skyr, pomme et amandes', 'laitage', { skyr: 200, pomme: 160, amandes: 15, cannelle: 1 }, [['-', 3, ['Coupe la pomme, mélange le tout.']]]],
  ['m_bc', 'Tartines cacahuète-banane et yaourt soja', 'vegetal', { pain: 70, beurre_cac: 20, banane: 60, yaourt_soja: 100 }, [['-', 3, ['Tartine, ajoute la banane, mange le yaourt à côté.']]]],
  ['m_riz', 'Œufs durs, banane et amandes', 'oeuf', { oeuf: 2, banane: 120, amandes: 20 }, [['plaques', 10, ['Cuis les œufs 9 min, prépare-les la veille si tu veux.']]]],
];

const fusion = (...o) => { const r = {}; for (const x of o) for (const k in x) r[k] = (r[k] || 0) + x[k]; return r; };

/** Choisit un appareil pour chaque élément de l'assiette, en évitant de charger deux fois l'air fryer. null si impossible. */
export function cuisson(plat, appareils) {
  const ok = a => a === '-' || a.split('+').every(x => appareils.includes(x));
  if (!plat.parts) {
    const m = plat.modes.find(x => ok(x[0]));
    return m && { min: m[1], etapes: m[2], app: m[0] === '-' ? [] : m[0].split('+') };
  }
  let best = null;
  const essai = (i, choix) => {
    if (i === plat.parts.length) {
      const t = {};
      for (const [a, m] of choix) t[a] = a === 'airfryer' || a === 'microondes' ? (t[a] || 0) + m : Math.max(t[a] || 0, m);
      const min = Math.max(...Object.values(t));
      if (!best || min < best.min) best = { min, choix: [...choix] };
      return;
    }
    for (const m of plat.parts[i]) if (ok(m[0])) essai(i + 1, [...choix, m]);
  };
  essai(0, []);
  if (!best) return null;
  return { min: best.min + 3, app: [...new Set(best.choix.map(c => c[0]).filter(a => a !== '-'))],
    etapes: [...best.choix].sort((a, b) => b[1] - a[1]).map(c => c[2]) };
}

// Ce qui se prépare en quelques minutes au moment du repas, même quand le reste est cuisiné à l'avance.
const MINUTE = ['potatoes', 'salade', 'tomate', 'concombre', 'carotte'];
export const PLATS = {};
const ajoute = p => {
  p.comp ||= [{ id: p.id, nom: p.nom, ing: p.ing, modes: p.modes }];
  p.lotIng = fusion(...p.comp.filter(c => !c.minute).map(c => c.ing)); p.minIng = fusion(...p.comp.filter(c => c.minute).map(c => c.ing));
  p.allergenes = [...new Set(Object.keys(p.ing).flatMap(i => ING[i].all))];
  p.familles = [...new Set(Object.keys(p.ing).flatMap(i => ING[i].tags))];
  PLATS[p.id] = p;
};
for (const [id, nom, prot, ing, modes, fec, leg, emp] of BASES)
  for (const f of new Set(fec)) for (const l of new Set(leg)) {
    const [fn, fi, fm] = FECULENTS[f], [ln, li, lm] = LEGUMES[l];
    ajoute({ id: `${id}.${f}.${l}`, base: id, titre: nom, avec: `${fn} et ${ln}`, nom: `${nom}, ${fn} et ${ln}`, prot, ing: fusion(ing, fi, li), parts: [modes, fm, lm], lot: !!emp,
      comp: [{ id: 'b:' + id, nom, ing, modes }, { id: 'f:' + f, nom: fn, ing: fi, modes: fm, minute: MINUTE.includes(f) }, { id: 'l:' + l, nom: ln, ing: li, modes: lm, minute: MINUTE.includes(l) }],
      emporter: !!emp && !['potatoes', 'salade'].includes(f) && l !== 'salade', repas: 'plat', vue: [prot, f, l] });
  }
for (const [id, nom, prot, ing, modes, emp] of P) ajoute({ id, base: id, titre: nom, avec: '', nom, prot, ing, modes, emporter: !!emp, lot: !!emp, repas: 'plat', vue: [prot] });
for (const [id, nom, prot, ing, modes] of MATIN) ajoute({ id, base: id, titre: nom, avec: '', nom, prot, ing, modes, emporter: true, repas: 'matin', vue: [prot] });

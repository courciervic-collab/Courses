// Catalogue d'ingrédients. Les prix sont des ESTIMATIONS de départ, à corriger avec les tickets de caisse.
// Une ligne : id | nom | rayon | unité | contenance | conditionnement | prix € | kcal | protéines |
//             conservation (F frais, S surgelé, P placard, B base de placard) | jours avant péremption |
//             jours une fois ouvert | se congèle (o/n) | allergènes | familles
// kcal et protéines : pour 100 g ou 100 ml, ou pour 1 pièce quand l'unité est « u ».
const LIGNES = `
poulet|Filets de poulet|Boucherie|g|450|barquette 450 g|5.90|110|23|F|6|2|o||poulet,viande
pilons|Pilons de poulet|Boucherie|g|1000|barquette 1 kg|5.20|115|13.5|F|6|2|o||poulet,viande
dinde|Escalopes de dinde|Boucherie|g|400|barquette 400 g|5.40|108|24|F|6|2|o||dinde,viande
hache|Steaks hachés 5 %|Boucherie|g|500|4 x 125 g|7.20|125|21|F|4|1|o||boeuf,viande
emince_boeuf|Émincé de bœuf|Boucherie|g|300|barquette 300 g|6.30|125|22|F|5|1|o||boeuf,viande
filet_mignon|Filet mignon de porc|Boucherie|g|500|pièce 500 g|6.50|120|22|F|6|2|o||porc,viande
cote_porc|Côtes de porc|Boucherie|g|500|barquette 500 g|4.50|150|18|F|5|2|o||porc,viande
jambon|Jambon blanc|Charcuterie|g|160|4 tranches|2.60|115|21|F|12|3|n||porc,viande
blanc_dinde|Blanc de dinde en tranches|Charcuterie|g|160|4 tranches|2.50|102|21|F|12|3|n||dinde,viande
lardons|Lardons allégés|Charcuterie|g|200|2 x 100 g|2.20|200|17|F|14|3|o||porc,viande
saumon|Pavés de saumon|Poissonnerie|g|250|2 pavés|7.90|200|20|F|3|1|o|poisson|poisson
oeuf|Œufs plein air|Crèmerie|u|12|boîte de 12|3.60|75|6.8|F|21|21|n|oeuf|oeuf
skyr|Skyr nature|Crèmerie|g|450|pot 450 g|2.20|60|10|F|14|5|n|lait|laitage
fromage_blanc|Fromage blanc 3 %|Crèmerie|g|1000|pot 1 kg|2.50|75|7.5|F|14|5|n|lait|laitage
yaourt_soja|Yaourt soja nature|Crèmerie|g|400|4 pots|1.60|50|4|F|20|4|n|soja|vegetal
mozza|Mozzarella|Crèmerie|g|125|boule 125 g|1.10|240|18|F|14|2|n|lait|laitage
feta|Feta|Crèmerie|g|200|200 g|2.50|265|16|F|30|6|n|lait|laitage
rape|Emmental râpé|Crèmerie|g|200|sachet 200 g|1.90|370|28|F|25|7|o|lait|laitage
creme|Crème légère 4 %|Crèmerie|g|200|brique 20 cl|1.00|70|3.2|P|||n|lait|laitage
creme_soja|Crème de soja cuisine|Épicerie|g|200|brique 20 cl|1.00|150|2.5|P|||n|soja|vegetal
tofu|Tofu nature|Crèmerie|g|250|250 g|2.40|130|14|F|20|3|o|soja|vegetal,tofu
tofu_fume|Tofu fumé|Crèmerie|g|200|200 g|2.90|165|18|F|20|3|o|soja|vegetal,tofu
steak_vege|Steaks végétaux (soja, blé)|Crèmerie|g|200|2 x 100 g|3.30|180|18|F|14|2|o|soja,gluten|vegetal
hache_vege|Haché végétal|Crèmerie|g|250|barquette 250 g|3.60|165|17|F|10|2|o|soja,gluten|vegetal
gnocchi|Gnocchis à poêler|Crèmerie|g|350|sachet 350 g|1.80|165|4|F|25|3|o|gluten,oeuf,lait|
poulet_surg|Filets de poulet surgelés|Surgelés|g|1000|sachet 1 kg|9.90|105|22|S|||n||poulet,viande
hache_surg|Steaks hachés 5 % surgelés|Surgelés|g|1000|10 x 100 g|12.50|125|21|S|||n||boeuf,viande
colin|Filets de colin surgelés|Surgelés|g|400|boîte 400 g|4.60|75|17|S|||n|poisson|poisson
cabillaud|Dos de cabillaud surgelés|Surgelés|g|400|boîte 400 g|7.20|78|18|S|||n|poisson|poisson
crevettes|Crevettes décortiquées surgelées|Surgelés|g|300|sachet 300 g|6.20|75|17|S|||n|crustaces,sulfites|crustaces
potatoes|Potatoes surgelées|Surgelés|g|1000|sachet 1 kg|2.60|140|2.3|S|||n|gluten|
haricots_v|Haricots verts surgelés|Surgelés|g|1000|sachet 1 kg|2.10|28|1.8|S|||n||legume
brocoli|Brocolis surgelés|Surgelés|g|1000|sachet 1 kg|2.50|30|2.8|S|||n||legume
poelee|Poêlée de légumes surgelée|Surgelés|g|750|sachet 750 g|2.90|45|2|S|||n||legume
petits_pois|Petits pois surgelés|Surgelés|g|1000|sachet 1 kg|2.40|75|5.5|S|||n||legume
epinards|Épinards hachés surgelés|Surgelés|g|1000|sachet 1 kg|2.20|25|3|S|||n||legume
ratatouille|Ratatouille surgelée|Surgelés|g|750|sachet 750 g|3.00|45|1.2|S|||n||legume
chou_fleur|Chou-fleur surgelé|Surgelés|g|1000|sachet 1 kg|2.30|24|2|S|||n||legume
poivrons_s|Poivrons en lanières surgelés|Surgelés|g|600|sachet 600 g|2.40|27|1|S|||n||legume
oignons_s|Oignons émincés surgelés|Surgelés|g|450|sachet 450 g|1.50|35|1.1|S|||n||legume
champis_s|Champignons émincés surgelés|Surgelés|g|600|sachet 600 g|2.40|22|2.5|S|||n||legume
fruits_rouges|Fruits rouges surgelés|Surgelés|g|450|sachet 450 g|3.60|45|1|S|||n||fruit
pdt|Pommes de terre|Fruits et légumes|g|1500|filet 1,5 kg|2.60|80|2|F|25|25|n||legume
patate_douce|Patate douce|Fruits et légumes|g|350|pièce d'environ 350 g|0.95|86|1.6|F|14|5|n||legume
carotte|Carottes|Fruits et légumes|g|1000|sachet 1 kg|1.50|38|0.8|F|14|14|n||legume
courgette|Courgette|Fruits et légumes|g|250|pièce d'environ 250 g|0.75|17|1.3|F|6|3|n||legume
tomate|Tomate|Fruits et légumes|g|130|pièce d'environ 130 g|0.45|19|0.9|F|6|2|n||legume
tomates_c|Tomates cerises|Fruits et légumes|g|250|barquette 250 g|1.80|25|1.1|F|6|4|n||legume
concombre|Concombre|Fruits et légumes|g|350|pièce|1.10|14|0.7|F|7|3|n||legume
poivron|Poivron|Fruits et légumes|g|200|pièce d'environ 200 g|0.85|27|1|F|8|4|n||legume
salade|Salade en sachet|Fruits et légumes|g|200|sachet 200 g|1.50|15|1.3|F|5|2|n||legume
champignons|Champignons de Paris|Fruits et légumes|g|250|barquette 250 g|1.60|22|2.7|F|5|3|n||legume
poireau|Poireau|Fruits et légumes|g|200|pièce d'environ 200 g|0.70|29|1.5|F|8|5|n||legume
chou|Chou blanc|Fruits et légumes|g|900|pièce|1.80|25|1.3|F|18|8|n||legume
avocat|Avocat|Fruits et légumes|g|150|pièce|1.10|160|2|F|4|1|n||legume
oignon|Oignons jaunes|Fruits et légumes|g|500|filet 500 g|1.20|40|1.1|F|25|25|n||legume
citron|Citron|Fruits et légumes|g|110|pièce|0.50|29|1|F|18|6|n||fruit
banane|Banane|Fruits et légumes|g|120|pièce|0.25|90|1.1|F|5|5|n||fruit
pomme|Pomme|Fruits et légumes|g|160|pièce|0.40|52|0.3|F|18|18|n||fruit
poire|Poire|Fruits et légumes|g|170|pièce|0.55|57|0.4|F|7|7|n||fruit
kiwi|Kiwi|Fruits et légumes|g|90|pièce|0.40|61|1.1|F|14|14|n||fruit
clementine|Clémentine|Fruits et légumes|g|75|pièce|0.25|47|0.8|F|10|10|n||fruit
mandarine|Mandarine|Fruits et légumes|g|85|pièce|0.28|53|0.8|F|10|10|n||fruit
orange|Orange|Fruits et légumes|g|200|pièce|0.45|47|0.9|F|14|14|n||fruit
pamplemousse|Pamplemousse|Fruits et légumes|g|350|pièce|1.00|42|0.8|F|14|3|n||fruit
raisin|Raisin|Fruits et légumes|g|500|barquette 500 g|2.40|69|0.7|F|6|6|n||fruit
fraise|Fraises|Fruits et légumes|g|500|barquette 500 g|3.90|33|0.7|F|3|2|n||fruit
framboise|Framboises|Fruits et légumes|g|125|barquette 125 g|2.40|52|1.2|F|2|2|n||fruit
cerise|Cerises|Fruits et légumes|g|500|sachet 500 g|3.90|63|1.1|F|5|5|n||fruit
abricot|Abricot|Fruits et légumes|g|55|pièce|0.25|48|1.4|F|5|5|n||fruit
peche|Pêche|Fruits et légumes|g|150|pièce|0.50|39|0.9|F|5|5|n||fruit
nectarine|Nectarine|Fruits et légumes|g|140|pièce|0.48|44|1.1|F|5|5|n||fruit
melon|Melon|Fruits et légumes|g|900|pièce|2.30|34|0.8|F|6|3|n||fruit
prune|Prune|Fruits et légumes|g|45|pièce|0.16|46|0.7|F|6|6|n||fruit
figue|Figue|Fruits et légumes|g|45|pièce|0.40|74|0.8|F|3|3|n||fruit
myrtille|Myrtilles|Fruits et légumes|g|125|barquette 125 g|2.30|57|0.7|F|5|4|n||fruit
riz|Riz basmati|Épicerie|g|1000|paquet 1 kg|2.60|350|8|P|||n||
riz_complet|Riz complet|Épicerie|g|500|paquet 500 g|1.60|350|7.5|P|||n||
pates|Pâtes complètes|Épicerie|g|500|paquet 500 g|1.15|350|13|P|||n|gluten|
semoule|Semoule|Épicerie|g|500|paquet 500 g|1.10|355|12|P|||n|gluten|
boulgour|Boulgour|Épicerie|g|500|paquet 500 g|1.60|345|12|P|||n|gluten|
pst|Protéines de soja texturées|Épicerie|g|300|sachet 300 g|3.60|340|50|P|||n|soja|vegetal
quinoa|Quinoa|Épicerie|g|400|paquet 400 g|3.20|365|14|P|||n||
nouilles|Nouilles de blé|Épicerie|g|250|paquet 250 g|1.50|350|12|P|||n|gluten|
lentilles|Lentilles vertes|Épicerie|g|500|paquet 500 g|1.70|330|25|P|||n||legumineuse
lentilles_c|Lentilles corail|Épicerie|g|500|paquet 500 g|2.20|345|25|P|||n||legumineuse
avoine|Flocons d'avoine|Épicerie|g|500|paquet 500 g|1.40|370|13|P|||n|gluten|
pois_chiches|Pois chiches en conserve|Conserves|g|265|boîte, 265 g égouttés|0.95|130|7.5|P|||n||legumineuse
haricots_r|Haricots rouges en conserve|Conserves|g|250|boîte, 250 g égouttés|0.95|115|8|P|||n||legumineuse
mais|Maïs en conserve|Conserves|g|285|boîte, 285 g égouttés|1.10|95|3|P|||n||legume
thon|Thon au naturel|Conserves|g|112|boîte, 112 g égouttés|1.50|112|26|P|||n|poisson|poisson
sardines|Sardines à l'huile d'olive|Conserves|g|95|boîte, 95 g égouttés|1.50|215|24|P|||n|poisson|poisson
tomates_p|Tomates pelées concassées|Conserves|g|400|boîte 400 g|0.90|22|1.2|P|||n||legume
coulis|Coulis de tomate|Conserves|g|500|brique 500 g|1.00|35|1.5|P|||n||legume
lait_coco|Lait de coco léger|Épicerie|g|200|brique 20 cl|1.20|80|0.8|P|||n|sulfites|
wraps|Tortillas de blé|Épicerie|u|8|paquet de 8|1.90|125|3.5|P|||n|gluten|
pain|Pain complet tranché|Pain|g|500|paquet 500 g|1.90|245|9.5|F|8|8|o|gluten,soja|
buns|Pains burger complets|Pain|u|4|paquet de 4|1.70|165|6|F|10|4|o|gluten,sesame,lait|
houmous|Houmous|Crèmerie|g|175|pot 175 g|2.00|280|7|F|15|4|n|sesame|legumineuse
beurre_cac|Beurre de cacahuète|Épicerie|g|350|pot 350 g|3.20|610|26|P|||n|arachide|
amandes|Amandes|Épicerie|g|200|sachet 200 g|2.90|610|21|P|||n|fruits_coque|
chapelure|Chapelure|Épicerie|g|250|boîte 250 g|1.10|360|11|P|||n|gluten|
huile|Huile d'olive|Placard|g|750|bouteille 75 cl|7.90|900|0|B|||n||
maggi|Arôme Maggi|Placard|g|200|flacon 200 ml|2.90|20|3|B|||n|gluten,celeri|
soja|Sauce soja|Placard|g|250|bouteille 25 cl|2.20|60|8|B|||n|gluten,soja|
moutarde|Moutarde|Placard|g|370|pot 370 g|1.30|150|7|B|||n|moutarde,sulfites|
paprika|Paprika|Placard|g|45|flacon|1.50|300|14|B|||n||
curry|Curry|Placard|g|45|flacon|1.60|325|13|B|||n|moutarde,celeri|
cumin|Cumin|Placard|g|40|flacon|1.60|375|18|B|||n||
herbes|Herbes de Provence|Placard|g|20|flacon|1.30|270|9|B|||n||
ail|Ail en poudre|Placard|g|60|flacon|1.50|330|16|B|||n||
miel|Miel|Placard|g|250|pot 250 g|3.50|320|0.4|B|||n||
vinaigre|Vinaigre balsamique|Placard|g|250|bouteille 25 cl|2.00|90|0.5|B|||n|sulfites|
bouillon|Bouillon de légumes en cube|Placard|g|120|boîte de 12 cubes|1.50|250|9|B|||n|celeri,gluten|
cannelle|Cannelle|Placard|g|40|flacon|1.60|250|4|B|||n||
`;
const liste = s => (s ? s.split(',') : []);
export const ING = {};
for (const l of LIGNES.trim().split('\n')) {
  const c = l.split('|');
  ING[c[0]] = { id: c[0], nom: c[1], rayon: c[2], u: c[3], pack: +c[4], cond: c[5], prix: +c[6], kcal: +c[7], prot: +c[8],
    cons: c[9], jours: +c[10] || null, ouvert: +c[11] || null, congel: c[12] === 'o', all: liste(c[13]), tags: liste(c[14]) };
}
export const RAYONS = ['Fruits et légumes', 'Boucherie', 'Charcuterie', 'Poissonnerie', 'Crèmerie', 'Pain', 'Épicerie', 'Conserves', 'Surgelés', 'Placard'];
export const ALLERGENES = { lait: 'Lactose / lait', gluten: 'Gluten', oeuf: 'Œuf', arachide: 'Arachide', fruits_coque: 'Fruits à coque', soja: 'Soja',
  poisson: 'Poisson', crustaces: 'Crustacés', moutarde: 'Moutarde', celeri: 'Céleri', sesame: 'Sésame', sulfites: 'Sulfites' };
export const PROTEINES = { poulet: 'Poulet', dinde: 'Dinde', boeuf: 'Bœuf', porc: 'Porc', poisson: 'Poisson', crustaces: 'Crevettes', oeuf: 'Œufs', vegetal: 'Végétal' };
export const APPAREILS = { plaques: 'Plaques', four: 'Four', airfryer: 'Air fryer', microondes: 'Micro-ondes' };
// Fruits de saison en France : [mois, grammes pour une portion]. Calendrier : evous.fr, « Fruits de saison en France ».
export const FRUITS = {
  pomme: [[1, 2, 3, 4, 6, 8, 9, 10, 11, 12], 160], poire: [[1, 2, 3, 4, 7, 8, 9, 10, 11, 12], 170], kiwi: [[1, 2, 3, 11, 12], 90], clementine: [[1, 2, 11, 12], 150],
  mandarine: [[1, 2, 11, 12], 170], orange: [[1, 2, 3, 11, 12], 200], pamplemousse: [[1, 2, 3, 4, 5, 6], 175], raisin: [[8, 9, 10], 125], fraise: [[5, 6, 7, 8], 125],
  framboise: [[6, 7, 8, 10], 62.5], cerise: [[5, 6, 7], 125], abricot: [[6, 7, 8], 165], peche: [[6, 7, 8, 9], 150], nectarine: [[7, 8], 140], melon: [[6, 7, 8, 9], 225],
  prune: [[6, 7, 8, 9], 135], figue: [[7, 8, 9, 10], 90], myrtille: [[7, 8, 9, 10], 62.5],
};
// Versions rapides à choisir pour un produit : nom, kcal, protéines. Chacun peut aussi saisir les siennes.
export const VARIANTES = {
  creme: [['Crème légère 4 %', 70, 3.2], ['Crème légère 12 %', 135, 3], ['Crème 30 %', 290, 2.3]],
  hache: [['Steaks hachés 5 %', 125, 21], ['Steaks hachés 10 %', 170, 20], ['Steaks hachés 15 %', 215, 18.5]],
  hache_surg: [['Steaks hachés 5 % surgelés', 125, 21], ['Steaks hachés 15 % surgelés', 215, 18.5]],
  fromage_blanc: [['Fromage blanc 0 %', 48, 8], ['Fromage blanc 3 %', 75, 7.5]],
  mozza: [['Mozzarella', 240, 18], ['Mozzarella légère', 165, 20]],
  rape: [['Emmental râpé', 370, 28], ['Râpé allégé', 270, 30]],
  lait_coco: [['Lait de coco léger', 80, 0.8], ['Lait de coco classique', 180, 1.6]],
  jambon: [['Jambon blanc', 115, 21], ['Jambon blanc dégraissé', 102, 21]],
};

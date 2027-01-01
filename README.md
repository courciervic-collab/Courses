# Menus et courses

Appli de téléphone, en français, gratuite : menus simples et protéinés selon le foyer, le budget, les allergènes, les appareils et les repas pris chez soi, puis liste de courses, dates de péremption et correction des prix par ticket de caisse.

- Aucune installation ni serveur : des fichiers statiques. En local : `python3 -m http.server`, puis http://localhost:8000
- Tests : `npm test`
- `js/ingredients.js` : produits, **prix de départ estimés**, allergènes, durées de conservation
- `js/plats.js` : les plats (assiettes combinées et plats complets)
- `js/moteur.js` : choix des menus, panier, réserves, péremption, tickets
- `js/app.js` : les écrans

Les données restent dans le navigateur. Les tickets sont lus sur le téléphone avec Tesseract (dossier `ocr/`, licence Apache 2.0). Ouverte comme page Claude, l'appli garde les données dans l'espace privé du compte et Claude lit les tickets.

Polices Gabarito et Figtree : licence OFL (dossier `polices/`). La page bloque toute connexion vers un autre site. À chaque mise à jour, augmenter le numéro de cache dans `sw.js`.

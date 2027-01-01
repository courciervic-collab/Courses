// Sauvegarde : dans le téléphone, et dans l'espace privé du compte quand la page est ouverte depuis Claude.
const CLE = 'menus-courses-v1';
export function lire() { try { return JSON.parse(localStorage.getItem(CLE)); } catch { return null; } }
let doc = null, pret = false, minuterie, dernier = null;
export function ecrire(etat) {
  etat.maj = Date.now();
  dernier = etat;
  try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* stockage refusé : la page reste utilisable */ }
  pousser();
}
let enCours = false;
function pousser() {
  if (!pret) return;
  clearTimeout(minuterie);
  minuterie = setTimeout(async () => {
    if (enCours) return pousser();
    enCours = true;
    const envoi = dernier;
    try { await doc.set({ maj: envoi.maj, json: JSON.stringify(envoi) }); } catch { /* hors ligne : gardé dans le téléphone */ }
    enCours = false;
    if (dernier.maj !== envoi.maj) pousser();
  }, 900);
}
/** Relie au compte ; appelle recu(etat) quand une version plus récente arrive d'un autre appareil. */
export async function relier(local, recu) {
  dernier = local();
  if (!window.claude?.use) return;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = await user?.id();
    if (!db || !id) return;
    doc = db.doc(`data/users/${id}/etat`);
    doc.onSnapshot(s => {
      if (s.metadata?.fromCache) return;
      const d = s.exists ? s.data() : null;
      const premier = !pret;
      pret = true;
      if (d && d.maj > (local()?.maj || 0)) { try { const e = JSON.parse(d.json); dernier = e; localStorage.setItem(CLE, d.json); recu(e); } catch { /* copie illisible : on garde celle du téléphone */ } }
      else if (premier && local()?.maj && d?.maj !== local().maj) { dernier = local(); pousser(); }
    }, () => {});
  } catch { /* compte indisponible : sauvegarde du téléphone seulement */ }
}

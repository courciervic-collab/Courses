// Lecture des photos de tickets. Depuis Claude : Claude lit la photo. Sinon : lecture gratuite sur le téléphone, sans envoi.
import { consigneTicket, lireTexteTicket } from './moteur.js';
let sample;
export async function lecteur() {
  if (sample === undefined && window.claude?.use) {
    sample = await claude.use('sample');
    try { if (!(await sample?.limits())?.images) sample = null; } catch { sample = null; }
  }
  return sample ? 'claude' : 'telephone';
}
/** Réduit la photo et renforce le contraste pour la lecture sur le téléphone. */
async function preparer(fichier) {
  const img = await createImageBitmap(fichier), e = Math.min(2.5, 1500 / img.width, 5000 / img.height), c = document.createElement('canvas');
  c.width = img.width * e; c.height = img.height * e;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height), h = new Uint32Array(256), n = c.width * c.height;
  for (let i = 0; i < d.data.length; i += 4) { const v = (d.data[i] * 77 + d.data[i + 1] * 150 + d.data[i + 2] * 29) >> 8; d.data[i] = v; h[v]++; }
  let lo = 0, hi = 255, s = 0;
  while ((s += h[lo]) < n * 0.02) lo++;
  s = 0; while ((s += h[hi]) < n * 0.3) hi--;
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.max(0, Math.min(255, (d.data[i] - lo) * 255 / Math.max(1, hi - lo))); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; }
  g.putImageData(d, 0, 0);
  return c;
}
const script = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko({ code: 'pas_de_lecteur' }); document.head.append(s); });
/** Les photos d'iPhone (HEIC) et les très grandes photos deviennent des JPEG raisonnables. */
async function enJpeg(f) {
  try {
    const i = await createImageBitmap(f), e = Math.min(1, 2600 / Math.max(i.width, i.height)), c = document.createElement('canvas');
    c.width = i.width * e; c.height = i.height * e; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    return await new Promise(ok => c.toBlob(b => ok(b || f), 'image/jpeg', 0.9));
  } catch { return f; }
}
export async function lireTicket(fichiers, appris, avance) {
  if (await lecteur() === 'claude') {
    avance('Claude lit ton ticket…');
    return sample.json(consigneTicket(), { images: await Promise.all([...fichiers].map(enJpeg)), cache: false });
  }
  avance('Préparation de la lecture…');
  if (!window.Tesseract) await script('ocr/tesseract.min.js');
  const u = f => new URL('ocr/' + f, document.baseURI).href;
  const w = await Tesseract.createWorker('fra', 1, { workerPath: u('worker.min.js'), corePath: u('tesseract-core-simd-lstm.wasm.js'), langPath: u('').replace(/\/$/, ''), workerBlobURL: false,
    logger: m => m.status === 'recognizing text' && avance(`Lecture du ticket : ${Math.round(m.progress * 100)} %`) });
  try {
    await w.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
    let texte = '';
    for (const f of fichiers) texte += (await w.recognize(await preparer(f))).data.text + '\n';
    return lireTexteTicket(texte, appris);
  } finally { w.terminate(); }
}

/** Cette semaine : un outil (TCC ou psychologie positive) et une fiche de Mes cours, partagés par l'accueil et les rappels push. */
export const HONNEUR_KIND = 'honneur';

/** [id, nom] des exercices de Mes outils TCC (OUTILS puis PSYCHO_POSITIVE), vérifiés par un test. */
export const HONNEUR_OUTILS: [string, string][] = [
  ['colonnes', 'Colonnes de Beck'],
  ['abc', 'Analyse ABC'],
  ['fleche', 'Flèche descendante'],
  ['experience', 'Expérience comportementale'],
  ['probleme', 'Résolution de problèmes'],
  ['inquietude', 'Trier une inquiétude'],
  ['activite', 'Activation comportementale'],
  ['exposition', 'Exposition graduée'],
  ['bienveillance', 'Me parler avec bienveillance'],
  ['forces', 'La roue de mes forces'],
  ['valeurs', 'La cible de mes valeurs'],
  ['chaises', 'Les chaises de la compassion'],
  ['savourer', 'Savourer les petits moments'],
  ['emerveillement', 'L’émerveillement'],
  ['admiration', 'L’admiration dans le couple'],
];
/** [id, titre] des fiches de Mes cours (LESSONS), vérifiés par un test. */
export const HONNEUR_COURS: [string, string][] = [
  ['tafsir-fatiha', 'Tafsir d’Al-Fâtiha'],
  ['tafsir-ikhlas', 'Tafsir d’Al-Ikhlâs'],
  ['tafsir-falaq', 'Tafsir d’Al-Falaq'],
  ['tafsir-nas', 'Tafsir d’An-Nâs'],
  ['noms-allah', 'Les 99 noms d’Allah'],
  ['istikhara', 'La prière de consultation'],
  ['retour-allah', 'Retour vers Allah'],
  ['invocations-mot-a-mot', 'Les invocations du quotidien mot à mot'],
  ['calligraphie-coran', 'Tout comprendre sur la calligraphie du Coran'],
  ['rabbi-inni', 'Rabbi innî limâ anzalta ilayya min khayrin faqîr'],
  ['kursi', 'Ayat al-Kursî'],
  ['al-wadud', 'Al-Wadûd'],
  ['tajwid', 'Tajwid · module 1'],
  ['priere', 'La prière pas à pas'],
  ['roqya', 'La roqya'],
  ['omra', 'La Omra pas à pas'],
  ['hajj', 'Le Hajj pas à pas'],
];

const dayNum = (iso: string) => Math.floor(Date.parse(iso + 'T12:00:00Z') / 86_400_000);
const isoOfNum = (n: number) => new Date(n * 86_400_000).toISOString().slice(0, 10);
/** Lundi de la semaine (le 1er janvier 1970 était un jeudi). */
export const lundiDe = (iso: string) => isoOfNum(dayNum(iso) - ((dayNum(iso) + 3) % 7 + 7) % 7);
const pick = <T,>(list: T[], n: number) => list[((n % list.length) + list.length) % list.length]!;

export function honneurDeLaSemaine(iso: string) {
  const lundi = lundiDe(iso), w = Math.floor((dayNum(lundi) + 3) / 7);
  const [outil, outilNom] = pick(HONNEUR_OUTILS, w), [cours, coursNom] = pick(HONNEUR_COURS, w * 5);
  return { lundi, outil, outilNom, cours, coursNom };
}

/** Lundi, puis tous les 2 jours (mercredi, vendredi, dimanche) tant que ce n'est pas fait. */
export function honneurPush(iso: string, outilFait: boolean, coursFait: boolean, islam: boolean) {
  const h = honneurDeLaSemaine(iso);
  if ((dayNum(iso) - dayNum(h.lundi)) % 2) return null;
  const reste = [outilFait ? '' : '« ' + h.outilNom + ' »', islam && !coursFait ? 'la fiche « ' + h.coursNom + ' »' : ''].filter(Boolean);
  if (!reste.length) return null;
  return { title: 'Cette semaine', body: (iso === h.lundi ? 'À l’honneur cette semaine : ' : 'Pas encore fait : ') + reste.join(' et ') + '.' };
}

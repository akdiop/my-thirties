/** Mon soin du jour : selon l'humeur, « Je me sens… » et les mots du journal, une invocation, un nom d'Allah, un hadith et un outil. Partagé par l'accueil, le débrief et les rappels push. */
import { ALLAH_NAMES } from './asmaUlHusna.ts';

export const SOIN_KIND = 'soin';
export type Emotion = 'anxieuse' | 'triste' | 'colere' | 'epuisee' | 'seule' | 'frustree' | 'coupable' | 'sereine';

/** Contenus pris dans l'app (Mes invocations, les 99 noms, le Jardin des vertueux, Mes outils TCC) ; titres vérifiés par un test. */
export const SOINS: Record<Emotion, { pour: string; dua: string; duaTitre: string; nom: string; chapitre: number; outil: string; outilNom: string }> = {
  anxieuse: { pour: 'ton stress', dua: 'hasbi', duaTitre: 'Allah me suffit', nom: 'as-Salâm', chapitre: 7, outil: 'inquietude', outilNom: 'Trier une inquiétude' },
  triste: { pour: 'ta tristesse', dua: 'detresse', duaTitre: 'Dans la détresse ou les difficultés', nom: 'al-Wadûd', chapitre: 51, outil: 'bienveillance', outilNom: 'Me parler avec bienveillance' },
  colere: { pour: 'ta colère', dua: 'pause-hawqala', duaTitre: 'Nulle force sauf par Allah', nom: 'al-Halîm', chapitre: 74, outil: 'abc', outilNom: 'Analyse ABC' },
  epuisee: { pour: 'ta fatigue', dua: 'pause-hawqala', duaTitre: 'Nulle force sauf par Allah', nom: 'al-Qawiyy', chapitre: 14, outil: 'savourer', outilNom: 'Savourer les petits moments' },
  seule: { pour: 'ta solitude', dua: 'detresse', duaTitre: 'Dans la détresse ou les difficultés', nom: 'al-Qarîb', chapitre: 46, outil: 'chaises', outilNom: 'Les chaises de la compassion' },
  frustree: { pour: 'ta frustration', dua: 'facilite', duaTitre: 'Pour ouvrir toutes les portes fermées de la vie', nom: 'al-Fattâh', chapitre: 3, outil: 'probleme', outilNom: 'Résolution de problèmes' },
  coupable: { pour: 'ta culpabilité', dua: 'sayyid-istighfar', duaTitre: 'Sayyid al-Istighfâr (la meilleure demande de pardon)', nom: 'at-Tawwâb', chapitre: 2, outil: 'bienveillance', outilNom: 'Me parler avec bienveillance' },
  sereine: { pour: 'ta journée', dua: 'reussite', duaTitre: 'Invocation pour la réussite', nom: 'ash-Shakûr', chapitre: 13, outil: 'savourer', outilNom: 'Savourer les petits moments' },
};

export const nomDuSoin = (e: Emotion) => ALLAH_NAMES.find((n) => n.tr === SOINS[e].nom)!;

const RESSENTI_EMOTION: Record<string, Emotion> = { anxieuse: 'anxieuse', submergee: 'anxieuse', triste: 'triste', decouragee: 'triste', vide: 'triste',
  colere: 'colere', epuisee: 'epuisee', seule: 'seule', frustree: 'frustree', jalouse: 'frustree', coupable: 'coupable' };
const HUMEUR_EMOTION: Record<string, Emotion> = { 'Épuisée': 'epuisee', 'Fatiguée': 'epuisee', 'Stressée': 'anxieuse' };
const MOTS: [Emotion, RegExp][] = [
  ['anxieuse', /stress|angoiss|anxi|inquiet|peur|panique|nerveu|pression|submerg/],
  ['triste', /triste|chagrin|pleur|deprim|decourag|desespo|vide\b/],
  ['colere', /colere|enerv|agac|furieu|rage|irrit/],
  ['epuisee', /epuis|fatigu|crevee|a bout|a plat|burn/],
  ['seule', /seule|solitude|isolee|abandonn/],
  ['frustree', /frustr|bloquee|coincee|injuste|jalou/],
  ['coupable', /culpabil|coupable|regret|honte/],
];
const sansAccents = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** L'émotion du jour : « Je me sens… » d'abord, puis les mots du journal (le plus fréquent), puis l'humeur ; sereine sinon. */
export function emotionDuJour(src: { ressentis: string[]; textes: string[]; humeur?: string }): { emotion: Emotion; via: 'ressenti' | 'journal' | 'humeur' | '' } {
  const r = [...src.ressentis].reverse().map((id) => RESSENTI_EMOTION[id]).find(Boolean);
  if (r) return { emotion: r, via: 'ressenti' };
  const t = sansAccents(src.textes.join(' \n '));
  const best = MOTS.map(([e, re]) => [e, (t.match(new RegExp(re.source, 'g')) ?? []).length] as const).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1])[0];
  if (best) return { emotion: best[0], via: 'journal' };
  const h = HUMEUR_EMOTION[src.humeur ?? ''];
  return h ? { emotion: h, via: 'humeur' } : { emotion: 'sereine', via: '' };
}

type Row = { kind: string; entry_date: string | null; data: Record<string, unknown> };
const DAILY_TEXTES = ['intention', 'selfcare', 'win', 'different', 'letgo', 'answer'];
/** Les sources du jour : ressentis notés, textes de Mon jour, notes et situations du jour, humeur. */
export function sourcesDuJour(rows: Row[], day: string) {
  const ofDay = rows.filter((e) => e.entry_date === day);
  const daily = ofDay.find((e) => e.kind === 'daily');
  return {
    ressentis: ofDay.filter((e) => e.kind === 'ressenti').map((e) => String(e.data.emotion ?? '')),
    textes: [...DAILY_TEXTES.map((k) => String(daily?.data[k] ?? '')), ...ofDay.filter((e) => e.kind === 'note').map((e) => String(e.data.heading ?? '') + ' ' + String(e.data.body ?? '')),
      ...ofDay.filter((e) => e.kind === 'ressenti').map((e) => String(e.data.situation ?? ''))].filter((x) => x.trim()),
    humeur: String(daily?.data.mood ?? ''),
  };
}

export type SoinData = { emotion: Emotion; objectif: number; compte: number; nom?: boolean; hadith?: boolean; apres?: 'Mieux' | 'Pareil' | 'Moins bien'; apport?: string };
export const APRES = ['Mieux', 'Pareil', 'Moins bien'] as const;

/** Le soir : as-tu récité, te sens-tu mieux ? Seulement si un soin a été commencé ou si une émotion difficile a été repérée, et tant que le bilan n'est pas fait. */
export function soinPush(rows: Row[], day: string, islam: boolean) {
  const soin = rows.find((e) => e.kind === SOIN_KIND && e.entry_date === day)?.data as Partial<SoinData> | undefined;
  if (soin?.apres) return null;
  const emotion = soin?.emotion && SOINS[soin.emotion] ? soin.emotion : emotionDuJour(sourcesDuJour(rows, day)).emotion;
  if (!soin && emotion === 'sereine') return null;
  const s = SOINS[emotion];
  const fait = islam && soin && soin.compte && soin.objectif ? (soin.compte >= soin.objectif ? 'Tu as récité « ' + s.duaTitre + ' ». ' : 'Tu en es à ' + soin.compte + ' sur ' + soin.objectif + ' pour « ' + s.duaTitre + ' ». ')
    : islam ? 'As-tu récité « ' + s.duaTitre + ' » ? ' : 'As-tu essayé « ' + s.outilNom + ' » ? ';
  return { title: 'Mon soin du jour', body: fait + 'Te sens-tu mieux ? Note ce que ça t’a apporté.' };
}

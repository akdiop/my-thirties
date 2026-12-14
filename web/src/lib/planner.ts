import type { Entry } from './cloud';
import { iso, parseDay, plusDays, weekday } from './day';

/** Mon planner : une entrée par période (année, trimestre, mois, semaine), retrouvée par sa clé. */
export const PLANNER_KIND = 'planner';
export const PLANNER_YEAR = 2027;
export type PlannerScope = 'annee' | 'trimestre' | 'mois' | 'semaine';

export const PLANNER_DOMAINS = ['Moi et mon bien-être', 'Spiritualité', 'Santé et sport', 'Finances', 'Travail et projets', 'Relations'] as const;

export const MONTH_NAMES = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

/** Une phrase par mois, écrite pour l'app. */
export const MONTH_QUOTES = [
  'Je commence l’année sans me presser : chaque pas posé compte déjà.',
  'Je prends soin de moi avec la même douceur que je donne aux autres.',
  'Ce que je cultive en silence finit toujours par fleurir.',
  'Je choisis la constance plutôt que la perfection.',
  'Mon énergie est précieuse : je la donne à ce qui me ressemble.',
  'À mi-chemin, je regarde ce que j’ai construit avec fierté.',
  'Je m’accorde du repos sans avoir à le mériter.',
  'Je reste fidèle à mes intentions, même les jours lents.',
  'Chaque rentrée est une nouvelle chance de m’aligner.',
  'Je laisse partir ce qui m’alourdit pour faire de la place à ce qui m’élève.',
  'Ma gratitude transforme ce que j’ai en assez.',
  'Je termine l’année en me remerciant pour tout le chemin parcouru.',
];

/** Un rituel de pause par mois : un moment pour soi, jamais une corvée. */
export const MONTH_PAUSES = [
  'Une promenade lente, sans téléphone, pour regarder autour de moi.',
  'Un bain de pieds chaud et une boisson que j’aime, le soir.',
  'Ranger un seul tiroir et garder seulement ce qui me plaît.',
  'Écrire une lettre à la femme que je serai en décembre.',
  'Une matinée sans réveil et un petit-déjeuner soigné.',
  'Feuilleter mes photos du semestre et choisir mes trois préférées.',
  'Un après-midi lecture, sans culpabilité.',
  'Préparer un repas tout simple, en prenant le temps.',
  'Choisir une nouvelle playlist pour la rentrée.',
  'Un coucher de soleil regardé jusqu’au bout.',
  'Un appel sans raison à quelqu’un que j’aime.',
  'Une soirée douce pour relire mon année.',
];

export const SELFCARE_IDEAS = ['Soin du visage', 'Soin des cheveux', 'Marche dehors', 'Lecture', 'Bain ou hammam', 'Sieste', 'Journal', 'Étirements', 'Musique', 'Moment entre amies', 'Coucher tôt', 'Journée sans écran'];

export const QUARTER_QUESTIONS = [
  { id: 'fiere', label: 'De quoi suis-je fière ce trimestre ?' },
  { id: 'aide', label: 'Qu’est-ce qui m’a vraiment aidée ?' },
  { id: 'lourd', label: 'Qu’est-ce qui m’a pesé ?' },
  { id: 'ajuster', label: 'Que vais-je ajuster, en douceur ?' },
  { id: 'garder', label: 'Que je garde pour le trimestre suivant ?' },
];

export const plannerMonth = (year: number, month: number) => `${year}-${String(month + 1).padStart(2, '0')}`;
export const quarterKey = (year: number, q: number) => `${year}-T${q}`;
export const quarterOf = (month: number) => Math.floor(month / 3) + 1;
/** Lundi de la semaine qui contient ce jour. */
export const mondayOf = (day: string) => iso(plusDays(parseDay(day), -weekday(parseDay(day))));
export const weekDays = (monday: string) => Array.from({ length: 7 }, (_, i) => iso(plusDays(parseDay(monday), i)));
export const weekKey = (monday: string) => 'S' + monday;

export function plannerKey(scope: PlannerScope, ref: { year: number; month?: number; quarter?: number; monday?: string }) {
  if (scope === 'annee') return String(ref.year);
  if (scope === 'mois') return plannerMonth(ref.year, ref.month ?? 0);
  if (scope === 'trimestre') return quarterKey(ref.year, ref.quarter ?? 1);
  return weekKey(ref.monday ?? '');
}

/** Date de début de la période, pour ranger l'entrée. */
export function plannerDate(scope: PlannerScope, key: string) {
  if (scope === 'annee') return key + '-01-01';
  if (scope === 'mois') return key + '-01';
  if (scope === 'trimestre') { const [y, q] = key.split('-T'); return plannerMonth(Number(y), (Number(q) - 1) * 3) + '-01'; }
  return key.slice(1);
}

export const plannerEntry = (entries: Entry[], key: string) => entries.find((e) => e.kind === PLANNER_KIND && e.data.key === key);

/** Mois affiché à l'ouverture : le mois en cours en 2027, sinon janvier (avant) ou décembre (après). */
export function startMonth(today: string) {
  const y = Number(today.slice(0, 4));
  return y < PLANNER_YEAR ? 0 : y > PLANNER_YEAR ? 11 : Number(today.slice(5, 7)) - 1;
}

export const textList = (v: unknown, n: number) => Array.from({ length: n }, (_, i) => (Array.isArray(v) && typeof v[i] === 'string' ? v[i] as string : ''));

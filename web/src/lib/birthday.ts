import type { Entry, EntryInput } from './cloud';
import { allGratitudes } from './gratitude';
import { ageOn, daysToBirthday } from './profile';
import { DAILY_KIND, habitDone, isoOf } from './rituals';

export const BIRTHDAY_KIND = 'anniversaire';

export const YEAR_QUESTIONS = [
  { id: 'fiere', label: 'De quoi suis-je fière cette année ?' },
  { id: 'grandir', label: 'Qu’est-ce qui m’a fait grandir ?' },
  { id: 'laisse', label: 'Qu’est-ce que je laisse derrière moi ?' },
  { id: 'personnes', label: 'Quelles personnes ont compté ?' },
  { id: 'emporte', label: 'Qu’est-ce que j’emporte dans ma nouvelle année ?' },
] as const;

/** L'anniversaire qui vient (ou celui d'aujourd'hui) : l'âge fêté et sa date. */
export function nextBirthday(birthDate: string, now: Date) {
  const days = daysToBirthday(birthDate, now);
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  return { days, age: days === 0 ? ageOn(birthDate, now) : ageOn(birthDate, now) + 1, date: isoOf(date) };
}

export const birthdayEntry = (entries: Entry[], age: number) => entries.find((e) => e.kind === BIRTHDAY_KIND && Number(e.data.age) === age);
export const birthdayInput = (age: number, date: string, data: Record<string, unknown>): EntryInput =>
  ({ module: 'equilibre', kind: BIRTHDAY_KIND, title: 'Mes ' + age + ' ans', entry_date: date, data: { age, ...data } });

/** Mon année en chiffres, du dernier anniversaire à aujourd'hui (bornes incluses, dates ISO). */
export function yearStats(entries: Entry[], from: string, to: string) {
  const inRange = (d: string) => d >= from && d <= to;
  const habits = entries.filter((e) => e.kind === 'habit').reduce((n, h) => n + Object.entries(habitDone(h)).filter(([d, on]) => on && inRange(d)).length, 0);
  const sessions = entries.filter((e) => e.kind === 'session' && e.entry_date && inRange(e.entry_date)).length;
  const tasks = entries.filter((e) => e.kind === 'task' && e.data.completed === true && e.entry_date && inRange(e.entry_date)).length;
  const gratitudes = allGratitudes(entries).filter((g) => inRange(g.date)).length;
  const days = new Set(entries.filter((e) => e.kind === DAILY_KIND && e.entry_date && inRange(e.entry_date)).map((e) => e.entry_date)).size;
  return { habits, sessions, tasks, gratitudes, days };
}

type Intention = { text: string; domain: string };
const pick = (domain: string, list: string[]): Intention[] => list.map((text) => ({ text, domain }));

/** Intentions à gratter, une par jour avant l'anniversaire. */
export const SCRATCH_INTENTIONS: Intention[] = [
  ...pick('Moi et mon bien-être', ['M’accorder une vraie pause chaque semaine', 'Me coucher plus tôt les soirs de semaine', 'Me parler avec douceur quand je doute', 'Dire non sans me justifier', 'Prendre un moment rien que pour moi chaque jour', 'Écrire trois lignes dans mon journal le soir', 'Célébrer mes petites victoires']),
  ...pick('Spiritualité', ['Prier à l’heure, sans me presser', 'Lire un peu de Coran chaque jour', 'Faire mes adhkar du matin et du soir', 'Remercier Allah pour une chose chaque soir', 'Donner une aumône régulière, même petite', 'Me poser après chaque prière', 'Apprendre une nouvelle sourate']),
  ...pick('Santé et sport', ['Bouger au moins trois fois par semaine', 'Boire de l’eau dès le réveil', 'Marcher après le dîner', 'Cuisiner maison plus souvent', 'Faire mes bilans de santé de l’année', 'M’étirer chaque matin', 'Écouter mon corps et me reposer sans culpabiliser']),
  ...pick('Finances', ['Mettre de côté chaque mois, avant de dépenser', 'Suivre mes dépenses chaque semaine', 'Me constituer une épargne de sécurité', 'Attendre 48 heures avant un achat plaisir', 'Faire le point sur mes abonnements', 'Préparer un budget pour mes voyages', 'Investir dans une compétence']),
  ...pick('Travail et projets', ['Terminer un projet que j’ai commencé', 'Garder une matinée par semaine pour l’essentiel', 'Apprendre quelque chose de nouveau chaque mois', 'Oser demander ce que je mérite', 'Ranger mon espace de travail chaque vendredi', 'Lire un livre par mois', 'Donner vie à une idée qui me tient à cœur']),
  ...pick('Relations', ['Appeler mes proches plus souvent', 'Passer du temps de qualité en famille', 'Garder du lien avec une amie perdue de vue', 'Écouter sans chercher à répondre', 'Dire plus souvent merci et je t’aime', 'Organiser un moment avec mes amies chaque mois', 'Pardonner pour avancer plus légère']),
];

/** L'intention du jour : un tirage fixe pour la journée, sans répétition avant l'anniversaire. */
export function scratchOf(age: number, days: number) {
  return SCRATCH_INTENTIONS[(days * 31 + age * 17) % SCRATCH_INTENTIONS.length]!;
}

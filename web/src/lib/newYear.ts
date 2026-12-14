import type { Entry } from './cloud';
import { allGratitudes } from './gratitude';
import { GOAL_KIND, goalProgress } from './growth';
import { DAILY_KIND } from './rituals';

export const NEWYEAR_KIND = 'rituel_annee';
export const NEWYEAR_FROM = 2026;
export const NEWYEAR_TO = 2027;
export const NEWYEAR_FIRST_DAY = `${NEWYEAR_TO}-01-04`;

/** Période où la carte « Préparer 2027 » apparaît dans Mon cap du jour. */
export const newYearOpen = (day: string) => day >= `${NEWYEAR_FROM}-12-20` && day <= `${NEWYEAR_TO}-01-06`;

/** Pistes quand les souvenirs ne viennent pas tout seuls. */
export const KEEP_PROMPTS = ['Un moment avec quelqu’un que j’aime', 'Une chose dont je suis fière, même petite', 'Un lieu où je me suis sentie bien', 'Un moment de paix intérieure', 'Une difficulté que j’ai traversée', 'Une découverte ou un apprentissage', 'Un fou rire', 'Une décision qui m’a fait du bien'];

export const LETGO_CHOICES = ['Je le termine en janvier', 'Je le garde pour plus tard', 'Je le laisse partir'] as const;
export type LetGoChoice = typeof LETGO_CHOICES[number];

export const FEELINGS = ['Sereine', 'Alignée', 'Légère', 'Confiante', 'Libre', 'Entourée', 'Ancrée', 'Joyeuse', 'Inspirée', 'Reposée', 'Fière', 'Apaisée'];

export { WEEK_QUESTIONS, weekQuestionDay } from '../../supabase/functions/push-reminders/newyear';
import { WEEK_QUESTIONS, weekQuestionDay } from '../../supabase/functions/push-reminders/newyear';
export const weekQuestionOf = (day: string) => { const i = WEEK_QUESTIONS.findIndex((_, k) => weekQuestionDay(k) === day); return i < 0 ? null : { i, text: WEEK_QUESTIONS[i]! }; };

export const newYearEntry = (entries: Entry[]) => entries.find((e) => e.kind === NEWYEAR_KIND && e.data.year === NEWYEAR_FROM);

/** Souvenirs déjà écrits dans l'app pendant l'année : gratitudes, victoires du jour, objectifs atteints. */
export function memoriesOf(entries: Entry[]): string[] {
  const inYear = (d: string) => d.startsWith(String(NEWYEAR_FROM));
  const out = [
    ...entries.filter((e) => e.kind === GOAL_KIND && goalProgress(e) >= 1).map((e) => 'Objectif atteint : ' + e.title),
    ...entries.filter((e) => e.kind === DAILY_KIND && inYear(String(e.entry_date ?? '')) && typeof e.data.win === 'string' && e.data.win.trim()).map((e) => String(e.data.win).trim()),
    ...allGratitudes(entries).filter((g) => inYear(g.date)).map((g) => g.text),
  ];
  return [...new Set(out.map((t) => t.slice(0, 160)))].slice(0, 12);
}

/** Projets presque finis : tâches « Presque fini » et objectifs avancés non terminés. */
export function almostFinished(entries: Entry[]): Entry[] {
  return entries.filter((e) => (e.kind === 'task' && e.data.status === 'Presque fini' && e.data.completed !== true)
    || (e.kind === GOAL_KIND && !e.data.archived && goalProgress(e) >= 0.6 && goalProgress(e) < 1)).slice(0, 8);
}

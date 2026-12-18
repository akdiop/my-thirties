import type { Entry, EntryInput } from './cloud';
import { HABIT_KIND } from './rituals';

/** Les 10 habitudes de l'affiche « 10 habits to start before 2027 », traduites. On en choisit trois au plus. */
export const HABIT_THEMES = [
  { id: 'routines', title: 'Faire de mes routines un rituel', actions: ['Rendre mes matins spéciaux', 'Créer une routine du soir', 'Transformer un moment ordinaire en moment que j’attends'] },
  { id: 'corps', title: 'Prendre soin de mon corps', actions: ['Boire plus d’eau', 'Bouger mon corps', 'Dormir suffisamment', 'Bien me nourrir'] },
  { id: 'investir', title: 'Investir en moi', actions: ['Lire régulièrement', 'Apprendre une nouvelle compétence', 'Consommer moins, créer plus', 'M’entourer de personnes inspirantes'] },
  { id: 'cadre', title: 'Un cadre clair et inspirant', actions: ['Désencombrer un coin', 'Garder mon espace rangé', 'Rendre mon intérieur douillet', 'Retirer ce qui me draine'] },
  { id: 'temps', title: 'Être intentionnelle avec mon temps', actions: ['Planifier ma journée', 'Poser mes priorités', 'Dire non à ce qui ne m’aligne pas', 'Me concentrer sur l’essentiel'] },
  { id: 'paix', title: 'Protéger ma paix', actions: ['Poser une limite', 'Prendre de la distance avec les drames', 'Choisir les personnes qui m’apportent', 'Me rappeler que ma paix n’a pas de prix'] },
  { id: 'joie', title: 'Faire ce qui me rend heureuse', actions: ['Renouer avec un ancien loisir', 'Essayer quelque chose de nouveau', 'M’accorder un moment de joie'] },
  { id: 'gratitude', title: 'Pratiquer la gratitude', actions: ['Écrire trois gratitudes', 'Remarquer ce qui va bien', 'Apprécier mes progrès', 'Être présente'] },
  { id: 'confort', title: 'Sortir de ma zone de confort', actions: ['Faire une chose qui me fait un peu peur', 'Faire le premier pas', 'Me rappeler que j’en suis capable'] },
  { id: 'croire', title: 'Croire en moi', actions: ['Arrêter de douter de moi', 'Me parler avec douceur', 'Célébrer une petite victoire', 'Continuer d’avancer'] },
] as const;

export const MAX_HABITS_2027 = 3;
export type Freq2027 = 'daily' | 'week';
export type Chosen2027 = { theme: string; action: string; freq: Freq2027 };

/** Choix enregistrés dans le planner de l'année. */
export const chosen2027 = (data: Record<string, unknown>): Chosen2027[] => (Array.isArray(data.habits2027) ? data.habits2027 : [])
  .filter((c): c is Chosen2027 => Boolean(c) && typeof c.theme === 'string' && typeof c.action === 'string' && c.action.trim() !== '')
  .map((c): Chosen2027 => ({ theme: c.theme, action: c.action, freq: c.freq === 'week' ? 'week' : 'daily' }))
  .slice(0, MAX_HABITS_2027);

export const themeTitle = (id: string) => HABIT_THEMES.find((t) => t.id === id)?.title ?? '';

/** L'habitude existe déjà dans Habitudes (même titre, non archivée). */
export const habitExists = (entries: Entry[], title: string) => entries.some((e) => e.kind === HABIT_KIND && !e.data.archived && e.title.trim().toLowerCase() === title.trim().toLowerCase());

export const habitInput = (c: Chosen2027): EntryInput => ({ module: 'quotidien', kind: HABIT_KIND, title: c.action.trim().slice(0, 120), entry_date: null,
  data: { ...(c.freq === 'week' ? { freq: 'week', n: 1 } : { freq: 'daily' }), done: {}, icon: 'sprout', tint: 'sauge' } });

import type { Entry } from './cloud';
import { addIso } from '../../supabase/functions/push-reminders/habits';

/** « Je n'arrive pas à commencer » : une raison, une seule action de 5 minutes, sans obligation de continuer. */
export const START_REASONS: { id: string; label: string; action: (task: string) => string }[] = [
  { id: 'gros', label: 'La tâche paraît trop importante', action: () => 'Choisis la plus petite partie possible et fais seulement celle-là pendant 5 minutes.' },
  { id: 'debut', label: 'Je ne sais pas par où commencer', action: (t) => `Ouvre ce qu’il faut pour « ${t} » et identifie la toute première étape, sans la faire.` },
  { id: 'interet', label: 'Elle ne m’intéresse pas', action: () => 'Lance une musique que tu aimes et fais-en 5 minutes, chrono en main. Tu t’arrêtes ensuite si tu veux.' },
  { id: 'fatigue', label: 'Je suis fatiguée', action: () => 'Bois un verre d’eau, puis fais seulement la partie la plus facile, ou décale la tâche sans culpabiliser.' },
  { id: 'info', label: 'Je manque d’informations', action: () => 'Note la question précise et envoie-la à la bonne personne maintenant.' },
  { id: 'depassee', label: 'Je me sens dépassée', action: () => 'Écris en une ligne ce qui doit être vrai à la fin, puis fais uniquement le premier geste.' },
  { id: 'peur', label: 'Je crains de mal faire', action: () => 'Fais un brouillon volontairement imparfait pendant 5 minutes. Tu corrigeras plus tard.' },
  { id: 'absorbee', label: 'Je suis absorbée par autre chose', action: () => 'Note où tu en es dans ce qui t’absorbe pour pouvoir y revenir, puis passe 5 minutes sur cette tâche.' },
];

export const START_MINUTES = 5;

const num = (v: unknown) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);
/** Tâche presque terminée : statut « Presque fini » ou avancement entre 80 et 99 %. */
export function almostDone(e: Entry) {
  if (e.data.completed === true || e.data.status === 'Terminé') return false;
  const p = num(e.data.progress);
  return e.data.status === 'Presque fini' || (p >= 80 && p < 100);
}

/** Mon cap du jour : le mode est choisi par moi, jamais imposé. */
export const CAP_KIND = 'cap_reglages';
export const CAP_MODES = ['Essentiel', 'Équilibre', 'Concentration'] as const;
export type CapMode = typeof CAP_MODES[number];
export const CAP_HINTS: Record<CapMode, string> = {
  Essentiel: 'Juste l’essentiel aujourd’hui : une priorité, un pas.',
  Équilibre: 'Avancer et souffler : garde un vrai moment de pause.',
  Concentration: 'Un bloc de concentration, puis une pause pour toi.',
};
export const capMode = (entries: Entry[]): CapMode => {
  const m = entries.find((e) => e.kind === CAP_KIND)?.data.mode;
  return CAP_MODES.includes(m as CapMode) ? m as CapMode : 'Équilibre';
};

/** Expérimentation de 14 jours : trois repères par jour, sans série, sans remise à zéro, sans pénalité. */
export const EXPERIMENT_KIND = 'experience_14';
export const EXPERIMENT_DAYS = 14;
export const EXPERIMENT_CHECKS = [
  { id: 'started', label: 'J’ai commencé une tâche' },
  { id: 'result', label: 'J’ai obtenu un résultat' },
  { id: 'noted', label: 'J’ai noté mes engagements' },
] as const;
export const EXPERIMENT_REVIEW = [
  { id: 'aide', label: 'Qu’est-ce qui m’a aidée ?' },
  { id: 'inutile', label: 'Qu’est-ce que je n’ai pas utilisé ?' },
  { id: 'complique', label: 'Qu’est-ce qui était trop compliqué ?' },
  { id: 'garder', label: 'Qu’est-ce que je garde ?' },
  { id: 'simplifier', label: 'Qu’est-ce que je simplifie ?' },
];
export type ExperimentDay = { started?: boolean; result?: boolean; noted?: boolean; obstacle?: string };

/** Jour de l'expérimentation (1 à 14), ou 0 avant / après. */
export function experimentDay(start: string, today: string) {
  for (let i = 0; i < EXPERIMENT_DAYS; i++) if (addIso(start, i) === today) return i + 1;
  return 0;
}
export const experimentOver = (start: string, today: string) => today > addIso(start, EXPERIMENT_DAYS - 1);

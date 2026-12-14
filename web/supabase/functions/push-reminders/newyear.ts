/** Fermer 2026, ouvrir 2027 : questions du 25 au 31 décembre et invitation au rituel. */
export const WEEK_QUESTIONS = [
  'Quel moment de 2026 ai-je envie de garder ?',
  'De quoi suis-je fière cette année, même si cela paraît petit ?',
  'Qu’est-ce que je laisse partir avec 2026 ?',
  'Qu’ai-je appris sur moi cette année ?',
  'Qui ai-je envie de remercier, et pour quoi ?',
  'Comment ai-je envie de me sentir en 2027 ?',
  'Quelle sera ma toute première petite action de janvier ?',
];
export const NEWYEAR_INVITE_DAY = '2026-12-21';
export const weekQuestionDay = (i: number) => `2026-12-${25 + i}`;

/** Rappel du jour pour la fin d'année, ou null. */
export function newYearPush(date: string): { title: string; body: string; url: string } | null {
  if (date === NEWYEAR_INVITE_DAY) return { title: 'Préparer 2027', body: 'Un rituel doux pour fermer 2026 et ouvrir 2027, quand tu veux cette semaine.', url: '/?ecran=nouvelan' };
  const i = WEEK_QUESTIONS.findIndex((_, k) => weekQuestionDay(k) === date);
  return i < 0 ? null : { title: 'Ma question du soir · ' + (i + 1) + '/7', body: WEEK_QUESTIONS[i]!, url: '/?ecran=nouvelan&vue=semaine' };
}

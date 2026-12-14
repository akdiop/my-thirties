// Textes des rappels quotidiens « Ma journée » (matin), « Un petit pas » (midi) et « Clôturer ma journée » (soir).
// Seuls des titres de tâches, de rendez-vous et d'habitudes sont repris, jamais le contenu du journal.
export type BriefTask = { title: string; priority?: string; time?: string; done: boolean; late: boolean; almost: boolean };
export type BriefDay = { tasks: BriefTask[]; events: { title: string; time: string }[]; habitsLeft: string[]; habitsTotal: number };

const plural = (n: number, w: string) => n + ' ' + w + (n > 1 ? 's' : '');
const cut = (s: string, n = 60) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const rank = (t: BriefTask) => (t.priority === 'Haute' ? 0 : t.late ? 1 : t.priority === 'Basse' ? 3 : 2);
export const nextTask = (d: BriefDay) => d.tasks.filter((t) => !t.done).sort((a, b) => rank(a) - rank(b) || (a.time ?? '99').localeCompare(b.time ?? '99'))[0];

export function morningBrief(d: BriefDay, intentionSet: boolean) {
  const first = nextTask(d), open = d.tasks.filter((t) => !t.done).length;
  const parts = [
    first ? 'Priorité : ' + cut(first.title) : '',
    d.events.length ? (d.events.length === 1 ? 'Rendez-vous ' + d.events[0]!.time + ' · ' + cut(d.events[0]!.title, 40) : plural(d.events.length, 'rendez-vous') + ', le premier à ' + d.events[0]!.time) : '',
    open ? plural(open, 'tâche') : '',
    d.habitsTotal ? plural(d.habitsTotal, 'habitude') : '',
  ].filter(Boolean);
  const body = parts.length ? parts.join(' · ') + '.' : 'Journée libre : choisis une seule chose qui compte pour toi.';
  return { title: 'Ma journée', body: intentionSet ? body : body + ' Pose ton intention en 1 minute.' };
}

export function nudgeBrief(d: BriefDay) {
  const almost = d.tasks.find((t) => !t.done && t.almost);
  if (almost) return { title: 'Un petit pas', body: '« ' + cut(almost.title) + ' » est presque fini : 5 minutes pour le clôturer ?' };
  const t = nextTask(d);
  if (t) return { title: 'Un petit pas', body: 'Juste 5 minutes sur « ' + cut(t.title) + ' ». Tu peux t’arrêter après.' };
  if (d.habitsLeft.length) return { title: 'Un petit pas', body: 'Et si tu faisais « ' + cut(d.habitsLeft[0]!) + ' » maintenant ?' };
  return { title: 'Un petit pas', body: 'Rien d’urgent : offre-toi 5 minutes de pause.' };
}

export function eveningBrief(d: BriefDay, debriefDone: boolean) {
  const todays = d.tasks.filter((t) => !t.late), done = todays.filter((t) => t.done).length;
  const habitsDone = d.habitsTotal - d.habitsLeft.length;
  const parts = [todays.length ? 'Tâches : ' + done + '/' + todays.length : '', d.habitsTotal ? 'Habitudes : ' + habitsDone + '/' + d.habitsTotal : ''].filter(Boolean);
  const head = parts.length ? parts.join(' · ') + '. ' : '';
  return { title: 'Clôturer ma journée', body: head + (debriefDone ? 'Coche ce qui reste et repose-toi.' : 'Ta victoire du jour, et ce que tu reportes à demain.') };
}

import { ALLAH_NAMES, type AllahName } from './asmaUlHusna.ts';

/** Nom d'Allah du jour : même tirage que la carte « Aujourd'hui j'apprends » de l'app. */
export function allahNameOfDay(iso: string): AllahName {
  const days = Math.floor(Date.parse(iso + 'T12:00:00Z') / 86_400_000);
  return ALLAH_NAMES[((days % ALLAH_NAMES.length) + ALLAH_NAMES.length) % ALLAH_NAMES.length]!;
}

export function allahNamePush(iso: string) {
  const n = allahNameOfDay(iso);
  return { title: 'Nom d’Allah du jour · ' + n.n + ' sur 99', body: n.ar + ' · ' + n.tr + ' : ' + n.fr.charAt(0).toLowerCase() + n.fr.slice(1) + '.' };
}

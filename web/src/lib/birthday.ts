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

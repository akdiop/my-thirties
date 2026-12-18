import type { Entry } from './cloud';

/** Activités proposées pour noter une séance (le nom est enregistré comme discipline). */
export const ACTIVITIES = ['Renforcement', 'Cardio', 'Pilates', 'Yoga', 'Marche', 'Tennis', 'Padel', 'Étirements', 'Danse', 'Vélo', 'Natation', 'Autre'] as const;
export type Activity = typeof ACTIVITIES[number];
export const INTENSITIES = ['Très léger', 'Léger', 'Modéré', 'Soutenu', 'Très intense'] as const;

const minutesOf = (e: Entry) => { const n = Number(e.data.duration); return Number.isFinite(n) && n > 0 && n < 1440 ? n : 0; };
const dayOf = (e: Entry) => e.entry_date ?? String(e.data.date ?? '');

/** Séances de la semaine (jours donnés) : nombre, minutes et jours où j'ai bougé. */
export function sportWeek(entries: Entry[], days: string[]) {
  const sessions = entries.filter((e) => e.kind === 'session' && days.includes(dayOf(e)));
  return { count: sessions.length, minutes: sessions.reduce((n, e) => n + minutesOf(e), 0), days: days.map((d) => sessions.some((e) => dayOf(e) === d)),
    sessions: sessions.map((e) => ({ id: e.id, activity: String(e.data.discipline ?? e.title), minutes: minutesOf(e), day: dayOf(e), via: viaOf(e.data.source) })).sort((a, b) => b.day.localeCompare(a.day)) };
}

/** App d'origine d'une séance importée de Santé (« Santé · FitOn » → « FitOn »). */
export const viaOf = (source: unknown) => typeof source === 'string' && source.startsWith('Santé') ? (source.split(' · ')[1]?.trim() || 'Santé') : '';
export const clampMinutes = (n: number) => Math.max(5, Math.min(300, Math.round(n / 5) * 5));

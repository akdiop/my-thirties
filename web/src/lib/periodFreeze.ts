import type { Entry } from './cloud';
import { isoOf } from './rituals';

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const addDays = (iso: string, n: number) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return isoOf(d); };
export const dayBefore = (iso: string) => addDays(iso, -1);
const dayGap = (a: string, b: string) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 86400000);

/** Durée retenue quand le dernier jour des règles n'est pas noté. */
export const PERIOD_DAYS = 7;
const MAX_DAYS = 10;

const lastDay = (e: Entry) => {
  const start = e.entry_date!, end = String(e.data.endDate ?? '');
  return ISO.test(end) && end >= start ? (dayGap(start, end) < MAX_DAYS ? end : addDays(start, MAX_DAYS - 1)) : addDays(start, PERIOD_DAYS - 1);
};

/** Jours de règles (débuts notés dans Ma santé) : pendant ces jours, les séries spirituelles sont gelées. */
export function periodDays(entries: Entry[]) {
  const days = new Set<string>();
  for (const e of entries) if (e.kind === 'cycle' && e.entry_date && ISO.test(e.entry_date)) {
    for (let d = e.entry_date, end = lastDay(e); d <= end; d = addDays(d, 1)) days.add(d);
  }
  return days;
}

/** Règles en cours aujourd'hui : l'entrée et le numéro du jour. */
export function currentPeriod(entries: Entry[], today: string) {
  const e = entries.filter((x) => x.kind === 'cycle' && x.entry_date && x.entry_date <= today && lastDay(x) >= today)
    .sort((a, b) => b.entry_date!.localeCompare(a.entry_date!))[0];
  return e ? { entry: e, day: dayGap(e.entry_date!, today) + 1 } : null;
}

/** Série de jours complets : les jours gelés ne la cassent pas et ne s'y ajoutent pas ; aujourd'hui, encore en cours, ne la casse pas non plus. */
export function frozenStreak(days: string[], complete: (iso: string) => boolean, frozen: Set<string>) {
  let streak = 0, gel = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    const d = days[i]!;
    if (complete(d)) streak++;
    else if (frozen.has(d)) gel++;
    else if (i === days.length - 1) continue;
    else break;
  }
  return { streak, gel: streak ? gel : 0 };
}

import type { Entry } from './cloud';
import { addDay, dayGap, periodOn } from '../../supabase/functions/push-reminders/period';

export { PERIOD_DAYS, periodDays } from '../../supabase/functions/push-reminders/period';
export const dayBefore = (iso: string) => addDay(iso, -1);

/** Règles en cours aujourd'hui : l'entrée et le numéro du jour. */
export function currentPeriod(entries: Entry[], today: string) {
  const e = periodOn(entries, today);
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

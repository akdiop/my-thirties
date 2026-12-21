// Jours de règles d'après les débuts notés (Ma santé ou « J'ai mes règles »). Fonctions pures, partagées avec l'app et testées.
const DAY = 86_400_000;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const at = (iso: string) => Date.parse(iso + 'T12:00:00Z');
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
export const addDay = (d: string, n: number) => iso(at(d) + n * DAY);
export const dayGap = (a: string, b: string) => Math.round((at(b) - at(a)) / DAY);

/** Durée retenue quand le dernier jour des règles n'est pas noté. */
export const PERIOD_DAYS = 7;
const MAX_DAYS = 10;

type Cycle = { kind: string; entry_date: string | null; data: Record<string, unknown> };
const isCycle = (e: Cycle) => e.kind === 'cycle' && !!e.entry_date && ISO.test(e.entry_date);

export function periodEnd(e: Cycle) {
  const start = e.entry_date!, end = String(e.data.endDate ?? '');
  return ISO.test(end) && end >= start ? (dayGap(start, end) < MAX_DAYS ? end : addDay(start, MAX_DAYS - 1)) : addDay(start, PERIOD_DAYS - 1);
}

/** Toutes les dates de règles. */
export function periodDays(entries: Cycle[]) {
  const days = new Set<string>();
  for (const e of entries) if (isCycle(e)) for (let d = e.entry_date!, end = periodEnd(e); d <= end; d = addDay(d, 1)) days.add(d);
  return days;
}

/** Règles en cours ce jour-là : l'entrée la plus récente qui le couvre. */
export const periodOn = <T extends Cycle>(entries: T[], day: string): T | undefined =>
  entries.filter((e) => isCycle(e) && e.entry_date! <= day && periodEnd(e) >= day).sort((a, b) => b.entry_date!.localeCompare(a.entry_date!))[0];

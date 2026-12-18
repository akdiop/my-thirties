import type { Entry } from './cloud';
import { parseDay, iso } from './day';

export const SKIN_KIND = 'skincare';
export const SKIN_TYPES = ['Nettoyant', 'Tonique', 'Sérum', 'Contour des yeux', 'Crème', 'Huile', 'SPF', 'Masque', 'Exfoliant', 'Autre'];
export const SKIN_MOMENTS = ['Matin', 'Soir'] as const;
export type SkinMoment = typeof SKIN_MOMENTS[number];
export const PAO_OPTIONS = [3, 6, 12, 18, 24];

export const skinProducts = (entries: Entry[]) => entries.filter((e) => e.kind === SKIN_KIND && !e.data.archived);
export const momentsOf = (e: Entry) => (Array.isArray(e.data.moments) ? e.data.moments as SkinMoment[] : []);
/** Ma routine d'un moment, dans l'ordre des types (nettoyant d'abord, SPF à la fin). */
export const routineOf = (entries: Entry[], m: SkinMoment) => skinProducts(entries).filter((e) => momentsOf(e).includes(m))
  .sort((a, b) => SKIN_TYPES.indexOf(String(a.data.type)) - SKIN_TYPES.indexOf(String(b.data.type)));

/** Date jusqu'à laquelle utiliser le produit après ouverture (durée lue sur l'emballage). */
export function useBy(e: Entry): string {
  const opened = String(e.data.opened ?? ''), months = Number(e.data.pao);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(opened) || !(months > 0)) return '';
  const d = parseDay(opened); d.setMonth(d.getMonth() + months);
  return iso(d);
}
/** À surveiller : moins d'un mois avant la date limite, ou dépassée. */
export const useBySoon = (e: Entry, today: string) => { const u = useBy(e); if (!u) return false; const d = parseDay(today); d.setMonth(d.getMonth() + 1); return u <= iso(d); };

export const doneKey = (day: string, m: SkinMoment) => day + ':' + m;
export const isDoneSkin = (e: Entry, day: string, m: SkinMoment) => Boolean((e.data.done as Record<string, boolean> | undefined)?.[doneKey(day, m)]);

/** Une journée de routine : « fait » si chaque moment prévu est entièrement coché, « commencé » si au moins un produit l'est. */
export function skinDay(entries: Entry[], day: string): 'fait' | 'commencé' | '' {
  const moments = SKIN_MOMENTS.filter((m) => routineOf(entries, m).length);
  if (!moments.length) return '';
  const full = moments.every((m) => routineOf(entries, m).every((e) => isDoneSkin(e, day, m)));
  if (full) return 'fait';
  return moments.some((m) => routineOf(entries, m).some((e) => isDoneSkin(e, day, m))) ? 'commencé' : '';
}
/** Jours où le produit a été coché (matin ou soir). */
export const usedOn = (e: Entry, days: string[]) => days.map((d) => SKIN_MOMENTS.some((m) => isDoneSkin(e, d, m)));

export const SKIN_LOG_KIND = 'peau_jour';
export const SKIN_FEELS = ['Calme', 'Hydratée', 'Éclatante', 'Sèche', 'Tiraillements', 'Rougeurs', 'Imperfections', 'Brillante'];
export const skinLogOf = (entries: Entry[], day: string) => entries.find((e) => e.kind === SKIN_LOG_KIND && e.entry_date === day);
export const skinFeelsOf = (e: Entry | undefined) => (Array.isArray(e?.data.tags) ? e!.data.tags as string[] : []);

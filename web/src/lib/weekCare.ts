import type { Entry } from './cloud';
import type { GlyphName } from '../ui/Glyph';
import { addDays, habitDone, habitRule, habitScheduled, isResting, weekTarget, type HabitCtx } from './rituals';

export const CARE_TILES: { label: string; icon: GlyphName }[] = [
  { label: 'Cheveux', icon: 'brush' }, { label: 'Masque', icon: 'drop' }, { label: 'Soin du corps', icon: 'handHeart' }, { label: 'Grande douche', icon: 'waves' },
  { label: 'Mon espace rangé', icon: 'sparkles' }, { label: 'Pause écrans', icon: 'phoneOff' }, { label: 'Un moment fun', icon: 'smile' }, { label: 'Repos sans culpabilité', icon: 'bed' },
];
export const CARE_MAX = 8;
const EXTRA_ICONS: Record<string, GlyphName> = { 'Marche dehors': 'steps', Lecture: 'book', Sieste: 'moon', Journal: 'notebook', Étirements: 'stretch', Musique: 'music', 'Moment entre amies': 'users', 'Coucher tôt': 'moon', 'Bain ou hammam': 'waves', 'Soin du visage': 'drop', 'Soin des cheveux': 'brush', 'Journée sans écran': 'phoneOff' };

export const careIcon = (label: string): GlyphName => CARE_TILES.find((t) => t.label === label)?.icon ?? EXTRA_ICONS[label] ?? 'sparkle';

export function careTiles(saved: unknown): string[] {
  const list = Array.isArray(saved) ? saved.filter((x): x is string => typeof x === 'string' && x.trim() !== '').slice(0, CARE_MAX) : [];
  return list.length ? list : CARE_TILES.map((t) => t.label);
}

export const careDone = (saved: unknown) => (Array.isArray(saved) ? saved.filter((x): x is string => typeof x === 'string') : []);

export function careNote(done: number, total: number) {
  if (!done) return 'Un premier moment pour toi cette semaine ?';
  if (done >= total) return 'Toutes tes vignettes sont cochées. Bravo.';
  return done + ' moment' + (done > 1 ? 's' : '') + ' pour toi cette semaine.';
}

/** Grille de la semaine : cases faites sur cases attendues (jours prévus hors pause, ou objectif de la semaine), et plus longue série de la semaine. */
export function weekHabits(habits: Entry[], monday: string, today: string, ctx?: HabitCtx) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const past = days.filter((d) => d <= today);
  let done = 0, total = 0, best = 0;
  const rows = habits.map((h) => {
    const marks = habitDone(h), cells = days.map((d) => Boolean(marks[d])), rule = habitRule(h);
    const count = past.filter((d) => marks[d]).length;
    if (rule.type === 'daily') {
      const due = past.filter((d) => habitScheduled(h, d) && !isResting(h, d, ctx));
      total += due.length; done += Math.min(count, due.length);
      let run = 0;
      for (const d of past) { if (marks[d]) best = Math.max(best, ++run); else if (habitScheduled(h, d) && !isResting(h, d, ctx)) run = 0; }
    } else { const target = weekTarget(rule); total += target; done += Math.min(count, target); }
    return { habit: h, cells };
  });
  return { days, rows, done, total, best, percent: total ? Math.round((done / total) * 100) : 0 };
}

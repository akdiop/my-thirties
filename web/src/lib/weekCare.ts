import type { Entry } from './cloud';
import type { GlyphName } from '../ui/Glyph';
import { addDays, habitDone, habitRule, habitStreak } from './rituals';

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

/** Grille de la semaine : jours, cases faites, score et meilleure série. */
export function weekHabits(habits: Entry[], monday: string, today: string) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const elapsed = days.filter((d) => d <= today).length;
  const rows = habits.map((h) => { const done = habitDone(h); return { habit: h, cells: days.map((d) => Boolean(done[d])) }; });
  const doneCount = rows.reduce((n, r) => n + r.cells.filter(Boolean).length, 0);
  const total = habits.length * (elapsed || 7);
  const best = habits.filter((h) => habitRule(h).type === 'daily').reduce((m, h) => Math.max(m, habitStreak(h, today < days[6]! ? today : days[6]!)), 0);
  return { days, rows, done: doneCount, total, best, percent: total ? Math.round((doneCount / total) * 100) : 0 };
}

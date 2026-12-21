import type { Entry } from './cloud';

export const STAMP_KIND = 'tampon';
export const NOTE_KIND_DOUX = 'mot_doux';
export const LOW_MOODS = ['Épuisée', 'Fatiguée', 'Stressée'];

/** Le passeport : un tampon par lieu découvert, du plus récent au plus ancien. */
export const stampsOf = (entries: Entry[]) => entries.filter((e) => e.kind === STAMP_KIND).sort((a, b) => String(b.entry_date).localeCompare(String(a.entry_date)));

/** Mes mots doux, et celui que je retrouve un jour gris (le même toute la journée). */
export const notesOf = (entries: Entry[]) => entries.filter((e) => e.kind === NOTE_KIND_DOUX && e.title.trim());
export function noteFor(entries: Entry[], day: string) {
  const notes = notesOf(entries);
  return notes.length ? notes[Number(day.replace(/-/g, '')) % notes.length]! : undefined;
}

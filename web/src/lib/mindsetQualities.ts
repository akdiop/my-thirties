import type { Entry } from './cloud';
import type { GlyphName } from '../ui/Glyph';
import { mondayOf } from './planner';
import { CAP_KIND } from './startHelper';

export type Quality = { id: string; name: string; phrase: string; icon: GlyphName };

/** Les 8 qualités de l'affiche « Mindset » d'Aïda, textes recopiés tels quels. */
export const MINDSET: Quality[] = [
  { id: 'confiance', name: 'Confiance', phrase: 'Crois en toi et en ton potentiel', icon: 'star' },
  { id: 'discipline', name: 'Discipline', phrase: 'Des petites actions chaque jour', icon: 'listCheck' },
  { id: 'focus', name: 'Focus', phrase: 'Reste concentrée sur tes objectifs', icon: 'target' },
  { id: 'patience', name: 'Patience', phrase: 'Tout vient à point à qui sait attendre', icon: 'sprout' },
  { id: 'perseverance', name: 'Persévérance', phrase: 'Avance chaque jour, même doucement', icon: 'mountain' },
  { id: 'clarte', name: 'Clarté', phrase: 'Sais ce que tu veux et reste alignée', icon: 'idea' },
  { id: 'energie', name: 'Énergie positive', phrase: 'Nourris ton esprit de bonnes choses', icon: 'sun' },
  { id: 'gratitude', name: 'Gratitude', phrase: 'Apprécie chaque instant', icon: 'handHeart' },
];
export const MINDSET_CENTER = { title: 'Mindset', line: 'Ton état d’esprit crée ta réalité' };
export const MINDSET_FOOT = { title: 'Pense. Crois. Agis. Réalise.', line: 'Tout commence par ton mindset.' };

const weekIndex = (day: string) => Math.floor(Date.parse(mondayOf(day) + 'T12:00:00Z') / (7 * 86400000));

/** Qualité de la semaine : celle que j'ai choisie pour cette semaine, sinon une rotation des 8. */
export function weekQuality(entries: Entry[], day: string): { quality: Quality; chosen: boolean } {
  const pick = entries.find((e) => e.kind === CAP_KIND)?.data.mindset as { week?: string; id?: string } | undefined;
  const own = pick?.week === mondayOf(day) ? MINDSET.find((q) => q.id === pick.id) : undefined;
  if (own) return { quality: own, chosen: true };
  const n = MINDSET.length;
  return { quality: MINDSET[((weekIndex(day) % n) + n) % n], chosen: false };
}

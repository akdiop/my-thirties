import type { Entry } from './cloud';
import { WATER_GOAL, waterOf } from './moment';
import { DAILY_KIND } from './rituals';

/** Checklist bien-être du jour : on coche ce qui a été fait, sans objectif ni série. L'eau se coche seule à 8 verres. */
export const WELLNESS_GROUPS = [
  { id: 'nourrir', title: 'Nourrir mon corps', tint: 'sauge' },
  { id: 'bouger', title: 'Bouger et respirer', tint: 'or' },
  { id: 'repos', title: 'Me reposer', tint: 'ardoise' },
] as const;

export const WELLNESS_ITEMS = [
  { id: 'proteines', group: 'nourrir', icon: 'egg', label: 'Des protéines à chaque repas' },
  { id: 'eau', group: 'nourrir', icon: 'drop', label: 'Assez d’eau' },
  { id: 'legumes', group: 'nourrir', icon: 'salad', label: 'Des fruits et des légumes' },
  { id: 'bouger', group: 'bouger', icon: 'steps', label: 'Bouger mon corps' },
  { id: 'lumiere', group: 'bouger', icon: 'sun', label: 'Prendre la lumière du jour' },
  { id: 'pause', group: 'bouger', icon: 'heart', label: 'Un moment rien que pour moi' },
  { id: 'ecrans', group: 'repos', icon: 'phoneOff', label: 'Lâcher les écrans avant de dormir' },
  { id: 'coucher', group: 'repos', icon: 'moon', label: 'Me coucher à une heure douce' },
] as const;
export type WellnessId = typeof WELLNESS_ITEMS[number]['id'];

export const dailyOf = (entries: Entry[], day: string) => entries.find((e) => e.kind === DAILY_KIND && e.entry_date === day);

/** Ce qui est coché ce jour-là (l'eau compte dès que les 8 verres sont notés). */
export function wellnessDone(daily: Entry | undefined): Record<WellnessId, boolean> {
  const marks = (daily?.data.wellness ?? {}) as Record<string, boolean>;
  return Object.fromEntries(WELLNESS_ITEMS.map((i) => [i.id, Boolean(marks[i.id]) || (i.id === 'eau' && waterOf(daily?.data) >= WATER_GOAL)])) as Record<WellnessId, boolean>;
}

/** Les 7 jours de la semaine (lundi à dimanche) et ce qui a été coché chaque jour. */
export function wellnessWeek(entries: Entry[], days: string[]) {
  return days.map((d) => ({ day: d, done: wellnessDone(dailyOf(entries, d)) }));
}

/** Guide « Prendre soin de moi » : repères reformulés d'après l'affiche choisie par Aïda. */
export const SELFCARE_GUIDE: { title: string; lines: string[] }[] = [
  { title: 'Mes matins', lines: ['Me lever à peu près à la même heure.', 'Boire de l’eau en premier.', 'Ouvrir les rideaux et prendre la lumière.', 'Bouger un peu, même cinq minutes.', 'Un petit-déjeuner avec des protéines.', 'Cinq à dix minutes pour moi.', 'Ne pas prendre mon téléphone tout de suite.'] },
  { title: 'Bouger', lines: ['Du renforcement deux à quatre fois par semaine.', 'Marcher chaque jour ; 8 000 à 10 000 pas, c’est idéal.', 'M’étirer pour garder de la souplesse.', 'Choisir une activité que j’aime.', 'Le progrès plutôt que la perfection.', 'La régularité compte plus que l’intensité.'] },
  { title: 'Ma séance type', lines: ['Boire de l’eau.', 'M’échauffer et m’étirer.', '30 à 45 minutes de cardio.', '20 à 30 minutes de renforcement.', 'Retour au calme et étirements.', 'Une douche pour me rafraîchir.', 'Un repas ou une collation avec des protéines.'] },
  { title: 'Bien dormir', lines: ['Viser sept à neuf heures par nuit.', 'Une chambre fraîche et sombre.', 'Pas de café après 14 h.', 'Lire plutôt que faire défiler.', 'Protéger mon heure de coucher.'] },
  { title: 'Boire de l’eau', lines: ['Garder une gourde avec moi.', 'Boire avant les repas.', 'Bien hydratée, j’ai plus d’énergie et de concentration.'] },
  { title: 'Remplacements simples', lines: ['Pain blanc → pain au levain', 'Boissons sucrées → eau ou thé vert', 'Friture → four ou air fryer', 'Bonbons → fruits ou chocolat noir', 'Snacks industriels → yaourt grec ou noix'] },
  { title: 'Idées de repas', lines: ['Matin : pain au levain, œufs et avocat ; ou yaourt grec, fruits rouges et flocons d’avoine.', 'Midi : salade de poulet grillé, wrap à la dinde et légumes, ou bol de riz avec une protéine.', 'Soir : viande et légumes rôtis, saumon avec riz et brocoli, ou poulet et patate douce.'] },
  { title: 'Prendre soin de moi chaque semaine', lines: ['Un masque visage.', 'Un bain ou une longue douche.', 'Un soin des cheveux.', 'Un moment de lecture.', 'Une sortie rien qu’avec moi.', 'Du yoga ou des étirements.', 'Des fleurs pour la maison.', 'Me faire les ongles.'] },
  { title: 'Mon état d’esprit', lines: ['Je ne punis pas mon corps.', 'La nourriture n’est pas mon ennemie.', 'Bouger n’est pas une punition.', 'Le repos fait partie du progrès.', 'La comparaison vole la joie.', 'Mon corps est ma maison pour toute la vie.'] },
  { title: 'Une maison qui apaise', lines: ['Ne pas aller dormir avec une cuisine en désordre.', 'Faire la vaisselle avant de me coucher.', 'Essuyer les surfaces chaque jour.', 'Cinq minutes de rangement rapide.', 'Ouvrir les fenêtres et laisser entrer l’air.', 'Un espace calme aide l’esprit à se poser.'] },
];

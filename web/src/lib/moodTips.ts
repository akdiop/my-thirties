import { ressentiOf, type Geste } from './ressenti';

/** Une petite phrase et deux gestes selon l'humeur choisie sur l'accueil (textes écrits pour l'app). */
export const MOOD_TIPS: Record<string, { phrase: string; gestes: Geste[] }> = {
  'Épuisée': { phrase: 'Aujourd’hui, le minimum suffit. Ton corps te demande une pause, pas un effort de plus.', gestes: ressentiOf('epuisee')!.gestes.filter((g) => g.cible) },
  'Fatiguée': { phrase: 'Allège ta journée : une seule priorité, et du repos sans culpabilité.', gestes: [{ texte: 'Respire lentement quelques minutes.', cible: 'calme', libelle: 'Respirer' }, { texte: 'Protège ta nuit de ce soir.', cible: 'sommeil', libelle: 'Sommeil' }] },
  'Neutre': { phrase: 'Une journée ordinaire peut accueillir une toute petite joie.', gestes: [{ texte: 'Fais une petite chose agréable, sans attendre l’envie.', cible: 'tcc', libelle: 'Activation comportementale' }, { texte: 'Note ce qui t’a fait du bien hier.', cible: 'gratitude', libelle: 'Ma gratitude' }] },
  'Bien': { phrase: 'Profite de cette énergie pour avancer d’un pas sur ce qui compte pour toi.', gestes: [{ texte: 'Garde une trace de ce qui va bien.', cible: 'gratitude', libelle: 'Ma gratitude' }, { texte: 'Repense à ce qui compte pour toi.', cible: 'tcc', libelle: 'La cible de mes valeurs' }] },
  'Rayonnante': { phrase: 'Savoure ce moment et partage un peu de cette lumière autour de toi.', gestes: [{ texte: 'Savoure ce moment.', cible: 'tcc', libelle: 'Savourer les petits moments' }, { texte: 'Écris à quelqu’un qui compte.', cible: 'proches', libelle: 'Mes proches' }] },
};

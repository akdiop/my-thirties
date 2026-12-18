import type { ModuleId } from './cloud';

/** Écrans rangés dans chaque espace (ils ne sont plus seulement des raccourcis de l'accueil). */
export type SpaceScreen = { id: string; label: string; sub: string };
export const SPACE_SCREENS: Partial<Record<ModuleId, SpaceScreen[]>> = {
  quotidien: [
    { id: 'planner', label: 'Mon planner 2027', sub: 'Année, mois, semaine, bilans' },
    { id: 'nouvelan', label: 'Fermer 2026, ouvrir 2027', sub: 'Un rituel doux de fin d’année' },
    { id: 'idees', label: 'Mon parking à idées', sub: 'Noter une idée sans la commencer' },
    { id: 'focus', label: 'Focus', sub: 'Une session, un résultat, une pause' },
    { id: 'habits', label: 'Habitudes', sub: 'Suivi quotidien' },
    { id: 'bilan', label: 'Bilan de la semaine', sub: 'Humeurs, habitudes, victoires' },
    { id: 'boussole', label: 'Ma boussole', sub: 'Vision, objectifs, roue de la vie' },
    { id: 'proches', label: 'Mes proches', sub: 'Anniversaires et idées de cadeaux' },
  ],
  equilibre: [
    { id: 'recentrage', label: 'Recentrage', sub: 'Quand je suis contrariée ou dépassée' },
    { id: 'fonctionnement', label: 'Comprendre mon fonctionnement', sub: 'Forces, besoins, stratégies' },
    { id: 'communication', label: 'Ma communication', sub: 'Écoute, concision, assertivité' },
    { id: 'transformation', label: 'Ma meilleure version', sub: 'Programme 3 mois' },
    { id: 'gratitude', label: 'Ma gratitude', sub: 'Trois gratitudes, matin et soir' },
    { id: 'hsp', label: 'Mon hypersensibilité', sub: 'Surcharge, limites, recharge' },
    { id: 'tcc', label: 'Mes outils TCC', sub: 'Pensées, émotions, exercices' },
    { id: 'notes', label: 'Mon journal', sub: 'Notes et historique' },
    { id: 'carnet', label: 'Mon carnet', sub: 'Souhaits, signes, chemin' },
    { id: 'mediter', label: 'Méditer', sub: 'Respirations, guidées, minuteur' },
    { id: 'bienetre', label: 'Bien-être', sub: 'Humeur, cycle, prière' },
    { id: 'soin', label: 'Prendre soin de moi', sub: 'Ma checklist du jour et mon guide' },
    { id: 'skincare', label: 'Ma skincare', sub: 'Mes produits et mes routines' },
    { id: 'astro', label: 'Mon thème astral', sub: 'Planètes, maisons, aspects' },
  ],
  sante: [
    { id: 'sommeil', label: 'Sommeil', sub: 'Routine du soir et nuits' },
    { id: 'complements', label: 'Mes compléments', sub: 'Vitamines, cures, rappels' },
  ],
  spiritualite: [
    { id: 'coran', label: 'Le Coran', sub: 'Le texte entier, un verset par jour' },
    { id: 'jardin', label: 'Le Jardin des vertueux', sub: 'Un hadith par jour' },
  ],
  challenges: [{ id: 'panda', label: 'Mon Panda', sub: 'Mon compagnon' }],
  passions: [
    { id: 'culture', label: 'Ma culture', sub: 'Lectures, séries et films' },
    { id: 'lectures', label: 'Mes lectures', sub: 'Livres et citations' },
  ],
  listes: [{ id: 'achats', label: 'À racheter', sub: 'Mes achats indispensables du mois' }, { id: 'envies', label: 'Mes envies', sub: 'Ce que je veux m’offrir' }],
};

/** Cartes facultatives de l'accueil : masquées par défaut, à réactiver dans « Organiser mon accueil ». */
export const HOME_EXTRAS = [
  { id: 'pills', title: 'En un coup d’œil' },
  { id: 'top', title: 'Mon Daily Reset' },
  { id: 'rappels', title: 'Je n’oublie pas' },
  { id: 'bilan', title: 'Défi et budget' },
  { id: 'micro', title: 'Micro-rituels' },
  { id: 'raccourcis', title: 'Mes raccourcis' },
  { id: 'achats', title: 'À racheter' },
] as const;

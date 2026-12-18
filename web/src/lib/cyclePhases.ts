import type { GlyphName } from '../ui/Glyph';

export type CyclePhase = { id: string; name: string; days: string; from: number; to: number; intro: string; tips: { icon: GlyphName; label: string; text: string }[] };

// D'après le visuel « Mon mémo cycle menstruel » partagé par Aïda (4 phases, 4 besoins).
export const CYCLE_PHASES: CyclePhase[] = [
  { id: 'menstruelle', name: 'Phase menstruelle', days: 'Jours 1 à 5', from: 1, to: 5, intro: 'Le corps se repose et se nettoie.', tips: [
    { icon: 'soup', label: 'À manger', text: 'Plats chauds et réconfortants : soupes, légumineuses, riz complet, patate douce, chocolat noir, graines de sésame.' },
    { icon: 'coffee', label: 'Tisane', text: 'Gingembre, cannelle, camomille, achillée millefeuille.' },
    { icon: 'stretch', label: 'Sport', text: 'Yoga doux, étirements, marche lente.' },
    { icon: 'smile', label: 'Humeur', text: 'Besoin de calme, fatigue, repli sur soi.' },
  ] },
  { id: 'folliculaire', name: 'Phase folliculaire', days: 'Jours 6 à 14', from: 6, to: 14, intro: 'L’énergie revient, on passe à l’action.', tips: [
    { icon: 'salad', label: 'À manger', text: 'Aliments frais et colorés : légumes verts, fruits rouges, avocat, œufs, amandes, quinoa.' },
    { icon: 'coffee', label: 'Tisane', text: 'Ortie, menthe poivrée, pissenlit.' },
    { icon: 'dumbbell', label: 'Sport', text: 'Cardio, danse, renforcement musculaire.' },
    { icon: 'smile', label: 'Humeur', text: 'Motivation, confiance, bonne humeur.' },
  ] },
  { id: 'ovulatoire', name: 'Phase ovulatoire', days: 'Jours 15 à 21', from: 15, to: 21, intro: 'Pic d’énergie et de créativité.', tips: [
    { icon: 'fish', label: 'À manger', text: 'Bonnes graisses et antioxydants : saumon, noix, huile d’olive, brocolis, fruits frais.' },
    { icon: 'coffee', label: 'Tisane', text: 'Framboisier, verveine, hibiscus.' },
    { icon: 'flame', label: 'Sport', text: 'HIIT modéré, sport fun et dynamique.' },
    { icon: 'smile', label: 'Humeur', text: 'Rayonnante, sociable, confiante.' },
  ] },
  { id: 'luteale', name: 'Phase lutéale', days: 'Jours 22 à 28', from: 22, to: Infinity, intro: 'Le corps se prépare à se reposer ou à recommencer.', tips: [
    { icon: 'apple', label: 'À manger', text: 'Réconfortant et riche en magnésium : banane, avoine, légumineuses, chocolat noir, graines de courge.' },
    { icon: 'coffee', label: 'Tisane', text: 'Camomille, mélisse, passiflore.' },
    { icon: 'stretch', label: 'Sport', text: 'Yoga, pilates, marche, étirements.' },
    { icon: 'smile', label: 'Humeur', text: 'Sensible, envie de cocooning, parfois de l’irritabilité.' },
  ] },
];

export const KEYS_TO_REMEMBER = ['Écoute et bienveillance : ton corps change, il est ton allié.', 'Hydratation : bois de l’eau tout au long du cycle.', 'Équilibre : alimentation variée, sommeil suffisant, moins de stress.', 'Nature : les plantes sont tes alliées, mais écoute toujours ton corps.'];

/** Conseil sport d'une phase (tel que sur le mémo). */
export const sportTipOf = (p: CyclePhase) => p.tips.find((t) => t.label === 'Sport')?.text ?? '';

/** Phase correspondant au jour du cycle (1 = premier jour des règles). */
export const phaseOf = (day: number) => CYCLE_PHASES.find((p) => day >= p.from && day <= p.to) ?? CYCLE_PHASES[0]!;

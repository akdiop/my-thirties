import { describe, expect, it } from 'vitest';
import { sectionGlyph } from '../../ui/Glyph';

describe('icônes des titres de section', () => {
  it('choisit une icône d’après les mots du titre, sans tenir compte des accents', () => {
    expect(sectionGlyph('Le verset du jour')).toBe('book');
    expect(sectionGlyph('Ma routine du soir')).toBe('moon');
    expect(sectionGlyph('Mon budget du mois')).toBe('wallet');
    expect(sectionGlyph('Mes 3 objectifs du mois')).toBe('target');
    expect(sectionGlyph('Évolution sur 13 semaines')).toBe('chart');
  });
  it('met une étoile discrète par défaut et rien sur les petits libellés de champ', () => {
    expect(sectionGlyph('Pour moi')).toBe('sparkle');
    expect(sectionGlyph('Durée')).toBeNull();
    expect(sectionGlyph('Intensité')).toBeNull();
    expect(sectionGlyph('')).toBeNull();
  });
});

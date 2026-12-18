import { describe, expect, it } from 'vitest';
import { EXERCISES, GROUPS, exerciseImage, exercisesIn } from '../exercises';
import { templateById } from '../challenges';

const IMAGES = new Set(Object.keys(import.meta.glob('../../../public/exercises/*.webp')).map((k) => k.replace('../../../public', '')));

describe('exercices illustrés', () => {
  it('chaque exercice de la bibliothèque a son image', () => {
    for (const g of GROUPS) for (const ex of EXERCISES[g]) expect(IMAGES.has(exerciseImage(ex.name)), ex.name).toBe(true);
  });

  it('retrouve les mouvements cités dans un programme, sans faux amis', () => {
    expect(exercisesIn('Squat sumo 12 · Squat 15 · Pompes sur les genoux 10').map((e) => e.name)).toEqual(['Squat sumo', 'Squat', 'Pompes sur les genoux']);
    expect(exercisesIn('15 min de marche')).toEqual([]);
    expect(exercisesIn(templateById('bas-ventre-7')!.day(1)!).map((e) => e.name)).toEqual(['Pont fessier', 'Arc', 'Relevé de jambes', 'Cobra', 'Fente basse étirée', 'Flexion avant debout', 'Chien tête en bas']);
  });
});

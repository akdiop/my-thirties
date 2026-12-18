import { describe, expect, it } from 'vitest';
import type { Entry } from '../cloud';
import { chosen2027, habitExists, habitInput, HABIT_THEMES, MAX_HABITS_2027 } from '../habits2027';
import { WELLNESS_GROUPS, WELLNESS_ITEMS, wellnessDone, wellnessWeek } from '../wellness';

const entry = (kind: string, title: string, data: Record<string, unknown> = {}, entry_date: string | null = null) => ({ id: title, module: 'quotidien', kind, title, entry_date, data }) as unknown as Entry;

describe('checklist bien-être', () => {
  it('coche l’eau seule à 8 verres et garde les autres coches', () => {
    const d = entry('daily', 'jour', { water: 8, wellness: { bouger: true } }, '2026-12-18');
    const done = wellnessDone(d);
    expect(done.eau).toBe(true);
    expect(done.bouger).toBe(true);
    expect(done.proteines).toBe(false);
    expect(wellnessDone(undefined).eau).toBe(false);
    expect(WELLNESS_ITEMS).toHaveLength(8);
    expect(WELLNESS_ITEMS.every((i) => WELLNESS_GROUPS.some((g) => g.id === i.group))).toBe(true);
  });
  it('retrouve les coches de chaque jour de la semaine', () => {
    const rows = [entry('daily', 'lundi', { wellness: { bouger: true } }, '2026-12-14'), entry('daily', 'mardi', { water: 9 }, '2026-12-15')];
    const w = wellnessWeek(rows, ['2026-12-14', '2026-12-15', '2026-12-16']);
    expect(w.map((d) => d.done.bouger)).toEqual([true, false, false]);
    expect(w.map((d) => d.done.eau)).toEqual([false, true, false]);
  });
});

describe('habitudes 2027', () => {
  it('propose les 10 thèmes et garde trois choix au plus', () => {
    expect(HABIT_THEMES).toHaveLength(10);
    const list = Array.from({ length: 5 }, (_, i) => ({ theme: 'corps', action: 'Action ' + i, freq: 'daily' }));
    expect(chosen2027({ habits2027: [...list, { theme: 'x', action: '  ' }, null] })).toHaveLength(MAX_HABITS_2027);
    expect(chosen2027({})).toEqual([]);
  });
  it('crée une vraie habitude, quotidienne ou hebdomadaire', () => {
    expect(habitInput({ theme: 'corps', action: 'Boire plus d’eau', freq: 'daily' }).data).toMatchObject({ freq: 'daily', done: {} });
    expect(habitInput({ theme: 'cadre', action: 'Désencombrer un coin', freq: 'week' }).data).toMatchObject({ freq: 'week', n: 1 });
  });
  it('reconnaît une habitude déjà ajoutée, sauf si elle est archivée', () => {
    expect(habitExists([entry('habit', 'Lire régulièrement')], 'lire régulièrement ')).toBe(true);
    expect(habitExists([entry('habit', 'Lire régulièrement', { archived: true })], 'Lire régulièrement')).toBe(false);
  });
});

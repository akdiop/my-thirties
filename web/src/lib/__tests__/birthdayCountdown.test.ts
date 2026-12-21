import { describe, expect, it } from 'vitest';
import { ageOn, daysToBirthday } from '../profile';

describe('compte à rebours d’anniversaire', () => {
  it('compte les jours jusqu’au 17 janvier en passant le nouvel an', () => {
    expect(daysToBirthday('1992-01-17', new Date(2026, 11, 21))).toBe(27);
    expect(ageOn('1992-01-17', new Date(2026, 11, 21)) + 1).toBe(35);
    expect(daysToBirthday('1992-01-17', new Date(2027, 0, 17))).toBe(0);
  });
});

describe('mon anniversaire : bilan et panda', () => {
  it('donne l’âge fêté, la date et le bilan de l’année', async () => {
    const { nextBirthday, yearStats } = await import('../birthday');
    expect(nextBirthday('1992-01-17', new Date(2026, 11, 21))).toEqual({ days: 27, age: 35, date: '2027-01-17' });
    const e = (kind: string, entry_date: string, data: Record<string, unknown> = {}) => ({ id: kind + entry_date, module: 'quotidien', kind, title: kind, entry_date, data }) as never;
    const s = yearStats([e('habit', '2026-01-01', { done: { '2026-03-01': true, '2025-12-01': true } }), e('session', '2026-05-02'), e('task', '2026-06-01', { completed: true })], '2026-01-17', '2026-12-21');
    expect(s).toMatchObject({ habits: 1, sessions: 1, tasks: 1 });
  });
  it('le panda offre son cadeau une seule fois par âge', async () => {
    const { birthdayGift, readState } = await import('../../features/panda/engine');
    const s = readState({ name: 'Mochi' });
    const g = birthdayGift(s, 35, '2027-01-17')!;
    expect(g.badges).toEqual(['35 ans']);
    expect(g.bonus).toBe(35);
    expect(birthdayGift({ ...s, ...g }, 35, '2027-01-17')).toBeNull();
  });
});

describe('carte à gratter', () => {
  it('tire une intention différente chaque jour jusqu’à l’anniversaire', async () => {
    const { scratchOf, SCRATCH_INTENTIONS } = await import('../birthday');
    const texts = Array.from({ length: SCRATCH_INTENTIONS.length }, (_, d) => scratchOf(35, d).text);
    expect(new Set(texts).size).toBe(SCRATCH_INTENTIONS.length);
    expect(scratchOf(35, 12)).toEqual(scratchOf(35, 12));
  });
});

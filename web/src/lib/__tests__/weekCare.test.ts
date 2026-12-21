import { describe, expect, it } from 'vitest';
import type { Entry } from '../cloud';
import { CARE_MAX, careIcon, careNote, careTiles, weekHabits } from '../weekCare';

const habit = (id: string, done: Record<string, boolean>, extra: Record<string, unknown> = {}): Entry => ({ id, user_id: 'u', module: 'quotidien', kind: 'habit', title: id, entry_date: '2027-01-01', data: { freq: 'daily', done, ...extra }, created_at: '', updated_at: '' } as Entry);

describe('weekCare', () => {
  it('garde les vignettes par défaut tant que rien n’est choisi', () => {
    expect(careTiles(undefined)).toHaveLength(8);
    expect(careTiles(['Lecture', '', 3])).toEqual(['Lecture']);
    expect(careTiles(Array.from({ length: 12 }, (_, i) => 'v' + i))).toHaveLength(CARE_MAX);
  });
  it('donne une icône à chaque vignette', () => {
    expect(careIcon('Pause écrans')).toBe('phoneOff');
    expect(careIcon('Ma vignette')).toBe('sparkle');
  });
  it('écrit un mot doux selon les vignettes cochées', () => {
    expect(careNote(0, 8)).toMatch('premier');
    expect(careNote(3, 8)).toBe('3 moments pour toi cette semaine.');
    expect(careNote(8, 8)).toMatch('Toutes');
  });
  it('calcule le score de la semaine jusqu’à aujourd’hui', () => {
    const w = weekHabits([habit('a', { '2027-01-18': true, '2027-01-19': true, '2027-01-20': true }), habit('b', { '2027-01-19': true })], '2027-01-18', '2027-01-20');
    expect(w.days[0]).toBe('2027-01-18');
    expect(w.done).toBe(4);
    expect(w.total).toBe(6);
    expect(w.percent).toBe(67);
    expect(w.best).toBe(3);
  });
  it('ne compte que les jours prévus et l’objectif des habitudes hebdomadaires', () => {
    const all = Object.fromEntries(['2027-01-18', '2027-01-19', '2027-01-20', '2027-01-21', '2027-01-22'].map((d) => [d, true]));
    const w = weekHabits([habit('semaine', all, { days: [0, 1, 2, 3, 4] }), habit('hebdo', { '2027-01-19': true }, { freq: 'week', n: 1 })], '2027-01-18', '2027-01-24');
    expect(w.done).toBe(6);
    expect(w.total).toBe(6);
    expect(w.percent).toBe(100);
  });
  it('garde la plus longue série de la semaine affichée', () => {
    const w = weekHabits([habit('a', { '2027-01-11': true, '2027-01-12': true, '2027-01-13': true, '2027-01-14': true, '2027-01-18': true, '2027-01-19': true })], '2027-01-18', '2027-01-22');
    expect(w.best).toBe(2);
    expect(weekHabits([habit('a', { '2027-01-25': true })], '2027-02-01', '2027-01-26').best).toBe(0);
  });
});

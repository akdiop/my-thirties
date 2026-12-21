import { describe, expect, it } from 'vitest';
import type { Entry } from '../cloud';
import { currentPeriod, frozenStreak, periodDays } from '../periodFreeze';

const cycle = (start: string, endDate?: string): Entry => ({ id: start, user_id: 'u', module: 'sante', kind: 'cycle', title: 'Règles', entry_date: start, data: { date: start, ...(endDate ? { endDate } : {}) }, created_at: '', updated_at: '' } as Entry);
const days = ['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05', '2027-01-06'];

describe('periodFreeze', () => {
  it('compte 7 jours sans date de fin, sinon jusqu’au dernier jour noté', () => {
    expect(periodDays([cycle('2027-01-01')]).size).toBe(7);
    expect([...periodDays([cycle('2027-01-01', '2027-01-03')])]).toEqual(['2027-01-01', '2027-01-02', '2027-01-03']);
    expect(periodDays([cycle('2027-01-01', '2027-03-01')]).size).toBe(10);
  });
  it('repère les règles en cours et le jour', () => {
    expect(currentPeriod([cycle('2027-01-01')], '2027-01-03')?.day).toBe(3);
    expect(currentPeriod([cycle('2027-01-01', '2027-01-02')], '2027-01-03')).toBeNull();
  });
  it('gèle la série pendant les règles sans la casser ni l’allonger', () => {
    const done = new Set(['2027-01-01', '2027-01-02', '2027-01-05', '2027-01-06']);
    const frozen = new Set(['2027-01-03', '2027-01-04']);
    expect(frozenStreak(days, (d) => done.has(d), frozen)).toEqual({ streak: 4, gel: 2 });
    expect(frozenStreak(days, (d) => done.has(d), new Set()).streak).toBe(2);
  });
  it('ne casse pas la série pour aujourd’hui en cours', () => {
    const done = new Set(['2027-01-04', '2027-01-05']);
    expect(frozenStreak(days, (d) => done.has(d), new Set()).streak).toBe(2);
  });
});

describe('rappels de prière pendant les règles', () => {
  it('repère le jour de règles côté rappels', async () => {
    const { periodOn } = await import('../../../supabase/functions/push-reminders/period');
    const list = [{ kind: 'cycle', entry_date: '2027-01-01', data: { endDate: '2027-01-04' } }, { kind: 'prayer_settings', entry_date: null, data: {} }];
    expect(periodOn(list, '2027-01-04')).toBeTruthy();
    expect(periodOn(list, '2027-01-05')).toBeUndefined();
    expect(periodOn(list, '2026-12-31')).toBeUndefined();
  });
});

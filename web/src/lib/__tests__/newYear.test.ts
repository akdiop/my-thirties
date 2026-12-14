import { describe, expect, it } from 'vitest';
import type { Entry } from '../cloud';
import { almostFinished, memoriesOf, newYearOpen, WEEK_QUESTIONS, weekQuestionOf } from '../newYear';
import { newYearPush } from '../../../supabase/functions/push-reminders/newyear';

const e = (kind: string, data: Record<string, unknown>, entry_date: string | null = null, title = 'Fiche fictive') => ({ id: kind + JSON.stringify(data) + entry_date, kind, module: 'quotidien', title, entry_date, data }) as unknown as Entry;

describe('fermer 2026, ouvrir 2027', () => {
  it('fenêtre de la carte', () => {
    expect(newYearOpen('2026-12-19')).toBe(false);
    expect(newYearOpen('2026-12-20')).toBe(true);
    expect(newYearOpen('2027-01-06')).toBe(true);
    expect(newYearOpen('2027-01-07')).toBe(false);
  });
  it('une question par jour du 25 au 31', () => {
    expect(WEEK_QUESTIONS).toHaveLength(7);
    expect(weekQuestionOf('2026-12-25')?.i).toBe(0);
    expect(weekQuestionOf('2026-12-31')?.i).toBe(6);
    expect(weekQuestionOf('2026-12-24')).toBeNull();
  });
  it('rappels : invitation le 21, questions du 25 au 31', () => {
    expect(newYearPush('2026-12-21')?.url).toBe('/?ecran=nouvelan');
    expect(newYearPush('2026-12-27')?.body).toBe(WEEK_QUESTIONS[2]);
    expect(newYearPush('2026-12-22')).toBeNull();
    expect(newYearPush('2027-01-01')).toBeNull();
  });
  it('souvenirs de l’année et projets presque finis', () => {
    const list = [e('daily', { win: 'Une victoire fictive' }, '2026-05-02'), e('daily', { win: 'Ancienne' }, '2025-05-02'),
      e('task', { status: 'Presque fini' }), e('task', { status: 'Presque fini', completed: true }), e('task', { status: 'En cours' })];
    expect(memoriesOf(list)).toEqual(['Une victoire fictive']);
    expect(almostFinished(list)).toHaveLength(1);
  });
});

import { describe, expect, it } from 'vitest';
import { challengeDate, challengeDays, dayState, SESSION_CHECK, templateById, templateLength } from '../challenges';
import { viaOf } from '../sportLog';

describe('défis : cases du jour et séances notées', () => {
  const fifty = templateById('objectifs-50');
  it('accepte les défis de 50 jours et calcule la date de chaque jour', () => {
    expect(templateLength('objectifs-50')).toBe(50);
    expect(challengeDays({ days: '50' })).toBe(50);
    expect(challengeDate('2026-12-30', 3)).toBe('2027-01-01');
  });
  it('coche la séance d’office et valide le jour quand tout est coché', () => {
    expect(dayState(fifty, { checks: ['Alimentation', 'Eau', 'Photo de progrès'] }, false).status).toBe('');
    const s = dayState(fifty, { checks: ['Alimentation', 'Eau', 'Photo de progrès'] }, true);
    expect(s.ticked).toContain(SESSION_CHECK);
    expect(s.status).toBe('done');
  });
  it('une séance notée valide un jour de défi sport, sauf choix contraire', () => {
    const squats = templateById('squats-30');
    expect(dayState(squats, undefined, true).status).toBe('done');
    expect(dayState(squats, { status: 'not_done' }, true).status).toBe('not_done');
    expect(dayState(templateById('mental-30'), undefined, true).status).toBe('');
  });
  it('retrouve l’app d’origine d’une séance venue de Santé', () => {
    expect(viaOf('Santé · FitOn')).toBe('FitOn');
    expect(viaOf('Santé')).toBe('Santé');
    expect(viaOf(undefined)).toBe('');
  });
});

describe('mémo du cycle', () => {
  it('retrouve la phase du jour, la lutéale couvrant les cycles longs', async () => {
    const { phaseOf } = await import('../cyclePhases');
    expect(phaseOf(1).id).toBe('menstruelle');
    expect(phaseOf(10).id).toBe('folliculaire');
    expect(phaseOf(18).id).toBe('ovulatoire');
    expect(phaseOf(33).id).toBe('luteale');
  });
});

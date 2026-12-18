import { describe, expect, it } from 'vitest';
import type { Entry } from '../cloud';
import { challengeDaysOn } from '../challenges';
import { MINDSET, weekQuality } from '../mindsetQualities';
import { sportTipOf, phaseOf } from '../cyclePhases';
import { nowOf } from '../../features/NowCard';

const entry = (kind: string, entry_date: string | null, data: Record<string, unknown> = {}): Entry =>
  ({ id: kind + (entry_date ?? ''), module: 'sport', kind, title: kind, entry_date, data } as unknown as Entry);

describe('bilan : jours de défi validés dans la semaine', () => {
  it('compte les jours validés par une séance ou cochés, dans les dates demandées', () => {
    const list = [entry('challenge', '2026-12-14', { template: 'squats-30', start: '2026-12-14', progress: { 3: { status: 'done' } } }), entry('session', '2026-12-14')];
    expect(challengeDaysOn(list, ['2026-12-14', '2026-12-15', '2026-12-16'])).toBe(2);
    expect(challengeDaysOn(list, ['2026-12-20'])).toBe(0);
  });
});

describe('mon mindset', () => {
  it('garde les 8 qualités de l’affiche', () => {
    expect(MINDSET.map((q) => q.name)).toEqual(['Confiance', 'Discipline', 'Focus', 'Patience', 'Persévérance', 'Clarté', 'Énergie positive', 'Gratitude']);
  });
  it('change de qualité chaque semaine et respecte mon choix pour la semaine', () => {
    const a = weekQuality([], '2026-12-14').quality, b = weekQuality([], '2026-12-21').quality;
    expect(a.id).not.toBe(b.id);
    expect(weekQuality([], '2026-12-18').quality.id).toBe(a.id);
    const cfg = entry('cap_reglages', null, { mindset: { week: '2026-12-14', id: 'gratitude' } });
    expect(weekQuality([cfg], '2026-12-17')).toEqual({ quality: MINDSET[7], chosen: true });
    expect(weekQuality([cfg], '2026-12-22').chosen).toBe(false);
  });
});

describe('une seule chose maintenant', () => {
  it('propose le matin, un petit pas, le soir, puis la semaine le dimanche', () => {
    expect(nowOf(new Date(2026, 11, 17, 8)).target).toBe('matin');
    expect(nowOf(new Date(2026, 11, 17, 14)).target).toBe('pas');
    expect(nowOf(new Date(2026, 11, 17, 20)).target).toBe('soir');
    expect(nowOf(new Date(2026, 11, 20, 15)).target).toBe('semaine');
  });
  it('donne un conseil sport pour chaque phase du cycle', () => {
    expect(sportTipOf(phaseOf(2))).not.toBe('');
  });
});

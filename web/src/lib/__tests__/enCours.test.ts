import { describe, expect, it } from 'vitest';
import { enCours, enCoursPush } from '../../../supabase/functions/push-reminders/enCours';

const row = (o: Partial<{ id: string; kind: string; title: string; entry_date: string | null; updated_at: string; data: Record<string, unknown> }>) =>
  ({ id: 'x', kind: 'challenge', title: 't', entry_date: null, data: {}, ...o });

describe('ce que j’ai en cours', () => {
  it('défi et quête du jour, faits ou non', () => {
    const l = enCours([
      row({ id: 'c', kind: 'challenge', title: 'Défi 30 jours Gainage', data: { start: '2026-12-20', days: 30, progress: { 3: { status: 'done' } } } }),
      row({ id: 'b', kind: 'booster', title: 'Quête · Le sens de ma vie', entry_date: '2026-12-22', data: { days: '28', progress: {} } }),
      row({ id: 'old', kind: 'booster', title: 'Finie', entry_date: '2026-01-01', data: { days: '7' } }),
    ], '2026-12-22');
    expect(l.map((x) => [x.id, x.fait])).toEqual([['c', true], ['b', false]]);
    expect(enCoursPush(l)?.body).toBe('Pas encore fait aujourd’hui : Quête · Le sens de ma vie · jour 1.');
  });
  it('Prendre soin de moi seulement si utilisé cette semaine', () => {
    expect(enCours([row({ kind: 'daily', entry_date: '2026-12-20', data: { wellness: { eau: true } } })], '2026-12-22')).toEqual([{ id: 'soin', titre: 'Prendre soin de moi', fait: false, ecran: 'soin' }]);
    expect(enCours([row({ kind: 'daily', entry_date: '2026-12-01', data: { wellness: { eau: true } } })], '2026-12-22')).toEqual([]);
    expect(enCoursPush([{ id: 'a', titre: 'x', fait: true, ecran: 'soin' }])).toBeNull();
  });
});

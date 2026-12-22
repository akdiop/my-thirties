import { describe, expect, it } from 'vitest';
import { allahNameOfDay, allahNamePush } from '../../../supabase/functions/push-reminders/allahName';
import { TEXTES_DU_JOUR, VERSETS_DU_JOUR, versetDuJourPush, versetDuJourRef } from '../../../supabase/functions/push-reminders/versetDuJour';
import { ALLAH_NAMES } from '../asmaUlHusna';

const SOURATES = import.meta.glob('../../../public/coran/s*.json', { import: 'default', eager: true }) as Record<string, { v: string[] }>;

describe('notifications du jour', () => {
  it('Nom d’Allah : même nom que l’app, avec son sens', () => {
    const n = allahNameOfDay('2026-12-22');
    expect(ALLAH_NAMES).toContain(n);
    const p = allahNamePush('2026-12-22');
    expect(p.title).toBe('Nom d’Allah du jour · ' + n.n + ' sur 99');
    expect(p.body).toContain(n.ar);
    expect(p.body).toContain(n.tr);
    expect(allahNameOfDay('2026-12-23')).not.toBe(n);
  });
  it('Verset du jour : textes identiques au Coran de l’app', () => {
    for (const [s, v] of VERSETS_DU_JOUR) {
      expect(TEXTES_DU_JOUR[s + ':' + v]).toBe(SOURATES['../../../public/coran/s' + s + '.json']!.v[v - 1]);
    }
    const [s, v] = versetDuJourRef('2026-12-22');
    const p = versetDuJourPush('2026-12-22');
    expect(p.title).toBe('Verset du jour · Coran ' + s + ':' + v);
    expect(p.body.length).toBeGreaterThan(10);
    expect(p.body.length).toBeLessThanOrEqual(400);
  });
});

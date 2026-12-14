import { describe, expect, it } from 'vitest';
import type { Entry } from '../cloud';
import { estimate, nextMonth, restockLists } from '../restock';
import { routineOf, useBy, useBySoon } from '../skincare';

const e = (kind: string, data: Record<string, unknown>, title = 'Produit fictif') => ({ id: title + JSON.stringify(data), kind, module: 'listes', title, entry_date: null, data }) as unknown as Entry;

describe('à racheter', () => {
  it('mois suivant, y compris en décembre', () => {
    expect(nextMonth('2026-12')).toBe('2027-01');
    expect(nextMonth('2027-03')).toBe('2027-04');
  });
  it('ce qui était prévu le mois dernier passe dans ce mois-ci', () => {
    const r = restockLists([e('a_racheter', { month: '2026-11' }, 'A'), e('a_racheter', { month: '2027-01' }, 'B'), e('a_racheter', { month: '2026-12', bought: '2026-12-02' }, 'C')], '2026-12-14');
    expect(r.now.map((x) => x.title)).toEqual(['A']);
    expect(r.later.map((x) => x.title)).toEqual(['B']);
    expect(r.usual.map((x) => x.title)).toEqual(['C']);
  });
  it('total estimé', () => {
    expect(estimate([e('a_racheter', { amount: 5000 }), e('a_racheter', { amount: '2500' }, 'X'), e('a_racheter', { amount: '' }, 'Y')])).toBe(7500);
  });
});

describe('skincare', () => {
  it('date limite après ouverture', () => {
    expect(useBy(e('skincare', { opened: '2026-01-10', pao: 12 }))).toBe('2027-01-10');
    expect(useBy(e('skincare', { opened: '', pao: 12 }))).toBe('');
    expect(useBySoon(e('skincare', { opened: '2026-01-10', pao: 12 }), '2026-12-14')).toBe(true);
    expect(useBySoon(e('skincare', { opened: '2026-06-10', pao: 12 }), '2026-12-14')).toBe(false);
  });
  it('routine dans l’ordre, SPF à la fin', () => {
    const r = routineOf([e('skincare', { type: 'SPF', moments: ['Matin'] }, 'Écran'), e('skincare', { type: 'Nettoyant', moments: ['Matin', 'Soir'] }, 'Gel'), e('skincare', { type: 'Crème', moments: ['Soir'] }, 'Nuit')], 'Matin');
    expect(r.map((x) => x.title)).toEqual(['Gel', 'Écran']);
  });
});

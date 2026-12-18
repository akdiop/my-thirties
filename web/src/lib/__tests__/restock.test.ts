import { describe, expect, it } from 'vitest';
import type { Entry } from '../cloud';
import { estimate, nextMonth, restockLists } from '../restock';
import { routineOf, skinDay, usedOn, useBy, useBySoon } from '../skincare';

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

describe('skincare : semaine et suivi', () => {
  const p = (id: string, moments: string[], done: Record<string, boolean>) => ({ id, user_id: 'u', module: 'equilibre', kind: 'skincare', title: id, entry_date: null, data: { type: 'Crème', moments, done }, created_at: '', updated_at: '' }) as Entry;
  it('fait, commencé ou rien selon les cases cochées', () => {
    const list = [p('a', ['Matin'], { '2026-12-14:Matin': true, '2026-12-15:Matin': true }), p('b', ['Matin', 'Soir'], { '2026-12-14:Matin': true, '2026-12-14:Soir': true })];
    expect(skinDay(list, '2026-12-14')).toBe('fait');
    expect(skinDay(list, '2026-12-15')).toBe('commencé');
    expect(skinDay(list, '2026-12-16')).toBe('');
    expect(skinDay([], '2026-12-14')).toBe('');
    expect(usedOn(list[1]!, ['2026-12-14', '2026-12-15'])).toEqual([true, false]);
  });
});

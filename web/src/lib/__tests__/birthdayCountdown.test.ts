import { describe, expect, it } from 'vitest';
import { ageOn, daysToBirthday } from '../profile';

describe('compte à rebours d’anniversaire', () => {
  it('compte les jours jusqu’au 17 janvier en passant le nouvel an', () => {
    expect(daysToBirthday('1992-01-17', new Date(2026, 11, 21))).toBe(27);
    expect(ageOn('1992-01-17', new Date(2026, 11, 21)) + 1).toBe(35);
    expect(daysToBirthday('1992-01-17', new Date(2027, 0, 17))).toBe(0);
  });
});

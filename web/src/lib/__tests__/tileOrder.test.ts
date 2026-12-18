import { describe, expect, it } from 'vitest';
import { byOrder, moved } from '../tileOrder';

describe('ordre des tuiles', () => {
  it('suit mon ordre et garde les nouvelles tuiles à la fin', () => {
    expect(byOrder(['a', 'b', 'c', 'd'], ['c', 'a'], (x) => x)).toEqual(['c', 'a', 'b', 'd']);
    expect(byOrder(['a', 'b'], undefined, (x) => x)).toEqual(['a', 'b']);
  });
  it('déplace une tuile d’un cran sans sortir de la liste', () => {
    expect(moved(['a', 'b', 'c'], 1, -1)).toEqual(['b', 'a', 'c']);
    expect(moved(['a', 'b', 'c'], 2, 1)).toEqual(['a', 'b', 'c']);
  });
});

import { describe, expect, it } from 'vitest';
import type { Entry } from '../cloud';
import { readProfile } from '../profile';
import { screenAllowed } from '../features';
import { persona, setPersona } from '../persona';

const profile = (data: Record<string, unknown>): Entry => ({ id: 'p', user_id: 'u', module: 'quotidien', kind: 'profile', title: 'Mon profil', entry_date: null, data, created_at: '', updated_at: '' } as Entry);

describe('contenus par profil', () => {
  it('garde tout pour un profil existant sans réglage', () => {
    expect(readProfile(profile({ firstName: 'A' }))).toMatchObject({ islam: true, astro: true });
  });
  it('respecte les choix enregistrés et masque tout sans profil', () => {
    expect(readProfile(profile({ islam: false, astro: false }))).toMatchObject({ islam: false, astro: false });
    expect(readProfile(undefined)).toMatchObject({ islam: false, astro: false });
  });
  it('ferme les écrans musulmans et l’astro quand ils sont masqués', () => {
    const off = { islam: false, astro: false };
    for (const id of ['spiritualite', 'coran', 'jardin', 'astro']) expect(screenAllowed(id, off)).toBe(false);
    expect(screenAllowed('sport', off)).toBe(true);
    expect(screenAllowed('coran', { islam: true, astro: false })).toBe(true);
  });
  it('présente la personne aux coachs selon son profil', () => {
    setPersona({ firstName: 'Marie', birthDate: '1995-06-01', city: 'Dakar', islam: false });
    expect(persona(new Date(2026, 11, 21))).toBe('Marie (31 ans, Dakar)');
    setPersona({ firstName: 'Aïda', birthDate: '1992-01-17', city: 'Dakar', islam: true });
    expect(persona(new Date(2026, 11, 21))).toBe('Aïda (34 ans, Dakar, musulmane pratiquante)');
  });
});

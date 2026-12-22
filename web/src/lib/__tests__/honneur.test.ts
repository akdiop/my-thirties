import { describe, expect, it } from 'vitest';
import { HONNEUR_COURS, HONNEUR_OUTILS, honneurDeLaSemaine, honneurPush, lundiDe } from '../../../supabase/functions/push-reminders/honneur';
import { OUTILS, PSYCHO_POSITIVE } from '../tcc';
import { LESSONS } from '../lessons';

describe('cette semaine', () => {
  it('listes identiques aux outils TCC et à Mes cours', () => {
    expect(HONNEUR_OUTILS).toEqual([...OUTILS, ...PSYCHO_POSITIVE].map((o) => [o.id, o.nom]));
    expect(HONNEUR_COURS).toEqual(LESSONS.map((l) => [l.id, l.title]));
  });
  it('change le lundi et reste la même toute la semaine', () => {
    expect(lundiDe('2026-12-22')).toBe('2026-12-21');
    expect(lundiDe('2026-12-27')).toBe('2026-12-21');
    expect(lundiDe('2026-12-28')).toBe('2026-12-28');
    expect(honneurDeLaSemaine('2026-12-27')).toEqual(honneurDeLaSemaine('2026-12-21'));
    expect(honneurDeLaSemaine('2026-12-28').outil).not.toBe(honneurDeLaSemaine('2026-12-21').outil);
  });
  it('relance lundi, mercredi, vendredi, dimanche tant que ce n’est pas fait', () => {
    expect(honneurPush('2026-12-21', false, false, true)?.body).toMatch(/^À l’honneur cette semaine/);
    expect(honneurPush('2026-12-22', false, false, true)).toBeNull();
    expect(honneurPush('2026-12-23', false, true, true)?.body).toMatch(/^Pas encore fait : « /);
    expect(honneurPush('2026-12-27', true, true, true)).toBeNull();
    expect(honneurPush('2026-12-25', true, false, false)).toBeNull();
  });
});

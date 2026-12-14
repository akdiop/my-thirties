import { describe, expect, it } from 'vitest';
import type { Entry } from '../cloud';
import { COMMUNICATION_EXERCISES, COMMUNICATION_SCENES, DEFAULT_EVENING_STEPS, EVENING_STEPS, eveningSteps, exerciseOf, personalizationOn } from '../booster';
import { ideasByStatus, IDEA_KIND } from '../ideas';
import { HOME_EXTRAS, SPACE_SCREENS } from '../spaceScreens';

const e = (kind: string, data: Record<string, unknown>, entry_date: string | null = null) => ({ id: kind + JSON.stringify(data) + entry_date, kind, module: 'quotidien', title: 'Fiche fictive', entry_date, data }) as unknown as Entry;

describe('booster', () => {
  it('personnalisation active par défaut, désactivable', () => {
    expect(personalizationOn([])).toBe(true);
    expect(personalizationOn([e('cap_reglages', { personalize: false })])).toBe(false);
  });
  it('exercice du jour stable et valide', () => {
    expect(exerciseOf('2027-01-04')).toBe(exerciseOf('2027-01-04'));
    expect(COMMUNICATION_EXERCISES).toContain(exerciseOf('2027-03-15'));
    expect(COMMUNICATION_SCENES.length).toBeGreaterThan(0);
  });
  it('routine du soir : réglages ou défaut', () => {
    expect(eveningSteps([])).toEqual(DEFAULT_EVENING_STEPS);
    const ids: string[] = EVENING_STEPS.map((s) => s.id);
    expect(DEFAULT_EVENING_STEPS.every((id) => ids.includes(id))).toBe(true);
  });
});

describe('idées', () => {
  it('range par statut, statut inconnu vers « À explorer »', () => {
    const r = ideasByStatus([e(IDEA_KIND, { status: 'Archivée' }, '2027-01-01'), e(IDEA_KIND, {}, '2027-01-03'), e(IDEA_KIND, { status: 'À explorer' }, '2027-01-02')]);
    expect(r['Archivée']).toHaveLength(1);
    expect(r['À explorer'].map((x) => x.entry_date)).toEqual(['2027-01-03', '2027-01-02']);
  });
});

describe('espaces', () => {
  it('aucun écran rangé deux fois', () => {
    const ids = Object.values(SPACE_SCREENS).flat().map((s) => s!.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(HOME_EXTRAS.length).toBeGreaterThan(0);
  });
});

import { describe, expect, it } from 'vitest';
import type { Entry } from '../cloud';
import { MONTH_PAUSES, MONTH_QUOTES, mondayOf, plannerDate, plannerEntry, plannerKey, quarterOf, startMonth, textList, weekDays } from '../planner';
import { almostDone, capMode, experimentDay, experimentOver, START_REASONS } from '../startHelper';
import { eveningBrief, morningBrief, nudgeBrief, type BriefDay } from '../../../supabase/functions/push-reminders/daybrief';

const e = (kind: string, data: Record<string, unknown>, title = 'Tâche fictive') => ({ id: kind + JSON.stringify(data), kind, module: 'quotidien', title, entry_date: null, data }) as unknown as Entry;

describe('planner', () => {
  it('a un contenu pour chaque mois', () => {
    expect(MONTH_QUOTES).toHaveLength(12);
    expect(MONTH_PAUSES).toHaveLength(12);
  });
  it('calcule clés et dates de période', () => {
    expect(plannerKey('annee', { year: 2027 })).toBe('2027');
    expect(plannerKey('mois', { year: 2027, month: 2 })).toBe('2027-03');
    expect(plannerKey('trimestre', { year: 2027, quarter: 3 })).toBe('2027-T3');
    expect(plannerDate('trimestre', '2027-T3')).toBe('2027-07-01');
    expect(plannerDate('semaine', 'S2027-01-04')).toBe('2027-01-04');
    expect(quarterOf(11)).toBe(4);
  });
  it('trouve le lundi et les 7 jours de la semaine', () => {
    expect(mondayOf('2027-01-03')).toBe('2026-12-28');
    expect(mondayOf('2027-01-04')).toBe('2027-01-04');
    expect(weekDays('2026-12-28')).toEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
  });
  it('ouvre sur janvier avant 2027 et sur le mois en cours pendant', () => {
    expect(startMonth('2026-12-14')).toBe(0);
    expect(startMonth('2027-05-20')).toBe(4);
    expect(startMonth('2028-02-01')).toBe(11);
  });
  it('retrouve une période et complète les listes', () => {
    const p = e('planner', { key: '2027-03' });
    expect(plannerEntry([e('task', {}), p], '2027-03')).toBe(p);
    expect(textList(['a'], 3)).toEqual(['a', '', '']);
  });
});

describe('commencer et terminer', () => {
  it('propose 8 raisons avec une action chacune', () => {
    expect(START_REASONS).toHaveLength(8);
    for (const r of START_REASONS) expect(r.action('Dossier').length).toBeGreaterThan(10);
  });
  it('repère les tâches presque terminées', () => {
    expect(almostDone(e('task', { status: 'Presque fini' }))).toBe(true);
    expect(almostDone(e('task', { progress: '90' }))).toBe(true);
    expect(almostDone(e('task', { progress: 100 }))).toBe(false);
    expect(almostDone(e('task', { progress: 50 }))).toBe(false);
    expect(almostDone(e('task', { status: 'Presque fini', completed: true }))).toBe(false);
  });
  it('garde le mode choisi, Équilibre par défaut', () => {
    expect(capMode([])).toBe('Équilibre');
    expect(capMode([e('cap_reglages', { mode: 'Essentiel' })])).toBe('Essentiel');
  });
  it('compte les 14 jours sans pénalité', () => {
    expect(experimentDay('2027-01-01', '2027-01-01')).toBe(1);
    expect(experimentDay('2027-01-01', '2027-01-14')).toBe(14);
    expect(experimentDay('2027-01-01', '2027-01-15')).toBe(0);
    expect(experimentOver('2027-01-01', '2027-01-15')).toBe(true);
    expect(experimentOver('2027-01-01', '2027-01-14')).toBe(false);
  });
});

describe('rappels quotidiens', () => {
  const day: BriefDay = {
    tasks: [{ title: 'Envoyer le devis', priority: 'Normale', done: false, late: false, almost: false },
      { title: 'Appeler la banque', priority: 'Haute', done: false, late: false, almost: false },
      { title: 'Rapport', done: false, late: true, almost: true }],
    events: [{ title: 'Dentiste', time: '10:30' }], habitsLeft: ['Marcher'], habitsTotal: 2,
  };
  it('résume la journée le matin', () => {
    const m = morningBrief(day, true);
    expect(m.body).toBe('Priorité : Appeler la banque · Rendez-vous 10:30 · Dentiste · 3 tâches · 2 habitudes.');
    expect(morningBrief(day, false).body).toContain('intention');
    expect(morningBrief({ tasks: [], events: [], habitsLeft: [], habitsTotal: 0 }, true).body).toContain('Journée libre');
  });
  it('propose un seul petit pas à midi, en priorité ce qui est presque fini', () => {
    expect(nudgeBrief(day).body).toContain('Rapport');
    expect(nudgeBrief({ ...day, tasks: day.tasks.slice(0, 2) }).body).toContain('Appeler la banque');
    expect(nudgeBrief({ tasks: [], events: [], habitsLeft: [], habitsTotal: 0 }).body).toContain('pause');
  });
  it('fait le point le soir sans culpabiliser', () => {
    const done = { ...day, tasks: [{ ...day.tasks[0]!, done: true }, day.tasks[1]!] };
    expect(eveningBrief(done, false).body).toBe('Tâches : 1/2 · Habitudes : 1/2. Ta victoire du jour, et ce que tu reportes à demain.');
  });
});

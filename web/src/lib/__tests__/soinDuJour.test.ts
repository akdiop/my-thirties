import { describe, expect, it } from 'vitest';
import { DUAS } from '../duas';
import { outilOf } from '../tcc';
import { ALLAH_NAMES } from '../asmaUlHusna';
import { emotionDuJour, nomDuSoin, SOINS, soinPush, sourcesDuJour, type Emotion } from '../../../supabase/functions/push-reminders/soinDuJour';

describe('Mon soin du jour', () => {
  it('ne propose que des contenus de l’app', () => {
    for (const [e, s] of Object.entries(SOINS)) {
      const d = DUAS.find((x) => x.id === s.dua);
      expect(d?.title).toBe(s.duaTitre);
      expect(outilOf(s.outil)?.nom).toBe(s.outilNom);
      expect(ALLAH_NAMES).toContain(nomDuSoin(e as Emotion));
    }
  });
  it('donne la priorité à « Je me sens… », puis au journal, puis à l’humeur', () => {
    expect(emotionDuJour({ ressentis: ['triste'], textes: ['Très stressée'], humeur: 'Fatiguée' })).toEqual({ emotion: 'triste', via: 'ressenti' });
    expect(emotionDuJour({ ressentis: [], textes: ['Je suis stressée, angoissée par le travail', 'un peu fatiguée'], humeur: 'Bien' })).toEqual({ emotion: 'anxieuse', via: 'journal' });
    expect(emotionDuJour({ ressentis: [], textes: [], humeur: 'Épuisée' })).toEqual({ emotion: 'epuisee', via: 'humeur' });
    expect(emotionDuJour({ ressentis: [], textes: ['Belle journée'], humeur: 'Bien' }).emotion).toBe('sereine');
  });
  it('lit les textes du jour seulement', () => {
    const rows = [{ kind: 'daily', entry_date: '2026-12-22', data: { mood: 'Bien', letgo: 'Je culpabilise' } }, { kind: 'note', entry_date: '2026-12-21', data: { body: 'colère' } }];
    expect(emotionDuJour(sourcesDuJour(rows, '2026-12-22')).emotion).toBe('coupable');
  });
  it('rappelle le soir tant que le bilan n’est pas fait', () => {
    const day = '2026-12-22';
    expect(soinPush([{ kind: 'daily', entry_date: day, data: { mood: 'Bien' } }], day, true)).toBeNull();
    expect(soinPush([{ kind: 'daily', entry_date: day, data: { mood: 'Épuisée' } }], day, true)?.body).toContain('Nulle force sauf par Allah');
    expect(soinPush([{ kind: 'soin', entry_date: day, data: { emotion: 'anxieuse', objectif: 100, compte: 40 } }], day, true)?.body).toContain('40 sur 100');
    expect(soinPush([{ kind: 'soin', entry_date: day, data: { emotion: 'anxieuse', objectif: 100, compte: 100, apres: 'Mieux' } }], day, true)).toBeNull();
    expect(soinPush([{ kind: 'ressenti', entry_date: day, data: { emotion: 'anxieuse' } }], day, false)?.body).toContain('Trier une inquiétude');
  });
});

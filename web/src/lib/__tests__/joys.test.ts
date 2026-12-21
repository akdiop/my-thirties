import { describe, expect, it } from 'vitest';
import type { Entry } from '../cloud';
import { BINGO_LINES, bingoLines } from '../bingo';
import { noteFor } from '../joys';
import { moodColor } from '../moodStats';
import { eventsFrom, playBadges, stampOutfits, DEFAULT_PREFS } from '../../features/panda/engine';

const e = (kind: string, data: Record<string, unknown> = {}, title = 'x', date = '2027-02-01'): Entry =>
  ({ id: kind + title, module: 'equilibre', kind, title, entry_date: date, data, created_at: '', updated_at: '' }) as Entry;

describe('jeux de mes 35 ans', () => {
  it('compte 12 lignes et date une ligne au jour de sa dernière case', () => {
    expect(BINGO_LINES).toHaveLength(12);
    expect(bingoLines({ 0: '2027-01-02', 1: '2027-01-05', 2: '2027-01-03', 3: '2027-01-01', 4: '2027-01-04' })).toEqual([{ line: 0, date: '2027-01-05' }]);
  });
  it('transforme lignes de bingo et tampons en activités du panda, badges et tenues', () => {
    const done = Object.fromEntries(Array.from({ length: 25 }, (_, i) => [i, '2027-02-01']));
    const stamps = Array.from({ length: 5 }, (_, i) => e('tampon', {}, 'Lieu ' + i));
    const all = [e('bingo', { year: 2027, done }), ...stamps];
    const ev = eventsFrom(all, DEFAULT_PREFS, '2027-03-01');
    expect(ev.filter((x) => x.domain === 'objectifs')).toHaveLength(12);
    expect(ev.filter((x) => x.domain === 'voyages')).toHaveLength(5);
    expect(playBadges(all)).toEqual(['Bingo 2027', 'Passeport · 5 tampons']);
    expect(stampOutfits(all)).toEqual(['noeud']);
  });
  it('rend le même mot doux toute la journée et colore les humeurs', () => {
    const notes = [e('mot_doux', {}, 'Tu es plus forte que tu ne crois'), e('mot_doux', {}, 'Souviens-toi de Saly')];
    expect(noteFor(notes, '2027-02-03')?.title).toBe(noteFor(notes, '2027-02-03')?.title);
    expect(noteFor([], '2027-02-03')).toBeUndefined();
    expect(moodColor('Rayonnante')).toBe('#5F8250');
    expect(moodColor('')).toBe('');
  });
});

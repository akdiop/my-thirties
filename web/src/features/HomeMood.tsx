import { MOOD_TIPS } from '../lib/moodTips';
import type { Cible } from '../lib/ressenti';
import type { Entry, EntryInput } from '../lib/cloud';
import { LOW_MOODS, noteFor } from '../lib/joys';
import { DAILY_KIND, isoOf, MOODS } from '../lib/rituals';
import { Glyph } from '../ui/Glyph';

/** Accueil : « Comment te sens-tu ? » et l'humeur du jour en un geste (la même que dans Mon jour). */
export function HomeMood({ entries, onCreate, onUpdate, onGo }: { onGo: (c: Cible | 'ressenti') => void; entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onUpdate: (e: Entry, d: Record<string, unknown>) => Promise<void> }) {
  const today = isoOf(new Date());
  const day = entries.find((e) => e.kind === DAILY_KIND && e.entry_date === today);
  const mood = String(day?.data.mood ?? '');
  const tip = MOOD_TIPS[mood];
  const note = LOW_MOODS.includes(mood) ? noteFor(entries, today) : undefined;
  const pick = (value: string) => { const next = mood === value ? '' : value;
    void (day ? onUpdate(day, { ...day.data, mood: next }) : onCreate({ module: 'equilibre', kind: DAILY_KIND, title: 'Mon jour · ' + today, entry_date: today, data: { date: today, mood: next } })); };
  return <section className="home-mood">
    <h2>Comment te sens-tu aujourd’hui ?</h2>
    <div className="home-mood-row">{MOODS.map((m) => <button key={m.value} className={mood === m.value ? 'on' : ''} aria-pressed={mood === m.value} onClick={() => pick(m.value)}>
      <Glyph name={m.icon} tint={m.tint} size={18} badge={44} /><small>{m.value}</small></button>)}</div>
    {tip && <div className="home-mood-tip"><p>{tip.phrase}</p>
      <div className="chip-row">{tip.gestes.slice(0, 2).map((g) => <button key={g.libelle} className="chip" onClick={() => onGo(g.cible!)}>{g.libelle}</button>)}
        <button className="chip" onClick={() => onGo('ressenti')}>Je me sens autrement</button></div></div>}
    {note && <p className="home-mood-note"><small>Un mot que tu t’étais laissé</small><span>« {note.title} »</span></p>}
  </section>;
}

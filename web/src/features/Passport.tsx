import { useState } from 'react';
import { X } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { todayIso } from '../lib/day';
import { STAMP_KIND, stampsOf } from '../lib/joys';
import { SectionLabel } from '../ui/kit';

const shortDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

/** Le passeport de mes lieux : un tampon par lieu découvert, à Dakar ou en voyage. Tous les 5 tampons, Mon Panda reçoit une tenue. */
export function Passport({ entries, onCreate, onRemove }: { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onRemove: (e: Entry) => Promise<void> }) {
  const [place, setPlace] = useState(''), [date, setDate] = useState(todayIso()), [word, setWord] = useState('');
  const stamps = stampsOf(entries);
  const add = async () => {
    const t = place.trim(); if (!t) return;
    await onCreate({ module: 'decouvertes', kind: STAMP_KIND, title: t.slice(0, 60), entry_date: date || todayIso(), data: { word: word.trim().slice(0, 80) } });
    setPlace(''); setWord('');
  };
  const left = 5 - (stamps.length % 5);
  return <div className="passport">
    <section className="soft-card planner-card form-stack"><SectionLabel>Un nouveau tampon</SectionLabel>
      <label className="planner-field"><span>Le lieu</span><input value={place} maxLength={60} placeholder="Un café, une plage, une ville…" onChange={(e) => setPlace(e.target.value)} /></label>
      <label className="planner-field"><span>Le jour</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      <label className="planner-field"><span>Un mot</span><input value={word} maxLength={80} placeholder="Ce que j’en garde" onChange={(e) => setWord(e.target.value)} /></label>
      <button className="button primary" disabled={!place.trim()} onClick={() => void add()}>Tamponner mon passeport</button>
      <p className="muted small">Encore {left} tampon{left > 1 ? 's' : ''} avant la prochaine tenue offerte à Mon Panda.</p>
    </section>
    <section className="soft-card planner-card"><SectionLabel>Mon passeport · {stamps.length} tampon{stamps.length > 1 ? 's' : ''}</SectionLabel>
      {stamps.length ? <div className="stamp-grid">{stamps.map((s, i) => <div key={s.id} className={'stamp tone-' + (i % 3)}>
        <strong>{s.title}</strong><small>{s.entry_date ? shortDate(s.entry_date) : ''}</small>{typeof s.data.word === 'string' && s.data.word && <em>{s.data.word}</em>}
        <button className="icon-btn tiny" aria-label={'Retirer ' + s.title} onClick={() => void onRemove(s)}><X size={12} /></button></div>)}</div>
        : <p className="muted small">Ton premier tampon t’attend.</p>}
    </section>
  </div>;
}

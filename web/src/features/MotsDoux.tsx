import { useState } from 'react';
import { X } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { NOTE_KIND_DOUX, notesOf } from '../lib/joys';
import { todayIso } from '../lib/day';
import { SectionLabel } from '../ui/kit';

/** Le kit des jours gris : des mots écrits les bons jours, rendus les jours fatigués. */
export function MotsDoux({ entries, onCreate, onRemove }: { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onRemove?: (e: Entry) => Promise<void> }) {
  const [text, setText] = useState('');
  const notes = notesOf(entries);
  const add = async () => { const t = text.trim(); if (!t) return; await onCreate({ module: 'equilibre', kind: NOTE_KIND_DOUX, title: t.slice(0, 220), entry_date: todayIso(), data: {} }); setText(''); };
  return <section className="ritual-card form-stack mots-doux"><SectionLabel>Mon kit des jours gris</SectionLabel>
    <p className="muted small">Un jour où tout va bien, laisse-toi un mot : un souvenir, une phrase qui te porte, une chose qui te fait rire. Un jour où tu te sens épuisée ou fatiguée, il te revient.</p>
    <textarea rows={2} value={text} maxLength={220} placeholder="Souviens-toi de…" onChange={(e) => setText(e.target.value)} />
    <button className="button primary" disabled={!text.trim()} onClick={() => void add()}>Garder ce mot</button>
    {notes.length > 0 && <ul className="mots-doux-list">{notes.map((n) => <li key={n.id}><span>{n.title}</span>
      {onRemove && <button className="icon-btn tiny" aria-label={'Retirer ' + n.title} onClick={() => void onRemove(n)}><X size={14} /></button>}</li>)}</ul>}
  </section>;
}

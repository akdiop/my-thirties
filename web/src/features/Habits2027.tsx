import { useState } from 'react';
import { Check, X } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { chosen2027, habitExists, habitInput, HABIT_THEMES, MAX_HABITS_2027, themeTitle, type Freq2027 } from '../lib/habits2027';

type Doc = { data: Record<string, unknown>; set: (patch: Record<string, unknown>) => void };
const FREQS: { value: Freq2027; label: string }[] = [{ value: 'daily', label: 'Chaque jour' }, { value: 'week', label: 'Une fois par semaine' }];

/** Mes habitudes pour 2027 : trois thèmes au plus, une petite action chacun, ajoutée aux Habitudes seulement sur demande. */
export function Habits2027({ entries, doc, onCreate }: { entries: Entry[]; doc: Doc; onCreate: (i: EntryInput) => Promise<void> }) {
  const chosen = chosen2027(doc.data);
  const [picked, setPicked] = useState<string[]>([]);
  const [actions, setActions] = useState<Record<string, string>>({});
  const [freqs, setFreqs] = useState<Record<string, Freq2027>>({});
  const room = MAX_HABITS_2027 - chosen.length;
  const toggle = (id: string) => setPicked((p) => p.includes(id) ? p.filter((x) => x !== id) : p.length < room ? [...p, id] : p);
  const ready = picked.filter((id) => (actions[id] ?? '').trim());
  const keep = () => {
    if (!ready.length) return;
    doc.set({ habits2027: [...chosen, ...ready.map((id) => ({ theme: id, action: actions[id]!.trim().slice(0, 120), freq: freqs[id] ?? 'daily' }))] });
    setPicked(picked.filter((id) => !ready.includes(id)));
  };
  return <div className="stack-8">
    {chosen.map((c, i) => { const added = habitExists(entries, c.action); return <div key={c.theme + i} className="habits2027-item">
      <div className="goal-head"><div><small className="muted">{themeTitle(c.theme)}</small><strong>{c.action}</strong><small className="muted">{FREQS.find((f) => f.value === c.freq)?.label}</small></div>
        <button className="icon-btn" aria-label={'Retirer ' + c.action} onClick={() => doc.set({ habits2027: chosen.filter((_, j) => j !== i) })}><X size={16} /></button></div>
      {added ? <small className="habits2027-added"><Check size={14} /> Dans mes habitudes</small>
        : <button className="button ghost small" onClick={() => void onCreate(habitInput(c))}>L’ajouter à mes habitudes</button>}
    </div>; })}
    {chosen.length < MAX_HABITS_2027 ? <>
      <p className="muted small">{chosen.length ? 'Tu peux en ajouter encore ' + room + '. Trois au plus : choisir peu, c’est le but.' : 'Choisis un à trois thèmes, pas plus.'}</p>
      <div className="chip-row">{HABIT_THEMES.filter((t) => !chosen.some((c) => c.theme === t.id)).map((t) => { const on = picked.includes(t.id);
        return <button key={t.id} className={'chip' + (on ? ' on' : '')} aria-pressed={on} disabled={!on && picked.length >= room} onClick={() => toggle(t.id)}>{t.title}</button>; })}</div>
      {picked.map((id) => { const t = HABIT_THEMES.find((x) => x.id === id)!, action = actions[id] ?? '', freq = freqs[id] ?? 'daily';
        const setA = (v: string) => setActions((a) => ({ ...a, [id]: v }));
        return <div key={id} className="form-stack">
          <p className="muted small"><strong>{t.title}</strong> · une petite action concrète :</p>
          <div className="chip-row">{t.actions.map((a) => <button key={a} className={'chip' + (action === a ? ' on' : '')} aria-pressed={action === a} onClick={() => setA(a)}>{a}</button>)}</div>
          <label className="planner-field"><span>Ou la mienne</span><input value={action} placeholder="Par exemple : 10 minutes de lecture le soir" onChange={(e) => setA(e.target.value)} /></label>
          <div className="chip-row">{FREQS.map((f) => <button key={f.value} className={'chip' + (freq === f.value ? ' on' : '')} aria-pressed={freq === f.value} onClick={() => setFreqs((x) => ({ ...x, [id]: f.value }))}>{f.label}</button>)}</div>
        </div>; })}
      {picked.length > 0 && <button className="button dark" disabled={!ready.length} onClick={keep}>{ready.length > 1 ? 'Garder ces ' + ready.length + ' habitudes' : 'Garder cette habitude'}</button>}
    </> : <p className="muted small">Tes trois habitudes sont choisies.</p>}
  </div>;
}

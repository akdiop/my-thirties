import { useState } from 'react';
import { Check, X } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { chosen2027, habitExists, habitInput, HABIT_THEMES, MAX_HABITS_2027, themeTitle, type Freq2027 } from '../lib/habits2027';

type Doc = { data: Record<string, unknown>; set: (patch: Record<string, unknown>) => void };
const FREQS: { value: Freq2027; label: string }[] = [{ value: 'daily', label: 'Chaque jour' }, { value: 'week', label: 'Une fois par semaine' }];

/** Mes habitudes pour 2027 : trois thèmes au plus, une petite action chacun, ajoutée aux Habitudes seulement sur demande. */
export function Habits2027({ entries, doc, onCreate }: { entries: Entry[]; doc: Doc; onCreate: (i: EntryInput) => Promise<void> }) {
  const chosen = chosen2027(doc.data);
  const [theme, setTheme] = useState('');
  const [action, setAction] = useState('');
  const [freq, setFreq] = useState<Freq2027>('daily');
  const current = HABIT_THEMES.find((t) => t.id === theme);
  const keep = () => {
    const a = action.trim(); if (!a || !theme) return;
    doc.set({ habits2027: [...chosen, { theme, action: a.slice(0, 120), freq }] });
    setTheme(''); setAction(''); setFreq('daily');
  };
  return <div className="stack-8">
    {chosen.map((c, i) => { const added = habitExists(entries, c.action); return <div key={c.theme + i} className="habits2027-item">
      <div className="goal-head"><div><small className="muted">{themeTitle(c.theme)}</small><strong>{c.action}</strong><small className="muted">{FREQS.find((f) => f.value === c.freq)?.label}</small></div>
        <button className="icon-btn" aria-label={'Retirer ' + c.action} onClick={() => doc.set({ habits2027: chosen.filter((_, j) => j !== i) })}><X size={16} /></button></div>
      {added ? <small className="habits2027-added"><Check size={14} /> Dans mes habitudes</small>
        : <button className="button ghost small" onClick={() => void onCreate(habitInput(c))}>L’ajouter à mes habitudes</button>}
    </div>; })}
    {chosen.length < MAX_HABITS_2027 ? <>
      <p className="muted small">{chosen.length ? 'Encore une, si tu veux. Trois au plus : choisir peu, c’est le but.' : 'Choisis un à trois thèmes, pas plus.'}</p>
      <div className="chip-row">{HABIT_THEMES.filter((t) => !chosen.some((c) => c.theme === t.id)).map((t) => <button key={t.id} className={'chip' + (theme === t.id ? ' on' : '')} aria-pressed={theme === t.id}
        onClick={() => { setTheme(theme === t.id ? '' : t.id); setAction(''); }}>{t.title}</button>)}</div>
      {current && <div className="form-stack">
        <p className="muted small">Une petite action concrète :</p>
        <div className="chip-row">{current.actions.map((a) => <button key={a} className={'chip' + (action === a ? ' on' : '')} aria-pressed={action === a} onClick={() => setAction(a)}>{a}</button>)}</div>
        <label className="planner-field"><span>Ou la mienne</span><input value={action} placeholder="Par exemple : 10 minutes de lecture le soir" onChange={(e) => setAction(e.target.value)} /></label>
        <div className="chip-row">{FREQS.map((f) => <button key={f.value} className={'chip' + (freq === f.value ? ' on' : '')} aria-pressed={freq === f.value} onClick={() => setFreq(f.value)}>{f.label}</button>)}</div>
        <button className="button dark" disabled={!action.trim()} onClick={keep}>Garder cette habitude</button>
      </div>}
    </> : <p className="muted small">Tes trois habitudes sont choisies.</p>}
  </div>;
}

import { useState } from 'react';
import { Settings2 } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { iso, occursOn, parseDay, plusDays } from '../lib/day';
import { EVENING_STEPS, eveningSteps } from '../lib/booster';
import { Check22, SectionLabel } from '../ui/kit';

/** Ma transition du soir : quelques gestes courts pour passer du travail au repos. Le repos ne se mérite pas. */
export function EveningRoutine({ date, entries, checks, onCheck, onCreate, onUpdate }: {
  date: string; entries: Entry[]; checks: Record<string, boolean>; onCheck: (next: Record<string, boolean>) => void;
  onCreate: (i: EntryInput) => Promise<void>; onUpdate: (e: Entry, d: Record<string, unknown>) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const steps = eveningSteps(entries);
  const cfg = entries.find((e) => e.kind === 'cap_reglages');
  const save = (list: string[]) => cfg ? void onUpdate(cfg, { ...cfg.data, eveningSteps: list })
    : void onCreate({ module: 'quotidien', kind: 'cap_reglages', title: 'Mon cap du jour', entry_date: null, data: { eveningSteps: list } });
  const tomorrow = parseDay(iso(plusDays(parseDay(date), 1)));
  const agenda = entries.filter((e) => e.module === 'quotidien' && e.kind === 'event' && occursOn(e, tomorrow))
    .sort((a, b) => String(a.data.time ?? '').localeCompare(String(b.data.time ?? '')));
  return <section className="ritual-card evening-routine">
    <div className="shortcut-head"><SectionLabel>Ma transition du soir</SectionLabel>
      <button className="link-btn small" onClick={() => setEditing(!editing)}><Settings2 size={14} /> {editing ? 'Terminé' : 'Choisir'}</button></div>
    {editing ? EVENING_STEPS.map((s) => { const on = steps.includes(s.id);
      return <div key={s.id} className={'sc-row' + (on ? '' : ' off')}><button className={'switch' + (on ? ' on' : '')} role="switch" aria-checked={on} aria-label={s.label}
        onClick={() => save(on ? steps.filter((x) => x !== s.id) : [...steps, s.id])}><span /></button><span className="sc-label">{s.label}</span></div>; })
      : EVENING_STEPS.filter((s) => steps.includes(s.id)).map((s) => <div key={s.id}>
        <div className="planner-item"><Check22 checked={checks[s.id] === true} label={s.label} onChange={(v) => onCheck({ ...checks, [s.id]: v })} /><span>{s.label}</span></div>
        {s.id === 'agenda' && <p className="small muted routine-agenda">{agenda.length ? agenda.map((e) => (e.data.time ? String(e.data.time) + ' · ' : '') + e.title).join(' — ') : 'Rien de prévu demain.'}</p>}
      </div>)}
  </section>;
}

import { useState } from 'react';
import { Activity as Pulse, Bike, Check, Dumbbell, Flower2, Footprints, HeartPulse, Minus, Music2, PersonStanding, Plus, StretchHorizontal, Volleyball, Waves, type LucideIcon } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { todayIso } from '../lib/day';
import { mondayOf, weekDays } from '../lib/planner';
import { ACTIVITIES, clampMinutes, INTENSITIES, sportWeek, type Activity } from '../lib/sportLog';
import { SectionLabel } from '../ui/kit';

const ICONS: Record<Activity, LucideIcon> = { Renforcement: Dumbbell, Cardio: HeartPulse, Pilates: PersonStanding, Yoga: Flower2, Marche: Footprints, Tennis: Volleyball, Padel: Volleyball,
  Étirements: StretchHorizontal, Danse: Music2, Vélo: Bike, Natation: Waves, Autre: Pulse };
const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const TINTS = ['sauge', 'rose', 'lilas', 'or'] as const;
const tintOf = (a: string) => TINTS[Math.max(0, ACTIVITIES.indexOf(a as Activity)) % 4];

/** Ma semaine sport et « Noter une séance » : activité, durée, intensité, note. */
export function SportLog({ entries, onCreate }: { entries: Entry[]; onCreate: (input: EntryInput) => Promise<void> }) {
  const today = todayIso();
  const days = weekDays(mondayOf(today));
  const week = sportWeek(entries, days);
  const active = week.days.filter(Boolean).length;
  const [open, setOpen] = useState(false);
  const [activity, setActivity] = useState<Activity>('Renforcement');
  const [minutes, setMinutes] = useState(30);
  const [intensity, setIntensity] = useState<string>(INTENSITIES[2]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState('');
  const save = async () => {
    setBusy(true);
    try {
      await onCreate({ module: 'sport', kind: 'session', title: activity + ' · ' + minutes + ' min', entry_date: today,
        data: { date: today, discipline: activity, duration: String(minutes), intensity, note: note.trim() } });
      setSaved(activity + ', ' + minutes + ' min : c’est noté.'); setNote(''); setOpen(false);
    } finally { setBusy(false); }
  };
  return <div className="sport-log">
    <section className="soft-card sport-week">
      <div className="sport-week-head"><h3 className="sport-title">Ma semaine</h3><small>{week.count} séance{week.count > 1 ? 's' : ''} · {week.minutes} min</small></div>
      <div className="sport-week-body">
        <div className="sport-ring" role="img" aria-label={active + ' jours actifs sur 7'}>
          <svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" /><circle cx="40" cy="40" r="34" className="fill" strokeDasharray={(active / 7) * 213.6 + ' 213.6'} /></svg>
          <span><strong>{active}/7</strong><small>jours</small></span>
        </div>
        <ul className="sport-week-list">{week.sessions.length ? week.sessions.slice(0, 4).map((x) => { const Icon = ICONS[x.activity as Activity] ?? Pulse; return <li key={x.id}>
          <span className="sport-badge" data-tint={tintOf(x.activity)}><Icon size={13} strokeWidth={1.8} /></span><span>{x.activity}{x.via && <small className="sport-via"> · via {x.via}</small>}</span><small>{x.minutes} min</small><Check size={14} className="sport-ok" /></li>; })
          : <li className="sport-empty">Aucune séance pour l’instant</li>}</ul>
      </div>
      <div className="sport-week-days">{days.map((d, i) => <span key={d} className={(week.days[i] ? 'on ' : '') + (d === today ? 'today' : '')}><small>{LETTERS[i]}</small><i /></span>)}</div>
      {!open && <button className="sport-add" onClick={() => { setOpen(true); setSaved(''); }}><Plus size={15} /> Noter une séance</button>}
      {saved && !open && <p className="sport-saved" role="status"><Check size={14} /> {saved}</p>}
    </section>
    {open && <section className="soft-card sport-form">
      <h3 className="sport-title">Noter une séance</h3>
      <SectionLabel>Type d’activité</SectionLabel>
      <div className="sport-tiles">{ACTIVITIES.map((a) => { const Icon = ICONS[a]; return <button key={a} className={'sport-tile' + (activity === a ? ' on' : '')} aria-pressed={activity === a} onClick={() => setActivity(a)}>
        <span className="sport-badge" data-tint={tintOf(a)}><Icon size={15} strokeWidth={1.8} /></span><span>{a}</span></button>; })}</div>
      <SectionLabel>Durée</SectionLabel>
      <div className="sport-stepper">
        <button className="round-btn" aria-label="Moins 5 minutes" onClick={() => setMinutes(clampMinutes(minutes - 5))}><Minus size={18} /></button>
        <strong>{minutes} <small>min</small></strong>
        <button className="round-btn" aria-label="Plus 5 minutes" onClick={() => setMinutes(clampMinutes(minutes + 5))}><Plus size={18} /></button>
      </div>
      <SectionLabel>Intensité</SectionLabel>
      <div className="sport-intensity">{INTENSITIES.map((x, i) => <button key={x} className={intensity === x ? 'on' : ''} aria-pressed={intensity === x} onClick={() => setIntensity(x)}>
        <span className="sport-bars" aria-hidden="true">{INTENSITIES.map((_, j) => <i key={j} className={j <= i ? 'f' : ''} />)}</span><small>{x}</small></button>)}</div>
      <label className="planner-field"><span>Note (facultatif)</span><textarea rows={2} maxLength={600} value={note} placeholder="Comment ça s’est passé ?" onChange={(e) => setNote(e.target.value)} /></label>
      <div className="button-group"><button className="button dark" disabled={busy} onClick={() => void save()}>{busy ? 'Enregistrement…' : 'Enregistrer la séance'}</button>
        <button className="button ghost" onClick={() => setOpen(false)}>Annuler</button></div>
    </section>}
  </div>;
}

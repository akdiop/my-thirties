import { useState } from 'react';
import { Activity as Pulse, Bike, Check, Dumbbell, Flower2, Footprints, HeartPulse, Minus, Music2, PersonStanding, Plus, StretchHorizontal, Volleyball, Waves, type LucideIcon } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { todayIso } from '../lib/day';
import { mondayOf, weekDays } from '../lib/planner';
import { ACTIVITIES, clampMinutes, INTENSITIES, sportWeek, type Activity } from '../lib/sportLog';

const ICONS: Record<Activity, LucideIcon> = { Renforcement: Dumbbell, Cardio: HeartPulse, Pilates: PersonStanding, Yoga: Flower2, Marche: Footprints, Tennis: Volleyball, Padel: Volleyball,
  Étirements: StretchHorizontal, Danse: Music2, Vélo: Bike, Natation: Waves, Autre: Pulse };
const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** Ma semaine sport et « Noter une séance » : activité, durée, intensité, note. */
export function SportLog({ entries, onCreate }: { entries: Entry[]; onCreate: (input: EntryInput) => Promise<void> }) {
  const today = todayIso();
  const days = weekDays(mondayOf(today));
  const week = sportWeek(entries, days);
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
      <div><p className="ritual-label">Ma semaine</p>
        <p className="sport-week-figures"><strong>{week.count}</strong> séance{week.count > 1 ? 's' : ''} · <strong>{week.minutes}</strong> min</p></div>
      <div className="sport-week-days">{days.map((d, i) => <span key={d} className={(week.days[i] ? 'on ' : '') + (d === today ? 'today' : '')}><small>{LETTERS[i]}</small><i /></span>)}</div>
      {!open && <button className="button dark" onClick={() => { setOpen(true); setSaved(''); }}><Plus size={16} /> Noter une séance</button>}
      {saved && !open && <p className="sport-saved" role="status"><Check size={14} /> {saved}</p>}
    </section>
    {open && <section className="soft-card sport-form">
      <p className="ritual-label">Type d’activité</p>
      <div className="sport-tiles">{ACTIVITIES.map((a) => { const Icon = ICONS[a]; return <button key={a} className={'sport-tile' + (activity === a ? ' on' : '')} aria-pressed={activity === a} onClick={() => setActivity(a)}>
        <Icon size={20} strokeWidth={1.7} /><span>{a}</span></button>; })}</div>
      <p className="ritual-label">Durée</p>
      <div className="sport-stepper">
        <button className="round-btn" aria-label="Moins 5 minutes" onClick={() => setMinutes(clampMinutes(minutes - 5))}><Minus size={18} /></button>
        <strong>{minutes} <small>min</small></strong>
        <button className="round-btn" aria-label="Plus 5 minutes" onClick={() => setMinutes(clampMinutes(minutes + 5))}><Plus size={18} /></button>
      </div>
      <p className="ritual-label">Intensité</p>
      <div className="sport-intensity">{INTENSITIES.map((x, i) => <button key={x} className={intensity === x ? 'on' : ''} aria-pressed={intensity === x} onClick={() => setIntensity(x)}>
        <span className="sport-bars" aria-hidden="true">{INTENSITIES.map((_, j) => <i key={j} className={j <= i ? 'f' : ''} />)}</span><small>{x}</small></button>)}</div>
      <label className="planner-field"><span>Note (facultatif)</span><textarea rows={2} maxLength={600} value={note} placeholder="Comment ça s’est passé ?" onChange={(e) => setNote(e.target.value)} /></label>
      <div className="button-group"><button className="button dark" disabled={busy} onClick={() => void save()}>{busy ? 'Enregistrement…' : 'Enregistrer la séance'}</button>
        <button className="button ghost" onClick={() => setOpen(false)}>Annuler</button></div>
    </section>}
  </div>;
}

import { useState } from 'react';
import { Check } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { todayIso } from '../lib/day';
import { WATER_GOAL, waterOf } from '../lib/moment';
import { DAILY_KIND } from '../lib/rituals';
import { dailyOf, SELFCARE_GUIDE, WELLNESS_ITEMS, wellnessDone, type WellnessId } from '../lib/wellness';
import { Segmented } from '../ui/kit';

type Props = { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onUpdate: (e: Entry, d: Record<string, unknown>) => Promise<void> };

/** Prendre soin de moi : la checklist bien-être du jour et un petit guide de repères. */
export function SelfCare({ entries, onCreate, onUpdate }: Props) {
  const [tab, setTab] = useState<'jour' | 'guide'>('jour');
  return <div className="screen selfcare">
    <header className="tab-head"><h1>Prendre soin de moi</h1><p>Nourrir mon corps, protéger ma paix.</p></header>
    <Segmented label="Prendre soin de moi" value={tab} onChange={setTab} options={[{ value: 'jour', label: 'Aujourd’hui' }, { value: 'guide', label: 'Mon guide' }]} />
    {tab === 'jour' ? <Today entries={entries} onCreate={onCreate} onUpdate={onUpdate} /> : <Guide />}
  </div>;
}

function Today({ entries, onCreate, onUpdate }: Props) {
  const today = todayIso();
  const daily = dailyOf(entries, today);
  const done = wellnessDone(daily);
  const water = waterOf(daily?.data);
  const count = WELLNESS_ITEMS.filter((i) => done[i.id]).length;
  const toggle = (id: WellnessId) => {
    const marks = { ...(daily?.data.wellness ?? {}) as Record<string, boolean> };
    if (marks[id]) delete marks[id]; else marks[id] = true;
    void (daily ? onUpdate(daily, { ...daily.data, wellness: marks })
      : onCreate({ module: 'equilibre', kind: DAILY_KIND, title: 'Mon jour · ' + today, entry_date: today, data: { date: today, wellness: marks } }));
  };
  return <section className="soft-card planner-card">
    <p className="ritual-label">Ma checklist du jour</p>
    <p className="muted small">{count ? count + ' petite' + (count > 1 ? 's' : '') + ' attention' + (count > 1 ? 's' : '') + ' pour moi aujourd’hui.' : 'Je coche ce que j’ai fait, rien de plus.'}</p>
    <ul className="goal-steps">{WELLNESS_ITEMS.map((i) => { const on = done[i.id], auto = i.id === 'eau' && water >= WATER_GOAL;
      return <li key={i.id}><button className={on ? 'on' : ''} aria-pressed={on} disabled={auto} onClick={() => toggle(i.id)}>
        <span className="tick">{on ? <Check size={14} strokeWidth={3} /> : null}</span>
        <span>{i.label}{i.id === 'eau' && <small className="muted"> · {water}/{WATER_GOAL} verres</small>}</span></button></li>; })}</ul>
  </section>;
}

function Guide() {
  return <div className="planner-stack">{SELFCARE_GUIDE.map((s) => <section key={s.title} className="soft-card planner-card">
    <p className="ritual-label">{s.title}</p>
    <ul className="selfcare-lines">{s.lines.map((l) => <li key={l}>{l}</li>)}</ul>
  </section>)}</div>;
}

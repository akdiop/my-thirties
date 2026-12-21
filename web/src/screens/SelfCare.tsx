import { useState } from 'react';
import { Check } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { parseDay, todayIso } from '../lib/day';
import { WATER_GOAL, waterOf } from '../lib/moment';
import { mondayOf, weekDays } from '../lib/planner';
import { DAILY_KIND } from '../lib/rituals';
import { dailyOf, SELFCARE_GUIDE, WELLNESS_GROUPS, WELLNESS_ITEMS, wellnessDone, wellnessWeek, type WellnessId } from '../lib/wellness';
import { Glyph } from '../ui/Glyph';
import { Segmented, SectionLabel, TitleIcon } from '../ui/kit';

type Props = { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onUpdate: (e: Entry, d: Record<string, unknown>) => Promise<void> };

/** Prendre soin de moi : la checklist bien-être du jour et un petit guide de repères. */
export function SelfCare({ entries, onCreate, onUpdate }: Props) {
  const [tab, setTab] = useState<'jour' | 'guide'>('jour');
  return <div className="screen selfcare">
    <header className="tab-head"><h1><TitleIcon text="Prendre soin de moi" />Prendre soin de moi</h1><p>Nourrir mon corps, protéger ma paix.</p></header>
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
  const week = wellnessWeek(entries, weekDays(mondayOf(today)));
  const toggle = (id: WellnessId) => {
    const marks = { ...(daily?.data.wellness ?? {}) as Record<string, boolean> };
    if (marks[id]) delete marks[id]; else marks[id] = true;
    void (daily ? onUpdate(daily, { ...daily.data, wellness: marks })
      : onCreate({ module: 'equilibre', kind: DAILY_KIND, title: 'Mon jour · ' + today, entry_date: today, data: { date: today, wellness: marks } }));
  };
  return <div className="planner-stack">
    <section className="soft-card selfcare-summary">
      <Ring value={count / WELLNESS_ITEMS.length} label={count + '/' + WELLNESS_ITEMS.length} />
      <div><SectionLabel>Ma checklist du jour</SectionLabel>
        <p className="muted small">{count ? count + ' petite' + (count > 1 ? 's' : '') + ' attention' + (count > 1 ? 's' : '') + ' pour moi aujourd’hui.' : 'Je coche ce que j’ai fait, rien de plus.'}</p></div>
    </section>
    {WELLNESS_GROUPS.map((g) => <section key={g.id} className="soft-card planner-card">
      <div className="selfcare-group-head"><SectionLabel>{g.title}</SectionLabel>
        <div className="selfcare-days" aria-hidden="true">{week.map((w) => <span key={w.day} className={w.day === today ? 'today' : ''}>{DAY_LETTERS[parseDay(w.day).getDay()]}</span>)}</div></div>
      {WELLNESS_ITEMS.filter((i) => i.group === g.id).map((i) => { const on = done[i.id], auto = i.id === 'eau' && water >= WATER_GOAL;
        return <div key={i.id} className={'selfcare-row' + (on ? ' on' : '')}>
          <button className="selfcare-toggle" aria-pressed={on} disabled={auto} onClick={() => toggle(i.id)}>
            <Glyph name={i.icon} tint={g.tint} size={16} badge={32} />
            <span>{i.label}{i.id === 'eau' && <small className="muted">{water}/{WATER_GOAL} verres</small>}</span>
            <span className="tick">{on ? <Check size={14} strokeWidth={3} /> : null}</span>
          </button>
          <div className="selfcare-days dots" aria-label={week.filter((w) => w.done[i.id]).length + ' jour(s) cette semaine'}>
            {week.map((w) => <span key={w.day} className={(w.done[i.id] ? 'on ' : '') + (w.day === today ? 'today' : '') + (w.day > today ? ' later' : '')} />)}</div>
        </div>; })}
    </section>)}
  </div>;
}

const DAY_LETTERS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

/** Anneau doux : la part de la checklist cochée aujourd'hui. */
function Ring({ value, label }: { value: number; label: string }) {
  const r = 30, c = 2 * Math.PI * r;
  return <svg className="selfcare-ring" width="76" height="76" viewBox="0 0 76 76" role="img" aria-label={label + ' aujourd’hui'}>
    <circle cx="38" cy="38" r={r} fill="none" stroke="#EADCD2" strokeWidth="7" />
    <circle cx="38" cy="38" r={r} fill="none" stroke="#816552" strokeWidth="7" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, value))} transform="rotate(-90 38 38)" />
    <text x="38" y="43" textAnchor="middle">{label}</text>
  </svg>;
}

function Guide() {
  return <div className="planner-stack">{SELFCARE_GUIDE.map((s) => <section key={s.title} className="soft-card planner-card">
    <SectionLabel>{s.title}</SectionLabel>
    <ul className="selfcare-lines">{s.lines.map((l) => <li key={l}>{l}</li>)}</ul>
  </section>)}</div>;
}

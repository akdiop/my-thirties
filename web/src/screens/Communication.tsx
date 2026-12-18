import { useState } from 'react';
import type { Entry, EntryInput } from '../lib/cloud';
import { todayIso } from '../lib/day';
import { COMMUNICATION_EXERCISES, COMMUNICATION_KIND, COMMUNICATION_SCENES, exerciseOf } from '../lib/booster';
import { Check22, SectionLabel, TitleIcon } from '../ui/kit';

type Props = { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onUpdate: (e: Entry, d: Record<string, unknown>) => Promise<void> };

/** Ma communication : un exercice du jour, des repères et des situations pour s'entraîner. Facultatif, sans score. */
export function Communication({ entries, onCreate, onUpdate }: Props) {
  const today = todayIso();
  const ex = exerciseOf(today);
  const log = entries.find((e) => e.kind === COMMUNICATION_KIND);
  const tried = (log?.data.tried ?? {}) as Record<string, string>;
  const setTried = (on: boolean) => {
    const next = { ...tried }; if (on) next[today] = ex.id; else delete next[today];
    return log ? onUpdate(log, { ...log.data, tried: next }) : onCreate({ module: 'equilibre', kind: COMMUNICATION_KIND, title: 'Ma communication', entry_date: null, data: { tried: next } });
  };
  const [picked, setPicked] = useState<Record<string, number>>({});
  return <div className="screen communication">
    <header className="tab-head"><h1><TitleIcon text="Ma communication" />Ma communication</h1><p>Plus posée, plus claire, à mon rythme.</p></header>
    <section className="ritual-card accent"><SectionLabel>L’exercice du jour · {ex.label}</SectionLabel><p>{ex.practice}</p>
      <div className="planner-item"><Check22 checked={Boolean(tried[today])} label="Je l’ai essayé aujourd’hui" onChange={(v) => void setTried(v)} /><span>Je l’ai essayé aujourd’hui</span></div></section>
    <SectionLabel>S’entraîner sur une situation</SectionLabel>
    {COMMUNICATION_SCENES.map((s) => { const p = picked[s.id];
      return <section key={s.id} className="soft-card planner-card"><p>{s.situation}</p>
        {s.options.map((o, i) => <button key={i} className={'scene-option' + (p === i ? ' on' : '')} aria-pressed={p === i} onClick={() => setPicked({ ...picked, [s.id]: i })}>{o.text}</button>)}
        {p !== undefined && <p className="small scene-feedback">{s.options[p]!.feedback}</p>}</section>; })}
    <SectionLabel>Mes repères</SectionLabel>
    {COMMUNICATION_EXERCISES.map((x) => <details key={x.id} className="soft-card recentrage-tool"><summary><strong>{x.label}</strong></summary><p className="small">{x.practice}</p></details>)}
  </div>;
}

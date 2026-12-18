import { useState } from 'react';
import type { Entry, EntryInput } from '../lib/cloud';
import { todayIso } from '../lib/day';
import { PLANNER_YEAR, plannerKey } from '../lib/planner';
import { almostFinished, FEELINGS, KEEP_PROMPTS, LETGO_CHOICES, memoriesOf, NEWYEAR_FROM, NEWYEAR_KIND, NEWYEAR_TO, newYearEntry, WEEK_QUESTIONS, weekQuestionDay, type LetGoChoice } from '../lib/newYear';
import { Habits2027 } from '../features/Habits2027';
import { Segmented } from '../ui/kit';
import { Line, useDoc } from './Planner';

type Save = (e: Entry, d: Record<string, unknown>) => Promise<void>;
type Edit = (id: string, patch: { title: string; data: Record<string, unknown>; entry_date?: string | null }) => Promise<void>;
type Props = { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onUpdate: Save; onEdit: Edit; initialView?: 'rituel' | 'semaine' };

const FIRST_DAYS = [`${NEWYEAR_TO}-01-01`, `${NEWYEAR_TO}-01-02`, `${NEWYEAR_TO}-01-04`];
const dayLabel = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

/** Fermer 2026, ouvrir 2027 : un rituel doux en une fois, ou une question par jour du 25 au 31 décembre. */
export function NewYear({ entries, onCreate, onUpdate, onEdit, initialView }: Props) {
  const [view, setView] = useState<'rituel' | 'semaine'>(initialView ?? 'rituel');
  const entry = newYearEntry(entries);
  const data = entry?.data ?? {};
  const set = (patch: Record<string, unknown>) => entry ? void onUpdate(entry, { ...entry.data, ...patch })
    : void onCreate({ module: 'equilibre', kind: NEWYEAR_KIND, title: 'Fermer ' + NEWYEAR_FROM + ', ouvrir ' + NEWYEAR_TO, entry_date: todayIso(), data: { year: NEWYEAR_FROM, ...patch } });
  return <div className="screen planner newyear">
    <header className="planner-head"><p className="ritual-label">Fin d’année</p><h1>Fermer {NEWYEAR_FROM}, ouvrir {NEWYEAR_TO}</h1>
      <p className="muted">Une quinzaine de minutes, à ton rythme. Chaque étape peut être laissée vide.</p></header>
    <Segmented label="Format" value={view} onChange={setView} options={[{ value: 'rituel', label: 'En une fois' }, { value: 'semaine', label: '7 jours, 7 questions' }]} />
    {view === 'rituel' ? <Ritual entries={entries} data={data} set={set} onCreate={onCreate} onUpdate={onUpdate} onEdit={onEdit} /> : <Week data={data} set={set} />}
  </div>;
}

function Ritual({ entries, data, set, onCreate, onUpdate, onEdit }: { entries: Entry[]; data: Record<string, unknown>; set: (p: Record<string, unknown>) => void; onCreate: Props['onCreate']; onUpdate: Save; onEdit: Edit }) {
  const year = useDoc(entries, 'annee', plannerKey('annee', { year: PLANNER_YEAR }), onCreate, onUpdate);
  const keep = Array.from({ length: 3 }, (_, i) => (Array.isArray(data.keep) && typeof data.keep[i] === 'string' ? data.keep[i] as string : ''));
  const memories = memoriesOf(entries).filter((m) => !keep.includes(m));
  const firstEmpty = keep.findIndex((k) => !k);
  const letgo = (data.letgo ?? {}) as Record<string, LetGoChoice>;
  const projects = almostFinished(entries);
  const feelings = Array.isArray(data.feelings) ? data.feelings as string[] : [];
  const [first, setFirst] = useState(String(data.firstAction ?? ''));
  const [firstDay, setFirstDay] = useState(FIRST_DAYS[0]!);
  const planned = typeof data.firstTaskDay === 'string' ? data.firstTaskDay : '';
  const choose = (e: Entry, c: LetGoChoice) => {
    set({ letgo: { ...letgo, [e.id]: c } });
    if (c === LETGO_CHOICES[0] && e.kind === 'task') void onEdit(e.id, { title: e.title, entry_date: FIRST_DAYS[2], data: { ...e.data, date: FIRST_DAYS[2] } });
  };
  const plan = async () => {
    const t = first.trim(); if (!t) return;
    await onCreate({ module: 'quotidien', kind: 'task', title: t.slice(0, 120), entry_date: firstDay, data: { date: firstDay, priority: 'Haute' } });
    set({ firstAction: t, firstTaskDay: firstDay });
  };
  return <div className="planner-stack">
    <section className="soft-card planner-card"><p className="ritual-label">1 · Ce que je garde de {NEWYEAR_FROM}</p>
      <p className="muted small">Trois moments dont je suis contente.</p>
      {keep.map((k, i) => <Line key={i} label={'Moment ' + (i + 1)} value={k} placeholder="Ce moment, en une phrase" onSave={(v) => set({ keep: keep.map((x, j) => (j === i ? v : x)) })} />)}
      {firstEmpty >= 0 && <>
        <p className="muted small">{memories.length ? 'Dans ce que tu as écrit cette année :' : 'Des pistes si rien ne vient :'}</p>
        <div className="chip-row">{memories.length ? memories.slice(0, 8).map((m) => <button key={m} className="chip" onClick={() => set({ keep: keep.map((x, j) => (j === firstEmpty ? m : x)) })}>{m}</button>)
          : KEEP_PROMPTS.map((m) => <span key={m} className="chip static">{m}</span>)}</div>
      </>}
    </section>
    <section className="soft-card planner-card"><p className="ritual-label">2 · Ce que je termine ou laisse partir</p>
      {projects.length ? projects.map((e) => <div key={e.id} className="newyear-project"><strong>{e.title}</strong>
        <div className="chip-row">{LETGO_CHOICES.map((c) => <button key={c} className={'chip' + (letgo[e.id] === c ? ' on' : '')} aria-pressed={letgo[e.id] === c} onClick={() => choose(e, c)}>{c}</button>)}</div>
        {letgo[e.id] === LETGO_CHOICES[0] && e.kind === 'task' && <small className="muted">La tâche passe au {dayLabel(FIRST_DAYS[2]!)}.</small>}
      </div>) : <p className="muted small">Rien de presque fini dans l’app. Pense à ce qui traîne dans ta tête :</p>}
      <Line label="Ce que je laisse partir, sans regret" rows={2} value={String(data.letgoFree ?? '')} onSave={(letgoFree) => set({ letgoFree })} />
    </section>
    <section className="soft-card planner-card"><p className="ritual-label">3 · Ce que j’ai appris sur moi</p>
      <Line label="En une phrase" value={String(data.learned ?? '')} placeholder="Cette année, j’ai compris que…" onSave={(learned) => set({ learned })} />
    </section>
    <section className="soft-card planner-card"><p className="ritual-label">4 · Pour clore l’année</p>
      <Line label="Une gratitude ou une invocation, avec mes mots" rows={3} value={String(data.closing ?? '')} onSave={(closing) => set({ closing })} />
    </section>
    <section className="soft-card planner-card"><p className="ritual-label">5 · Mon mot de {NEWYEAR_TO}</p>
      <Line label="Il s’affiche aussi dans mon planner" value={String(year.data.word ?? '')} placeholder="Un mot qui donne le ton" onSave={(word) => year.set({ word })} />
    </section>
    <section className="soft-card planner-card"><p className="ritual-label">6 · Comment je veux me sentir en {NEWYEAR_TO}</p>
      <p className="muted small">Trois mots au plus.</p>
      <div className="chip-row">{FEELINGS.map((f) => { const on = feelings.includes(f); return <button key={f} className={'chip' + (on ? ' on' : '')} aria-pressed={on}
        disabled={!on && feelings.length >= 3} onClick={() => set({ feelings: on ? feelings.filter((x) => x !== f) : [...feelings, f] })}>{f}</button>; })}</div>
      <Line label="Ou les miens" value={String(data.feelingsFree ?? '')} onSave={(feelingsFree) => set({ feelingsFree })} />
    </section>
    <section className="soft-card planner-card"><p className="ritual-label">7 · Ma toute première petite action</p>
      {planned ? <p className="small">« {String(data.firstAction)} » est dans mes tâches du {dayLabel(planned)}.</p> : <>
        <label className="planner-field"><span>Une action concrète, faisable en moins de 30 minutes</span><input value={first} onChange={(e) => setFirst(e.target.value)} placeholder="Par exemple : ranger mon bureau" /></label>
        <div className="chip-row">{FIRST_DAYS.map((d) => <button key={d} className={'chip' + (firstDay === d ? ' on' : '')} aria-pressed={firstDay === d} onClick={() => setFirstDay(d)}>{dayLabel(d)}</button>)}</div>
        <button className="button dark" disabled={!first.trim()} onClick={() => void plan()}>Ajouter à mes tâches</button>
      </>}
    </section>
    <section className="soft-card planner-card"><p className="ritual-label">8 · Mes habitudes pour {NEWYEAR_TO}</p>
      <p className="muted small">Elles s’affichent aussi dans mon planner.</p>
      <Habits2027 entries={entries} doc={year} onCreate={onCreate} />
    </section>
  </div>;
}

function Week({ data, set }: { data: Record<string, unknown>; set: (p: Record<string, unknown>) => void }) {
  const today = todayIso();
  const week = (data.week ?? {}) as Record<string, string>;
  return <div className="planner-stack">
    <p className="muted small">Une question par jour, du 25 au 31 décembre. Le rappel du soir te la propose ; tu peux aussi répondre en avance ou plus tard.</p>
    {WEEK_QUESTIONS.map((q, i) => { const d = weekQuestionDay(i); return <section key={d} className={'soft-card planner-card' + (d === today ? ' newyear-today' : '')}>
      <p className="ritual-label">{dayLabel(d)}{d === today ? ' · aujourd’hui' : ''}</p>
      <Line label={q} rows={3} value={week[d] ?? ''} onSave={(v) => set({ week: { ...week, [d]: v } })} />
    </section>; })}
  </div>;
}

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { iso, isDoneOn, occursOn, parseDay, plusDays, todayIso, toggledData } from '../lib/day';
import { GOAL_KIND, goalProgress } from '../lib/growth';
import { fmt, mainCurrency, monthReport } from '../lib/money';
import { MONTH_NAMES, MONTH_PAUSES, MONTH_QUOTES, PLANNER_DOMAINS, PLANNER_KIND, PLANNER_YEAR, QUARTER_QUESTIONS, SELFCARE_IDEAS, mondayOf, plannerDate, plannerEntry, plannerKey, plannerMonth, quarterOf, startMonth, textList, weekDays, type PlannerScope } from '../lib/planner';
import { Habits2027 } from '../features/Habits2027';
import { IntentionSky, type Drawn } from '../features/IntentionSky';
import { YearMosaic } from '../features/YearMosaic';
import { WeekHabits } from '../features/WeekHabits';
import { WeekSelfcare } from '../features/WeekSelfcare';
import { activeHabits, habitCtx } from '../lib/rituals';
import { careDone, careTiles } from '../lib/weekCare';
import { Bar, Check22, Segmented, SectionLabel } from '../ui/kit';

type Save = (e: Entry, d: Record<string, unknown>) => Promise<void>;
type Props = { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onUpdate: Save; onOpenCompass: () => void; onOpenNewYear?: () => void; onOpenBingo?: () => void; initialView?: View };
type View = 'annee' | 'mois' | 'semaine' | 'bilans';
type Doc = { data: Record<string, unknown>; set: (patch: Record<string, unknown>) => void };

/** Une période du planner : lit son entrée et l'enregistre (création au premier ajout). */
export function useDoc(entries: Entry[], scope: PlannerScope, key: string, onCreate: Props['onCreate'], onUpdate: Save): Doc {
  const entry = plannerEntry(entries, key);
  const data = entry?.data ?? {};
  const set = (patch: Record<string, unknown>) => {
    if (entry) void onUpdate(entry, { ...entry.data, ...patch });
    else void onCreate({ module: 'quotidien', kind: PLANNER_KIND, title: 'Planner · ' + key, entry_date: plannerDate(scope, key), data: { scope, key, ...patch } });
  };
  return { data, set };
}

/** Texte enregistré quand on quitte le champ (pas à chaque lettre). */
export function Line({ label, value, onSave, rows = 1, placeholder }: { label: string; value: string; onSave: (v: string) => void; rows?: number; placeholder?: string }) {
  const [v, setV] = useState(value);
  const [last, setLast] = useState(value);
  if (value !== last) { setLast(value); setV(value); }
  const commit = () => { if (v.trim() !== value.trim()) onSave(v.trim()); };
  return <label className="planner-field"><span>{label}</span>
    {rows > 1 ? <textarea rows={rows} value={v} placeholder={placeholder} onChange={(e) => setV(e.target.value)} onBlur={commit} />
      : <input value={v} placeholder={placeholder} onChange={(e) => setV(e.target.value)} onBlur={commit} />}</label>;
}

function Stepper({ label, onPrev, onNext, prevOff, nextOff }: { label: string; onPrev: () => void; onNext: () => void; prevOff?: boolean; nextOff?: boolean }) {
  return <div className="planner-nav">
    <button className="round-btn" onClick={onPrev} disabled={prevOff} aria-label="Période précédente"><ChevronLeft size={18} /></button>
    <strong>{label}</strong>
    <button className="round-btn" onClick={onNext} disabled={nextOff} aria-label="Période suivante"><ChevronRight size={18} /></button>
  </div>;
}

/** Mon planner 2027 : vision de l'année, mois, semaine et bilans trimestriels. */
export function Planner({ entries, onCreate, onUpdate, onOpenCompass, onOpenNewYear, onOpenBingo, initialView }: Props) {
  const today = todayIso();
  const [view, setView] = useState<View>(initialView ?? 'mois');
  const [month, setMonth] = useState(startMonth(today));
  const [monday, setMonday] = useState(mondayOf(today));
  const [quarter, setQuarter] = useState(quarterOf(startMonth(today)));
  return <div className="screen planner">
    <header className="planner-head"><SectionLabel>Mon planner</SectionLabel><h1>{PLANNER_YEAR}</h1><p className="muted">Poser mes intentions, organiser sans m’épuiser, ajuster sans culpabiliser.</p></header>
    <Segmented label="Vue du planner" value={view} onChange={setView} options={[{ value: 'annee', label: 'Année' }, { value: 'mois', label: 'Mois' }, { value: 'semaine', label: 'Semaine' }, { value: 'bilans', label: 'Bilans' }]} />
    {view === 'annee' && <>{onOpenNewYear && <button className="link-btn" onClick={onOpenNewYear}>Fermer 2026, ouvrir 2027 : mon rituel de fin d’année ›</button>}<Year entries={entries} onCreate={onCreate} onUpdate={onUpdate} onOpenCompass={onOpenCompass} onOpenBingo={onOpenBingo} /></>}
    {view === 'mois' && <Month key={month} month={month} setMonth={setMonth} entries={entries} onCreate={onCreate} onUpdate={onUpdate} />}
    {view === 'semaine' && <Week key={monday} monday={monday} setMonday={setMonday} entries={entries} onCreate={onCreate} onUpdate={onUpdate} />}
    {view === 'bilans' && <Quarter key={quarter} quarter={quarter} setQuarter={setQuarter} entries={entries} onCreate={onCreate} onUpdate={onUpdate} />}
  </div>;
}

type Part = { entries: Entry[]; onCreate: Props['onCreate']; onUpdate: Save };

function Year({ entries, onCreate, onUpdate, onOpenCompass, onOpenBingo }: Part & { onOpenCompass: () => void; onOpenBingo?: () => void }) {
  const doc = useDoc(entries, 'annee', plannerKey('annee', { year: PLANNER_YEAR }), onCreate, onUpdate);
  const intents = (doc.data.intentions ?? {}) as Record<string, string>;
  const goals = entries.filter((e) => e.kind === GOAL_KIND && !e.data.archived);
  const drawn = Array.isArray(doc.data.drawn) ? doc.data.drawn as Drawn[] : [];
  const today = todayIso();
  return <div className="planner-stack">
    <section className="ritual-card accent">
      <Line label="Mon mot de l’année" value={String(doc.data.word ?? '')} placeholder="Un mot qui donne le ton" onSave={(word) => doc.set({ word })} />
      <Line label="Ma vision pour 2027" rows={4} value={String(doc.data.vision ?? '')} placeholder="À la fin de l’année, je me vois…" onSave={(vision) => doc.set({ vision })} />
    </section>
    <section className="soft-card planner-card"><SectionLabel>Mes habitudes pour 2027</SectionLabel>
      <Habits2027 entries={entries} doc={doc} onCreate={onCreate} />
    </section>
    <section className="soft-card planner-card"><SectionLabel>Mes intentions par domaine</SectionLabel>
      {PLANNER_DOMAINS.map((d) => <Line key={d} label={d} value={intents[d] ?? ''} placeholder="Une intention, simple et douce" onSave={(v) => doc.set({ intentions: { ...intents, [d]: v } })} />)}
    </section>
    {drawn.length > 0 && <section className="soft-card planner-card"><SectionLabel>Mon ciel d’intentions</SectionLabel>
      <IntentionSky drawn={drawn} onToggle={(i) => doc.set({ drawn: drawn.map((d, j) => (j === i ? { ...d, lived: d.lived ? undefined : today } : d)) })} onRemove={(i) => doc.set({ drawn: drawn.filter((_, j) => j !== i) })} />
    </section>}
    {onOpenBingo && <button className="soft-card planner-card bingo-link" onClick={onOpenBingo}><SectionLabel>Mon bingo {PLANNER_YEAR}</SectionLabel><span className="muted small">25 expériences à vivre cette année ›</span></button>}
    <section className="soft-card planner-card"><SectionLabel>Mon année en couleurs</SectionLabel><YearMosaic entries={entries} year={PLANNER_YEAR} /></section>
    <section className="soft-card planner-card"><SectionLabel>Mes objectifs de Ma boussole</SectionLabel>
      {goals.length ? goals.map((g) => <div key={g.id} className="planner-goal"><span>{g.title}</span><Bar value={goalProgress(g)} /></div>)
        : <p className="muted small">Aucun objectif pour l’instant.</p>}
      <button className="link-btn" onClick={onOpenCompass}>Ouvrir Ma boussole ›</button>
    </section>
  </div>;
}

function Month({ month, setMonth, entries, onCreate, onUpdate }: Part & { month: number; setMonth: (m: number) => void }) {
  const key = plannerMonth(PLANNER_YEAR, month);
  const doc = useDoc(entries, 'mois', key, onCreate, onUpdate);
  const goals = textList(doc.data.goals, 3);
  const care = Array.isArray(doc.data.selfcare) ? (doc.data.selfcare as string[]) : [];
  const cur = mainCurrency(entries), report = monthReport(entries, key, cur);
  const budget = Number(doc.data.budget) || 0;
  const events = entries.filter((e) => e.module === 'quotidien' && e.kind === 'event' && String(e.data.date ?? e.entry_date ?? '').startsWith(key));
  return <div className="planner-stack">
    <Stepper label={MONTH_NAMES[month] + ' ' + PLANNER_YEAR} onPrev={() => setMonth(month - 1)} onNext={() => setMonth(month + 1)} prevOff={month === 0} nextOff={month === 11} />
    <section className="ritual-card accent planner-quote"><SectionLabel>La phrase du mois</SectionLabel><p className="planner-quote-text">« {MONTH_QUOTES[month]} »</p></section>
    <section className="soft-card planner-card">
      <Line label="Mon intention du mois" value={String(doc.data.intention ?? '')} placeholder="Ce mois-ci, je veux…" onSave={(intention) => doc.set({ intention })} />
      <SectionLabel>Mes 3 objectifs du mois</SectionLabel>
      {goals.map((g, i) => <Line key={i} label={'Objectif ' + (i + 1)} value={g} onSave={(v) => doc.set({ goals: goals.map((x, j) => (j === i ? v : x)) })} />)}
    </section>
    <section className="soft-card planner-card"><SectionLabel>Mon budget du mois</SectionLabel>
      <label className="planner-field"><span>Budget prévu ({cur})</span>
        <input type="number" inputMode="numeric" min={0} step={1000} defaultValue={budget || ''} key={budget} onBlur={(e) => { const n = Math.max(0, Number(e.target.value) || 0); if (n !== budget) doc.set({ budget: n }); }} /></label>
      <p className="small">{fmt(report.spent, cur)} dépensés{budget ? ' sur ' + fmt(budget, cur) : ''}</p>
      {budget > 0 && <Bar value={Math.min(1, report.spent / budget)} tone="caramel" />}
    </section>
    <section className="soft-card planner-card"><SectionLabel>Mon selfcare du mois</SectionLabel>
      <div className="chip-row">{SELFCARE_IDEAS.map((c) => { const on = care.includes(c);
        return <button key={c} className={'chip' + (on ? ' on' : '')} aria-pressed={on} onClick={() => doc.set({ selfcare: on ? care.filter((x) => x !== c) : [...care, c] })}>{c}</button>; })}</div>
      <SectionLabel>Mon rituel de pause</SectionLabel><p className="small">{MONTH_PAUSES[month]}</p>
      <div className="planner-item"><Check22 checked={doc.data.pauseDone === true} label="Rituel de pause vécu" onChange={(v) => doc.set({ pauseDone: v })} /><span>Vécu ce mois-ci</span></div>
    </section>
    <section className="soft-card planner-card"><SectionLabel>Mes rendez-vous du mois</SectionLabel>
      {events.length ? events.sort((a, b) => String(a.data.date).localeCompare(String(b.data.date))).slice(0, 12).map((e) =>
        <p key={e.id} className="small">{parseDay(String(e.data.date ?? e.entry_date)).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} · {e.title}</p>)
        : <p className="muted small">Rien de noté pour l’instant.</p>}
    </section>
  </div>;
}

function Week({ monday, setMonday, entries, onCreate, onUpdate }: Part & { monday: string; setMonday: (m: string) => void }) {
  const today = todayIso();
  const doc = useDoc(entries, 'semaine', plannerKey('semaine', { year: PLANNER_YEAR, monday }), onCreate, onUpdate);
  const days = weekDays(monday);
  const prios = textList(doc.data.priorities, 3);
  const year = useDoc(entries, 'annee', plannerKey('annee', { year: PLANNER_YEAR }), onCreate, onUpdate);
  const tiles = careTiles(year.data.careTiles), care = careDone(doc.data.careDone);
  const shift = (n: number) => setMonday(iso(plusDays(parseDay(monday), n * 7)));
  const label = parseDay(days[0]!).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' – ' + parseDay(days[6]!).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  return <div className="planner-stack">
    <Stepper label={label} onPrev={() => shift(-1)} onNext={() => shift(1)} />
    <section className="soft-card planner-card">
      <Line label="Mon focus de la semaine" value={String(doc.data.focus ?? '')} placeholder="Une seule chose qui compte" onSave={(focus) => doc.set({ focus })} />
      {prios.map((p, i) => <Line key={i} label={'Priorité ' + (i + 1)} value={p} onSave={(v) => doc.set({ priorities: prios.map((x, j) => (j === i ? v : x)) })} />)}
      <Line label="Mon moment pour moi" value={String(doc.data.selfcare ?? '')} placeholder="Quand et quoi ?" onSave={(selfcare) => doc.set({ selfcare })} />
    </section>
    <WeekHabits habits={activeHabits(entries)} monday={monday} today={today} onUpdate={onUpdate} ctx={habitCtx(entries)} />
    <WeekSelfcare tiles={tiles} done={care} onTiles={(careTiles) => year.set({ careTiles })} onToggle={(t, on) => doc.set({ careDone: on ? [...care, t] : care.filter((x) => x !== t) })} />
    {days.map((d) => <DayRow key={d} day={d} today={today} entries={entries} onCreate={onCreate} onUpdate={onUpdate} />)}
  </div>;
}

function DayRow({ day, today, entries, onCreate, onUpdate }: Part & { day: string; today: string }) {
  const [text, setText] = useState('');
  const date = parseDay(day);
  const items = entries.filter((e) => e.module === 'quotidien' && (e.kind === 'task' || e.kind === 'event') && occursOn(e, date))
    .sort((a, b) => String(a.data.time ?? '99').localeCompare(String(b.data.time ?? '99')));
  const add = () => { const t = text.trim(); if (!t) return; setText(''); void onCreate({ module: 'quotidien', kind: 'task', title: t.slice(0, 120), entry_date: day, data: { date: day, priority: 'Normale' } }); };
  return <section className={'soft-card planner-day' + (day === today ? ' today' : '')}>
    <SectionLabel>{date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric' })}</SectionLabel>
    {items.map((e) => <div key={e.id} className="planner-item">
      {e.kind === 'task' ? <Check22 checked={isDoneOn(e, day)} label={e.title} onChange={(v) => void onUpdate(e, toggledData(e, day, v))} /> : <span className="planner-dot" />}
      <span>{e.data.time ? String(e.data.time) + ' · ' : ''}{e.title}</span></div>)}
    <form className="tq-add" onSubmit={(ev) => { ev.preventDefault(); add(); }}>
      <input value={text} maxLength={120} placeholder="Ajouter une tâche" aria-label={'Ajouter une tâche le ' + day} onChange={(e) => setText(e.target.value)} />
      <button className="tq-plus" type="submit" disabled={!text.trim()} aria-label="Ajouter"><Plus size={18} /></button>
    </form>
  </section>;
}

function Quarter({ quarter, setQuarter, entries, onCreate, onUpdate }: Part & { quarter: number; setQuarter: (q: number) => void }) {
  const doc = useDoc(entries, 'trimestre', plannerKey('trimestre', { year: PLANNER_YEAR, quarter }), onCreate, onUpdate);
  const answers = (doc.data.answers ?? {}) as Record<string, string>;
  return <div className="planner-stack">
    <Stepper label={'Trimestre ' + quarter} onPrev={() => setQuarter(quarter - 1)} onNext={() => setQuarter(quarter + 1)} prevOff={quarter === 1} nextOff={quarter === 4} />
    <p className="muted small">{MONTH_NAMES[(quarter - 1) * 3]} à {MONTH_NAMES[(quarter - 1) * 3 + 2]!.toLowerCase()}. Pour ajuster, pas pour se juger.</p>
    <section className="soft-card planner-card">
      {QUARTER_QUESTIONS.map((q) => <Line key={q.id} label={q.label} rows={3} value={answers[q.id] ?? ''} onSave={(v) => doc.set({ answers: { ...answers, [q.id]: v } })} />)}
    </section>
  </div>;
}

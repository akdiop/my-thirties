import type { Entry } from '../lib/cloud';
import { isDoneOn, todayIso } from '../lib/day';
import { mondayOf, weekDays } from '../lib/planner';
import { activeHabits, habitDone, habitRule } from '../lib/rituals';
import { taskBuckets } from './TaskQuick';

const COLS = [{ id: 'todo', label: 'À faire', dot: '#B3BEA4' }, { id: 'doing', label: 'En cours', dot: '#CDAF82' }, { id: 'done', label: 'Fait', dot: '#58624A' }] as const;
const TAG_DOTS: Record<string, string> = { Maison: '#B4704E', Santé: '#CDAF82', Personnel: '#8D9B7A', Travail: '#58624A' };

/** Accueil · mes tâches du jour en trois colonnes : à faire, en cours, fait. */
export function TaskColumns({ entries, onOpen }: { entries: Entry[]; onOpen: () => void }) {
  const today = todayIso();
  const b = taskBuckets(entries, today);
  const cols = { todo: b.jour.filter((e) => e.data.status !== 'En cours'), doing: b.toutes.filter((e) => e.data.status === 'En cours'), done: b.doneToday };
  return <div className="task-cols">{COLS.map((c) => <div key={c.id} className="task-col">
    <p className="task-col-head"><i style={{ background: c.dot }} />{c.label}<small>{cols[c.id].length}</small></p>
    {cols[c.id].slice(0, 4).map((e) => { const tag = String(e.data.context ?? '');
      return <button key={e.id} className={'task-mini' + (c.id === 'done' ? ' done' : '')} onClick={onOpen}><span>{e.title}</span>
        {tag && <small><i style={{ background: TAG_DOTS[tag] ?? '#8D9B7A' }} />{tag}</small>}</button>; })}
    {!cols[c.id].length && <p className="task-col-empty">—</p>}
  </div>)}</div>;
}

export function weekActivity(entries: Entry[], day: string) {
  const days = weekDays(mondayOf(day));
  const habits = activeHabits(entries);
  const counts = days.map((d) => habits.filter((h) => habitDone(h)[d]).length
    + entries.filter((e) => e.kind === 'session' && e.entry_date === d).length
    + entries.filter((e) => e.kind === 'task' && e.module === 'quotidien' && e.entry_date === d && isDoneOn(e, d)).length);
  const elapsed = days.filter((d) => d <= day).length;
  const expected = habits.reduce((n, h) => { const r = habitRule(h); return n + (r.type === 'daily' ? elapsed : r.type === 'week' ? r.n : 1); }, 0);
  const done = habits.reduce((n, h) => n + days.filter((d) => d <= day && habitDone(h)[d]).length, 0);
  return { days, counts, habitsPct: expected ? Math.min(100, Math.round(100 * done / expected)) : 0, hasHabits: habits.length > 0 };
}

const LETTERS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

/** Accueil · ma semaine en barres et mes habitudes en anneau. */
export function WeekPulse({ entries, onOpenHabits }: { entries: Entry[]; onOpenHabits: () => void }) {
  const today = todayIso();
  const w = weekActivity(entries, today);
  const max = Math.max(1, ...w.counts);
  return <div className="week-pulse">
    <div className="soft-card pulse-card"><p className="pulse-title">Ma semaine</p>
      <div className="pulse-bars">{w.days.map((d, i) => <span key={d} className={d === today ? 'today' : d > today ? 'later' : ''}>
        <b style={{ height: Math.max(6, 100 * w.counts[i]! / max) + '%' }} /><small>{LETTERS[i]}</small></span>)}</div></div>
    <button className="soft-card pulse-card" onClick={onOpenHabits}><p className="pulse-title">Mes habitudes</p>
      <div className="pulse-ring" style={{ ['--p' as string]: w.habitsPct + '%' }}><span>{w.hasHabits ? w.habitsPct + '%' : '—'}</span></div></button>
  </div>;
}

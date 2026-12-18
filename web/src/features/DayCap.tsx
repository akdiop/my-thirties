import { newYearOpen, weekQuestionOf } from '../lib/newYear';
import { useEffect, useState } from 'react';
import { BellRing, CalendarRange, Play, Share2, Timer } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { isDoneOn, priorities, todayIso } from '../lib/day';
import { affirmationOf, DAILY_KIND } from '../lib/rituals';
import { syncPush, type PushState } from '../lib/push';
import { personalizationOn } from '../lib/booster';
import { almostDone, CAP_HINTS, CAP_KIND, CAP_MODES, capMode, EXPERIMENT_CHECKS, EXPERIMENT_DAYS, EXPERIMENT_KIND, EXPERIMENT_REVIEW, experimentDay, experimentOver, type ExperimentDay } from '../lib/startHelper';
import { taskBuckets } from './TaskQuick';
import { StartHelper } from './StartHelper';
import { WeekQuality } from './Mindset';
import { Check22, SectionLabel } from '../ui/kit';

type Save = (e: Entry, d: Record<string, unknown>) => Promise<void>;
type Props = { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onUpdate: Save; onOpenPlanner: () => void; onOpenNewYear: (view: 'rituel' | 'semaine') => void; onOpenFocus: () => void; onOpenNotifications: () => void; onOpenMindset?: () => void };

/** Accueil · « Mon cap du jour » : intention, mode choisi, une priorité, un pas pour commencer, une tâche à clôturer. */
export function DayCap({ entries, onCreate, onUpdate, onOpenPlanner, onOpenNewYear, onOpenFocus, onOpenNotifications, onOpenMindset }: Props) {
  const today = todayIso();
  const [push, setPush] = useState<PushState>('unknown');
  const [helping, setHelping] = useState<Entry | null>(null);
  const [shared, setShared] = useState('');
  useEffect(() => { void syncPush().then(setPush); }, []);
  const mode = capMode(entries);
  const cfg = entries.find((e) => e.kind === CAP_KIND);
  const setMode = (m: string) => cfg ? void onUpdate(cfg, { ...cfg.data, mode: m }) : void onCreate({ module: 'quotidien', kind: CAP_KIND, title: 'Mon cap du jour', entry_date: null, data: { mode: m } });
  const daily = entries.find((e) => e.kind === DAILY_KIND && e.entry_date === today);
  const own = typeof daily?.data.intention === 'string' ? daily.data.intention.trim() : '';
  const intention = own || affirmationOf(today);
  const tasks = entries.filter((e) => e.module === 'quotidien' && e.kind === 'task');
  const b = taskBuckets(tasks, today);
  const priority = priorities(tasks, today).find((e) => !isDoneOn(e, today));
  const toStart = b.jour.find((e) => e !== priority && !almostDone(e) && e.data.status !== 'En cours') ?? (priority && !almostDone(priority) ? priority : undefined);
  const toFinish = b.toutes.find(almostDone);
  const share = async () => {
    const text = 'Mon intention du jour : « ' + intention + ' »';
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); setShared('Copiée.'); }
    } catch { /* partage annulé */ }
  };
  return <section className="soft-card day-cap" aria-label="Mon cap du jour">
    {push === 'off' && <button className="cap-alert" onClick={onOpenNotifications}><BellRing size={16} /> Tes rappels sont coupés sur cet appareil. Les réactiver ›</button>}
    <SectionLabel>{own ? 'Mon intention du jour' : 'Intention du jour'}</SectionLabel>
    <p className="cap-intention">« {intention} »</p>
    <div className="cap-share"><button className="button ghost small" onClick={() => void share()}><Share2 size={14} /> Partager mon intention</button>{shared && <small className="muted">{shared}</small>}</div>
    <WeekQuality entries={entries} onOpen={onOpenMindset} />
    <div className="chip-row" role="group" aria-label="Mon mode du jour">{CAP_MODES.map((m) => <button key={m} className={'chip' + (mode === m ? ' on' : '')} aria-pressed={mode === m} onClick={() => setMode(m)}>{m}</button>)}</div>
    <p className="muted small">{CAP_HINTS[mode]}</p>
    {personalizationOn(entries) && ['Épuisée', 'Fatiguée'].includes(String(daily?.data.mood ?? '')) && <p className="small cap-rest">Tu peux réduire tes engagements facultatifs aujourd’hui et reprendre quand tu auras l’énergie.</p>}
    {priority && <div className="cap-row"><span className="cap-k">Ma priorité</span><strong>{priority.title}</strong></div>}
    {toStart && <div className="cap-row"><span className="cap-k">Pour commencer</span><strong>{toStart.title}</strong>
      <button className="button ghost small" onClick={() => setHelping(toStart)}><Play size={14} /> Je n’arrive pas à commencer</button></div>}
    {mode !== 'Essentiel' && toFinish && <div className="cap-row"><span className="cap-k">À clôturer</span><strong>{toFinish.title}</strong>
      {typeof toFinish.data.lastStep === 'string' && toFinish.data.lastStep && <small className="muted">Reste : {toFinish.data.lastStep}</small>}</div>}
    {!priority && !toStart && <p className="muted small">Aucune tâche aujourd’hui. Note un engagement dès qu’il arrive, même en une ligne.</p>}
    {mode === 'Concentration' && <button className="button ghost small" onClick={onOpenFocus}><Timer size={14} /> Lancer un bloc de concentration</button>}
    {mode === 'Équilibre' && <p className="small cap-rest">Pense à une vraie pause aujourd’hui : marcher, respirer, ou ne rien faire.</p>}
    <Experiment entries={entries} today={today} onCreate={onCreate} onUpdate={onUpdate} />
    {newYearOpen(today) && <div className="cap-row newyear-cap"><span className="cap-k">Préparer 2027</span>
      {weekQuestionOf(today) ? <><strong>{weekQuestionOf(today)!.text}</strong><button className="button ghost small" onClick={() => onOpenNewYear('semaine')}>Répondre</button></>
        : <><strong>Fermer 2026, ouvrir 2027</strong><button className="button ghost small" onClick={() => onOpenNewYear('rituel')}>Mon rituel doux</button></>}</div>}
    <button className="link-btn" onClick={onOpenPlanner}><CalendarRange size={14} /> Mon planner 2027 ›</button>
    {helping && <StartHelper task={helping} onClose={() => setHelping(null)} onStarted={() => { if (!helping.data.status || helping.data.status === 'À commencer') void onUpdate(helping, { ...helping.data, status: 'En cours' }); }} />}
  </section>;
}

function Experiment({ entries, today, onCreate, onUpdate }: { entries: Entry[]; today: string; onCreate: Props['onCreate']; onUpdate: Save }) {
  const exp = entries.find((e) => e.kind === EXPERIMENT_KIND && !e.data.closed);
  const [review, setReview] = useState<Record<string, string>>({});
  if (!exp) return <button className="link-btn" onClick={() => void onCreate({ module: 'quotidien', kind: EXPERIMENT_KIND, title: 'Mon expérience de 14 jours', entry_date: today, data: { start: today, days: {} } })}>
    Tester 14 jours : 3 repères par jour, sans série ni pénalité ›</button>;
  const start = String(exp.data.start ?? exp.entry_date ?? today);
  const days = (exp.data.days ?? {}) as Record<string, ExperimentDay>;
  const n = experimentDay(start, today);
  const mine = days[today] ?? {};
  const set = (patch: ExperimentDay) => void onUpdate(exp, { ...exp.data, days: { ...days, [today]: { ...mine, ...patch } } });
  if (experimentOver(start, today)) return <div className="cap-exp"><SectionLabel>Bilan de mes 14 jours</SectionLabel>
    {EXPERIMENT_REVIEW.map((q) => <label key={q.id} className="planner-field"><span>{q.label}</span>
      <textarea rows={2} value={review[q.id] ?? String((exp.data.review as Record<string, string> | undefined)?.[q.id] ?? '')} onChange={(e) => setReview({ ...review, [q.id]: e.target.value })} /></label>)}
    <button className="button primary small" onClick={() => void onUpdate(exp, { ...exp.data, review: { ...(exp.data.review as object | undefined), ...review }, closed: true })}>Enregistrer mon bilan</button></div>;
  if (!n) return null;
  return <div className="cap-exp"><SectionLabel>Mon expérience · jour {n} sur {EXPERIMENT_DAYS}</SectionLabel>
    {EXPERIMENT_CHECKS.map((c) => <div key={c.id} className="planner-item"><Check22 checked={mine[c.id] === true} label={c.label} onChange={(v) => set({ [c.id]: v })} /><span>{c.label}</span></div>)}
    <label className="planner-field"><span>Un obstacle aujourd’hui ? (facultatif)</span>
      <input defaultValue={mine.obstacle ?? ''} key={today} onBlur={(e) => { if (e.target.value.trim() !== (mine.obstacle ?? '')) set({ obstacle: e.target.value.trim() }); }} /></label>
  </div>;
}

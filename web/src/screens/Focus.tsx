import { useEffect, useRef, useState } from 'react';
import type { Entry, EntryInput } from '../lib/cloud';
import { addDays, isoOf, weekStartOf } from '../lib/rituals';
import { bell, unlockSound } from '../lib/sound';
import { SectionLabel, TitleIcon } from '../ui/kit';

export const FOCUS_KIND = 'focus';
const DURATIONS = [5, 15, 25, 45];
const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const LONG = 50;
type Outcome = 'Oui' | 'En partie' | 'Pas encore';

/** Focus : un objectif, un résultat suffisant, une durée, puis une pause. Quitter l'app ne fait rien perdre. */
export function Focus({ entries, onCreate, onUpdate }: { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onUpdate?: (e: Entry, d: Record<string, unknown>) => Promise<void> }) {
  const [minutes, setMinutes] = useState(25);
  const [custom, setCustom] = useState(false);
  const [label, setLabel] = useState('');
  const [enough, setEnough] = useState('');
  const [obligation, setObligation] = useState('');
  const [taskId, setTaskId] = useState('');
  const [startAt, setStartAt] = useState<number | null>(null);
  const [extra, setExtra] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [ended, setEnded] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<Outcome | ''>('');
  const [resume, setResume] = useState('');
  const [saved, setSaved] = useState(false);
  const rang = useRef(false);
  const total = (minutes + extra) * 60000;
  const running = startAt !== null && ended === null;
  const elapsed = startAt ? (ended ?? now) - startAt : 0;
  const progress = startAt ? Math.min(1, elapsed / total) : 0;
  const today = isoOf(new Date());
  const tasks = entries.filter((e) => e.module === 'quotidien' && e.kind === 'task' && e.data.completed !== true && String(e.data.date ?? e.entry_date ?? '') <= today).slice(0, 12);
  const sessions = entries.filter((e) => e.kind === FOCUS_KIND);
  const last = [...sessions].sort((a, b) => String(b.created_at ?? '').localeCompare(String(a.created_at ?? '')))[0];
  const lastResume = typeof last?.data.resume === 'string' ? last.data.resume : '';

  useEffect(() => { if (!running) return; const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, [running]);
  useEffect(() => { if (running && elapsed >= total && !rang.current) { rang.current = true; bell(2); setEnded(startAt! + total); } }, [running, elapsed, total, startAt]);

  const start = () => { unlockSound(); rang.current = false; setSaved(false); setOutcome(''); setResume(''); setExtra(0); setEnded(null); setNow(Date.now()); setStartAt(Date.now()); };
  const stop = () => setEnded(Date.now());
  const more = (m: number) => { rang.current = false; setExtra(extra + m); setEnded(null); setNow(Date.now()); };
  const save = async () => {
    if (!startAt || saved) return;
    setSaved(true);
    const done = Math.max(1, Math.round(elapsed / 60000));
    await onCreate({ module: 'quotidien', kind: FOCUS_KIND, title: label.trim() || 'Séance focus', entry_date: today,
      data: { date: today, minutes: done, planned: minutes, completed: outcome === 'Oui', outcome, label: label.trim(), enough: enough.trim(), obligation: obligation.trim(), resume: resume.trim(), ...(taskId ? { taskId } : {}) } });
    const task = entries.find((e) => e.id === taskId);
    if (task && onUpdate) await onUpdate(task, { ...task.data, actualMinutes: (Number(task.data.actualMinutes) || 0) + done });
  };
  const reset = () => { void save(); setStartAt(null); setEnded(null); };
  const left = Math.max(0, total - elapsed);
  const elapsedMin = Math.floor(elapsed / 60000);

  const week = weekStartOf(today);
  const days = Array.from({ length: 7 }, (_, i) => addDays(week, i));
  const perDay = days.map((d) => sessions.filter((e) => e.entry_date === d).reduce((a, e) => a + (Number(e.data.minutes) || 0), 0));
  const weekTotal = perDay.reduce((a, b) => a + b, 0);
  const max = Math.max(60, ...perDay);

  return <div className="screen focus">
    <header className="tab-head"><h1><TitleIcon text="Focus" />Focus</h1><p>Un objectif, un résultat suffisant, puis une pause.</p></header>
    <div className="focus-stage">
      <Plant progress={progress} />
      {running ? <><p className="focus-time">{String(Math.floor(left / 60000)).padStart(2, '0')}:{String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}</p>
          {label.trim() && <p className="center"><strong>{label.trim()}</strong>{enough.trim() && <><br /><small className="muted">Suffisant : {enough.trim()}</small></>}</p>}
          {elapsedMin >= LONG && <p className="focus-check" role="status">Tu es concentrée depuis {elapsedMin} min. Fatigue, faim, autres engagements ?{obligation.trim() ? ' N’oublie pas : ' + obligation.trim() + '.' : ''}</p>}
          <button className="button ghost wide" onClick={stop}>Arrêter là</button></>
        : startAt !== null ? <div className="form-stack">
          <p className="focus-msg">Session terminée · {Math.max(1, elapsedMin)} min</p>
          {obligation.trim() && <p className="focus-check">À ne pas oublier : {obligation.trim()}</p>}
          <SectionLabel>Objectif atteint ?</SectionLabel>
          <div className="chip-row center">{(['Oui', 'En partie', 'Pas encore'] as const).map((o) => <button key={o} className={'chip' + (outcome === o ? ' on' : '')} aria-pressed={outcome === o} onClick={() => setOutcome(o)}>{o}</button>)}</div>
          <input value={resume} maxLength={140} onChange={(e) => setResume(e.target.value)} placeholder="Mon point de reprise (facultatif)" />
          <p className="small muted center">Une pause de 5 à 10 minutes aide à décompresser : bouger, boire, regarder au loin.</p>
          <div className="button-group center"><button className="button ghost" onClick={() => more(15)}>Continuer 15 min</button>
            <button className="button primary" onClick={reset}>Terminer et faire une pause</button></div>
        </div>
        : <div className="form-stack">
          {lastResume && <p className="focus-check">Reprendre où je m’étais arrêtée : {lastResume}</p>}
          <div className="chip-row center">{DURATIONS.map((m) => <button key={m} className={'chip' + (!custom && minutes === m ? ' on' : '')} onClick={() => { setCustom(false); setMinutes(m); }}>{m} min</button>)}
            <button className={'chip' + (custom ? ' on' : '')} onClick={() => setCustom(true)}>Autre</button></div>
          {custom && <input type="number" inputMode="numeric" min={1} max={240} value={minutes} aria-label="Durée en minutes" onChange={(e) => setMinutes(Math.min(240, Math.max(1, Number(e.target.value) || 1)))} />}
          <input value={label} maxLength={80} onChange={(e) => setLabel(e.target.value)} placeholder="Mon objectif pour cette session" />
          <input value={enough} maxLength={120} onChange={(e) => setEnough(e.target.value)} placeholder="Ce sera suffisant quand… (facultatif)" />
          <input value={obligation} maxLength={120} onChange={(e) => setObligation(e.target.value)} placeholder="Une obligation à ne pas oublier ? (facultatif)" />
          {tasks.length > 0 && <select value={taskId} aria-label="Lier à une tâche" onChange={(e) => { setTaskId(e.target.value); const t = tasks.find((x) => x.id === e.target.value); if (t && !label.trim()) setLabel(t.title); }}>
            <option value="">Lier à une tâche (facultatif)</option>{tasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</select>}
          <button className="button primary wide" onClick={start}>Commencer</button>
        </div>}
    </div>
    <section className="ritual-card">
      <SectionLabel>Cette semaine · {weekTotal} min de concentration</SectionLabel>
      <div className="focus-week">{days.map((d, i) => <div key={d} className="focus-col"><span style={{ height: Math.round(perDay[i]! / max * 100) + '%' }} /><small>{LETTERS[i]}</small></div>)}</div>
    </section>
  </div>;
}

function Plant({ progress }: { progress: number }) {
  const s = 0.25 + progress * 0.75;
  const leaf = '#A7C298', leaf2 = '#CE8D86', stem = '#7C6357';
  return <svg className="plant" viewBox="0 0 200 200" aria-hidden="true">
    <ellipse cx="100" cy="182" rx="62" ry="10" fill="#EFE8E2" />
    <path d="M70 150 h60 l-8 32 h-44 z" fill="#AB9173" />
    <g transform={`translate(100 150) scale(${s})`}>
      <path d="M0 0 C0 -40 2 -70 0 -110" stroke={stem} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M0 -40 C-30 -42 -48 -62 -46 -86 C-22 -84 -4 -66 0 -40 Z" fill={leaf} opacity={progress > 0.15 ? 1 : 0} />
      <path d="M0 -62 C28 -64 46 -82 46 -104 C22 -104 4 -88 0 -62 Z" fill={leaf} opacity={progress > 0.4 ? 1 : 0} />
      <path d="M0 -88 C-20 -92 -32 -108 -30 -126 C-12 -124 -2 -110 0 -88 Z" fill={leaf} opacity={progress > 0.65 ? 1 : 0} />
      <circle cx="0" cy="-116" r="12" fill={leaf2} opacity={progress >= 1 ? 1 : 0} />
    </g>
  </svg>;
}

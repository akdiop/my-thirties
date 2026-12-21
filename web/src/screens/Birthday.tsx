import type { Entry, EntryInput } from '../lib/cloud';
import { birthdayEntry, birthdayInput, nextBirthday, scratchOf, YEAR_QUESTIONS, yearStats } from '../lib/birthday';
import { todayIso } from '../lib/day';
import { PLANNER_YEAR, plannerKey } from '../lib/planner';
import { COUNTDOWN_FROM } from '../features/BirthdayCountdown';
import { ScratchCard } from '../features/ScratchCard';
import { isoOf } from '../lib/rituals';
import { MINDSET } from '../lib/mindsetQualities';
import { readProfile } from '../lib/profile';
import { Glyph } from '../ui/Glyph';
import { SectionLabel } from '../ui/kit';
import { Line, useDoc } from './Planner';

type Props = { entries: Entry[]; profileEntry: Entry | undefined; onCreate: (i: EntryInput) => Promise<void>; onUpdate: (e: Entry, d: Record<string, unknown>) => Promise<void>; onEditProfile: () => void; onOpenBingo: () => void };

/** Mon anniversaire : le bilan de l'année qui se termine, puis la page du jour J. */
export function Birthday({ entries, profileEntry, onCreate, onUpdate, onEditProfile, onOpenBingo }: Props) {
  const { birthDate } = readProfile(profileEntry);
  if (!birthDate) return <div className="screen planner birthday"><header className="planner-head"><h1>Mon anniversaire</h1>
    <p className="muted">Ajoute ta date de naissance dans ton profil pour ouvrir cette page.</p></header>
    <button className="button primary" onClick={onEditProfile}>Compléter mon profil</button></div>;
  const now = new Date();
  const next = nextBirthday(birthDate, now);
  const entry = birthdayEntry(entries, next.age);
  const data = entry?.data ?? {};
  const answers = (data.answers ?? {}) as Record<string, string>;
  const set = (patch: Record<string, unknown>) => entry ? void onUpdate(entry, { ...entry.data, ...patch }) : void onCreate(birthdayInput(next.age, next.date, patch));
  const start = new Date(next.date + 'T12:00:00'); start.setFullYear(start.getFullYear() - 1);
  const stats = yearStats(entries, isoOf(start), isoOf(now));
  const quality = MINDSET.find((q) => q.id === data.quality);
  const intention = typeof data.intention === 'string' ? data.intention : '';
  const today = next.days === 0;
  const year = useDoc(entries, 'annee', plannerKey('annee', { year: PLANNER_YEAR }), onCreate, onUpdate);
  const drawn = Array.isArray(year.data.drawn) ? year.data.drawn as { text: string; domain: string }[] : [];
  const day = todayIso();
  const scratch = (data.scratch ?? {}) as Record<string, 'vue' | 'gardee' | 'laissee'>;
  const status = scratch[day];
  const card = scratchOf(next.age, next.days);
  const mark = (v: 'vue' | 'gardee' | 'laissee') => set({ scratch: { ...scratch, [day]: v } });
  const keep = () => { if (!drawn.some((d) => d.text === card.text)) year.set({ drawn: [...drawn, card] }); mark('gardee'); };
  const dateLabel = new Date(next.date + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  const dayJ = <section className={'soft-card planner-card birthday-day' + (today ? ' today' : '')}>
    <SectionLabel>{today ? 'Mon jour J' : 'Le jour J'}</SectionLabel>
    {today ? <h2 className="birthday-hello">Joyeux anniversaire, {next.age} ans</h2> : <p className="muted small">Cette page s’ouvre en grand le {dateLabel}. Prépare-la à ton rythme.</p>}
    {today && (answers.fiere || answers.emporte) && <div className="birthday-recap">
      {answers.fiere && <p><small className="muted">Ce dont je suis fière</small>{answers.fiere}</p>}
      {answers.emporte && <p><small className="muted">Ce que j’emporte</small>{answers.emporte}</p>}</div>}
    {today && drawn.length > 0 && <div className="birthday-recap"><p><small className="muted">Les intentions que j’emporte en {PLANNER_YEAR}</small>{drawn.map((d) => d.text).join(' · ')}</p></div>}
    <p className="planner-field"><span>Ma qualité pour mes {next.age} ans</span></p>
    <div className="chip-row">{MINDSET.map((q) => <button key={q.id} className={'chip' + (q.id === quality?.id ? ' on' : '')} aria-pressed={q.id === quality?.id} onClick={() => set({ quality: q.id })}>{q.name}</button>)}</div>
    {quality && <p className="birthday-quality">« {quality.phrase} »</p>}
    <Line label={'Mon intention pour mes ' + next.age + ' ans'} value={intention} rows={2} placeholder="Une phrase qui m’accompagnera toute l’année" onSave={(v) => set({ intention: v })} />
  </section>;

  return <div className="screen planner birthday">
    <header className="planner-head"><SectionLabel>Mon anniversaire</SectionLabel><h1>Mes {next.age} ans</h1>
      <p className="muted">{today ? 'C’est aujourd’hui.' : `${dateLabel} · dans ${next.days} jour${next.days > 1 ? 's' : ''}`}</p></header>
    {today && dayJ}
    {next.days <= COUNTDOWN_FROM && <section className="soft-card planner-card birthday-scratch">
      <SectionLabel>Mon intention du jour</SectionLabel>
      <p className="muted small">Une carte par jour jusqu’à mes {next.age} ans. Celles que je garde rejoignent mon année {PLANNER_YEAR}.</p>
      <ScratchCard key={day} text={card.text} domain={card.domain} revealed={!!status} onReveal={() => { if (!status) mark('vue'); }} />
      {status === 'vue' && <div className="chip-row">
        <button className="button primary" onClick={keep}>La garder pour {PLANNER_YEAR}</button>
        <button className="button ghost" onClick={() => mark('laissee')}>Pas pour moi</button></div>}
      {status === 'gardee' && <p className="small">Elle est dans mon planner {PLANNER_YEAR}. Une nouvelle carte demain.</p>}
      {status === 'laissee' && <p className="small muted">Une nouvelle carte demain.</p>}
      {drawn.length > 0 && <p className="muted small">{drawn.length} intention{drawn.length > 1 ? 's' : ''} gardée{drawn.length > 1 ? 's' : ''} pour {PLANNER_YEAR}.</p>}
    </section>}
    <section className="soft-card planner-card">
      <SectionLabel>Bilan de mes {next.age - 1} ans</SectionLabel>
      <div className="birthday-stats">
        {[[stats.habits, 'habitudes cochées', 'leaf'], [stats.sessions, 'séances de sport', 'dumbbell'], [stats.tasks, 'tâches terminées', 'listCheck'], [stats.days, 'journées notées', 'notebook'], [stats.gratitudes, 'gratitudes', 'handHeart']]
          .map(([n, label, icon]) => <span key={String(label)}><Glyph name={String(icon)} tint="sauge" size={18} /><strong>{n}</strong><small>{label}</small></span>)}
      </div>
      <p className="muted small">Depuis ton dernier anniversaire, dans My Thirties.</p>
      {YEAR_QUESTIONS.map((q) => <Line key={q.id} label={q.label} value={answers[q.id] ?? ''} rows={2} onSave={(v) => set({ answers: { ...answers, [q.id]: v } })} />)}
    </section>
    {!today && dayJ}
    <button className="soft-card planner-card bingo-link" onClick={onOpenBingo}><SectionLabel>Le bingo de mes {next.age} ans</SectionLabel><span className="muted small">25 expériences à vivre en {PLANNER_YEAR} ›</span></button>
  </div>;
}


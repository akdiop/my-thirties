import { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, Trash2, Trophy } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { saveLabel, useAutosave } from '../lib/autosave';
import { readProfile } from '../lib/profile';
import { DAILY_KIND, HABIT_KIND, habitDone, isoOf, MOODS, NOTE_KIND } from '../lib/rituals';
import { isDoneOn } from '../lib/day';
import { BASE_NUMBERS, birthNumber, DOMAIN_QUESTIONS, GOAL_KIND, goalHabits, goalProgress, goalSteps, LIFE_DOMAINS, monthKey, VISION_KIND, WHEEL_KIND, wheelScores, type GoalStep, type LifeDomain } from '../lib/growth';
import { moodOn } from './Review';
import { Insights } from '../features/Insights';
import { cloud } from '../lib/cloud';
import { getIntegrationPrefs } from '../lib/integrations';
import { askAssistant, parseSteps } from '../lib/assistant';
import { Sparkles } from 'lucide-react';
import { Bar, RowLink, Segmented, SectionLabel, TitleIcon } from '../ui/kit';
import { Feather } from 'lucide-react';
import { Glyph, type GlyphName } from '../ui/Glyph';
import { MindsetCircle } from '../features/Mindset';
import { AddTomorrow, CoachCard, coachMessage, type Coach } from '../features/EveningCoach';
import { isMuslim } from '../lib/persona';

type Save = (e: Entry, d: Record<string, unknown>) => Promise<void>;
export type Tab = 'vision' | 'objectifs' | 'roue' | 'mindset' | 'retro' | 'coach';

/** Ma boussole : ce qui compte, où je vais, comment je me sens dans chaque domaine, et le chemin parcouru. */
export function Compass({ entries, profileEntry, onCreate, onUpdate, onRemove, onEditProfile, onOpenCarnet, initialTab = 'vision' }: {
  initialTab?: Tab; entries: Entry[]; profileEntry: Entry | undefined; onCreate: (i: EntryInput) => Promise<void>; onUpdate: Save;
  onRemove: (e: Entry) => Promise<void>; onEditProfile: () => void; onOpenCarnet?: () => void;
}) {
  const [tab, setTab] = useState<Tab>(initialTab);
  return <div className="screen compass">
    <header className="tab-head"><h1><TitleIcon text="Ma boussole" />Ma boussole</h1><p>Qui je veux devenir, et le chemin parcouru</p></header>
    <Segmented label="Boussole" value={tab} onChange={setTab} options={[
      { value: 'vision', label: 'Vision' }, { value: 'objectifs', label: 'Objectifs' }, { value: 'roue', label: 'Roue' }, { value: 'mindset', label: 'Mindset' }, { value: 'retro', label: 'Rétro' }, { value: 'coach', label: 'Coach' }]} />
    {tab === 'vision' && onOpenCarnet && <RowLink icon={Feather} title="Mon carnet de vœux" sub="Page du mois, souhaits, signes et chemin parcouru" onClick={onOpenCarnet} />}
    {tab === 'vision' && <Vision entries={entries} profileEntry={profileEntry} onCreate={onCreate} onUpdate={onUpdate} onEditProfile={onEditProfile} />}
    {tab === 'objectifs' && <Goals entries={entries} onCreate={onCreate} onUpdate={onUpdate} onRemove={onRemove} />}
    {tab === 'roue' && <Wheel entries={entries} onCreate={onCreate} onUpdate={onUpdate} />}
    {tab === 'mindset' && <MindsetCircle entries={entries} onCreate={onCreate} onUpdate={onUpdate} />}
    {tab === 'retro' && <Retro entries={entries} />}
    {tab === 'coach' && <CompassCoach entries={entries} profileEntry={profileEntry} onCreate={onCreate} onUpdate={onUpdate} />}
  </div>;
}

/* ---------- 1. Vision ---------- */
const VISION_MORE = [
  { k: 'priorities', label: 'Mes priorités du moment', hint: 'Deux ou trois, pas plus.' },
  { k: 'projects', label: 'Mes projets', hint: 'Ceux que je fais vraiment avancer en ce moment.' },
  { k: 'pleasures', label: 'Ce qui me fait plaisir', hint: 'Les petites et grandes choses qui me ressourcent.' },
  { k: 'relations', label: 'Les relations qui comptent', hint: 'Les personnes que je veux nourrir.' },
  { k: 'goodDay', label: 'Une journée satisfaisante pour moi', hint: 'Ce qu’elle contient, à quoi je la reconnais.' },
] as const;

function Vision({ entries, profileEntry, onCreate, onUpdate, onEditProfile }: { entries: Entry[]; profileEntry: Entry | undefined; onCreate: (i: EntryInput) => Promise<void>; onUpdate: Save; onEditProfile: () => void }) {
  const entry = entries.find((e) => e.kind === VISION_KIND);
  const profile = readProfile(profileEntry);
  const init = (k: string) => String(entry?.data[k] ?? '');
  const [words, setWords] = useState(init('words'));
  const [year1, setYear1] = useState(init('year1'));
  const [year5, setYear5] = useState(init('year5'));
  const [who, setWho] = useState(init('who'));
  const [notList, setNotList] = useState(init('notList'));
  const [lifePath, setLifePath] = useState(init('lifePath'));
  const [lifeNotes, setLifeNotes] = useState(init('lifeNotes'));
  const [people, setPeople] = useState<Person[]>(Array.isArray(entry?.data.people) ? entry!.data.people as Person[] : []);
  const [more, setMore] = useState<Record<string, string>>(() => Object.fromEntries(VISION_MORE.map(({ k }) => [k, init(k)])));
  const [touched, setTouched] = useState(false);
  const t = <A,>(f: (v: A) => void) => (v: A) => { f(v); setTouched(true); };
  const draft = useMemo(() => touched ? { ...more, words, year1, year5, who, notList, lifePath, lifeNotes, people } : null, [touched, more, words, year1, year5, who, notList, lifePath, lifeNotes, people]);
  const state = useAutosave(entry, draft, () => onCreate({ module: 'equilibre', kind: VISION_KIND, title: 'Ma vision', entry_date: null, data: draft! }), onUpdate);
  const goals = entries.filter((e) => e.kind === GOAL_KIND && goalProgress(e) < 1);

  return <div className="compass-body">
    <section className="ritual-card">
      <SectionLabel>Ce qui compte pour moi</SectionLabel>
      {profile.values.length ? <div className="chip-row">{profile.values.map((v) => <span key={v} className="chip on static">{v}</span>)}</div>
        : <p className="muted">Choisis tes valeurs dans ton profil.</p>}
      <button className="link-btn" onClick={onEditProfile}>Modifier mes valeurs</button>
    </section>
    <section className="ritual-card life-path">
      <SectionLabel>Mon chemin de vie</SectionLabel>
      <p className="muted small">Résumé de ce que dit Life Purpose App, modifiable :</p>
      <textarea rows={14} value={lifePath} maxLength={6000} onChange={(e) => t(setLifePath)(e.target.value)} />
      <LifePathCalc people={people} birthDate={profile.birthDate} onChange={(p) => t(setPeople)(p)} />
      <details className="life-notes"><summary>Mes extraits Life Purpose (à coller moi-même)</summary>
        <textarea rows={10} value={lifeNotes} maxLength={40000} placeholder="Colle ici les passages que tu as lus ou débloqués : ils restent privés dans tes données." onChange={(e) => t(setLifeNotes)(e.target.value)} />
      </details>
    </section>
    <Field label="Mes 3 mots pour cette année" hint="Par exemple : sereine, audacieuse, alignée" value={words} onChange={t(setWords)} rows={1} />
    <Field label="Dans 1 an, ma vie ressemble à…" hint="Décris une journée type, ce que tu ressens, ce qui a changé." value={year1} onChange={t(setYear1)} rows={4} />
    <Field label="Dans 5 ans, je suis…" hint="Où tu vis, ce que tu fais, qui t’entoure, ce dont tu es fière." value={year5} onChange={t(setYear5)} rows={4} />
    <Field label="La femme que je deviens" hint="Ses habitudes, sa façon de parler, de prendre soin d’elle." value={who} onChange={t(setWho)} rows={3} />
    <Field label="Ce que je ne veux plus" hint="Ce que tu laisses derrière toi." value={notList} onChange={t(setNotList)} rows={2} />
    {VISION_MORE.map(({ k, label, hint }) => <Field key={k} label={label} hint={hint} value={more[k] ?? ''} onChange={t((v: string) => setMore((m) => ({ ...m, [k]: v })))} rows={2} />)}
    {goals.length > 0 && <section className="ritual-card"><SectionLabel>Mes objectifs en cours</SectionLabel>
      {goals.map((g) => <div key={g.id} className="goal-mini"><span>{g.title}</span><Bar value={goalProgress(g)} tone="caramel" /></div>)}
    </section>}
    <p className="save-state" aria-live="polite">{saveLabel(state) || 'Tout s’enregistre automatiquement.'}</p>
  </div>;
}

type Person = { name: string; date: string };

/** Calcul du nombre de naissance pour moi et mes proches, avec les intitulés des chiffres. */
function LifePathCalc({ people, birthDate, onChange }: { people: Person[]; birthDate: string; onChange: (p: Person[]) => void }) {
  const [name, setName] = useState(''), [date, setDate] = useState('');
  const all: Person[] = [...(birthDate ? [{ name: 'Moi', date: birthDate }] : []), ...people];
  const preview = birthNumber(date);
  return <div className="life-calc">
    <SectionLabel>Calculer un chemin de vie</SectionLabel>
    {all.map((p, i) => { const n = birthNumber(p.date); const digits = [...new Set(n.replace('/', '').split(''))];
      return <div key={p.name + p.date} className="life-row">
        <div><strong>{p.name}</strong><small className="muted"> · {new Date(p.date + 'T12:00:00').toLocaleDateString('fr-FR')}</small></div>
        <div className="life-num">{n}</div>
        <small className="muted">{digits.map((d) => d + ' : ' + BASE_NUMBERS[d]).join(' · ')}</small>
        {i > 0 && <button className="link-btn small" onClick={() => onChange(people.filter((x) => x !== p))}>Retirer</button>}
      </div>; })}
    <div className="two-inputs">
      <input value={name} maxLength={40} placeholder="Prénom" onChange={(e) => setName(e.target.value)} />
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
    </div>
    {preview && <p className="muted">Résultat : <strong>{preview}</strong></p>}
    <button className="button secondary" disabled={!name.trim() || !preview} onClick={() => { onChange([...people, { name: name.trim(), date }]); setName(''); setDate(''); }}>Ajouter ce proche</button>
  </div>;
}

function Field({ label, hint, value, onChange, rows }: { label: string; hint: string; value: string; onChange: (v: string) => void; rows: number }) {
  return <label className="compass-field"><span>{label}</span>
    {rows === 1 ? <input value={value} maxLength={120} placeholder={hint} onChange={(e) => onChange(e.target.value)} />
      : <textarea rows={rows} value={value} maxLength={2000} placeholder={hint} onChange={(e) => onChange(e.target.value)} />}
  </label>;
}

/* ---------- 2. Objectifs à jalons ---------- */
const uid = () => Math.random().toString(36).slice(2, 10);

function Goals({ entries, onCreate, onUpdate, onRemove }: { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onUpdate: Save; onRemove: (e: Entry) => Promise<void> }) {
  const goals = entries.filter((e) => e.kind === GOAL_KIND);
  const habits = entries.filter((e) => e.kind === HABIT_KIND);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState(''), [domain, setDomain] = useState<string>(LIFE_DOMAINS[0]), [why, setWhy] = useState(''), [deadline, setDeadline] = useState('');
  const [steps, setSteps] = useState('');
  const [busy, setBusy] = useState(false);
  const active = goals.filter((g) => goalProgress(g) < 1 || !goalSteps(g).length);
  const reached = goals.filter((g) => goalSteps(g).length && goalProgress(g) >= 1);

  const create = async () => {
    if (!title.trim()) return;
    setBusy(true);
    try {
      const list: GoalStep[] = steps.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 20).map((text) => ({ id: uid(), text: text.slice(0, 160), done: false }));
      await onCreate({ module: 'equilibre', kind: GOAL_KIND, title: title.trim().slice(0, 170), entry_date: deadline || null, data: { domain, why: why.trim(), deadline, steps: list, habits: [] } });
      setTitle(''); setWhy(''); setDeadline(''); setSteps(''); setCreating(false);
    } finally { setBusy(false); }
  };

  return <div className="compass-body">
    {active.map((g) => <GoalCard key={g.id} goal={g} habits={habits} onUpdate={onUpdate} onRemove={onRemove} />)}
    {!goals.length && !creating && <p className="muted">Un objectif devient concret quand il est découpé en petites étapes. Commence par un seul.</p>}
    {creating ? <section className="ritual-card form-stack">
      <SectionLabel>Nouvel objectif</SectionLabel>
      <label>Mon objectif<input value={title} maxLength={170} onChange={(e) => setTitle(e.target.value)} placeholder="Précis et daté : courir 10 km d’ici juin, épargner 500 000 XOF…" /></label>
      <label>Domaine<select value={domain} onChange={(e) => setDomain(e.target.value)}>{LIFE_DOMAINS.map((d) => <option key={d}>{d}</option>)}</select></label>
      <label>Pourquoi c’est important pour moi<textarea rows={2} value={why} maxLength={500} onChange={(e) => setWhy(e.target.value)} /></label>
      <label>Échéance (facultatif)<input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></label>
      <label>Les étapes (une par ligne)<textarea rows={4} value={steps} onChange={(e) => setSteps(e.target.value)} placeholder={'Courir 3 km sans m’arrêter\nCourir 5 km\nCourir 8 km\nCourir 10 km'} /></label>
      <div className="button-group"><button className="button primary" disabled={busy || !title.trim()} onClick={() => void create()}>Créer l’objectif</button>
        <button className="button ghost" onClick={() => setCreating(false)}>Annuler</button></div>
    </section> : <button className="button secondary wide" onClick={() => setCreating(true)}><Plus size={16} /> Nouvel objectif</button>}
    {reached.length > 0 && <section><h3 className="habit-group">Objectifs atteints</h3>
      {reached.map((g) => <div key={g.id} className="goal-done"><Trophy size={16} /> <span>{g.title}</span></div>)}</section>}
  </div>;
}

function GoalCard({ goal, habits, onUpdate, onRemove }: { goal: Entry; habits: Entry[]; onUpdate: Save; onRemove: (e: Entry) => Promise<void> }) {
  const steps = goalSteps(goal), linked = goalHabits(goal);
  const [text, setText] = useState('');
  const [pickHabits, setPickHabits] = useState(false);
  const [ideas, setIdeas] = useState<string[] | null>(null);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [thinking, setThinking] = useState(false);
  const [aiMsg, setAiMsg] = useState('');
  const save = (patch: Record<string, unknown>) => onUpdate(goal, { ...goal.data, ...patch });
  const propose = async () => {
    setThinking(true); setAiMsg(''); setIdeas(null);
    try {
      const answer = await askAssistant('Découpe cet objectif en 4 à 8 étapes concrètes, courtes et réalisables, dans l’ordre. Réponds uniquement par un tableau JSON de textes (moins de 100 caractères chacun), sans autre texte.\nObjectif : ' + goal.title
        + (goal.data.why ? '\nPourquoi : ' + String(goal.data.why).slice(0, 300) : '') + (goal.data.deadline ? '\nÉchéance : ' + String(goal.data.deadline) : '')
        + (steps.length ? '\nÉtapes déjà prévues (ne pas répéter) : ' + steps.map((x) => x.text).join(' ; ').slice(0, 600) : ''));
      const list = parseSteps(answer).filter((t) => !steps.some((x) => x.text.toLowerCase() === t.toLowerCase()));
      if (!list.length) throw new Error();
      setIdeas(list); setPicked(new Set(list.map((_, i) => i)));
    } catch { setAiMsg('L’assistant n’a pas pu répondre. Réessaie dans un moment.'); }
    finally { setThinking(false); }
  };
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return isoOf(d); });
  const domain = typeof goal.data.domain === 'string' ? goal.data.domain : '';
  const deadline = typeof goal.data.deadline === 'string' && goal.data.deadline ? new Date(goal.data.deadline + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  return <article className="goal-card">
    <div className="goal-head"><div><span className="pill">{domain}</span><h3>{goal.title}</h3>{deadline && <small className="muted">Avant le {deadline}</small>}</div>
      <button className="icon-btn" aria-label={'Supprimer ' + goal.title} onClick={() => void onRemove(goal)}><Trash2 size={16} /></button></div>
    {typeof goal.data.why === 'string' && goal.data.why && <p className="goal-why">« {goal.data.why} »</p>}
    <Bar value={goalProgress(goal)} tone="caramel" />
    <small className="muted">{steps.filter((s) => s.done).length} / {steps.length} étapes</small>
    <ul className="goal-steps">{steps.map((s) => <li key={s.id}>
      <button className={s.done ? 'on' : ''} aria-pressed={s.done} onClick={() => void save({ steps: steps.map((x) => x.id === s.id ? { ...x, done: !x.done } : x) })}>
        <span className="tick">{s.done ? <Check size={14} strokeWidth={3} /> : null}</span><span>{s.text}</span></button>
    </li>)}</ul>
    <div className="chip-other">
      <input value={text} maxLength={160} placeholder="Ajouter une étape" onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && text.trim()) { void save({ steps: [...steps, { id: uid(), text: text.trim(), done: false }] }); setText(''); } }} />
      <button className="button secondary" disabled={!text.trim()} onClick={() => { void save({ steps: [...steps, { id: uid(), text: text.trim(), done: false }] }); setText(''); }}><Plus size={16} /></button>
    </div>
    {getIntegrationPrefs().assistant && !ideas && <button className="link-btn small" disabled={thinking} onClick={() => void propose()}><Sparkles size={14} /> {thinking ? 'L’assistant réfléchit…' : 'Proposer des étapes avec l’assistant'}</button>}
    {aiMsg && <p className="muted small">{aiMsg}</p>}
    {ideas && <div className="ai-steps">
      <SectionLabel>Étapes proposées : garde celles qui te parlent</SectionLabel>
      {ideas.map((t, i) => <label key={i} className="checklist-item"><input type="checkbox" checked={picked.has(i)} onChange={() => setPicked((p) => { const n = new Set(p); if (n.has(i)) n.delete(i); else n.add(i); return n; })} />{t}</label>)}
      <div className="button-group">
        <button className="button primary" disabled={!picked.size} onClick={() => { void save({ steps: [...steps, ...ideas.filter((_, i) => picked.has(i)).map((t) => ({ id: uid(), text: t, done: false }))] }); setIdeas(null); }}>Ajouter {picked.size} étape{picked.size > 1 ? 's' : ''}</button>
        <button className="button ghost" onClick={() => setIdeas(null)}>Annuler</button>
      </div>
    </div>}
    <div className="goal-habits">
      <SectionLabel>Habitudes qui m’y mènent</SectionLabel>
      {linked.length ? linked.map((id) => { const h = habits.find((x) => x.id === id); if (!h) return null; const done = habitDone(h);
        return <div key={id} className="goal-habit"><span>{h.title}</span><small>{week.filter((d) => done[d]).length} / 7 jours</small></div>; })
        : <p className="muted">Aucune habitude liée.</p>}
      <button className="link-btn" onClick={() => setPickHabits(!pickHabits)}>{pickHabits ? 'Fermer' : 'Lier des habitudes'}</button>
      {pickHabits && (habits.length ? <div className="chip-row">{habits.map((h) => <button key={h.id} className={'chip' + (linked.includes(h.id) ? ' on' : '')}
        onClick={() => void save({ habits: linked.includes(h.id) ? linked.filter((x) => x !== h.id) : [...linked, h.id] })}>{h.title}</button>)}</div>
        : <p className="muted">Ajoute d’abord des habitudes dans l’onglet Habitudes.</p>)}
    </div>
  </article>;
}

/* ---------- 3. Roue de la vie ---------- */
function Wheel({ entries, onCreate, onUpdate }: { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onUpdate: Save }) {
  const month = monthKey(isoOf(new Date()));
  const wheels = entries.filter((e) => e.kind === WHEEL_KIND && e.entry_date).sort((a, b) => String(a.entry_date).localeCompare(String(b.entry_date)));
  const current = wheels.find((e) => monthKey(String(e.entry_date)) === month);
  const previous = [...wheels].reverse().find((e) => monthKey(String(e.entry_date)) < month);
  const [scores, setScores] = useState<Partial<Record<LifeDomain, number>>>(wheelScores(current));
  const [touched, setTouched] = useState(false);
  const draft = useMemo(() => touched ? { scores, month } : null, [touched, scores, month]);
  const state = useAutosave(current, draft, () => onCreate({ module: 'equilibre', kind: WHEEL_KIND, title: 'Roue de la vie · ' + month, entry_date: month + '-01', data: draft! }), onUpdate);
  const prev = wheelScores(previous);
  const low = Object.keys(scores).length >= 4 ? [...LIFE_DOMAINS].filter((d) => scores[d] !== undefined).sort((a, b) => (scores[a] ?? 10) - (scores[b] ?? 10)).slice(0, 2) : [];
  const monthLabel = new Date(month + '-15T12:00:00').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  return <div className="compass-body">
    <p className="muted">Une fois par mois, note chaque domaine de ta vie de 1 à 10. Pas de bonne réponse : juste ton ressenti du moment.</p>
    <Radar now={scores} before={prev} />
    <p className="radar-legend"><span className="dot now" /> {monthLabel}{previous && <><span className="dash before" /> mois précédent</>}</p>
    {LIFE_DOMAINS.map((d) => { const v = scores[d] ?? 5; const delta = prev[d] !== undefined && scores[d] !== undefined ? (scores[d]! - prev[d]!) : null;
      return <label key={d} className="wheel-row"><small className="muted">{DOMAIN_QUESTIONS[d]}</small><span><span className="inline-glyph"><Glyph name={DOMAIN_GLYPHS[d]} tint="sauge" size={16} /> {d}</span><strong>{scores[d] ?? '–'}{delta ? <small className={delta > 0 ? 'up' : 'down'}> {delta > 0 ? '+' : ''}{delta}</small> : null}</strong></span>
        <input type="range" min={1} max={10} value={v} onChange={(e) => { setScores({ ...scores, [d]: Number(e.target.value) }); setTouched(true); }} /></label>; })}
    {low.length > 0 && <p className="sleep-insight">Tes domaines les plus bas ce mois-ci : <strong>{low.join(' et ')}</strong>. Choisis-en un seul et crée un petit objectif dans l’onglet Objectifs : précis, mesurable, avec une date.</p>}
    <p className="save-state" aria-live="polite">{saveLabel(state) || 'Tout s’enregistre automatiquement.'}</p>
    {wheels.length > 1 && <section><h3 className="habit-group">Évolution de ma moyenne</h3>
      <div className="wheel-history">{wheels.slice(-6).map((w) => { const s = wheelScores(w); const vals = Object.values(s).filter((n): n is number => typeof n === 'number');
        const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
        return <div key={w.id} className="wheel-col"><span style={{ height: (avg * 10) + '%' }} /><small>{new Date(String(w.entry_date) + 'T12:00:00').toLocaleDateString('fr-FR', { month: 'short' })}</small><b>{avg.toFixed(1)}</b></div>; })}</div></section>}
  </div>;
}

const DOMAIN_GLYPHS: Record<LifeDomain, GlyphName> = { 'Santé': 'leaf', Argent: 'coins', Travail: 'target', Amour: 'heart', 'Famille et amis': 'users', 'Spiritualité': 'moon', 'Épanouissement': 'sprout', Loisirs: 'palette', Contribution: 'handHeart' };
const WHEEL_TINTS = ['#97AA7F', '#D9BCAE', '#D6BF9C'];

/** Roue de la vie en segments : chaque domaine est une part, plus elle est remplie, mieux je me sens dans ce domaine. */
function Radar({ now, before }: { now: Partial<Record<LifeDomain, number>>; before: Partial<Record<LifeDomain, number>> }) {
  const n = LIFE_DOMAINS.length, c = 150, inner = 18, outer = 112, gap = 1.6;
  const at = (r: number, deg: number) => { const a = (deg * Math.PI) / 180; return `${(c + Math.cos(a) * r).toFixed(2)} ${(c + Math.sin(a) * r).toFixed(2)}`; };
  const radius = (v: number) => inner + (outer - inner) * v / 10;
  const wedge = (i: number, r: number) => { const a0 = -90 + (i * 360) / n + gap / 2, a1 = a0 + 360 / n - gap;
    return `M ${at(inner, a0)} L ${at(r, a0)} A ${r} ${r} 0 0 1 ${at(r, a1)} L ${at(inner, a1)} A ${inner} ${inner} 0 0 0 ${at(inner, a0)} Z`; };
  const arc = (i: number, r: number) => { const a0 = -90 + (i * 360) / n + gap / 2, a1 = a0 + 360 / n - gap; return `M ${at(r, a0)} A ${r} ${r} 0 0 1 ${at(r, a1)}`; };
  return <svg className="radar wheel" viewBox="-35 -5 370 310" role="img" aria-label="Roue de la vie">
    {LIFE_DOMAINS.map((d, i) => { const mid = -90 + (i + 0.5) * 360 / n, [lx, ly] = at(outer + 22, mid).split(' ').map(Number);
      return <g key={d}>
        <path d={wedge(i, outer)} fill="#EEEADE" />
        {now[d] !== undefined && <path d={wedge(i, radius(now[d]!))} fill={WHEEL_TINTS[i % WHEEL_TINTS.length]} />}
        {before[d] !== undefined && <path d={arc(i, radius(before[d]!))} fill="none" stroke="#6F6B63" strokeWidth={1.2} strokeDasharray="3 3" />}
        <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontSize="10" fill="#5B5850">{d === 'Famille et amis' ? 'Famille' : d}</text>
      </g>; })}
    <circle cx={c} cy={c} r={inner - 3} fill="#FAF8F2" />
  </svg>;
}

/* ---------- 4. Rétrospective du mois et de l'année ---------- */
function Retro({ entries }: { entries: Entry[] }) {
  const today = isoOf(new Date());
  const [period, setPeriod] = useState<'mois' | 'annee'>('mois');
  const [offset, setOffset] = useState(0);
  const range = useMemo(() => {
    const d = new Date(today + 'T12:00:00');
    if (period === 'mois') { const s = new Date(d.getFullYear(), d.getMonth() + offset, 1, 12); const e = new Date(d.getFullYear(), d.getMonth() + offset + 1, 0, 12);
      return { from: isoOf(s), to: isoOf(e), label: s.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) }; }
    const y = d.getFullYear() + offset; return { from: `${y}-01-01`, to: `${y}-12-31`, label: String(y) };
  }, [period, offset, today]);
  const inRange = (iso?: string | null) => Boolean(iso && iso >= range.from && iso <= range.to);
  const s = useMemo(() => {
    const days: string[] = []; for (let d = new Date(range.from + 'T12:00:00'); isoOf(d) <= range.to && isoOf(d) <= today; d.setDate(d.getDate() + 1)) days.push(isoOf(d));
    const moods = new Map<string, number>(); for (const d of days) { const m = moodOn(entries, d); if (m) moods.set(m, (moods.get(m) ?? 0) + 1); }
    const dailies = entries.filter((e) => e.kind === DAILY_KIND && inRange(e.entry_date));
    const wins = dailies.flatMap((e) => typeof e.data.win === 'string' && e.data.win.trim() ? [{ day: String(e.entry_date), text: e.data.win.trim() }] : []).sort((a, b) => a.day.localeCompare(b.day));
    const grats = dailies.reduce((n, e) => n + (Array.isArray(e.data.gratitudes) ? e.data.gratitudes.filter((g) => String(g).trim()).length : 0), 0);
    const habits = entries.filter((e) => e.kind === HABIT_KIND).map((e) => ({ title: e.title, n: days.filter((d) => habitDone(e)[d]).length })).filter((h) => h.n > 0).sort((a, b) => b.n - a.n);
    const tasks = entries.filter((e) => e.kind === 'task' && inRange(e.entry_date));
    const goalsDone = entries.filter((e) => e.kind === GOAL_KIND && goalSteps(e).length && goalProgress(e) >= 1 && inRange(e.updated_at?.slice(0, 10)));
    const notes = entries.filter((e) => e.kind === NOTE_KIND && inRange(e.entry_date)).length;
    const sport = entries.filter((e) => e.module === 'sport' && e.kind === 'session' && inRange(e.entry_date)).length;
    return { days: days.length, moods, wins, grats, habits, tasks: tasks.length, tasksDone: tasks.filter((e) => isDoneOn(e, String(e.entry_date))).length, goalsDone, notes, sport, journal: dailies.length };
  }, [entries, range, today]);
  const totalMoods = [...s.moods.values()].reduce((a, b) => a + b, 0);
  return <div className="compass-body">
    <Segmented label="Période" value={period} onChange={(p) => { setPeriod(p); setOffset(0); }} options={[{ value: 'mois', label: 'Mois' }, { value: 'annee', label: 'Année' }]} />
    <div className="retro-nav"><button className="icon-btn" aria-label="Précédent" onClick={() => setOffset(offset - 1)}><ChevronLeft size={20} /></button>
      <strong className="cap">{range.label}</strong>
      <button className="icon-btn" aria-label="Suivant" disabled={offset >= 0} onClick={() => setOffset(offset + 1)}><ChevronRight size={20} /></button></div>
    <div className="retro-stats">
      <div><b>{s.journal}</b><small>jours écrits</small></div>
      <div><b>{s.habits.reduce((a, h) => a + h.n, 0)}</b><small>habitudes cochées</small></div>
      <div><b>{s.tasksDone}/{s.tasks}</b><small>tâches faites</small></div>
      <div><b>{s.sport}</b><small>séances de sport</small></div>
      <div><b>{s.grats}</b><small>gratitudes</small></div>
      <div><b>{s.notes}</b><small>notes</small></div>
    </div>
    <section className="ritual-card"><SectionLabel>Mes humeurs</SectionLabel>
      {totalMoods ? <div className="mood-bars">{MOODS.map((m) => { const n = s.moods.get(m.value) ?? 0; return n ? <div key={m.value} className="mood-bar"><span>{m.value}</span><Bar value={n / totalMoods} /><small>{n} j</small></div> : null; })}</div>
        : <p className="muted">Aucune humeur notée sur cette période.</p>}</section>
    {s.habits.length > 0 && <section className="ritual-card"><SectionLabel>Mes habitudes les plus tenues</SectionLabel>
      {s.habits.slice(0, 6).map((h) => <div key={h.title} className="goal-habit"><span>{h.title}</span><small>{h.n} fois</small></div>)}</section>}
    {s.goalsDone.length > 0 && <section className="ritual-card"><SectionLabel>Objectifs atteints</SectionLabel>
      {s.goalsDone.map((g) => <div key={g.id} className="goal-done"><Trophy size={16} /> <span>{g.title}</span></div>)}</section>}
    <RetroAi label={range.label} facts={[
      'Période : ' + range.label,
      'Jours écrits : ' + s.journal + ' ; habitudes cochées : ' + s.habits.reduce((a, h) => a + h.n, 0) + ' ; tâches : ' + s.tasksDone + '/' + s.tasks + ' ; séances de sport : ' + s.sport,
      'Humeurs : ' + [...s.moods].map(([m, n]) => m + ' ' + n + ' j').join(', '),
      'Habitudes les plus tenues : ' + s.habits.slice(0, 5).map((h) => h.title + ' ' + h.n).join(' ; '),
      'Objectifs atteints : ' + s.goalsDone.map((g) => g.title).join(' ; '),
      'Victoires : ' + s.wins.slice(-12).map((w) => w.text.slice(0, 70)).join(' ; '),
    ].join('\n')} />
    <Insights entries={entries} />
    <section className="ritual-card"><SectionLabel>Mes victoires</SectionLabel>
      {s.wins.length ? <ul className="retro-wins">{s.wins.slice(-30).map((w) => <li key={w.day + w.text}><small>{new Date(w.day + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</small> {w.text}</li>)}</ul>
        : <p className="muted">Note ta victoire du jour dans le débriefing du soir : elles apparaîtront ici.</p>}</section>
  </div>;
}

/** Résumé de l'assistant, uniquement à ma demande (comme pour la semaine). */
function RetroAi({ label, facts }: { label: string; facts: string }) {
  const [ai, setAi] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const on = getIntegrationPrefs().assistant;
  const run = async () => {
    if (!cloud) return;
    setBusy(true); setErr('');
    const message = ('Voici mon bilan de ' + label + '. Fais-moi une rétrospective bienveillante en 5 points courts (mes réussites, ce qui a pesé, une tendance, ce que je peux célébrer, une intention simple pour la suite), sans diagnostic.\n' + facts).slice(0, 1190);
    try { const { data, error } = await cloud.functions.invoke('personal-assistant', { body: { message } }); if (error || typeof data?.answer !== 'string') throw new Error(); setAi(data.answer); }
    catch { setErr('Le résumé n’a pas pu être généré.'); } finally { setBusy(false); }
  };
  return <section className="ritual-card ai-card">
    <p className="ritual-label"><Sparkles size={16} /> Résumé de l’assistant</p>
    {ai ? <p className="ai-answer">{ai}</p> : <>
      <p className="muted">À ta demande uniquement : envoie ce bilan à l’assistant pour une rétrospective.{on ? '' : ' Active d’abord l’assistant IA dans Paramètres › Intégrations.'}</p>
      <button className="button soft" disabled={busy || !on} onClick={() => void run()}>{busy ? 'Résumé en cours…' : 'Résumer ' + label}</button></>}
    {err && <p className="error" role="alert">{err}</p>}
  </section>;
}

/* ---------- 5. Coach ---------- */
type Theme = 'point' | 'objectif' | 'roue' | 'semaine' | 'love';
const THEMES: { id: Theme; label: string; ask: string }[] = [
  { id: 'point', label: 'Faire le point', ask: 'Tu es une coach de vie bienveillante et très concrète. Voici ma vision, mes objectifs et ma roue de la vie. Dis-moi en 3 pistes ce qui avance bien, ce qui mérite mon attention, et la prochaine petite action la plus utile.' },
  { id: 'objectif', label: 'Débloquer un objectif', ask: 'Tu es une coach bienveillante et très concrète. Voici un de mes objectifs et où j’en suis. Propose 3 pistes pour avancer : ce qui bloque sans doute, comment contourner l’obstacle, et la toute prochaine action de 15 minutes.' },
  { id: 'roue', label: 'Mes domaines les plus bas', ask: 'Tu es une coach bienveillante et très concrète. Voici ma roue de la vie de ce mois (notes sur 10). Propose 3 petites actions faciles pour remonter mes domaines les plus bas, sans tout bouleverser.' },
  { id: 'love', label: 'Coach love', ask: 'Tu es une coach amoureuse bienveillante, douce et franche, respectueuse de ma foi{FOI} et de mes valeurs. Voici ma situation ou ma question. Aide-moi à y voir clair : 3 pistes concrètes (comment je me sens, ce dont j’ai besoin, ce que je peux faire ou dire), sans juger personne et sans me pousser à aller contre mes valeurs.' },
  { id: 'semaine', label: 'Aligner ma semaine', ask: 'Tu es une coach bienveillante et très concrète. Voici ma vision et mes objectifs. Propose 3 actions précises pour cette semaine qui me rapprochent de la femme que je veux devenir.' },
];
const cut = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

/** Faits envoyés au coach, uniquement ceux utiles au thème choisi. */
export function compassFacts(theme: Theme, entries: Entry[], values: string[], goal?: Entry, situation = ''): string {
  const vision = entries.find((e) => e.kind === VISION_KIND)?.data ?? {};
  const goals = entries.filter((e) => e.kind === GOAL_KIND && goalProgress(e) < 1).slice(0, 6);
  const wheel = wheelScores(entries.filter((e) => e.kind === WHEEL_KIND).sort((a, b) => String(b.entry_date).localeCompare(String(a.entry_date)))[0]);
  const lines: string[] = [];
  if (theme === 'love') {
    if (values.length) lines.push('Mes valeurs : ' + values.join(', '));
    if (wheel.Amour !== undefined) lines.push('Ma note « Amour » ce mois-ci : ' + wheel.Amour + '/10');
    if (situation.trim()) lines.push('Ma situation : ' + cut(situation, 600));
    return lines.join('\n');
  }
  if (theme !== 'objectif' && theme !== 'roue') {
    if (values.length) lines.push('Mes valeurs : ' + values.join(', '));
    if (vision.words) lines.push('Mes 3 mots : ' + cut(vision.words, 80));
    if (vision.year1) lines.push('Dans 1 an : ' + cut(vision.year1, 220));
    if (vision.who) lines.push('La femme que je deviens : ' + cut(vision.who, 180));
    if (vision.notList) lines.push('Ce que je ne veux plus : ' + cut(vision.notList, 120));
    if (goals.length) lines.push('Objectifs : ' + goals.map((g) => cut(g.title, 60) + ' (' + Math.round(goalProgress(g) * 100) + ' %)').join(' ; '));
  }
  if (theme === 'objectif' && goal) {
    const steps = goalSteps(goal);
    lines.push('Objectif : ' + cut(goal.title, 120));
    if (goal.data.why) lines.push('Pourquoi : ' + cut(goal.data.why, 200));
    if (goal.data.deadline) lines.push('Échéance : ' + cut(goal.data.deadline, 10));
    lines.push('Étapes faites : ' + (steps.filter((x) => x.done).map((x) => cut(x.text, 60)).join(' ; ') || 'aucune'));
    lines.push('Étapes restantes : ' + (steps.filter((x) => !x.done).map((x) => cut(x.text, 60)).join(' ; ') || 'aucune'));
  }
  if ((theme === 'roue' || theme === 'point') && Object.keys(wheel).length) lines.push('Roue de la vie : ' + LIFE_DOMAINS.filter((d) => wheel[d] !== undefined).map((d) => d + ' ' + wheel[d]).join(', '));
  return lines.join('\n');
}

function CompassCoach({ entries, profileEntry, onCreate, onUpdate }: { entries: Entry[]; profileEntry: Entry | undefined; onCreate: (i: EntryInput) => Promise<void>; onUpdate: Save }) {
  const [theme, setTheme] = useState<Theme>('point');
  const goals = entries.filter((e) => e.kind === GOAL_KIND && goalProgress(e) < 1);
  const [goalId, setGoalId] = useState(goals[0]?.id ?? '');
  const goal = goals.find((g) => g.id === goalId);
  const [coach, setCoach] = useState<Coach | null>(null);
  const [addedStep, setAddedStep] = useState<Set<string>>(new Set());
  const values = readProfile(profileEntry).values;
  const [situation, setSituation] = useState('');
  const facts = compassFacts(theme, entries, values, goal, situation);
  const t = THEMES.find((x) => x.id === theme)!;
  const ready = theme === 'objectif' ? Boolean(goal) : theme === 'love' ? situation.trim().length > 5 : facts.length > 0;
  const addStep = async (text: string) => {
    if (!goal) return;
    await onUpdate(goal, { ...goal.data, steps: [...goalSteps(goal), { id: crypto.randomUUID(), text: text.slice(0, 160), done: false }] });
    setAddedStep(new Set([...addedStep, text]));
  };
  return <div className="compass-body">
    <p className="muted">Choisis un sujet : ton coach s’appuie sur ta vision, tes objectifs et ta roue de la vie pour te proposer des pistes concrètes.</p>
    <div className="chip-row">{THEMES.map((x) => <button key={x.id} className={'chip' + (theme === x.id ? ' on' : '')} onClick={() => { setTheme(x.id); setCoach(null); }}>{x.label}</button>)}</div>
    {theme === 'objectif' && (goals.length
      ? <label>Quel objectif ?<select value={goalId} onChange={(e) => { setGoalId(e.target.value); setCoach(null); }}>{goals.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}</select></label>
      : <p className="muted small">Crée d’abord un objectif dans l’onglet Objectifs.</p>)}
    {theme === 'love' && <label>Ta situation ou ta question<textarea rows={4} maxLength={600} value={situation} placeholder="Célibataire, en couple, mariée, une rencontre, un doute, une dispute… raconte librement." onChange={(e) => { setSituation(e.target.value); setCoach(null); }} /></label>}
    <CoachCard key={theme + goalId} title={theme === 'love' ? 'Mon coach love' : 'Mon coach · ' + t.label.toLowerCase()} coach={coach} onCoach={setCoach} ready={ready}
      intro="Seules les informations utiles à ce sujet sont envoyées à l’assistant, et seulement quand tu appuies."
      startLabel={ready ? 'Demander des pistes' : theme === 'love' ? 'Écris d’abord ta situation' : theme === 'roue' ? 'Remplis d’abord ta roue' : 'Remplis d’abord ta vision ou un objectif'}
      prompt={() => coachMessage(t.ask.replace('{FOI}', isMuslim() ? ' musulmane' : ''), facts)}
      actions={(p) => <>
        {theme === 'objectif' && goal && <button className="link-btn small" disabled={addedStep.has(p)} onClick={() => void addStep(p)}>{addedStep.has(p) ? <><Check size={14} /> Étape ajoutée</> : <><Plus size={14} /> Ajouter comme étape</>}</button>}
        <AddTomorrow text={p} onCreate={onCreate} />
      </>} />
  </div>;
}

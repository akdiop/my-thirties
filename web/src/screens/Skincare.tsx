import { useState } from 'react';
import { CalendarDays, Check, Droplet, Droplets, Eye, Flower2, Leaf, Moon, PenLine, Pipette, Plus, Sparkle, Sparkles, Sun, Trash2, type LucideIcon } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { todayIso } from '../lib/day';
import { mondayOf, weekDays } from '../lib/planner';
import { addDays } from '../lib/rituals';
import { monthOf, RESTOCK_KIND, restockData, restockLists } from '../lib/restock';
import { doneKey, isDoneSkin, momentsOf, PAO_OPTIONS, routineOf, SKIN_KIND, SKIN_MOMENTS, SKIN_TYPES, skinDay, SKIN_FEELS, skinFeelsOf, SKIN_LOG_KIND, skinLogOf, skinProducts, usedOn, useBy, useBySoon, type SkinMoment } from '../lib/skincare';
import { Segmented, SectionLabel, TitleIcon } from '../ui/kit';
import { SwipeRow } from '../ui/SwipeRow';

type Save = (e: Entry, d: Record<string, unknown>) => Promise<void>;
type Props = { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onUpdate: Save; onRemove: (e: Entry) => Promise<void>; onOpenRestock: () => void };
const short = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

/** Ma skincare : mes produits et mes routines du matin et du soir. */
export function Skincare({ entries, onCreate, onUpdate, onRemove, onOpenRestock }: Props) {
  const today = todayIso();
  const [tab, setTab] = useState<'routine' | 'produits'>(skinProducts(entries).length ? 'routine' : 'produits');
  const [moment, setMoment] = useState<SkinMoment>(new Date().getHours() >= 15 ? 'Soir' : 'Matin');
  return <div className="screen skincare">
    <header className="tab-head"><h1><TitleIcon text="Ma skincare" />Ma skincare</h1><p>Mes produits et mes routines, simplement.</p></header>
    <Segmented label="Skincare" value={tab} onChange={setTab} options={[{ value: 'routine', label: 'Ma routine' }, { value: 'produits', label: 'Mes produits' }]} />
    {tab === 'routine' ? <Routine entries={entries} today={today} moment={moment} setMoment={setMoment} onCreate={onCreate} onUpdate={onUpdate} onAdd={() => setTab('produits')} />
      : <Products entries={entries} today={today} onCreate={onCreate} onUpdate={onUpdate} onRemove={onRemove} onOpenRestock={onOpenRestock} />}
  </div>;
}

const TYPE_ICONS: Record<string, LucideIcon> = { Nettoyant: Droplets, Tonique: Droplet, Sérum: Pipette, 'Contour des yeux': Eye, Crème: Sparkle, Huile: Droplet, SPF: Sun, Masque: Leaf, Exfoliant: Sparkles, Autre: Flower2 };
const TINTS = ['sauge', 'rose', 'or', 'lilas'] as const;
const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
export function SkinBadge({ type }: { type: string }) {
  const Icon = TYPE_ICONS[type] ?? Flower2;
  return <span className="sport-badge" data-tint={TINTS[Math.max(0, SKIN_TYPES.indexOf(type)) % 4]}><Icon size={14} strokeWidth={1.8} /></span>;
}

const longDay = (d: string) => { const t = new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); return t.charAt(0).toUpperCase() + t.slice(1); };

function SkinCheckIn({ entries, today, onCreate, onUpdate }: { entries: Entry[]; today: string; onCreate: Props['onCreate']; onUpdate: Save }) {
  const log = skinLogOf(entries, today);
  const tags = skinFeelsOf(log);
  const [note, setNote] = useState(String(log?.data.note ?? ''));
  const save = (data: Record<string, unknown>) => log ? onUpdate(log, { ...log.data, ...data })
    : onCreate({ module: 'equilibre', kind: SKIN_LOG_KIND, title: 'Ma peau · ' + today, entry_date: today, data: { date: today, tags, note, ...data } });
  const toggle = (t: string) => void save({ tags: tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t] });
  return <section className="soft-card skin-checkin">
    <div className="skin-date"><CalendarDays size={20} strokeWidth={1.6} /><div><small>Check-in du jour</small><strong>{longDay(today)}</strong></div></div>
    <p className="skin-ask">Comment est ma peau aujourd’hui ?</p>
    <div className="skin-feels">{SKIN_FEELS.map((t, i) => <button key={t} data-tint={TINTS[i % 4]} className={tags.includes(t) ? 'on' : ''} aria-pressed={tags.includes(t)} onClick={() => toggle(t)}>{t}</button>)}</div>
    <label className="skin-notes"><span><PenLine size={14} /> Notes</span>
      <textarea rows={2} maxLength={600} value={note} placeholder="Ce que je remarque, ce que je garde…" onChange={(e) => setNote(e.target.value)} onBlur={() => { if (note !== String(log?.data.note ?? '')) void save({ note: note.trim() }); }} /></label>
  </section>;
}

function Routine({ entries, today, moment, setMoment, onCreate, onUpdate, onAdd }: { entries: Entry[]; today: string; moment: SkinMoment; setMoment: (m: SkinMoment) => void; onCreate: Props['onCreate']; onUpdate: Save; onAdd: () => void }) {
  const steps = routineOf(entries, moment);
  const products = skinProducts(entries);
  const week = weekDays(mondayOf(today));
  const fortnight = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13));
  const done = steps.filter((e) => isDoneSkin(e, today, moment)).length;
  const toggle = (e: Entry) => { const d = { ...(e.data.done as Record<string, boolean> ?? {}) }, k = doneKey(today, moment); if (d[k]) delete d[k]; else d[k] = true; void onUpdate(e, { ...e.data, done: d }); };
  return <div className="skin-log">
    <SkinCheckIn entries={entries} today={today} onCreate={onCreate} onUpdate={onUpdate} />
    <section className="soft-card skin-week" aria-label="Ma semaine">
      {week.map((d, i) => { const state = skinDay(entries, d); return <span key={d} className={'skin-day ' + (state === 'fait' ? 'full' : state === 'commencé' ? 'half' : '') + (d === today ? ' today' : '')}>
        <i>{state === 'fait' && <Check size={13} strokeWidth={3} />}</i><small>{LETTERS[i]}</small></span>; })}
    </section>
    <section className="soft-card skin-routine">
      <div className="skin-routine-head"><h3 className="sport-title">Routine du {moment.toLowerCase()}{steps.length ? <small> · {done}/{steps.length}</small> : null}</h3>
        <div className="skin-moments">{SKIN_MOMENTS.map((m) => <button key={m} className={moment === m ? 'on' : ''} aria-pressed={moment === m} onClick={() => setMoment(m)}>{m === 'Matin' ? <Sun size={14} /> : <Moon size={14} />}<span>{m}</span></button>)}</div></div>
      {steps.length ? <ul className="skin-steps">{steps.map((e) => { const on = isDoneSkin(e, today, moment); return <li key={e.id}>
        <button className={on ? 'on' : ''} aria-pressed={on} onClick={() => toggle(e)}><SkinBadge type={String(e.data.type ?? '')} />
          <span className="skin-step-text"><span>{e.title}</span><small>{String(e.data.type ?? '')}</small></span>
          <span className="skin-tick">{on && <Check size={13} strokeWidth={3} />}</span></button></li>; })}</ul>
        : <p className="muted small">Aucun produit pour le {moment.toLowerCase()}. <button className="link-btn small" onClick={onAdd}>Ajouter mes produits</button></p>}
      {steps.length > 0 && done === steps.length && <p className="skin-note"><Leaf size={14} /> Routine du {moment.toLowerCase()} cochée.</p>}
    </section>
    {products.length > 0 && <section className="soft-card skin-patterns">
      <h3 className="sport-title">Mes 14 derniers jours</h3>
      {products.map((e, i) => <div key={e.id} className="skin-pattern"><span>{e.title}</span>
        <span className="skin-dots" data-tint={TINTS[i % 4]} aria-label={usedOn(e, fortnight).filter(Boolean).length + ' jours sur 14'}>{usedOn(e, fortnight).map((on, k) => <i key={k} className={on ? 'on' : ''} />)}</span></div>)}
    </section>}
    {products.length > 0 && <section className="soft-card skin-shelf">
      <div className="skin-routine-head"><h3 className="sport-title">Mon étagère</h3><button className="link-btn small" onClick={onAdd}>{products.length} produit{products.length > 1 ? 's' : ''} ›</button></div>
      <div className="skin-shelf-row">{products.map((e) => <span key={e.id}><SkinBadge type={String(e.data.type ?? '')} /><small>{e.title}</small></span>)}</div>
    </section>}
  </div>;
}

function Products({ entries, today, onCreate, onUpdate, onRemove, onOpenRestock }: { entries: Entry[]; today: string } & Omit<Props, 'entries'>) {
  const products = skinProducts(entries);
  const [title, setTitle] = useState(''), [type, setType] = useState(SKIN_TYPES[0]!), [moments, setMoments] = useState<SkinMoment[]>(['Matin', 'Soir']);
  const [opened, setOpened] = useState(''), [pao, setPao] = useState(12);
  const add = async () => {
    const t = title.trim(); if (!t) return;
    await onCreate({ module: 'equilibre', kind: SKIN_KIND, title: t.slice(0, 120), entry_date: null, data: { type, moments, opened, pao: opened ? pao : '', done: {} } });
    setTitle(''); setOpened('');
  };
  const listed = new Set(restockLists(entries, today).now.concat(restockLists(entries, today).later).map((e) => e.title.toLowerCase()));
  const almostEmpty = async (e: Entry) => {
    if (!listed.has(e.title.toLowerCase())) await onCreate({ module: 'listes', kind: RESTOCK_KIND, title: e.title, entry_date: null, data: restockData('Beauté', monthOf(today)) });
    await onUpdate(e, { ...e.data, low: true });
  };
  return <div className="stack-8">
    {products.length > 0 && <section className="soft-card skin-products"><p className="skin-cap">Mes produits</p>
    {products.map((e, i) => { const u = useBy(e), soon = useBySoon(e, today); return <SwipeRow key={e.id} className="card-swipe" actions={[{ label: 'Supprimer', icon: <Trash2 size={18} />, tone: 'danger', onClick: () => void onRemove(e) }]}>
      <article className="skin-card">
        <div className="skin-prod"><span className="skin-letter" data-tint={TINTS[i % 4]}>{e.title.trim().charAt(0).toUpperCase()}</span>
          <div className="skin-prod-text"><strong>{e.title}</strong><small>{String(e.data.type ?? '')}</small></div>
          {momentsOf(e).length > 0 && <span className="skin-when">{momentsOf(e).join(' · ')}</span>}
          <button className="icon-btn" aria-label={'Supprimer ' + e.title} onClick={() => void onRemove(e)}><Trash2 size={15} /></button></div>
        {u && <small className={soon ? 'skin-soon' : 'muted'}>{u < today ? 'À remplacer depuis le ' : 'À utiliser jusqu’au '}{short(u)}</small>}
        {e.data.low || listed.has(e.title.toLowerCase()) ? <button className="link-btn small" onClick={onOpenRestock}>Dans ma liste À racheter ›</button>
          : <button className="link-btn small skin-low" onClick={() => void almostEmpty(e)}>Presque fini : à racheter</button>}
      </article></SwipeRow>; })}
    </section>}
    <section className="ritual-card form-stack">
      <SectionLabel>Nouveau produit</SectionLabel>
      <input className="soft-input" value={title} placeholder="Nom du produit" onChange={(e) => setTitle(e.target.value)} />
      <div className="chip-row">{SKIN_TYPES.map((t) => <button key={t} className={'chip' + (type === t ? ' on' : '')} aria-pressed={type === t} onClick={() => setType(t)}>{t}</button>)}</div>
      <div className="chip-row">{SKIN_MOMENTS.map((m) => { const on = moments.includes(m); return <button key={m} className={'chip' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setMoments(on ? moments.filter((x) => x !== m) : [...moments, m])}>{m}</button>; })}</div>
      <label className="planner-field"><span>Ouvert le (facultatif)</span><input type="date" value={opened} onChange={(e) => setOpened(e.target.value)} /></label>
      {opened && <><p className="muted small">À utiliser dans les… (le petit pot ouvert sur l’emballage)</p>
        <div className="chip-row">{PAO_OPTIONS.map((m) => <button key={m} className={'chip' + (pao === m ? ' on' : '')} aria-pressed={pao === m} onClick={() => setPao(m)}>{m} mois</button>)}</div></>}
      <button className="button dark" disabled={!title.trim()} onClick={() => void add()}><Plus size={16} /> Ajouter</button>
    </section>
  </div>;
}

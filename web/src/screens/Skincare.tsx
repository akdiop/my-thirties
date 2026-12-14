import { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { todayIso } from '../lib/day';
import { monthOf, RESTOCK_KIND, restockData, restockLists } from '../lib/restock';
import { doneKey, isDoneSkin, momentsOf, PAO_OPTIONS, routineOf, SKIN_KIND, SKIN_MOMENTS, SKIN_TYPES, skinProducts, useBy, useBySoon, type SkinMoment } from '../lib/skincare';
import { Segmented } from '../ui/kit';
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
    <header className="tab-head"><h1>Ma skincare</h1><p>Mes produits et mes routines, simplement.</p></header>
    <Segmented label="Skincare" value={tab} onChange={setTab} options={[{ value: 'routine', label: 'Ma routine' }, { value: 'produits', label: 'Mes produits' }]} />
    {tab === 'routine' ? <Routine entries={entries} today={today} moment={moment} setMoment={setMoment} onUpdate={onUpdate} onAdd={() => setTab('produits')} />
      : <Products entries={entries} today={today} onCreate={onCreate} onUpdate={onUpdate} onRemove={onRemove} onOpenRestock={onOpenRestock} />}
  </div>;
}

function Routine({ entries, today, moment, setMoment, onUpdate, onAdd }: { entries: Entry[]; today: string; moment: SkinMoment; setMoment: (m: SkinMoment) => void; onUpdate: Save; onAdd: () => void }) {
  const steps = routineOf(entries, moment);
  const toggle = (e: Entry) => { const done = { ...(e.data.done as Record<string, boolean> ?? {}) }, k = doneKey(today, moment); if (done[k]) delete done[k]; else done[k] = true; void onUpdate(e, { ...e.data, done }); };
  return <div className="stack-8">
    <div className="chip-row">{SKIN_MOMENTS.map((m) => <button key={m} className={'chip' + (moment === m ? ' on' : '')} aria-pressed={moment === m} onClick={() => setMoment(m)}>{m}</button>)}</div>
    {steps.length ? <ul className="goal-steps">{steps.map((e) => { const on = isDoneSkin(e, today, moment); return <li key={e.id}>
      <button className={on ? 'on' : ''} aria-pressed={on} onClick={() => toggle(e)}><span className="tick">{on ? <Check size={14} strokeWidth={3} /> : null}</span>
        <span>{e.title}<small className="muted"> · {String(e.data.type ?? '')}</small></span></button></li>; })}</ul>
      : <p className="muted small">Aucun produit pour le {moment.toLowerCase()}. <button className="link-btn small" onClick={onAdd}>Ajouter mes produits</button></p>}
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
    {products.map((e) => { const u = useBy(e), soon = useBySoon(e, today); return <SwipeRow key={e.id} className="card-swipe" actions={[{ label: 'Supprimer', icon: <Trash2 size={18} />, tone: 'danger', onClick: () => void onRemove(e) }]}>
      <article className="skin-card">
        <div className="goal-head"><div><strong>{e.title}</strong><small className="muted">{[String(e.data.type ?? ''), momentsOf(e).join(' et ')].filter(Boolean).join(' · ')}</small></div>
          <button className="icon-btn" aria-label={'Supprimer ' + e.title} onClick={() => void onRemove(e)}><Trash2 size={16} /></button></div>
        {u && <small className={soon ? 'skin-soon' : 'muted'}>{u < today ? 'À remplacer depuis le ' : 'À utiliser jusqu’au '}{short(u)}</small>}
        {e.data.low || listed.has(e.title.toLowerCase()) ? <button className="link-btn small" onClick={onOpenRestock}>Dans ma liste À racheter ›</button>
          : <button className="button ghost small" onClick={() => void almostEmpty(e)}>Presque fini : à racheter</button>}
      </article></SwipeRow>; })}
    <section className="ritual-card form-stack">
      <p className="ritual-label">Nouveau produit</p>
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

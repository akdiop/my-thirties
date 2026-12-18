import { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { todayIso } from '../lib/day';
import { amountOf, categoryBudgets, currencyOf, fmt, mainCurrency } from '../lib/money';
import { estimate, EXPENSE_OF, monthOf, nextMonth, RESTOCK_CATEGORIES, RESTOCK_KIND, restockData, restockLists, type RestockCategory } from '../lib/restock';
import { SwipeRow } from '../ui/SwipeRow';
import { TitleIcon } from '../ui/kit';

type Save = (e: Entry, d: Record<string, unknown>) => Promise<void>;
type Props = { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onUpdate: Save; onRemove: (e: Entry) => Promise<void> };

/** À racheter : ce qui manque ce mois-ci et le mois prochain, avec mes produits habituels. */
export function Restock({ entries, onCreate, onUpdate, onRemove }: Props) {
  const today = todayIso(), cur = monthOf(today), currency = mainCurrency(entries);
  const { now, later, usual } = restockLists(entries, today);
  const [title, setTitle] = useState(''), [category, setCategory] = useState<RestockCategory>('Beauté'), [when, setWhen] = useState<'now' | 'later'>('now');
  const [price, setPrice] = useState(''), [shop, setShop] = useState('');
  const [justBought, setJustBought] = useState<Entry | null>(null);
  const add = async () => {
    const t = title.trim(); if (!t) return;
    await onCreate({ module: 'listes', kind: RESTOCK_KIND, title: t.slice(0, 120), entry_date: null,
      data: restockData(category, when === 'now' ? cur : nextMonth(cur), { amount: Number(price) || '', currency, shop: shop.trim().slice(0, 60) }) });
    setTitle(''); setPrice(''); setShop('');
  };
  const buy = async (e: Entry) => { await onUpdate(e, { ...e.data, bought: today }); setJustBought(amountOf(e) ? e : null); };
  const addExpense = async (e: Entry) => {
    await onCreate({ module: 'finances', kind: 'expense', title: e.title, entry_date: today, data: { date: today, amount: amountOf(e), currency: currencyOf(e), category: EXPENSE_OF[(e.data.category as RestockCategory) ?? 'Autre'] ?? 'Autres' } });
    setJustBought(null);
  };
  const rebuy = (e: Entry) => void onUpdate(e, { ...e.data, bought: '', month: cur });
  const budgets = categoryBudgets(entries, cur, currency).filter((b) => ['Beauté', 'Shopping'].includes(b.name));

  const row = (e: Entry) => <SwipeRow key={e.id} className="card-swipe" actions={[{ label: 'Supprimer', icon: <Trash2 size={18} />, tone: 'danger', onClick: () => void onRemove(e) }]}>
    <div className="restock-row">
      <button className="restock-check" aria-label={'Acheté : ' + e.title} onClick={() => void buy(e)}><Check size={16} /></button>
      <div><strong>{e.title}</strong><small className="muted">{[String(e.data.category ?? ''), amountOf(e) ? fmt(amountOf(e), currencyOf(e)) : '', String(e.data.shop ?? '')].filter(Boolean).join(' · ')}</small></div>
      <button className="icon-btn" aria-label={'Supprimer ' + e.title} onClick={() => void onRemove(e)}><Trash2 size={16} /></button>
    </div></SwipeRow>;

  return <div className="screen restock">
    <header className="tab-head"><h1><TitleIcon text="À racheter" />À racheter</h1><p>Mes achats indispensables, sans rien oublier.</p></header>
    <section className="ritual-card form-stack">
      <input className="soft-input" value={title} placeholder="Je n’ai presque plus de…" onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void add(); }} />
      <div className="chip-row">{RESTOCK_CATEGORIES.map((c) => <button key={c} className={'chip' + (category === c ? ' on' : '')} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>)}</div>
      <div className="chip-row">{([['now', 'Ce mois-ci'], ['later', 'Le mois prochain']] as const).map(([v, l]) => <button key={v} className={'chip' + (when === v ? ' on' : '')} aria-pressed={when === v} onClick={() => setWhen(v)}>{l}</button>)}</div>
      <div className="chip-other">
        <input inputMode="decimal" placeholder={'Prix habituel (' + currency + ')'} value={price} onChange={(e) => setPrice(e.target.value.replace(',', '.').replace(/[^\d.]/g, ''))} />
        <input placeholder="Boutique" value={shop} onChange={(e) => setShop(e.target.value)} />
      </div>
      <button className="button dark" disabled={!title.trim()} onClick={() => void add()}><Plus size={16} /> Ajouter</button>
    </section>

    {justBought && <div className="restock-expense"><span>Enregistrer « {justBought.title} » dans mes dépenses ({fmt(amountOf(justBought), currencyOf(justBought))}) ?</span>
      <div className="button-group"><button className="button ghost small" onClick={() => void addExpense(justBought)}>Oui</button><button className="link-btn small" onClick={() => setJustBought(null)}>Non merci</button></div></div>}

    <section className="restock-section"><h2 className="habit-group">Ce mois-ci{now.length ? ' · ' + now.length : ''}</h2>
      {now.length ? now.map(row) : <p className="muted small">Rien qui manque pour l’instant.</p>}
      {estimate(now) > 0 && <p className="small">Total estimé : {fmt(estimate(now), currency)}</p>}
      {budgets.map((b) => <p key={b.name} className="muted small">Budget {b.name} : {fmt(b.spent, currency)} dépensés sur {fmt(b.limit, currency)}</p>)}
    </section>
    <section className="restock-section"><h2 className="habit-group">Le mois prochain{later.length ? ' · ' + later.length : ''}</h2>
      {later.length ? later.map(row) : <p className="muted small">Ce qui baisse : ajoute-le ici, il passera tout seul dans « Ce mois-ci » le 1er.</p>}
    </section>
    {usual.length > 0 && <section className="restock-section"><h2 className="habit-group">Mes habituels</h2>
      <div className="chip-row">{usual.slice(0, 20).map((e) => <button key={e.id} className="chip" onClick={() => rebuy(e)}><Plus size={12} /> {e.title}</button>)}</div>
    </section>}
  </div>;
}

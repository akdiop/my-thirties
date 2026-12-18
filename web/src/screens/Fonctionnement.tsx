import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { FONCTION_KIND, PROFILE_SECTIONS, personalizationOn, profileItems } from '../lib/booster';
import { SectionLabel, TitleIcon } from '../ui/kit';

type Save = (e: Entry, d: Record<string, unknown>) => Promise<void>;
type Props = { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onUpdate: Save; onEdit: (id: string, patch: { title: string; data: Record<string, unknown> }) => Promise<void>; onRemove: (e: Entry) => Promise<void> };

/** Comprendre mon fonctionnement : mes tendances déclarées, modifiables, désactivables ou supprimables. */
export function Fonctionnement({ entries, onCreate, onUpdate, onEdit, onRemove }: Props) {
  const items = profileItems(entries);
  const cfg = entries.find((e) => e.kind === 'cap_reglages');
  const personalize = personalizationOn(entries);
  const setPersonalize = (on: boolean) => cfg ? void onUpdate(cfg, { ...cfg.data, personalize: on })
    : void onCreate({ module: 'quotidien', kind: 'cap_reglages', title: 'Mon cap du jour', entry_date: null, data: { personalize: on } });
  return <div className="screen fonctionnement">
    <header className="tab-head"><h1><TitleIcon text="Comprendre mon fonctionnement" />Comprendre mon fonctionnement</h1>
      <p>Ce que j’ai observé chez moi, à ajuster quand je veux. Ce ne sont ni des diagnostics, ni des vérités figées.</p></header>
    <section className="soft-card"><div className="toggle-row"><span><strong>Personnaliser l’app avec mon profil</strong>
      <small>Suggestions de « Mon cap du jour ». Rien n’est envoyé à l’assistant sans que tu le demandes.</small></span>
      <button className={'switch' + (personalize ? ' on' : '')} role="switch" aria-checked={personalize} aria-label="Personnaliser l’app avec mon profil" onClick={() => setPersonalize(!personalize)}><span /></button></div></section>
    {PROFILE_SECTIONS.map((s) => <Section key={s.id} id={s.id} label={s.label} items={items.filter((e) => e.data.section === s.id)}
      onAdd={(text) => onCreate({ module: 'equilibre', kind: FONCTION_KIND, title: text.slice(0, 120), entry_date: null, data: { section: s.id, text, active: true } })}
      onEdit={onEdit} onUpdate={onUpdate} onRemove={onRemove} />)}
  </div>;
}

function Section({ label, items, onAdd, onEdit, onUpdate, onRemove }: { id: string; label: string; items: Entry[]; onAdd: (text: string) => Promise<void> } & Pick<Props, 'onEdit' | 'onUpdate' | 'onRemove'>) {
  const [text, setText] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  return <section className="soft-card planner-card">
    <SectionLabel>{label}</SectionLabel>
    {items.map((e) => { const on = e.data.active !== false, value = String(e.data.text ?? e.title);
      return editing === e.id
        ? <form key={e.id} className="tq-add" onSubmit={(ev) => { ev.preventDefault(); const t = draft.trim(); if (t) void onEdit(e.id, { title: t.slice(0, 120), data: { ...e.data, text: t } }); setEditing(null); }}>
            <input value={draft} autoFocus aria-label="Modifier" onChange={(ev) => setDraft(ev.target.value)} /><button className="button primary small" type="submit">OK</button></form>
        : <div key={e.id} className={'fonction-row' + (on ? '' : ' off')}>
            <button className={'switch' + (on ? ' on' : '')} role="switch" aria-checked={on} aria-label={(on ? 'Mettre en pause : ' : 'Réactiver : ') + value} onClick={() => void onUpdate(e, { ...e.data, active: !on })}><span /></button>
            <span>{value}</span>
            <button className="icon-btn" aria-label={'Modifier : ' + value} onClick={() => { setEditing(e.id); setDraft(value); }}><Pencil size={15} /></button>
            <button className="icon-btn" aria-label={'Supprimer : ' + value} onClick={() => void onRemove(e)}><Trash2 size={15} /></button>
          </div>; })}
    <form className="tq-add" onSubmit={(ev) => { ev.preventDefault(); const t = text.trim(); if (t) { setText(''); void onAdd(t); } }}>
      <input value={text} maxLength={300} placeholder="Ajouter, avec mes mots" aria-label={'Ajouter à ' + label} onChange={(ev) => setText(ev.target.value)} />
      <button className="tq-plus" type="submit" disabled={!text.trim()} aria-label="Ajouter"><Plus size={18} /></button>
    </form>
  </section>;
}

import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { todayIso } from '../lib/day';
import { GOAL_KIND } from '../lib/growth';
import { IDEA_CATEGORIES, IDEA_KIND, IDEA_STATUSES, ideasByStatus, type IdeaStatus } from '../lib/ideas';
import { TitleIcon } from '../ui/kit';

type Save = (e: Entry, d: Record<string, unknown>) => Promise<void>;

/** Parking à idées : noter une idée en un geste, sans devoir la développer tout de suite. */
export function Ideas({ entries, onCreate, onUpdate }: { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onUpdate: Save }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [filter, setFilter] = useState<IdeaStatus | 'Toutes'>('Toutes');
  const [project, setProject] = useState<Entry | null>(null);
  const groups = ideasByStatus(entries);
  const shown = filter === 'Toutes' ? IDEA_STATUSES.filter((s) => s !== 'Archivée').flatMap((s) => groups[s]) : groups[filter];
  const goals = entries.filter((e) => e.kind === GOAL_KIND && !e.data.archived);
  const add = () => { const t = title.trim(); if (!t) return; setTitle('');
    void onCreate({ module: 'quotidien', kind: IDEA_KIND, title: t.slice(0, 120), entry_date: todayIso(), data: { status: 'À explorer', ...(category ? { category } : {}) } }); };
  const toProject = async (idea: Entry) => {
    await onCreate({ module: 'equilibre', kind: GOAL_KIND, title: idea.title, entry_date: null, data: { domain: 'Épanouissement', why: String(idea.data.description ?? ''), deadline: '', steps: [], habits: [] } });
    await onUpdate(idea, { ...idea.data, status: 'À transformer en projet', project: true });
    setProject(null);
  };
  return <div className="screen ideas">
    <header className="tab-head"><h1><TitleIcon text="Mon parking à idées" />Mon parking à idées</h1><p>Je la note, je la laisse mûrir. Rien ne m’oblige à la commencer.</p></header>
    <form className="tq-add" onSubmit={(e) => { e.preventDefault(); add(); }}>
      <input value={title} maxLength={120} placeholder="Une nouvelle idée…" aria-label="Nouvelle idée" onChange={(e) => setTitle(e.target.value)} />
      <button className="tq-plus" type="submit" disabled={!title.trim()} aria-label="Garder l’idée"><Plus size={20} /></button>
    </form>
    <div className="chip-row">{IDEA_CATEGORIES.map((c) => <button key={c} className={'chip' + (category === c ? ' on' : '')} aria-pressed={category === c} onClick={() => setCategory(category === c ? '' : c)}>{c}</button>)}</div>
    <div className="tq-filters">{(['Toutes', ...IDEA_STATUSES] as const).map((s) => <button key={s} className={'chip' + (filter === s ? ' on' : '')} aria-pressed={filter === s} onClick={() => setFilter(s)}>{s}</button>)}</div>
    <div className="planner-stack">{shown.length ? shown.map((e) => <Idea key={e.id} e={e} onUpdate={onUpdate} onProject={() => setProject(e)} />)
      : <p className="muted small">Aucune idée ici pour l’instant.</p>}</div>
    {project && <div className="modal-overlay sheet" role="dialog" aria-modal="true" aria-label="Transformer en projet" onClick={() => setProject(null)}>
      <div className="sheet-body" onClick={(ev) => ev.stopPropagation()}><span className="sheet-grip" />
        <h2>« {project.title} » en projet ?</h2>
        {goals.length ? <><p className="small">Tes projets en cours :</p>{goals.slice(0, 6).map((g) => <p key={g.id} className="small">· {g.title}</p>)}
          <p className="small muted">Lequel veux-tu vraiment faire avancer maintenant ? Tu peux aussi garder cette idée pour plus tard.</p></>
          : <p className="small muted">Aucun projet en cours dans Ma boussole.</p>}
        <div className="button-group"><button className="button ghost" onClick={() => setProject(null)}>Garder l’idée</button>
          <button className="button primary" onClick={() => void toProject(project)}>Créer le projet</button></div>
      </div></div>}
  </div>;
}

function Idea({ e, onUpdate, onProject }: { e: Entry; onUpdate: Save; onProject: () => void }) {
  const [desc, setDesc] = useState(String(e.data.description ?? ''));
  const status = String(e.data.status ?? 'À explorer');
  return <div className="idea-row">
    <strong>{e.title}</strong>
    <small className="muted">{e.entry_date ? new Date(e.entry_date + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : ''}{e.data.category ? ' · ' + String(e.data.category) : ''}</small>
    <textarea className="soft-input" rows={2} value={desc} placeholder="Description (facultatif)" onChange={(ev) => setDesc(ev.target.value)}
      onBlur={() => { if (desc.trim() !== String(e.data.description ?? '')) void onUpdate(e, { ...e.data, description: desc.trim() }); }} />
    <div className="chip-row">{IDEA_STATUSES.map((s) => <button key={s} className={'chip' + (status === s ? ' on' : '')} aria-pressed={status === s}
      onClick={() => (s === 'À transformer en projet' && !e.data.project ? onProject() : void onUpdate(e, { ...e.data, status: s }))}>{s}</button>)}</div>
  </div>;
}

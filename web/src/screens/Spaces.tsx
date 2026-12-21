import { useHidden } from '../lib/hidden';
import { useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import type { Entry, ModuleId } from '../lib/cloud';
import { modules as allModules } from '../modules';
import { screenAllowed, useFeatures } from '../lib/features';
import { ModuleTile, TitleIcon } from '../ui/kit';
import { searchEntries } from '../lib/search';
import { byOrder, moved } from '../lib/tileOrder';

export function Spaces({ entries, onGo, onOpen, order, onOrder }: { entries: Entry[]; onGo: (s: ModuleId | 'assistant') => void; onOpen: (e: Entry) => void; order?: string[]; onOrder?: (ids: string[]) => void }) {
  const features = useFeatures();
  const modules = allModules.filter((m) => screenAllowed(m.id, features));
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState(false);
  const { ids, hide, restore } = useHidden();
  const found = searchEntries(entries, q);
  const sorted = byOrder(modules, order, (m) => m.id);
  const shown = sorted.filter((m) => !ids.has('space:' + m.id));
  const hiddenCount = modules.length - shown.length;
  return <div className="screen">
    <header className="tab-head"><h1><TitleIcon text="Mes espaces" />Mes espaces</h1><p>{shown.length} espace{shown.length > 1 ? 's' : ''}, une seule vie</p></header>
    <label className="search-box"><Search size={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher partout (titres et textes)" /></label>
    {q.trim() ? <div className="stack-8">{found.length ? found.map(({ e, snippet }) => <button key={e.id} className="row-plain search-hit" onClick={() => onOpen(e)}><span>{e.title}</span><small>{modules.find((m) => m.id === e.module)?.name}</small><span className="snippet">{snippet}</span></button>) : <p className="muted">Aucun résultat.</p>}</div>
      : edit ? <div className="soft-card space-edit"><strong>Mes espaces affichés</strong>
          <p className="muted small">Masquer un espace ne supprime rien : tu peux le remettre quand tu veux.</p>
          <p className="muted small">Les flèches changent l’ordre des tuiles.</p>
          {sorted.map((m, i) => { const on = !ids.has('space:' + m.id);
            return <div key={m.id} className="sc-row"><label className="opt-row space-opt"><input type="checkbox" checked={on} onChange={() => void (on ? hide('space:' + m.id, m.name) : restore(['space:' + m.id]))} /> {m.name}</label>
              <button className="icon-btn" aria-label={'Monter ' + m.name} disabled={i === 0} onClick={() => onOrder?.(moved(sorted.map((x) => x.id), i, -1))}><ChevronUp size={16} /></button>
              <button className="icon-btn" aria-label={'Descendre ' + m.name} disabled={i === sorted.length - 1} onClick={() => onOrder?.(moved(sorted.map((x) => x.id), i, 1))}><ChevronDown size={16} /></button></div>; })}
          <button className="button primary wide" onClick={() => setEdit(false)}>Terminé</button></div>
      : <><div className="tile-grid">
        {shown.map((m) => <ModuleTile key={m.id} id={m.id} onClick={() => onGo(m.id)} />)}
        <ModuleTile id="assistant" onClick={() => onGo('assistant')} />
      </div>
      <button className="link-btn small center-btn" onClick={() => setEdit(true)}>{hiddenCount ? 'Gérer mes espaces (' + hiddenCount + ' masqué' + (hiddenCount > 1 ? 's' : '') + ')' : 'Gérer mes espaces'}</button></>}
  </div>;
}

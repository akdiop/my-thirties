import type { Entry } from '../lib/cloud';
import { todayIso } from '../lib/day';
import { restockLists } from '../lib/restock';

/** Carte d'accueil : ce qui manque ce mois-ci. */
export function RestockCard({ entries, onOpen }: { entries: Entry[]; onOpen: () => void }) {
  const { now, later } = restockLists(entries, todayIso());
  return <div className="restock-card">
    {now.length ? <ul className="restock-mini">{now.slice(0, 4).map((e) => <li key={e.id}>{e.title}</li>)}</ul> : <p className="muted small">Rien qui manque ce mois-ci.</p>}
    <button className="link-btn" onClick={onOpen}>{now.length > 4 ? 'Et ' + (now.length - 4) + ' de plus' : later.length ? later.length + ' pour le mois prochain' : 'Ouvrir ma liste'} ›</button>
  </div>;
}

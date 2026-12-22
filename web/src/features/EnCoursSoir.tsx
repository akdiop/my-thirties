import { Check } from 'lucide-react';
import type { Entry } from '../lib/cloud';
import { SectionLabel } from '../ui/kit';
import { enCours, type EnCours } from '../../supabase/functions/push-reminders/enCours';

/** Débrief du soir : ce que j'ai en cours, fait ou pas encore aujourd'hui. */
export function EnCoursSoir({ entries, date, onOpen }: { entries: Entry[]; date: string; onOpen: (e: EnCours['ecran']) => void }) {
  const list = enCours(entries, date);
  if (!list.length) return null;
  const reste = list.filter((x) => !x.fait).length;
  return <section className="ritual-card"><SectionLabel>Ce que j’ai en cours</SectionLabel>
    <p className="evening-q">{reste ? 'As-tu avancé aujourd’hui ? Il reste ' + reste + ' chose' + (reste > 1 ? 's' : '') + ' à cocher.' : 'Tout est fait aujourd’hui, bravo.'}</p>
    <div className="dl-list">{list.map((x) => <div key={x.id} className="dl-row">
      <button className="dl-text" onClick={() => onOpen(x.ecran)}><strong>{x.titre}</strong></button>
      {x.fait ? <span className="dl-done" aria-label="Fait"><Check size={16} strokeWidth={3} /></span>
        : <button className="dl-btn soft" onClick={() => onOpen(x.ecran)}>Y aller</button>}
    </div>)}</div>
  </section>;
}

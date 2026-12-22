import { BookOpen, Brain, Check } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { outilOf, TCC_KIND } from '../lib/tcc';
import { useFeatures } from '../lib/features';
import { SectionLabel } from '../ui/kit';
import { HONNEUR_KIND, honneurDeLaSemaine } from '../../supabase/functions/push-reminders/honneur';

/** L'outil fait cette semaine : un exercice TCC de cet outil enregistré depuis lundi. */
export const honneurState = (entries: Entry[], today: string) => {
  const h = honneurDeLaSemaine(today);
  const outilFait = entries.some((e) => e.kind === TCC_KIND && e.data.outil === h.outil && (e.entry_date ?? '') >= h.lundi);
  const coursFait = entries.some((e) => e.kind === HONNEUR_KIND && e.data.lundi === h.lundi && e.data.cours === h.cours);
  return { ...h, outilFait, coursFait };
};

/** Cette semaine : un outil et une fiche à l'honneur sur l'accueil, qui changent chaque lundi. */
export function HonneurCard({ entries, today, onOutil, onCours, onCreate }: {
  entries: Entry[]; today: string; onOutil: (id: string) => void; onCours: (id: string) => void; onCreate: (i: EntryInput) => Promise<void>;
}) {
  const { islam } = useFeatures();
  const h = honneurState(entries, today);
  const outil = outilOf(h.outil);
  return <section className="honneur" aria-label="Cette semaine">
    <SectionLabel>Cette semaine</SectionLabel>
    <div className="soft-card dl-list honneur-card">
      {outil && <div className="dl-row">
        <span className="dl-icon"><Brain size={18} /></span>
        <button className="dl-text" onClick={() => onOutil(h.outil)}><small>Mon outil de la semaine</small><strong>{outil.nom}</strong><span className="dl-point">{outil.but}</span></button>
        {h.outilFait ? <span className="dl-done" aria-label="Fait"><Check size={16} strokeWidth={3} /></span>
          : <button className="dl-btn" onClick={() => onOutil(h.outil)}>Faire</button>}
      </div>}
      {islam && <div className="dl-row">
        <span className="dl-icon"><BookOpen size={18} /></span>
        <button className="dl-text" onClick={() => onCours(h.cours)}><small>Ma fiche de la semaine</small><strong>{h.coursNom}</strong></button>
        {h.coursFait ? <span className="dl-done" aria-label="Lue"><Check size={16} strokeWidth={3} /></span>
          : <button className="dl-btn" onClick={() => void onCreate({ module: 'spiritualite', kind: HONNEUR_KIND, title: h.coursNom, entry_date: today, data: { lundi: h.lundi, cours: h.cours } })}>Lue</button>}
      </div>}
    </div>
  </section>;
}

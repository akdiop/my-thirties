import type { Entry, EntryInput } from '../lib/cloud';
import { todayIso } from '../lib/day';
import { MINDSET, MINDSET_CENTER, MINDSET_FOOT, weekQuality, type Quality } from '../lib/mindsetQualities';
import { mondayOf } from '../lib/planner';
import { CAP_KIND } from '../lib/startHelper';
import { Glyph } from '../ui/Glyph';

type Props = { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onUpdate: (e: Entry, d: Record<string, unknown>) => Promise<void> };

export function chooseQuality({ entries, onCreate, onUpdate }: Props, q: Quality) {
  const cfg = entries.find((e) => e.kind === CAP_KIND);
  const mindset = { week: mondayOf(todayIso()), id: q.id };
  return cfg ? onUpdate(cfg, { ...cfg.data, mindset }) : onCreate({ module: 'quotidien', kind: CAP_KIND, title: 'Mon cap du jour', entry_date: null, data: { mindset } });
}

/** Ma boussole · « Mon mindset » : les 8 qualités autour du centre ; j'en choisis une pour la semaine. */
export function MindsetCircle(props: Props) {
  const { quality, chosen } = weekQuality(props.entries, todayIso());
  return <section className="soft-card mindset">
    <div className="mindset-ring" role="group" aria-label="Ma qualité de la semaine">
      <div className="mindset-center"><strong>{MINDSET_CENTER.title}</strong><small>{MINDSET_CENTER.line}</small></div>
      {MINDSET.map((q, i) => <button key={q.id} className={'mindset-q' + (q.id === quality.id ? ' on' : '')} aria-pressed={q.id === quality.id}
        style={{ ['--a' as string]: `${i * 45 - 90}deg` }} onClick={() => void chooseQuality(props, q)}>
        <Glyph name={q.icon} tint={q.id === quality.id ? 'rose' : 'sauge'} size={20} /><span>{q.name}</span></button>)}
    </div>
    <p className="mindset-week"><small className="muted">{chosen ? 'Ma qualité choisie cette semaine' : 'Ma qualité de la semaine'}</small><strong>{quality.name}</strong>« {quality.phrase} »</p>
    <ul className="mindset-list">{MINDSET.map((q) => <li key={q.id}><strong>{q.name}</strong> {q.phrase}</li>)}</ul>
    <p className="mindset-foot"><strong>{MINDSET_FOOT.title}</strong><small className="muted">{MINDSET_FOOT.line}</small></p>
  </section>;
}

/** Accueil : la qualité de la semaine, à côté de l'intention du jour. */
export function WeekQuality({ entries, onOpen }: { entries: Entry[]; onOpen?: () => void }) {
  const { quality } = weekQuality(entries, todayIso());
  return <button className="week-quality" onClick={onOpen}>
    <Glyph name={quality.icon} tint="rose" size={18} />
    <span><small className="muted">Mon mindset de la semaine</small><strong>{quality.name}</strong> · {quality.phrase}</span>
  </button>;
}

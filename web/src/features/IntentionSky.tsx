import { Star, X } from 'lucide-react';

export type Drawn = { text: string; domain: string; lived?: string };

const spot = (i: number) => ({ x: 8 + ((i * 61 + 13) % 84), y: 8 + ((i * 29 + 17) % 44) });

/** Mon ciel d'intentions : une étoile par intention gardée, qui s'allume quand je l'ai vécue. */
export function IntentionSky({ drawn, onToggle, onRemove }: { drawn: Drawn[]; onToggle: (i: number) => void; onRemove: (i: number) => void }) {
  const lit = drawn.map((d, i) => ({ ...spot(i), on: Boolean(d.lived) })).filter((p) => p.on);
  return <div className="sky">
    <svg viewBox="0 0 100 60" className="sky-svg" aria-hidden="true">
      {lit.length > 1 && <polyline points={lit.map((p) => p.x + ',' + p.y).join(' ')} fill="none" stroke="#CDA082" strokeWidth=".3" strokeDasharray="1 1" />}
      {drawn.map((d, i) => { const { x, y } = spot(i);
        return <g key={d.text} className={'sky-star' + (d.lived ? ' on' : '')} onClick={() => onToggle(i)}>
          <circle cx={x} cy={y} r="4" fill="transparent" />
          <path d={`M${x} ${y - 2.4} L${x + .6} ${y - .6} L${x + 2.4} ${y} L${x + .6} ${y + .6} L${x} ${y + 2.4} L${x - .6} ${y + .6} L${x - 2.4} ${y} L${x - .6} ${y - .6}Z`} /></g>; })}
    </svg>
    <p className="muted small">{drawn.filter((d) => d.lived).length} étoile{drawn.filter((d) => d.lived).length > 1 ? 's' : ''} allumée{drawn.filter((d) => d.lived).length > 1 ? 's' : ''} sur {drawn.length}. Touche une intention quand tu sens que tu l’as vraiment vécue.</p>
    {drawn.map((d, i) => <div key={d.text} className="planner-item planner-drawn">
      <button className={'sky-toggle' + (d.lived ? ' on' : '')} aria-pressed={Boolean(d.lived)} aria-label={(d.lived ? 'Éteindre ' : 'Allumer ') + d.text} onClick={() => onToggle(i)}><Star size={16} /></button>
      <span><small className="muted">{d.domain}</small>{d.text}</span>
      <button className="icon-btn tiny" aria-label={'Retirer ' + d.text} onClick={() => onRemove(i)}><X size={14} /></button></div>)}
  </div>;
}

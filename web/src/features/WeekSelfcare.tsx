import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { SELFCARE_IDEAS } from '../lib/planner';
import { CARE_MAX, CARE_TILES, careIcon, careNote } from '../lib/weekCare';
import { Glyph } from '../ui/Glyph';
import { SectionLabel } from '../ui/kit';

type Props = { tiles: string[]; done: string[]; onToggle: (label: string, on: boolean) => void; onTiles: (tiles: string[]) => void };

/** Idée 7 : mes vignettes selfcare, cochées une fois dans la semaine, remises à zéro chaque lundi. */
export function WeekSelfcare({ tiles, done, onToggle, onTiles }: Props) {
  const [edit, setEdit] = useState(false);
  const [text, setText] = useState('');
  const count = tiles.filter((t) => done.includes(t)).length;
  const choices = [...new Set([...CARE_TILES.map((t) => t.label), ...SELFCARE_IDEAS, ...tiles])];
  const pick = (label: string) => onTiles(tiles.includes(label) ? tiles.filter((t) => t !== label) : tiles.length < CARE_MAX ? [...tiles, label] : tiles);
  const add = () => { const t = text.trim().slice(0, 40); if (!t || tiles.includes(t) || tiles.length >= CARE_MAX) return; setText(''); onTiles([...tiles, t]); };
  return <section className="soft-card planner-card week-care"><SectionLabel>Mon selfcare de la semaine</SectionLabel>
    {edit ? <>
      <p className="muted small">Jusqu’à {CARE_MAX} vignettes ({tiles.length} choisies).</p>
      <div className="chip-row">{choices.map((c) => { const on = tiles.includes(c);
        return <button key={c} className={'chip' + (on ? ' on' : '')} aria-pressed={on} disabled={!on && tiles.length >= CARE_MAX} onClick={() => pick(c)}>{c}</button>; })}</div>
      <form className="tq-add" onSubmit={(ev) => { ev.preventDefault(); add(); }}>
        <input value={text} maxLength={40} placeholder="Ma propre vignette" aria-label="Ajouter une vignette" onChange={(e) => setText(e.target.value)} />
        <button className="tq-plus" type="submit" disabled={!text.trim() || tiles.length >= CARE_MAX} aria-label="Ajouter"><Plus size={18} /></button>
      </form>
      <button className="link-btn" onClick={() => setEdit(false)}>Terminé</button>
    </> : <>
      <div className="care-grid">{tiles.map((t) => { const on = done.includes(t);
        return <button key={t} type="button" className={'care-tile' + (on ? ' on' : '')} aria-pressed={on} onClick={() => onToggle(t, !on)}>
          <Glyph name={careIcon(t)} tint="rose" size={22} /><small>{t}</small><span className="care-box">{on && <Check size={12} strokeWidth={3} />}</span>
        </button>; })}</div>
      <p className="care-note">{careNote(count, tiles.length)}</p>
      <button className="link-btn" onClick={() => setEdit(true)}>Choisir mes vignettes ›</button>
    </>}
  </section>;
}

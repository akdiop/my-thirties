import type { Entry } from '../lib/cloud';
import { DAY_LETTERS, toggleData, type HabitCtx } from '../lib/rituals';
import { weekHabits } from '../lib/weekCare';
import { Glyph, type Tint } from '../ui/Glyph';
import { SectionLabel } from '../ui/kit';

type Props = { habits: Entry[]; monday: string; today: string; onUpdate: (e: Entry, d: Record<string, unknown>) => Promise<void>; ctx?: HabitCtx };

/** Idée 4 : mes habitudes de la semaine en grille, cochables, avec le score de la semaine. */
export function WeekHabits({ habits, monday, today, onUpdate, ctx }: Props) {
  const w = weekHabits(habits, monday, today, ctx);
  return <section className="soft-card planner-card week-habits"><SectionLabel>Mes habitudes de la semaine</SectionLabel>
    {habits.length ? <>
      <div className="wh-row wh-head"><span />{w.days.map((d, i) => <span key={d} className={d === today ? 'today' : ''}>{DAY_LETTERS[i]}</span>)}</div>
      {w.rows.map(({ habit, cells }) => <div key={habit.id} className="wh-row">
        <span className="wh-name"><Glyph name={String(habit.data.icon || 'sprout')} tint={(habit.data.tint as Tint) || 'sauge'} size={16} />{habit.title}</span>
        {cells.map((on, i) => { const d = w.days[i]!; const future = d > today;
          return <button key={d} type="button" className={'wh-cell' + (on ? ' on' : '') + (d === today ? ' today' : '')} disabled={future} aria-pressed={on}
            aria-label={(on ? 'Décocher ' : 'Cocher ') + habit.title + ' ' + new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long' })}
            onClick={() => void onUpdate(habit, toggleData(habit, d, !on))} />; })}
      </div>)}
      <div className="wh-score">
        <div><strong>{w.done}/{w.total}</strong><small>habitudes faites</small></div>
        <div><strong>{w.best} j</strong><small>meilleure série</small></div>
        <div><strong>{w.percent} %</strong><small>ma progression</small></div>
      </div>
    </> : <p className="muted small">Aucune habitude active pour l’instant : choisis-les dans Habitudes.</p>}
  </section>;
}

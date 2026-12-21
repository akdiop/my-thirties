import type { Entry } from '../lib/cloud';
import { MOOD_COLORS, moodColor } from '../lib/moodStats';
import { DAILY_KIND, MOODS } from '../lib/rituals';

const pad = (n: number) => String(n).padStart(2, '0');

/** Mon année en couleurs : chaque jour prend la couleur de mon humeur du jour. */
export function YearMosaic({ entries, year }: { entries: Entry[]; year: number }) {
  const moods = new Map<string, unknown>();
  for (const e of entries) if (e.kind === 'mood' && e.entry_date) moods.set(e.entry_date, e.data.mood);
  for (const e of entries) if (e.kind === DAILY_KIND && e.entry_date && e.data.mood) moods.set(e.entry_date, e.data.mood);
  const noted = [...moods.keys()].filter((d) => d.startsWith(String(year)) && moodColor(moods.get(d))).length;
  return <div className="mosaic">
    <div className="mosaic-grid" role="img" aria-label={noted + ' jours colorés en ' + year}>
      {Array.from({ length: 12 }, (_, m) => { const len = new Date(year, m + 1, 0).getDate();
        return <div key={m} className="mosaic-row"><small>{'JFMAMJJASOND'[m]}</small>
          {Array.from({ length: 31 }, (_, d) => { const color = d < len ? moodColor(moods.get(`${year}-${pad(m + 1)}-${pad(d + 1)}`)) : '';
            return <i key={d} className={d < len ? '' : 'off'} style={color ? { background: color, borderColor: color } : undefined} />; })}</div>; })}
    </div>
    <div className="mosaic-legend">{MOODS.map((m, i) => <span key={m.value}><i style={{ background: MOOD_COLORS[i] }} />{m.value}</span>)}</div>
    <p className="muted small">Chaque jour prend la couleur de l’humeur choisie sur l’accueil ou dans Mon jour.</p>
  </div>;
}

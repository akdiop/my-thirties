import { useState } from 'react';
import type { Entry, EntryInput } from '../lib/cloud';
import { BINGO_KIND, BINGO_LINES, bingoCells, bingoDone, bingoEntry, bingoLines } from '../lib/bingo';
import { todayIso } from '../lib/day';
import { PLANNER_YEAR } from '../lib/planner';
import { readProfile } from '../lib/profile';
import { SectionLabel } from '../ui/kit';

type Props = { entries: Entry[]; profileEntry: Entry | undefined; onCreate: (i: EntryInput) => Promise<void>; onUpdate: (e: Entry, d: Record<string, unknown>) => Promise<void> };

/** Le bingo de l'année : 25 expériences à vivre, chaque ligne complète fait grandir Mon Panda. */
export function Bingo({ entries, profileEntry, onCreate, onUpdate }: Props) {
  const [edit, setEdit] = useState(false);
  const entry = bingoEntry(entries, PLANNER_YEAR);
  const data = entry?.data ?? {};
  const cells = bingoCells(data), done = bingoDone(data), lines = bingoLines(done);
  const set = (patch: Record<string, unknown>) => entry ? void onUpdate(entry, { ...entry.data, ...patch })
    : void onCreate({ module: 'equilibre', kind: BINGO_KIND, title: 'Mon bingo ' + PLANNER_YEAR, entry_date: todayIso(), data: { year: PLANNER_YEAR, ...patch } });
  const toggle = (i: number) => { const next = { ...done }; if (next[i]) delete next[i]; else next[i] = todayIso(); set({ done: next }); };
  const rename = (i: number, v: string) => { const t = v.trim(); if (t && t !== cells[i]) set({ cells: cells.map((c, j) => (j === i ? t.slice(0, 60) : c)) }); };
  const born = readProfile(profileEntry).birthDate;
  const age = born ? PLANNER_YEAR - Number(born.slice(0, 4)) : 0;
  const inLine = new Set(lines.flatMap((l) => BINGO_LINES[l.line]!));
  const count = Object.keys(done).length;
  return <div className="screen planner bingo">
    <header className="planner-head"><SectionLabel>Mon année {PLANNER_YEAR}</SectionLabel><h1>{age ? 'Le bingo de mes ' + age + ' ans' : 'Mon bingo ' + PLANNER_YEAR}</h1>
      <p className="muted">25 expériences à vivre cette année. Chaque ligne complète offre 20 XP et 10 bambous à Mon Panda, la grille entière un badge.</p></header>
    <p className="bingo-score"><strong>{count}</strong> / 25 vécues · <strong>{lines.length}</strong> ligne{lines.length > 1 ? 's' : ''}</p>
    <div className="bingo-grid" role="grid" aria-label="Grille de bingo">{cells.map((c, i) => edit
      ? <textarea key={i + c} className="bingo-cell" defaultValue={c} maxLength={60} aria-label={'Case ' + (i + 1)} onBlur={(e) => rename(i, e.target.value)} />
      : <button key={i} className={'bingo-cell' + (done[i] ? ' on' : '') + (inLine.has(i) ? ' line' : '')} aria-pressed={Boolean(done[i])} onClick={() => toggle(i)}>{c}</button>)}</div>
    <button className="link-btn" onClick={() => setEdit(!edit)}>{edit ? 'Terminer' : 'Personnaliser ma grille'}</button>
  </div>;
}

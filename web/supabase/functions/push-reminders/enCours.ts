/** Ce que j'ai en cours (défis, quêtes, parcours, Prendre soin de moi) et si c'est fait aujourd'hui : débrief du soir, pastille et notification. */
type Row = { id: string; kind: string; title: string; entry_date: string | null; updated_at?: string; data: Record<string, unknown> };
export type EnCours = { id: string; titre: string; fait: boolean; ecran: 'challenges' | 'booster' | 'parcours' | 'soin' };

const dayNum = (start: string, today: string) => { const ms = Date.parse(today + 'T12:00:00Z') - Date.parse(start + 'T12:00:00Z'); return Number.isFinite(ms) && ms >= 0 ? Math.floor(ms / 86_400_000) + 1 : 0; };
const obj = <T,>(v: unknown) => (v && typeof v === 'object' ? v : {}) as Record<string, T>;
const backDays = (today: string, n: number) => Array.from({ length: n }, (_, i) => new Date(Date.parse(today + 'T12:00:00Z') - i * 86_400_000).toISOString().slice(0, 10));

export function enCours(rows: Row[], today: string): EnCours[] {
  const out: EnCours[] = [];
  for (const e of rows) {
    const start = String(e.data.start || e.entry_date || '');
    if (e.kind === 'challenge' && start) {
      const days = Math.min(365, Math.max(7, Number(e.data.days) || 30)), d = dayNum(start, today);
      if (d >= 1 && d <= days) out.push({ id: e.id, titre: e.title.replace(/^Défi \d+ jours /, 'Défi · '), fait: obj<{ status?: string }>(e.data.progress)[String(d)]?.status === 'done', ecran: 'challenges' });
    }
    if (e.kind === 'booster' && start) {
      const days = [7, 14, 28, 30].includes(Number(e.data.days)) ? Number(e.data.days) : 30, d = dayNum(start, today);
      if (d >= 1 && d <= days) out.push({ id: e.id, titre: e.title + ' · jour ' + d, fait: Boolean(obj<boolean>(e.data.progress)[String(d)]), ecran: 'booster' });
    }
    if (e.kind === 'path') {
      const steps = Object.values(obj<boolean>(e.data.done));
      // Parcours actif : avancé ces 14 derniers jours.
      if (new Set(backDays(today, 14)).has((e.updated_at ?? '').slice(0, 10))) out.push({ id: e.id, titre: e.title, fait: (e.updated_at ?? '').slice(0, 10) === today && steps.some(Boolean), ecran: 'parcours' });
    }
  }
  const week = new Set(backDays(today, 7));
  const soin = rows.filter((e) => e.kind === 'daily' && e.entry_date && week.has(e.entry_date) && Object.values(obj<boolean>(e.data.wellness)).some(Boolean));
  if (soin.length) out.push({ id: 'soin', titre: 'Prendre soin de moi', fait: soin.some((e) => e.entry_date === today), ecran: 'soin' });
  return out;
}

export function enCoursPush(list: EnCours[]) {
  const reste = list.filter((x) => !x.fait);
  if (!reste.length) return null;
  return { title: 'Avant de finir ta journée', body: 'Pas encore fait aujourd’hui : ' + reste.map((x) => x.titre).join(', ') + '.' };
}

import { useEffect, useRef, useState } from 'react';
import type { Entry } from '../lib/cloud';
import { chartOf, cleDuJour } from '../lib/astro';
import { hadithDuJourRef, loadChapitre, loadCourts } from '../lib/jardin';
import { useFeatures } from '../lib/features';
import { ouvrirJardin } from '../ui/CoranLien';
import { cleOuHadith } from '../../supabase/functions/push-reminders/astroLectures';

type Hadith = { c: number; t: string; texte: string };

/** Mes clés du jour : la clé de mon ciel et le hadith du jour dans une seule carte, à faire défiler. */
export function ClesDuJour({ entries, today, onAstro }: { entries: Entry[]; today: string; onAstro: () => void }) {
  const { islam, astro } = useFeatures();
  const c = astro ? chartOf(entries) : null, cle = c && cleDuJour(c.chart, today);
  const [hadith, setHadith] = useState<Hadith | null>(null);
  useEffect(() => {
    if (!islam) return;
    let on = true;
    loadCourts().then((courts) => { const ref = hadithDuJourRef(courts, today); if (!ref) return;
      return loadChapitre(ref[0]).then((ch) => { const h = ch.h.find((x) => x[0] === ref[1]); if (on && h) setHadith({ c: ch.n, t: ch.t, texte: h[1] }); }); }).catch(() => undefined);
    return () => { on = false; };
  }, [islam, today]);
  const slides = [cle && 'ciel', hadith && 'hadith'].filter(Boolean) as ('ciel' | 'hadith')[];
  const first = cleOuHadith(today, Boolean(cle), Boolean(hadith)) ?? 'ciel';
  const [tab, setTab] = useState<'ciel' | 'hadith' | null>(null);
  const shown = tab && slides.includes(tab) ? tab : slides.includes(first) ? first : slides[0];
  const touch = useRef(0);
  if (!shown) return null;
  const go = (d: number) => { const i = slides.indexOf(shown); const n = slides[i + d]; if (n) setTab(n); };
  return <section className="soft-card astro-key cles-jour" onTouchStart={(e) => { touch.current = e.touches[0]!.clientX; }}
    onTouchEnd={(e) => { const dx = e.changedTouches[0]!.clientX - touch.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}>
    <small className="ritual-label">{slides.length > 1 ? 'Mes clés du jour' : shown === 'ciel' ? 'Ma clé du jour' : 'Hadith du jour'}</small>
    {slides.length > 1 && <div className="cles-tabs" role="tablist" aria-label="Mes clés du jour">
      {slides.map((s) => <button key={s} role="tab" aria-selected={s === shown} className={s === shown ? 'on' : ''} onClick={() => setTab(s)}>{s === 'ciel' ? 'Mon ciel' : 'Hadith'}</button>)}</div>}
    {shown === 'ciel' && cle ? <button className="cles-body" onClick={onAstro}><span>{cle.conseil}</span><small className="muted">{cle.titre}</small></button>
      : hadith && <button className="cles-body" onClick={() => ouvrirJardin(hadith.c)}><span>{hadith.texte}</span><small className="muted">Riyâd as-Sâlihîn · {hadith.t}</small></button>}
    {slides.length > 1 && <div className="cles-dots" aria-hidden="true">{slides.map((s) => <i key={s} className={s === shown ? 'on' : ''} />)}</div>}
  </section>;
}

import { useEffect, useRef, useState } from 'react';
import { BookOpen, Brain, Check, HandHeart, Sparkles } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { DUAS } from '../lib/duas';
import { loadChapitre } from '../lib/jardin';
import { TCC_KIND } from '../lib/tcc';
import { useFeatures } from '../lib/features';
import { ouvrirJardin } from '../ui/CoranLien';
import { SectionLabel } from '../ui/kit';
import { APRES, emotionDuJour, nomDuSoin, SOIN_KIND, SOINS, sourcesDuJour, type SoinData } from '../../supabase/functions/push-reminders/soinDuJour';

type Save = (e: Entry, d: Record<string, unknown>) => Promise<void>;
type Hadith = { c: number; t: string; texte: string };
const VIA = { ressenti: 'd’après « Je me sens… »', journal: 'repéré dans ton journal', humeur: 'd’après ton humeur', '': '' } as const;
const OBJECTIFS = [33, 100];

/** Le soin du jour : l'entrée enregistrée si je l'ai commencé, sinon celui que je vis aujourd'hui. */
export function soinDuJour(entries: Entry[], today: string) {
  const entry = entries.find((e) => e.kind === SOIN_KIND && e.entry_date === today);
  const saved = entry?.data as Partial<SoinData> | undefined;
  const found = emotionDuJour(sourcesDuJour(entries, today));
  const emotion = saved?.emotion && SOINS[saved.emotion] ? saved.emotion : found.emotion;
  const dua = DUAS.find((d) => d.id === SOINS[emotion].dua)!;
  const data: SoinData = { emotion, objectif: dua.repeat ?? 100, compte: 0, ...saved };
  return { entry, data, via: saved?.emotion ? '' : found.via, dua, nom: nomDuSoin(emotion), soin: SOINS[emotion] };
}

/** Enregistre le soin : création à la première action (une seule fois, même si je touche vite), puis mises à jour. */
function useSoinSave(entry: Entry | undefined, data: SoinData, pour: string, day: string, onCreate: (i: EntryInput) => Promise<void>, onUpdate: Save) {
  const creating = useRef<Promise<void> | null>(null);
  const pending = useRef<Partial<SoinData>>({});
  return async (patch: Partial<SoinData>) => {
    if (entry) return onUpdate(entry, { ...entry.data, ...pending.current, ...patch });
    pending.current = { ...pending.current, ...patch };
    if (!creating.current) creating.current = onCreate({ module: 'spiritualite', kind: SOIN_KIND, title: 'Mon soin du jour · ' + pour, entry_date: day, data: { ...data, ...pending.current } });
    return creating.current;
  };
}

function useHadith(chapitre: number, today: string, on: boolean) {
  const [h, setH] = useState<Hadith | null>(null);
  useEffect(() => {
    if (!on) return;
    let live = true;
    loadChapitre(chapitre).then((ch) => { if (!live || !ch.h.length) return;
      const n = Math.floor(Date.parse(today + 'T12:00:00Z') / 86_400_000), x = ch.h[n % ch.h.length]!;
      setH({ c: ch.n, t: ch.t, texte: x[1] }); }).catch(() => undefined);
    return () => { live = false; };
  }, [chapitre, today, on]);
  return h;
}

/** Accueil : mon soin du jour, avec une invocation à répéter, un nom d'Allah, un hadith et un outil. */
export function SoinCard({ entries, today, onCreate, onUpdate, onOutil }: {
  entries: Entry[]; today: string; onCreate: (i: EntryInput) => Promise<void>; onUpdate: Save; onOutil: (id: string) => void;
}) {
  const { islam } = useFeatures();
  const s = soinDuJour(entries, today);
  const hadith = useHadith(s.soin.chapitre, today, islam);
  const [open, setOpen] = useState(false);
  const outilFait = entries.some((e) => e.kind === TCC_KIND && e.data.outil === s.soin.outil && e.entry_date === today);
  const save = useSoinSave(s.entry, s.data, s.soin.pour, today, onCreate, onUpdate);
  const [compte, setCompte] = useState<number | null>(null);
  const shown = compte ?? s.data.compte;
  const timer = useRef(0);
  const compter = () => { const n = shown + 1; setCompte(n); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => void save({ compte: n }).then(() => setCompte(null)), n >= s.data.objectif ? 0 : 700); };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const fini = shown >= s.data.objectif;
  return <section className="soin" aria-label="Mon soin du jour">
    <SectionLabel>Mon soin du jour</SectionLabel>
    <div className="soft-card dl-list">
      <p className="soin-pour">Pour {s.soin.pour}{s.via ? <small className="muted"> · {VIA[s.via]}</small> : null}</p>
      {islam && <div className="dl-row tafsir">
        <span className="dl-icon"><HandHeart size={18} /></span>
        <div className="dl-text">
          <button className="dl-text" onClick={() => setOpen(!open)} aria-expanded={open}><small>Mon invocation</small><strong>{s.dua.title}</strong><span className="dl-point">{s.dua.phonetic}</span></button>
          {open && <><p className="dua-ar" lang="ar" dir="rtl">{s.dua.arabic}</p><p className="dua-fr">{s.dua.french}</p>
            <small className="muted">{[s.dua.ref, s.dua.source].filter(Boolean).join(' · ')}</small></>}
          {!s.dua.repeat && !shown && <div className="chip-row">{OBJECTIFS.map((o) =>
            <button key={o} className={'chip' + (s.data.objectif === o ? ' on' : '')} aria-pressed={s.data.objectif === o} onClick={() => void save({ objectif: o })}>{o} fois</button>)}</div>}
        </div>
        {fini ? <span className="dl-done" aria-label="Récitée"><Check size={16} strokeWidth={3} /></span>
          : <button className="dl-btn" aria-label={'Compter : ' + s.dua.title} onClick={compter}>{shown}/{s.data.objectif}</button>}
      </div>}
      {islam && <div className="dl-row">
        <span className="dl-icon"><Sparkles size={18} /></span>
        <div className="dl-text dl-word"><small>Le nom à méditer</small><strong>{s.nom.tr} · <span lang="ar" dir="rtl">{s.nom.ar}</span></strong><span className="dl-point">{s.nom.fr}</span></div>
        {s.data.nom ? <span className="dl-done" aria-label="Fait"><Check size={16} strokeWidth={3} /></span> : <button className="dl-btn" onClick={() => void save({ nom: true })}>Fait</button>}
      </div>}
      {islam && hadith && <div className="dl-row tafsir">
        <span className="dl-icon"><BookOpen size={18} /></span>
        <button className="dl-text" onClick={() => { void (s.data.hadith ? undefined : save({ hadith: true })); ouvrirJardin(hadith.c); }}>
          <small>Un hadith pour toi</small><span className="dl-point">{hadith.texte.length > 200 ? hadith.texte.slice(0, 199).trimEnd() + '…' : hadith.texte}</span>
          <small>Riyâd as-Sâlihîn · {hadith.t}</small></button>
        {s.data.hadith ? <span className="dl-done" aria-label="Lu"><Check size={16} strokeWidth={3} /></span> : <button className="dl-btn" onClick={() => void save({ hadith: true })}>Lu</button>}
      </div>}
      <div className="dl-row">
        <span className="dl-icon"><Brain size={18} /></span>
        <button className="dl-text" onClick={() => onOutil(s.soin.outil)}><small>Mon outil</small><strong>{s.soin.outilNom}</strong></button>
        {outilFait ? <span className="dl-done" aria-label="Fait"><Check size={16} strokeWidth={3} /></span> : <button className="dl-btn" onClick={() => onOutil(s.soin.outil)}>Faire</button>}
      </div>
    </div>
  </section>;
}

/** Débrief du soir : ce que j'ai fait de mon soin, si je me sens mieux, ce que ça m'a apporté. */
export function SoinSoir({ entries, date, onCreate, onUpdate }: { entries: Entry[]; date: string; onCreate: (i: EntryInput) => Promise<void>; onUpdate: Save }) {
  const { islam } = useFeatures();
  const s = soinDuJour(entries, date);
  const [apport, setApport] = useState(String(s.data.apport ?? ''));
  const save = useSoinSave(s.entry, s.data, s.soin.pour, date, onCreate, onUpdate);
  if (!s.entry && s.data.emotion === 'sereine') return null;
  const outilFait = entries.some((e) => e.kind === TCC_KIND && e.data.outil === s.soin.outil && e.entry_date === date);
  const faits = [islam && (s.data.compte >= s.data.objectif ? 'invocation récitée' : s.data.compte ? 'invocation ' + s.data.compte + '/' + s.data.objectif : ''),
    islam && s.data.nom && 'nom médité', islam && s.data.hadith && 'hadith lu', outilFait && 'outil fait'].filter(Boolean);
  return <section className="ritual-card"><SectionLabel>Mon soin du jour</SectionLabel>
    <p className="evening-q">Ce matin, ton soin était pour {s.soin.pour}. {faits.length ? 'Fait : ' + faits.join(', ') + '.' : islam ? 'As-tu récité « ' + s.dua.title + ' » ?' : 'As-tu essayé « ' + s.soin.outilNom + ' » ?'}</p>
    <p className="muted small">Te sens-tu mieux ?</p>
    <div className="chip-row">{APRES.map((a) => <button key={a} className={'chip' + (s.data.apres === a ? ' on' : '')} aria-pressed={s.data.apres === a} onClick={() => void save({ apres: s.data.apres === a ? undefined : a })}>{a}</button>)}</div>
    <textarea className="soft-input" rows={2} value={apport} maxLength={600} placeholder="Qu’est-ce que ça t’a apporté ?" onChange={(e) => setApport(e.target.value)}
      onBlur={() => { if (apport !== String(s.data.apport ?? '')) void save({ apport }); }} />
  </section>;
}

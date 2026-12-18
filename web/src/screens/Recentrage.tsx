import { useState } from 'react';
import { Copy } from 'lucide-react';
import type { Entry, EntryInput } from '../lib/cloud';
import { todayIso } from '../lib/day';
import { RECENTRAGE_EMOTIONS, RECENTRAGE_SUPPORT, RECENTRAGE_TOOLS } from '../lib/booster';
import { TitleIcon } from '../ui/kit';

type Props = { entries: Entry[]; onCreate: (i: EntryInput) => Promise<void>; onGo: (screen: 'calme' | 'spiritualite' | 'proches') => void };

/** Recentrage : quand je suis contrariée, nerveuse ou dépassée. Je choisis l'outil, rien n'est imposé ni enregistré sans mon geste. */
export function Recentrage({ entries, onCreate, onGo }: Props) {
  const [emotion, setEmotion] = useState('');
  const [free, setFree] = useState('');
  const [facts, setFacts] = useState(''), [story, setStory] = useState('');
  const [a, setA] = useState({ fait: '', emotion: '', besoin: '', demande: '' });
  const [kept, setKept] = useState(false);
  const proches = entries.filter((e) => e.kind === 'proche').slice(0, 8);
  const assertive = [a.fait && 'Quand ' + a.fait + ',', a.emotion && 'je me sens ' + a.emotion + ',', a.besoin && 'parce que j’ai besoin de ' + a.besoin + '.', a.demande && 'Est-ce que tu pourrais ' + a.demande + ' ?'].filter(Boolean).join(' ');
  const keep = async () => {
    const day = todayIso();
    await onCreate({ module: 'equilibre', kind: 'emotion', title: emotion || 'Recentrage', entry_date: day,
      data: { date: day, ...(emotion ? { emotion } : {}), ...(free.trim() ? { happened: free.trim() } : {}), ...(facts.trim() ? { facts: facts.trim() } : {}), ...(story.trim() ? { interpretation: story.trim() } : {}) } });
    setKept(true);
  };
  const body = (id: string) => {
    if (id === 'nommer') return <div className="chip-row">{RECENTRAGE_EMOTIONS.map((x) => <button key={x} className={'chip' + (emotion === x ? ' on' : '')} aria-pressed={emotion === x} onClick={() => setEmotion(emotion === x ? '' : x)}>{x}</button>)}</div>;
    if (id === 'exprimer') return <textarea className="soft-input" rows={4} value={free} placeholder="Ce que je ressens, là, maintenant…" onChange={(e) => setFree(e.target.value)} />;
    if (id === 'faits') return <><label className="planner-field"><span>Les faits</span><textarea rows={2} value={facts} onChange={(e) => setFacts(e.target.value)} /></label>
      <label className="planner-field"><span>Ce que je me raconte</span><textarea rows={2} value={story} onChange={(e) => setStory(e.target.value)} /></label></>;
    if (id === 'assertif') return <>{(['fait', 'emotion', 'besoin', 'demande'] as const).map((k) => <label key={k} className="planner-field"><span>{{ fait: 'Quand…', emotion: 'Je me sens…', besoin: 'J’ai besoin de…', demande: 'Est-ce que tu pourrais…' }[k]}</span>
      <input value={a[k]} onChange={(e) => setA({ ...a, [k]: e.target.value })} /></label>)}
      {assertive && <div className="cap-row"><span>{assertive}</span><button className="button ghost small" onClick={() => void navigator.clipboard?.writeText(assertive)}><Copy size={14} /> Copier</button></div>}</>;
    if (id === 'confiance') return proches.length ? <div className="chip-row">{proches.map((p) => <span key={p.id} className="chip">{p.title}</span>)}</div>
      : <button className="link-btn" onClick={() => onGo('proches')}>Ajouter mes proches ›</button>;
    if (id === 'calme') return <button className="button ghost small" onClick={() => onGo('calme')}>Ouvrir « J’ai besoin de me calmer »</button>;
    if (id === 'spirituel') return <button className="button ghost small" onClick={() => onGo('spiritualite')}>Ouvrir Ma spiritualité</button>;
    return null;
  };
  return <div className="screen recentrage">
    <header className="tab-head"><h1><TitleIcon text="Recentrage" />Recentrage</h1><p>Choisis ce qui t’aide maintenant. Il n’y a pas d’ordre, ni de durée.</p></header>
    <div className="planner-stack">{RECENTRAGE_TOOLS.map((t) => <details key={t.id} className="soft-card recentrage-tool">
      <summary><strong>{t.label}</strong></summary><p className="small">{t.text}</p>{body(t.id)}</details>)}</div>
    {(emotion || free.trim() || facts.trim() || story.trim()) && <button className="button primary wide" disabled={kept} onClick={() => void keep()}>{kept ? 'Gardé dans mon journal émotionnel' : 'Garder dans mon journal émotionnel'}</button>}
    <p className="fineprint">{RECENTRAGE_SUPPORT}</p>
  </div>;
}

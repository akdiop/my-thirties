import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Entry } from '../lib/cloud';
import { START_MINUTES, START_REASONS } from '../lib/startHelper';
import { bell, unlockSound } from '../lib/sound';
import { SectionLabel } from '../ui/kit';

/** « Je n'arrive pas à commencer » : je choisis ce qui bloque, l'app propose une seule action et un minuteur de 5 minutes. */
export function StartHelper({ task, onClose, onStarted }: { task: Entry; onClose: () => void; onStarted: () => void }) {
  const [reason, setReason] = useState('');
  const [left, setLeft] = useState<number | null>(null);
  const picked = START_REASONS.find((r) => r.id === reason);
  const noted = typeof task.data.nextAction === 'string' ? task.data.nextAction.trim() : '';
  const action = picked ? picked.action(task.title) : noted;
  useEffect(() => {
    if (left === null || left <= 0) return;
    const t = window.setTimeout(() => setLeft((s) => (s === null ? s : s - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [left]);
  useEffect(() => { if (left === 0) bell(1); }, [left]);
  const start = () => { unlockSound(); setLeft(START_MINUTES * 60); onStarted(); };
  const mm = left === null ? '' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  return <div className="modal-overlay sheet" role="dialog" aria-modal="true" aria-label="Je n’arrive pas à commencer" onClick={onClose}>
    <div className="sheet-body start-helper" onClick={(e) => e.stopPropagation()}>
      <span className="sheet-grip" />
      <button className="icon-btn preview-close" aria-label="Fermer" onClick={onClose}><X size={20} /></button>
      <h2>{task.title}</h2>
      {left === null ? <>
        <SectionLabel>Qu’est-ce qui bloque ?</SectionLabel>
        <div className="chip-row">{START_REASONS.map((r) => <button key={r.id} className={'chip' + (reason === r.id ? ' on' : '')} aria-pressed={reason === r.id} onClick={() => setReason(r.id)}>{r.label}</button>)}</div>
        {action && <div className="ritual-card accent start-action"><SectionLabel>Ta seule action</SectionLabel><p>{action}</p>
          <button className="button primary wide" onClick={start}>Je lance {START_MINUTES} minutes</button></div>}
      </> : <div className="start-timer" role="timer" aria-live="polite">
        <p>{action}</p>
        <strong className="num">{left > 0 ? mm : 'Fini'}</strong>
        <p className="muted small">{left > 0 ? 'Tu peux t’arrêter à la fin, sans obligation de continuer.' : 'Bravo d’avoir commencé. Tu continues seulement si tu en as envie.'}</p>
        <button className="button ghost wide" onClick={onClose}>{left > 0 ? 'J’arrête là' : 'Fermer'}</button>
      </div>}
    </div>
  </div>;
}

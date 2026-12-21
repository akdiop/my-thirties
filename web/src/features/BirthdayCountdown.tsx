import type { Entry } from '../lib/cloud';
import { ageOn, daysToBirthday, readProfile } from '../lib/profile';
import { Glyph } from '../ui/Glyph';

export const COUNTDOWN_FROM = 60;

/** Accueil · compte à rebours jusqu'à mon prochain anniversaire, affiché les 60 derniers jours. */
export function BirthdayCountdown({ profileEntry, onOpen, now = new Date() }: { profileEntry: Entry | undefined; onOpen: () => void; now?: Date }) {
  const { birthDate } = readProfile(profileEntry);
  if (!birthDate) return null;
  const days = daysToBirthday(birthDate, now);
  if (days > COUNTDOWN_FROM) return null;
  const next = days === 0 ? ageOn(birthDate, now) : ageOn(birthDate, now) + 1;
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  if (days === 0) return <button className="soft-card countdown today" onClick={onOpen}><Glyph name="cake" tint="rose" size={24} />
    <span><small className="muted">Aujourd’hui</small><strong>Joyeux anniversaire, {next} ans</strong></span></button>;
  return <button className="soft-card countdown" onClick={onOpen} aria-label={'Mes ' + next + ' ans dans ' + days + ' jours'}>
    <div className="countdown-num"><strong>{days}</strong><small>jour{days > 1 ? 's' : ''}</small></div>
    <span><small className="muted">Avant mes {next} ans</small><strong>{date}</strong>
      <i className="countdown-bar"><b style={{ width: Math.round(100 * (COUNTDOWN_FROM - days) / COUNTDOWN_FROM) + '%' }} /></i><small className="countdown-link">Ma carte du jour, mon bilan et mon jour J ›</small></span>
  </button>;
}

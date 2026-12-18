import { ChevronRight } from 'lucide-react';
import { Glyph, type GlyphName } from '../ui/Glyph';

export type NowTarget = 'matin' | 'pas' | 'soir' | 'semaine';
type Now = { target: NowTarget; k: string; title: string; icon: GlyphName };

/** La seule chose à faire maintenant, selon le moment de la journée. */
export function nowOf(d: Date): Now {
  if (d.getDay() === 0 && d.getHours() >= 11) return { target: 'semaine', k: 'Dimanche', title: 'Faire le point sur ma semaine', icon: 'calendar' };
  if (d.getHours() < 11) return { target: 'matin', k: 'Ce matin', title: 'Ouvrir ma journée', icon: 'sunrise' };
  if (d.getHours() < 18) return { target: 'pas', k: 'Maintenant', title: 'Faire un petit pas', icon: 'steps' };
  return { target: 'soir', k: 'Ce soir', title: 'Clôturer ma journée', icon: 'moon' };
}

export function NowCard({ onGo, now = new Date() }: { onGo: (t: NowTarget) => void; now?: Date }) {
  const n = nowOf(now);
  return <button className="soft-card now-card" onClick={() => onGo(n.target)}>
    <Glyph name={n.icon} tint="sauge" size={22} />
    <span><small className="muted">{n.k}</small><strong>{n.title}</strong></span>
    <ChevronRight size={18} />
  </button>;
}

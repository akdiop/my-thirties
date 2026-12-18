import type { ReactNode } from 'react';
import { organicArt } from '../lib/organic';

/** Bandeau de rubrique : visuel « formes organiques » propre à ce sujet, avec son titre. */
export function HeroPhoto({ slot, children, compact }: { slot: string; tone?: string; label: string; children?: ReactNode; compact?: boolean }) {
  return <div className={'hero-photo organic' + (compact ? ' compact' : '')} style={{ backgroundImage: organicArt(slot) }}>
    <div className="hero-shade">{children}</div>
  </div>;
}

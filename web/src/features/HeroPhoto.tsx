import type { ReactNode } from 'react';

/** En-tête de rubrique : titre et sous-titre seuls, sans visuel. */
export function HeroPhoto({ children, compact }: { slot: string; tone?: string; label: string; children?: ReactNode; compact?: boolean }) {
  if (!children) return null;
  return <div className={'hero-photo plain' + (compact ? ' compact' : '')}>{children}</div>;
}

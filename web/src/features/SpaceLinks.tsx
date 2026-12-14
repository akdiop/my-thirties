import { BookHeart, BookOpen, Brain, Cake, CalendarCheck, CalendarRange, Clapperboard, Compass, Feather, Flower2, Gift, HandHeart, Heart, Leaf, Lightbulb, MessageCircle, Moon, Pill, Sparkles, Star, Timer, Waves, Anchor, UserRound, PawPrint, type LucideIcon } from 'lucide-react';
import type { ModuleId } from '../lib/cloud';
import { SPACE_SCREENS } from '../lib/spaceScreens';

const ICONS: Record<string, LucideIcon> = {
  planner: CalendarRange, idees: Lightbulb, focus: Timer, habits: Heart, bilan: CalendarCheck, boussole: Compass, proches: Cake,
  recentrage: Anchor, fonctionnement: UserRound, communication: MessageCircle, transformation: Sparkles, gratitude: HandHeart, hsp: Waves,
  tcc: Brain, notes: BookHeart, carnet: Feather, mediter: Flower2, bienetre: Leaf, astro: Star, sommeil: Moon, complements: Pill,
  coran: BookHeart, jardin: BookOpen, panda: PawPrint, culture: Clapperboard, lectures: BookOpen, envies: Gift,
};

/** En haut d'un espace : les écrans qui y sont rangés. */
export function SpaceLinks({ module, onGo }: { module: ModuleId; onGo: (id: string) => void }) {
  const list = SPACE_SCREENS[module];
  if (!list?.length) return null;
  return <section className="shortcut-grid space-links" aria-label="Dans cet espace">
    {list.map((s) => { const Icon = ICONS[s.id] ?? Sparkles;
      return <button key={s.id} className="shortcut" onClick={() => onGo(s.id)}><span><Icon size={20} /></span><strong>{s.label}</strong><small>{s.sub}</small></button>; })}
  </section>;
}

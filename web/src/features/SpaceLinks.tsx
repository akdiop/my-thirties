import { BookHeart, BookOpen, Brain, Cake, CalendarCheck, CalendarRange, Clapperboard, Compass, Feather, Flower2, Gift, HandHeart, Heart, Leaf, Lightbulb, MessageCircle, Moon, Pill, Sparkles, Star, Timer, Waves, Anchor, UserRound, PawPrint, type LucideIcon } from 'lucide-react';
import type { ModuleId } from '../lib/cloud';
import { useState } from 'react';
import { HideButton, useHidden } from '../lib/hidden';
import { SPACE_SCREENS } from '../lib/spaceScreens';

const ICONS: Record<string, LucideIcon> = {
  planner: CalendarRange, idees: Lightbulb, focus: Timer, habits: Heart, bilan: CalendarCheck, boussole: Compass, proches: Cake,
  recentrage: Anchor, fonctionnement: UserRound, communication: MessageCircle, transformation: Sparkles, gratitude: HandHeart, hsp: Waves,
  tcc: Brain, notes: BookHeart, carnet: Feather, mediter: Flower2, bienetre: Leaf, astro: Star, sommeil: Moon, complements: Pill,
  coran: BookHeart, jardin: BookOpen, panda: PawPrint, culture: Clapperboard, lectures: BookOpen, envies: Gift,
};

/** En haut d'un espace : les écrans qui y sont rangés ; « Faire le tri » masque ceux que je n'utilise pas. */
export function SpaceLinks({ module, onGo }: { module: ModuleId; onGo: (id: string) => void }) {
  const { ids, items, restore } = useHidden();
  const [sorting, setSorting] = useState(false);
  const list = SPACE_SCREENS[module];
  if (!list?.length) return null;
  const hiddenHere = items.filter((x) => list.some((s) => 'screen:' + s.id === x.id));
  return <>
    <section className="shortcut-grid space-links" aria-label="Dans cet espace">
      {list.filter((s) => !ids.has('screen:' + s.id)).map((s) => { const Icon = ICONS[s.id] ?? Sparkles;
        return sorting
          ? <div key={s.id} className="shortcut sorting"><span><Icon size={20} /></span><strong>{s.label}</strong><HideButton id={'screen:' + s.id} label={s.label} /></div>
          : <button key={s.id} className="shortcut" onClick={() => onGo(s.id)}><span><Icon size={20} /></span><strong>{s.label}</strong><small>{s.sub}</small></button>; })}
    </section>
    <p className="space-sort muted">
      <button className="link-btn" onClick={() => setSorting(!sorting)}>{sorting ? 'Terminer le tri' : 'Faire le tri'}</button>
      {hiddenHere.length > 0 && <> · {hiddenHere.length} écran(s) masqué(s) <button className="link-btn" onClick={() => void restore(hiddenHere.map((x) => x.id))}>Tout rétablir</button></>}
    </p>
  </>;
}

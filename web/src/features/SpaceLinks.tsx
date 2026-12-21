import { BookHeart, BookOpen, Brain, Cake, CalendarCheck, CalendarRange, Clapperboard, Compass, Feather, Flower2, Gift, HandHeart, Heart, Leaf, Lightbulb, MessageCircle, Moon, Pill, Sparkles, Star, Timer, Waves, Anchor, ChevronLeft, ChevronRight, UserRound, PawPrint, type LucideIcon } from 'lucide-react';
import type { ModuleId } from '../lib/cloud';
import { useState } from 'react';
import { HideButton, useHidden } from '../lib/hidden';
import { SPACE_SCREENS } from '../lib/spaceScreens';
import { screenAllowed, useFeatures } from '../lib/features';
import { byOrder, moved } from '../lib/tileOrder';

const ICONS: Record<string, LucideIcon> = {
  planner: CalendarRange, idees: Lightbulb, focus: Timer, habits: Heart, bilan: CalendarCheck, boussole: Compass, proches: Cake,
  recentrage: Anchor, fonctionnement: UserRound, communication: MessageCircle, transformation: Sparkles, gratitude: HandHeart, hsp: Waves,
  tcc: Brain, notes: BookHeart, carnet: Feather, mediter: Flower2, bienetre: Leaf, astro: Star, sommeil: Moon, complements: Pill,
  coran: BookHeart, jardin: BookOpen, panda: PawPrint, culture: Clapperboard, lectures: BookOpen, envies: Gift,
};

/** En haut d'un espace : les écrans qui y sont rangés ; « Faire le tri » masque ceux que je n'utilise pas. */
export function SpaceLinks({ module, onGo, order, onOrder }: { module: ModuleId; onGo: (id: string) => void; order?: string[]; onOrder?: (ids: string[]) => void }) {
  const { ids, items, restore } = useHidden();
  const [sorting, setSorting] = useState(false);
  const features = useFeatures();
  const all = SPACE_SCREENS[module]?.filter((s) => screenAllowed(s.id, features));
  if (!all?.length) return null;
  const list = byOrder(all, order, (s) => s.id);
  const visible = list.filter((s) => !ids.has('screen:' + s.id));
  const shift = (id: string, d: number) => onOrder?.(moved(visible.map((x) => x.id), visible.findIndex((x) => x.id === id), d));
  const hiddenHere = items.filter((x) => list.some((s) => 'screen:' + s.id === x.id));
  return <>
    <section className="shortcut-grid space-links" aria-label="Dans cet espace">
      {visible.map((s, i) => { const Icon = ICONS[s.id] ?? Sparkles;
        return sorting
          ? <div key={s.id} className="shortcut sorting"><span><Icon size={20} /></span><strong>{s.label}</strong><span className="sort-tools"><button className="icon-btn" aria-label={'Avancer ' + s.label} disabled={i === 0} onClick={() => shift(s.id, -1)}><ChevronLeft size={16} /></button><button className="icon-btn" aria-label={'Reculer ' + s.label} disabled={i === visible.length - 1} onClick={() => shift(s.id, 1)}><ChevronRight size={16} /></button><HideButton id={'screen:' + s.id} label={s.label} /></span></div>
          : <button key={s.id} className="shortcut" onClick={() => onGo(s.id)}><span><Icon size={20} /></span><strong>{s.label}</strong><small>{s.sub}</small></button>; })}
    </section>
    <p className="space-sort muted">
      <button className="link-btn" onClick={() => setSorting(!sorting)}>{sorting ? 'Terminer le tri' : 'Faire le tri'}</button>
      {hiddenHere.length > 0 && <> · {hiddenHere.length} écran(s) masqué(s) <button className="link-btn" onClick={() => void restore(hiddenHere.map((x) => x.id))}>Tout rétablir</button></>}
    </p>
  </>;
}

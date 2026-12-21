import { moodOf } from '../lib/rituals';
import {
  Apple, BatteryLow, Bed, Beef, BookHeart, BookOpen, BookOpenText, Brain, Brush, Building2, Cake, CalendarCheck, Carrot, Citrus, ClipboardList,
  Cloud, CloudRain, Coffee, Coins, Compass, CookingPot, Cookie, Croissant, CupSoda, Drumstick, Droplet, Dumbbell, Egg, EggFried, Feather, FileText, Fish,
  Flame, Folder, Gift, ListChecks, Pill, LineChart, Search, Settings2, Footprints, Gem, GlassWater, HandHeart, Headphones, Heart, History, IceCreamCone, Landmark, Languages, Leaf, Lightbulb, Mail,
  Meh, Milk, Moon, Mountain, Music, NotebookPen, Palette, PersonStanding, Phone, PhoneOff, Pizza, Popcorn, Salad, Sandwich, Smile, Soup, Sparkle,
  Sparkles, Sprout, Star, Sun, Sunrise, Target, TreePalm, Trees, Trophy, Users, Utensils, Wallet, Waves, Wheat,
} from 'lucide-react';

/** Icônes de l'app (traits fins, couleurs de la palette) à la place des emojis. */
export const GLYPHS = {
  apple: Apple, battery: BatteryLow, bed: Bed, beef: Beef, bookHeart: BookHeart, book: BookOpen, bookText: BookOpenText, brain: Brain, brush: Brush,
  city: Building2, cake: Cake, calendar: CalendarCheck, carrot: Carrot, citrus: Citrus, list: ClipboardList, cloud: Cloud, rain: CloudRain, coffee: Coffee,
  coins: Coins, compass: Compass, pot: CookingPot, cookie: Cookie, croissant: Croissant, drink: CupSoda, drumstick: Drumstick, drop: Droplet,
  dumbbell: Dumbbell, egg: Egg, eggFried: EggFried, feather: Feather, file: FileText, fish: Fish, flame: Flame, folder: Folder, steps: Footprints,
  gem: Gem, glass: GlassWater, handHeart: HandHeart, headphones: Headphones, heart: Heart, history: History, icecream: IceCreamCone, landmark: Landmark,
  languages: Languages, leaf: Leaf, idea: Lightbulb, mail: Mail, meh: Meh, milk: Milk, moon: Moon, mountain: Mountain, music: Music, notebook: NotebookPen,
  palette: Palette, stretch: PersonStanding, phone: Phone, phoneOff: PhoneOff, pizza: Pizza, popcorn: Popcorn, salad: Salad, sandwich: Sandwich,
  smile: Smile, soup: Soup, sparkle: Sparkle, sparkles: Sparkles, sprout: Sprout, star: Star, sun: Sun, sunrise: Sunrise, target: Target, palm: TreePalm,
  trees: Trees, trophy: Trophy, gift: Gift, listCheck: ListChecks, pill: Pill, chart: LineChart, search: Search, settings: Settings2, users: Users, utensils: Utensils, wallet: Wallet, waves: Waves, wheat: Wheat,
} as const;
export type GlyphName = keyof typeof GLYPHS;

const SCREEN_GLYPHS: [string[], GlyphName][] = [
  [['agenda'], 'calendar'], [['skincare'], 'drop'], [['mediter'], 'waves'], [['complement'], 'pill'], [['culture'], 'popcorn'],
  [['tcc', 'fonctionnement'], 'brain'], [['hypersensib', 'je me sens'], 'smile'], [['espaces'], 'folder'], [['jardin'], 'trees'],
  [['recentrage', 'boussole'], 'compass'], [['communication'], 'mail'], [['habitude'], 'leaf'], [['racheter', 'listes'], 'listCheck'],
  [['parking'], 'idea'], [['meilleure version'], 'sparkles'], [['bien-etre', 'equilibre'], 'leaf'], [['bilan'], 'chart'],
  [['carnet', 'journal', 'notes'], 'notebook'], [['panda', 'challenges'], 'trophy'], [['mon jour', 'quotidien'], 'sun'],
  [['sommeil'], 'moon'], [['sante'], 'heart'], [['finances'], 'wallet'], [['cuisine'], 'pot'], [['decouvertes'], 'palm'],
  [['passions'], 'palette'], [['spiritualit'], 'moon'], [['sport'], 'dumbbell'], [['parametres'], 'settings'], [['assistant'], 'sparkles'],
];

/** Icône d'un grand titre d'écran ; retombe sur celle des titres de section. */
export function screenGlyph(text: string): GlyphName | null {
  const t = norm(text);
  return SCREEN_GLYPHS.find(([keys]) => keys.some((k) => t.includes(k)))?.[1] ?? sectionGlyph(text);
}

const norm = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'").toLowerCase().trim();

const FIELD_LABELS = ['duree', 'intensite', 'categorie', 'type d', 'repeter le', 'si possible', 'tenues'];
const SECTION_GLYPHS: [string[], GlyphName][] = [
  [['chercher'], 'search'],
  [['voyage', 'valise'], 'palm'],
  [['abonnement', 'epargne', 'budgets'], 'coins'],
  [['sauvegarde', 'integration', 'protection', 'compte personnel', 'consentement', 'notification'], 'settings'],
  [['repas', 'courses'], 'utensils'],
  [['video', 'mouvement'], 'stretch'],
  [['progression', 'carnet technique', 'parcours', 'apprentissage', 'developpement'], 'sprout'],
  [['historique', 'version'], 'history'],
  [['sante'], 'heart'],
  [['apercu'], 'sun'],
  [['reglage', 'confidential'], 'settings'],
  [['coran', 'verset', 'sourate', 'voyelle', 'lettres'], 'book'],
  [['hadith', 'chapitre', 'livre', 'lecture', 'livret'], 'bookText'],
  [['invocation', 'islam', 'spiritu', 'apres ', 'actes', 'bienfait', 'nom de la semaine'], 'handHeart'],
  [['astr', 'theme', 'planete', 'signe', 'maison', 'lune', 'transit', 'aspect', 'element', 'solaire', 'numerolog'], 'star'],
  [['nuit', 'soir', 'sommeil', 'demain', 'depose'], 'moon'],
  [['gratitude', 'merci', 'reconnaissante', 'garde', 'grandir'], 'heart'],
  [['humeur', 'ressenti', 'sens', 'sensibilit', 'besoin'], 'smile'],
  [['meteo'], 'cloud'],
  [['victoire', 'reussite', 'atteint', 'meilleur', 'tenues'], 'trophy'],
  [['objectif', 'priorit', 'action', 'focus', 'concentration', 'vigilance', 'to-do', 'oublier'], 'target'],
  [['budget', 'depense', 'operation'], 'wallet'],
  [['habitude', 'routine', 'rituel', 'geste', 'selfcare', 'that girl', 'transition'], 'leaf'],
  [['chemin', 'boussole', 'vision', 'valeur', 'qui je suis', 'compte pour moi', 'intention'], 'compass'],
  [['proche', 'liens', 'personne', 'anniversaire'], 'users'],
  [['cadeau'], 'gift'],
  [['sport', 'seance'], 'dumbbell'],
  [['ingredient', 'garde-manger', 'preparation'], 'pot'],
  [['pause', 'calme', 'respir', 'ecoute'], 'waves'],
  [['favori', 'prefere'], 'star'],
  [['souhait', 'envie'], 'gem'],
  [['energie'], 'flame'],
  [['force'], 'sprout'],
  [['mesure', 'evolution', 'taux', 'par categorie'], 'chart'],
  [['pensee', 'piege', 'bloque', 'question', 'reflexion', 'comprendre', 'pourquoi', 'idee', 'transit'], 'idea'],
  [['accord', 'phrase', 'mot de', 'citation', 'regle'], 'feather'],
  [['journal', 'synthese', 'relecture', 'notes', 'page', 'fiche'], 'notebook'],
  [['matin', 'jour', 'aujourd', 'en ce moment', 'tout de suite'], 'sun'],
  [['mois', 'semaine', 'planning', 'rendez-vous', 'planner', 'annee', 'calendrier'], 'calendar'],
];

/** Icône d'un titre de section, choisie d'après ses mots ; rien pour les petits libellés de champ. */
export function sectionGlyph(text: string): GlyphName | null {
  const t = norm(text);
  if (!t || FIELD_LABELS.some((f) => t.startsWith(f))) return null;
  return SECTION_GLYPHS.find(([keys]) => keys.some((k) => t.includes(k)))?.[1] ?? 'sparkle';
}

/** Teintes de la palette : fond doux + trait. */
export const TINTS = {
  caramel: ['#F5ECDF', '#A47F55'], sauge: ['#E2EDD9', '#5F8250'], rose: ['#F8E3E3', '#B46A72'], chocolat: ['#F2E6E0', '#755F53'],
  or: ['#F7EDD3', '#A7792E'], ardoise: ['#EEE8E4', '#6F6560'], lilas: ['#F6E4EA', '#A6667F'], terre: ['#F6E6DC', '#A8694A'],
} as const;
export type Tint = keyof typeof TINTS;

export function Glyph({ name, tint = 'chocolat', size = 18, badge = 0, label }: { name: GlyphName | string; tint?: Tint; size?: number; badge?: number; label?: string }) {
  const Icon = GLYPHS[name as GlyphName] ?? Sparkle;
  const [bg, ink] = TINTS[tint];
  const icon = <Icon size={size} strokeWidth={1.7} color={ink} aria-hidden={label ? undefined : true} aria-label={label} />;
  return badge ? <span className="glyph-badge" style={{ width: badge, height: badge, background: bg }}>{icon}</span> : icon;
}

/** Icône d'humeur (Mon jour ou Bien-être), dans un rond teinté. */
export function MoodIcon({ mood, size = 18, badge = 0 }: { mood: unknown; size?: number; badge?: number }) {
  const m = moodOf(mood);
  return m ? <Glyph name={m.icon} tint={m.tint} size={size} badge={badge} label={m.value} /> : null;
}

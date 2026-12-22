/**
 * Mon thème astral : le ciel de naissance (enregistré dans mes données, jamais dans le code), les repères pour comprendre
 * (signes, planètes, maisons, aspects) et les lectures reformulées de mon thème Evozen.
 */
import type { Entry } from './cloud';
import { persona } from './persona';

export const ASTRO_KIND = 'theme_astral';

export type SignId = 'belier' | 'taureau' | 'gemeaux' | 'cancer' | 'lion' | 'vierge' | 'balance' | 'scorpion' | 'sagittaire' | 'capricorne' | 'verseau' | 'poissons';
export type PlanetId = 'soleil' | 'lune' | 'mercure' | 'venus' | 'mars' | 'jupiter' | 'saturne' | 'uranus' | 'neptune' | 'pluton' | 'noeud_nord' | 'noeud_sud' | 'ascendant';
export type Element = 'Feu' | 'Terre' | 'Air' | 'Eau';
export type Mode = 'Cardinal' | 'Fixe' | 'Mutable';

export type Sign = { id: SignId; label: string; abbr: string; element: Element; mode: Mode; maitre: string; mots: string[]; essence: string; ombre: string };
export const SIGNS: Sign[] = [
  { id: 'belier', label: 'Bélier', abbr: 'Bél', element: 'Feu', mode: 'Cardinal', maitre: 'Mars', mots: ['élan', 'courage', 'initiative'], essence: 'L’énergie du commencement : oser, ouvrir la voie, agir vite.', ombre: 'Impatience, impulsivité.' },
  { id: 'taureau', label: 'Taureau', abbr: 'Tau', element: 'Terre', mode: 'Fixe', maitre: 'Vénus', mots: ['stabilité', 'sensualité', 'constance'], essence: 'Construire dans la durée, savourer, sécuriser ce qui compte.', ombre: 'Entêtement, peur du changement.' },
  { id: 'gemeaux', label: 'Gémeaux', abbr: 'Gém', element: 'Air', mode: 'Mutable', maitre: 'Mercure', mots: ['curiosité', 'échange', 'adaptation'], essence: 'Relier les idées et les gens, apprendre, communiquer avec légèreté.', ombre: 'Dispersion, nervosité.' },
  { id: 'cancer', label: 'Cancer', abbr: 'Can', element: 'Eau', mode: 'Cardinal', maitre: 'la Lune', mots: ['protection', 'sensibilité', 'racines'], essence: 'Prendre soin, créer un cocon, nourrir les liens du cœur.', ombre: 'Susceptibilité, repli.' },
  { id: 'lion', label: 'Lion', abbr: 'Lio', element: 'Feu', mode: 'Fixe', maitre: 'le Soleil', mots: ['rayonnement', 'générosité', 'confiance'], essence: 'Briller, créer, donner du cœur et inspirer.', ombre: 'Besoin d’admiration, orgueil.' },
  { id: 'vierge', label: 'Vierge', abbr: 'Vie', element: 'Terre', mode: 'Mutable', maitre: 'Mercure', mots: ['précision', 'service', 'amélioration'], essence: 'Analyser, organiser, rendre utile et soigner les détails.', ombre: 'Perfectionnisme, autocritique.' },
  { id: 'balance', label: 'Balance', abbr: 'Bal', element: 'Air', mode: 'Cardinal', maitre: 'Vénus', mots: ['harmonie', 'lien', 'justice'], essence: 'Chercher l’équilibre, la beauté et l’accord avec l’autre.', ombre: 'Indécision, peur du conflit.' },
  { id: 'scorpion', label: 'Scorpion', abbr: 'Sco', element: 'Eau', mode: 'Fixe', maitre: 'Pluton (et Mars)', mots: ['intensité', 'profondeur', 'transformation'], essence: 'Aller au fond des choses, se transformer, vivre avec intensité.', ombre: 'Contrôle, méfiance.' },
  { id: 'sagittaire', label: 'Sagittaire', abbr: 'Sag', element: 'Feu', mode: 'Mutable', maitre: 'Jupiter', mots: ['aventure', 'sens', 'optimisme'], essence: 'Explorer, comprendre le monde, viser loin avec foi et enthousiasme.', ombre: 'Excès, besoin de fuir les contraintes.' },
  { id: 'capricorne', label: 'Capricorne', abbr: 'Cap', element: 'Terre', mode: 'Cardinal', maitre: 'Saturne', mots: ['ambition', 'discipline', 'persévérance'], essence: 'Bâtir pas à pas, assumer ses responsabilités, viser le sommet.', ombre: 'Rigidité, dureté envers soi.' },
  { id: 'verseau', label: 'Verseau', abbr: 'Ver', element: 'Air', mode: 'Fixe', maitre: 'Uranus (et Saturne)', mots: ['liberté', 'originalité', 'collectif'], essence: 'Innover, penser autrement, servir le groupe et l’avenir.', ombre: 'Distance, indépendance excessive.' },
  { id: 'poissons', label: 'Poissons', abbr: 'Poi', element: 'Eau', mode: 'Mutable', maitre: 'Neptune (et Jupiter)', mots: ['intuition', 'compassion', 'imaginaire'], essence: 'Ressentir, rêver, se relier à plus grand que soi.', ombre: 'Flou, oubli de soi.' },
];
export const signOf = (id: string) => SIGNS.find((s) => s.id === id);
export const signIndex = (id: SignId) => SIGNS.findIndex((s) => s.id === id);

export type Planet = { id: PlanetId; label: string; abbr: string; domaine: string; question: string; perso: boolean };
export const PLANETS: Planet[] = [
  { id: 'soleil', label: 'Soleil', abbr: 'So', domaine: 'L’identité, la vitalité, ce qui me fait briller.', question: 'Qu’est-ce qui me donne de l’énergie et du sens ?', perso: true },
  { id: 'lune', label: 'Lune', abbr: 'Lu', domaine: 'Les émotions, les besoins profonds, ce qui me sécurise.', question: 'De quoi ai-je besoin pour me sentir bien ?', perso: true },
  { id: 'mercure', label: 'Mercure', abbr: 'Me', domaine: 'La pensée, la parole, l’apprentissage.', question: 'Comment est-ce que je pense et communique ?', perso: true },
  { id: 'venus', label: 'Vénus', abbr: 'Vé', domaine: 'L’amour, le goût, les plaisirs, la valeur que je me donne.', question: 'Comment est-ce que j’aime et j’aime être aimée ?', perso: true },
  { id: 'mars', label: 'Mars', abbr: 'Ma', domaine: 'L’action, le désir, la façon de se battre.', question: 'Comment est-ce que j’agis et je m’affirme ?', perso: true },
  { id: 'jupiter', label: 'Jupiter', abbr: 'Ju', domaine: 'L’expansion, la chance, la confiance, la sagesse.', question: 'Où est-ce que je grandis le plus facilement ?', perso: false },
  { id: 'saturne', label: 'Saturne', abbr: 'Sa', domaine: 'La structure, les limites, la maturité qui se gagne avec le temps.', question: 'Où dois-je construire avec patience ?', perso: false },
  { id: 'uranus', label: 'Uranus', abbr: 'Ur', domaine: 'Le changement, l’originalité, la liberté (planète de génération).', question: 'Où ai-je besoin d’innover ?', perso: false },
  { id: 'neptune', label: 'Neptune', abbr: 'Ne', domaine: 'Le rêve, l’intuition, la compassion (planète de génération).', question: 'Où suis-je inspirée, et où dois-je rester lucide ?', perso: false },
  { id: 'pluton', label: 'Pluton', abbr: 'Pl', domaine: 'La transformation profonde, le pouvoir, les renaissances.', question: 'Qu’est-ce qui me transforme ?', perso: false },
  { id: 'noeud_nord', label: 'Nœud nord', abbr: 'NN', domaine: 'La direction d’évolution, ce vers quoi grandir.', question: 'Vers quoi ai-je envie d’avancer ?', perso: false },
  { id: 'noeud_sud', label: 'Nœud sud', abbr: 'NS', domaine: 'Les acquis, la zone de confort à dépasser doucement.', question: 'Sur quels acquis m’appuyer sans m’y enfermer ?', perso: false },
  { id: 'ascendant', label: 'Ascendant', abbr: 'AS', domaine: 'La façon d’entrer en relation avec le monde, la première impression.', question: 'Comment est-ce que j’aborde la vie ?', perso: true },
];
export const planetOf = (id: string) => PLANETS.find((p) => p.id === id);

export type House = { n: number; nom: string; domaine: string };
export const HOUSES: House[] = [
  { n: 1, nom: 'Maison I', domaine: 'Soi, le corps, l’allure, la façon de se lancer.' },
  { n: 2, nom: 'Maison II', domaine: 'L’argent, les ressources, ce que je valorise, l’estime de soi.' },
  { n: 3, nom: 'Maison III', domaine: 'La communication, les apprentissages, l’entourage proche, les petits trajets.' },
  { n: 4, nom: 'Maison IV', domaine: 'Le foyer, la famille, les racines, la sécurité intérieure.' },
  { n: 5, nom: 'Maison V', domaine: 'La créativité, le plaisir, les loisirs, l’amour, les enfants.' },
  { n: 6, nom: 'Maison VI', domaine: 'Le travail au quotidien, les routines, la santé, le service.' },
  { n: 7, nom: 'Maison VII', domaine: 'Le couple, les associations, l’autre en face de moi.' },
  { n: 8, nom: 'Maison VIII', domaine: 'Les transformations, l’intimité, les ressources partagées.' },
  { n: 9, nom: 'Maison IX', domaine: 'Les voyages lointains, la foi, les études, la quête de sens.' },
  { n: 10, nom: 'Maison X', domaine: 'La carrière, la réputation, la vocation, les accomplissements.' },
  { n: 11, nom: 'Maison XI', domaine: 'Les amis, les réseaux, les projets collectifs, les espoirs.' },
  { n: 12, nom: 'Maison XII', domaine: 'L’intériorité, le repos, le spirituel, ce qui se vit en retrait.' },
];
export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export type AspectType = { id: string; label: string; angle: number; nature: 'fluide' | 'tendu' | 'ajustement' | 'fusion'; sens: string };
export const ASPECTS: AspectType[] = [
  { id: 'conjonction', label: 'Conjonction', angle: 0, nature: 'fusion', sens: 'Deux énergies mêlées : elles agissent ensemble, pour le meilleur et le plus intense.' },
  { id: 'semi-sextile', label: 'Semi-sextile', angle: 30, nature: 'fluide', sens: 'Un petit lien facilitant, discret mais utile.' },
  { id: 'semi-carre', label: 'Semi-carré', angle: 45, nature: 'tendu', sens: 'Une friction légère qui pousse à ajuster et à agir.' },
  { id: 'sextile', label: 'Sextile', angle: 60, nature: 'fluide', sens: 'Une opportunité : les deux énergies coopèrent si on s’en sert.' },
  { id: 'carre', label: 'Carré', angle: 90, nature: 'tendu', sens: 'Un défi moteur : une tension qui fait grandir.' },
  { id: 'trigone', label: 'Trigone', angle: 120, nature: 'fluide', sens: 'Une facilité naturelle, un talent qui coule de source.' },
  { id: 'quinconce', label: 'Quinconce', angle: 150, nature: 'ajustement', sens: 'Deux besoins qui ne se comprennent pas d’emblée : il faut sans cesse réajuster.' },
  { id: 'opposition', label: 'Opposition', angle: 180, nature: 'tendu', sens: 'Deux pôles à équilibrer, souvent révélés à travers les autres.' },
];
export const ORB = 5;

export type Placement = { id: PlanetId; sign: SignId; deg: number; house?: number; retro?: boolean };
export type Chart = { label?: string; naissance?: string; placements: Placement[] };

/** Longitude écliptique (0 à 360°). */
export const lonOf = (p: Placement) => signIndex(p.sign) * 30 + p.deg;
export const degLabel = (deg: number) => { const d = Math.floor(deg), m = Math.round((deg - d) * 60); return String(m === 60 ? d + 1 : d).padStart(2, '0') + '°' + String(m === 60 ? 0 : m).padStart(2, '0'); };

/** Aspects du ciel de naissance, calculés à partir des positions (orbe de 5°), avec leur puissance (100 % = exact). */
export function aspectsOf(chart: Chart) {
  const ps = chart.placements.filter((p) => p.id !== 'noeud_sud');
  const out: { a: Placement; b: Placement; type: AspectType; orb: number; power: number }[] = [];
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
    const a = ps[i]!, b = ps[j]!;
    if ((a.id === 'noeud_nord' && b.id === 'ascendant') || (b.id === 'noeud_nord' && a.id === 'ascendant')) continue;
    let d = Math.abs(lonOf(a) - lonOf(b)) % 360; if (d > 180) d = 360 - d;
    for (const t of ASPECTS) { const orb = Math.abs(d - t.angle); if (orb <= ORB) { out.push({ a, b, type: t, orb: Math.round(orb * 100) / 100, power: Math.round((1 - orb / ORB) * 100) }); break; } }
  }
  return out.sort((x, y) => y.power - x.power);
}

/** Équilibre des éléments et des modes (planètes personnelles et ascendant comptent double). */
export function balanceOf(chart: Chart) {
  const el: Record<Element, number> = { Feu: 0, Terre: 0, Air: 0, Eau: 0 }, mo: Record<Mode, number> = { Cardinal: 0, Fixe: 0, Mutable: 0 };
  for (const p of chart.placements) {
    if (p.id === 'noeud_nord' || p.id === 'noeud_sud') continue;
    const s = signOf(p.sign)!, w = planetOf(p.id)?.perso ? 2 : 1;
    el[s.element] += w; mo[s.mode] += w;
  }
  const top = <T extends string>(r: Record<T, number>) => (Object.entries(r) as [T, number][]).sort((a, b) => b[1] - a[1]);
  return { elements: top(el), modes: top(mo) };
}
/** Maisons les plus habitées. */
export function housesOf(chart: Chart) {
  const m = new Map<number, Placement[]>();
  for (const p of chart.placements) if (p.house && p.id !== 'ascendant' && p.id !== 'noeud_sud') m.set(p.house, [...(m.get(p.house) ?? []), p]);
  return [...m.entries()].sort((a, b) => b[1].length - a[1].length || a[0] - b[0]);
}

const SIGN_WORDS: Record<string, SignId> = { 'bélier': 'belier', taureau: 'taureau', 'gémeaux': 'gemeaux', cancer: 'cancer', lion: 'lion', vierge: 'vierge', balance: 'balance', scorpion: 'scorpion', sagittaire: 'sagittaire', capricorne: 'capricorne', verseau: 'verseau', poissons: 'poissons' };
const PLANET_WORDS: [string, PlanetId][] = [['Nœud nord', 'noeud_nord'], ['Nœud sud', 'noeud_sud'], ['Soleil', 'soleil'], ['Lune', 'lune'], ['Mercure', 'mercure'], ['Vénus', 'venus'], ['Mars', 'mars'], ['Jupiter', 'jupiter'], ['Saturne', 'saturne'], ['Uranus', 'uranus'], ['Neptune', 'neptune'], ['Pluton', 'pluton']];
const ROMAN_N: Record<string, number> = Object.fromEntries(ROMAN.map((r, i) => [r, i]).filter(([r]) => r));
/** Lit le tableau « Planètes du ciel de naissance » et l'ascendant d'un thème Evozen copié-collé. */
export function parseEvozen(text: string): Chart | null {
  const t = text.replace(/ /g, ' ').replace(/Noeud/g, 'Nœud'), placements: Placement[] = [];
  const signs = Object.keys(SIGN_WORDS).join('|');
  for (const [word, id] of PLANET_WORDS) {
    const m = new RegExp(word + '\\s+(R\\s+)?(' + signs + ')\\s+(\\d{1,2})°(\\d{2})\\s+(XII|XI|X|IX|VIII|VII|VI|V|IV|III|II|I)\\b', 'i').exec(t);
    if (m) placements.push({ id, sign: SIGN_WORDS[m[2]!.toLowerCase()]!, deg: Number(m[3]) + Number(m[4]) / 60, house: ROMAN_N[m[5]!.toUpperCase()], retro: Boolean(m[1]) });
  }
  const asc = new RegExp('Ascendant\\s+(' + signs + ')[\\s\\S]{0,80}?(\\d{1,2})°(\\d{2})', 'i').exec(t);
  if (asc) placements.push({ id: 'ascendant', sign: SIGN_WORDS[asc[1]!.toLowerCase()]!, deg: Number(asc[2]) + Number(asc[3]) / 60, house: 1 });
  const birth = /Né·?e? le ([^\n]+?)(?:\n|$)/.exec(t)?.[1]?.trim();
  return placements.filter((p) => p.id !== 'ascendant').length >= 5 ? { placements, naissance: birth } : null;
}

/** Mon thème enregistré (le plus récent). */
export function chartOf(entries: Entry[]): { entry: Entry; chart: Chart } | null {
  const e = entries.filter((x) => x.kind === ASTRO_KIND && !x.data.proche).sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0];
  const ps = e && Array.isArray(e.data.placements) ? (e.data.placements as Placement[]).filter((p) => signOf(p.sign) && planetOf(p.id)) : [];
  return e && ps.length ? { entry: e, chart: { placements: ps, label: String(e.data.label ?? ''), naissance: String(e.data.naissance ?? '') } } : null;
}

export { LECTURES, type Lecture } from '../../supabase/functions/push-reminders/astroLectures';
import { cleDuJourDe, LECTURES, type Lecture } from '../../supabase/functions/push-reminders/astroLectures';

const aspectKey = (a: PlanetId, t: string, b: PlanetId) => a + '-' + t + '-' + b;
/** Lecture d'un placement en signe, en maison ou d'un aspect (dans un sens ou dans l'autre). */
export const lectureSigne = (p: Placement) => LECTURES[p.id + '-' + p.sign];
export const lectureMaison = (p: Placement) => (p.house ? LECTURES[p.id + '-m' + p.house] : undefined);
export const lectureAspect = (a: PlanetId, t: string, b: PlanetId) => LECTURES[aspectKey(a, t, b)] ?? LECTURES[aspectKey(b, t, a)];

/** Lecture générale quand mon thème Evozen ne la détaille pas : la planète, colorée par le signe. */
export function lectureGenerique(p: Placement): Lecture {
  const pl = planetOf(p.id)!, s = signOf(p.sign)!;
  return { titre: pl.label + ' en ' + s.label, essentiel: pl.domaine + ' Ici, cette énergie prend la couleur du ' + s.label + ' : ' + s.essence.charAt(0).toLowerCase() + s.essence.slice(1),
    forces: s.mots.map((m) => m.charAt(0).toUpperCase() + m.slice(1)), vigilance: [s.ombre], conseil: 'Observe comment ' + s.mots[0] + ' s’exprime dans ce domaine de ta vie.', question: pl.question };
}

/** La synthèse de mon thème, construite à partir de ses dominantes. */
export function syntheseOf(chart: Chart) {
  const get = (id: PlanetId) => chart.placements.find((p) => p.id === id);
  const so = get('soleil'), lu = get('lune'), as = get('ascendant'), b = balanceOf(chart), h = housesOf(chart);
  const trio = [so && 'Soleil en ' + signOf(so.sign)!.label, lu && 'Lune en ' + signOf(lu.sign)!.label, as && 'Ascendant ' + signOf(as.sign)!.label].filter(Boolean).join(' · ');
  const [el1, el2] = b.elements, [mo1] = b.modes, [h1] = h;
  return { trio, element: el1![0], element2: el2![0], mode: mo1![0], maison: h1 ? { n: h1[0], planetes: h1[1].map((p) => planetOf(p.id)!.label) } : null };
}

export const ELEMENT_SENS: Record<Element, string> = { Feu: 'élan, enthousiasme, confiance', Terre: 'concret, constance, sens pratique', Air: 'idées, échanges, liens', Eau: 'émotions, intuition, empathie' };
export const MODE_SENS: Record<Mode, string> = { Cardinal: 'initier, lancer les projets', Fixe: 'tenir, approfondir, stabiliser', Mutable: 's’adapter, transmettre, évoluer' };

/** Une clé du jour : un conseil de mon thème, qui change chaque jour. */
export const cleDuJour = (chart: Chart, day: string) => cleDuJourDe(chart.placements, day);

/** Pistes concrètes tirées de mon thème, par domaine de vie. */
export const PISTES: { domaine: string; points: string[] }[] = [
  { domaine: 'Travail et organisation', points: ['Cinq planètes en maison VI : ton quotidien, tes routines et ta façon de travailler sont un terrain central.', 'Tes atouts : rigueur, méthode, solutions originales, sens du service.', 'Ton défi : garder de la souplesse et ne pas te surcharger par dévouement.'] },
  { domaine: 'Amour et relations', points: ['Ascendant Lion et Vénus en Sagittaire en maison V : chaleur, joie, passion, envie de partager des aventures.', 'Lune en maison XI : tes amis sont une famille choisie.', 'Ton défi : accepter la critique, offrir de la constance, apaiser les émotions intenses.'] },
  { domaine: 'Argent', points: ['Jupiter en maison II : du flair pour les opportunités.', 'Soleil en Capricorne : prudence et vision long terme.', 'Ton défi : ni peur de manquer, ni dépense impulsive : un budget, puis l’audace.'] },
  { domaine: 'Bien-être et santé', points: ['Intérêt naturel pour la santé, la nutrition et les routines saines.', 'Risque de surmenage et d’inquiétude : prévois de vrais temps de repos.', 'Des activités créatives et des moments de retrait te ressourcent.'] },
  { domaine: 'Croissance personnelle', points: ['Jupiter en trigone avec Uranus et Neptune : chance, intuition, idées neuves qui se concrétisent.', 'Mars en semi-sextile avec Saturne : de petits pas réguliers te mènent loin.', 'Mars et Lune en tension avec Pluton : apprendre à canaliser l’intensité et le besoin de contrôle.'] },
];

/* ---------- Cycles de la Lune (Meeus, Astronomical Algorithms, chap. 49) et Soleil ---------- */
const rad = (d: number) => (d * Math.PI) / 180;
/** Date (UTC) d'une nouvelle lune (phase 0) ou d'une pleine lune (phase 0.5) pour le lunaison k depuis janvier 2000. */
export function moonPhaseDate(k: number, phase: 0 | 0.5) {
  const kk = k + phase, T = kk / 1236.85, T2 = T * T;
  const M = rad(2.5534 + 29.1053567 * kk - 0.0000014 * T2), Mp = rad(201.5643 + 385.81693528 * kk + 0.0107582 * T2);
  const F = rad(160.7108 + 390.67050284 * kk - 0.0016118 * T2), Om = rad(124.7746 - 1.56375588 * kk + 0.0020672 * T2), E = 1 - 0.002516 * T - 0.0000074 * T2;
  const c = phase === 0 ? [-0.4072, 0.17241, 0.01608, 0.01039, 0.00739, -0.00514, 0.00208] : [-0.40614, 0.17302, 0.01614, 0.01043, 0.00734, -0.00515, 0.00209];
  const corr = c[0]! * Math.sin(Mp) + c[1]! * E * Math.sin(M) + c[2]! * Math.sin(2 * Mp) + c[3]! * Math.sin(2 * F) + c[4]! * E * Math.sin(Mp - M) + c[5]! * E * Math.sin(Mp + M) + c[6]! * E * E * Math.sin(2 * M)
    - 0.00111 * Math.sin(Mp - 2 * F) - 0.00057 * Math.sin(Mp + 2 * F) + 0.00056 * E * Math.sin(2 * Mp + M) - 0.00042 * Math.sin(3 * Mp) + 0.00042 * E * Math.sin(M + 2 * F)
    + 0.00038 * E * Math.sin(M - 2 * F) - 0.00024 * E * Math.sin(2 * Mp - M) - 0.00017 * Math.sin(Om);
  const jde = 2451550.09766 + 29.530588861 * kk + 0.00015437 * T2 + corr;
  return new Date((jde - 2440587.5) * 86_400_000 - 69_000);
}
/** Longitude écliptique apparente du Soleil (précision de l'ordre du centième de degré). */
export function sunLongitude(date: Date) {
  const T = ((date.getTime() / 86_400_000 + 2440587.5) - 2451545) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T, M = rad(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const C = (1.914602 - 0.004817 * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  return (((L0 + C - 0.00569 - 0.00478 * Math.sin(rad(125.04 - 1934.136 * T))) % 360) + 360) % 360;
}
const signAt = (lon: number) => SIGNS[Math.floor(lon / 30) % 12]!;
export type Lunaison = { type: 'nouvelle' | 'pleine'; date: Date; sign: Sign; deg: number; touche: Placement[] };
/** Les nouvelles et pleines lunes à venir, avec leur signe et les planètes de mon thème qu'elles touchent (à moins de 5°). */
export function lunaisons(from: Date, count: number, chart?: Chart): Lunaison[] {
  let k = Math.floor((from.getTime() - Date.UTC(2000, 0, 6)) / (29.530588861 * 86_400_000)) - 1;
  const out: Lunaison[] = [];
  while (out.length < count && k < 100000) {
    for (const phase of [0, 0.5] as const) {
      const date = moonPhaseDate(k, phase);
      if (date < from) continue;
      const lon = (sunLongitude(date) + (phase ? 180 : 0)) % 360;
      const touche = (chart?.placements ?? []).filter((p) => p.id !== 'noeud_sud' && Math.min(Math.abs(lonOf(p) - lon), 360 - Math.abs(lonOf(p) - lon)) <= ORB);
      out.push({ type: phase ? 'pleine' : 'nouvelle', date, sign: signAt(lon), deg: lon % 30, touche });
    }
    k++;
  }
  return out.slice(0, count);
}

/* ---------- Anniversaire solaire ---------- */
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
/** Date de naissance lue dans « 17 janvier 1992 à 18h25… ». */
export function birthOf(chart: Chart) {
  const m = /(\d{1,2})\s+([a-zéû]+)\s+(\d{4})/i.exec(chart.naissance ?? '');
  const mo = m ? MONTHS.indexOf(m[2]!.toLowerCase()) : -1;
  return m && mo >= 0 ? { day: Number(m[1]), month: mo + 1, year: Number(m[3]) } : null;
}
/** Jours avant mon prochain anniversaire solaire (0 = aujourd'hui) et l'âge que j'aurai. */
export function solarReturn(chart: Chart, today: string) {
  const b = birthOf(chart);
  if (!b) return null;
  const y = Number(today.slice(0, 4)), at = (yy: number) => yy + '-' + String(b.month).padStart(2, '0') + '-' + String(b.day).padStart(2, '0');
  const next = at(y) >= today ? at(y) : at(y + 1);
  return { date: next, days: Math.round((Date.parse(next + 'T12:00:00Z') - Date.parse(today + 'T12:00:00Z')) / 86_400_000), age: Number(next.slice(0, 4)) - b.year };
}

/* ---------- Compatibilité avec un proche ---------- */
const COMPATIBLES: Record<Element, Element[]> = { Feu: ['Feu', 'Air'], Air: ['Air', 'Feu'], Terre: ['Terre', 'Eau'], Eau: ['Eau', 'Terre'] };
const PERSO: PlanetId[] = ['soleil', 'lune', 'mercure', 'venus', 'mars', 'ascendant'];
/** Affinités entre deux thèmes : éléments des points personnels et aspects majeurs entre nos planètes personnelles. */
export function synastry(me: Chart, other: Chart) {
  const get = (c: Chart, id: PlanetId) => c.placements.find((p) => p.id === id);
  const pairs = (['soleil', 'lune', 'ascendant', 'venus', 'mars'] as PlanetId[]).flatMap((id) => { const a = get(me, id), b = get(other, id); if (!a || !b) return [];
    const ea = signOf(a.sign)!.element, eb = signOf(b.sign)!.element; return [{ id, a, b, accord: COMPATIBLES[ea].includes(eb) }]; });
  const majors = ASPECTS.filter((t) => ['conjonction', 'sextile', 'carre', 'trigone', 'opposition'].includes(t.id));
  const aspects: { a: Placement; b: Placement; type: AspectType; power: number }[] = [];
  for (const a of me.placements.filter((p) => PERSO.includes(p.id))) for (const b of other.placements.filter((p) => PERSO.includes(p.id))) {
    let d = Math.abs(lonOf(a) - lonOf(b)) % 360; if (d > 180) d = 360 - d;
    for (const t of majors) { const orb = Math.abs(d - t.angle); if (orb <= ORB) { aspects.push({ a, b, type: t, power: Math.round((1 - orb / ORB) * 100) }); break; } }
  }
  return { pairs, aspects: aspects.sort((x, y) => y.power - x.power), score: pairs.filter((p) => p.accord).length };
}
/** Les thèmes de mes proches (même format, avec leur prénom). */
export const prochesCharts = (entries: Entry[]) => entries.filter((e) => e.kind === ASTRO_KIND && typeof e.data.proche === 'string' && e.data.proche)
  .map((e) => ({ entry: e, nom: String(e.data.proche), chart: { placements: ((e.data.placements as Placement[]) ?? []).filter((p) => signOf(p.sign) && planetOf(p.id)), naissance: String(e.data.naissance ?? '') } as Chart }));

/* ---------- Habitudes et outils inspirés de mon thème ---------- */
export type HabitIdea = { title: string; why: string; icon: string; freq: 'daily' | 'week'; n?: number; source: string };
export const HABITUDES_THEME: HabitIdea[] = [
  { title: 'Une vraie pause par jour', why: 'Pour que ma détermination ne devienne pas du surmenage.', icon: 'bed', freq: 'daily', source: 'Mars et Soleil en Capricorne, Saturne en maison VI' },
  { title: 'Une activité créative', why: 'Dessiner, écrire, danser, photographier : ma joie de vivre s’y exprime.', icon: 'palette', freq: 'week', n: 2, source: 'Vénus et Mars en maison V, Jupiter trigone Neptune' },
  { title: 'Appeler ou voir une amie', why: 'Mes amis sont ma famille choisie.', icon: 'heart', freq: 'week', n: 2, source: 'Lune en maison XI' },
  { title: 'Un moment calme sans écran', why: 'Me protéger de la surcharge et poser des limites.', icon: 'phoneOff', freq: 'daily', source: 'Neptune en maison VI' },
  { title: 'Faire le point sur mon budget', why: 'Allier mon flair et ma prudence : un plan, puis l’audace.', icon: 'target', freq: 'week', n: 1, source: 'Jupiter en maison II, Soleil en Capricorne' },
  { title: 'Un moment spontané', why: 'Laisser de la place à l’imprévu, là où je planifie tout.', icon: 'sprout', freq: 'week', n: 1, source: 'Jupiter en Vierge' },
  { title: 'Trois lignes sur ce que je ressens', why: 'Nommer et apaiser les émotions intenses avant d’agir.', icon: 'feather', freq: 'daily', source: 'Lune en quinconce avec Pluton' },
  { title: '20 minutes d’apprentissage approfondi', why: 'Donner un fil conducteur à ma curiosité.', icon: 'book', freq: 'daily', source: 'Lune en Gémeaux' },
];
export type TccLien = { vigilance: string; source: string; distorsion: string; outil: string; nom: string; jardin: number };
export const TCC_THEME: TccLien[] = [
  { vigilance: 'Perfectionnisme, sévérité envers moi', source: 'Soleil en maison VI, Mars en Capricorne', distorsion: 'Les « il faut », « je dois »', outil: 'Colonnes de Beck', nom: 'ar-Rahîm', jardin: 14 },
  { vigilance: 'Peur de manquer', source: 'Soleil en Capricorne', distorsion: 'Erreur de voyance', outil: 'Trier une inquiétude', nom: 'ar-Razzâq', jardin: 7 },
  { vigilance: 'Soupçonner des intentions cachées', source: 'Mercure en semi-carré avec Pluton', distorsion: 'Lecture de pensée', outil: 'Colonnes de Beck', nom: 'al-‘Alîm', jardin: 272 },
  { vigilance: 'Émotions très intenses', source: 'Lune en quinconce avec Pluton', distorsion: 'Raisonnement émotionnel', outil: 'Analyse ABC', nom: 'as-Salâm', jardin: 74 },
  { vigilance: 'Difficulté à recevoir une critique', source: 'Ascendant Lion', distorsion: 'Étiquetage', outil: 'Expérience comportementale', nom: 'al-Hakîm', jardin: 71 },
  { vigilance: 'Surcharge, difficulté à poser des limites', source: 'Neptune en maison VI, Lune en maison XI', distorsion: 'Personnalisation', outil: 'Résolution de problèmes', nom: 'al-Wakîl', jardin: 14 },
];

/** Le cadre donné au coach IA quand je lui pose une question sur mon thème (seulement à ma demande). */
export function coachTheme(chart: Chart, numero?: string) {
  const s = syntheseOf(chart);
  const pos = chart.placements.map((p) => planetOf(p.id)!.label + ' en ' + signOf(p.sign)!.label + (p.house ? ' (maison ' + ROMAN[p.house] + ')' : '')).join(', ');
  const cles = chart.placements.flatMap((p) => [lectureSigne(p), lectureMaison(p)]).filter((l): l is Lecture => Boolean(l)).map((l) => '- ' + l.titre + ' : ' + l.essentiel).join('\n');
  return ['Tu accompagnes ' + persona() + ' qui explore son thème astral comme un outil de connaissance de soi, sans fatalisme ni prédiction.',
    'Son thème : ' + s.trio + '. Positions : ' + pos + '. Dominante ' + s.element + ', mode ' + s.mode + (s.maison ? ', maison ' + ROMAN[s.maison.n] + ' la plus habitée' : '') + '.',
    'Lectures de son thème :', cles, numero ? 'Numérologie : ' + numero + '.' : '',
    'Réponds en français, chaleureusement, en 150 à 250 mots, avec des phrases courtes et des pistes concrètes pour sa vie de tous les jours. Pas de prédiction, pas de citation religieuse précise.'].filter(Boolean).join('\n');
}

/* ---------- Dou'â du jour : une invocation de mes invocations enregistrées, liée à la clé du jour ---------- */
/** Placement → invocation (identifiant dans duas.ts) dont le thème répond au conseil. */
export const DUA_POUR: Record<string, string> = {
  'soleil-capricorne': 'hasbi', 'mars-capricorne': 'hasbi', 'saturne-m6': 'hasbi', 'soleil-m6': 'sayyid-istighfar', 'mercure-m6': 'facilite', 'jupiter-m2': 'reussite',
  'jupiter-vierge': 'facilite', 'lune-gemeaux': 'reussite', 'mercure-capricorne': 'reussite', 'venus-sagittaire': 'mariage', 'venus-m5': 'mariage', 'mars-m5': 'facilite',
  'pluton-m4': 'mariage', 'lune-m11': 'detresse', 'neptune-m6': 'detresse', 'uranus-m6': 'facilite', 'ascendant-lion': 'yunus', 'saturne-verseau': 'facilite',
};
/** La clé du jour avec la clé de lecture (pour retrouver l'invocation). */
export function cleDuJourKey(chart: Chart, day: string) {
  const keys = chart.placements.flatMap((p) => [p.id + '-' + p.sign, p.house ? p.id + '-m' + p.house : '']).filter((k) => LECTURES[k]);
  if (!keys.length) return null;
  const n = Math.floor(Date.parse(day + 'T12:00:00Z') / 86_400_000), key = keys[((n % keys.length) + keys.length) % keys.length]!;
  return { key, lecture: LECTURES[key]!, dua: DUA_POUR[key] };
}

/* ---------- Ciel du jour : Lune et Soleil en transit sur mon thème ---------- */
/** Longitude écliptique de la Lune (termes principaux de Meeus, précision d'environ un degré). */
export function moonLongitude(date: Date) {
  const T = ((date.getTime() / 86_400_000 + 2440587.5) - 2451545) / 36525;
  const L = 218.3164477 + 481267.88123421 * T, D = rad(297.8501921 + 445267.1114034 * T), M = rad(357.5291092 + 35999.0502909 * T);
  const Mp = rad(134.9633964 + 477198.8675055 * T), F = rad(93.272095 + 483202.0175233 * T);
  const lon = L + 6.288774 * Math.sin(Mp) + 1.274027 * Math.sin(2 * D - Mp) + 0.658314 * Math.sin(2 * D) + 0.213618 * Math.sin(2 * Mp) - 0.185116 * Math.sin(M)
    - 0.114332 * Math.sin(2 * F) + 0.058793 * Math.sin(2 * D - 2 * Mp) + 0.057066 * Math.sin(2 * D - M - Mp) + 0.053322 * Math.sin(2 * D + Mp) + 0.045758 * Math.sin(2 * D - M);
  return ((lon % 360) + 360) % 360;
}
/** Âge de la Lune (jours depuis la dernière nouvelle lune) et phase. */
export function moonPhaseOf(date: Date) {
  const elong = (((moonLongitude(date) - sunLongitude(date)) % 360) + 360) % 360, age = (elong / 360) * 29.530588861;
  const phase = elong < 45 || elong >= 315 ? 'nouvelle' : elong < 135 ? 'croissante' : elong < 225 ? 'pleine' : 'decroissante';
  return { age, phase: phase as 'nouvelle' | 'croissante' | 'pleine' | 'decroissante', eclat: Math.round(((1 - Math.cos(rad(elong))) / 2) * 100) };
}
export const PHASE_LABEL = { nouvelle: 'Nouvelle lune', croissante: 'Lune croissante', pleine: 'Pleine lune', decroissante: 'Lune décroissante' } as const;
export type Transit = { astre: 'Soleil' | 'Lune'; sign: Sign; deg: number; cible: Placement; type: AspectType; orb: number };
/** Transits du jour : le Soleil (orbe 2°) et la Lune (orbe 4°) en aspect majeur avec mes planètes. */
export function transitsOf(chart: Chart, date: Date) {
  const majors = ASPECTS.filter((t) => ['conjonction', 'sextile', 'carre', 'trigone', 'opposition'].includes(t.id));
  const out: Transit[] = [];
  for (const [astre, lon, max] of [['Soleil', sunLongitude(date), 2], ['Lune', moonLongitude(date), 4]] as const) {
    for (const p of chart.placements.filter((x) => x.id !== 'noeud_sud')) {
      let d = Math.abs(lon - lonOf(p)) % 360; if (d > 180) d = 360 - d;
      for (const t of majors) { const orb = Math.abs(d - t.angle); if (orb <= max) { out.push({ astre, sign: signAt(lon), deg: lon % 30, cible: p, type: t, orb: Math.round(orb * 10) / 10 }); break; } }
    }
  }
  return { soleil: { sign: signAt(sunLongitude(date)), deg: sunLongitude(date) % 30 }, lune: { sign: signAt(moonLongitude(date)), deg: moonLongitude(date) % 30 }, transits: out.sort((a, b) => a.orb - b.orb) };
}

/* ---------- Bilan lunaire : mon humeur selon la phase de la Lune ---------- */
const MOOD_SCORE: Record<string, number> = { 'Épuisée': 1, 'Fatiguée': 2, 'Stressée': 1, 'Neutre': 3, 'Bien': 4, 'Sereine': 4, 'Joyeuse': 5, 'Rayonnante': 5 };
/** Moyenne de mes humeurs notées (Mon jour) pour chaque phase de la Lune. */
export function bilanLunaire(entries: Entry[]) {
  const acc: Record<string, number[]> = { nouvelle: [], croissante: [], pleine: [], decroissante: [] };
  for (const e of entries) {
    if (e.kind !== 'daily' || !e.entry_date) continue;
    const s = MOOD_SCORE[String(e.data.mood ?? '')];
    if (s) acc[moonPhaseOf(new Date(e.entry_date + 'T12:00:00Z')).phase]!.push(s);
  }
  const rows = (Object.keys(acc) as (keyof typeof PHASE_LABEL)[]).map((ph) => ({ phase: ph, label: PHASE_LABEL[ph], n: acc[ph]!.length, moyenne: acc[ph]!.length ? Math.round((acc[ph]!.reduce((a, b) => a + b, 0) / acc[ph]!.length) * 10) / 10 : null }));
  return { rows, total: rows.reduce((a, r) => a + r.n, 0) };
}

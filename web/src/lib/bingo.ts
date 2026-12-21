import type { Entry } from './cloud';

export const BINGO_KIND = 'bingo';

/** Grille de départ, modifiable case par case. La case du milieu est la fête. */
export const BINGO_CELLS = [
  'Cuisiner un plat jamais fait', 'Découvrir un lieu de Dakar inconnu', 'Essayer un nouveau sport', 'Lire un genre inhabituel', 'Une journée sans écran',
  'Voir le lever du soleil', 'Faire un pique-nique', 'Écrire une lettre à quelqu’un que j’aime', 'Apprendre une sourate', 'Visiter une exposition',
  'Une sortie sur une île', 'Prendre un cours créatif', 'Fêter mes 35 ans', 'Tester une cuisine du monde', 'Offrir un cadeau sans occasion',
  'Une journée rien que pour moi', 'Planter quelque chose', 'Partir en voyage seule', 'Marcher 10 000 pas', 'Recevoir à dîner',
  'Commencer une nouvelle langue', 'Une bonne action discrète', 'Une photo par jour pendant une semaine', 'Un soin au spa', 'Le coucher du soleil sur la plage',
];

/** Les 12 lignes : 5 rangées, 5 colonnes, 2 diagonales. */
export const BINGO_LINES = [
  ...[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => r * 5 + c)),
  ...[0, 1, 2, 3, 4].map((c) => [0, 1, 2, 3, 4].map((r) => r * 5 + c)),
  [0, 6, 12, 18, 24], [4, 8, 12, 16, 20],
];

export const bingoEntry = (entries: Entry[], year: number) => entries.find((e) => e.kind === BINGO_KIND && Number(e.data.year) === year);
export const bingoCells = (data: Record<string, unknown>) => BINGO_CELLS.map((c, i) => (Array.isArray(data.cells) && typeof data.cells[i] === 'string' && data.cells[i] ? data.cells[i] as string : c));
export const bingoDone = (data: Record<string, unknown>) => (data.done && typeof data.done === 'object' ? data.done as Record<string, string> : {});

/** Lignes complètes, datées du jour où leur dernière case a été cochée. */
export function bingoLines(done: Record<string, string>) {
  return BINGO_LINES.flatMap((cells, line) => cells.every((c) => done[c]) ? [{ line, date: cells.map((c) => done[c]!).sort().at(-1)! }] : []);
}

/** Range une liste selon l'ordre choisi à la main ; les éléments nouveaux gardent leur place d'origine, à la fin. */
export function byOrder<T>(items: T[], order: string[] | undefined, id: (t: T) => string): T[] {
  if (!order?.length) return items;
  const rank = new Map(order.map((k, i) => [k, i]));
  return [...items].sort((a, b) => (rank.get(id(a)) ?? order.length + items.indexOf(a)) - (rank.get(id(b)) ?? order.length + items.indexOf(b)));
}

/** Déplace un élément d'un cran dans l'ordre affiché. */
export function moved(ids: string[], i: number, d: number) {
  const o = [...ids], j = i + d;
  if (j < 0 || j >= o.length) return o;
  [o[i], o[j]] = [o[j]!, o[i]!];
  return o;
}

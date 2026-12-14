import type { Entry } from './cloud';
import { amountOf } from './money';

export const RESTOCK_KIND = 'a_racheter';
export const RESTOCK_CATEGORIES = ['Beauté', 'Maison', 'Santé', 'Cuisine', 'Autre'] as const;
export type RestockCategory = typeof RESTOCK_CATEGORIES[number];
/** Catégorie de dépense correspondante dans Mes finances. */
export const EXPENSE_OF: Record<RestockCategory, string> = { Beauté: 'Beauté', Maison: 'Shopping', Santé: 'Santé', Cuisine: 'Alimentation', Autre: 'Autres' };

export const monthOf = (day: string) => day.slice(0, 7);
export const nextMonth = (month: string) => { const [y, m] = month.split('-').map(Number) as [number, number]; return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`; };

const bought = (e: Entry) => typeof e.data.bought === 'string' && e.data.bought !== '';
const target = (e: Entry) => String(e.data.month ?? '');

/** À racheter : ce mois-ci (y compris ce qui était prévu pour un mois passé), le mois prochain, et mes habituels déjà achetés. */
export function restockLists(entries: Entry[], today: string) {
  const items = entries.filter((e) => e.kind === RESTOCK_KIND);
  const cur = monthOf(today);
  const open = items.filter((e) => !bought(e));
  return {
    now: open.filter((e) => target(e) <= cur),
    later: open.filter((e) => target(e) > cur),
    usual: items.filter(bought).sort((a, b) => String(b.data.bought).localeCompare(String(a.data.bought))),
  };
}

export const estimate = (items: Entry[]) => items.reduce((s, e) => s + amountOf(e), 0);

export const restockData = (category: RestockCategory, month: string, extra: Record<string, unknown> = {}) => ({ category, month, amount: '', shop: '', bought: '', ...extra });

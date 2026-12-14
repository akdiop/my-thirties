import type { Entry } from './cloud';

export const IDEA_KIND = 'idee';
export const IDEA_STATUSES = ['À explorer', 'À conserver', 'À envisager plus tard', 'À transformer en projet', 'Archivée'] as const;
export type IdeaStatus = typeof IDEA_STATUSES[number];
export const IDEA_CATEGORIES = ['Projet perso', 'Travail', 'Créatif', 'Apprentissage', 'Voyage', 'Autre'];

/** Idées rangées par statut, les plus récentes d'abord. */
export function ideasByStatus(entries: Entry[]) {
  const ideas = entries.filter((e) => e.kind === IDEA_KIND).sort((a, b) => String(b.entry_date ?? '').localeCompare(String(a.entry_date ?? '')));
  const out = Object.fromEntries(IDEA_STATUSES.map((s) => [s, [] as Entry[]])) as Record<IdeaStatus, Entry[]>;
  for (const e of ideas) out[(IDEA_STATUSES as readonly string[]).includes(String(e.data.status)) ? e.data.status as IdeaStatus : 'À explorer'].push(e);
  return out;
}

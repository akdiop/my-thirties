/** Le hadith du jour : un hadith court du Jardin des vertueux, différent chaque jour (accueil et notifications). */
export function hadithDuJourRef(courts: [number, number][], day: string) {
  if (!courts.length) return null;
  const n = Math.floor(Date.parse(day + 'T12:00:00Z') / 86_400_000);
  return courts[((n * 7) % courts.length + courts.length) % courts.length]!;
}

/** Texte du hadith du jour, lu dans les fichiers publics de l'app (APP_URL) ; null sans adresse ou en cas d'échec. */
export async function hadithDuJour(appUrl: string, day: string): Promise<string | null> {
  if (!appUrl) return null;
  try {
    const ref = hadithDuJourRef(await (await fetch(appUrl + '/riyad/courts.json')).json() as [number, number][], day);
    if (!ref) return null;
    const ch = await (await fetch(appUrl + '/riyad/c' + ref[0] + '.json')).json() as { h: [number, string][] };
    return ch.h.find((x) => x[0] === ref[1])?.[1] ?? null;
  } catch { return null; }
}

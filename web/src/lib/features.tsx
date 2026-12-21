import { createContext, useContext, type ReactNode } from 'react';

/** Contenus propres à chaque profil : musulmans (prières, Ramadan, Coran, arabe…) et thème astral. */
export type Features = { islam: boolean; astro: boolean };
const FeaturesContext = createContext<Features>({ islam: true, astro: true });
export const FeaturesProvider = ({ value, children }: { value: Features; children: ReactNode }) =>
  <FeaturesContext.Provider value={value}>{children}</FeaturesContext.Provider>;
export const useFeatures = () => useContext(FeaturesContext);

/** Écrans et espaces qui ne s'affichent que si le contenu correspondant est activé. */
export const ISLAM_SCREENS = ['spiritualite', 'coran', 'jardin'];
export const ASTRO_SCREENS = ['astro'];
export const screenAllowed = (id: string, f: Features) => (f.islam || !ISLAM_SCREENS.includes(id)) && (f.astro || !ASTRO_SCREENS.includes(id));

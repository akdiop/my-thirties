import { ageOn, type ProfileData } from './profile';

/** Qui utilise l'app, pour les coachs IA : prénom, âge, ville et foi tirés du profil de la personne connectée. */
let current: Pick<ProfileData, 'firstName' | 'birthDate' | 'city' | 'islam'> = { firstName: '', birthDate: '', city: '', islam: false };
export const setPersona = (p: typeof current) => { current = p; };

export function persona(today = new Date()) {
  const bits = [current.birthDate ? ageOn(current.birthDate, today) + ' ans' : '', current.city, current.islam ? 'musulmane pratiquante' : ''].filter(Boolean);
  return (current.firstName || 'l’utilisatrice') + (bits.length ? ' (' + bits.join(', ') + ')' : '');
}
export const isMuslim = () => current.islam;

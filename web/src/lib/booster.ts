import type { Entry } from './cloud';

/** Comprendre mon fonctionnement : des caractéristiques que j'écris, modifie, mets en pause ou supprime. Jamais un diagnostic. */
export const FONCTION_KIND = 'fonctionnement';
export const PROFILE_SECTIONS = [
  { id: 'forces', label: 'Mes forces' },
  { id: 'attention', label: 'Mes préférences attentionnelles' },
  { id: 'demarrage', label: 'Ce qui freine mon démarrage' },
  { id: 'finalisation', label: 'Ce qui freine ma finalisation' },
  { id: 'sprints', label: 'Ma façon de travailler par sprints' },
  { id: 'recuperation', label: 'Mes besoins de récupération' },
  { id: 'emotions', label: 'Ce que je veux travailler côté émotions' },
  { id: 'communication', label: 'Mes objectifs de communication' },
  { id: 'strategies', label: 'Les stratégies que je veux expérimenter' },
] as const;
export type ProfileItem = { section: string; text: string; active: boolean };
export const profileItems = (entries: Entry[]) => entries.filter((e) => e.kind === FONCTION_KIND);

/** Personnalisation : activée par défaut, désactivable d'un geste (réglage gardé avec « Mon cap du jour »). */
export const personalizationOn = (entries: Entry[]) => entries.find((e) => e.kind === 'cap_reglages')?.data.personalize !== false;

/** Recentrage : des outils au choix, sans durée imposée. */
export const RECENTRAGE_TOOLS = [
  { id: 'nommer', label: 'Nommer mon émotion', text: 'Choisis le mot le plus juste. Mettre un nom sur ce qui se passe aide déjà à prendre un peu de recul.' },
  { id: 'exprimer', label: 'Exprimer librement', text: 'Écris tout, sans filtre. Personne ne lira. Tu peux garder ou effacer ensuite.' },
  { id: 'faits', label: 'Séparer les faits de mon interprétation', text: 'Ce qui s’est passé, tel qu’une caméra l’aurait filmé. Puis ce que je me raconte à ce sujet.' },
  { id: 'differer', label: 'Différer ma réponse', text: 'Rien ne t’oblige à répondre tout de suite. Une phrase suffit : « Je reviens vers toi plus tard. »' },
  { id: 'ancrage', label: 'M’ancrer (5-4-3-2-1)', text: 'Nomme 5 choses que tu vois, 4 que tu touches, 3 que tu entends, 2 que tu sens, 1 que tu goûtes.' },
  { id: 'calme', label: 'Prendre un moment de calme', text: 'Respiration lente, quelques pas, un verre d’eau. Aussi longtemps que tu en as besoin.' },
  { id: 'assertif', label: 'Reformuler avec assertivité', text: 'Quand… (le fait), je me sens… (l’émotion), parce que j’ai besoin de… (le besoin). Est-ce que tu pourrais… ? (la demande)' },
  { id: 'confiance', label: 'Parler à une personne de confiance', text: 'Qui pourrait t’écouter, sans forcément conseiller ?' },
  { id: 'apaisant', label: 'Revenir à quelque chose d’apaisant', text: 'Une activité douce que tu aimes : musique, marche, douche, lecture, rangement.' },
  { id: 'spirituel', label: 'Une pratique spirituelle', text: 'Un dhikr, une invocation, une prière ou quelques versets, si cela t’apaise.' },
] as const;
export const RECENTRAGE_EMOTIONS = ['Contrariée', 'Nerveuse', 'Irritée', 'Frustrée', 'Blessée', 'Rejetée', 'Dépassée', 'Inquiète', 'Triste', 'En colère'];
export const RECENTRAGE_SUPPORT = 'Si ce que tu ressens est très fort ou dure depuis longtemps, parles-en à une personne de confiance ou à un professionnel qualifié.';

/** Ma communication : exercices facultatifs et situations pour s'entraîner, avec des retours pédagogiques. */
export const COMMUNICATION_EXERCISES = [
  { id: 'ecoute', label: 'L’écoute active', practice: 'Dans une conversation, attends que l’autre ait terminé, puis réponds à son point principal. Note un mot-clé si tu as peur d’oublier ton idée.' },
  { id: 'fin', label: 'Attendre la fin de la phrase', practice: 'Compte mentalement jusqu’à deux après la dernière phrase de l’autre avant de parler.' },
  { id: 'reformuler', label: 'La reformulation', practice: 'Avant de donner ton avis, redis en une phrase ce que tu as compris : « Si je comprends bien, tu… »' },
  { id: 'concision', label: 'La concision', practice: 'Donne ton idée principale en une phrase, puis demande si l’autre veut des détails.' },
  { id: 'assertivite', label: 'L’assertivité', practice: 'Exprime un besoin avec « je » plutôt que « tu », sans te justifier longuement.' },
  { id: 'critiques', label: 'Recevoir une critique', practice: 'Remercie, demande un exemple concret, et prends le temps avant de répondre sur le fond.' },
  { id: 'desaccord', label: 'Exprimer un désaccord', practice: 'Commence par ce sur quoi tu es d’accord, puis présente ton point de vue comme un point de vue.' },
  { id: 'intention', label: 'Intention et interprétation', practice: 'Quand une phrase te heurte, demande-toi : quelle autre intention aurait pu avoir la personne ?' },
  { id: 'interruptions', label: 'Gérer les interruptions', practice: 'Si on te coupe, dis calmement : « Je termine mon idée et je t’écoute. »' },
] as const;
export const COMMUNICATION_SCENES = [
  {
    id: 'reunion', situation: 'En réunion, une collègue explique un problème que tu as déjà compris. Tu as la solution en tête.',
    options: [
      { text: 'Je l’interromps pour proposer ma solution tout de suite.', feedback: 'Ta solution est peut-être bonne, mais l’interrompre risque de la braquer. Note un mot-clé et attends sa dernière phrase.' },
      { text: 'Je note un mot-clé, j’attends qu’elle termine, puis je propose ma piste.', feedback: 'C’est l’écoute active : ton idée est gardée, et elle se sent entendue avant d’entendre ta proposition.' },
      { text: 'Je ne dis rien pour ne pas déranger.', feedback: 'Ton avis compte aussi. Tu peux attendre la fin, puis le partager simplement.' },
    ],
  },
  {
    id: 'critique', situation: 'Une amie te dit que tu parles souvent de toi quand elle te raconte ses soucis.',
    options: [
      { text: 'Je lui réponds que ce n’est pas vrai.', feedback: 'Se défendre est un réflexe naturel. Demander un exemple aide d’abord à comprendre ce qu’elle a ressenti.' },
      { text: 'Je la remercie et je lui demande un exemple pour comprendre.', feedback: 'Tu accueilles sa remarque sans te juger. Tu pourras ensuite décider de ce que tu en fais.' },
      { text: 'Je change de sujet.', feedback: 'C’est compréhensible si la remarque pique. Tu peux y revenir plus tard : « J’ai repensé à ce que tu m’as dit. »' },
    ],
  },
  {
    id: 'desaccord', situation: 'Ton frère propose un plan pour les vacances qui ne te convient pas du tout.',
    options: [
      { text: '« C’est une mauvaise idée. »', feedback: 'Ton désaccord est légitime, mais la formule ferme la discussion. Essaie de parler de ton besoin.' },
      { text: '« J’aime l’idée de partir ensemble. Pour moi, ce rythme serait trop chargé. On peut en parler ? »', feedback: 'Tu commences par le point commun, tu exprimes ton besoin et tu ouvres la discussion.' },
      { text: 'J’accepte pour éviter le conflit.', feedback: 'Éviter le conflit a un coût pour toi. Une phrase calme suffit pour dire que ça ne te convient pas.' },
    ],
  },
  {
    id: 'message', situation: 'Tu reçois un message sec d’un client. Tu as envie de répondre tout de suite.',
    options: [
      { text: 'Je réponds immédiatement sur le même ton.', feedback: 'La première réaction est souvent la plus vive. Différer de quelques minutes te laisse choisir ta réponse.' },
      { text: 'J’attends un peu, je sépare les faits de mon ressenti, puis je réponds.', feedback: 'Tu gardes ta liberté de réponse, et ton message sera plus clair.' },
      { text: 'Je ne réponds pas du tout.', feedback: 'Ne pas répondre peut laisser la situation en suspens. Une réponse courte et factuelle peut suffire.' },
    ],
  },
] as const;
export const COMMUNICATION_KIND = 'communication';
/** Exercice proposé aujourd'hui : un par jour, toujours le même pour une date. */
export const exerciseOf = (day: string) => COMMUNICATION_EXERCISES[[...day].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 3) % COMMUNICATION_EXERCISES.length]!;

/** Routine de fin de journée : courte, configurable, le repos n'est pas une récompense. */
export const EVENING_STEPS = [
  { id: 'fini', label: 'Noter ce qui est terminé' },
  { id: 'demain', label: 'Noter la prochaine action pour demain' },
  { id: 'agenda', label: 'Regarder mes engagements de demain' },
  { id: 'fermer', label: 'Fermer mes projets en cours' },
  { id: 'detente', label: 'Prendre un moment de détente' },
  { id: 'plaisir', label: 'Faire une activité agréable' },
  { id: 'spirituel', label: 'Un moment de spiritualité' },
] as const;
export const DEFAULT_EVENING_STEPS = ['fini', 'demain', 'agenda', 'detente'];
export const eveningSteps = (entries: Entry[]): string[] => {
  const v = entries.find((e) => e.kind === 'cap_reglages')?.data.eveningSteps;
  return Array.isArray(v) ? (v as string[]).filter((id) => EVENING_STEPS.some((s) => s.id === id)) : DEFAULT_EVENING_STEPS;
};

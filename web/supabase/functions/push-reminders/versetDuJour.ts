/**
 * Verset du jour, partagé par l'app (écran Coran) et les rappels push.
 * Textes : traduction du sens d'après le PDF « Coran Français texte » diffusé par sunnisme.com (copie de public/coran).
 */
/** Versets choisis pour le verset du jour : réconfort, confiance, invocations. */
export const VERSETS_DU_JOUR: [number, number][] = [
  [2, 152], [2, 153], [2, 186], [2, 201], [2, 286], [3, 8], [3, 139], [4, 28], [6, 162], [7, 23], [7, 56], [9, 51], [12, 86], [12, 87],
  [13, 28], [14, 7], [16, 97], [17, 24], [17, 80], [18, 10], [18, 46], [19, 96], [20, 25], [20, 46], [21, 83], [21, 87], [23, 118], [24, 35],
  [25, 74], [29, 69], [33, 41], [39, 53], [42, 19], [49, 10], [49, 12], [50, 16], [55, 60], [59, 18], [64, 11], [65, 3], [66, 8], [84, 6],
  [87, 14], [89, 27], [93, 3], [93, 5], [94, 5], [94, 6],
];
export function versetDuJourRef(day: string): [number, number] {
  const n = Math.floor(Date.parse(day + 'T12:00:00Z') / 86_400_000);
  return VERSETS_DU_JOUR[((n * 5) % VERSETS_DU_JOUR.length + VERSETS_DU_JOUR.length) % VERSETS_DU_JOUR.length]!;
}

export const TEXTES_DU_JOUR: Record<string, string> = {
  '2:152': 'Souvenez-vous de Moi donc, Je vous récompenserai. Remerciez-Moi et ne soyez pas ingrats envers Moi.',
  '2:153': 'Ô les croyants ! Cherchez secours dans l\'endurance et la Salat. Car Allah est avec ceux qui sont endurants.',
  '2:186': 'Et quand Mes serviteurs t\'interrogent sur Moi.. alors Je suis tout proche : Je réponds à l\'appel de celui qui Me prie quand il Me prie. Qu\'ils répondent à Mon appel, et qu\'ils croient en Moi, afin qu\'ils soient bien guidés.',
  '2:201': 'Et il est des gens qui disent : “Seigneur ! Accorde nous belle ici-bas, et belle part aussi dans l\'au-delà; et protège-nous du châtiment du Feu ! ”.',
  '2:286': 'Allah n\'impose à aucune âme une charge supérieure à sa capacité. Elle sera récompensée du bien qu\'elle aura fait, punie du mal qu\'elle aura fait. Seigneur, ne nous châtie pas s\'il nous arrive d\'oublier ou de commettre une erreur. Seigneur ! Ne nous charge pas d\'un fardeau lourd comme Tu as chargé ceux qui vécurent avant nous. Seigneur ! Ne nous impose pas ce que nous ne pouvons supporter, efface nos fautes, pardonne-nous et fais nous miséricorde. Tu es Notre Maître, accorde-nous donc la victoire sur les peuples infidèles.',
  '3:8': '“Seigneur ! Ne laisse pas dévier nos cœurs après que Tu nous aies guidés; et accorde-nous Ta miséricorde. C\'est Toi, certes, le Grand Donateur !',
  '3:139': 'Ne vous laissez pas battre, ne vous affligez pas alors que vous êtes les supérieurs, si vous êtes de vrais croyants.',
  '4:28': 'Allah veut vous alléger (les obligations,) car l\'homme a été créé faible.',
  '6:162': 'Dis : “En vérité, ma Salat, mes actes de dévotion, ma vie et ma mort appartiennent à Allah, Seigneur de l\'Univers.',
  '7:23': 'Tous deux dirent : "Ô notre Seigneur, nous avons fait du tort à nous-mêmes. Et si Tu ne nous pardonnes pas et ne nous fais pas miséricorde, nous serons très certainement du nombre des perdants”.',
  '7:56': 'Et ne semez pas la corruption sur la terre après qu\'elle ait été réformée. Et invoquez-Le avec crainte et espoir, car la miséricorde d\'Allah est proche des bienfaisants.',
  '9:51': 'Dis : “Rien ne nous atteindra, en dehors de ce qu\'Allah a prescrit pour nous. Il est notre Protecteur. C\'est en Allah que les croyants doivent mettre leur confiance”.',
  '12:86': '- Il dit : “Je ne me plains qu\'à Allah de mon déchirement et de mon chagrin. Et, je sais de la part d\'Allah, ce que vous ne savez pas.',
  '12:87': 'Ô mes fils ! Partez et enquérez-vous de Joseph et de son frère. Et ne désespérez pas de la miséricorde d\'Allah. Ce sont seulement les gens mécréants qui désespèrent de la miséricorde d\'Allah”.',
  '13:28': 'Ceux qui ont cru, et dont les cœurs se tranquillisent à l\'évocation d\'Allah”. N\'est-ce point par l\'évocation d\'Allah que se tranquillisent les cœurs ?',
  '14:7': 'Et lorsque votre Seigneur proclama : “Si vous êtes reconnaissants, très certainement J\'augmenterai [Mes bienfaits] pour vous. Mais si vous êtes ingrats, Mon châtiment sera terrible”.',
  '16:97': 'Quiconque, mâle ou femelle, fait une bonne oeuvre tout en étant croyant, Nous lui ferons vivre une bonne vie. Et Nous les récompenserons, certes, en fonction des meilleures de leurs actions.',
  '17:24': 'Et par miséricorde; abaisse pour eux l\'aile de l\'humilité; et dis : "Ô mon Seigneur, fais-leur; à tous deux; miséricorde comme ils m\'ont élevé tout petit”.',
  '17:80': 'Et dis : "Ô mon Seigneur; fais que j\'entre par une entrée de vérité et que je sorte par une sortie de vérité; et accorde-moi de Ta part, un pouvoir bénéficiant de Ton secours”.',
  '18:10': 'Quand les jeunes se furent réfugiés dans la caverne, ils dirent : “ô notre Seigneur, donne nous de Ta part une miséricorde; et assure nous la droiture dans tout ce qui nous concerne”.',
  '18:46': 'Les biens et les enfants sont l\'ornement de la vie de ce monde. Cependant, les bonnes oeuvres qui persistent ont auprès de ton Seigneur une meilleure récompense et [suscitent] une belle espérance.',
  '19:96': 'A ceux qui croient et font de bonnes oeuvres, le Tout Miséricordieux accordera Son amour.',
  '20:25': '[Moïse] dit : “Seigneur, ouvre-moi ma poitrine,',
  '20:46': 'Il dit : “Ne craignez rien. Je suis avec vous : J\'entends et Je vois.',
  '21:83': 'Et Job, quand il implora son Seigneur : “Le mal m\'a touché. Mais Toi, tu es le plus miséricordieux des miséricordieux” !',
  '21:87': 'Et Zun-Nun (Jonas) quand il partit, irrité. Il pensa que Nous N\'allions pas l\'éprouver. Puis il fit, dans les ténèbres, l\'appel que voici : “Pas de divinité à part Toi ! Pureté a Toi ! J\'ai été vraiment du nombre des injustes”.',
  '23:118': 'Et dis : “Seigneur, pardonne et fais miséricorde. C\'est Toi le Meilleur des miséricordieux”.',
  '24:35': 'Allah est la Lumière des cieux et de la terre. Sa lumière est semblable à une niche où se trouve une lampe. La lampe est dans un (récipient de) cristal et celui-ci ressemble à un astre de grand éclat; son combustible vient d\'un arbre béni : un olivier ni oriental ni occidental dont l\'huile semble éclairer sans même que le feu la touche. Lumière sur lumière. Allah guide vers Sa lumière qui Il veut. Allah propose aux hommes des paraboles et Allah est Omniscient.',
  '25:74': 'Et qui disent : “Seigneur, donne-nous, en nos épouses et nos descendants, la joie des yeux, et fais de nous un guide pour les pieux”.',
  '29:69': 'Et quant à ceux qui luttent pour Notre cause, Nous les guiderons certes sur Nos sentiers, Allah est en vérité avec les bienfaisants.',
  '33:41': 'Ô vous qui croyez ! Évoquez Allah d\'une façon abondante.',
  '39:53': 'Dis : “ô Mes serviteurs qui avez commis des excès à votre propre détriment, ne désespérez pas de la miséricorde d\'Allah. Car Allah pardonne tous les péchés. Oui, c\'est Lui le Pardonneur, le Très Miséricordieux”.',
  '42:19': 'Allah est doux envers Ses serviteurs. Il attribue [Ses biens] à qui Il veut. Et c\'est Lui le Fort, le Puissant.',
  '49:10': 'Les croyants ne sont que des frères. établissez la concorde entre vos frères, et craignez Allah, afin qu\'on vous fasse miséricorde.',
  '49:12': 'Ô vous qui avez cru ! évitez de trop conjecturer [sur autrui] car une partie des conjectures est péché. Et n\'espionnez pas; et ne médisez pas les uns des autres. L\'un de vous aimerait-il manger la chair de son frère mort ? (Non ! ) vous en aurez horreur. Et craignez Allah. Car Allah est Grand Accueillant au repentir, Très Miséricordieux.',
  '50:16': 'Nous avons effectivement créé l\'homme et Nous savons ce que son âme lui suggère et Nous sommes plus près de lui que sa veine jugulaire',
  '55:60': 'Y a-t-il d\'autre récompense pour le bien, que le bien ?',
  '59:18': 'Ô vous qui avez cru ! Craignez Allah. Que chaque âme voit bien ce qu\'elle a avancé pour demain. Et craignez Allah, car Allah est Parfaitement Connaisseur de ce que vous faites.',
  '64:11': 'Nul malheur n\'atteint [l\'homme] que par la permission d\'Allah. Et quiconque croit en Allah, [Allah] guide son cœur. Allah est Omniscient.',
  '65:3': 'Et lui accordera Ses dons par [des moyens] sur lesquels il ne comptait pas. Et quiconque place sa confiance en Allah, Il [Allah] lui suffit. Allah atteint ce qu\'Il Se propose, et Allah a assigné une mesure à chaque chose.',
  '66:8': 'Ô vous qui avez cru ! Repentez-vous à Allah d\'un repentir sincère. Il se peut que votre Seigneur vous efface vos fautes et qu\'Il vous fasse entrer dans des Jardins sous lesquels coulent les ruisseaux, le jour où Allah épargnera l\'ignominie au Prophète et à ceux qui croient avec lui. Leur lumière courra devant eux et à leur droite; ils diront : “Seigneur, parfais-nous notre lumière et pardonne-nous. Car Tu es Omnipotent”.',
  '84:6': 'Ô homme ! Toi qui t\'efforces vers ton Seigneur sans relâche, tu Le rencontreras alors.',
  '87:14': 'Réussit, certes, celui qui se purifie,',
  '89:27': '“ô toi, âme apaisée,',
  '93:3': 'Ton Seigneur ne t\'a ni abandonné, ni détesté.',
  '93:5': 'Ton Seigneur t\'accordera certes [Ses faveurs], et alors tu seras satisfait.',
  '94:5': 'A côté de la difficulté est, certes, une facilité !',
  '94:6': 'A côté de la difficulté, est certes, une facilité !',
};

export function versetDuJourPush(day: string) {
  const [s, v] = versetDuJourRef(day);
  const t = TEXTES_DU_JOUR[s + ':' + v] ?? '';
  return { title: 'Verset du jour · Coran ' + s + ':' + v, body: t.length > 400 ? t.slice(0, 399).trimEnd() + '…' : t };
}

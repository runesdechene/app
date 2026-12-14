/**
 * QUOI     — le réglage d'Écho pour Runes de Chêne : adresses, thèmes, modèles, listes, parcours, textes d'exemple.
 * POURQUOI — Écho est un paquet (@runesdechene/echo) ; ce qui est à Runes de Chêne vit ici, posé au démarrage
 *            (brancherEcho dans main.tsx, brancherServeur dans netlify/missives/echo-brancher.ts).
 */
import type { ContenuAnniversaire, ContenuCarnet, ContenuFragment, ContenuMissive, ContenuSimple, Couleurs, Reglage } from '@runesdechene/echo/lettres'
// Les textes et photos des lettres d’exemple : ce que montre une lettre neuve avant qu’on l’écrive.

const ADRESSE = 'https://hub.runesdechene.com/missives'

const missive: ContenuMissive = {
  enTete: { gauche: 'MISSIVE N° 12', droite: 'DÉCEMBRE' },
  titre: 'L’HIVER SE PRÉPARE À L’ATELIER',
  sousTitre: 'LES NOUVELLES DU MOIS',
  photo: { url: `${ADRESSE}/exemples/stand.jpg`, legende: '[LA LÉGENDE DE LA PHOTO]', inclinaison: -2 },
  ouverture: 'Salut {prénom}, les festivals se terminent et l’atelier se remplit. Voici ce qui s’y prépare.',
  corps:
    '[Ton mot du mois : ce que tu as vécu, ce qui t’a marqué, où en est la marque. Deux paragraphes courts, comme une lettre à un ami.]',
  rubriqueNouvelles: 'EN BREF',
  nouvelles: [
    {
      titre: 'UN FRAGMENT EST À L’ENCRE',
      texte: 'Le prochain Fragment est en train d’être dessiné. [Un indice, sans rien dévoiler.]',
      appel: { texte: 'EN SAVOIR PLUS', lien: 'https://runesdechene.com' },
    },
    {
      titre: 'NOS DERNIÈRES HALTES DE L’ANNÉE',
      texte: 'Deux marchés de Noël avant la pause : [ville] et [ville].',
      appel: { texte: 'TOUTES NOS DATES', lien: 'https://runesdechene.com' },
    },
    {
      titre: 'SUR LA CARTE',
      texte: '[Une nouvelle de l’appli : un lieu remarquable ajouté par un Explorateur, une fonction nouvelle.]',
      appel: { texte: 'OUVRIR LA CARTE', lien: 'https://app.runesdechene.com' },
    },
  ],
  rupture: {
    titre: 'POUR NOËL, COMMANDE AVANT LE [DATE]',
    texte:
      'Chaque pièce est imprimée à la demande dans notre atelier. Passé cette date, on ne peut plus te promettre le pied du sapin.',
    appel: { texte: 'CHOISIR UN CADEAU', lien: 'https://runesdechene.com' },
    photo: `${ADRESSE}/exemples/tshirt-lavande.png`,
  },
  salut: 'Bonne fin d’année, et à très vite sur les chemins.',
}

const fragment: ContenuFragment = {
  enTete: { gauche: 'UN FRAGMENT', droite: 'NOVEMBRE' },
  titre: 'HÉCATE',
  sousTitre: 'GARDIENNE DES CARREFOURS',
  photo: { url: `${ADRESSE}/exemples/hecate.png`, legende: 'DESSINÉE À LA MAIN PAR LUNA · IMPRIMÉE EN BRETAGNE', inclinaison: 0 },
  ouverture: 'Elle se tenait à chaque carrefour, sans qu’aucun chemin ne lui échappe.',
  corps:
    'Hécate apparaît dans la littérature grecque dès le VIIIᵉ siècle avant notre ère, dans la Théogonie d’Hésiode. Déesse des carrefours, de la nuit et de la magie, elle préside aux seuils et aux passages. On la représente sous une forme triple, portant des flambeaux pour éclairer les ténèbres.\n\nLuna l’a dessinée trait par trait : trois visages, deux torches, et le serpent qui garde la porte.',
  histoire: { texte: 'ÉCOUTER SON HISTOIRE', lien: 'https://app.runesdechene.com' },
}

const carnet: ContenuCarnet = {
  enTete: { gauche: 'CARNET DE ROUTE', droite: 'NOVEMBRE' },
  titre: 'SUR LA ROUTE',
  sousTitre: 'NOUVELLES DU STAND NOMADE',
  photo: { url: `${ADRESSE}/exemples/stand-route.jpg`, legende: 'LE STAND AU [FESTIVAL], [VILLE]', inclinaison: 2 },
  ouverture: 'Le camion a repris la route. Voici ce qu’on a vu, ceux qu’on a croisés, et où nous trouver d’ici l’hiver.',
  corps:
    '[Le récit du mois : une rencontre au stand, un lieu traversé, un moment qu’on garde. Deux ou trois paragraphes courts, dans ta voix.]',
  tirages: {
    gauche: `${ADRESSE}/exemples/uriel-comptoir.jpg`,
    droite: `${ADRESSE}/exemples/stand.jpg`,
    legende: 'À GAUCHE, URIEL DERRIÈRE LE COMPTOIR · À DROITE, [UN MOMENT]',
  },
  rupture: {
    titre: 'NOS PROCHAINES HALTES',
    texte: 'Viens nous voir : on aime mettre un visage sur les noms.',
    haltes: [
      { date: '8–9 NOV.', lieu: '[Festival] · [Ville]', lien: 'https://runesdechene.com' },
      { date: '22–23 NOV.', lieu: '[Festival] · [Ville]', lien: 'https://runesdechene.com' },
      { date: '13–14 DÉC.', lieu: '[Marché de Noël] · [Ville]', lien: 'https://runesdechene.com' },
    ],
    appel: { texte: 'TOUTES NOS DATES', lien: 'https://runesdechene.com' },
  },
  salut: 'Au plaisir de te croiser, sur les chemins ou sur un stand.',
}

const lettre: ContenuSimple = {
  corps: 'Salut {prénom},\n\n[Ton message, comme à quelqu’un que tu connais. Deux ou trois paragraphes courts.]',
  appel: { texte: 'Viens voir', lien: 'https://runesdechene.com' },
  salut: 'À bientôt,\nUriel',
}


// L'anniversaire : prêt à partir. « {Code Anniversaire} » est remplacé à l'envoi par le code de chacun.
const anniversaire: ContenuAnniversaire = {
  enTete: { gauche: 'UNE LETTRE POUR TOI', droite: 'JOUR DE FÊTE' },
  titre: 'JOYEUX ANNIVERSAIRE',
  sousTitre: '{prénom}',
  photo: { url: `${ADRESSE}/anniversaire-banniere.webp`, legende: 'UNE ANNÉE DE PLUS SUR LE CHEMIN', inclinaison: 0 },
  ouverture: '{prénom}, aujourd’hui, c’est ton jour. Joyeux anniversaire, de la part de toute l’équipe.',
  corps:
    'Prends le temps, aujourd’hui, de regarder le chemin parcouru, et celui qui t’attend. Profite de cette journée, elle est à toi.\n\nEt pour l’occasion, on t’offre un petit quelque chose.',
  cadeau: {
    titre: '15\u00a0% SUR TA COMMANDE',
    texte: 'Valable une fois, sur tout le site, pendant quinze jours. Ton code, à entrer au moment de payer :',
    code: '{Code Anniversaire}',
    appel: { texte: 'CHOISIR MON PRÉSENT', lien: 'https://runesdechene.com' },
  },
  salut: 'Belle année à toi, et à très vite sur les chemins.',
}

const PALETTES = {
  marque: { fond: '#3f3024', titres: '#c49a5a', rupture: '#a94842' },
  hiver: { fond: '#1f2827', titres: '#d6bd8c', rupture: '#2a4845' },
  printemps: { fond: '#2c3a2a', titres: '#e2c98f', rupture: '#4f6136' },
  ete: { fond: '#3a2a1c', titres: '#e8b765', rupture: '#8c3b1f' },
  automne: { fond: '#1e231b', titres: '#d8bc8a', rupture: '#8a4528' },
  decembre: { fond: '#121a26', titres: '#e4cf9a', rupture: '#8b1e24', autour: '#0b1018' },
} satisfies Record<string, Couleurs>

const NOMS = { marque: 'Marque', hiver: 'Hiver', printemps: 'Printemps', ete: 'Été', automne: 'Automne', decembre: 'Spécial Décembre' }

export const REGLAGE: Reglage = {
  nom: 'Runes de Chêne',
  adressePostale: '421 chemin de Baudaric, 06390 Contes',
  expediteur: 'Uriel de Runes de Chêne <uriel@missives.runesdechene.com>',
  reponses: 'uriel@missives.runesdechene.com',
  site: 'https://hub.runesdechene.com',
  vitrine: 'https://runesdechene.com',
  stockage: 'https://ukpapqssgsxirsgmcvof.supabase.co/storage/v1/object/public/missives/',
  questionnaire: 'https://hub.runesdechene.com/qui-es-tu',
  prenomParDefaut: 'Explorateur',
  fauxPrenoms: ['Un Voyageur', 'Client Shopify', 'Pionnier'],
  liensSuivis: /https:\/\/(?:www\.|app\.)?runesdechene\.com[^\s"'<>\])#]*/g,
  listes: [
    { cle: 'tous', nom: 'Tout le monde', regle: 'Tous les comptes' },
    { cle: 'prospects', nom: 'Prospects', regle: 'Inscrits, aucun Fragment' },
    { cle: 'porteurs', nom: 'Porteurs', regle: 'Au moins un Fragment' },
    { cle: 'meilleurs', nom: 'Meilleurs clients', regle: '5 Fragments ou plus' },
    { cle: 'ambassadeurs', nom: 'Ambassadeurs et égéries', regle: 'Choisis par toi', reglage: '/communaute/ambassadeurs' },
  ],
  // « {Code Anniversaire} » : le code d'anniversaire de chacun (codes_anniversaire, echo_valeurs, mig 610-611).
  valeurs: [{ cle: 'Code Anniversaire', detail: 'son code d’anniversaire : 15 % sur la commande, un usage, 15 jours', exemple: 'ANNIV-ESSAI' }],
  parcours: [
    {
      cle: 'bienvenue',
      debut: 'Quelqu’un s’inscrit',
      detail: 'Au flyer, sur le site ou dans l’appli, sans avoir acheté.',
      depuis: 'l’inscription',
      qui: 'Les inscrits qui ont donné leur accord aux nouvelles.',
      sort: 'Dès qu’il achète en ligne : il passe alors à « Après le premier achat ». Ou s’il se désabonne.',
    },
    {
      cle: 'apres_achat',
      suite: 'prend le relais de la Bienvenue',
      debut: 'Première commande en ligne',
      detail: 'Elle arrête la Bienvenue et ouvre ce parcours.',
      depuis: 'la commande',
      qui: 'Tout client, même sans accord aux nouvelles, sauf s’il s’est désabonné.',
      sort: 'S’il se désabonne.',
    },
    {
      cle: 'stand',
      debut: 'Un compte est créé au stand',
      detail: 'Inscription faite pendant un festival.',
      depuis: 'la création du compte',
      qui: 'Tout compte créé au stand, sauf s’il s’est désabonné.',
      sort: 'S’il se désabonne. Il n’entre jamais en même temps dans la Bienvenue.',
    },
    {
      cle: 'anniversaire',
      debut: 'C’est son anniversaire',
      detail: 'Le jour donné au questionnaire, au stand ou dans l’appli. Chaque année, avec un code unique de 15 % valable 15 jours : écris « {Code Anniversaire} » dans l’e-mail.',
      depuis: 'le matin de son anniversaire',
      qui: 'Ceux qui ont donné leur anniversaire et leur accord aux nouvelles.',
      sort: 'S’il se désabonne. Il revient l’année suivante.',
    },
  ],
  palettes: (Object.keys(PALETTES) as (keyof typeof PALETTES)[]).map((cle) => ({ cle, nom: NOMS[cle], couleurs: PALETTES[cle] })),
  modeles: [
    {
      cle: 'fragment', nom: 'Fragment', detail: 'Un nouveau dessin et son histoire. Sans rien qui vende.', avecThemes: true,
      choix: { rang: 4, libelle: 'Fragment — un nouveau dessin', groupe: 'Fragments', detail: 'Son dessin et son histoire, sans rien qui vende', vignette: { fond: '#0d0a11', titres: '#dccba0', rupture: '#5a2140' } },
    },
    {
      cle: 'lettre', nom: 'Lettre simple', detail: 'Du texte, une photo si tu veux, un seul lien. La plus discrète.', avecThemes: false,
      choix: { rang: 2, libelle: 'Lettre simple', groupe: 'Lettres', detail: 'Un message sans mise en forme, avec un seul lien', vignette: { fond: '#ffffff', titres: '#222222', rupture: '#dddddd' } },
    },
    {
      cle: 'missive', nom: 'Missive', detail: 'Le mot du mois et ses nouvelles.', avecThemes: true,
      choix: { rang: 1, libelle: 'Missive — les nouvelles', groupe: 'Lettres', detail: 'Le mot du mois et ses nouvelles', vignette: PALETTES.hiver },
    },
    {
      cle: 'anniversaire', nom: 'Anniversaire', detail: 'Une lettre de fête et son présent : un code unique pour chacun.', avecThemes: true,
      choix: { rang: 5, libelle: 'Anniversaire — un présent', groupe: 'Lettres', detail: 'Une lettre de fête et son code cadeau', vignette: PALETTES.decembre },
    },
    {
      cle: 'carnet', nom: 'Carnet de route', detail: 'Le stand et ses prochaines haltes.', avecThemes: true,
      choix: { rang: 3, libelle: 'Carnet de route', groupe: 'Lettres', detail: 'Le stand et ses prochaines haltes', vignette: PALETTES.automne },
    },
  ],
  exemples: { missive, fragment, carnet, lettre, anniversaire },
}

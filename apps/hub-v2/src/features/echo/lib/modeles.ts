/**
 * QUOI     — les modèles de lettres qu'Écho propose et les thèmes (palettes) de chacun : le « skin » du projet.
 * POURQUOI — un seul endroit à changer pour offrir d'autres modèles ou d'autres thèmes sur un autre projet :
 *            les noms ici, les couleurs dans le moteur (@runes/missives, PALETTES).
 */
import { PALETTES, type Modele } from '@runes/missives'

export type Theme = keyof typeof PALETTES

export const MODELES: { cle: Modele; nom: string; detail: string; avecThemes: boolean }[] = [
  { cle: 'fragment', nom: 'Fragment', detail: 'Un nouveau dessin et son histoire. Sans rien qui vende.', avecThemes: true },
  { cle: 'lettre', nom: 'Lettre simple', detail: 'Du texte, une photo si tu veux, un seul lien. La plus discrète.', avecThemes: false },
  { cle: 'missive', nom: 'Missive', detail: 'Le mot du mois et ses nouvelles.', avecThemes: true },
  { cle: 'carnet', nom: 'Carnet de route', detail: 'Le stand et ses prochaines haltes.', avecThemes: true },
]

export const THEMES: { cle: Theme; nom: string }[] = [
  { cle: 'marque', nom: 'Marque' },
  { cle: 'hiver', nom: 'Hiver' },
  { cle: 'printemps', nom: 'Printemps' },
  { cle: 'ete', nom: 'Été' },
  { cle: 'automne', nom: 'Automne' },
  { cle: 'decembre', nom: 'Spécial Décembre' },
]

/** L'adresse de l'éditeur pour une lettre neuve de ce modèle et de ce thème. */
export const adresseDeLEditeur = (modele: Modele, theme: Theme) => `/echo/ecrire?modele=${modele}&palette=${theme}`

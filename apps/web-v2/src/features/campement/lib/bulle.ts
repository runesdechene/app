/**
 * QUOI     — où poser la petite bulle d'une personne au-dessus de ce qu'on a touché.
 * POURQUOI — la bulle reste dans l'écran ; sa pointe, elle, vise toujours ce qu'on a touché.
 */
export type Place = { gauche: number; pointe: number; haut: number }

const LARGEUR_BULLE = 206
const MARGE = 12

export function placer(cible: DOMRect): Place {
  const centre = cible.left + cible.width / 2
  const gauche = Math.min(
    Math.max(centre - LARGEUR_BULLE / 2, MARGE),
    window.innerWidth - LARGEUR_BULLE - MARGE,
  )
  return { gauche, pointe: centre - gauche, haut: cible.top }
}

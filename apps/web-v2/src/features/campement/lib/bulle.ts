/**
 * QUOI     — où poser la petite bulle d'une personne au-dessus de ce qu'on a touché.
 * POURQUOI — la bulle reste dans sa section (au PC, le tiroir couvre la gauche) ; sa pointe, elle, vise toujours ce qu'on a touché.
 */
export type Place = { gauche: number; pointe: number; haut: number }

const LARGEUR_BULLE = 206
const MARGE = 12

export function placer(cible: HTMLElement): Place {
  const touche = cible.getBoundingClientRect()
  const zone = cible.closest('section')?.getBoundingClientRect()
  const bordGauche = (zone?.left ?? 0) + MARGE
  const bordDroit = Math.min(zone?.right ?? window.innerWidth, window.innerWidth) - MARGE
  const centre = touche.left + touche.width / 2
  const gauche = Math.min(
    Math.max(centre - LARGEUR_BULLE / 2, bordGauche),
    bordDroit - LARGEUR_BULLE,
  )
  return { gauche, pointe: centre - gauche, haut: touche.top }
}

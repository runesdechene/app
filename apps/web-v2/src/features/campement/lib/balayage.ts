/**
 * QUOI     — lire un geste du doigt : un balayage vers la gauche ou la droite, ou rien.
 * POURQUOI — le tchat du feu s'ouvre en glissant vers la gauche et se ferme vers la droite
 *            (comme Discord) ; un geste court ou surtout vertical est un défilement, pas un balayage.
 */
const SEUIL = 60 // px en travers, au moins

export function balayage(dx: number, dy: number): 'gauche' | 'droite' | null {
  if (Math.abs(dx) < SEUIL || Math.abs(dx) < 2 * Math.abs(dy)) return null
  return dx < 0 ? 'gauche' : 'droite'
}

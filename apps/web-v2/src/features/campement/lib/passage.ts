/**
 * QUOI     — combien une tête d'« Autour du feu » a pâli : rien avant 24 h, presque gris à 48 h.
 * POURQUOI — le camp montre deux jours de passage (Uriel, 21/12) ; les plus anciens s'effacent
 *            doucement au lieu de disparaître d'un coup.
 */
const HEURE = 60 * 60 * 1000
const GRIS_MAX = 0.92 // un gris complet ferait une tache ; on garde un souffle de couleur

export function gris(vuA: string | null, maintenant = Date.now()): number {
  if (!vuA) return 0
  const heures = (maintenant - new Date(vuA).getTime()) / HEURE
  return Math.min(Math.max((heures - 24) / 24, 0), 1) * GRIS_MAX
}

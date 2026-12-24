/**
 * QUOI     — les phrases des réactions d'un lieu : qui a réagi, et qui féliciter.
 * POURQUOI — sous les crédits, une ligne dit qui a réagi au lieu (« Kelpie, Luna et 4 autres ont
 *            réagi ») ; le bouton nomme ceux qu'on félicite (l'auteur, qui l'a enrichi).
 */
import type { Personne } from '@/shared/lib/carnet'

export function phraseDesCoeurs(personnes: Personne[]) {
  const [a, b, ...autres] = personnes.map((p) => p.nom)
  if (!a) return ''
  if (!b) return `${a} a réagi`
  if (autres.length === 0) return `${a} et ${b} ont réagi`
  const reste = `${String(autres.length)} ${autres.length > 1 ? 'autres' : 'autre'}`
  return `${a}, ${b} et ${reste} ont réagi`
}

export function libelleFeliciter(noms: string[]) {
  const uniques = [...new Set(noms)]
  return uniques.length === 0 ? 'Aimer ce lieu' : `Féliciter ${uniques.join(' et ')}`
}

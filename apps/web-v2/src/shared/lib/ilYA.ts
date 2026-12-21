/**
 * QUOI     — « il y a 10 min », « il y a 3 h », « hier », « il y a 4 jours ».
 * POURQUOI — le fil dit quand, pas une date : c'est ce qui le rend vivant. Le navigateur sait
 *            déjà l'écrire en français (Intl.RelativeTimeFormat) ; on choisit seulement l'unité.
 */
const RELATIF = new Intl.RelativeTimeFormat('fr', { numeric: 'auto', style: 'short' })

const MINUTE = 60 * 1000
const HEURE = 60 * MINUTE
const JOUR = 24 * HEURE

export function ilYA(quand: string, maintenant = Date.now()): string {
  const ecart = maintenant - new Date(quand).getTime()
  if (ecart < MINUTE) return 'à l’instant'
  if (ecart < HEURE) return RELATIF.format(-Math.floor(ecart / MINUTE), 'minute')
  if (ecart < JOUR) return RELATIF.format(-Math.floor(ecart / HEURE), 'hour')
  return RELATIF.format(-Math.floor(ecart / JOUR), 'day')
}

const EN_MINUTES = new Intl.NumberFormat('fr', {
  style: 'unit',
  unit: 'minute',
  unitDisplay: 'short',
})
const EN_HEURES = new Intl.NumberFormat('fr', { style: 'unit', unit: 'hour', unitDisplay: 'short' })

// « 12 min », « 3 h » : la même chose sans « il y a », sous un nom (Campement, 20/12).
export function depuis(quand: string, maintenant = Date.now()): string {
  const minutes = Math.max(1, Math.floor((maintenant - new Date(quand).getTime()) / MINUTE))
  return minutes < 60 ? EN_MINUTES.format(minutes) : EN_HEURES.format(Math.floor(minutes / 60))
}

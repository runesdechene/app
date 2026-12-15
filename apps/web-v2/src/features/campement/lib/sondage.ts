/**
 * QUOI     — les parts d'un sondage, en pour cent arrondis (`null` tant que les voix sont cachées),
 *            et la date où il se ferme : quand son récit quitte le fil, 7 jours après (mig 618).
 */
export function parts(voix: number[] | null): number[] | null {
  if (!voix) return null
  const total = voix.reduce((a, b) => a + b, 0)
  return voix.map((v) => (total === 0 ? 0 : Math.round((v / total) * 100)))
}

const SEMAINE = 7 * 24 * 3600 * 1000

// « jusqu'à dimanche » : le jour où le récit quitte le fil.
export function jusquA(quand: string) {
  const fin = new Date(new Date(quand).getTime() + SEMAINE)
  return `jusqu’à ${fin.toLocaleDateString('fr-FR', { weekday: 'long' })}`
}

// Après le vote, un clin d'œil : avec la tête du sondage, ou dans une minorité qui tient bon.
export function clinDOeil(s: { choix: string[]; monVote: number | null; voix: number[] | null }) {
  const p = parts(s.voix)
  if (!p || s.monVote === null) return null
  const mien = p[s.monVote - 1] ?? 0
  const tete = Math.max(...p)
  if (mien === tete) return `« ${s.choix[s.monVote - 1] ?? ''} » mène, et tu en es.`
  return 'Une minorité, mais une minorité qui tient bon.'
}

/**
 * QUOI     — ce que l'écran des réponses en tire : celles à lire, celles qu'on range, le moment, la réponse par e-mail.
 */
import type { Reponse } from '../api/reponses'

/** Une vraie réponse que personne n'a encore lue : ce qui demande Uriel. */
export const estALire = (r: Reponse) => r.genre === 'reponse' && !r.lu

/** Les vraies réponses d'un côté, les absences et les désabonnements de l'autre (rangés, jamais à lire). */
export function trier(reponses: Reponse[]): { reponses: Reponse[]; rangees: Reponse[] } {
  return { reponses: reponses.filter((r) => r.genre === 'reponse'), rangees: reponses.filter((r) => r.genre !== 'reponse') }
}

const heure = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' })
const jour = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'Europe/Paris' })
const date = new Intl.DateTimeFormat('fr-FR', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Europe/Paris' })

/** « 18:42 » aujourd'hui, « 1 déc. » avant. */
export function moment(iso: string, maintenant: Date = new Date()): string {
  const d = new Date(iso)
  return date.format(d) === date.format(maintenant) ? heure.format(d) : jour.format(d)
}

/** Le lien qui ouvre la messagerie d'Uriel sur une réponse : « Re: » devant l'objet, sans le doubler. */
export function lienDeReponse(r: Reponse): string {
  const objet = /^\s*re\s*:/i.test(r.objet) ? r.objet : `Re: ${r.objet}`
  return `mailto:${r.de}?subject=${encodeURIComponent(objet)}`
}

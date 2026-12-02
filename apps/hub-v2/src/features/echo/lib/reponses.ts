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

/** Le début de ta réponse : « Bonjour Camille, », ta signature en bas (sauf si la signature d'Écho s'ajoute toute seule). */
export function debutDeReponse(r: Pick<Reponse, 'nom'>, signeSeul = false): string {
  const prenom = r.nom?.trim().split(/\s+/)[0]
  return `${prenom ? `Bonjour ${prenom}` : 'Bonjour'},


${signeSeul ? '' : '\nUriel'}`
}

/** « il y a 12 min », « il y a 3 h », « hier », puis la date. */
export function ilYa(iso: string, maintenant: Date = new Date()): string {
  const minutes = Math.max(0, Math.floor((maintenant.getTime() - new Date(iso).getTime()) / 60_000))
  if (minutes < 1) return 'à l’instant'
  if (minutes < 60) return `il y a ${String(minutes)} min`
  if (minutes < 24 * 60) return `il y a ${String(Math.floor(minutes / 60))} h`
  if (minutes < 48 * 60) return 'hier'
  return jour.format(new Date(iso))
}

/** Ce qu'Écho a rangé seul aujourd'hui : les absences et les désabonnements reçus (jamais à lire). */
export function filDuJour(reponses: Reponse[], maintenant: Date = new Date()): string[] {
  const duJour = reponses.filter((r) => date.format(new Date(r.recuLe)) === date.format(maintenant))
  const absences = duJour.filter((r) => r.genre === 'absence').length
  const desabonnes = duJour.filter((r) => r.genre === 'desabonnement').length
  const lignes: string[] = []
  if (absences > 0) lignes.push(`${String(absences)} ${absences > 1 ? 'absences rangées' : 'absence rangée'}, sans réponse envoyée`)
  if (desabonnes > 0) lignes.push(`${String(desabonnes)} ${desabonnes > 1 ? 'désabonnements reçus' : 'désabonnement reçu'} par e-mail, retiré${desabonnes > 1 ? 's' : ''} chez nous et chez Shopify`)
  return lignes
}
